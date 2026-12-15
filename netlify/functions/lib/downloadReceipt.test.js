// Tests for lib/downloadReceipt.js and the receipt email in btcpay-webhook: `npm run test:functions`.
// Resend is a stand-in, so nothing here sends an email.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { receiptDetails } = require('./downloadReceipt');

const INFO = {
  'robotechy-p1-piglet': {
    title: 'P1 ROBOTECHY Piglet', page: 'https://lightningpiggy.com/build/cases/#p1-robotechy-piglet',
    creator: 'Ben Weeks and Lightning Piggy contributors', licence: { name: 'MIT', url: 'https://example.org/mit' },
    contents: { 'robotechy-p1-piglet.zip': ['Display.stl', 'Back.stl', 'LICENSE.txt', 'README.txt'] },
  },
  'P1 ZapStand_Lion': {
    title: 'P1 ZapStand · Lion', page: 'https://lightningpiggy.com/build/cases/#p1-zapstand',
    creator: 'Jake', licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    contents: { 'P1 ZapStand_Lion.zip': ['P1 ZapStand_Lion.3mf', 'README.txt', 'P1 ZapStand_Lion_Assembly.pdf'] },
  },
  'lightningpiggy-v1-zapbox': {
    title: 'Classic ZapBox!', page: 'https://lightningpiggy.com/build/cases/#classic-zapbox',
    creator: 'Richard', licence: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  },
  'odd-<design>': { title: 'A <b>bold</b> "design"', page: 'https://lightningpiggy.com/build/cases/#odd', creator: 'Ann & Bo', licence: null },
};

test('each design gets its own licence and designer', () => {
  const piglet = receiptDetails('robotechy-p1-piglet.zip', INFO);
  assert.match(piglet.licence, /P1 ROBOTECHY Piglet is by Ben Weeks and Lightning Piggy contributors, shared under the <a href="https:\/\/example.org\/mit"[^>]*>MIT<\/a> licence/);
  assert.doesNotMatch(piglet.licence, /CC BY-SA/);
  const lion = receiptDetails('P1 ZapStand_Lion.zip', INFO);
  assert.match(lion.licence, />CC BY-SA 4\.0<\/a> licence/);
  assert.match(lion.licence, /is by Jake/);
  assert.match(receiptDetails('lightningpiggy-v1-zapbox.3mf', INFO).licence, />CC0<\/a> licence/);
});

test('a zip lists what it holds and points to its README', () => {
  const piglet = receiptDetails('robotechy-p1-piglet.zip', INFO);
  assert.match(piglet.files, /<strong>Display\.stl<\/strong>, <strong>Back\.stl<\/strong>, <strong>LICENSE\.txt<\/strong>, <strong>README\.txt<\/strong>\./);
  assert.match(piglet.files, /start with README\.txt/);
  assert.doesNotMatch(piglet.files, /stand|badges|assembly sheet/i);
  assert.match(receiptDetails('P1 ZapStand_Lion.zip', INFO).files, /P1 ZapStand_Lion_Assembly\.pdf/);
});

test('titles, pages and buttons come from the design', () => {
  const lion = receiptDetails('P1 ZapStand_Lion.zip', INFO);
  assert.equal(lion.title, 'P1 ZapStand · Lion');
  assert.equal(lion.button, 'Download P1 ZapStand · Lion (ZIP)');
  assert.match(lion.pageNote, /href="https:\/\/lightningpiggy\.com\/build\/cases\/#p1-zapstand"/);
});

test('other formats get a note of their own', () => {
  assert.match(receiptDetails('lightningpiggy-v1-zapbox.3mf', INFO).files, /3MF: open it in your slicer/);
  assert.match(receiptDetails('x.stl', INFO).files, /STL mesh/);
  assert.match(receiptDetails('x.stp', INFO).files, /STEP CAD model/);
  assert.equal(receiptDetails('x.stp', INFO).button, 'Download x (STEP)');
});

test('a design without an entry, or without download-info.json, is described in general terms', () => {
  for (const info of [INFO, {}]) {
    const d = receiptDetails('lightningpiggy-v9-mystery.zip', info);
    assert.equal(d.title, 'mystery');
    assert.equal(d.page, 'https://lightningpiggy.com/build/cases/');
    assert.match(d.licence, /Its designer and licence are on <a href="https:\/\/lightningpiggy\.com\/build\/cases\/"/);
    assert.match(d.files, /Unzip it to find the print files/);
    assert.doesNotMatch(d.licence + d.files, /CC BY-SA|stand|badges/);
  }
});

test('everything from the data is escaped', () => {
  const d = receiptDetails('odd-<design>.3mf', INFO);
  assert.doesNotMatch(d.button + d.licence + d.pageNote, /<b>|"design"/);
  assert.match(d.button, /A &lt;b&gt;bold&lt;\/b&gt; &quot;design&quot;/);
  assert.match(d.licence, /Its designer and licence are on/);
});

// The build script, run the way `npm run build` runs it (Node runs src/data/cases.ts as is).
const ROOT = path.join(__dirname, '..', '..', '..');
const BUNDLED = path.join(ROOT, 'netlify', 'private', 'downloads', 'cases');
const stemOf = (f) => f.replace(/\.(3mf|stl|step|stp|zip)$/i, '');
function buildInfo(out) {
  execFileSync(process.execPath, ['scripts/download-info.mjs', ...(out ? [out] : [])], { cwd: ROOT, stdio: 'ignore' });
}

test('the build script describes every paid download, and nothing else', () => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'download-info-')), 'info.json');
  buildInfo(out);
  const info = JSON.parse(fs.readFileSync(out, 'utf8'));
  const files = fs.readdirSync(BUNDLED);
  const models = new Set(files.map(stemOf));
  for (const f of files) {
    const e = info[stemOf(f)];
    assert.ok(e, `${f} has an entry`);
    assert.ok(e.title && e.creator && e.licence?.name, `${f} has a title, designer and licence`);
    assert.match(e.page, /^https:\/\/lightningpiggy\.com\/build\/cases\/#[a-z0-9-]+$/);
    if (/\.zip$/i.test(f)) assert.ok(e.contents[f].length, `${f}: its files are listed`);
  }
  assert.deepEqual(Object.keys(info).filter((m) => !models.has(m)), [], 'no free downloads');
  assert.equal(info['P1 ZapStand_Lion'].title, 'P1 ZapStand · Lion');
  assert.equal(info['robotechy-p1-piglet'].licence.name, 'MIT');
  assert.ok(info['robotechy-p1-piglet'].contents['robotechy-p1-piglet.zip'].includes('README.txt'));
  assert.ok(!Object.values(info).some((e) => Object.values(e.contents || {}).flat().some((n) => n.endsWith('/') || n.startsWith('__MACOSX/'))));
});

// Sends the receipts for fileId through btcpay-webhook with Resend stubbed, and returns the
// buyer's email as Resend gets it. Uses the download-info.json the build writes, as the deployed function does.
async function buyerReceipt(fileId) {
  buildInfo();
  for (const m of ['./download-info.json', './downloadReceipt', '../btcpay-webhook']) delete require.cache[require.resolve(m)];
  const sent = [];
  const realFetch = global.fetch;
  const realKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = 'test-key';
  global.fetch = async (url, opts) => { sent.push(JSON.parse(opts.body)); return { ok: true, status: 200, json: async () => ({}) }; };
  const orig = [console.error, console.log];
  console.error = console.log = () => {};
  try {
    const { _sendDownloadReceipt } = require('../btcpay-webhook');
    await _sendDownloadReceipt('5', 'USD', { fileId, buyerEmail: 'buyer@example.com' }, 'INV123');
  } finally {
    global.fetch = realFetch;
    [console.error, console.log] = orig;
    if (realKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = realKey;
  }
  const buyer = sent.find((m) => m.to[0] === 'buyer@example.com');
  assert.ok(buyer, 'the buyer gets a receipt');
  return buyer;
}

test('the receipt email names the design, its licence and its files', async () => {
  const { html, subject, from, reply_to } = await buyerReceipt('robotechy-p1-piglet.zip');
  assert.equal(subject, 'Thank you for supporting Lightning Piggy: P1 ROBOTECHY Piglet');
  assert.ok(html.includes('Thank you for supporting Lightning Piggy'), 'the heading is the start of the subject');
  assert.equal(from, 'Lightning Piggy <receipts@mail.lightningpiggy.com>');
  assert.equal(reply_to, 'oink@lightningpiggy.com');
  assert.doesNotMatch(html, /CC BY-SA|plain 3MF that any slicer opens|badges for its slot/);
  assert.match(html, /Download P1 ROBOTECHY Piglet \(ZIP\)/);
  assert.match(html, />MIT<\/a> licence/);
  assert.match(html, /<strong>Display\.stl<\/strong>/);
  assert.match(html, /start with README\.txt/);
  assert.match(html, /href="https:\/\/lightningpiggy\.com\/build\/cases\/#p1-robotechy-piglet"/);
  assert.match(html, /download\?invoice=INV123&file=robotechy-p1-piglet\.zip/);
});

test('an old file name gets its design\'s receipt, with no second link to the same file', async () => {
  const { html } = await buyerReceipt('lightningpiggy-v2-zapstand.3mf');
  assert.match(html, /Download P1 ZapStand · Classic \(ZIP\)/);
  assert.match(html, />CC BY-SA 4\.0<\/a> licence/);
  assert.doesNotMatch(html, /Also included/);
});
