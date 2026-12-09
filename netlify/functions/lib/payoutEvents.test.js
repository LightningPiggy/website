// Tests for lib/payoutEvents.js and btcpay-payout-webhook: `npm run test:functions`. BTCPay and
// Resend are stand-ins, so nothing here reaches the network or moves money.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const path = require('path');
const { handlePayoutEvent } = require('./payoutEvents');

const ENV = { BTCPAY_PAYOUT_STORE_ID: 'payouts1', BTCPAY_PAYOUT_API_KEY: 'payout-key' };
const event = (over = {}) => ({ type: 'PayoutUpdated', storeId: 'payouts1', payoutId: 'po1', pullPaymentId: null, payoutState: 'Cancelled', isRedelivery: false, ...over });
const PAYOUT = {
  id: 'po1', destination: 'designer@example.com', payoutAmount: '0.00001200', state: 'Cancelled',
  metadata: { source: 'designer-payout', invoiceId: 'inv1', fileId: 'lightningpiggy-v9-example.3mf', model: 'lightningpiggy-v9-example', share: 30, sats: 1200 },
};

function fakeBtcpay({ status = 200, payout = PAYOUT } = {}) {
  const calls = [];
  const fetchImpl = async (url, opts = {}) => {
    calls.push({ url: url.replace('https://btcpay.lightningpiggy.com', ''), auth: opts.headers && opts.headers.Authorization });
    return { ok: status < 300, status, json: async () => payout, text: async () => JSON.stringify(payout) };
  };
  return { calls, fetchImpl };
}
const notices = () => { const sent = []; return { sent, notify: async (subject, lines) => { sent.push({ subject, lines }); } }; };
const quiet = async (fn) => { const orig = [console.error, console.log]; console.error = console.log = () => {}; try { return await fn(); } finally { [console.error, console.log] = orig; } };

test('a cancelled designer payout emails oink@ with its details', async () => {
  const b = fakeBtcpay();
  const n = notices();
  const r = await handlePayoutEvent({ payload: event(), env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'notified');
  assert.deepEqual(b.calls, [{ url: '/api/v1/stores/payouts1/payouts/po1', auth: 'token payout-key' }]);
  assert.equal(n.sent.length, 1);
  assert.equal(n.sent[0].subject, 'Payout cancelled: lightningpiggy-v9-example');
  const text = n.sent[0].lines.join(' ');
  assert.match(text, /1200 sats to designer@example\.com/);
  assert.match(text, /30% share of invoice inv1/);
  assert.match(text, /cannot pay them twice/);
});

test('a completed payout is only logged', async () => {
  const b = fakeBtcpay();
  const n = notices();
  const r = await quiet(() => handlePayoutEvent({ payload: event({ payoutState: 'Completed' }), env: ENV, fetchImpl: b.fetchImpl, notify: n.notify }));
  assert.equal(r.action, 'logged');
  assert.equal(b.calls.length, 0);
  assert.equal(n.sent.length, 0);
});

test('other events, states and stores are ignored', async () => {
  const b = fakeBtcpay();
  const n = notices();
  for (const payload of [
    event({ type: 'PayoutCreated', payoutState: 'AwaitingApproval' }),
    event({ type: 'PayoutApproved', payoutState: 'AwaitingPayment' }),
    event({ payoutState: 'InProgress' }),
    event({ storeId: 'store1' }),               // the sales store, or any other
    event({ payoutId: '' }),
    { type: 'InvoiceSettled', storeId: 'payouts1', invoiceId: 'inv1' },
  ]) {
    const r = await handlePayoutEvent({ payload, env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
    assert.equal(r.action, 'ignored', JSON.stringify(payload));
  }
  // Without the payouts store set, nothing is trusted.
  const r = await handlePayoutEvent({ payload: event(), env: {}, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'ignored');
  assert.equal(b.calls.length, 0);
  assert.equal(n.sent.length, 0);
});

test('the email still goes out when BTCPay cannot be read', async () => {
  const b = fakeBtcpay({ status: 500 });
  const n = notices();
  const r = await quiet(() => handlePayoutEvent({ payload: event(), env: ENV, fetchImpl: b.fetchImpl, notify: n.notify }));
  assert.equal(r.action, 'notified');
  assert.equal(n.sent.length, 1);
  assert.equal(n.sent[0].subject, 'Payout cancelled: po1');
  assert.match(n.sent[0].lines.join(' '), /could not be read/);
});

test('a payout made by hand gets the plain wording', async () => {
  const b = fakeBtcpay({ payout: { id: 'po1', destination: 'someone@example.com', payoutAmount: '0.00005000', metadata: {} } });
  const n = notices();
  await handlePayoutEvent({ payload: event(), env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(n.sent[0].subject, 'Payout cancelled: po1');
  assert.match(n.sent[0].lines.join(' '), /0\.00005000 BTC to someone@example\.com/);
  assert.doesNotMatch(n.sent[0].lines.join(' '), /share of invoice/);
});

// The function itself: signature, then one email through Resend for a cancelled payout.
test('btcpay-payout-webhook checks the signature and emails oink@', async () => {
  const secret = 'payout-whsec';
  const saved = { env: { ...process.env }, fetch: globalThis.fetch };
  Object.assign(process.env, ENV, { BTCPAY_PAYOUT_WEBHOOK_SECRET: secret, RESEND_API_KEY: 're_test' });
  const calls = [];
  globalThis.fetch = async (url, opts = {}) => {
    calls.push({ url, body: opts.body ? JSON.parse(opts.body) : undefined });
    const data = url.includes('api.resend.com') ? { id: 'email-1' } : PAYOUT;
    return { ok: true, status: 200, json: async () => data, text: async () => JSON.stringify(data) };
  };
  try {
    const { handler } = require(path.join(__dirname, '..', 'btcpay-payout-webhook.js'));
    const body = JSON.stringify(event());
    const sig = 'sha256=' + crypto.createHmac('sha256', secret).update(body).digest('hex');

    assert.equal((await handler({ httpMethod: 'GET', headers: {} })).statusCode, 405);
    const forged = await quiet(() => handler({ httpMethod: 'POST', body, headers: { 'btcpay-sig': 'sha256=' + '0'.repeat(64) } }));
    assert.equal(forged.statusCode, 403);
    const unsigned = await quiet(() => handler({ httpMethod: 'POST', body, headers: {} }));
    assert.equal(unsigned.statusCode, 403);
    assert.equal(calls.length, 0, 'an unsigned event reached BTCPay or Resend');

    const res = await handler({ httpMethod: 'POST', body, headers: { 'btcpay-sig': sig } });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body, 'OK (notified)');
    const emails = calls.filter((c) => c.url.includes('api.resend.com'));
    assert.equal(emails.length, 1);
    assert.deepEqual(emails[0].body.to, ['oink@lightningpiggy.com']);
    assert.equal(emails[0].body.subject, 'Payout cancelled: lightningpiggy-v9-example');
  } finally {
    globalThis.fetch = saved.fetch;
    for (const k of Object.keys(process.env)) if (!(k in saved.env)) delete process.env[k];
    Object.assign(process.env, saved.env);
  }
});
