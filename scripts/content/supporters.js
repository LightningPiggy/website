// The /donate supporters wall (src/data/supporters.json).
//
// The BTCPay webhook appends $50+ donors to the file on GitHub, while the
// admin tool removes entries from the local copy. Like nostr.json, a git
// rebase of the two edits would often conflict, so Deploy records the admin's
// edits as entry-level operations and re-applies them on top of GitHub's file.

const asList = (v) => (Array.isArray(v) ? v : []);

// The webhook stores a hash of the invoice as invoiceRef; older entries may
// have no reference, so fall back to the picture and the time it was added.
export const supporterKey = (e) =>
  String((e && (e.invoiceRef || e.invoiceId)) || `${e && e.avatarUrl}|${e && e.addedAt}`);

// What changed from `base` (the committed file) to `mine` (the edited file).
export function diffSupporters(base, mine) {
  const baseKeys = new Set(asList(base).map(supporterKey));
  const mineKeys = new Set(asList(mine).map(supporterKey));
  return {
    removed: [...baseKeys].filter(k => !mineKeys.has(k)),
    added: asList(mine).filter(e => !baseKeys.has(supporterKey(e))),
  };
}

// Apply `ops` to `target` (GitHub's newer file), keeping its order.
export function applySupporterOps(target, ops) {
  const removed = new Set(ops.removed);
  const result = asList(target).filter(e => !removed.has(supporterKey(e)));
  const present = new Set(result.map(supporterKey));
  for (const e of ops.added) {
    if (!present.has(supporterKey(e))) result.push(e);
  }
  return result;
}
