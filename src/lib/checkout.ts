// checkout.ts
// The rules of the market checkout, with no page, network or relay code, so
// scripts/checkout.test.mjs can run them in Node: which delivery options a
// product has, whether it can still be bought, what it costs in sats, whether
// an invoice is for the right amount, and what the shop is told.
//
// The rule behind all of it: when something can't be confirmed (a price, a
// delivery cost, an amount), say so and stop. Never assume zero.
//
// Based on the Gamma Markets checkout by Ben Weeks (website PR 13).
// Spec: github.com/GammaMarkets/market-spec
import type { NostrEvent } from './market';

const tagVal = (tags: string[][], k: string) => tags.find((t) => t[0] === k)?.[1];

// ---------- countries ----------
// ISO 3166-1, as alpha-3 followed by alpha-2. Shops write either: the Gamma
// spec asks for two letters (GB), but some shop software saves three (GBR).
const ISO =
  'ABWAW AFGAF AGOAO AIAAI ALAAX ALBAL ANDAD AREAE ARGAR ARMAM ASMAS ATAAQ ATFTF ATGAG AUSAU ' +
  'AUTAT AZEAZ BDIBI BELBE BENBJ BESBQ BFABF BGDBD BGRBG BHRBH BHSBS BIHBA BLMBL BLRBY BLZBZ ' +
  'BMUBM BOLBO BRABR BRBBB BRNBN BTNBT BVTBV BWABW CAFCF CANCA CCKCC CHECH CHLCL CHNCN CIVCI ' +
  'CMRCM CODCD COGCG COKCK COLCO COMKM CPVCV CRICR CUBCU CUWCW CXRCX CYMKY CYPCY CZECZ DEUDE ' +
  'DJIDJ DMADM DNKDK DOMDO DZADZ ECUEC EGYEG ERIER ESHEH ESPES ESTEE ETHET FINFI FJIFJ FLKFK ' +
  'FRAFR FROFO FSMFM GABGA GBRGB GEOGE GGYGG GHAGH GIBGI GINGN GLPGP GMBGM GNBGW GNQGQ GRCGR ' +
  'GRDGD GRLGL GTMGT GUFGF GUMGU GUYGY HKGHK HMDHM HNDHN HRVHR HTIHT HUNHU IDNID IMNIM INDIN ' +
  'IOTIO IRLIE IRNIR IRQIQ ISLIS ISRIL ITAIT JAMJM JEYJE JORJO JPNJP KAZKZ KENKE KGZKG KHMKH ' +
  'KIRKI KNAKN KORKR KWTKW LAOLA LBNLB LBRLR LBYLY LCALC LIELI LKALK LSOLS LTULT LUXLU LVALV ' +
  'MACMO MAFMF MARMA MCOMC MDAMD MDGMG MDVMV MEXMX MHLMH MKDMK MLIML MLTMT MMRMM MNEME MNGMN ' +
  'MNPMP MOZMZ MRTMR MSRMS MTQMQ MUSMU MWIMW MYSMY MYTYT NAMNA NCLNC NERNE NFKNF NGANG NICNI ' +
  'NIUNU NLDNL NORNO NPLNP NRUNR NZLNZ OMNOM PAKPK PANPA PCNPN PERPE PHLPH PLWPW PNGPG POLPL ' +
  'PRIPR PRKKP PRTPT PRYPY PSEPS PYFPF QATQA REURE ROURO RUSRU RWARW SAUSA SDNSD SENSN SGPSG ' +
  'SGSGS SHNSH SJMSJ SLBSB SLESL SLVSV SMRSM SOMSO SPMPM SRBRS SSDSS STPST SURSR SVKSK SVNSI ' +
  'SWESE SWZSZ SXMSX SYCSC SYRSY TCATC TCDTD TGOTG THATH TJKTJ TKLTK TKMTM TLSTL TONTO TTOTT ' +
  'TUNTN TURTR TUVTV TWNTW TZATZ UGAUG UKRUA UMIUM URYUY USAUS UZBUZ VATVA VCTVC VENVE VGBVG ' +
  'VIRVI VNMVN VUTVU WLFWF WSMWS XKXXK YEMYE ZAFZA ZMBZM ZWEZW';
const ALPHA3 = new Map(ISO.split(/\s+/).map((c) => [c.slice(0, 3), c.slice(3)]));
export const COUNTRY_CODES = [...new Set(ALPHA3.values())].sort();
const ALPHA2 = new Set(COUNTRY_CODES);

// Two-letter code for a country tag value, or '' if it isn't a country.
export function countryCode(value: string): string {
  const v = String(value || '').trim().toUpperCase();
  if (v === 'UK') return 'GB';
  return ALPHA2.has(v) ? v : ALPHA3.get(v) || '';
}

// Best guess at the visitor's country from the browser's language ("en-GB").
export function countryFromLocale(locale: string): string {
  try {
    return countryCode(new Intl.Locale(locale).region || '');
  } catch {
    return '';
  }
}

// ---------- which events count ----------
// The newest version of each event, leaving out any the author has deleted
// (NIP-09). A deletion covers the versions up to its own date, so a listing
// published again later counts.
export function currentEvents<T extends NostrEvent>(events: T[]): T[] {
  const deleted = new Map<string, number>();
  for (const ev of events) {
    if (ev.kind !== 5) continue;
    for (const t of ev.tags) {
      if (t[0] !== 'a' || !t[1] || t[1].split(':')[1] !== ev.pubkey) continue;
      deleted.set(t[1], Math.max(deleted.get(t[1]) || 0, ev.created_at));
    }
  }
  const newest = new Map<string, T>();
  for (const ev of events) {
    if (ev.kind === 5) continue;
    const key = coordOf(ev);
    if (ev.created_at <= (deleted.get(key) ?? -1)) continue;
    const ex = newest.get(key);
    if (!ex || ev.created_at > ex.created_at) newest.set(key, ev);
  }
  return [...newest.values()];
}

export const coordOf = (ev: NostrEvent): string =>
  `${ev.kind}:${ev.pubkey}:${tagVal(ev.tags, 'd') || ''}`;

// ---------- can it be bought? ----------
export type Availability = 'available' | 'sold-out' | 'withdrawn';
export function availability(ev: NostrEvent): Availability {
  const visibility = (tagVal(ev.tags, 'visibility') || '').toLowerCase();
  if (visibility === 'hidden') return 'withdrawn';
  if ((tagVal(ev.tags, 'status') || '').toLowerCase() === 'sold') return 'sold-out';
  const stock = tagVal(ev.tags, 'stock');
  // No stock tag means the shop doesn't count it.
  if (stock !== undefined && stock.trim() !== '' && !(Number(stock) > 0)) return 'sold-out';
  return 'available';
}

// A plain positive decimal, or null. Listings are written by hand and by many
// kinds of software, so "12,50", "from 10" and "" must not turn into a price.
export function parseAmount(value: unknown, allowZero = false): number | null {
  const s = String(value ?? '').trim();
  if (!/^\d{1,9}(\.\d{1,8})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 || (allowZero && n === 0) ? n : null;
}

export interface Price {
  amount: number;
  currency: string;
}
export function productPrice(ev: NostrEvent): Price | null {
  const t = ev.tags.find((x) => x[0] === 'price');
  // A fourth value is how often it is charged (NIP-99). We take one payment.
  if (!t || t[3]) return null;
  const amount = parseAmount(t[1]);
  const currency = String(t[2] || '').toUpperCase();
  return amount === null || !currency ? null : { amount, currency };
}

export const isDigital = (ev: NostrEvent): boolean =>
  (ev.tags.find((t) => t[0] === 'type')?.[2] || '').toLowerCase() === 'digital';

// ---------- delivery ----------
export interface DeliveryRef {
  coord: string;
  extraCost: number; // in the product's currency
}
export interface DeliveryOption {
  coord: string;
  title: string;
  price: Price;
  extraCost: number; // in the product's currency
  countries: string[]; // two-letter codes; [] = everywhere
}
export interface Delivery {
  options: DeliveryOption[];
  // The product names options we couldn't find or read, so the list may be
  // incomplete. Not the same as "doesn't deliver there".
  incomplete: boolean;
}

export function deliveryRefs(ev: NostrEvent): DeliveryRef[] {
  const out: DeliveryRef[] = [];
  for (const t of ev.tags) {
    if (t[0] !== 'shipping_option' || !/^(30406|30405):[0-9a-f]{64}:/.test(t[1] || '')) continue;
    const extra = t[2] ? parseAmount(t[2], true) : 0;
    // An unreadable surcharge must not become a free one.
    out.push({ coord: t[1], extraCost: extra === null ? NaN : extra });
  }
  return out;
}

function parseOption(ev: NostrEvent, extraCost: number): DeliveryOption | null {
  const p = ev.tags.find((t) => t[0] === 'price');
  const amount = parseAmount(p?.[1], true);
  const currency = String(p?.[2] || '').toUpperCase();
  const title = (tagVal(ev.tags, 'title') || '').trim();
  if (amount === null || !currency || !title || !Number.isFinite(extraCost)) return null;
  const listed = ev.tags.filter((t) => t[0] === 'country').flatMap((t) => t.slice(1)).filter(Boolean);
  const countries = [...new Set(listed.map(countryCode).filter(Boolean))];
  // A country list we can't read isn't a promise to deliver everywhere.
  if (listed.length && !countries.length) return null;
  return { coord: coordOf(ev), title, price: { amount, currency }, extraCost, countries };
}

// The delivery options a product names, directly (30406) or through one of the
// shop's collections (30405). `events` must already be currentEvents(), so an
// option the shop deleted simply isn't there. `wasDeleted` tells the two apart:
// a deleted option is left out, a missing one makes the list incomplete.
export function resolveDelivery(
  product: NostrEvent,
  events: NostrEvent[],
  wasDeleted: (coord: string) => boolean = () => false,
): Delivery {
  const byCoord = new Map(events.map((ev) => [coordOf(ev), ev]));
  const wanted = new Map<string, number>();
  let incomplete = false;
  const refs = deliveryRefs(product);
  for (const r of refs) if (r.coord.startsWith('30406:')) wanted.set(r.coord, r.extraCost);
  for (const r of refs) {
    if (!r.coord.startsWith('30405:')) continue;
    const collection = byCoord.get(r.coord);
    if (!collection) {
      if (!wasDeleted(r.coord)) incomplete = true;
      continue;
    }
    // A direct option's own surcharge wins over the collection's.
    for (const c of deliveryRefs(collection))
      if (c.coord.startsWith('30406:') && !wanted.has(c.coord)) wanted.set(c.coord, r.extraCost);
  }
  const options: DeliveryOption[] = [];
  for (const [coord, extra] of wanted) {
    if (wasDeleted(coord)) continue;
    const ev = byCoord.get(coord);
    const option = ev && parseOption(ev, extra);
    if (option) options.push(option);
    else incomplete = true;
  }
  return { options, incomplete };
}

export const deletedCoords = (events: NostrEvent[]): Set<string> => {
  const live = new Set(currentEvents(events).map(coordOf));
  const named = events
    .filter((ev) => ev.kind === 5)
    .flatMap((ev) => ev.tags.filter((t) => t[0] === 'a' && t[1]?.split(':')[1] === ev.pubkey).map((t) => t[1]));
  return new Set(named.filter((c) => !live.has(c)));
};

export const optionsFor = (options: DeliveryOption[], country: string): DeliveryOption[] =>
  options.filter((o) => !o.countries.length || o.countries.includes(country));

// Every country at least one option covers.
export function deliverableCountries(options: DeliveryOption[]): string[] {
  if (options.some((o) => !o.countries.length)) return COUNTRY_CODES;
  return [...new Set(options.flatMap((o) => o.countries))].sort();
}

// ---------- money ----------
// The currencies our rates come in (netlify/functions/btc-rates.js), plus sats.
export const CURRENCIES = ['GBP', 'EUR', 'USD', 'CAD', 'CHF', 'AUD', 'JPY', 'SAT', 'SATS'];
export type Rates = Record<string, number>; // price of 1 BTC

export function toSats(p: Price, rates: Rates): number | null {
  if (p.currency === 'SAT' || p.currency === 'SATS') return Number.isInteger(p.amount) ? p.amount : null;
  const perBtc = rates[p.currency];
  if (!Number.isFinite(perBtc) || perBtc <= 0) return null;
  return Math.round((p.amount / perBtc) * 1e8);
}

export interface Total {
  itemSats: number;
  deliverySats: number;
  totalSats: number;
}
// null when any part of the price can't be worked out.
export function orderTotal(item: Price, option: DeliveryOption | null, rates: Rates): Total | null {
  const itemSats = toSats(item, rates);
  if (!itemSats) return null;
  let deliverySats = 0;
  if (option) {
    const base = toSats(option.price, rates);
    const extra = toSats({ amount: option.extraCost, currency: item.currency }, rates);
    if (base === null || extra === null) return null;
    deliverySats = base + extra;
  }
  return { itemSats, deliverySats, totalSats: itemSats + deliverySats };
}

const SYMBOL: Record<string, string> = { GBP: '£', EUR: '€', USD: '$' };
export function money(p: Price): string {
  if (p.currency === 'SAT' || p.currency === 'SATS') return `${p.amount.toLocaleString('en-GB')} sats`;
  const n = p.amount.toLocaleString('en-GB', {
    minimumFractionDigits: Number.isInteger(p.amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return SYMBOL[p.currency] ? `${SYMBOL[p.currency]}${n}` : `${n} ${p.currency}`;
}

// The delivery price as one amount, or as two when the surcharge is in another
// currency.
export function deliveryMoney(o: DeliveryOption, itemCurrency: string): string {
  if (!o.extraCost) return o.price.amount ? money(o.price) : 'Free';
  if (o.price.currency === itemCurrency)
    return money({ amount: o.price.amount + o.extraCost, currency: itemCurrency });
  return `${money(o.price)} + ${money({ amount: o.extraCost, currency: itemCurrency })}`;
}

// The amount a Lightning invoice asks for, in millisats, or 0 if it has none.
// (1 BTC = 1e11 msats; "p" is a tenth of a msat and must end in 0.)
export function invoiceMsats(bolt11: string): number {
  const s = String(bolt11 || '').toLowerCase();
  const m = /^lnbc(\d{1,15})([munp]?)$/.exec(s.slice(0, s.lastIndexOf('1')));
  if (!m) return 0;
  const n = Number(m[1]);
  if (m[2] === 'p') return n % 10 === 0 ? n / 10 : 0;
  const msats = n * ({ '': 1e11, m: 1e8, u: 1e5, n: 100 } as Record<string, number>)[m[2]];
  return Number.isSafeInteger(msats) ? msats : 0;
}

// name@domain, or '' for anything else (an LNURL can't be used as one).
export function lightningAddress(value: unknown): string {
  const s = String(value || '').trim().toLowerCase();
  return /^[a-z0-9._+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s) ? s : '';
}

// ---------- the offer ----------
export interface Offer {
  // ready        it can be ordered here
  // sold-out     nothing left
  // withdrawn    the shop took it down
  // elsewhere    not something this checkout can sell; the shop's own site can
  // unconfirmed  something is missing, so we can't say what it would cost
  state: 'ready' | 'sold-out' | 'withdrawn' | 'elsewhere' | 'unconfirmed';
  title: string;
  price: Price | null;
  digital: boolean;
  delivery: Delivery;
  payTo: string; // the shop's Lightning address
}

// What the shop's own events (signatures already checked) say about a listing.
// `since` holds the dates of the listing and the profile our page was built
// from: anything older is a relay that is behind, not news.
export function evaluateOffer(
  events: NostrEvent[],
  coord: string,
  since: { listing: number; profile: number } = { listing: 0, profile: 0 },
): Offer {
  const shop = coord.split(':')[1];
  const mine = events.filter((ev) => ev.pubkey === shop);
  const current = currentEvents(mine);
  const deleted = deletedCoords(mine);
  const listing = current.find((ev) => coordOf(ev) === coord);
  const profile = current.find((ev) => ev.kind === 0);
  const offer: Offer = {
    state: 'unconfirmed',
    title: (listing && tagVal(listing.tags, 'title')) || '',
    price: listing ? productPrice(listing) : null,
    digital: !!listing && isDigital(listing),
    delivery: { options: [], incomplete: false },
    payTo: '',
  };
  if (deleted.has(coord)) return { ...offer, state: 'withdrawn' };
  if (!listing || listing.created_at < since.listing) return offer;
  const available = availability(listing);
  if (available !== 'available') return { ...offer, state: available };
  if (!offer.price || !CURRENCIES.includes(offer.price.currency)) return { ...offer, state: 'elsewhere' };

  if (!offer.digital) {
    // A parcel with no delivery options has a cost we don't know.
    if (!deliveryRefs(listing).length) return { ...offer, state: 'elsewhere' };
    const found = resolveDelivery(listing, current, (c) => deleted.has(c));
    offer.delivery = { ...found, options: found.options.filter((o) => CURRENCIES.includes(o.price.currency)) };
    if (!offer.delivery.options.length) return { ...offer, state: found.incomplete ? 'unconfirmed' : 'elsewhere' };
  }

  if (!profile || profile.created_at < since.profile) return offer;
  try {
    offer.payTo = lightningAddress(JSON.parse(profile.content)?.lud16);
  } catch {}
  return { ...offer, state: offer.payTo ? 'ready' : 'elsewhere' };
}

// ---------- the order ----------
// Short enough to read out or type in an email. No 0/O or 1/I/L.
const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export function orderNumber(random: Uint8Array): string {
  return 'LP-' + [...random.slice(0, 8)].map((b) => LETTERS[b % LETTERS.length]).join('');
}

// The relays a shop reads its private messages from: its inbox list (kind
// 10050), or the relays it says it reads (kind 10002). Without either, ours.
export function inboxRelays(events: NostrEvent[], fallback: string[]): string[] {
  const list = (kind: number, tag: string) => {
    const ev = events.find((e) => e.kind === kind);
    const urls = (ev?.tags || [])
      .filter((t) => t[0] === tag && (tag !== 'r' || t[2] !== 'write'))
      .map((t) => {
        try {
          const u = new URL(t[1]);
          return u.protocol === 'wss:' && !u.username && !u.search ? u.href.replace(/\/$/, '') : '';
        } catch {
          return '';
        }
      });
    return [...new Set(urls.filter(Boolean))].slice(0, 8);
  };
  const inbox = list(10050, 'relay');
  if (inbox.length) return inbox;
  const reads = list(10002, 'r');
  return reads.length ? reads : fallback;
}

export interface Order {
  id: string;
  title: string;
  coord: string;
  item: Price;
  option: DeliveryOption | null;
  total: Total;
  invoice: string;
  name: string;
  email: string;
  address: string[]; // lines, country last; [] for digital products
  note: string;
}

// The note the shop reads in its Nostr messages.
export function orderMessage(o: Order): string {
  const sats = `${o.total.totalSats.toLocaleString('en-GB')} sats`;
  return [
    `New order from the Lightning Piggy market: ${o.id}`,
    '',
    `Product: ${o.title}`,
    `Price: ${money(o.item)}`,
    ...(o.option ? [`Delivery: ${o.option.title}, ${deliveryMoney(o.option, o.item.currency)}`] : []),
    `Total: ${sats}`,
    '',
    `NOT PAID YET. The buyer was shown an invoice for ${sats} from your Lightning address, with "${o.id}" as the comment where your wallet accepts one. Check that it has arrived before you send anything. No payment means no order.`,
    '',
    ...(o.address.length ? ['Deliver to:', o.name, ...o.address, ''] : [`Name: ${o.name}`, '']),
    `Reply to: ${o.email} (the buyer can't read replies to this message)`,
    ...(o.note ? ['', `Note from the buyer: ${o.note}`] : []),
    '',
    `Invoice: ${o.invoice}`,
  ].join('\n');
}

// The same order as Gamma Markets tags (kind 16), for shop software.
export function orderTags(o: Order, shop: string): string[][] {
  return [
    ['p', shop],
    ['subject', 'order-info'],
    ['type', '1'],
    ['order', o.id],
    ['amount', String(o.total.totalSats)],
    ['item', o.coord, '1'],
    ...(o.option ? [['shipping', o.option.coord]] : []),
    ...(o.address.length ? [['address', [o.name, ...o.address].join(', ')]] : []),
    ['email', o.email],
  ];
}
