/* Count & Find (book page "Count & Find"). Count each kind of thing Lightning Piggy dropped.
   Picture 1 uses the book's numbers (COUNTS in generator/book.py); "New picture" makes fresh ones. */
(function () {
  const KINDS = ["bolt", "coin", "key", "piggy", "star"];
  const BOOK = {bolt: 7, coin: 9, key: 5, piggy: 6, star: 8};
  const W = 340, H = 460, HIT = 24, GAP = 48; // object hit circle radius and smallest distance between centres
  const BOLT = [[0.62, 1.0], [0.12, 0.42], [0.46, 0.42], [0.32, 0.0], [0.9, 0.6], [0.55, 0.6], [0.78, 1.0]];
  const f = n => Math.round(n * 10) / 10;

  // the numbers to find: the book's for picture 1, otherwise 3..10 of each (at most 36 things)
  function countsFor(seed) {
    if (seed === 1) return Object.assign({}, BOOK);
    const r = LPQ.rng(seed * 7717 + 3);
    for (;;) {
      const c = {};
      KINDS.forEach(k => { c[k] = 3 + Math.floor(r() * 8); });
      if (KINDS.reduce((a, k) => a + c[k], 0) <= 36) return c;
    }
  }

  // scatter the things in the picture without overlaps (random tries, jittered grid as a fallback)
  function makeScene(seed) {
    const counts = countsFor(seed);
    let kinds = [];
    KINDS.forEach(k => { for (let i = 0; i < counts[k]; i++) kinds.push(k); });
    for (let attempt = 0; attempt < 60; attempt++) {
      const r = LPQ.rng(seed * 104729 + attempt * 7919 + 11);
      kinds = LPQ.shuffle(kinds, r);
      const pts = [];
      for (const k of kinds) {
        let ok = false;
        for (let tries = 0; tries < 3000 && !ok; tries++) {
          const x = HIT + 2 + r() * (W - 2 * HIT - 4), y = HIT + 2 + r() * (H - 2 * HIT - 4);
          if (pts.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 >= GAP * GAP)) { pts.push({k, x: f(x), y: f(y), a: Math.round(r() * 40 - 20)}); ok = true; }
        }
        if (!ok) break;
      }
      if (pts.length === kinds.length && pts.every((p, i) => pts.every((q, j) => i === j || (p.x - q.x) ** 2 + (p.y - q.y) ** 2 >= GAP * GAP))) return {counts, items: pts};
    }
    const r = LPQ.rng(seed + 99), cols = 6, rows = 8, cw = W / cols, ch = H / rows;
    const cells = LPQ.shuffle(Array.from({length: cols * rows}, (_, i) => i), r);
    return {counts, items: kinds.map((k, i) => ({k, x: f((cells[i] % cols + 0.5) * cw), y: f((Math.floor(cells[i] / cols) + 0.5) * ch), a: 0}))};
  }

  // simple icons like the book's, centred on 0,0
  function icon(k, a) {
    const rot = a ? ` transform="rotate(${a})"` : "";
    if (k === "bolt") {
      const h = 38, w = h * 0.7;
      return `<path${rot} d="M${BOLT.map(([bx, by]) => `${f(bx * w - w / 2)} ${f(-(by * h - h / 2))}`).join("L")}Z" fill="#FFD700" stroke="#1e1630" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    if (k === "coin") return `<g><circle r="17" fill="#FFD700" stroke="#1e1630" stroke-width="1.6"/><circle r="13.3" fill="none" stroke="#1e1630" stroke-width="1.6"/><text y="3.3" text-anchor="middle" font-size="9.4" font-weight="700" fill="#1e1630">sats</text></g>`;
    if (k === "star") {
      const pts = Array.from({length: 10}, (_, i) => { const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 8.1 : 18; return `${f(rr * Math.cos(ang))},${f(rr * Math.sin(ang))}`; }).join(" ");
      return `<polygon${rot} points="${pts}" fill="#FF8AD0" stroke="#1e1630" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    if (k === "key") {
      const s = 36; // book: key_icon(c, x, y, 36); handle drawn first, shaft and teeth on top
      return `<g transform="rotate(${35 + (a || 0)})" fill="#C0C7D6" stroke="#1e1630" stroke-width="1.5">
        <circle cx="${f(-s * 0.45)}" r="${f(s * 0.32)}"/><circle cx="${f(-s * 0.45)}" r="${f(s * 0.12)}" fill="#fff"/>
        <rect x="${f(-s * 0.15)}" y="${f(-s * 0.08)}" width="${f(s * 0.75)}" height="${f(s * 0.16)}"/>
        <rect x="${f(s * 0.38)}" y="${f(s * 0.08)}" width="${f(s * 0.1)}" height="${f(s * 0.22)}"/>
        <rect x="${f(s * 0.52)}" y="${f(s * 0.08)}" width="${f(s * 0.08)}" height="${f(s * 0.16)}"/></g>`;
    }
    return `<image href="img/hero/piggy.webp" x="-20" y="-20" width="40" height="40"${rot}/>`;
  }
  const smallIcon = k => `<svg viewBox="-24 -24 48 48" class="cf-ico" aria-hidden="true">${icon(k, 0)}</svg>`;
  const parse = v => { const t = String(v == null ? "" : v).replace(/[\s.,]/g, ""); return /^\d{1,3}$/.test(t) ? +t : null; };

  const cache = {};
  const scene = seed => cache[seed] || (cache[seed] = makeScene(seed));
  const fresh = seed => ({seed, typed: {bolt: "", coin: "", key: "", piggy: "", star: ""}, marks: [], res: null, solved: false, msg: null, focus: null});

  LPQ.register({
    id: "count", group: "puzzles", hero: "torogoz", bolt: true,
    css: `.cf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,300px);gap:20px;align-items:start}
.cf-scene{width:100%;max-width:460px;height:auto;display:block;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.cf-bg{fill:var(--soft);stroke:var(--line);stroke-width:3}
.cf-obj{cursor:pointer;outline:none}
.cf-obj .cf-hit{fill:transparent}
.cf-obj:focus-visible .cf-hit{stroke:var(--purple);stroke-width:3;fill:rgba(255,255,255,.25)}
.cf-tick{pointer-events:none}
.cf-rows{display:grid;gap:10px;margin:0 0 14px}
.cf-row{display:grid;grid-template-columns:40px minmax(0,1fr) 44px 56px 44px;gap:6px;align-items:center;font-weight:700}
.cf-row label{overflow-wrap:anywhere}
.cf-ico{width:40px;height:40px;display:block}
.cf-row .btn{padding:0;min-width:44px;font-size:22px;line-height:1}
.cf-row .ans{width:100%;min-height:44px;text-align:center;padding:6px 2px}
.cf-tools{margin:8px 0 0}
@media(max-width:760px){.cf{grid-template-columns:minmax(0,1fr)}}`,
    text: {
      en: {
        title: "Count & Find", sub: "How many can you spot?", side: "Torogoz the bird has sharp eyes. Help her count everything Lightning Piggy dropped!",
        lead: "Lightning Piggy dropped his things everywhere! Count each kind and write the number in the box.",
        tip: "Tip: tap each thing when you count it. It gets a tick, so you won't count it twice!",
        names: ["Bolts", "Coins", "Keys", "Piggies", "Stars"], one: ["bolt", "coin", "key", "piggy", "star"],
        plural: ["bolts", "coins", "keys", "piggies", "stars"],
        more: "One more", less: "One less", clear: "Remove ticks", newP: "New picture", scene: "Picture with things to count. Tap a thing to tick it.",
        ticked: "ticked", empty: "Write a number in every box first.",
        allRight: "You counted everything right!", allWhy: list => `There are ${list}. Sharp eyes, just like Torogoz!`,
        some: (n, t) => `${n} of ${t} are right. Keep going!`, someWhy: "Count the red ones again. Go slowly, and tap each thing as you count it.",
        bookPic: "This is the picture from the book.", newPic: "A brand new picture to count!"
      },
      da: {
        title: "Tæl og find", sub: "Hvor mange kan du finde?", side: "Fuglen Torogoz har skarpe øjne. Hjælp hende med at tælle alt det, Lightning Piggy har tabt!",
        lead: "Lightning Piggy har tabt sine ting overalt! Tæl hver slags, og skriv tallet i feltet.",
        tip: "Tip: Tryk på hver ting, når du tæller den. Så får den et flueben, og du tæller den ikke to gange!",
        names: ["Lyn", "Mønter", "Nøgler", "Grise", "Stjerner"], one: ["lyn", "mønt", "nøgle", "gris", "stjerne"],
        plural: ["lyn", "mønter", "nøgler", "grise", "stjerner"],
        more: "En mere", less: "En mindre", clear: "Fjern flueben", newP: "Nyt billede", scene: "Billede med ting, der skal tælles. Tryk på en ting for at sætte flueben.",
        ticked: "flueben", empty: "Skriv først et tal i hvert felt.",
        allRight: "Du talte det hele rigtigt!", allWhy: list => `Der er ${list}. Skarpe øjne, ligesom Torogoz!`,
        some: (n, t) => `${n} af ${t} er rigtige. Bliv ved!`, someWhy: "Tæl de røde igen. Tag det roligt, og tryk på hver ting, mens du tæller.",
        bookPic: "Det her er billedet fra bogen.", newPic: "Et helt nyt billede at tælle!"
      },
      de: {
        title: "Zählen & Finden", sub: "Wie viele entdeckst du?", side: "Die Vogeldame Torogoz hat scharfe Augen. Hilf ihr, alles zu zählen, was Lightning Piggy verloren hat!",
        lead: "Lightning Piggy hat seine Sachen überall verloren! Zähl jede Sorte und schreib die Zahl ins Kästchen.",
        tip: "Tipp: Drück beim Zählen auf jedes Ding. Dann bekommt es einen Haken, und du zählst es nicht doppelt!",
        names: ["Blitze", "Münzen", "Schlüssel", "Schweinchen", "Sterne"], one: ["Blitz", "Münze", "Schlüssel", "Schweinchen", "Stern"],
        plural: ["Blitze", "Münzen", "Schlüssel", "Schweinchen", "Sterne"],
        more: "Eins mehr", less: "Eins weniger", clear: "Haken entfernen", newP: "Neues Bild", scene: "Bild mit Dingen zum Zählen. Tippe ein Ding an, um es abzuhaken.",
        ticked: "abgehakt", empty: "Schreib zuerst in jedes Kästchen eine Zahl.",
        allRight: "Du hast alles richtig gezählt!", allWhy: list => `Es sind ${list}. Scharfe Augen, genau wie Torogoz!`,
        some: (n, t) => `${n} von ${t} sind richtig. Mach weiter!`, someWhy: "Zähl bei den roten Kästchen noch einmal nach. Lass dir Zeit und tippe beim Zählen jedes Ding an.",
        bookPic: "Das ist das Bild aus dem Buch.", newPic: "Ein ganz neues Bild zum Zählen!"
      },
      es: {
        title: "Busca y cuenta", sub: "¿Cuántas cosas puedes encontrar?", side: "La pajarita Torogoz tiene muy buena vista. ¡Ayúdala a contar todo lo que se le ha caído a Lightning Piggy!",
        lead: "¡A Lightning Piggy se le han caído sus cosas por todas partes! Cuenta cada tipo y escribe el número en la casilla.",
        tip: "Consejo: toca cada cosa cuando la cuentes. Le saldrá una marca, ¡y así no la contarás dos veces!",
        names: ["Rayos", "Monedas", "Llaves", "Cerditos", "Estrellas"], one: ["rayo", "moneda", "llave", "cerdito", "estrella"],
        plural: ["rayos", "monedas", "llaves", "cerditos", "estrellas"],
        more: "Uno más", less: "Uno menos", clear: "Quitar marcas", newP: "Dibujo nuevo", scene: "Dibujo con cosas para contar. Toca una cosa para marcarla.",
        ticked: "marcado", empty: "Primero escribe un número en cada casilla.",
        allRight: "¡Lo has contado todo bien!", allWhy: list => `Hay ${list}. ¡Tienes vista de pájaro, como Torogoz!`,
        some: (n, t) => `${n} de ${t} están bien. ¡Sigue intentándolo!`, someWhy: "Vuelve a contar las casillas rojas. Ve despacio y toca cada cosa mientras la cuentas.",
        bookPic: "Este es el dibujo del libro.", newPic: "¡Un dibujo totalmente nuevo para contar!"
      }
    },
    init: () => fresh(1),
    render(ctx) {
      const {L, G, s, esc} = ctx, sc = scene(s.seed);
      const objs = sc.items.map((p, i) => {
        const on = s.marks.includes(i), name = L.one[KINDS.indexOf(p.k)];
        return `<g class="cf-obj" id="cf-o${i}" data-act="obj" data-i="${i}" data-focus="#cf-o${i}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(name + (on ? ", " + L.ticked : ""))}" transform="translate(${p.x} ${p.y})">
          <circle class="cf-hit" r="${HIT}"/>${icon(p.k, p.a)}${on ? `<g class="cf-tick"><circle cx="11" cy="-11" r="10" fill="#1f9d55" stroke="#fff" stroke-width="2"/><path d="M6 -11l3.5 3.5 6-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>` : ""}</g>`;
      }).join("");
      const svg = `<svg class="cf-scene" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(L.scene)}"><rect class="cf-bg" x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="16"/>${objs}</svg>`;
      const rows = KINDS.map((k, j) => {
        const r = s.res ? s.res[k] : null, cls = r === true ? " ok" : r === false ? " no" : "";
        return `<div class="cf-row">${smallIcon(k)}<label for="cf-${k}">${esc(L.names[j])}</label>
          <button class="btn small" id="cf-m-${k}" data-act="minus" data-k="${k}" data-focus="#cf-m-${k}" aria-label="${esc(L.less + ": " + L.names[j])}">−</button>
          <input class="ans${cls}" id="cf-${k}" data-k="${k}" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(s.typed[k])}">
          <button class="btn small" id="cf-p-${k}" data-act="plus" data-k="${k}" data-focus="#cf-p-${k}" aria-label="${esc(L.more + ": " + L.names[j])}">+</button></div>`;
      }).join("");
      let fb = "";
      if (s.msg === "empty") fb = ctx.fb(false, L.empty, "");
      else if (s.res) {
        const n = KINDS.filter(k => s.res[k]).length;
        fb = n === KINDS.length ? ctx.fb(true, L.allRight, L.allWhy(KINDS.map((k, j) => `${ctx.num(sc.counts[k])} ${L.plural[j]}`).join(", ")))
          : ctx.fb(false, L.some(n, KINDS.length), L.someWhy);
      }
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>
        <div class="cf"><div>${svg}<div class="row cf-tools"><button class="btn small" data-act="clear"${s.marks.length ? "" : " disabled"}>${esc(L.clear)}</button>
        <button class="btn small" data-act="new">${esc(L.newP)}</button></div></div>
        <div><p class="muted">${esc(s.seed === 1 ? L.bookPic : L.newPic)}</p><div class="tip">${esc(L.tip)}</div>
        <div class="cf-rows" style="margin-top:14px">${rows}</div>
        <button class="btn go" id="cf-check" data-act="check" data-focus="#cf-check">${esc(G.check)}</button>${fb}
        ${s.solved ? `<p><button class="btn" data-act="new">${esc(L.newP)}</button></p>` : ""}</div></div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, k = el.dataset.k;
      if (act === "obj") {
        const i = +el.dataset.i, at = s.marks.indexOf(i);
        if (at >= 0) s.marks.splice(at, 1); else s.marks.push(i);
      } else if (act === "plus" || act === "minus") {
        const v = parse(s.typed[k]) || 0;
        s.typed[k] = String(Math.max(0, Math.min(99, v + (act === "plus" ? 1 : -1))));
        if (s.res) s.res[k] = null;
        s.msg = null;
      } else if (act === "clear") s.marks = [];
      else if (act === "new") Object.assign(s, fresh(s.seed + 1));
      else if (act === "check") {
        if (KINDS.some(k2 => parse(s.typed[k2]) === null)) { s.msg = "empty"; return; }
        const sc = scene(s.seed);
        s.msg = null;
        s.res = Object.fromEntries(KINDS.map(k2 => [k2, parse(s.typed[k2]) === sc.counts[k2]]));
        if (KINDS.every(k2 => s.res[k2])) { s.solved = true; ctx.award(); }
      } else return false;
    },
    input(el, ctx) {
      const s = ctx.s, k = el.dataset && el.dataset.k;
      if (!k || !KINDS.includes(k)) return;
      el.value = el.value.replace(/[^\d]/g, "").slice(0, 3);
      s.typed[k] = el.value;
      if (s.res) s.res[k] = null;
      el.classList.remove("ok", "no");
    },
    key(e, ctx) {
      const t = e.target;
      if ((e.key === "Enter" || e.key === " ") && t && t.dataset && t.dataset.act === "obj") {
        e.preventDefault();
        this.click("obj", t, ctx);
        ctx.s.focus = "#cf-o" + t.dataset.i;
        return true;
      }
      if (e.key === "Enter" && t && t.dataset && KINDS.includes(t.dataset.k) && t.tagName === "INPUT") {
        e.preventDefault();
        this.click("check", t, ctx);
        ctx.s.focus = "#cf-" + t.dataset.k; // keep the cursor in the box the child was typing in
        return true;
      }
    },
    mount(root, ctx) {
      const s = ctx.s;
      if (s.focus != null) {
        const g = root.querySelector(String(s.focus));
        s.focus = null;
        if (g && g.focus) g.focus({preventScroll: true});
      }
    },
    KINDS, BOOK, W, H, HIT, GAP, countsFor, makeScene, scene, parse
  });
})();
