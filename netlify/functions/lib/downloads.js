// Shared helpers for the buy-to-support download flow (CommonJS, see package.json).
const fs = require('fs');
const path = require('path');

const SITE = 'https://lightningpiggy.com';
const BTCPAY_URL = 'https://btcpay.lightningpiggy.com';

// Bundled with the functions via netlify.toml included_files. The runtime
// places included files at their repo-relative path under the task root, but
// try a couple of bases so a layout change fails loudly rather than 404s.
function privateDir() {
  const rel = path.join('private', 'downloads', 'cases');
  const roots = new Set([process.cwd(), process.env.LAMBDA_TASK_ROOT || '', '/var/task']);
  // Walk up from this file: functions/lib -> functions -> task root -> ...
  let d = __dirname;
  for (let i = 0; i < 5; i++) { roots.add(d); d = path.dirname(d); }
  const candidates = [];
  for (const r of roots) if (r) candidates.push(path.join(r, 'netlify', rel), path.join(r, rel));
  for (const c of candidates) if (fs.existsSync(c)) return c;
  let listing = '';
  try { listing = ' task root contains: ' + fs.readdirSync(process.env.LAMBDA_TASK_ROOT || '/var/task').join(', '); } catch {}
  throw new Error('private downloads directory not found (tried ' + candidates.join(', ') + ')' + listing);
}

// Formats that can be sold, and the Content-Type each is served with. A zip holds several files
// (a ZapStand: the stand, its README, its assembly sheet and badges).
const FORMATS = { '3mf': 'model/3mf', stl: 'model/stl', step: 'model/step', stp: 'model/step', zip: 'application/zip' };
// A name may hold spaces (the ZapStand's are "P1 ZapStand_Classic.zip"), never a slash.
const FILE_ID_RE = /^[a-z0-9][a-z0-9 ._-]{0,80}\.(3mf|stl|step|stp|zip)$/i;
const extOf = (id) => String(id).split('.').pop().toLowerCase();
const contentTypeFor = (id) => FORMATS[extOf(id)] || 'application/octet-stream';
// Display name for a format: .stp and .step are both STEP.
const formatLabel = (id) => (extOf(id) === 'stp' ? 'STEP' : extOf(id).toUpperCase());

// Files given new names: the earlier name, in older receipts' links and invoices, still means
// the file it became.
// The ZapStand's stand and badge were sold apart; now one zip holds the stand with its badges.
const RENAMED = {
  'lightningpiggy-v2-zapstand.3mf': 'P1 ZapStand_Classic.zip',
  'lightningpiggy-v2-zapstand-badge.3mf': 'P1 ZapStand_Classic.zip',
};
const currentName = (id) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(RENAMED, id) ? RENAMED[id] : id);

// Only a bare basename in an allowed format that actually exists is a valid file id.
function resolveFile(id) {
  id = currentName(id);
  if (typeof id !== 'string' || !FILE_ID_RE.test(id) || id.includes('..')) return null;
  const full = path.join(privateDir(), id);
  return fs.existsSync(full) ? full : null;
}

// A model is identified by its file name without the format extension, so
// lightningpiggy-v2-zapbox.3mf and lightningpiggy-v2-zapbox.stl are one model
// and one payment covers both. Matching is exact: zapbox does not match
// zapbox-35, and zapstand does not match zapstand-badge.
const stemOf = (id) => String(id).replace(/\.(3mf|stl|step|stp|zip)$/i, '');
const sameModel = (a, b) => {
  a = currentName(a); b = currentName(b);
  return typeof a === 'string' && typeof b === 'string' && FILE_ID_RE.test(a) && FILE_ID_RE.test(b) && stemOf(a) === stemOf(b);
};

// Every format of this file's model that exists in the private bundle,
// preferred order 3mf, stl, step, stp.
const FORMAT_ORDER = ['zip', '3mf', 'stl', 'step', 'stp'];
function formatsFor(fileId) {
  fileId = currentName(fileId);
  if (typeof fileId !== 'string' || !FILE_ID_RE.test(fileId)) return [];
  let names = [];
  try { names = fs.readdirSync(privateDir()); } catch { return []; }
  return names
    .filter((n) => FILE_ID_RE.test(n) && stemOf(n) === stemOf(fileId))
    .sort((a, b) => FORMAT_ORDER.indexOf(extOf(a)) - FORMAT_ORDER.indexOf(extOf(b)));
}

function corsHeaders(event) {
  const origin = ((event && event.headers) || {}).origin || '';
  const allowed = (origin === SITE || origin.endsWith('.netlify.app')) ? origin : SITE;
  return { 'Access-Control-Allow-Origin': allowed, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
}

async function getInvoice(invoiceId) {
  const res = await fetch(`${BTCPAY_URL}/api/v1/stores/${process.env.BTCPAY_STORE_ID}/invoices/${encodeURIComponent(invoiceId)}`, {
    headers: { Authorization: `token ${process.env.BTCPAY_API_KEY}` },
  });
  if (!res.ok) return null;
  return res.json();
}

const PRICING = require('./download-pricing.json');
// Minimum support amount for a model. One payment unlocks every format, so a
// price belongs to the model, not a file. An override keyed by the model name
// or by any of its file names sets the model's price (it may be below the
// default); if several keys match, the highest wins, so buying through one
// format can never cost less than the model's price. Otherwise the default.
function minimumFor(fileId) {
  const mins = PRICING.minimums || {};
  const keys = [stemOf(fileId), fileId, ...formatsFor(fileId)];
  const overrides = keys.map((k) => Number(mins[k])).filter((n) => n > 0);
  return overrides.length ? Math.max(...overrides) : Number(PRICING.default || 3);
}

module.exports = { SITE, BTCPAY_URL, privateDir, resolveFile, currentName, corsHeaders, getInvoice, minimumFor, contentTypeFor, extOf, FILE_ID_RE, stemOf, sameModel, formatsFor, formatLabel, MAX_USD: Number(PRICING.maximum || 500) };
