// Vouchers for a free case download: the rules, apart from the storage and the requests
// (../voucher.mjs for visitors, ../voucher-admin.mjs for the admin). CommonJS, see ../package.json.
//
// A voucher is good for one design (a model, in every format, as one payment is). It is issued for
// one design or for any. The store holds two entries per voucher, by its number:
//
//   issued/<number>  { for: 'any' or a file name of the design, issuedAt }
//   used/<number>    { file, claimedAt } or { cancelledAt }
//
// used/ is written once and only if it isn't there yet, so of two claims at the same moment, or a
// claim and a cancel, exactly one counts. A claimed voucher goes on opening its design's files, as
// a buyer's receipt does, and never another design's.
//
// Who a voucher was for is the admin's to remember: nothing here says it.
const crypto = require('crypto');
const downloads = require('./downloads');

// No 0, O, 1, I or L, which look alike.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const SHAPE = new RegExp(`^[${ALPHABET}]{8}$`);
const written = (body) => `PIGGY-${body.slice(0, 4)}-${body.slice(4)}`;

// What someone typed, as the number it is: small letters, spaces and missing dashes don't matter.
// null when it can't be one.
function readNumber(typed) {
  if (typeof typed !== 'string' || typed.length > 60) return null;
  const body = typed.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^PIGGY/, '');
  return SHAPE.test(body) ? written(body) : null;
}
const newNumber = () => written(Array.from({ length: 8 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join(''));

// The paid designs, from what `npm run build` wrote about them (download-info.json) and the files
// that are there: [{ file, title, covered }], with the file that stands for the design.
function designsOnSale({ info, notYet = require('./voucher-designs.json').notYet, shop = downloads } = {}) {
  let known = info;
  if (!known) {
    try { known = require('./download-info.json'); } catch (e) { throw new Error('no download-info.json: run `node scripts/download-info.mjs`'); }
  }
  return Object.keys(known)
    .map((model) => ({ file: shop.formatsFor(`${model}.zip`)[0], title: known[model].title || model, covered: !notYet.includes(model) }))
    .filter((d) => d.file);
}

// store: a Netlify Blobs store, or a test's stand-in. now: the time, for tests.
function createVouchers({ store, designs = designsOnSale(), shop = downloads, now = () => new Date().toISOString() }) {
  const find = (file) => designs.find((d) => shop.sameModel(d.file, file)) || null;
  const get = (key) => store.get(key, { type: 'json', consistency: 'strong' });
  // Netlify Blobs says { modified: false } when the entry was there already.
  const writeOnce = async (key, value) => (await store.setJSON(key, value, { onlyIfNew: true })).modified === true;

  // How a voucher stands: { state, design?, files?, claimedAt?, cancelledAt?, any? }
  function standing(issued, used) {
    if (!issued) return { state: 'unknown' };
    if (used?.cancelledAt) return { state: 'cancelled', cancelledAt: used.cancelledAt };
    if (used) {
      const design = find(used.file);
      const files = shop.formatsFor(used.file);
      return { state: 'claimed', claimedAt: used.claimedAt, design: { file: files[0] || used.file, title: design?.title || shop.stemOf(used.file) }, files };
    }
    if (issued.for === 'any') return { state: 'unclaimed', any: true };
    const design = find(issued.for);
    // Issued for a design that has been taken off the page since.
    if (!design) return { state: 'withdrawn' };
    return { state: 'unclaimed', any: false, design: { file: design.file, title: design.title } };
  }
  const look = async (number) => standing(...await Promise.all([get(`issued/${number}`), get(`used/${number}`)]));

  return {
    designs,
    look,

    // Uses the voucher for this design. The answer is how the voucher stands afterwards; 'other'
    // when it isn't for this design (nothing has been used up then).
    async use(number, file) {
      const before = await look(number);
      if (before.state !== 'unclaimed') return before;
      const design = find(file);
      const fits = design && (before.any ? design.covered : shop.sameModel(before.design.file, file));
      if (!fits) return { ...before, state: 'other' };
      await writeOnce(`used/${number}`, { file: design.file, claimedAt: now() });
      // Whoever wrote it: this request, or another one a moment earlier.
      return look(number);
    },

    // The name of the file this voucher opens when asked for `file`, or null.
    async opens(number, file) {
      const v = await look(number);
      return v.state === 'claimed' && shop.sameModel(v.design.file, file) && shop.resolveFile(file) ? file : null;
    },

    // ─── For the admin ───
    // Every voucher and how it stands, newest first.
    async list() {
      const [issued, used] = await Promise.all(['issued/', 'used/'].map(async (prefix) => {
        const { blobs } = await store.list({ prefix });
        const found = new Map();
        for (let i = 0; i < blobs.length; i += 25) {
          await Promise.all(blobs.slice(i, i + 25).map(async ({ key }) => found.set(key.slice(prefix.length), await get(key))));
        }
        return found;
      }));
      return [...issued].filter(([, v]) => v)
        .map(([number, v]) => {
          const { files, any, ...rest } = standing(v, used.get(number));
          return { number, for: v.for, issuedAt: v.issuedAt, ...rest };
        })
        .sort((a, b) => String(b.issuedAt).localeCompare(String(a.issuedAt)));
    },

    // Asking twice for the same voucher makes one, so the admin can ask again after an unclear
    // answer. -> { ok } or { refused: 'design' | 'taken' }
    async issue(number, what) {
      const design = what === 'any' ? null : find(what);
      if (what !== 'any' && !design?.covered) return { refused: 'design' };
      const value = { for: design ? design.file : 'any', issuedAt: now() };
      if (await writeOnce(`issued/${number}`, value)) return { ok: true };
      const there = await get(`issued/${number}`);
      return there?.for === value.for ? { ok: true } : { refused: 'taken' };
    },

    // Only an unclaimed one. -> how it stands afterwards: 'cancelled', or 'claimed' when someone
    // was faster.
    async cancel(number) {
      const before = await look(number);
      if (before.state !== 'unclaimed' && before.state !== 'withdrawn') return before;
      await writeOnce(`used/${number}`, { cancelledAt: now() });
      return look(number);
    },
  };
}

// What went wrong, for the function's log: short, and without a voucher's number.
const forLog = (err) => String(err?.message || err).replace(/PIGGY-[A-Z0-9-]+/g, '[number]').slice(0, 200);

// Netlify keeps one set of stores for the live site and every preview of it, so only the live site
// uses the real one. (context: the one a function is given.)
const storeNameFor = (context) => (context?.deploy?.context === 'production' ? 'vouchers' : 'vouchers-preview');

module.exports = { ALPHABET, readNumber, newNumber, designsOnSale, createVouchers, forLog, storeNameFor };
