// marketServer.ts
// Build-time (Node) relay fetch for prerendering the market. Uses the `ws`
// package since Node may have no global WebSocket. Mirrors the browser
// fetchFromRelay timeout/fail-safe behaviour, and is written so it can NEVER
// throw or hang the Astro build: every relay is wrapped in a timeout + try/catch
// and the overall call resolves with whatever events arrived (or []).

import WebSocket from 'ws';
import { verifyEvent } from 'nostr-tools/pure';
import { RELAYS, npubToHex, type NostrEvent, type Shop } from './market';
import { isWellFormedEvent } from './nostrEvent';

function fetchFromRelay(
  url: string,
  kinds: number[],
  authors: string[],
  timeoutMs: number,
): Promise<NostrEvent[]> {
  return new Promise((resolve) => {
    const events: NostrEvent[] = [];
    let ws: WebSocket | undefined;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        ws && ws.close();
      } catch {}
      resolve(events);
    };
    const timer = setTimeout(finish, timeoutMs);
    try {
      ws = new WebSocket(url);
    } catch {
      finish();
      return;
    }
    const sub = Math.random().toString(36).slice(2, 10);
    ws.on('open', () => {
      try {
        ws!.send(JSON.stringify(['REQ', sub, { kinds, authors }]));
      } catch {
        finish();
      }
    });
    ws.on('message', (data: any) => {
      try {
        const m = JSON.parse(data.toString());
        if (m[0] === 'EVENT' && m[1] === sub) events.push(m[2]);
        if (m[0] === 'EOSE' && m[1] === sub) finish();
      } catch {}
    });
    ws.on('error', () => finish());
  });
}

// Fetch events of the given kinds for the given hex authors across all relays,
// merged. Returns [] on any failure (so the build degrades to client-only
// rendering rather than breaking).
export async function fetchMarketEvents(
  authors: string[],
  kinds: number[],
  timeoutMs = 6000,
): Promise<NostrEvent[]> {
  if (!authors.length) return [];
  try {
    const results = await Promise.all(
      RELAYS.map((r) => fetchFromRelay(r, kinds, authors, timeoutMs)),
    );
    return results.flat();
  } catch {
    return [];
  }
}

// ---------- the shops' listings ----------
// Profiles, listings, delivery options and collections, and what was deleted.
const SHOP_KINDS = [0, 5, 30402, 30018, 30405, 30406];
let shopEvents: { at: number; events: Promise<NostrEvent[]> } | undefined;

// Everything the grid and the product pages are built from. One fetch serves
// both, so a card can't link to a page that wasn't built. Only events whose
// signature checks out count: a listing decides what people pay, and a profile
// decides whom. (The dev server fetches again after a minute.)
export function fetchShopEvents(shops: Shop[]): Promise<NostrEvent[]> {
  if (!shopEvents || (import.meta.env.DEV && Date.now() - shopEvents.at > 60_000)) {
    shopEvents = { at: Date.now(), events: load(shops) };
  }
  return shopEvents.events;
}

async function load(shops: Shop[]): Promise<NostrEvent[]> {
  const authors = [...new Set(shops.map((s) => npubToHex(s.npub)).filter(Boolean))];
  if (!authors.length) return [];
  for (let attempt = 1; ; attempt++) {
    const events = (await fetchMarketEvents(authors, SHOP_KINDS)).filter(
      (ev) => isWellFormedEvent(ev) && verifyEvent(ev),
    );
    if (events.some((ev) => ev.kind === 30402 || ev.kind === 30018)) return events;
    console.warn(`[market] no listings from any relay (attempt ${attempt} of 3)`);
    if (attempt === 3) return events;
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}
