// The job "Publish content", run as GitHub runs it: step by step, against a
// repository in a temporary folder and an admin made up here.
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blobSha, NAMES, sha256, VERSION_FILE, WALL } from './check.js';
import { createRepo, message, saveVersion } from './publish.js';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'publish.js');
const KEY = 'k'.repeat(40);
const HEX = { a: 'a'.repeat(64), b: 'b'.repeat(64) };
const json = v => JSON.stringify(v, null, 2);
// The parts of a JPEG that are looked at: its size, here n, and its end.
const jpeg = n => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 0, n, 0, n, 1, 1, 0x11, 0]), Buffer.alloc(40, n), Buffer.from([0xff, 0xd9])]);
const post = (title, text = 'Hello') => `---\ntitle: "${title}"\nslug: "${title.toLowerCase()}"\npubDate: 2026-05-01\n---\n\n${text}\n`;
const person = (name, more = {}) => ({ name, url: '', avatar: '', isBitcoinKid: false, contribution: '', githubUrl: '', nostrUrl: '', xUrl: '', ...more });
const CREDITS = 'src/data/credits.json';
const WEBSITE = {
  [CREDITS]: json({ coreTeam: [person('Ann')], contributors: [], specialThanks: [], bitcoinKids: [], communitySupporters: [] }),
  'src/data/partners.json': json({ communitySponsors: [], educationPartners: [], technologyPartners: [], appearances: [], inTheNews: [] }),
  'src/data/testimonials.json': json({ testimonials: [] }),
  'src/data/vendors.json': json({ vendors: [] }),
  [WALL]: `${json([])}\n`,
  [NAMES]: `${json({ names: { ann: HEX.a }, relays: {} })}\n`,
  'src/content/news/first/index.md': post('First'),
  'public/images/wild/wild-001.jpeg': jpeg(1),
  'public/images/showcase/classic-hero.jpeg': jpeg(2),
  'src/pages/index.astro': '<img src="/images/wild/wild-001.jpeg">',
};

let dir, bare, clone, server, url, version, files, sentKeys;
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@example.com' } });
const show = p => execFileSync('git', ['show', `main:${p}`], { cwd: bare });
const commits = () => Number(git(bare, 'rev-list', '--count', 'main'));
// Somebody else's commit, straight to main.
function someone(changes, name = 'other') {
  const work = path.join(dir, name);
  fs.rmSync(work, { recursive: true, force: true });
  git(dir, 'clone', '--quiet', bare, work);
  for (const [p, data] of Object.entries(changes)) {
    if (data === null) { fs.rmSync(path.join(work, p)); continue; }
    fs.mkdirSync(path.dirname(path.join(work, p)), { recursive: true });
    fs.writeFileSync(path.join(work, p), data);
  }
  git(work, 'add', '--all');
  git(work, 'commit', '--quiet', '-m', 'x');
  git(work, 'push', '--quiet', 'origin', 'HEAD:main');
}
const shaOf = data => (data === null ? null : blobSha(Buffer.from(data)));
// What the admin would publish: { path: [before, after] }.
function publish(changes = {}, more = {}) {
  files = new Map();
  version = {
    format: 1, id: `20261226-12000${files.size}-${sha256(JSON.stringify([changes, more, Math.random()])).slice(0, 8)}`, at: '2026-12-26T12:00:00.000Z', commit: 'c'.repeat(40), kids: 0,
    changes: Object.entries(changes).map(([p, [from, to]]) => {
      if (to !== null) files.set(sha256(Buffer.from(to)), Buffer.from(to));
      return { path: p, from: [shaOf(from)], to: shaOf(to), ...(to === null ? {} : { sha256: sha256(Buffer.from(to)), size: Buffer.byteLength(to) }) };
    }),
    names: { names: [], relays: [], mineNames: {} }, wall: { removed: [], added: [] }, ...more,
  };
}
// One step, as its own process.
function step(name, env = {}) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [SCRIPT, name], { cwd: clone, env: { PATH: process.env.PATH, HOME: dir, RUNNER_TEMP: path.join(dir, 'tmp'), ...(name === 'fetch' ? { CONTENT_URL: url, CONTENT_KEY: KEY } : {}), ...env } });
    let out = '';
    for (const s of [child.stdout, child.stderr]) s.on('data', d => { out += d; });
    child.on('close', code => resolve({ code, out }));
  });
}
async function run() {
  let out = '';
  for (const name of ['fetch', 'check', 'compare', 'save']) {
    const r = await step(name);
    out += r.out;
    if (r.code) return { stopped: name, out };
  }
  return { stopped: null, out };
}

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-job-'));
  server = http.createServer((req, res) => {
    sentKeys.push(req.headers.authorization);
    if (req.headers.authorization !== `Bearer ${KEY}`) { res.writeHead(401); return res.end(); }
    const data = req.url === '/api/site-content' ? JSON.stringify(version) : files.get(req.url.replace('/api/site-content/files/', ''));
    res.writeHead(data ? 200 : 404);
    return res.end(data);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  url = `http://127.0.0.1:${server.address().port}/api/site-content`;
});
beforeEach(() => {
  sentKeys = [];
  for (const d of ['bare', 'seed', 'clone', 'tmp']) fs.rmSync(path.join(dir, d), { recursive: true, force: true });
  bare = path.join(dir, 'bare');
  clone = path.join(dir, 'clone');
  git(dir, 'init', '--quiet', '--bare', '--initial-branch=main', bare);
  const seed = path.join(dir, 'seed');
  git(dir, 'init', '--quiet', '--initial-branch=main', seed);
  for (const [p, data] of Object.entries(WEBSITE)) { fs.mkdirSync(path.dirname(path.join(seed, p)), { recursive: true }); fs.writeFileSync(path.join(seed, p), data); }
  git(seed, 'add', '--all');
  git(seed, 'commit', '--quiet', '-m', 'start');
  git(seed, 'push', '--quiet', bare, 'main');
  git(dir, 'clone', '--quiet', '--depth=1', `file://${bare}`, clone);
});
after(async () => { await new Promise(done => { server.close(done); server.closeAllConnections(); }); fs.rmSync(dir, { recursive: true, force: true }); });

test('content from the admin ends up in main, in one commit, and the log names nothing', async () => {
  const first = WEBSITE['src/content/news/first/index.md'];
  const credits = json({ ...JSON.parse(WEBSITE[CREDITS]), contributors: [person('Zelda Secretname')] });
  publish({ [CREDITS]: [WEBSITE[CREDITS], credits], 'src/content/news/first/index.md': [first, post('First', 'Quietword')], 'src/content/news/new/index.md': [null, post('New')], 'public/images/wild/wild-002.jpeg': [null, jpeg(3)] },
    { names: { names: [{ name: 'buyername', from: null, to: HEX.b }], relays: [], mineNames: { ann: HEX.a, buyername: HEX.b } }, wall: { removed: [], added: [{ invoiceRef: 'ref1', avatarUrl: 'https://pic.example/1.png', profileUrl: 'https://x.com/donorname', addedAt: '2026-12-01T00:00:00.000Z' }] } });
  const { stopped, out } = await run();
  assert.equal(stopped, null, out);
  assert.equal(commits(), 2);
  assert.equal(show(CREDITS).toString(), credits);
  assert.ok(show('public/images/wild/wild-002.jpeg').equals(jpeg(3)));
  assert.deepEqual(JSON.parse(show(NAMES)).names, { ann: HEX.a, buyername: HEX.b });
  assert.equal(JSON.parse(show(WALL)).length, 1);
  assert.deepEqual(JSON.parse(show(VERSION_FILE)), { version: version.id });
  assert.equal(git(bare, 'log', '-1', '--format=%B', 'main').trim(), `Content from the admin: 2 news posts, 1 photo, credits, Nostr names, donors' wall\n\nVersion ${version.id}`);
  assert.doesNotMatch(out, /Zelda|Quietword|buyername|donorname|wild-002|k{20}/);
  assert.match(out, /Saved: 6 files/);
  // Started again: nothing twice.
  assert.equal((await run()).stopped, null);
  assert.equal(commits(), 2);
});

test('somebody changed a file since the owner looked: nothing is saved', async () => {
  const p = 'src/content/news/first/index.md';
  publish({ [p]: [WEBSITE[p], post('First', 'Mine')] });
  someone({ [p]: post('First', 'Theirs') });
  const { stopped, out } = await run();
  assert.equal(stopped, 'compare');
  assert.match(out, /1 file changed on GitHub since the owner looked \(news file\)/);
  assert.match(show(p).toString(), /Theirs/);
});

test('somebody took a photo off that this version puts under another number', async () => {
  const [one, two] = ['public/images/wild/wild-008.jpeg', 'public/images/wild/wild-009.jpeg'];
  someone({ [one]: jpeg(8), [two]: jpeg(9) });
  publish({ [one]: [jpeg(8), null], [two]: [jpeg(9), jpeg(8)] });
  someone({ [one]: null });
  const { stopped, out } = await run();
  assert.equal(stopped, 'compare', out);
  assert.match(out, /1 file changed on GitHub since the owner looked \(photo\)/);
});

test('names and donors that arrive meanwhile stay, whoever is first', async () => {
  publish({}, { names: { names: [{ name: 'ours', from: null, to: HEX.b }], relays: [], mineNames: { ann: HEX.a, ours: HEX.b } } });
  someone({ [NAMES]: `${json({ names: { ann: HEX.a, bought: HEX.a }, relays: {} })}\n` });
  assert.equal((await run()).stopped, null);
  assert.deepEqual(Object.keys(JSON.parse(show(NAMES)).names).sort(), ['ann', 'bought', 'ours']);
});

test('pushed at the same moment: on top of it, and only so many times', async () => {
  const p = 'src/content/news/first/index.md';
  publish({ [p]: [WEBSITE[p], post('First', 'Mine')] });
  for (const s of ['fetch', 'check']) assert.equal((await step(s)).code, 0);
  const work = path.join(dir, 'tmp/content');
  const repo = createRepo({ dir: clone });
  const push = repo.push;
  let n = 0;
  repo.push = () => { if (n++ === 0) someone({ 'README.md': 'theirs' }); push(); };
  saveVersion({ repo, work, say: () => {} });
  assert.deepEqual([n, show('README.md').toString()], [2, 'theirs']);
  assert.match(show(p).toString(), /Mine/);
  publish({ [p]: [post('First', 'Mine'), post('First', 'Again')] });
  assert.equal((await step('fetch')).code, 0);
  repo.push = () => { throw new Error('no'); };
  assert.throws(() => saveVersion({ repo, work, say: () => {}, tries: 2 }), /GitHub didn't take it, 2 times/);
  assert.match(show(p).toString(), /Mine/);
});

test('refused: what isn\'t content, or isn\'t what it says', async () => {
  const p = 'src/content/news/first/index.md';
  const bad = async (setup, step, words) => { setup(); const r = await run(); assert.equal(r.stopped, step, r.out); assert.match(r.out, words); };
  await bad(() => publish({ [p]: [WEBSITE[p], post('First', '<script>alert(1)</script>')] }), 'check', /1 file can't be on the website \(news file\)/);
  await bad(() => publish({ [p]: [WEBSITE[p], post('First', '[x](javascript:alert(1))')] }), 'check', /can't be on the website/);
  for (const path of ['src/pages/index.astro', '.github/workflows/x.yml', 'netlify.toml', 'src/content/news/../../../package.json', 'public/images/wild/x.svg', NAMES, 'public/images/showcase/classic-hero.jpeg']) await bad(() => publish({ [path]: [null, 'x'] }), 'fetch', /::error::/);
  await bad(() => { publish({ [p]: [WEBSITE[p], post('First', 'Fine')] }); files.set([...files.keys()][0], Buffer.from('other')); }, 'fetch', /A file isn't the one the version names/);
  // More children than the admin has an agreement for.
  await bad(() => publish({ [CREDITS]: [WEBSITE[CREDITS], json({ ...JSON.parse(WEBSITE[CREDITS]), bitcoinKids: [person('Kid', { isBitcoinKid: true })] })] }), 'compare', /wouldn't hold together/);
  // A picture the website's own code shows.
  await bad(() => publish({ 'public/images/wild/wild-001.jpeg': [jpeg(1), null] }), 'compare', /1 picture to be removed is still used/);
  assert.equal(commits(), 1);
});

test('a folder or a file that is a link leads nowhere', async () => {
  const other = path.join(dir, 'other');
  fs.rmSync(other, { recursive: true, force: true });
  git(dir, 'clone', '--quiet', bare, other);
  fs.symlinkSync('../../../src/pages', path.join(other, 'src/content/news/linked'));
  fs.mkdirSync(path.join(other, 'public/images/logos'), { recursive: true });
  fs.symlinkSync('../../../src/pages/index.astro', path.join(other, 'public/images/logos/a.jpg'));
  git(other, 'add', '--all');
  git(other, 'commit', '--quiet', '-m', 'x');
  git(other, 'push', '--quiet', 'origin', 'HEAD:main');
  for (const change of [{ 'src/content/news/linked/index.md': [null, post('Linked')] }, { 'public/images/logos/a.jpg': [null, jpeg(4)] }]) {
    publish(change);
    const { stopped, out } = await run();
    assert.equal(stopped, 'compare');
    assert.match(out, /is a link/);
  }
});

test('a post may have a name that git leaves out, but not one that differs only in capitals', async () => {
  someone({ '.gitignore': 'logs\nout/\n', 'public/images/logos/Pig.jpg': jpeg(5) });
  publish({ 'src/content/news/logs/index.md': [null, post('Logs')] });
  const { stopped, out } = await run();
  assert.equal(stopped, null, out);
  assert.match(show('src/content/news/logs/index.md').toString(), /Logs/);
  publish({ 'public/images/logos/pig.jpg': [null, jpeg(6)] });
  assert.match((await run()).out, /1 file would differ from another only in capitals/);
  // The same name in other capitals, in place of the old one, is fine.
  publish({ 'public/images/logos/Pig.jpg': [jpeg(5), null] });
  assert.equal((await run()).stopped, null);
  publish({ 'public/images/logos/pig.jpg': [null, jpeg(6)] });
  assert.equal((await run()).stopped, null);
});

test('saving checks once more, by the rules main has then', async () => {
  const p = 'src/content/news/first/index.md';
  publish({ [p]: [WEBSITE[p], post('First', '[x](javascript:alert(1))')] });
  assert.equal((await step('fetch')).code, 0);
  const r = await step('save');
  assert.equal(r.code, 1);
  assert.match(r.out, /can't be on the website/);
  assert.equal(commits(), 1);
});

test('a name or its relays changed by somebody at the last moment: theirs stay, and the log says how many', async () => {
  const names = { names: [{ name: 'ann', from: HEX.a, to: HEX.b }], relays: [{ hex: HEX.a, from: null, to: ['wss://ours.example'] }], mineNames: { ann: HEX.b } };
  publish({}, { names });
  for (const s of ['fetch', 'check', 'compare']) assert.equal((await step(s)).code, 0);
  const theirs = { names: { ann: 'c'.repeat(64) }, relays: { [HEX.a]: ['wss://theirs.example'] } };
  someone({ [NAMES]: `${json(theirs)}\n` });
  const r = await step('save');
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /2 Nostr names changed here too: what is here stays/);
  assert.deepEqual(JSON.parse(show(NAMES)), theirs);
});

test('the key goes to the admin over https only, and a wrong one says so', async () => {
  publish({});
  const wrong = await step('fetch', { CONTENT_KEY: 'nope' });
  assert.deepEqual([wrong.code, sentKeys.length], [1, 1]);
  assert.match(wrong.out, /the admin answered 401/);
  const plain = await step('fetch', { CONTENT_URL: 'http://admin.example/api/site-content' });
  assert.match(plain.out, /must start with https/);
  assert.match((await step('fetch', { CONTENT_KEY: '' })).out, /CONTENT_KEY isn't set/);
  assert.match((await step('nothing')).out, /Say which step/);
});

test('GitHub\'s own key stays out of the command line and the settings', async () => {
  const seen = [];
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin, { recursive: true });
  const real = execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
  fs.writeFileSync(path.join(bin, 'git'), `#!/bin/sh\necho "$1 [$*] \${GIT_CONFIG_VALUE_0:+signed-in} \${GITHUB_TOKEN:+token}" >> "${dir}/calls"\nexec "${real}" "$@"\n`, { mode: 0o755 });
  publish({ 'src/content/news/new/index.md': [null, post('New')] });
  for (const s of ['fetch', 'check']) await step(s);
  const r = await step('save', { GITHUB_TOKEN: 'secret-token', PATH: `${bin}:${process.env.PATH}` });
  assert.equal(r.code, 0, r.out);
  seen.push(...fs.readFileSync(path.join(dir, 'calls'), 'utf8').trim().split('\n'));
  assert.deepEqual([...new Set(seen.filter(l => l.includes('signed-in')).map(l => l.split(' ')[0]))].sort(), ['fetch', 'push']);
  assert.ok(!seen.some(l => /secret|c2VjcmV0| token$/.test(l)));
  assert.doesNotMatch(fs.readFileSync(path.join(clone, '.git/config'), 'utf8') + r.out, /secret|AUTHORIZATION/);
});

test('the words of a commit', () => {
  assert.equal(message({ id: 'v' }, []), 'Content from the admin: published again\n\nVersion v\n');
  assert.match(message({ id: 'v' }, ['src/content/news/a/index.md', 'src/content/news/a/hero.jpg']), /: 1 news post\n/);
});
