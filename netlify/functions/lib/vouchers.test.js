// Tests for lib/vouchers.js: `npm run test:functions`. The store is a stand-in in memory that
// writes "only if new" as Netlify Blobs does, so nothing here reaches the network.
const test = require('node:test');
const assert = require('node:assert/strict');
const { ALPHABET, readNumber, newNumber, designsOnSale, createVouchers, forLog, storeNameFor } = require('./vouchers');
const downloads = require('./downloads');

// The real files, with information of our own about three designs.
const INFO = {
  'lightningpiggy-v2-zapbox': { title: 'P1 ZapBox!' },
  'P1 ZapStand_Lion': { title: 'P1 ZapStand · Lion' },
  'lightningpiggy-v1-robotechy': { title: 'Classic ROBOTECHY' },
  'lightningpiggy-v9-gone': { title: 'No file any more' },
};
const DESIGNS = designsOnSale({ info: INFO, notYet: ['lightningpiggy-v1-robotechy'] });
const ZAPBOX = 'lightningpiggy-v2-zapbox.3mf';
const LION = 'P1 ZapStand_Lion.zip';
const ROBOTECHY = 'lightningpiggy-v1-robotechy.3mf';
const N = 'PIGGY-7K4M-Q2XD';

function fakeStore() {
  const data = new Map();
  const pause = () => new Promise((go) => setImmediate(go));
  return {
    data,
    async get(key) { await pause(); return data.has(key) ? JSON.parse(data.get(key)) : null; },
    async setJSON(key, value, { onlyIfNew } = {}) {
      await pause();
      if (onlyIfNew && data.has(key)) return { modified: false };
      data.set(key, JSON.stringify(value));
      return { modified: true, etag: '"x"' };
    },
    async list({ prefix }) { await pause(); return { blobs: [...data.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
  };
}
let tick = 0;
const book = (store = fakeStore(), more = {}) => Object.assign(createVouchers({ store, designs: DESIGNS, now: () => new Date(Date.UTC(2027, 0, 1, 0, 0, tick++)).toISOString(), ...more }), { store });

test('a number is read however it was typed, and nothing else is one', () => {
  for (const s of [N, 'piggy-7k4m-q2xd', '7k4mq2xd', ' PIGGY 7K4M Q2XD ', '7K4M–Q2XD']) assert.equal(readNumber(s), N, s);
  for (const s of ['', 'PIGGY', 'PIGGY-7K4M', `${N}2`, 'PIGGY-0K4M-Q2XD', 'PIGGY-IK4M-Q2XD', '../issued/x', null, undefined, 5, {}, ['7K4MQ2XD'], N.padEnd(61)]) assert.equal(readNumber(s), null, String(s));
});

test('new numbers have the shape, and differ', () => {
  const made = Array.from({ length: 500 }, newNumber);
  assert.equal(new Set(made).size, 500);
  for (const n of made) assert.equal(readNumber(n), n);
  assert.equal(new Set(ALPHABET).size, 31);
});

test('the designs: those with a file, and which ones vouchers cover', () => {
  assert.deepEqual(DESIGNS, [
    { file: ZAPBOX, title: 'P1 ZapBox!', covered: true },
    { file: LION, title: 'P1 ZapStand · Lion', covered: true },
    { file: ROBOTECHY, title: 'Classic ROBOTECHY', covered: false },
  ]);
});

test('a number that was never issued opens nothing', async () => {
  const b = book();
  assert.deepEqual(await b.look(N), { state: 'unknown' });
  assert.deepEqual(await b.use(N, ZAPBOX), { state: 'unknown' });
  assert.equal(await b.opens(N, ZAPBOX), null);
  assert.equal(b.store.data.size, 0);
});

test('for any design: looking uses nothing up, using it is for one design and for good', async () => {
  const b = book();
  assert.deepEqual(await b.issue(N, 'any'), { ok: true });
  assert.deepEqual(await b.look(N), { state: 'unclaimed', any: true });
  assert.deepEqual(await b.look(N), { state: 'unclaimed', any: true });
  assert.equal(await b.opens(N, LION), null, 'no file before it is used');
  const used = await b.use(N, LION);
  assert.equal(used.state, 'claimed');
  assert.deepEqual(used.design, { file: LION, title: 'P1 ZapStand · Lion' });
  assert.deepEqual(used.files, [LION]);
  // a second design: still the first one
  assert.deepEqual(await b.use(N, ZAPBOX), used);
  assert.equal(await b.opens(N, ZAPBOX), null);
  assert.equal(await b.opens(N, LION), LION);
  assert.equal(await b.opens(N, 'P1 ZapStand_Kitty.zip'), null);
});

test('for one design: only that one, and a wrong one uses nothing up', async () => {
  const b = book();
  await b.issue(N, ZAPBOX);
  const design = { file: ZAPBOX, title: 'P1 ZapBox!' };
  assert.deepEqual(await b.look(N), { state: 'unclaimed', any: false, design });
  for (const wrong of [LION, ROBOTECHY, 'lightningpiggy-v2-zapbox-35.3mf', 'no-such.3mf', '../../package.json', '', null, 7]) {
    assert.deepEqual(await b.use(N, wrong), { state: 'other', any: false, design }, String(wrong));
  }
  assert.equal((await b.look(N)).state, 'unclaimed');
  assert.equal((await b.use(N, ZAPBOX)).state, 'claimed');
});

test('a design vouchers don\'t cover yet: none is issued for it, and "any" leaves it out', async () => {
  const b = book();
  assert.deepEqual(await b.issue(N, ROBOTECHY), { refused: 'design' });
  assert.deepEqual(await b.issue(N, 'no-such.3mf'), { refused: 'design' });
  assert.deepEqual(await b.issue(N, undefined), { refused: 'design' });
  await b.issue(N, 'any');
  assert.equal((await b.use(N, ROBOTECHY)).state, 'other');
  assert.equal((await b.look(N)).state, 'unclaimed');
});

test('two claims at the same moment: one design wins, and both hear which', async () => {
  for (let i = 0; i < 20; i++) {
    const b = book();
    await b.issue(N, 'any');
    const [one, two] = await Promise.all([b.use(N, LION), b.use(N, ZAPBOX)]);
    assert.equal(one.state, 'claimed');
    assert.deepEqual(one, two);
    const open = (await Promise.all([b.opens(N, LION), b.opens(N, ZAPBOX)])).filter(Boolean);
    assert.deepEqual(open, [one.design.file]);
  }
});

test('a claim and a cancel at the same moment: one of them counts', async () => {
  for (const order of [0, 1]) {
    const b = book();
    await b.issue(N, ZAPBOX);
    const asks = [() => b.use(N, ZAPBOX), () => b.cancel(N)];
    if (order) asks.reverse();
    const [x, y] = await Promise.all(asks.map((ask) => ask()));
    assert.deepEqual(x, y);
    assert.equal(x.state, order ? 'cancelled' : 'claimed');
    assert.equal(await b.opens(N, ZAPBOX), order ? null : ZAPBOX);
  }
});

test('cancelling: an unclaimed one stops working, a claimed one stays claimed', async () => {
  const b = book();
  await b.issue(N, 'any');
  assert.equal((await b.cancel(N)).state, 'cancelled');
  assert.equal((await b.cancel(N)).state, 'cancelled', 'again');
  assert.equal((await b.use(N, LION)).state, 'cancelled');
  assert.equal(await b.opens(N, LION), null);
  const other = 'PIGGY-2222-3333';
  await b.issue(other, 'any');
  await b.use(other, LION);
  assert.equal((await b.cancel(other)).state, 'claimed');
  assert.equal(await b.opens(other, LION), LION);
  assert.equal((await b.cancel('PIGGY-4444-4444')).state, 'unknown');
});

test('issuing the same one again is safe; the same number for something else is refused', async () => {
  const b = book();
  await b.issue(N, 'any');
  const first = b.store.data.get(`issued/${N}`);
  assert.deepEqual(await b.issue(N, 'any'), { ok: true });
  assert.equal(b.store.data.get(`issued/${N}`), first);
  assert.deepEqual(await b.issue(N, LION), { refused: 'taken' });
  await b.use(N, LION);
  assert.deepEqual(await b.issue(N, 'any'), { ok: true });
  assert.equal((await b.look(N)).state, 'claimed', 'asking again never makes a used one new');
});

test('the admin\'s list: every voucher and how it stands, newest first, without the files', async () => {
  const b = book();
  assert.deepEqual(await b.list(), []);
  const [a, c, d] = ['PIGGY-AAAA-AAAA', 'PIGGY-CCCC-CCCC', 'PIGGY-DDDD-DDDD'];
  await b.issue(a, 'any'); await b.issue(c, ZAPBOX); await b.issue(d, 'any');
  await b.use(a, LION); await b.cancel(d);
  const list = await b.list();
  assert.deepEqual(list.map((v) => [v.number, v.for, v.state]), [[d, 'any', 'cancelled'], [c, ZAPBOX, 'unclaimed'], [a, 'any', 'claimed']]);
  assert.deepEqual(list[2].design, { file: LION, title: 'P1 ZapStand · Lion' });
  assert.ok(list[2].claimedAt && list[0].cancelledAt && list.every((v) => v.issuedAt && !('files' in v)));
});

test('many vouchers are all listed', async () => {
  const b = book();
  const made = Array.from({ length: 130 }, newNumber);
  for (const n of made) await b.issue(n, 'any');
  assert.deepEqual(new Set((await b.list()).map((v) => v.number)), new Set(made));
});

test('a design taken off the page later: an unused voucher says so, a used one still opens its files', async () => {
  const store = fakeStore();
  const b = book(store);
  const other = 'PIGGY-2222-3333';
  await b.issue(N, ZAPBOX); await b.issue(other, ZAPBOX); await b.use(other, ZAPBOX);
  const later = book(store, { designs: DESIGNS.filter((d) => d.file !== ZAPBOX) });
  assert.deepEqual(await later.look(N), { state: 'withdrawn' });
  assert.equal((await later.use(N, ZAPBOX)).state, 'withdrawn');
  assert.equal(await later.opens(other, ZAPBOX), ZAPBOX);
  assert.equal((await later.cancel(N)).state, 'cancelled');
});

test('a file with a new name: a voucher under the earlier one still opens it', async () => {
  const b = createVouchers({ store: fakeStore() , designs: [{ file: 'P1 ZapStand_Classic.zip', title: 'P1 ZapStand · Classic', covered: true }] });
  await b.issue(N, 'any');
  const v = await b.use(N, 'lightningpiggy-v2-zapstand.3mf');
  assert.equal(v.design.file, 'P1 ZapStand_Classic.zip');
  assert.ok(await b.opens(N, 'lightningpiggy-v2-zapstand.3mf'));
});

test('every format of the design comes with it', async () => {
  const shop = { ...downloads, formatsFor: (f) => (downloads.stemOf(f) === downloads.stemOf(ZAPBOX) ? [ZAPBOX, ZAPBOX.replace('3mf', 'stl')] : []), resolveFile: (f) => `/x/${f}` };
  const b = book(fakeStore(), { shop });
  await b.issue(N, ZAPBOX);
  assert.deepEqual((await b.use(N, ZAPBOX.replace('3mf', 'stl'))).files, [ZAPBOX, ZAPBOX.replace('3mf', 'stl')]);
  assert.equal(await b.opens(N, ZAPBOX.replace('3mf', 'stl')), ZAPBOX.replace('3mf', 'stl'));
});

test('a store that fails is an error, never a used voucher or an unknown one', async () => {
  const store = fakeStore();
  const b = book(store);
  await b.issue(N, 'any');
  const setJSON = store.setJSON;
  store.setJSON = async () => { throw new Error(`store down for used/${N}`); };
  await assert.rejects(b.use(N, LION));
  store.setJSON = setJSON;
  assert.equal((await b.look(N)).state, 'unclaimed');
  store.get = async () => { throw new Error('store down'); };
  await assert.rejects(b.look(N));
});

test('the log never has a number, and previews never use the live store', () => {
  assert.equal(forLog(new Error(`store down for used/${N}`)), 'store down for used/[number]');
  assert.equal(storeNameFor({ deploy: { context: 'production' } }), 'vouchers');
  for (const c of [{ deploy: { context: 'deploy-preview' } }, { deploy: { context: 'dev' } }, {}, undefined]) assert.equal(storeNameFor(c), 'vouchers-preview');
});
