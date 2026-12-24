// market.ts
// Isomorphic (browser + Node) helpers for the Nostr-native market: NIP-99
// (kind 30402) / NIP-15 (kind 30018) product parsing, vendor-profile (kind 0)
// shaping, and the card HTML renderers. Kept free of any DOM / WebSocket / `ws`
// reference so the SAME parsing + rendering runs at build time (to prerender a
// static, SEO-visible snapshot in the .astro frontmatter) AND on the client
// (to refresh the snapshot live). The relay fetch itself is environment
// specific: see marketServer.ts (Node, build) and each component's <script>
// (browser).

import { availability, coordOf, currentEvents } from './checkout.ts';

export const RELAYS = [
  'wss://nos.lol',
  'wss://relay.primal.net',
  'wss://relay.nostr.net',
];

export interface NostrEvent {
  id: string;
  pubkey: string;
  kind: number;
  content: string;
  tags: string[][];
  created_at: number;
}

// A product as rendered in the grid. priceAmount/priceCurrency are the raw
// values (for JSON-LD); `price` is the display string.
export interface Product {
  // Our own page for it (/market/p/<slug>/), or '' when it has none yet: a
  // listing published since the last build links to the vendor's store instead.
  pageUrl: string;
  soldOut: boolean;
  title: string;
  price: string;
  priceAmount: string;
  priceCurrency: string;
  image: string;
  summary: string;
  storeUrl: string;
  vendor: string;
  vendorLogo: string;
  createdAt: number;
}

// Everything a product's own page shows.
export interface ProductDetail {
  coord: string; // <kind>:<vendor's hex public key>:<d tag>
  title: string;
  summary: string;
  description: string;
  images: string[];
  specs: [string, string][];
  topics: string[];
}

export interface VendorProduct {
  title: string;
  price: string;
  image: string;
  summary: string;
}

export interface VendorView {
  name: string;
  picture: string;
  about: string;
  nip05: string;
  lud16: string;
  website: string;
  storeUrl: string;
  npub: string;
  shopType: string;
  location: string;
  featured: boolean;
  products: VendorProduct[];
}

export interface Shop {
  name: string;
  storeUrl: string;
  logo: string;
  npub: string;
  mode: string;
  include: string[];
  keywords: string[];
}

export interface Seed {
  npub: string;
  fallbackName: string;
  fallbackLogo: string;
  fallbackAbout: string;
  // Show the listing's own name, description and logo (vendors.json) instead
  // of the ones on the vendor's Nostr profile, e.g. when the profile is the
  // owner's personal one rather than the store's.
  useListing?: boolean;
  storeUrl: string;
  shopType: string;
  location: string;
  featured: boolean;
  mode: string;
  include: string[];
  keywords: string[];
}

// ---------- helpers ----------
const BECH32 = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
export function npubToHex(npub: string): string {
  if (!npub || !npub.startsWith('npub1')) return '';
  const pos = npub.lastIndexOf('1');
  const data: number[] = [];
  for (const c of npub.slice(pos + 1)) {
    const i = BECH32.indexOf(c);
    if (i === -1) return '';
    data.push(i);
  }
  const values = data.slice(0, -6);
  let acc = 0;
  let bits = 0;
  const bytes: number[] = [];
  for (const v of values) {
    acc = (acc << 5) | v;
    bits += 5;
    while (bits >= 8) {
      bits -= 8;
      bytes.push((acc >> bits) & 0xff);
    }
  }
  return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// String-based escape so it works server-side too (no `document`). Escapes
// quotes as well, so values are safe inside HTML attributes.
export function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url: string): string {
  try {
    const p = new URL(url);
    if (p.protocol === 'http:' || p.protocol === 'https:') return url;
  } catch {}
  return '';
}

export const tagVal = (t: string[][], k: string): string | undefined =>
  t.find((x) => x[0] === k)?.[1];
export const tagsAll = (t: string[][], k: string): string[] =>
  t.filter((x) => x[0] === k).map((x) => x[1]);

const CURRENCY_SYMBOL: Record<string, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
  SAT: '⚡',
  SATS: '⚡',
};
export function formatPrice(t: string[][]): string {
  const p = t.find((x) => x[0] === 'price');
  if (!p || !p[1]) return '';
  const cur = (p[2] || '').toUpperCase();
  const a = p[1].replace(/\.00$/, '');
  return CURRENCY_SYMBOL[cur] ? `${CURRENCY_SYMBOL[cur]}${a}` : cur ? `${a} ${cur}` : a;
}

// NostrShop's stricter test/staging filter.
export function isTestProduct(title: string, d: string): boolean {
  const s = (title + ' ' + d).toLowerCase();
  return /\b(localhost|staging)\b/.test(s) || /staging|localhost/.test(d.toLowerCase());
}

// NostrMarket's broader test/staging filter.
export function isTest(title: string, d: string): boolean {
  return /\b(localhost|staging|test|demo|sample)\b/i.test(title + ' ' + d);
}

export function matchesShop(ev: NostrEvent, shop: Shop): boolean {
  const d = tagVal(ev.tags, 'd') || '';
  const title = tagVal(ev.tags, 'title') || '';
  if (!d || !title) return false;
  if (isTestProduct(title, d)) return false;
  if (shop.mode === 'curated') return shop.include.includes(d);
  if (shop.mode === 'keywords') {
    const hay = (
      title +
      ' ' +
      (tagVal(ev.tags, 'summary') || ev.content || '') +
      ' ' +
      tagsAll(ev.tags, 't').join(' ')
    ).toLowerCase();
    return shop.keywords.some((k) => hay.includes(k.toLowerCase()));
  }
  return true; // 'all'
}

export function productMatches(ev: NostrEvent, seed: Seed): boolean {
  const d = tagVal(ev.tags, 'd') || '';
  const title = tagVal(ev.tags, 'title') || '';
  if (!d || !title || isTest(title, d)) return false;
  const inInclude = seed.include.includes(d);
  const kwHay = (
    title +
    ' ' +
    (tagVal(ev.tags, 'summary') || ev.content || '') +
    ' ' +
    tagsAll(ev.tags, 't').join(' ')
  ).toLowerCase();
  const kwMatch = seed.keywords.some((k) => kwHay.includes(k.toLowerCase()));
  if (seed.mode === 'curated') return inInclude || kwMatch;
  if (seed.mode === 'keywords') return kwMatch;
  return true; // 'all'
}

// ---------- transforms (events -> view models) ----------
// The vendors that sell through the market: those with a `products` block and
// an npub in src/data/vendors.json.
export function shopsFromVendors(
  vendors: {
    name: string;
    url?: string;
    logo?: string;
    nostrUrl?: string;
    products?: { mode?: string; include?: string[]; keywords?: string[] } | null;
  }[],
): Shop[] {
  return vendors
    .filter((v) => v.products && v.nostrUrl)
    .map((v) => ({
      name: v.name,
      storeUrl: v.url || '',
      logo: v.logo || '',
      npub: (v.nostrUrl!.match(/npub1[0-9a-z]+/) || [])[0] || '',
      mode: v.products!.mode || 'curated',
      include: v.products!.include || [],
      keywords: v.products!.keywords || [],
    }))
    .filter((s) => s.npub);
}

// The listings each shop shows, in display order. The grid, its live refresh
// and the product pages all use this, so they agree on what is for sale.
export function selectShopEvents(events: NostrEvent[], shops: Shop[]): { ev: NostrEvent; shop: Shop }[] {
  const listings = currentEvents(events).filter(
    (ev) => (ev.kind === 30402 || ev.kind === 30018) && availability(ev) !== 'withdrawn',
  );
  const out: { ev: NostrEvent; shop: Shop }[] = [];
  const seenTitles = new Set<string>();
  for (const shop of shops) {
    const hex = npubToHex(shop.npub);
    const mine = listings.filter((ev) => ev.pubkey === hex && matchesShop(ev, shop));
    const order = (ev: NostrEvent) =>
      shop.mode === 'curated' ? shop.include.indexOf(tagVal(ev.tags, 'd') || '') : 0;
    mine.sort((a, b) => order(a) - order(b) || b.created_at - a.created_at);
    for (const ev of mine) {
      const titleKey = `${hex}:${(tagVal(ev.tags, 'title') || '').toLowerCase()}`;
      if (seenTitles.has(titleKey)) continue;
      seenTitles.add(titleKey);
      out.push({ ev, shop });
    }
  }
  return out;
}

const kebab = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// The address of each product's page, by coordinate. Built from the shop's name
// and the listing's id, so it stays the same when the title changes. Two ids
// that shorten to the same address (a_b and a-b) get different ones.
export function productPages(listings: { ev: NostrEvent; shop: Shop }[]): Record<string, string> {
  const pages: Record<string, string> = {};
  const used = new Set<string>();
  const byCoord = [...listings].sort((a, b) => (coordOf(a.ev) < coordOf(b.ev) ? -1 : 1));
  for (const { ev, shop } of byCoord) {
    const base = [kebab(shop.name), kebab(tagVal(ev.tags, 'd') || '')].filter(Boolean).join('-') || 'product';
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    pages[coordOf(ev)] = slug;
  }
  return pages;
}

// Build the flat product grid (NostrShop). Mirrors the client init() exactly so
// build-time and live renders agree. `pages` is productPages() from the build.
export function buildShopProducts(
  events: NostrEvent[],
  shops: Shop[],
  pages: Record<string, string>,
): Product[] {
  return selectShopEvents(events, shops).map(({ ev, shop }) => {
    const priceTag = ev.tags.find((x) => x[0] === 'price');
    const slug = pages[coordOf(ev)];
    return {
      title: tagVal(ev.tags, 'title') || '',
      price: formatPrice(ev.tags),
      priceAmount: priceTag?.[1] || '',
      priceCurrency: (priceTag?.[2] || '').toUpperCase(),
      image: sanitizeUrl(tagVal(ev.tags, 'image') || ''),
      summary: tagVal(ev.tags, 'summary') || ev.content || '',
      storeUrl: shop.storeUrl,
      pageUrl: slug ? `/market/p/${slug}/` : '',
      soldOut: availability(ev) === 'sold-out',
      vendor: shop.name,
      vendorLogo: sanitizeUrl(shop.logo) || (shop.logo.startsWith('/') ? shop.logo : ''),
      createdAt: ev.created_at,
    };
  });
}

// The text and pictures of a listing. NIP-99 (kind 30402) keeps them in tags
// and content; NIP-15 (kind 30018) keeps them as JSON in the content.
export function productDetail(ev: NostrEvent): ProductDetail {
  let json: any = {};
  if (ev.kind === 30018) {
    try {
      json = JSON.parse(ev.content) || {};
    } catch {}
  }
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const images = tagsAll(ev.tags, 'image').concat(Array.isArray(json.images) ? json.images : []);
  return {
    coord: coordOf(ev),
    title: text(tagVal(ev.tags, 'title')) || text(json.name),
    summary: text(tagVal(ev.tags, 'summary')),
    description: ev.kind === 30018 ? text(json.description) : text(ev.content),
    images: [...new Set(images.map((u) => sanitizeUrl(String(u || ''))).filter(Boolean))],
    specs: ev.tags.filter((t) => t[0] === 'spec' && t[1] && t[2]).map((t) => [t[1], t[2]]),
    topics: [...new Set(tagsAll(ev.tags, 't').map(text).filter(Boolean))],
  };
}

// Build the vendor cards (NostrMarket). Mirrors the client init() exactly.
export function buildVendorViews(
  events: NostrEvent[],
  seeds: Seed[],
  showProducts: boolean,
): VendorView[] {
  const profiles = new Map<string, NostrEvent>();
  const products = new Map<string, NostrEvent>();
  for (const ev of events) {
    if (ev.kind === 0) {
      const ex = profiles.get(ev.pubkey);
      if (!ex || ev.created_at > ex.created_at) profiles.set(ev.pubkey, ev);
    } else {
      const key = `${ev.kind}:${ev.pubkey}:${tagVal(ev.tags, 'd') || ''}`;
      const ex = products.get(key);
      if (!ex || ev.created_at > ex.created_at) products.set(key, ev);
    }
  }

  const views: VendorView[] = [];
  for (const seed of seeds) {
    const hex = npubToHex(seed.npub);
    let p: any = {};
    const prof = hex ? profiles.get(hex) : undefined;
    if (prof) {
      try {
        p = JSON.parse(prof.content);
      } catch {}
    }
    const mine =
      hex && showProducts
        ? [...products.values()].filter((ev) => ev.pubkey === hex && productMatches(ev, seed))
        : [];
    const order = (ev: NostrEvent) =>
      seed.mode === 'curated' ? seed.include.indexOf(tagVal(ev.tags, 'd') || '') : 0;
    mine.sort((a, b) => {
      const oa = order(a);
      const ob = order(b);
      const ra = oa === -1 ? 999 : oa;
      const rb = ob === -1 ? 999 : ob;
      return ra - rb || b.created_at - a.created_at;
    });
    const seen = new Set<string>();
    const prodList: VendorProduct[] = [];
    for (const ev of mine) {
      const title = tagVal(ev.tags, 'title') || '';
      if (seen.has(title.toLowerCase())) continue;
      seen.add(title.toLowerCase());
      prodList.push({
        title,
        price: formatPrice(ev.tags),
        image: sanitizeUrl(tagVal(ev.tags, 'image') || ''),
        summary: tagVal(ev.tags, 'summary') || ev.content || '',
      });
    }

    const profileName = p.display_name || p.name || '';
    const profilePicture = sanitizeUrl(p.picture || '');
    const profileAbout = p.about || '';
    views.push({
      name: seed.useListing
        ? seed.fallbackName || profileName
        : profileName || seed.fallbackName,
      picture: seed.useListing
        ? seed.fallbackLogo || profilePicture
        : profilePicture || seed.fallbackLogo,
      about: seed.useListing
        ? seed.fallbackAbout || profileAbout
        : profileAbout || seed.fallbackAbout || '',
      nip05: p.nip05 || '',
      lud16: p.lud16 || p.lud06 || '',
      website: sanitizeUrl(p.website || '') || seed.storeUrl,
      storeUrl: seed.storeUrl || sanitizeUrl(p.website || ''),
      npub: seed.npub,
      shopType: seed.shopType,
      location: seed.location,
      featured: seed.featured,
      products: prodList,
    });
  }

  views.sort((a, b) => Number(b.featured) - Number(a.featured));
  return views;
}

// ---------- renderers (return HTML strings; identical on build + client) ----------
export function shopCardHtml(p: Product): string {
  const img = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.style.display='none'">`
    : `<div class="absolute inset-0 flex items-center justify-center text-gray-300 text-sm">No image</div>`;
  const price = p.price
    ? `<span class="text-pink font-bold whitespace-nowrap">${escapeHtml(p.price)}</span>`
    : '';
  const logo = p.vendorLogo
    ? `<img src="${escapeHtml(p.vendorLogo)}" alt="${escapeHtml(p.vendor)}" referrerpolicy="no-referrer" class="w-5 h-5 rounded-full object-cover flex-shrink-0" onerror="this.style.display='none'">`
    : `<span class="w-5 h-5 rounded-full bg-pink/10 text-pink text-[10px] font-bold flex items-center justify-center flex-shrink-0">${escapeHtml(
        (p.vendor || '?').charAt(0).toUpperCase(),
      )}</span>`;
  const href = p.pageUrl
    ? `href="${escapeHtml(p.pageUrl)}"`
    : `href="${escapeHtml(p.storeUrl)}" target="_blank" rel="noopener noreferrer"`;
  return `
      <a ${href}
         class="group flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden transition-all hover:border-pink hover:shadow-lg">
        <div class="relative aspect-square bg-gray-50 overflow-hidden">${img}</div>
        <div class="flex flex-col flex-1 p-4">
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-semibold text-gray-900 leading-snug line-clamp-2">${escapeHtml(p.title)}</h3>
            ${price}
          </div>
          <p class="text-sm text-gray-500 mt-1 line-clamp-2 flex-1">${escapeHtml(p.summary.slice(0, 120))}</p>
          <div class="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
            ${logo}
            <span class="text-xs text-gray-500 truncate flex-1">${escapeHtml(p.vendor)}</span>
            <span class="inline-flex items-center gap-1 text-sm font-semibold text-pink group-hover:gap-2 transition-all whitespace-nowrap">
              ${p.soldOut ? 'Sold out' : p.pageUrl ? 'View' : 'Buy'}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </span>
          </div>
        </div>
      </a>`;
}

export function productCardHtml(p: VendorProduct, storeUrl: string): string {
  const img = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover group-hover/p:scale-105 transition-transform duration-500">`
    : `<div class="absolute inset-0 flex items-center justify-center text-gray-300 text-sm">No image</div>`;
  const price = p.price
    ? `<span class="text-pink font-bold text-sm whitespace-nowrap">${escapeHtml(p.price)}</span>`
    : '';
  return `
      <a href="${escapeHtml(storeUrl)}" target="_blank" rel="noopener noreferrer"
         class="group/p block bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-pink hover:shadow-md transition-all">
        <div class="relative aspect-square bg-gray-50 overflow-hidden">${img}</div>
        <div class="p-3">
          <div class="flex items-start justify-between gap-2">
            <h4 class="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">${escapeHtml(p.title)}</h4>
            ${price}
          </div>
        </div>
      </a>`;
}

export function vendorHtml(v: VendorView, showProducts: boolean): string {
  const avatar = v.picture
    ? `<img src="${escapeHtml(v.picture)}" alt="${escapeHtml(v.name)}" referrerpolicy="no-referrer" class="block w-full h-full object-cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
    : '';
  const initial = `<div class="w-full h-full bg-pink/10 items-center justify-center text-pink text-2xl font-bold ${
    v.picture ? 'hidden' : 'flex'
  }">${escapeHtml((v.name || '?').charAt(0).toUpperCase())}</div>`;
  const nip05 = v.nip05
    ? `<span class="inline-flex items-center gap-1 text-xs text-gray-500"><svg class="w-3.5 h-3.5 text-pink" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>${escapeHtml(
        v.nip05.replace(/^_@/, ''),
      )}</span>`
    : '';
  // A vendor with a page on this site (vendors.json storeUrl '/market/...')
  // links there, not to its Nostr profile's website
  const storeHref = v.storeUrl && v.storeUrl.startsWith('/') ? v.storeUrl : v.website;
  const storeExternal = !!storeHref && !storeHref.startsWith('/');
  const website = storeHref
    ? `<a href="${escapeHtml(storeHref)}"${storeExternal ? ' target="_blank" rel="noopener noreferrer"' : ''} class="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-pink"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M3.6 9h16.8 M3.6 15h16.8 M12 3a15 15 0 010 18 M12 3a15 15 0 000 18"/></svg>Visit store</a>`
    : '';
  const products =
    showProducts && v.products.length > 0
      ? `<div class="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">${v.products
          .map((p) => productCardHtml(p, v.storeUrl))
          .join('')}</div>`
      : '';
  const shopLabel =
    v.shopType === 'physical' ? 'Physical' : v.shopType === 'both' ? 'Online & Physical' : 'Online';
  const meta = [v.location, shopLabel].filter(Boolean).join(' · ');
  const featuredRibbon = v.featured
    ? `<span class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-gray-800 bg-yellow/40 px-2.5 py-1 rounded-full">★ Pride of the Market</span>`
    : '';
  const cardClass = v.featured
    ? 'border-yellow ring-1 ring-yellow/50 shadow-[0_0_28px_2px_rgba(255,219,0,0.45)]'
    : 'border-gray-200 hover:border-pink/50 hover:shadow-md';
  return `
      <div class="rounded-2xl border ${cardClass} bg-white p-6 transition-all">
        <div class="flex items-start gap-4">
          <div class="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100">${avatar}${initial}</div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 class="text-xl font-bold text-gray-900">${escapeHtml(v.name)}</h3>
              ${featuredRibbon}
            </div>
            ${meta ? `<p class="text-xs text-gray-500 mt-0.5">${escapeHtml(meta)}</p>` : ''}
            ${v.nip05 ? `<div class="mt-1">${nip05}</div>` : ''}
            ${v.about ? `<p class="text-sm text-gray-600 mt-2 line-clamp-2">${escapeHtml(v.about)}</p>` : ''}
            <div class="flex flex-wrap items-center gap-3 mt-3">${website}</div>
          </div>
        </div>
        ${products}
      </div>`;
}
