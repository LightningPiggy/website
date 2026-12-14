// Tests for lib/downloadReceipt.js and the receipt email in btcpay-webhook: `npm run test:functions`.
// Resend is a stand-in, so nothing here sends an email.
const test = require('node:test');
const assert = require('node:assert/strict');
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

test('the receipt email uses the design\'s details, not the old fixed text', async () => {
  const sent = [];
  const realFetch = global.fetch;
  const realKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = 'test-key';
  global.fetch = async (url, opts) => { sent.push(JSON.parse(opts.body)); return { ok: true, status: 200, json: async () => ({}) }; };
  const orig = [console.error, console.log];
  console.error = console.log = () => {};
  try {
    const { _sendDownloadReceipt } = require('../btcpay-webhook');
    await _sendDownloadReceipt('5', 'USD', { fileId: 'robotechy-p1-piglet.zip', buyerEmail: 'buyer@example.com' }, 'INV123');
  } finally {
    global.fetch = realFetch;
    [console.error, console.log] = orig;
    if (realKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = realKey;
  }
  const buyer = sent.find((m) => m.to[0] === 'buyer@example.com');
  assert.ok(buyer, 'the buyer gets a receipt');
  assert.doesNotMatch(buyer.html, /CC BY-SA|plain 3MF that any slicer opens|badges for its slot/);
  assert.match(buyer.html, /download\?invoice=INV123&file=robotechy-p1-piglet\.zip/);
  assert.match(buyer.html, /please follow that licence/);
});
