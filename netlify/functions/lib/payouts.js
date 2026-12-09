// Designer payouts. When a case-design download with a designer's share is paid for, that share
// goes to the designer's Lightning address as a pre-approved BTCPay payout, which BTCPay's
// automated Lightning sender pays at once (and retries if it fails). Most designs have no share:
// their designers give them to the project.
//
// The shares are private, so they live in Netlify environment variables, never in this repo:
//   DESIGN_PAYOUTS          JSON, one entry per design that pays out:
//                           { "<model>": { "to": "<lightning address>", "share": <percent> } }
//                           <model> is the file name without its extension, as in
//                           download-pricing.json (lightningpiggy-v2-zapbox for lightningpiggy-v2-zapbox.3mf).
//   BTCPAY_PAYOUT_STORE_ID  the BTCPay store that sends payouts, and does nothing else. Its
//                           Lightning connection is a small LNbits wallet that can pay (an admin
//                           key), kept topped up by hand, and BTCPay's automated Lightning payout
//                           processor is switched on for it alone. The sales store
//                           (BTCPAY_STORE_ID) keeps its receive-only key, so its takings are never
//                           behind a key that can send.
//   BTCPAY_PAYOUT_API_KEY   a BTCPay key for the payouts store only, that can only create
//                           pre-approved payouts and see them (btcpay.store.cancreatepullpayments,
//                           btcpay.store.canviewpayouts). Kept apart from BTCPAY_API_KEY, the
//                           invoice key: a leaked payout key can at most empty the payouts wallet.
//   DESIGN_PAYOUT_MAX_SATS  the largest payout sent without a person looking (default 10,000
//                           sats: a share of a download is a few thousand sats at most). A larger
//                           share is held, and oink@ is told. LNbits sends at most 100,000 sats in
//                           one payment and keeps a fee reserve of at least 2,000 sats, so the
//                           payouts wallet needs the share plus that.
// A function sees new values only after a redeploy.
//
// The webhook calls designerPayout() for every settled download. It never throws: whatever
// happens (paid, held, failed) is returned, and anything a person must act on is passed to notify.
// BTCPay retries a payout that fails to send, and cancels it if it keeps failing; the payouts
// store's own webhook (btcpay-payout-webhook, lib/payoutEvents.js) then tells oink@.
//
// Never pay a share by hand while its payout can still be sent: cancel the payout in BTCPay
// first (or see that it is already Cancelled), or a later retry could pay the designer twice.
const fs = require('fs');
const { BTCPAY_URL, stemOf } = require('./downloads');
const downloads = require('./downloads');

const DEFAULT_MAX_SATS = 10000;
const LIGHTNING_ADDRESS_RE = /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
const LNURL_RE = /^lnurl1[02-9ac-hj-np-z]+$/i;

// The model a download belongs to: its file name without the extension, after any rename
// (currentName comes with the ZapStand files' new names; without it a name is its own).
function modelOf(fileId) {
  const current = typeof downloads.currentName === 'function' ? downloads.currentName(fileId) : fileId;
  return typeof current === 'string' ? stemOf(current) : '';
}

// DESIGN_PAYOUTS -> { config: Map(model -> { to, share }), problems: [text] }. A bad entry is
// skipped and reported by model name only: the addresses and shares are private, so they never
// reach the logs or the problem texts.
function readConfig(raw) {
  const config = new Map();
  const problems = [];
  if (!raw) return { config, problems };
  let data;
  try { data = JSON.parse(raw); } catch {
    console.error('payouts: DESIGN_PAYOUTS is not valid JSON; no payouts until it is fixed');
    problems.push('DESIGN_PAYOUTS is not valid JSON, so no design gets a payout.');
    return { config, problems };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    console.error('payouts: DESIGN_PAYOUTS must be an object of models');
    problems.push('DESIGN_PAYOUTS must be a JSON object with one entry per design, so no design gets a payout.');
    return { config, problems };
  }
  for (const [model, entry] of Object.entries(data)) {
    const to = entry && typeof entry.to === 'string' ? entry.to.trim() : '';
    const share = entry ? Number(entry.share) : NaN;
    if (!(LIGHTNING_ADDRESS_RE.test(to) || LNURL_RE.test(to)) || !(share > 0 && share <= 100)) {
      console.error('payouts: skipping the DESIGN_PAYOUTS entry for', model, '(needs a Lightning address and a share from 1 to 100)');
      problems.push(`The entry for ${model} needs a Lightning address and a share from 1 to 100, so ${model} gets no payout.`);
      continue;
    }
    config.set(model, { to, share });
  }
  return { config, problems };
}
const parseConfig = (raw) => readConfig(raw).config;

// The designs that can be sold: the private downloads' names without their extension. null when
// they can't be listed, so a missing bundle is never taken for "no such design".
function soldModels() {
  try {
    return new Set(fs.readdirSync(downloads.privateDir()).filter((n) => downloads.FILE_ID_RE.test(n)).map(stemOf));
  } catch {
    return null;
  }
}

// Everything wrong with DESIGN_PAYOUTS, as texts for oink@ (design names only): entries that
// can't be read, and entries whose name matches no download (a typo there means no payouts).
function configProblems(raw, models) {
  const { config, problems } = readConfig(raw);
  const unknown = models ? [...config.keys()].filter((m) => !models.has(m)) : [];
  for (const m of unknown) {
    console.error('payouts: the DESIGN_PAYOUTS entry for', m, 'matches no download');
    problems.push(`The entry for ${m} matches no download, so it never gets a payout. A design's name is its file name without the extension, for example lightningpiggy-v2-zapbox.`);
  }
  return { config, problems };
}

// "0.00012345" (BTC, as BTCPay gives it) -> 12345 sats, without floating-point rounding.
function btcToSats(value) {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(String(value == null ? '' : value).trim());
  if (!m) return 0;
  const frac = (m[2] || '').padEnd(8, '0');
  // Anything past 8 decimals is below a sat; it is dropped.
  return Number(m[1]) * 1e8 + Number(frac.slice(0, 8));
}
const satsToBtc = (sats) => (sats / 1e8).toFixed(8);

// What the invoice actually received, in sats: totalPaid on its BTC payment method (every BTC
// method gives the same total, converted to BTC). 0 when nothing was paid, such as an invoice
// marked settled by hand.
function paidSats(paymentMethods) {
  const btc = (Array.isArray(paymentMethods) ? paymentMethods : []).find((m) => m && m.currency === 'BTC' && m.totalPaid != null);
  return btc ? btcToSats(btc.totalPaid) : 0;
}

// The decision, with no network: { action: 'none' | 'pay' | 'hold', ... }.
function planPayout({ fileId, paymentMethods, config, maxSats = DEFAULT_MAX_SATS }) {
  const model = modelOf(fileId);
  const entry = model ? config.get(model) : null;
  if (!entry) return { action: 'none', reason: 'no share for this design', model };
  const paid = paidSats(paymentMethods);
  const sats = Math.floor((paid * entry.share) / 100);
  if (sats < 1) return { action: 'none', reason: 'nothing paid to share', model, paid };
  const plan = { model, to: entry.to, share: entry.share, paid, sats };
  if (sats > maxSats) return { action: 'hold', reason: `the share (${sats} sats) is over the ${maxSats} sats limit`, ...plan };
  return { action: 'pay', ...plan };
}

// Text that is safe for the function logs, which must never hold a designer's address: Lightning
// addresses (also URL-encoded) and LNURLs are masked. BTCPay's error answers can quote them.
function forLog(text) {
  return String(text == null ? '' : text)
    .replace(/\S+(@|%40)\S+/gi, '[address]')
    .replace(/lnurl1[0-9a-z]+/gi, '[lnurl]');
}

async function btcpay(fetchImpl, apiKey, method, path, body) {
  const res = await fetchImpl(BTCPAY_URL + path, {
    method,
    headers: { Authorization: 'token ' + apiKey, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`BTCPay ${method} ${path.replace(/\?.*$/, '')} answered ${res.status}: ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

// For one settled download: pay the designer's share if the design has one.
//   invoiceId, fileId  the settled invoice and the file it was for (its metadata.fileId)
//   env                process.env (DESIGN_PAYOUTS, BTCPAY_PAYOUT_API_KEY, BTCPAY_PAYOUT_STORE_ID,
//                      BTCPAY_API_KEY, BTCPAY_STORE_ID, DESIGN_PAYOUT_MAX_SATS)
//   notify(subject, lines)  tells oink@ about a payout, a hold or a failure
// -> { action: 'none' | 'paid' | 'duplicate' | 'held' | 'failed', ... }
async function designerPayout({ invoiceId, fileId, env = process.env, fetchImpl = fetch, notify = async () => {}, listModels = soldModels }) {
  const tell = async (subject, lines) => {
    try { await notify(subject, lines); } catch (e) { console.error('payouts: could not send the notice:', e.message); }
  };
  const model = modelOf(fileId);
  // A broken DESIGN_PAYOUTS would otherwise stop payouts without anyone noticing, so every
  // download sale checks it and tells oink@ while anything is wrong.
  const { config, problems } = configProblems(env.DESIGN_PAYOUTS, env.DESIGN_PAYOUTS ? listModels() : null);
  if (problems.length) {
    await tell('Designer payouts: DESIGN_PAYOUTS needs fixing', [
      `DESIGN_PAYOUTS in Netlify has ${problems.length === 1 ? 'a problem' : problems.length + ' problems'}:`,
      ...problems,
      `This sale: invoice ${invoiceId} for ${fileId}.${config.has(model) ? ` Its design, ${model}, has a good entry and is paid as usual.` : ''}`,
      'A sale of a design whose entry is broken or misspelt gets no payout, so pay its share by hand. No payout was made for it, so it cannot be paid twice.',
      'Fix the setting in Netlify (Site configuration, Environment variables), then redeploy: functions only see a new value after a deploy. Until then this email comes with every download sale.',
    ]);
  }
  // Most sales stop here, before any call to BTCPay.
  if (!config.has(model)) return { action: 'none' };

  // The invoice is read on the sales store; the payout is made on the payouts store.
  const salesStore = env.BTCPAY_STORE_ID;
  const payoutStore = env.BTCPAY_PAYOUT_STORE_ID;
  if (!env.BTCPAY_PAYOUT_API_KEY || !payoutStore || !env.BTCPAY_API_KEY || !salesStore) {
    await tell('Designer payout not sent: settings missing', [
      `Invoice ${invoiceId} for ${fileId} has a designer's share, but BTCPAY_PAYOUT_API_KEY, BTCPAY_PAYOUT_STORE_ID, BTCPAY_API_KEY or BTCPAY_STORE_ID is not set.`,
      'Pay this share by hand, then set the variables and redeploy.',
    ]);
    return { action: 'failed', reason: 'settings missing' };
  }

  try {
    const methods = await btcpay(fetchImpl, env.BTCPAY_API_KEY, 'GET', `/api/v1/stores/${salesStore}/invoices/${encodeURIComponent(invoiceId)}/payment-methods`);
    const maxSats = Number(env.DESIGN_PAYOUT_MAX_SATS) > 0 ? Number(env.DESIGN_PAYOUT_MAX_SATS) : DEFAULT_MAX_SATS;
    const plan = planPayout({ fileId, paymentMethods: methods, config, maxSats });
    if (plan.action === 'none') return plan;

    // InvoiceSettled can arrive more than once: one payout per invoice, cancelled ones included
    // (a cancelled payout is for a person to look at, not to send again).
    const existing = await btcpay(fetchImpl, env.BTCPAY_PAYOUT_API_KEY, 'GET', `/api/v1/stores/${payoutStore}/payouts?includeCancelled=true`);
    const already = (Array.isArray(existing) ? existing : []).find((p) => p && p.metadata && p.metadata.invoiceId === invoiceId);
    if (already) return { action: 'duplicate', payoutId: already.id, state: already.state };

    if (plan.action === 'hold') {
      await tell(`Designer payout held: ${plan.model}`, [
        `Not sent automatically: ${plan.reason}.`,
        `Invoice ${invoiceId} for ${fileId} received ${plan.paid} sats. The designer's share is ${plan.share}%: ${plan.sats} sats to ${plan.to}.`,
        'Check the sale, then pay it by hand from the payouts store in BTCPay (Payouts).',
      ]);
      return { ...plan, action: 'held' };
    }

    const payout = await btcpay(fetchImpl, env.BTCPAY_PAYOUT_API_KEY, 'POST', `/api/v1/stores/${payoutStore}/payouts`, {
      destination: plan.to,
      amount: satsToBtc(plan.sats),
      payoutMethodId: 'BTC-LN',
      approved: true,
      metadata: { source: 'designer-payout', invoiceId, fileId, model: plan.model, share: plan.share, sats: plan.sats },
    });
    await tell(`Designer payout: ${plan.sats} sats for ${plan.model}`, [
      `${plan.sats} sats (${plan.share}% of the ${plan.paid} sats received) to ${plan.to}.`,
      `Invoice ${invoiceId}, file ${fileId}, BTCPay payout ${payout && payout.id}.`,
      'BTCPay sends it over Lightning from the payouts store; its Payouts page shows when it has been paid. If it keeps failing, BTCPay cancels it and you get an email.',
    ]);
    return { ...plan, action: 'paid', payoutId: payout && payout.id };
  } catch (err) {
    console.error('payouts: failed for invoice', invoiceId, '-', forLog(err.message));
    await tell('Designer payout failed', [
      `Invoice ${invoiceId} for ${fileId}: ${err.message}`,
      'Check the payouts store in BTCPay (Payouts) before paying by hand: the payout may or may not have been created.',
      'If it is there and not Cancelled, cancel it first. Otherwise BTCPay could still send it, and the designer would be paid twice.',
    ]);
    return { action: 'failed', reason: err.message };
  }
}

module.exports = { designerPayout, planPayout, parseConfig, readConfig, configProblems, soldModels, paidSats, btcToSats, satsToBtc, modelOf, forLog, DEFAULT_MAX_SATS };
