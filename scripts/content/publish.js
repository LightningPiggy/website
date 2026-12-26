// The job "Publish content" (.github/workflows/publish-content.yml).
//
// The website's content (news, photos, credits, testimonials, vendors, Nostr
// names) is edited in the admin, on a server of its own. That server can't
// write to this repository. When an owner presses Publish there, it only asks
// GitHub to start this job, and the job does the rest, one step after the other:
//
//   fetch     gets the version the owner published, with a key that can read
//             that and nothing else
//   check     is it complete, content only, in the right shape, without HTML or
//             scripts, and with links that lead to web pages (check.js)
//   compare   is every file it changes still what the owner saw? If somebody
//             changed one here since, nothing is saved
//   save      checks once more, and puts it into main in one commit. Netlify
//             builds from there
//
// Everyone can read this job's output, so it says how many and what kind, and
// never which entry, name or text. It uses nothing but Node and git: a package
// installed here would run beside a key that can write to this repository.
//
// check.js, nostr-merge.js and supporters.js are the same files as in the
// admin (tools/admin/lib). The ones here decide.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blobSha, checkFile, checkSite, checkVersion, emptyNames, emptyWall, kindOf, NAMES, postOf, sha256, VERSION_FILE, versionText, WALL } from './check.js';
import { applyNostrOps } from './nostr-merge.js';
import { applySupporterOps } from './supporters.js';

const TRIES = 5;
const MAX_VERSION = 4 * 1024 * 1024;
const MAX_FILE = 10 * 1024 * 1024;

// A reason to stop, in words that may be public.
export class Stop extends Error {}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const KIND_WORDS = { list: 'list', post: 'news file', photo: 'photo', picture: 'profile picture or logo' };
const kindsOf = paths => [...new Set(paths.map(p => KIND_WORDS[kindOf(p)] || 'other file'))].join(', ');
const versionIn = work => { try { return JSON.parse(fs.readFileSync(path.join(work, 'version.json'), 'utf8')); } catch { throw new Stop('The version isn\'t here, or can\'t be read'); } };
const fileIn = (work, c) => { try { return fs.readFileSync(path.join(work, 'files', c.sha256)); } catch { return null; } };

// ─── fetch ───────────────────────────────────────────────────────────
async function get(url, key, max) {
  let why = '';
  for (let i = 0; i < 4; i++) {
    if (i) await new Promise(r => setTimeout(r, 2000 * i));
    let res;
    try { res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000), headers: { Authorization: `Bearer ${key}` } }); } catch { why = 'the admin doesn\'t answer'; continue; }
    if (!res.ok) {
      await res.body?.cancel();
      why = `the admin answered ${res.status}`;
      if (res.status < 500 && res.status !== 429) break;
      continue;
    }
    try {
      const parts = [];
      let size = 0;
      for await (const part of res.body) {
        size += part.length;
        if (size > max) throw new Stop('An answer from the admin is too large');
        parts.push(part);
      }
      return Buffer.concat(parts);
    } catch (err) { if (err instanceof Stop) throw err; why = 'the admin stopped half way'; }
  }
  throw new Stop(`Not fetched: ${why}`);
}

export async function fetchVersion({ url, key, work, say }) {
  let from;
  try { from = new URL(url); } catch { throw new Stop('CONTENT_URL isn\'t set to an address'); }
  if (from.protocol !== 'https:' && !['127.0.0.1', 'localhost'].includes(from.hostname)) throw new Stop('CONTENT_URL must start with https://');
  if (!key) throw new Stop('CONTENT_KEY isn\'t set');
  let v;
  try { v = JSON.parse((await get(url, key, MAX_VERSION)).toString('utf8')); } catch (err) { if (err instanceof Stop) throw err; throw new Stop('The version can\'t be read'); }
  const [wrong] = checkVersion(v);
  if (wrong) throw new Stop(wrong);
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(path.join(work, 'files'), { recursive: true });
  for (const c of v.changes) {
    if (c.to === null) continue;
    const b = await get(`${url}/files/${c.sha256}`, key, MAX_FILE);
    if (b.length !== c.size || sha256(b) !== c.sha256 || blobSha(b) !== c.to) throw new Stop('A file isn\'t the one the version names');
    fs.writeFileSync(path.join(work, 'files', c.sha256), b);
  }
  fs.writeFileSync(path.join(work, 'version.json'), JSON.stringify(v));
  say(`Version ${v.id}: ${plural(v.changes.length, 'file')}, ${plural(v.names.names.length, 'Nostr name')}, ${plural(v.wall.removed.length + v.wall.added.length, 'donor')}`);
}

// ─── check ───────────────────────────────────────────────────────────
export function checkFiles({ work, say }) {
  const v = versionIn(work);
  if (checkVersion(v).length) throw new Stop('The version isn\'t one this job may save');
  const bad = [];
  for (const c of v.changes) {
    if (c.to === null) continue;
    const b = fileIn(work, c);
    if (!b || sha256(b) !== c.sha256 || blobSha(b) !== c.to || checkFile(c.path, b).length) bad.push(c.path);
  }
  if (bad.length) throw new Stop(`${plural(bad.length, 'file')} can't be on the website (${kindsOf(bad)}). The admin's Publish page says what to fix`);
  say('Every file is content the website can show');
}

// ─── compare, and save ───────────────────────────────────────────────
const NAMED_BY_CODE = /\.(?:astro|md|mdx|ts|tsx|js|jsx|mjs|cjs|json|html|css|txt|xml|toml|webmanifest|ya?ml|svg)$/i;

export function createRepo({ dir, token = '' }) {
  // The token goes to git in its environment, for the one command that needs
  // it: neither the command line nor .git/config ever has it.
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GITHUB_TOKEN: '', CONTENT_KEY: '' };
  const signedIn = !token ? env : { ...env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader', GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}` };
  const git = (args, more = {}) => execFileSync('git', args, { cwd: dir, env, maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], timeout: 120_000, ...more });
  return {
    git, dir,
    refresh() { git(['fetch', '--quiet', '--depth=1', 'origin', '+refs/heads/main:refs/remotes/origin/main'], { env: signedIn }); git(['reset', '--quiet', '--hard', 'refs/remotes/origin/main']); git(['clean', '--quiet', '-ffd', 'public', 'src']); },
    // path → print, of everything in main. Only plain files count.
    files() {
      return new Map(git(['ls-tree', '-r', '-z', 'HEAD']).toString('utf8').split('\0').filter(Boolean).map(l => /^(\d+) (\w+) (\S+)\t([\s\S]*)$/.exec(l)).filter(m => m && m[2] === 'blob' && m[1] !== '120000').map(m => [m[4], m[3]]));
    },
    push() { git(['push', '--quiet', 'origin', 'HEAD:refs/heads/main'], { env: signedIn }); },
  };
}

// Puts the version into the files of `repo`. Answers the changed paths; throws
// when a file isn't what the owner saw, or the website wouldn't hold together.
function apply({ repo, work, v }) {
  const files = repo.files();
  const at = p => path.join(repo.dir, ...p.split('/'));
  const text = p => { try { return fs.readFileSync(at(p), 'utf8'); } catch { return null; } };
  const isLink = p => fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink() === true;
  const todo = v.changes.filter(c => (files.get(c.path) ?? null) !== c.to);
  // A version is saved in one go. So when part of an album is as this version
  // has it already and the rest isn't, somebody else changed the album.
  const early = v.changes.filter(c => kindOf(c.path) === 'photo' && !todo.includes(c) && !c.from.includes(c.to) && todo.some(t => path.posix.dirname(t.path) === path.posix.dirname(c.path)));
  const moved = [...todo.filter(c => !c.from.includes(files.get(c.path) ?? null)), ...early];
  if (moved.length) throw new Stop(`${plural(moved.length, 'file')} changed on GitHub since the owner looked (${kindsOf(moved.map(c => c.path))}). Nothing was saved: open the admin's Publish page again`);

  // Two files whose names differ only in capitals are one on a Mac.
  const gone = new Set(todo.filter(c => c.to === null).map(c => c.path));
  const names = new Map([...files.keys()].filter(p => !gone.has(p)).map(p => [p.toLowerCase(), p]));
  const twins = todo.filter(c => c.to !== null && (names.get(c.path.toLowerCase()) ?? c.path) !== c.path);
  if (twins.length) throw new Stop(`${plural(twins.length, 'file')} would differ from another only in capitals (${kindsOf(twins.map(c => c.path))})`);

  const changed = new Set();
  for (const c of todo) {
    // A link would lead the file somewhere else.
    for (let d = at(c.path); d.length > repo.dir.length; d = path.dirname(d)) if (isLink(d)) throw new Stop('A file or folder of the content is a link');
    if (c.to === null) fs.rmSync(at(c.path), { force: true });
    else { fs.mkdirSync(path.dirname(at(c.path)), { recursive: true }); fs.writeFileSync(at(c.path), fileIn(work, c)); }
    changed.add(c.path);
  }
  const merge = (p, change) => {
    if (isLink(at(p))) throw new Stop('A file or folder of the content is a link');
    const before = text(p);
    let data;
    try { data = JSON.parse(before); } catch { throw new Stop(`${path.basename(p)} in main can't be read`); }
    const after = JSON.stringify(change(data), null, 2) + '\n';
    if (JSON.stringify(JSON.parse(after)) === JSON.stringify(data)) return;
    fs.writeFileSync(at(p), after);
    changed.add(p);
  };
  let clashes = 0;
  if (!emptyNames(v.names)) merge(NAMES, data => { const r = applyNostrOps(data, v.names); clashes = r.conflicts.length; return r.result; });
  if (!emptyWall(v.wall)) merge(WALL, data => applySupporterOps(data, v.wall));

  const has = p => fs.lstatSync(at(p), { throwIfNoEntry: false })?.isFile() === true;
  const broken = checkSite({ has, text }, { changed: [...changed], kids: v.kids });
  if (broken.length) throw new Stop(`The website wouldn't hold together: ${plural(broken.length, 'place')} (${kindsOf(broken.map(b => b.path))}). The admin's Publish page says what to fix`);
  const goneImages = [...gone].filter(p => p.startsWith('public/images/')).map(p => p.slice('public'.length));
  if (goneImages.length) {
    const code = [...files.keys()].filter(p => NAMED_BY_CODE.test(p) && !p.startsWith('archive/') && !p.startsWith('docs/')).map(p => text(p) || '');
    const used = goneImages.filter(p => code.some(t => t.includes(p)));
    if (used.length) throw new Stop(`${plural(used.length, 'picture')} to be removed ${used.length === 1 ? 'is' : 'are'} still used by the website`);
  }
  return { changed: [...changed], clashes };
}

const sayClashes = (n, say) => { if (n) say(`${plural(n, 'Nostr name')} changed here too: what is here stays`); };
export function compare({ repo, work, say }) {
  const v = versionIn(work);
  repo.refresh();
  const { changed, clashes } = apply({ repo, work, v });
  repo.git(['reset', '--quiet', '--hard', 'HEAD']);
  repo.git(['clean', '--quiet', '-ffd', 'public', 'src']);
  say(changed.length ? `${plural(changed.length, 'file')} to change, and nobody else changed them` : 'Everything in this version is in main already');
  sayClashes(clashes, say);
}

const COUNTED = [
  [p => postOf(p), 'news post'], [p => kindOf(p) === 'photo' && p, 'photo'], [p => kindOf(p) === 'picture' && p, 'profile picture or logo', 'profile pictures and logos'],
  [p => p.endsWith('credits.json') && p, 'credits', 'credits'], [p => p.endsWith('partners.json') && p, 'partners', 'partners'], [p => p.endsWith('testimonials.json') && p, 'testimonials', 'testimonials'],
  [p => p.endsWith('vendors.json') && p, 'vendors', 'vendors'], [p => p === NAMES && p, 'Nostr names', 'Nostr names'], [p => p === WALL && p, 'donors\' wall', 'donors\' wall'],
];
export function message(v, changed) {
  const what = COUNTED.flatMap(([which, one, many]) => { const n = new Set(changed.map(which).filter(Boolean)).size; return n ? [one === many ? one : plural(n, one, many)] : []; });
  return `Content from the admin: ${what.join(', ') || 'published again'}\n\nVersion ${v.id}\n`;
}

export function saveVersion({ repo, work, say, tries = TRIES }) {
  // Checked again by the rules main has now: this step runs with the files the
  // one before took from there.
  checkFiles({ work, say: () => {} });
  const v = versionIn(work);
  for (let i = 1; ; i++) {
    repo.refresh();
    let there = null;
    try { there = JSON.parse(fs.readFileSync(path.join(repo.dir, VERSION_FILE), 'utf8')).version; } catch { /* none yet */ }
    if (there === v.id) return say('This version is in main already');
    const { changed, clashes } = apply({ repo, work, v });
    // The website says with this file which version it shows, so there is a
    // commit, and a build, even when everything else was there already.
    const versionFile = path.join(repo.dir, ...VERSION_FILE.split('/'));
    if (fs.lstatSync(versionFile, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Stop('A file or folder of the content is a link');
    fs.writeFileSync(versionFile, versionText(v.id));
    // --force: a post may be called "logs" or "out", which .gitignore lists.
    repo.git(['add', '--all', '--force', '--', ...changed, VERSION_FILE]);
    const staged = repo.git(['diff', '--cached', '--name-only', '-z', '--no-renames']).toString('utf8').split('\0').filter(Boolean);
    if (staged.some(p => !changed.includes(p) && p !== VERSION_FILE) || !changed.every(p => staged.includes(p))) throw new Stop('What would be saved isn\'t what was published');
    repo.git(['-c', 'user.name=Lightning Piggy admin', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', '-c', 'core.hooksPath=/dev/null', 'commit', '--quiet', '--no-verify', '-m', message(v, changed)]);
    try { repo.push(); } catch {
      // Somebody else was first: on top of theirs, looked at again from the start.
      if (i >= tries) throw new Stop(`GitHub didn't take it, ${plural(tries, 'time')}`);
      say('Something else was saved at the same moment; trying again');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500 * i);
      continue;
    }
    sayClashes(clashes, say);
    return say(`Saved: ${plural(changed.length, 'file')}`);
  }
}

// ─── The steps ───────────────────────────────────────────────────────
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const work = path.join(process.env.RUNNER_TEMP || '/nowhere', 'content');
  const say = text => console.log(text);
  const repo = () => createRepo({ dir: process.cwd(), token: process.env.GITHUB_TOKEN });
  const steps = {
    fetch: () => fetchVersion({ url: process.env.CONTENT_URL || '', key: process.env.CONTENT_KEY || '', work, say }),
    check: () => checkFiles({ work, say }),
    compare: () => compare({ repo: repo(), work, say }),
    save: () => saveVersion({ repo: repo(), work, say }),
  };
  try {
    if (!Object.hasOwn(steps, process.argv[2] || '')) throw new Stop('Say which step: fetch, check, compare or save');
    await steps[process.argv[2]]();
  } catch (err) {
    // Anything unexpected could quote content, so only its kind is said.
    console.log(`::error::${err instanceof Stop ? err.message : `Something went wrong (${err.code || err.name})`}`);
    process.exit(1);
  }
}
