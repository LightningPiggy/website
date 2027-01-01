// The browser half of a product page's checkout (ProductCheckout.astro).
//
//   1. Read the listing, its delivery options and the shop's profile from the
//      relays again. The page itself may be weeks old.
//   2. Take the buyer's details, and ask the shop's Lightning address for an
//      invoice. Stop if it isn't for the amount shown.
//   3. Send the order to the shop as an encrypted Nostr message (NIP-17), from
//      a key made for this order only. Show the invoice once one of the relays
//      the shop reads has accepted it, and not before.
//
// Nothing goes through our server except the question what bitcoin costs. The
// rules (what counts, what it costs) are in src/lib/checkout.ts, with tests.
//
// Based on the checkout by Ben Weeks (website PR 13).
import { RELAYS, type NostrEvent } from '../lib/market';
import { isWellFormedEvent } from '../lib/nostrEvent';
import {
  countryFromLocale,
  deliverableCountries,
  deliveryMoney,
  evaluateOffer,
  inboxRelays,
  invoiceMsats,
  money,
  optionsFor,
  orderMessage,
  orderNumber,
  orderTags,
  orderTotal,
  type DeliveryOption,
  type Offer,
  type Order,
  type Rates,
} from '../lib/checkout.ts';

const FRESH_MS = 2 * 60 * 1000;
const RATES_MAX_AGE = 2 * 60 * 60; // seconds

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const show = (el: HTMLElement | null, on: boolean) => el?.classList.toggle('hidden', !on);

// A reason to stop that the buyer should read.
class Stop extends Error {}

// ---------- relays ----------
function readRelay(url: string, filters: object[]): Promise<NostrEvent[]> {
  return new Promise((resolve) => {
    const events: NostrEvent[] = [];
    let ws: WebSocket;
    const finish = () => {
      clearTimeout(timer);
      try {
        ws?.close();
      } catch {}
      resolve(events);
    };
    const timer = window.setTimeout(finish, 6000);
    try {
      ws = new WebSocket(url);
    } catch {
      finish();
      return;
    }
    ws.onopen = () => ws.send(JSON.stringify(['REQ', 'offer', ...filters]));
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(e.data);
        if (m[0] === 'EVENT' && isWellFormedEvent(m[2])) events.push(m[2]);
        if (m[0] === 'EOSE' || m[0] === 'CLOSED') finish();
      } catch {}
    };
    ws.onerror = finish;
  });
}

// Send the messages to each relay. Resolves true once one relay has accepted
// the first of them (the note the shop reads), false if none did.
function sendToRelays(urls: string[], messages: { id: string }[]): Promise<boolean> {
  return new Promise((resolve) => {
    const sockets: WebSocket[] = [];
    let accepted = false;
    let waiting = urls.length;
    const finish = () => {
      clearTimeout(timer);
      sockets.forEach((ws) => {
        ws.onclose = ws.onerror = ws.onmessage = null;
        try {
          ws.close();
        } catch {}
      });
      resolve(accepted);
    };
    let timer = window.setTimeout(finish, 10000);
    for (const url of urls) {
      let over = false;
      const leave = () => {
        if (over) return;
        over = true;
        if (--waiting === 0) finish();
      };
      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch {
        leave();
        continue;
      }
      sockets.push(ws);
      const answers = new Set<string>();
      ws.onopen = () => messages.forEach((m) => ws.send(JSON.stringify(['EVENT', m])));
      ws.onmessage = (e) => {
        try {
          const m = JSON.parse(e.data);
          if (m[0] !== 'OK') return;
          answers.add(m[1]);
          if (m[1] === messages[0].id && m[2] === true && !accepted) {
            accepted = true;
            // One is enough. Give the others a moment to take it as well.
            clearTimeout(timer);
            timer = window.setTimeout(finish, 1500);
          }
          if (answers.size === messages.length) leave();
        } catch {}
      };
      ws.onerror = ws.onclose = leave;
    }
  });
}

async function getJson(url: string): Promise<any> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  });
  if (!res.ok) throw new Error(`${new URL(url, location.href).host} answered ${res.status}`);
  return res.json();
}

const root = $('product-checkout');
if (root) start(JSON.parse(root.dataset.product!));

function start(page: {
  coord: string;
  shop: string;
  since: { listing: number; profile: number };
  // Set on every build but the live site's (see ProductCheckout.astro): nothing
  // is sent to the shop, so trying the page can't bother it.
  practice: boolean;
}) {
  const [kind, shopKey, ...rest] = page.coord.split(':');
  const d = rest.join(':');

  // ---------- the offer ----------
  let offer: Offer | null = null;
  let inbox: string[] = [];
  let checkedAt = 0;
  let checking: Promise<Offer> | null = null;

  async function readOffer(): Promise<Offer> {
    const { verifyEvent } = await import('nostr-tools/pure');
    const filters = [
      { kinds: [0, 10002, 10050], authors: [shopKey] },
      { kinds: [Number(kind)], authors: [shopKey], '#d': [d] },
      { kinds: [30405, 30406], authors: [shopKey] },
      { kinds: [5], authors: [shopKey], limit: 500 },
    ];
    const read = async (relays: string[]) => {
      const seen = new Set<string>();
      const events = (await Promise.all(relays.map((r) => readRelay(r, filters)))).flat();
      return events.filter((ev) => {
        if (ev.pubkey !== shopKey || seen.has(ev.id)) return false;
        seen.add(ev.id);
        // Deletions that name no address can't be about these.
        if (ev.kind === 5 && !ev.tags.some((t) => t[0] === 'a')) return false;
        return verifyEvent(ev as Parameters<typeof verifyEvent>[0]);
      });
    };
    let events = await read(RELAYS);
    let result = evaluateOffer(events, page.coord, page.since);
    // Our relays don't all hold the same events. Before giving up, ask the
    // relays the shop itself uses.
    if (result.state === 'unconfirmed' || result.delivery.incomplete) {
      const theirs = (events.find((ev) => ev.kind === 10002)?.tags || [])
        .filter((t) => t[0] === 'r' && t[2] !== 'read' && /^wss:\/\//.test(t[1] || ''))
        .map((t) => t[1].replace(/\/$/, ''))
        .filter((r) => !RELAYS.includes(r))
        .slice(0, 5);
      if (theirs.length) {
        events = events.concat(await read(theirs));
        result = evaluateOffer(events, page.coord, page.since);
      }
    }
    inbox = inboxRelays(events.sort((a, b) => b.created_at - a.created_at), RELAYS);
    offer = result;
    checkedAt = Date.now();
    renderPage(result);
    return result;
  }
  const checkOffer = () => {
    checking ??= readOffer().finally(() => (checking = null));
    return checking;
  };
  const isFresh = () => !!offer && offer.state !== 'unconfirmed' && Date.now() - checkedAt < FRESH_MS;

  // ---------- the product page ----------
  const buy = $<HTMLButtonElement>('buy');
  function renderPage(o: Offer) {
    if (o.price) $('product-price').textContent = money(o.price);
    const words = { 'sold-out': 'Sold out', withdrawn: 'No longer for sale' } as Record<string, string>;
    $('product-stock').textContent = words[o.state] || '';
    show($('product-stock'), o.state in words);
    show(buy, o.state === 'ready' || o.state === 'unconfirmed');
    show($('buy-note'), o.state === 'ready' || o.state === 'unconfirmed');
    show($('buy-elsewhere'), o.state === 'elsewhere');
  }

  // ---------- the pop-up ----------
  const dialog = $<HTMLDialogElement>('checkout-dialog');
  const steps = ['checking', 'problem', 'form', 'pay', 'paid'] as const;
  function step(name: (typeof steps)[number]) {
    for (const s of steps) show($(`step-${s}`), s === name);
    dialog.scrollTop = 0;
    const heading = $(`step-${name}`).querySelector<HTMLElement>('[data-focus]') || $('checkout-title');
    heading.focus({ preventScroll: true });
  }

  const form = $<HTMLFormElement>('step-form');
  const country = $<HTMLSelectElement>('order-country');
  const field = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() || '';
  const countryNames = new Intl.DisplayNames(['en-GB'], { type: 'region' });

  let unpaid: { order: Order; watch: string } | null = null;

  async function open() {
    if (typeof dialog.showModal !== 'function') {
      // A browser too old for this pop-up. The shop's own site still works.
      location.href = $<HTMLAnchorElement>('buy-elsewhere').href;
      return;
    }
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('overflow-hidden');
    if (unpaid) {
      step('pay');
      watchPayment();
      return;
    }
    if (!isFresh()) {
      step('checking');
      await checkOffer().catch((err) => console.error('[checkout]', err));
    }
    if (offer?.state === 'ready') renderForm(offer);
    else {
      const words: Record<string, string> = {
        'sold-out': 'It has just sold out.',
        withdrawn: 'The shop has taken it down.',
        elsewhere: "This one can't be bought here. The shop's own site may still sell it.",
      };
      $('problem-text').textContent =
        words[offer?.state || ''] ||
        `We couldn't confirm today's price and delivery with ${page.shop}, so we've stopped rather than guess. Nothing has been ordered.`;
      show($('problem-retry'), !offer || offer.state === 'unconfirmed');
      step('problem');
    }
  }

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('overflow-hidden');
    clearTimeout(watching);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
  $('problem-retry').addEventListener('click', open);
  buy.addEventListener('click', open);

  // ---------- the form ----------
  function renderForm(o: Offer) {
    const kept = country.value || countryFromLocale(navigator.language);
    show($('order-address'), !o.digital);
    show(form.querySelector('[data-parcel]'), !o.digital);
    form.querySelectorAll<HTMLInputElement>('[data-needed]').forEach((el) => (el.required = !o.digital));
    country.required = !o.digital;
    if (!o.digital) {
      const names = deliverableCountries(o.delivery.options)
        .map((code) => ({ code, name: countryNames.of(code) || code }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en'));
      country.replaceChildren(new Option('Choose a country', ''), ...names.map((c) => new Option(c.name, c.code)));
      country.value = names.some((c) => c.code === kept) ? kept : '';
      show($('delivery-gaps'), o.delivery.incomplete);
    }
    renderDelivery();
    step('form');
  }

  const chosen = (): DeliveryOption | null => {
    const coord = form.querySelector<HTMLInputElement>('input[name=delivery]:checked')?.value;
    return offer?.delivery.options.find((o) => o.coord === coord) || null;
  };

  function renderDelivery() {
    const list = $('delivery-options');
    const before = chosen()?.coord;
    const options = country.value ? optionsFor(offer!.delivery.options, country.value) : [];
    // Keep the buyer's choice while it still applies. A single option needs none.
    const pick = options.some((o) => o.coord === before) ? before : options.length === 1 ? options[0].coord : '';
    list.replaceChildren(
      ...options.map((o) => {
        const label = document.createElement('label');
        label.className =
          'flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 cursor-pointer has-[:checked]:border-pink';
        const radio = document.createElement('input');
        Object.assign(radio, { type: 'radio', name: 'delivery', value: o.coord, required: true });
        radio.className = 'accent-pink';
        radio.checked = o.coord === pick;
        const name = document.createElement('span');
        name.className = 'flex-1';
        name.textContent = o.title;
        const cost = document.createElement('span');
        cost.className = 'font-semibold';
        cost.textContent = deliveryMoney(o, offer!.price!.currency);
        label.append(radio, name, cost);
        return label;
      }),
    );
    show($('delivery-wrap'), options.length > 0);
    renderSum();
  }

  function renderSum() {
    const item = offer!.price!;
    const option = chosen();
    $('sum-item').textContent = money(item);
    show($('sum-delivery-row'), !!option);
    if (option) $('sum-delivery').textContent = deliveryMoney(option, item.currency);
    // One total only when it is all in one currency; the sats amount follows.
    const known = offer!.digital || (option && option.price.currency === item.currency);
    show($('sum-total-row'), !!known);
    if (known)
      $('sum-total').textContent = money({
        amount: item.amount + (option ? option.price.amount + option.extraCost : 0),
        currency: item.currency,
      });
  }
  country.addEventListener('change', renderDelivery);
  form.addEventListener('change', renderSum);

  // ---------- placing the order ----------
  const submit = $<HTMLButtonElement>('order-submit');
  const says = (text: string, bad = false) => {
    const el = $('order-status');
    el.textContent = text;
    el.classList.toggle('text-red-600', bad);
    el.classList.toggle('text-gray-500', !bad);
    if (bad) el.scrollIntoView({ block: 'nearest' });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      await placeOrder();
      says('');
    } catch (err) {
      if (!(err instanceof Stop)) console.error('[checkout]', err);
      says(err instanceof Stop ? err.message : 'Something went wrong. Nothing has been ordered. Please try again.', true);
    } finally {
      submit.disabled = false;
    }
  });

  async function placeOrder() {
    const option = chosen();
    const seen = JSON.stringify([offer!.price, option, offer!.payTo]);
    if (!isFresh()) {
      says('Checking the price again…');
      const now = await checkOffer();
      if (now.state !== 'ready') return open();
      const same = now.delivery.options.find((o) => o.coord === option?.coord) || null;
      if (JSON.stringify([now.price, same, now.payTo]) !== seen) {
        renderForm(now);
        throw new Stop('The shop has just changed its price or delivery. Please check the new total before you continue.');
      }
    }
    const { price, digital, payTo, title } = offer!;
    if (!digital && !option) throw new Stop('Please choose a delivery option.');

    says("Working out today's price in sats…");
    const total = orderTotal(price!, option, await rates());
    if (!total) throw new Stop("We couldn't get today's bitcoin price. Nothing has been ordered. Please try again in a minute.");

    const id = orderNumber(crypto.getRandomValues(new Uint8Array(8)));
    says(`Asking ${page.shop} for an invoice…`);
    const { invoice, watch, tagged } = await getInvoice(payTo, total.totalSats, id);

    const order: Order = {
      id,
      title,
      coord: page.coord,
      item: price!,
      option,
      total,
      invoice,
      name: field('name'),
      email: field('email'),
      address: digital
        ? []
        : [
            field('address1'),
            field('address2'),
            [field('city'), field('region')].filter(Boolean).join(', '),
            field('postcode'),
            countryNames.of(country.value) || country.value,
          ].filter(Boolean),
      note: field('note'),
    };
    says(`Sending your order to ${page.shop}…`);
    if (!(await sendOrder(order)))
      throw new Stop(
        `${page.shop} didn't get your order: none of the relays it reads accepted it. Please don't pay anything. Try again, or buy on the shop's own site.`,
      );
    unpaid = { order, watch };
    renderPayment(order, watch, tagged);
  }

  async function rates(): Promise<Rates> {
    // astro dev doesn't run Netlify functions.
    const answer = import.meta.env.DEV
      ? await getJson('https://mempool.space/api/v1/prices').then((r) => ({ time: r.time, rates: r }))
      : await getJson('/.netlify/functions/btc-rates').catch(() => null);
    const old = !answer || Math.abs(Date.now() / 1000 - answer.time) > RATES_MAX_AGE;
    return old ? {} : answer.rates;
  }

  // An invoice from the shop's Lightning address (LNURL-pay), for exactly
  // `sats`. `watch` is where to ask whether it was paid, if the shop's wallet
  // offers that (LUD-21). `tagged`: the payment carries the order number.
  async function getInvoice(payTo: string, sats: number, id: string) {
    const msats = sats * 1000;
    if (page.practice) return { invoice: `lnbc${msats * 10}p1practice0invoice0that0cannot0be0paid`, watch: '', tagged: true };
    const [name, domain] = payTo.split('@');
    let reply: any;
    let tagged = false;
    try {
      const meta = await getJson(`https://${domain}/.well-known/lnurlp/${encodeURIComponent(name)}`);
      const callback = new URL(meta.callback);
      if (callback.protocol !== 'https:') throw new Error('callback is not https');
      if (msats < Number(meta.minSendable) || msats > Number(meta.maxSendable))
        throw new Stop(`${page.shop} can't take a payment of ${sats.toLocaleString('en-GB')} sats here. Nothing has been ordered.`);
      const comment = `Order ${id}`;
      tagged = Number(meta.commentAllowed) >= comment.length;
      callback.searchParams.set('amount', String(msats));
      if (tagged) callback.searchParams.set('comment', comment);
      reply = await getJson(callback.href);
    } catch (err) {
      if (err instanceof Stop) throw err;
      console.error('[checkout]', err);
      throw new Stop(`${page.shop}'s payment service didn't answer. Nothing has been ordered. Please try again later, or buy on the shop's own site.`);
    }
    if (!reply?.pr) throw new Stop(`${page.shop}'s payment service didn't give us an invoice. Nothing has been ordered.`);
    if (invoiceMsats(reply.pr) !== msats)
      throw new Stop(`${page.shop}'s payment service sent an invoice for a different amount, so we've stopped. Nothing has been ordered or paid.`);
    return {
      invoice: String(reply.pr),
      watch: /^https:\/\//.test(reply.verify || '') ? String(reply.verify) : '',
      tagged,
    };
  }

  // Encrypt the order so only the shop can read it, and send it (NIP-17/59).
  // The sender is a key made here and thrown away, so nothing ties the order to
  // the buyer except what they typed.
  async function sendOrder(order: Order): Promise<boolean> {
    if (page.practice) return new Promise((resolve) => setTimeout(resolve, 700, true));
    const [{ generateSecretKey, getPublicKey, finalizeEvent, getEventHash }, nip44] = await Promise.all([
      import('nostr-tools/pure'),
      import('nostr-tools/nip44'),
    ]);
    const buyer = generateSecretKey();
    const now = Math.floor(Date.now() / 1000);
    // Dates up to two days back, so they don't show when the order was made.
    const past = () => now - Math.floor(Math.random() * 172800);
    const sealTo = (key: Uint8Array, value: object) =>
      nip44.encrypt(JSON.stringify(value), nip44.getConversationKey(key, shopKey));
    const wrap = (kind: number, tags: string[][], content: string) => {
      const inner = { kind, pubkey: getPublicKey(buyer), created_at: now, tags, content };
      const seal = finalizeEvent(
        { kind: 13, created_at: past(), tags: [], content: sealTo(buyer, { ...inner, id: getEventHash(inner) }) },
        buyer,
      );
      const once = generateSecretKey();
      return finalizeEvent({ kind: 1059, created_at: past(), tags: [['p', shopKey]], content: sealTo(once, seal) }, once);
    };
    return sendToRelays(inbox, [
      wrap(14, [['p', shopKey], ['subject', `Order ${order.id}`]], orderMessage(order)),
      wrap(16, orderTags(order, shopKey), order.note),
    ]);
  }

  // ---------- paying ----------
  let watching: number | undefined;

  async function renderPayment(order: Order, watch: string, tagged: boolean) {
    const sats = `${order.total.totalSats.toLocaleString('en-GB')} sats`;
    $('pay-amount').textContent = sats;
    $('pay-parts').textContent = order.option
      ? `${money(order.item)} + ${deliveryMoney(order.option, order.item.currency)} delivery`
      : money(order.item);
    dialog.querySelectorAll('[data-order-number]').forEach((el) => (el.textContent = order.id));
    dialog.querySelectorAll('[data-order-email]').forEach((el) => (el.textContent = order.email));
    $<HTMLInputElement>('pay-invoice').value = order.invoice;
    $<HTMLAnchorElement>('pay-open').href = `lightning:${order.invoice}`;
    show($('pay-waiting'), !!watch);
    show($('pay-unseen'), !watch);
    show($('pay-tagged'), tagged);
    show($('pay-webln'), !!(window as any).webln);
    step('pay');
    const { default: qrcode } = await import('qrcode-generator');
    const qr = qrcode(0, 'M');
    qr.addData(order.invoice.toUpperCase());
    qr.make();
    $('pay-qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    watchPayment();
  }

  function watchPayment(wait = 3000) {
    clearTimeout(watching);
    if (!unpaid?.watch) return;
    const { watch } = unpaid;
    const ask = async () => {
      const reply = await getJson(watch).catch(() => null);
      if (unpaid?.watch !== watch) return;
      if (reply?.settled === true) return paid();
      if (dialog.open) watching = window.setTimeout(ask, 3000);
    };
    watching = window.setTimeout(ask, wait);
  }
  // Browsers slow a page down while the buyer is in their wallet. Ask again as
  // soon as they are back.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && dialog.open) watchPayment(0);
  });

  function paid() {
    clearTimeout(watching);
    unpaid = null;
    checkedAt = 0; // the stock has changed
    step('paid');
  }

  dialog.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) =>
    b.addEventListener('click', async () => {
      const text = b.dataset.copy === 'invoice' ? unpaid?.order.invoice : unpaid?.order.id;
      if (!text) return;
      const word = b.textContent;
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = 'Copied';
      } catch {
        b.textContent = "Couldn't copy";
      }
      setTimeout(() => (b.textContent = word), 1500);
    }),
  );

  $('pay-webln').addEventListener('click', async (e) => {
    const button = e.currentTarget as HTMLButtonElement;
    const webln = (window as any).webln;
    if (!unpaid) return;
    button.disabled = true;
    try {
      await webln.enable();
      const reply = await webln.sendPayment(unpaid.order.invoice);
      if (reply?.preimage) paid();
    } catch (err) {
      console.error('[checkout] wallet extension:', err);
    }
    button.disabled = false;
  });

  $('pay-again').addEventListener('click', () => {
    clearTimeout(watching);
    unpaid = null;
    open();
  });

  if (page.practice) {
    show($('practice-note'), true);
    show($('practice-paid'), true);
    $('practice-paid').addEventListener('click', paid);
  }

  // Bring the page's price and stock up to date, once it has loaded.
  const refresh = () => checkOffer().catch((err) => console.error('[checkout]', err));
  if ('requestIdleCallback' in window) requestIdleCallback(refresh, { timeout: 3000 });
  else setTimeout(refresh, 500);
}
