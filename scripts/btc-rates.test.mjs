// Tests for the exchange rates the market checkout uses
// (netlify/functions/btc-rates.js), with a pretend price service.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { beforeEach, test } from 'node:test';

const require = createRequire(import.meta.url);
const path = require.resolve('../netlify/functions/btc-rates.js');
let handler, calls, answer;
const get = () => handler({ httpMethod: 'GET' });

beforeEach(() => {
  delete require.cache[path];
  handler = require(path).handler;
  calls = 0;
  answer = () => Response.json({ time: 1798140937, GBP: 75000, EUR: 86000, USD: -1, XXX: 5 });
  globalThis.fetch = async () => (calls++, answer());
  console.error = () => {};
});

test('gives the currencies the checkout takes, and asks only once a minute', async () => {
  const res = await get();
  assert.equal(res.statusCode, 200);
  assert.deepEqual(JSON.parse(res.body), { time: 1798140937, rates: { GBP: 75000, EUR: 86000 } });
  assert.match(res.headers['Cache-Control'], /max-age=60/);
  await get();
  assert.equal(calls, 1);
});

test('a failure is not kept', async () => {
  const good = answer;
  for (const bad of [() => new Response('', { status: 500 }), () => new Response('<html>'), () => Response.json({}),
    () => { throw new Error('no network'); }]) {
    answer = bad;
    const res = await get();
    assert.equal(res.statusCode, 503);
    assert.equal(res.headers['Cache-Control'], 'no-store');
  }
  answer = good;
  assert.equal((await get()).statusCode, 200);
});

test('only GET', async () => {
  assert.equal((await handler({ httpMethod: 'POST' })).statusCode, 405);
  assert.equal(calls, 0);
});
