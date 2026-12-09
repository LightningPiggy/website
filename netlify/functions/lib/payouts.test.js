// Tests for lib/payouts.js: `npm run test:functions`. BTCPay is a stand-in that records every
// call, so nothing here reaches the network or moves money.
const test = require('node:test');
const assert = require('node:assert/strict');
const { designerPayout, planPayout, parseConfig, configProblems, soldModels, paidSats, btcToSats, satsToBtc, forLog } = require('./payouts');

const FILE = 'lightningpiggy-v9-example.3mf';
const ADDRESS = 'designer@example.com';
const CONFIG = JSON.stringify({ 'lightningpiggy-v9-example': { to: ADDRESS, share: 30 } });
const ENV = {
  DESIGN_PAYOUTS: CONFIG,
  BTCPAY_PAYOUT_API_KEY: 'payout-key',
  BTCPAY_API_KEY: 'invoice-key',
  BTCPAY_STORE_ID: 'store1',
  BTCPAY_PAYOUT_STORE_ID: 'payouts1',
};

// A stand-in for BTCPay: answers by method and path, and records each call.
function fakeBtcpay({ paidBtc = '0.00010000', payouts = [], createStatus = 200, errorBody = { message: 'nope' } } = {}) {
  const calls = [];
  const fetchImpl = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    const path = url.replace('https://btcpay.lightningpiggy.com', '');
    calls.push({ method, path, auth: opts.headers && opts.headers.Authorization, body: opts.body ? JSON.parse(opts.body) : undefined });
    const reply = (status, data) => ({ ok: status < 300, status, text: async () => JSON.stringify(data) });
    if (method === 'GET' && path.startsWith('/api/v1/stores/store1/invoices/') && path.endsWith('/payment-methods')) {
      return reply(200, [
        { paymentMethodId: 'BTC-CHAIN', currency: 'BTC', totalPaid: paidBtc },
        { paymentMethodId: 'BTC-LN', currency: 'BTC', totalPaid: paidBtc },
      ]);
    }
    if (method === 'GET' && path.startsWith('/api/v1/stores/payouts1/payouts')) return reply(200, payouts);
    if (method === 'POST' && path === '/api/v1/stores/payouts1/payouts') {
      return createStatus === 200 ? reply(200, { id: 'payout-1', state: 'AwaitingPayment' }) : reply(createStatus, errorBody);
    }
    return reply(404, { message: 'unexpected call' });
  };
  return { calls, fetchImpl };
}
// The designs on sale, as the tests see them (the real list is the private downloads).
const MODELS = new Set(['lightningpiggy-v9-example', 'lightningpiggy-v2-zapbox']);
const pay = (opts) => designerPayout({ listModels: () => MODELS, ...opts });
const notices = () => { const sent = []; return { sent, notify: async (subject, lines) => { sent.push({ subject, lines }); } }; };

test('btcToSats reads BTCPay amounts exactly', () => {
  assert.equal(btcToSats('0.00012345'), 12345);
  assert.equal(btcToSats('1'), 100000000);
  assert.equal(btcToSats('0.1'), 10000000);
  assert.equal(btcToSats('0.000123456'), 12345);   // below a sat is dropped
  assert.equal(btcToSats(''), 0);
  assert.equal(btcToSats('-1'), 0);
  assert.equal(satsToBtc(2000), '0.00002000');
});

test('parseConfig keeps good entries and skips bad ones without logging addresses', () => {
  const logged = [];
  const orig = console.error;
  console.error = (...a) => logged.push(a.join(' '));
  try {
    const c = parseConfig(JSON.stringify({
      good: { to: ADDRESS, share: 30 },
      noShare: { to: 'secret-designer@example.com', share: 0 },
      tooMuch: { to: 'secret-designer@example.com', share: 101 },
      badAddress: { to: 'not an address', share: 30 },
    }));
    assert.deepEqual([...c.keys()], ['good']);
    assert.equal(parseConfig('{not json').size, 0);
    assert.equal(parseConfig('').size, 0);
    assert.equal(parseConfig(undefined).size, 0);
  } finally {
    console.error = orig;
  }
  assert.ok(logged.length >= 3);
  assert.ok(logged.every((l) => !l.includes('secret-designer')), 'an address reached the logs');
});

test('paidSats uses the BTC total, 0 when nothing was paid', () => {
  assert.equal(paidSats([{ currency: 'BTC', totalPaid: '0.00004000' }]), 4000);
  assert.equal(paidSats([]), 0);
  assert.equal(paidSats(null), 0);
});

test('planPayout: no share, nothing paid, pay and hold', () => {
  const config = parseConfig(CONFIG);
  const methods = (btc) => [{ currency: 'BTC', totalPaid: btc }];
  assert.equal(planPayout({ fileId: 'lightningpiggy-v2-zapbox.3mf', paymentMethods: methods('0.0001'), config }).action, 'none');
  assert.equal(planPayout({ fileId: FILE, paymentMethods: methods('0'), config }).action, 'none');
  const pay = planPayout({ fileId: FILE, paymentMethods: methods('0.00012345'), config });
  assert.equal(pay.action, 'pay');
  assert.equal(pay.sats, 3703);                     // 30% of 12,345, rounded down
  assert.equal(pay.to, ADDRESS);
  // Another format of the same model counts too.
  assert.equal(planPayout({ fileId: 'lightningpiggy-v9-example.stl', paymentMethods: methods('0.0001'), config }).action, 'pay');
  assert.equal(planPayout({ fileId: FILE, paymentMethods: methods('0.01'), config, maxSats: 1000 }).action, 'hold');
});

test('a design without a share never calls BTCPay', async () => {
  const b = fakeBtcpay();
  const n = notices();
  const r = await pay({ invoiceId: 'inv1', fileId: 'lightningpiggy-v2-zapbox.3mf', env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'none');
  assert.equal(b.calls.length, 0);
  assert.equal(n.sent.length, 0);
});

test('pays the share as a pre-approved Lightning payout, with the right keys and stores', async () => {
  const b = fakeBtcpay({ paidBtc: '0.00004000' });
  const n = notices();
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'paid');
  assert.equal(r.payoutId, 'payout-1');
  assert.deepEqual(b.calls.map((c) => `${c.method} ${c.path}`), [
    'GET /api/v1/stores/store1/invoices/inv1/payment-methods',   // the sale: the sales store
    'GET /api/v1/stores/payouts1/payouts?includeCancelled=true', // payouts: the payouts store
    'POST /api/v1/stores/payouts1/payouts',
  ]);
  assert.equal(b.calls[0].auth, 'token invoice-key');   // reading the invoice: the invoice key
  assert.equal(b.calls[1].auth, 'token payout-key');    // payouts: only the payout key
  assert.equal(b.calls[2].auth, 'token payout-key');
  assert.deepEqual(b.calls[2].body, {
    destination: ADDRESS,
    amount: '0.00001200',
    payoutMethodId: 'BTC-LN',
    approved: true,
    metadata: { source: 'designer-payout', invoiceId: 'inv1', fileId: FILE, model: 'lightningpiggy-v9-example', share: 30, sats: 1200 },
  });
  assert.equal(n.sent.length, 1);
  assert.match(n.sent[0].subject, /1200 sats/);
});

test('a webhook delivered twice pays once', async () => {
  const b = fakeBtcpay({ payouts: [{ id: 'payout-0', state: 'Completed', metadata: { invoiceId: 'inv1' } }] });
  const n = notices();
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'duplicate');
  assert.equal(b.calls.filter((c) => c.method === 'POST').length, 0);
  assert.equal(n.sent.length, 0);
});

test('a cancelled payout for the invoice also stops a second one', async () => {
  const b = fakeBtcpay({ payouts: [{ id: 'payout-0', state: 'Cancelled', metadata: { invoiceId: 'inv1' } }] });
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl });
  assert.equal(r.action, 'duplicate');
  assert.equal(b.calls.filter((c) => c.method === 'POST').length, 0);
});

test('the default limit is 10,000 sats', async () => {
  const config = parseConfig(CONFIG);
  const methods = (btc) => [{ currency: 'BTC', totalPaid: btc }];
  assert.equal(planPayout({ fileId: FILE, paymentMethods: methods('0.00033333'), config }).action, 'pay');   // 9,999 sats
  assert.equal(planPayout({ fileId: FILE, paymentMethods: methods('0.00033337'), config }).action, 'hold');  // 10,001 sats
  const b = fakeBtcpay({ paidBtc: '0.00050000' });                                                          // 15,000 sats
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl, notify: notices().notify });
  assert.equal(r.action, 'held');
  assert.equal(b.calls.filter((c) => c.method === 'POST').length, 0);
});

test('a failed payout tells the team to cancel it before paying by hand', async () => {
  const b = fakeBtcpay({ createStatus: 500 });
  const n = notices();
  const orig = console.error;
  console.error = () => {};
  try {
    await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
  } finally {
    console.error = orig;
  }
  assert.match(n.sent[0].lines.join(' '), /cancel it first/);
});

test('a share over the limit is held and the team is told', async () => {
  const b = fakeBtcpay({ paidBtc: '0.01000000' });
  const n = notices();
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: { ...ENV, DESIGN_PAYOUT_MAX_SATS: '1000' }, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'held');
  assert.equal(b.calls.filter((c) => c.method === 'POST').length, 0);
  assert.equal(n.sent.length, 1);
  assert.match(n.sent[0].subject, /held/);
});

test('a failed payout is reported, not thrown', async () => {
  const b = fakeBtcpay({ createStatus: 500 });
  const n = notices();
  const orig = console.error;
  console.error = () => {};
  try {
    const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
    assert.equal(r.action, 'failed');
  } finally {
    console.error = orig;
  }
  assert.equal(n.sent.length, 1);
  assert.match(n.sent[0].subject, /failed/);
});

test('without the payout key nothing is sent and the team is told', async () => {
  const b = fakeBtcpay();
  const n = notices();
  const env = { ...ENV };
  delete env.BTCPAY_PAYOUT_API_KEY;
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'failed');
  assert.equal(b.calls.length, 0);
  assert.equal(n.sent.length, 1);
});

test('nothing paid (an invoice marked settled by hand) pays nothing', async () => {
  const b = fakeBtcpay({ paidBtc: '0' });
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl });
  assert.equal(r.action, 'none');
  assert.equal(b.calls.filter((c) => c.method === 'POST').length, 0);
});

test('without the payouts store nothing is sent and the team is told', async () => {
  const b = fakeBtcpay();
  const n = notices();
  const env = { ...ENV };
  delete env.BTCPAY_PAYOUT_STORE_ID;
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env, fetchImpl: b.fetchImpl, notify: n.notify });
  assert.equal(r.action, 'failed');
  assert.equal(b.calls.length, 0);   // never falls back to the sales store
  assert.equal(n.sent.length, 1);
  assert.match(n.sent[0].lines[0], /BTCPAY_PAYOUT_STORE_ID/);
});

test('forLog masks Lightning addresses and LNURLs', () => {
  assert.equal(forLog('could not pay designer@example.com.'), 'could not pay [address]');
  assert.equal(forLog('to=designer%40example.com&x=1'), '[address]');
  assert.equal(forLog('bad LNURL1DP68GURN8GHJ7UM9WFMXJCM99E3K7MF0V9CXJ0M385EKVCENXC6R2C35XVUKXEFCV5MKVV34X5EKZD3EV56NYD3HXQURZEPEXEJXXEPNXSCRVWFNV9NXZCN9XQ6XYEFHVGCXXCMYXYMNSERXFQ5FNS here'), 'bad [lnurl] here');
  assert.equal(forLog(undefined), '');
});

test('a failed payout keeps the designer\'s address out of the logs', async () => {
  const b = fakeBtcpay({ createStatus: 400, errorBody: [{ path: 'destination', message: `Could not resolve ${ADDRESS}` }] });
  const n = notices();
  const logged = [];
  const orig = console.error;
  console.error = (...a) => logged.push(a.join(' '));
  try {
    const r = await pay({ invoiceId: 'inv1', fileId: FILE, env: ENV, fetchImpl: b.fetchImpl, notify: n.notify });
    assert.equal(r.action, 'failed');
  } finally {
    console.error = orig;
  }
  assert.ok(logged.some((l) => l.includes('inv1') && l.includes('[address]')), 'the failure was not logged');
  assert.ok(logged.every((l) => !l.includes(ADDRESS)), 'the address reached the logs');
  // oink@ still gets the whole error, address included, to act on.
  assert.match(n.sent[0].lines.join(' '), /designer@example\.com/);
});

test('configProblems names broken and misspelt entries, never their addresses', () => {
  const quiet = console.error; console.error = () => {};
  try {
    assert.deepEqual(configProblems('', MODELS).problems, []);
    assert.deepEqual(configProblems(CONFIG, MODELS).problems, []);
    assert.match(configProblems('{not json', MODELS).problems[0], /not valid JSON/);
    assert.match(configProblems('[1]', MODELS).problems[0], /JSON object/);
    const p = configProblems(JSON.stringify({
      'lightningpiggy-v9-example': { to: ADDRESS, share: 30 },
      'lightningpiggy-v9-exampel': { to: 'secret-designer@example.com', share: 30 },   // misspelt
      'lightningpiggy-v2-zapbox': { to: 'secret-designer@example.com', share: 0 },     // no share
    }), MODELS);
    assert.deepEqual([...p.config.keys()], ['lightningpiggy-v9-example', 'lightningpiggy-v9-exampel']);
    assert.equal(p.problems.length, 2);
    assert.match(p.problems.join(' '), /lightningpiggy-v2-zapbox needs a Lightning address/);
    assert.match(p.problems.join(' '), /lightningpiggy-v9-exampel matches no download/);
    assert.ok(p.problems.every((t) => !t.includes('secret-designer')), 'an address reached a problem text');
    // When the downloads can't be listed, nothing is called a misspelling.
    assert.deepEqual(configProblems(JSON.stringify({ anything: { to: ADDRESS, share: 30 } }), null).problems, []);
  } finally { console.error = quiet; }
});

test('soldModels lists the real downloads by design name', () => {
  const models = soldModels();
  assert.ok(models && models.has('lightningpiggy-v2-zapbox') && models.has('P1 ZapStand_Classic'));
});

test('a broken DESIGN_PAYOUTS is emailed on every sale, and good entries still pay', async () => {
  const quiet = console.error; console.error = () => {};
  try {
    // Unreadable: one email, no BTCPay calls.
    let b = fakeBtcpay(); let n = notices();
    let r = await pay({ invoiceId: 'inv1', fileId: 'lightningpiggy-v2-zapbox.3mf', env: { ...ENV, DESIGN_PAYOUTS: '{oops' }, fetchImpl: b.fetchImpl, notify: n.notify });
    assert.equal(r.action, 'none');
    assert.equal(b.calls.length, 0);
    assert.equal(n.sent.length, 1);
    assert.equal(n.sent[0].subject, 'Designer payouts: DESIGN_PAYOUTS needs fixing');
    assert.match(n.sent[0].lines.join(' '), /not valid JSON.*invoice inv1 for lightningpiggy-v2-zapbox\.3mf/);

    // A good entry next to a misspelt one: the sale is paid, and oink@ hears about the typo.
    b = fakeBtcpay({ paidBtc: '0.00004000' }); n = notices();
    const env = { ...ENV, DESIGN_PAYOUTS: JSON.stringify({ 'lightningpiggy-v9-example': { to: ADDRESS, share: 30 }, 'lightningpiggy-v1-zapbx': { to: ADDRESS, share: 10 } }) };
    r = await pay({ invoiceId: 'inv1', fileId: FILE, env, fetchImpl: b.fetchImpl, notify: n.notify });
    assert.equal(r.action, 'paid');
    assert.deepEqual(n.sent.map((x) => x.subject), ['Designer payouts: DESIGN_PAYOUTS needs fixing', 'Designer payout: 1200 sats for lightningpiggy-v9-example']);
    assert.match(n.sent[0].lines.join(' '), /lightningpiggy-v1-zapbx matches no download/);
    assert.match(n.sent[0].lines.join(' '), /has a good entry and is paid as usual/);
  } finally { console.error = quiet; }
});

test('no DESIGN_PAYOUTS at all is not a problem', async () => {
  const b = fakeBtcpay(); const n = notices();
  const env = { ...ENV }; delete env.DESIGN_PAYOUTS;
  const r = await pay({ invoiceId: 'inv1', fileId: FILE, env, fetchImpl: b.fetchImpl, notify: n.notify, listModels: () => { throw new Error('should not list'); } });
  assert.equal(r.action, 'none');
  assert.equal(n.sent.length, 0);
});
