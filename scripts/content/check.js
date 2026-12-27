// What a publish may put on the website, and the checks it has to pass.
//
// This file is in two places, word for word: in the admin (lib/site-check.js),
// which says what to fix before anyone publishes, and in the website
// (scripts/content/check.js), where the job that saves a publish on GitHub
// decides. The website's copy is the one that counts: nobody who only has the
// admin can change it. No I/O here, and nothing from outside Node.
//
// A publish is a version:
//   { format, id, at, commit, kids,
//     changes: [{ path, from: [prints], to: print or null, sha256, size }],
//     names:   { names: [{ name, from, to }], relays: [{ hex, from, to }], mineNames },
//     wall:    { removed: [keys], added: [entries] } }
// `changes` are whole files. `from` lists what the file may be on GitHub now
// (git's own print of it, or null for "not there"); if it is anything else,
// somebody changed it since, and nothing is saved. Nostr names and the donors'
// wall are also written by the website itself, so those are single changes.

import crypto from 'node:crypto';

export const FORMAT = 1;
export const VERSION_RE = /^\d{8}-\d{6}-[0-9a-f]{8}$/;
export const SHA1_RE = /^[0-9a-f]{40}$/;
export const SHA256_RE = /^[0-9a-f]{64}$/;
export const VERSION_FILE = 'public/content-version.json';   // the website says with it what it shows
export const versionText = id => `${JSON.stringify({ version: id })}\n`;

export const NAMES = 'public/.well-known/nostr.json';
export const WALL = 'src/data/supporters.json';
const CREDITS = 'src/data/credits.json';
export const LISTS = [CREDITS, 'src/data/partners.json', 'src/data/testimonials.json', 'src/data/vendors.json'];

const MAX_CHANGES = 600;
const MAX_FILE = 10 * 1024 * 1024;
const MAX_TOTAL = 100 * 1024 * 1024;
const MAX_TEXT = 512 * 1024;

export const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
// Git's print of a file, as GitHub lists it.
export const blobSha = b => crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// ─── Which files ─────────────────────────────────────────────────────
const PICTURE = '(?:jpe?g|png|webp|gif|avif)';
const POST_RE = new RegExp(`^src/content/news/([a-z0-9][a-z0-9-]{0,149})/(index\\.md|[A-Za-z0-9][A-Za-z0-9._ -]{0,149}\\.${PICTURE})$`);
const PHOTO_RE = new RegExp(`^public/images/(wild|showcase)/\\1-\\d{1,6}\\.${PICTURE}$`);
const NAMED_RE = new RegExp(`^public/images/(profiles|logos|testimonials)/[A-Za-z0-9][A-Za-z0-9._-]{0,149}\\.${PICTURE}$`);

// 'list', 'post', 'photo' or 'picture', or '' for a file no publish may touch.
// The showcase folder also holds pictures the pages name; they aren't album
// photos, and stay out.
export function kindOf(path) {
  if (typeof path !== 'string' || path.includes('..')) return '';
  return LISTS.includes(path) ? 'list' : POST_RE.test(path) ? 'post' : PHOTO_RE.test(path) ? 'photo' : NAMED_RE.test(path) ? 'picture' : '';
}
export const postOf = path => POST_RE.exec(path)?.[1] || '';
export const isText = path => path.endsWith('.json') || path.endsWith('.md');

const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
const own = (o, keys) => Object.keys(o).every(k => keys.includes(k));

// ─── Links and pictures ──────────────────────────────────────────────
const isWeb = v => {
  if (v.length > 2000 || !/^https?:\/\//i.test(v) || /[\s"'<>`\\\u0000-\u001f\u007f]/.test(v)) return false;
  try { const u = new URL(v); return !!u.hostname && !u.username && !u.password; } catch { return false; }
};
const isOwnPage = v => /^\/(?![/\\])[A-Za-z0-9._~/#?=&%+-]{0,500}$/.test(v);
const isOwnPicture = v => /^\/images\/[A-Za-z0-9._/-]{1,300}$/.test(v) && !v.includes('..');
const PICTURE_FIELD_RE = /^(?:logo|avatar|profilePic|picture|image|avatarUrl|logoUrl|imageUrl|pictureUrl)$/;
const LINK_FIELD_RE = /^(?:url|link|href|\w+Url)$/;

// ─── A text in a list ────────────────────────────────────────────────
// The pages show these as plain text. Anything that looks like HTML is
// refused all the same, so that no page has to be trusted with it.
const HTML_RE = /<[a-z!/?]/i;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
function textProblem(field, v) {
  if (v.length > 10_000) return 'is too long';
  if (CONTROL_RE.test(v)) return 'has characters in it that can\'t be shown';
  if (PICTURE_FIELD_RE.test(field)) return v && !isWeb(v) && !isOwnPicture(v) ? 'must be a picture on the website or start with https://' : '';
  if (LINK_FIELD_RE.test(field)) return v && !isWeb(v) && !isOwnPage(v) ? 'must be a link that starts with https://' : '';
  if (HTML_RE.test(v)) return 'has HTML in it';
  return /^\s*(?:javascript|vbscript|data)\s*:/i.test(v) ? 'isn\'t a text' : '';
}
// Every field is a text, except these. One of another kind can stop the
// website's build, and then nothing that comes after it goes live either.
const areTexts = v => Array.isArray(v) && v.length <= 200 && v.every(x => typeof x === 'string');
const isYesNo = v => typeof v === 'boolean';
const OTHER_FIELDS = {
  isBitcoinKid: isYesNo, featured: isYesNo, useListingDetails: isYesNo, shippingRegions: areTexts,
  products: v => isObject(v) && own(v, ['mode', 'include', 'keywords']) && typeof v.mode === 'string' && [v.include, v.keywords].every(x => x === undefined || areTexts(x)),
};
function valueProblem(field, v) {
  if (typeof v === 'string' && !Object.hasOwn(OTHER_FIELDS, field)) return textProblem(field, v);
  if (!Object.hasOwn(OTHER_FIELDS, field) || !OTHER_FIELDS[field](v)) return 'isn\'t in the shape the website reads';
  for (const x of [v, ...Object.values(isObject(v) ? v : {})].flat()) { const p = typeof x === 'string' && textProblem('', x); if (p) return p; }
  return '';
}

// Each list, by the parts the website reads.
const SECTIONS = {
  [CREDITS]: ['coreTeam', 'contributors', 'specialThanks', 'bitcoinKids', 'communitySupporters', 'educationPartners', 'technologyPartners', 'appearances', 'inTheNews'],
  'src/data/partners.json': ['communitySponsors', 'educationPartners', 'technologyPartners', 'appearances', 'inTheNews'],
  'src/data/testimonials.json': ['testimonials'],
  'src/data/vendors.json': ['vendors'],
};
function checkList(path, data) {
  const parts = SECTIONS[path];
  if (!isObject(data) || !own(data, parts)) return ['isn\'t in the shape the website reads'];
  const out = [];
  for (const part of Object.keys(data)) {
    if (!Array.isArray(data[part]) || data[part].length > 2000) { out.push('isn\'t in the shape the website reads'); continue; }
    for (const e of data[part]) {
      if (!isObject(e) || typeof e.name !== 'string' || !e.name.trim()) { out.push('has an entry without a name'); continue; }
      for (const [f, v] of Object.entries(e)) { const p = valueProblem(f, v); if (p) out.push(`${JSON.stringify(e.name.slice(0, 80))}: ${f} ${p}`); }
    }
  }
  if (!parts.some(p => Array.isArray(data[p]))) out.push('isn\'t in the shape the website reads');
  return out;
}

// ─── A news post ─────────────────────────────────────────────────────
// Its first lines hold one value each, written in one of a few plain ways, so
// that what is read here is what the website reads. The text may link and show
// the post's own pictures, and holds no HTML at all: refused is everything
// that could be some, also inside code.
const FIELDS = ['title', 'slug', 'description', 'seoTitle', 'pubDate', 'updatedDate', 'heroImage', 'heroImageAlt', 'tags', 'category', 'url'];
const DAYS = ['pubDate', 'updatedDate'];
const CATEGORIES = ['freedom-farm-newsletter', 'in-the-news', 'software-update'];
const DAY_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z)?$/;
const PLAIN_RE = /^[A-Za-z][A-Za-z0-9 .,!?&()/’+_-]*$/;
const NOT_TEXT_RE = /^(?:null|true|false|yes|no|on|off|y|n)$/i;   // what YAML makes something else of
function readValue(raw, isDay) {
  if (raw.startsWith('"') || raw.startsWith('[')) { try { return JSON.parse(raw); } catch { return undefined; } }
  const quoted = /^'([^'\\]*)'$/.exec(raw);
  if (quoted) return quoted[1];
  // Written without quotes, a day is a date to the website and never a text.
  return (isDay ? DAY_RE.test(raw) : PLAIN_RE.test(raw) && !NOT_TEXT_RE.test(raw)) ? raw : undefined;
}
// { fields, text, problems }
export function readPost(md) {
  const problems = [];
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(md);
  if (!m) return { fields: {}, text: '', problems: ['doesn\'t start with its title and date'] };
  const fields = {};
  for (const line of m[1].split('\n')) {
    const at = /^([A-Za-z]+): (.+)$/.exec(line);
    const [, name, raw] = at || [];
    if (!at || !FIELDS.includes(name) || Object.hasOwn(fields, name)) { problems.push('has something in its first lines that the website doesn\'t know'); continue; }
    const v = readValue(raw.trimEnd(), DAYS.includes(name));
    if (v === undefined || (name === 'tags' ? !Array.isArray(v) || !v.every(t => typeof t === 'string') : typeof v !== 'string')) { problems.push(`has a ${name} that can't be read`); continue; }
    fields[name] = v;
  }
  return { fields, text: m[2], problems };
}

// Where a link in a text may lead. Read from its first characters as they
// stand: whatever follows them, or stands for something else in them, can't
// make it another kind of address. The website's name in it has to be plain
// to see: "https://ours.com\\@theirs.com" leads to theirs.com, and so do other
// ways of writing that. Each place where a link could begin is looked at, also
// inside another one (the (?=...) below): what is a link and what isn't, is
// for the website to say.
const GOOD_START_RE = /^(?:https?:\/\/|mailto:|\/(?![/\\])|#|\.\/)/i;
const ODD_IN_LINK_RE = /[\\'"`<>]/;
// A sign written as something else: \. for a dot, or &#64; for an @. The website
// makes links after it has read those, so what stands here would be another.
const DISGUISED_RE = /\\[!-/:-@[-`{-~]|&(?!amp;)(?:#|[a-z][a-z0-9]*;)/i;
const PLAIN_HOST_RE = /^[a-z0-9][a-z0-9.-]*(?::\d+)?(?:[.,;:!*_~|'"’”»…()[\]>]*|\]\(.*)$/i;
export const textPictures = text => [...text.matchAll(/!\[[^[\]\\`<\n]*\]\(([^()\s\\<]+)(?: +"[^"\n\\]*")?\)/g)].map(m => m[1]);
function markdownProblems(text) {
  const out = new Set();
  const isLink = to => {
    if (to && !GOOD_START_RE.test(to)) out.add('has a link in its text that doesn\'t start with https:// or /');
    else if (ODD_IN_LINK_RE.test(to)) out.add('has a link in its text with a \\ or a quote in it, which can hide where it leads');
  };
  for (const m of text.matchAll(/<(?=([a-z!/?][^\s>]*)?)/gi)) if (m[1]) { if (/^(?:https?:\/\/|mailto:)[^\s<>]*$/i.test(m[1])) isLink(m[1]); else out.add('has HTML in its text, which isn\'t allowed ("<" with a letter after it)'); }
  for (const m of text.matchAll(/\]\((?=\s*([^\s)]*))/g)) isLink(m[1]);
  // Whatever comes before an @ here isn't the website, and after its name only
  // the punctuation of a sentence, or the end of [this](kind of link), may come.
  for (const m of text.matchAll(/(?:https?:\/\/|www\.)(?=([^ \t\n/?#]*))/gi)) if (m[1].includes('@') || !PLAIN_HOST_RE.test(m[1])) out.add('has a link in its text that hides which website it leads to');
  if (DISGUISED_RE.test(text)) out.add('has a \\ before a sign, or something like &...; in its text. Write the sign itself');
  if (/\]:/.test(text)) out.add('has "]:" in its text, which can make a link that nobody sees. Write links as [text](https://...)');
  const pictures = textPictures(text);
  if (pictures.length !== (text.match(/!\[/g) || []).length) out.add('has a picture in its text that isn\'t written as ![what it shows](./file.jpeg)');
  if (pictures.some(p => !/^\.\/[A-Za-z0-9][A-Za-z0-9._%-]*$/.test(p) && !isOwnPicture(p))) out.add('has a picture in its text that isn\'t one of the post\'s own');
  return [...out];
}
function checkPost(slug, md) {
  const { fields: f, text, problems } = readPost(md);
  const out = [...problems];
  if (!f.title || !String(f.title).trim()) out.push('has no title');
  if (f.slug !== slug) out.push('has another address in it than its folder');
  if (!f.pubDate) out.push('has no date');
  for (const d of DAYS) if (f[d] !== undefined && (!DAY_RE.test(f[d]) || Number.isNaN(Date.parse(f[d])))) out.push('has a date that isn\'t one');
  if (f.category !== undefined && !CATEGORIES.includes(f.category)) out.push('has a category the website doesn\'t know');
  if (f.url && !isWeb(f.url)) out.push('has an article link that doesn\'t start with https://');
  if (f.heroImage !== undefined && !/^\.\/[A-Za-z0-9][A-Za-z0-9._ -]*$/.test(f.heroImage)) out.push('has a main picture that isn\'t one of its own');
  for (const name of ['title', 'description', 'seoTitle', 'heroImageAlt', 'tags']) for (const v of [f[name] ?? ''].flat()) { const p = textProblem(name, v); if (p) out.push(`has a ${name} that ${p}`); }
  if (CONTROL_RE.test(text)) out.push('has characters in its text that can\'t be shown');
  if (!text.trim()) out.push('has no text');
  return [...out, ...markdownProblems(text)];
}

// ─── One file ────────────────────────────────────────────────────────
// Whether a picture is what its name says, and whole: one that was cut off
// half way stops the website's build. What is drawn in it isn't looked at.
const word = (b, from, to) => b.toString('latin1', from, to);
const EOI = Buffer.from([0xff, 0xd9]);
function isJpeg(b) {
  if (b.length < 4 || b.readUInt16BE(0) !== 0xffd8) return false;
  for (let at = 2; at + 9 < b.length;) {
    if (b[at] !== 0xff) return false;
    const mark = b[at + 1];
    if (mark === 0xff) { at++; continue; }
    // Its size, and an end somewhere after that.
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return b.readUInt16BE(at + 5) > 0 && b.readUInt16BE(at + 7) > 0 && b.lastIndexOf(EOI) > at + 9;
    at += 2 + b.readUInt16BE(at + 2);
  }
  return false;
}
function isPng(b) {
  if (b.length < 45 || !b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) || word(b, 12, 16) !== 'IHDR' || !b.readUInt32BE(16) || !b.readUInt32BE(20)) return false;
  for (let at = 8; at + 12 <= b.length; at += 12 + b.readUInt32BE(at)) if (word(b, at + 4, at + 8) === 'IEND') return true;
  return false;
}
function isAvif(b) {
  if (b.length < 16 || word(b, 4, 8) !== 'ftyp' || !/^avi[fs]$/.test(word(b, 8, 12))) return false;
  let at = 0;
  const boxes = new Set();
  while (at + 8 <= b.length) { const size = b.readUInt32BE(at) || b.length - at; if (size < 8) return false; boxes.add(word(b, at + 4, at + 8)); at += size; }
  return at === b.length && boxes.has('meta') && boxes.has('mdat');
}
const TYPES = {
  png: isPng, jpg: isJpeg, jpeg: isJpeg, avif: isAvif,
  gif: b => b.length > 14 && /^GIF8[79]a$/.test(word(b, 0, 6)) && b.readUInt16LE(6) > 0 && b.readUInt16LE(8) > 0 && b[b.length - 1] === 0x3b,
  webp: b => b.length > 30 && word(b, 0, 4) === 'RIFF' && word(b, 8, 12) === 'WEBP' && /^VP8[ LX]$/.test(word(b, 12, 16)) && b.readUInt32LE(4) + 8 <= b.length,
};
const asText = b => { try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(b); } catch { return null; } };
const asJson = b => { const t = asText(b); if (t === null) return undefined; try { return JSON.parse(t); } catch { return undefined; } };

// What is wrong with it: sentences without a subject, [] when it is good.
export function checkFile(path, b) {
  const kind = kindOf(path);
  if (!kind) return ['isn\'t content'];
  if (b.length > (isText(path) ? MAX_TEXT : MAX_FILE)) return ['is too large'];
  if (kind === 'list') { const data = asJson(b); return data === undefined ? ['can\'t be read'] : checkList(path, data); }
  if (isText(path)) { const t = asText(b); return t === null || t.includes('\r') ? ['can\'t be read'] : checkPost(postOf(path), t); }
  return TYPES[path.split('.').pop().toLowerCase()](b) ? [] : ['isn\'t the kind of picture its name says, or isn\'t whole'];
}

// ─── The version itself ──────────────────────────────────────────────
// The project's own name (_@lightningpiggy.com) never changes with a publish:
// that is done on GitHub, by hand.
const OWN_NAME = '_';
const HEX_RE = /^[0-9a-f]{64}$/;
const NAME_RE = /^[a-z0-9_-][a-z0-9._-]{0,63}$/i;
const isKey = v => v === null || (typeof v === 'string' && HEX_RE.test(v));
const areRelays = v => v === null || (Array.isArray(v) && v.length <= 20 && v.every(r => typeof r === 'string' && /^wss?:\/\/[^\s"'<>\\]{1,200}$/i.test(r)));
function namesGood(n) {
  return isObject(n) && own(n, ['names', 'relays', 'mineNames']) && Array.isArray(n.names) && Array.isArray(n.relays) && n.names.length <= 500 && n.relays.length <= 500
    && n.names.every(o => isObject(o) && own(o, ['name', 'from', 'to']) && typeof o.name === 'string' && NAME_RE.test(o.name) && !['__proto__', OWN_NAME].includes(o.name) && isKey(o.from) && isKey(o.to))
    && n.relays.every(o => isObject(o) && own(o, ['hex', 'from', 'to']) && typeof o.hex === 'string' && HEX_RE.test(o.hex) && o.from !== undefined && (o.from === null || Array.isArray(o.from)) && areRelays(o.to))
    && isObject(n.mineNames) && Object.entries(n.mineNames).every(([k, v]) => NAME_RE.test(k) && isKey(v));
}
function wallGood(w) {
  return isObject(w) && own(w, ['removed', 'added']) && Array.isArray(w.removed) && Array.isArray(w.added) && w.removed.length <= 500 && w.added.length <= 500
    && w.removed.every(k => typeof k === 'string' && k.length <= 2100)
    && w.added.every(e => isObject(e) && Object.entries(e).every(([f, v]) => typeof v === 'string' && !textProblem(f, v)));
}
export const emptyNames = n => !n.names.length && !n.relays.length;
export const emptyWall = w => !w.removed.length && !w.added.length;

export function checkVersion(v) {
  if (!isObject(v) || v.format !== FORMAT || !own(v, ['format', 'id', 'at', 'commit', 'kids', 'changes', 'names', 'wall'])) return ['The version isn\'t in a shape this knows'];
  const out = [];
  if (typeof v.id !== 'string' || !VERSION_RE.test(v.id) || typeof v.at !== 'string' || Number.isNaN(Date.parse(v.at)) || typeof v.commit !== 'string' || !SHA1_RE.test(v.commit)) out.push('The version has no good number, time or base');
  if (!Number.isInteger(v.kids) || v.kids < 0) out.push('The version doesn\'t say how many children\'s entries have their guardian\'s consent');
  if (!Array.isArray(v.changes) || v.changes.length > MAX_CHANGES) return [...out, 'The version has too many changes, or none it can list'];
  const isPrint = (p, re) => typeof p === 'string' && re.test(p);
  // Two names that differ only in capitals are one file on a Mac.
  const seen = new Set();
  let total = 0;
  for (const c of v.changes) {
    const good = isObject(c) && own(c, ['path', 'from', 'to', 'sha256', 'size']) && kindOf(c.path) && !seen.has(c.path.toLowerCase())
      && Array.isArray(c.from) && c.from.length && c.from.length <= 100 && c.from.every(p => p === null || isPrint(p, SHA1_RE))
      && (c.to === null ? c.sha256 === undefined && c.size === undefined && kindOf(c.path) !== 'list'
        : isPrint(c.to, SHA1_RE) && isPrint(c.sha256, SHA256_RE) && Number.isInteger(c.size) && c.size >= 0 && c.size <= MAX_FILE);
    if (!good) { out.push('The version has a change in it that isn\'t allowed'); break; }
    seen.add(c.path.toLowerCase());
    total += c.size || 0;
  }
  if (total > MAX_TOTAL) out.push('The version is too large');
  if (Array.isArray(v.names?.names) && v.names.names.some(o => o?.name === OWN_NAME)) out.push(`The Nostr name "${OWN_NAME}" is the project's own. It can only be changed on GitHub`);
  else if (!namesGood(v.names)) out.push('The version has a change to the Nostr names that isn\'t allowed');
  if (!wallGood(v.wall)) out.push('The version has a change to the donors\' wall that isn\'t allowed');
  return out;
}

// ─── The website with the version in it ──────────────────────────────
// `site.has(path)` says whether a file is there then, and `site.text(path)`
// gives a list or a post, or null. `changed` are the paths the version
// changes, `kids` its count. Answers [{ path, problem }].
const NAMED_IN_RE = /\/images\/(?:profiles|logos|testimonials)\/[^"'\s)<>?#]+/g;
export const picturesNamed = text => [...new Set(text.match(NAMED_IN_RE) || [])].map(p => `public${p}`);

export function checkSite({ has, text }, { changed, kids }) {
  const out = [];
  const say = (path, problem) => out.push({ path, problem });
  for (const path of [...LISTS, WALL]) {
    const t = text(path);
    if (t === null) { if (path !== WALL) say(path, 'is missing'); continue; }
    for (const p of picturesNamed(t)) if (!has(p)) say(path, `shows a picture that isn't there (${p.split('/').pop()})`);
  }
  if (changed.includes(CREDITS)) {
    let shown = -1;
    try { shown = JSON.parse(text(CREDITS)).bitcoinKids.length; } catch { /* not a number that can match */ }
    if (shown !== kids) say(CREDITS, 'shows a child\'s entry without a guardian\'s consent');
  }
  for (const slug of new Set(changed.map(postOf).filter(Boolean))) {
    const dir = `src/content/news/${slug}`;
    const md = text(`${dir}/index.md`);
    if (md === null) continue;
    const { fields, text: body } = readPost(md);
    const named = [...(fields.heroImage ? [fields.heroImage] : []), ...textPictures(body)];
    for (const p of named) {
      let file = p;
      try { file = decodeURIComponent(p); } catch { /* as it stands */ }
      if (!has(file.startsWith('./') ? `${dir}/${file.slice(2)}` : `public${file}`)) say(`${dir}/index.md`, `shows a picture that isn't there (${file.split('/').pop()})`);
    }
  }
  return out;
}
