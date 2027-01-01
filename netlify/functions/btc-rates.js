// Netlify serverless function: what one bitcoin costs now, in the currencies
// the market checkout takes (src/lib/checkout.ts). Visitors ask us rather than
// a price service, so the service doesn't see who is shopping.
//
// No environment variables required: mempool.space's API is free and keyless.

var PRICES_API = 'https://mempool.space/api/v1/prices';
var CURRENCIES = ['GBP', 'EUR', 'USD', 'CAD', 'CHF', 'AUD', 'JPY'];
var CACHE_TTL = 60 * 1000;

var cached = null;
var cachedAt = 0;

function reply(statusCode, body, maxAge) {
  return {
    statusCode: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': maxAge ? 'public, max-age=' + maxAge : 'no-store'
    },
    body: JSON.stringify(body)
  };
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'GET') return reply(405, { error: 'Method not allowed' });
  if (cached && Date.now() - cachedAt < CACHE_TTL) return reply(200, cached, 60);

  try {
    var res = await fetch(PRICES_API, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error('mempool.space returned ' + res.status);
    var data = await res.json();
    var rates = {};
    CURRENCIES.forEach(function (c) {
      if (typeof data[c] === 'number' && data[c] > 0) rates[c] = data[c];
    });
    if (typeof data.time !== 'number' || !Object.keys(rates).length) throw new Error('unexpected answer');
    // `time` is when mempool.space last updated the prices. The checkout won't
    // use old ones, so there is no point in keeping a stale copy here.
    cached = { time: data.time, rates: rates };
    cachedAt = Date.now();
    return reply(200, cached, 60);
  } catch (err) {
    console.error('btc-rates:', err.message);
    return reply(503, { error: 'Prices are not available right now' });
  }
};
