// Tests for the market checkout's rules (src/lib/checkout.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as c from '../src/lib/checkout.ts';

const PK = 'a'.repeat(64);
const event = (kind, d, tags = [], created_at = 1000, pubkey = PK) => ({
  id: 'i', pubkey, kind, content: '', created_at, tags: [['d', d], ...tags],
});
const option = (d, price, countries, extra = [], at) =>
  event(30406, d, [['title', d], ['price', ...price], ...(countries ? [['country', ...countries]] : []), ...extra], at);
const ref = (d, extra, kind = 30406) => ['shipping_option', `${kind}:${PK}:${d}`, ...(extra ? [extra] : [])];
const product = (...refs) => event(30402, 'p', [['title', 'Piggy'], ['price', '60.00', 'GBP'], ...refs]);
const RATES = { GBP: 75000, EUR: 86000 };

test('countries: two and three letter codes, and nonsense', () => {
  assert.equal(c.countryCode('GB'), 'GB');
  assert.equal(c.countryCode('gbr'), 'GB');
  assert.equal(c.countryCode('IRL'), 'IE');
  assert.equal(c.countryCode('AUT'), 'AT');
  assert.equal(c.countryCode('UK'), 'GB');
  assert.equal(c.countryCode('Narnia'), '');
  assert.equal(c.countryCode(''), '');
  for (const cc of ['PR', 'PS', 'SS', 'US', 'DK', 'NG']) assert.ok(c.COUNTRY_CODES.includes(cc), cc);
  assert.equal(c.countryFromLocale('en-GB'), 'GB');
  assert.equal(c.countryFromLocale('en'), '');
  assert.equal(c.countryFromLocale('%%'), '');
});

test('delivery: a shop that writes GBR and IRL delivers to GB and IE', () => {
  const d = c.resolveDelivery(product(ref('uk')), [option('uk', ['4.50', 'GBP'], ['GBR', 'IRL'])]);
  assert.equal(d.incomplete, false);
  assert.deepEqual(c.deliverableCountries(d.options), ['GB', 'IE']);
  assert.equal(c.optionsFor(d.options, 'GB').length, 1);
  assert.equal(c.optionsFor(d.options, 'DE').length, 0);
});

test('delivery: an option we could not find is reported, never treated as free', () => {
  const none = c.resolveDelivery(product(ref('uk')), []);
  assert.deepEqual(none, { options: [], incomplete: true });
  const some = c.resolveDelivery(product(ref('uk'), ref('eu')), [option('uk', ['5', 'GBP'], ['GB'])]);
  assert.equal(some.options.length, 1);
  assert.equal(some.incomplete, true);
});

test('delivery: unreadable prices, surcharges and country lists are not guessed', () => {
  const bad = (ev, r = ref('x')) => c.resolveDelivery(product(r), [ev]);
  for (const ev of [option('x', ['', 'GBP'], ['GB']), option('x', ['4,50', 'GBP'], ['GB']),
    option('x', ['-1', 'GBP'], ['GB']), option('x', ['4.50'], ['GB']), option('x', ['4.50', 'GBP'], ['??'])])
    assert.deepEqual(bad(ev), { options: [], incomplete: true });
  assert.equal(bad(option('x', ['4.50', 'GBP'], ['GB']), ref('x', 'lots')).incomplete, true);
  assert.equal(bad(option('x', ['0.00', 'GBP'], ['GB'])).options[0].price.amount, 0);
  assert.deepEqual(bad(option('x', ['4.50', 'GBP'])).options[0].countries, []);
});

test('delivery: options through a collection, with the direct surcharge winning', () => {
  const col = event(30405, 'col', [['title', 'All'], ref('uk'), ref('eu')]);
  const events = [col, option('uk', ['5', 'GBP'], ['GB']), option('eu', ['8', 'GBP'], ['DE'])];
  const d = c.resolveDelivery(product(ref('uk', '1'), ref('col', '2', 30405)), events);
  assert.deepEqual(d.options.map((o) => [o.title, o.extraCost]), [['uk', 1], ['eu', 2]]);
  assert.equal(c.resolveDelivery(product(ref('gone', '', 30405)), []).incomplete, true);
});

test('deletions: only the author can, and publishing again brings it back', () => {
  const uk = option('uk', ['5', 'GBP'], ['GB'], [], 1000);
  const del = (at, by = PK) => ({ ...event(5, '', [['a', `30406:${PK}:uk`]], at, by) });
  const gone = [uk, del(2000)];
  assert.equal(c.currentEvents(gone).length, 0);
  assert.ok(c.deletedCoords(gone).has(`30406:${PK}:uk`));
  assert.equal(c.currentEvents([uk, del(2000, 'b'.repeat(64))]).length, 1);
  const again = [...gone, option('uk', ['6', 'GBP'], ['GB'], [], 3000)];
  assert.equal(c.currentEvents(again).length, 1);
  assert.equal(c.deletedCoords(again).size, 0);
  // A deleted option is left out, not reported as missing.
  assert.deepEqual(c.resolveDelivery(product(ref('uk')), [], (x) => c.deletedCoords(gone).has(x)),
    { options: [], incomplete: false });
});

test('the newest version of a listing counts, whichever order relays send them', () => {
  const old = event(30402, 'p', [['price', '60', 'GBP']], 1);
  const now = event(30402, 'p', [['price', '70', 'GBP']], 2);
  for (const list of [[old, now], [now, old]])
    assert.equal(c.productPrice(c.currentEvents(list)[0]).amount, 70);
});

test('stock and visibility', () => {
  const is = (...tags) => c.availability(event(30402, 'p', tags));
  assert.equal(is(), 'available');
  assert.equal(is(['stock', '6'], ['visibility', 'on-sale']), 'available');
  assert.equal(is(['stock', '']), 'available');
  assert.equal(is(['stock', '0']), 'sold-out');
  assert.equal(is(['stock', '-1']), 'sold-out');
  assert.equal(is(['status', 'sold']), 'sold-out');
  assert.equal(is(['visibility', 'hidden'], ['stock', '6']), 'withdrawn');
});

test('prices: only a plain amount with a currency', () => {
  const price = (...p) => c.productPrice(event(30402, 'p', [['price', ...p]]));
  assert.deepEqual(price('60.00', 'gbp'), { amount: 60, currency: 'GBP' });
  for (const p of [['12,50', 'EUR'], ['from 10', 'EUR'], ['0', 'EUR'], ['1e3', 'EUR'], ['', 'EUR'], ['10'], ['10', 'EUR', 'month']])
    assert.equal(price(...p), null, p.join(' '));
});

test('totals: item, delivery and surcharge, or nothing at all', () => {
  const [o] = c.resolveDelivery(product(ref('uk', '1')), [option('uk', ['5', 'EUR'], ['GB'])]).options;
  assert.deepEqual(c.orderTotal({ amount: 60, currency: 'GBP' }, null, RATES), { itemSats: 80000, deliverySats: 0, totalSats: 80000 });
  const t = c.orderTotal({ amount: 60, currency: 'GBP' }, o, RATES);
  assert.equal(t.deliverySats, Math.round((5 / 86000) * 1e8) + Math.round((1 / 75000) * 1e8));
  assert.equal(t.totalSats, t.itemSats + t.deliverySats);
  assert.equal(c.orderTotal({ amount: 60, currency: 'GBP' }, o, { GBP: 75000 }), null, 'no rate for the delivery currency');
  assert.equal(c.orderTotal({ amount: 60, currency: 'GBP' }, null, {}), null);
  assert.equal(c.orderTotal({ amount: 60, currency: 'GBP' }, null, { GBP: 0 }), null);
  assert.equal(c.orderTotal({ amount: 21000, currency: 'SATS' }, null, {}).totalSats, 21000);
});

test('how prices read', () => {
  assert.equal(c.money({ amount: 60, currency: 'GBP' }), '£60');
  assert.equal(c.money({ amount: 4.5, currency: 'GBP' }), '£4.50');
  assert.equal(c.money({ amount: 1200, currency: 'CHF' }), '1,200 CHF');
  assert.equal(c.money({ amount: 21000, currency: 'SATS' }), '21,000 sats');
  const o = { price: { amount: 5, currency: 'GBP' }, extraCost: 1.5 };
  assert.equal(c.deliveryMoney(o, 'GBP'), '£6.50');
  assert.equal(c.deliveryMoney(o, 'EUR'), '£5 + €1.50');
  assert.equal(c.deliveryMoney({ price: { amount: 0, currency: 'GBP' }, extraCost: 0 }, 'GBP'), 'Free');
});

test('invoice amounts', () => {
  const q = '1' + 'q'.repeat(60);
  assert.equal(c.invoiceMsats('lnbc866670n' + q), 86667000);
  assert.equal(c.invoiceMsats('LNBC10U' + q.toUpperCase()), 1000000);
  assert.equal(c.invoiceMsats('lnbc2m' + q), 200000000);
  assert.equal(c.invoiceMsats('lnbc15p' + q), 0);
  assert.equal(c.invoiceMsats('lnbc' + q), 0, 'an invoice with no amount');
  assert.equal(c.invoiceMsats('lntb10u' + q), 0, 'test network');
  assert.equal(c.invoiceMsats(''), 0);
});

test('Lightning addresses', () => {
  assert.equal(c.lightningAddress(' Shop@Bank.Example '), 'shop@bank.example');
  for (const bad of ['', null, 'LNURL1DP68GURN8GHJ7', 'a@b', 'a@b.c/d', 'a@b.c?x=1', 'a b@c.de', '@b.cd'])
    assert.equal(c.lightningAddress(bad), '', String(bad));
});

test('order numbers are short and readable', () => {
  const id = c.orderNumber(new Uint8Array([0, 1, 2, 3, 4, 250, 251, 255]));
  assert.match(id, /^LP-[2-9A-HJKMNP-Z]{8}$/);
});

test('where the shop reads its messages', () => {
  const list = (kind, ...tags) => ({ ...event(kind, ''), tags });
  const ours = ['wss://ours.example'];
  assert.deepEqual(c.inboxRelays([], ours), ours);
  const reads = list(10002, ['r', 'wss://a.example/'], ['r', 'wss://b.example', 'write'], ['r', 'wss://c.example', 'read'], ['r', 'ws://plain.example'], ['r', 'nonsense']);
  assert.deepEqual(c.inboxRelays([reads], ours), ['wss://a.example', 'wss://c.example']);
  assert.deepEqual(c.inboxRelays([reads, list(10050, ['relay', 'wss://inbox.example'])], ours), ['wss://inbox.example']);
});

test('what the shop is told', () => {
  const [o] = c.resolveDelivery(product(ref('uk')), [option('uk', ['5', 'GBP'], ['GB'])]).options;
  const order = {
    id: 'LP-TEST2345', title: 'Piggy', coord: `30402:${PK}:p`, item: { amount: 60, currency: 'GBP' }, option: o,
    total: c.orderTotal({ amount: 60, currency: 'GBP' }, o, RATES), invoice: 'lnbc1', name: 'A Buyer',
    email: 'a@example.invalid', address: ['1 Street', 'Town', 'United Kingdom'], note: '',
  };
  const text = c.orderMessage(order);
  for (const part of ['LP-TEST2345', 'NOT PAID YET', 'Price: £60', 'Delivery: uk, £5', '86,667 sats', '1 Street', 'a@example.invalid'])
    assert.ok(text.includes(part), part);
  assert.ok(!text.includes('Note from'));
  const tags = c.orderTags(order, PK);
  assert.deepEqual(tags.find((t) => t[0] === 'amount'), ['amount', '86667']);
  assert.deepEqual(tags.find((t) => t[0] === 'shipping'), ['shipping', o.coord]);
  const digital = c.orderMessage({ ...order, option: null, address: [] });
  assert.ok(!digital.includes('Deliver') && digital.includes('Name: A Buyer'));
});

test('the offer: ready only when everything is known', () => {
  const coord = `30402:${PK}:p`;
  const profile = (lud16, at = 1000) => ({ ...event(0, '', [], at), tags: [], content: JSON.stringify({ lud16 }) });
  const uk = option('uk', ['5', 'GBP'], ['GBR']);
  const item = product(ref('uk'));
  const say = (events, since) => c.evaluateOffer(events, coord, since).state;
  const good = c.evaluateOffer([item, uk, profile('shop@bank.example')], coord);
  assert.equal(good.state, 'ready');
  assert.equal(good.payTo, 'shop@bank.example');
  assert.equal(good.delivery.options.length, 1);

  assert.equal(say([]), 'unconfirmed');
  assert.equal(say([item, profile('shop@bank.example')]), 'unconfirmed', 'delivery option not found');
  assert.equal(say([item, uk]), 'unconfirmed', 'no profile, so nobody to pay');
  assert.equal(say([item, uk, profile('shop@bank.example')], { listing: 2000, profile: 0 }), 'unconfirmed', 'relay is behind');
  assert.equal(say([item, uk, profile('shop@bank.example')], { listing: 0, profile: 2000 }), 'unconfirmed');
  assert.equal(say([item, uk, profile('LNURL1ABC')]), 'elsewhere');
  assert.equal(say([product(), uk, profile('shop@bank.example')]), 'elsewhere', 'a parcel with no delivery options');
  assert.equal(say([event(30402, 'p', [['title', 'x'], ['price', '5', 'BRL'], ref('uk')]), uk, profile('shop@bank.example')]), 'elsewhere');
  assert.equal(say([event(30402, 'p', [['title', 'x'], ['price', '5', 'GBP'], ['stock', '0'], ref('uk')]), uk, profile('shop@bank.example')]), 'sold-out');
  assert.equal(say([item, uk, profile('shop@bank.example'), event(5, '', [['a', coord]], 2000)]), 'withdrawn');
  assert.equal(say([item, uk, profile('shop@bank.example'), event(5, '', [['a', `30406:${PK}:uk`]], 2000)]), 'elsewhere', 'its only delivery option was withdrawn');
  // Somebody else's listing or profile changes nothing.
  const other = 'b'.repeat(64);
  assert.equal(say([event(30402, 'p', item.tags, 9000, other), { ...profile('thief@bank.example', 9000), pubkey: other }]), 'unconfirmed');
  // Digital products need no delivery.
  assert.equal(say([event(30402, 'p', [['title', 'x'], ['price', '5', 'GBP'], ['type', 'simple', 'digital']]), profile('shop@bank.example')]), 'ready');
});
