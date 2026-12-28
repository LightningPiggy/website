const test = require('node:test');
const assert = require('node:assert/strict');
const { bech32 } = require('bech32');
const { handler } = require('../create-nip05-invoice.js');

const npub = bech32.encode('npub', bech32.toWords(Buffer.alloc(32, 7)));
const names = { names: { oinker: 'a'.repeat(64) } };
const file = (body) => ({ ok: true, json: async () => ({ content: Buffer.from(body).toString('base64') }) });

// Runs an order with GitHub answering as given, and says whether an invoice was made.
async function order(handle, github, token = 'test') {
  const saved = { fetch: globalThis.fetch, error: console.error, env: { ...process.env } };
  let invoices = 0;
  console.error = () => {};
  Object.assign(process.env, { BTCPAY_NIP05_API_KEY: 'test', BTCPAY_NIP05_STORE_ID: 'test', GITHUB_TOKEN: token });
  globalThis.fetch = async (url) => {
    if (new URL(url).hostname === 'api.github.com') return github();
    invoices += 1;
    return { ok: true, text: async () => JSON.stringify({ id: 'inv', checkoutLink: 'https://example.com/i/inv' }) };
  };
  try {
    const res = await handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify({ handle, npub, amount: '5' }) });
    return { status: res.statusCode, body: JSON.parse(res.body), invoices };
  } finally {
    globalThis.fetch = saved.fetch;
    console.error = saved.error;
    process.env = saved.env;
  }
}

test('a free name gets an invoice, a taken one does not', async () => {
  const free = await order('newpiggy', () => file(JSON.stringify(names)));
  assert.deepEqual([free.status, free.invoices], [200, 1]);
  const taken = await order('oinker', () => file(JSON.stringify(names)));
  assert.deepEqual([taken.status, taken.invoices], [409, 0]);
  assert.match(taken.body.error, /already been taken/);
});

test('when the check fails, no invoice is made and the name is not called taken', async () => {
  const failures = {
    'expired key': [() => ({ ok: false, status: 401 })],
    'no connection': [() => { throw new TypeError('fetch failed'); }],
    'broken file': [() => file('not json')],
    'no key': [() => file(JSON.stringify(names)), ''],
  };
  for (const [why, args] of Object.entries(failures)) {
    const res = await order('newpiggy', ...args);
    assert.deepEqual([res.status, res.invoices], [503, 0], why);
    assert.match(res.body.error, /can't check whether this name is free/, why);
    assert.doesNotMatch(res.body.error, /taken/, why);
  }
});
