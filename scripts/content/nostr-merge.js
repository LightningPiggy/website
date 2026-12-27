// Merging nostr.json edits with handles bought on the live site.
//
// The NIP-05 purchase webhook commits public/.well-known/nostr.json straight to
// GitHub, while the NIP-05 tab edits the local copy. A plain git rebase of the
// two almost always conflicts (both add lines in the same place), which used
// to block every Deploy. Deploy instead records what the admin changed as a
// list of handle-level operations, lets git bring in GitHub's version, and
// re-applies the operations on top.

const asObj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

// What changed from `base` (the committed file) to `mine` (the edited file).
export function diffNostr(base, mine) {
  const b = { names: asObj(base && base.names), relays: asObj(base && base.relays) };
  const m = { names: asObj(mine && mine.names), relays: asObj(mine && mine.relays) };
  const names = [];
  for (const name of new Set([...Object.keys(b.names), ...Object.keys(m.names)])) {
    const from = Object.prototype.hasOwnProperty.call(b.names, name) ? b.names[name] : null;
    const to = Object.prototype.hasOwnProperty.call(m.names, name) ? m.names[name] : null;
    if (from !== to) names.push({ name, from, to });
  }
  const relays = [];
  for (const hex of new Set([...Object.keys(b.relays), ...Object.keys(m.relays)])) {
    const from = b.relays[hex] ?? null;
    const to = m.relays[hex] ?? null;
    if (JSON.stringify(from) !== JSON.stringify(to)) relays.push({ hex, from, to });
  }
  // The admin's final names, to tell later whether a key is still used by one
  // of the admin's own handles or only by a handle bought on the site.
  return { names, relays, mineNames: { ...m.names } };
}

// Apply `ops` to `target` (GitHub's newer file). A handle changed on both sides
// in different ways keeps GitHub's value and is reported in `conflicts`.
export function applyNostrOps(target, ops) {
  const result = {
    ...target,
    names: { ...asObj(target && target.names) },
    relays: { ...asObj(target && target.relays) },
  };
  const conflicts = [];
  const currentOf = (name) => (Object.prototype.hasOwnProperty.call(result.names, name) ? result.names[name] : null);
  const clashes = (op) => { const c = currentOf(op.name); return c !== op.from && c !== op.to; };
  // A rename is two ops on the same key (old name removed, new name added).
  // If the new name clashes with a handle bought on the site, keep the old
  // name too, rather than leaving the owner with no handle at all.
  const blockedKeys = new Set(ops.names.filter(op => op.to !== null && clashes(op)).map(op => op.to));
  for (const op of ops.names) {
    if (clashes(op)) { conflicts.push(op.name); continue; }
    if (op.to === null && blockedKeys.has(op.from)) { conflicts.push(op.name); continue; }
    if (op.to === null) delete result.names[op.name];
    // defineProperty, so a name such as "__proto__" is stored as plain data.
    else Object.defineProperty(result.names, op.name, { value: op.to, enumerable: true, writable: true, configurable: true });
  }
  // Keys still used by a handle that came from the site (not one of the
  // admin's own): their relay lists must not be removed.
  const mine = ops.mineNames || {};
  const usedBySite = new Set(Object.entries(result.names)
    .filter(([name, hex]) => mine[name] !== hex)
    .map(([, hex]) => hex));
  for (const op of ops.relays) {
    // Changed on both sides in different ways: GitHub's stays here too.
    const now = JSON.stringify(result.relays[op.hex] ?? null);
    if (op.from !== undefined && now !== JSON.stringify(op.from) && now !== JSON.stringify(op.to)) {
      conflicts.push(Object.keys(mine).find(name => mine[name] === op.hex) || `${op.hex.slice(0, 12)}… (relays)`);
      continue;
    }
    if (op.to === null) {
      if (!usedBySite.has(op.hex)) delete result.relays[op.hex];
    } else {
      Object.defineProperty(result.relays, op.hex, { value: op.to, enumerable: true, writable: true, configurable: true });
    }
  }
  return { result, conflicts: [...new Set(conflicts)] };
}
