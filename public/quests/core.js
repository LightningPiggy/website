/* Lightning Piggy Quests: core.
   Holds the quest registry, language, saved progress, shared helpers and the page loop.
   Quests live in quests/<id>.js and call LPQ.register({...}).
   Nothing here touches the DOM until LPQ.boot() runs, so quests can be tested in Node. */
(function (root) {
  "use strict";
  const LPQ = root.LPQ = {quests: [], byId: Object.create(null)};

  /* ---------- shared text */
  LPQ.TEXT = {
    en: {
      title: "Lightning Piggy Quests", tagline: "Colour, puzzle and learn with the Lightning heroes. Every quest you finish earns a lightning bolt!",
      nym: "My nym", nymPh: "PinkPanther21", all: "All quests", next: "Next quest", prev: "Previous quest",
      foot: "Nothing you do here leaves this browser: no accounts, no tracking. Your nym, bolts and drawings are saved only on this device.", privacy: "Privacy policy", clearAll: "Clear everything on this device",
      clearAsk: "This deletes your nym, bolts, answers and drawings from this device, for good. Clear everything?",
      clearYes: "Yes, clear it all", clearNo: "No, keep it",
      groups: {story: "The story", puzzles: "Puzzles", maths: "Sats maths", bitcoin: "Bitcoin & privacy", create: "Create & save"},
      bolts: (n, t) => `${n} of ${t} bolts`, right: "Yes, that's right!", tryAgain: "Not quite. Try again!", again: "Play again", check: "Check", reset: "Start over",
      certT: "Smart Saver Certificate", certBy: "Awarded to the Lightning Hero known as", certNo: "a mysterious hero with no nym",
      certTxt: "for finishing every Lightning Piggy Quest. You know that every sat counts, and that your keys are yours alone!",
      certLeft: n => `Collect ${n} more ${n === 1 ? "bolt" : "bolts"} to earn your Smart Saver Certificate.`, resetAll: "Reset all bolts",
      clear: "Clear", undo: "Undo", eraser: "Eraser", size: "Brush", colour: "Colour", saved: "Saved on this device"
    },
    da: {
      title: "Lightning Piggy-opgaver", tagline: "Farvelæg, løs og lær med Lightning-heltene. Hver opgave, du klarer, giver et lyn!",
      nym: "Mit nym", nymPh: "LyserødPanter21", all: "Alle opgaver", next: "Næste opgave", prev: "Forrige opgave",
      foot: "Intet af det, du laver her, forlader din browser: ingen konti, ingen sporing. Dit nym, dine lyn og tegninger gemmes kun på denne enhed.", privacy: "Privatlivspolitik", clearAll: "Slet alt på denne enhed",
      clearAsk: "Dette sletter dit nym, dine lyn, svar og tegninger fra denne enhed for altid. Vil du slette alt?",
      clearYes: "Ja, slet alt", clearNo: "Nej, behold det",
      groups: {story: "Historien", puzzles: "Gåder", maths: "Sats-matematik", bitcoin: "Bitcoin og privatliv", create: "Skab og spar"},
      bolts: (n, t) => `${n} af ${t} lyn`, right: "Ja, det er rigtigt!", tryAgain: "Ikke helt. Prøv igen!", again: "Spil igen", check: "Tjek", reset: "Start forfra",
      certT: "Klog Sparer-diplom", certBy: "Gives til Lightning-helten kendt som", certNo: "en mystisk helt uden nym",
      certTxt: "for at have klaret alle Lightning Piggy-opgaverne. Du ved, at hver sat tæller, og at dine nøgler kun er dine!",
      certLeft: n => `Saml ${n} lyn mere for at få dit Klog Sparer-diplom.`, resetAll: "Nulstil alle lyn",
      clear: "Ryd", undo: "Fortryd", eraser: "Viskelæder", size: "Pensel", colour: "Farve", saved: "Gemt på denne enhed"
    }
  };
  LPQ.TEXT.de = {
      title: "Lightning Piggy-Abenteuer", tagline: "Ausmalen, rätseln und lernen mit den Lightning-Helden. Für jedes Abenteuer, das du schaffst, bekommst du einen Blitz!",
      nym: "Mein Nym", nymPh: "PinkerPanther21", all: "Alle Abenteuer", next: "Nächstes Abenteuer", prev: "Voriges Abenteuer",
      foot: "Nichts, was du hier machst, verlässt deinen Browser: keine Konten, kein Tracking. Dein Nym, deine Blitze und Bilder werden nur auf diesem Gerät gespeichert.", privacy: "Datenschutzerklärung", clearAll: "Alles auf diesem Gerät löschen",
      clearAsk: "Damit werden dein Nym, deine Blitze, Antworten und Bilder für immer von diesem Gerät gelöscht. Alles löschen?",
      clearYes: "Ja, alles löschen", clearNo: "Nein, behalten",
      groups: {story: "Die Geschichte", puzzles: "Rätsel", maths: "Sats-Mathe", bitcoin: "Bitcoin und Privatsphäre", create: "Gestalten und sparen"},
      bolts: (n, t) => `${n} von ${t} Blitzen`, right: "Ja, richtig!", tryAgain: "Nicht ganz. Versuch es noch mal!", again: "Noch mal spielen", check: "Prüfen", reset: "Von vorn",
      certT: "Kluger-Sparer-Urkunde", certBy: "Verliehen an den Lightning-Helden mit dem Nym", certNo: "ein geheimnisvoller Held ohne Nym",
      certTxt: "für alle geschafften Lightning Piggy-Abenteuer. Du weißt, dass jeder Sat zählt und dass deine Schlüssel nur dir gehören!",
      certLeft: n => `Sammle noch ${n} ${n === 1 ? "Blitz" : "Blitze"} für deine Kluger-Sparer-Urkunde.`, resetAll: "Alle Blitze zurücksetzen",
      clear: "Löschen", undo: "Rückgängig", eraser: "Radiergummi", size: "Pinsel", colour: "Farbe", saved: "Auf diesem Gerät gespeichert"
  };
  LPQ.TEXT.es = {
      title: "Misiones de Lightning Piggy", tagline: "Colorea, resuelve y aprende con los héroes Lightning. ¡Cada misión que completas te da un rayo!",
      nym: "Mi nym", nymPh: "PanteraRosa21", all: "Todas las misiones", next: "Siguiente misión", prev: "Misión anterior",
      foot: "Nada de lo que haces aquí sale de tu navegador: sin cuentas y sin rastreo. Tu nym, tus rayos y tus dibujos se guardan solo en este dispositivo.", privacy: "Política de privacidad", clearAll: "Borrar todo de este dispositivo",
      clearAsk: "Esto borra para siempre tu nym, tus rayos, tus respuestas y tus dibujos de este dispositivo. ¿Borrar todo?",
      clearYes: "Sí, borrarlo todo", clearNo: "No, conservarlo",
      groups: {story: "La historia", puzzles: "Pasatiempos", maths: "Matemáticas con sats", bitcoin: "Bitcoin y privacidad", create: "Crea y ahorra"},
      bolts: (n, t) => `${n} de ${t} rayos`, right: "¡Sí, correcto!", tryAgain: "Casi. ¡Inténtalo otra vez!", again: "Jugar otra vez", check: "Comprobar", reset: "Empezar de nuevo",
      certT: "Diploma de Ahorrador Listo", certBy: "Otorgado al héroe Lightning conocido como", certNo: "un héroe misterioso sin nym",
      certTxt: "por completar todas las misiones de Lightning Piggy. ¡Sabes que cada sat cuenta y que tus claves son solo tuyas!",
      certLeft: n => `Consigue ${n} ${n === 1 ? "rayo" : "rayos"} más para ganar tu Diploma de Ahorrador Listo.`, resetAll: "Borrar todos los rayos",
      clear: "Borrar", undo: "Deshacer", eraser: "Goma", size: "Pincel", colour: "Color", saved: "Guardado en este dispositivo"
  };
  /* the languages, in the order of the buttons; every quest needs text in each (the tests check) */
  LPQ.LANGS = ["en", "da", "de", "es"];
  LPQ.LANG_NAMES = {en: "English", da: "Dansk", de: "Deutsch", es: "Español"};
  LPQ.GROUPS = ["story", "puzzles", "maths", "bitcoin", "create"];
  LPQ.HERO_NAMES = {
    en: {piggy: "Lightning Piggy", hodlnaut: "Hodlnaut", schifty: "Schifty", craig: "Craig", rabbit: "The White Rabbit", satoshi: "Satoshi", hal: "Hal",
      torogoz: "Torogoz", chicken: "Lightning Chicken", dino: "Lightning Dino", dog: "Lightning Dog", badger: "Lightning Honey Badger", lion: "Lightning Lion",
      llama: "Lightning Llama", penguin: "Lightning Penguin", squirrel: "Lightning Squirrel", kiki: "Kiki", rufus: "Rufus", toby: "Toby", ubel: "Ubel Owl",
      mcpiggy: "McPiggy", love: "Lightning Piggy Love"},
    da: {}
  };
  LPQ.HERO_NAMES.da = Object.assign({}, LPQ.HERO_NAMES.en, {rabbit: "Den Hvide Kanin"});
  LPQ.HERO_NAMES.de = Object.assign({}, LPQ.HERO_NAMES.en, {rabbit: "Das Weiße Kaninchen"});
  LPQ.HERO_NAMES.es = Object.assign({}, LPQ.HERO_NAMES.en, {rabbit: "El Conejo Blanco"});
  LPQ.PALETTE = ["#FF2D95", "#9B40FF", "#FFD700", "#FF9F1C", "#2EA8FF", "#4CAF50", "#F4A582", "#8B5A2B", "#FFFFFF", "#9E9E9E", "#1E1630", "#7FDBFF"];

  /* ---------- helpers (pure) */
  const esc = LPQ.esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"})[c]);
  LPQ.num = (n, lang) => {
    const [i, d] = String(n).split(".");
    const sep = lang === "en" ? "," : ".", dec = lang === "en" ? "." : ",";
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, sep) + (d ? dec + d : "");
  };
  LPQ.rng = seed => { let s = Math.abs(Math.floor(seed)) % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  LPQ.shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  LPQ.img = (path, alt, cls) => `<img src="${esc(path)}" alt="${esc(alt || "")}"${cls ? ` class="${esc(cls)}"` : ""} loading="lazy">`;
  LPQ.heroImg = (key, kind, cls) => LPQ.img(`img/${kind || "hero"}/${key}.${kind === "line" ? "png" : "webp"}`, "", cls);
  LPQ.fb = (ok, head, why) => `<div class="feedback ${ok ? "good" : "bad"}" role="status"><b>${esc(head)}</b>${why ? `<span>${esc(why)}</span>` : ""}</div>`;
  LPQ.dots = (n, results, current) => `<div class="dots">${Array.from({length: n}, (_, k) =>
    `<i class="${k < results.length ? (results[k] ? "g" : "b") : k === current ? "now" : ""}"></i>`).join("")}</div>`;
  LPQ.boltSvg = on => `<svg viewBox="0 0 26 34" aria-hidden="true" class="boltsvg"><path d="M16 1 3 19h8l-4 14 16-20h-8l5-12z" fill="${on ? "#ffd700" : "rgba(255,255,255,.35)"}" stroke="#1e1630" stroke-width="2" stroke-linejoin="round"/></svg>`;

  /* ---------- storage (one viewer's browser only) */
  const store = LPQ.store = {
    get(k, d) { try { const v = root.localStorage && root.localStorage.getItem("lpq-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { root.localStorage && root.localStorage.setItem("lpq-" + k, JSON.stringify(v)); } catch (e) { /* storage may be blocked */ } },
    // everything the quests keep (all of it starts "lpq-"), for a shared computer
    clear() {
      try {
        const ls = root.localStorage; if (!ls) return;
        const keys = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith("lpq-")) keys.push(k); }
        keys.forEach(k => ls.removeItem(k));
      } catch (e) { /* storage may be blocked */ }
    }
  };

  /* ---------- state */
  const S = LPQ.S = {lang: "en", nym: "", done: {}, view: "home", states: {}};

  LPQ.register = def => {
    if (!def || !def.id || LPQ.byId[def.id]) throw new Error("LPQ.register: missing or duplicate id " + (def && def.id));
    for (const k of ["group", "hero", "text", "render"]) if (!def[k]) throw new Error(`LPQ.register(${def.id}): missing ${k}`);
    if (!def.text.en) throw new Error(`LPQ.register(${def.id}): text needs en`);
    def.bolt = def.bolt !== false;
    LPQ.quests.push(def); LPQ.byId[def.id] = def;
  };
  LPQ.ordered = () => LPQ.GROUPS.flatMap(g => LPQ.quests.filter(q => q.group === g));
  LPQ.state = id => {
    const q = LPQ.byId[id];
    if (!S.states[id]) S.states[id] = q.init ? q.init(LPQ.ctx(id, true)) : {};
    return S.states[id];
  };
  LPQ.award = id => {
    const q = LPQ.byId[id];
    if (!q || !q.bolt || S.done[id]) return false;
    S.done[id] = true; store.set("done", S.done);
    if (LPQ.onAward) LPQ.onAward(id);
    return true;
  };
  LPQ.boltCount = () => { const qs = LPQ.quests.filter(q => q.bolt); return [qs.filter(q => S.done[q.id]).length, qs.length]; };

  /* ctx: everything a quest needs. noState is only used while building the first state. */
  LPQ.ctx = (id, noState) => {
    const q = LPQ.byId[id], lang = S.lang;
    const ctx = {
      id, lang, L: q.text[lang] || q.text.en, G: LPQ.TEXT[lang], names: LPQ.HERO_NAMES[lang],
      esc, fb: LPQ.fb, dots: LPQ.dots, num: n => LPQ.num(n, lang), rng: LPQ.rng, shuffle: LPQ.shuffle, img: LPQ.img, hero: LPQ.heroImg,
      award: () => LPQ.award(id), done: () => !!S.done[id], nym: () => S.nym,
      save: (k, v) => store.set(id + "-" + k, v), load: (k, d) => store.get(id + "-" + k, d),
      rerender: () => LPQ.render && LPQ.render(),
      reset: () => { S.states[id] = q.init ? q.init(LPQ.ctx(id, true)) : {}; ctx.s = S.states[id]; return ctx.s; },
      pad: (name, opts) => LPQ.padHtml(id, name, opts || {})
    };
    if (!noState) ctx.s = LPQ.state(id);
    return ctx;
  };

  /* ---------- drawing pad (shared by the create quests). Drawings are kept in this browser only. */
  LPQ.padHtml = (qid, name, o) => {
    const G = LPQ.TEXT[S.lang], key = `${qid}-${name}`;
    return `<div class="pad" data-pad="${esc(key)}" data-w="${o.w || 900}" data-h="${o.h || 700}" data-bg="${esc(o.bg || "")}">
      <canvas width="${o.w || 900}" height="${o.h || 700}" aria-label="${esc(o.label || "drawing area")}"></canvas>
      <div class="padbar"><div class="swatches">${LPQ.PALETTE.map((c, i) => `<button type="button" class="sw${i === 10 ? " on" : ""}" data-pad-colour="${c}" style="background:${c}" aria-label="${esc(G.colour)} ${c}"></button>`).join("")}</div>
      <label class="padsize">${esc(G.size)} <input type="range" min="2" max="40" value="8" data-pad-size></label>
      <button type="button" class="btn small" data-pad-act="eraser">${esc(G.eraser)}</button>
      <button type="button" class="btn small" data-pad-act="undo">${esc(G.undo)}</button>
      <button type="button" class="btn small" data-pad-act="clear">${esc(G.clear)}</button></div></div>`;
  };
  LPQ.mountPads = rootEl => {
    rootEl.querySelectorAll(".pad").forEach(pad => {
      const cv = pad.querySelector("canvas"), g = cv.getContext("2d"), key = "pad-" + pad.dataset.pad;
      let colour = "#1E1630", size = 8, erase = false, drawing = false, last = null, history = [];
      const bg = pad.dataset.bg;
      const paintBg = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); if (bg) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, cv.width, cv.height); im.src = bg; } };
      const saved = store.get(key, null);
      if (typeof saved === "string" && saved.startsWith("data:image/")) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0); im.src = saved; } else paintBg();
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
      const persist = () => { try { store.set(key, cv.toDataURL("image/png")); } catch (e) { /* too big or blocked */ } };
      cv.addEventListener("pointerdown", e => { drawing = true; cv.setPointerCapture(e.pointerId); history.push(g.getImageData(0, 0, cv.width, cv.height)); if (history.length > 20) history.shift(); last = pos(e); dot(last); });
      const dot = p => { g.fillStyle = erase ? "#fff" : colour; g.beginPath(); g.arc(p[0], p[1], size / 2, 0, Math.PI * 2); g.fill(); };
      cv.addEventListener("pointermove", e => { if (!drawing) return; const p = pos(e); g.strokeStyle = erase ? "#fff" : colour; g.lineWidth = size; g.lineCap = "round"; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; });
      const end = () => { if (drawing) { drawing = false; persist(); } };
      cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
      pad.addEventListener("click", e => {
        const c = e.target.closest("[data-pad-colour]"), a = e.target.closest("[data-pad-act]");
        if (c) { colour = c.dataset.padColour; erase = false; pad.querySelectorAll(".sw").forEach(s => s.classList.toggle("on", s === c)); }
        if (a && a.dataset.padAct === "eraser") erase = !erase;
        if (a && a.dataset.padAct === "undo" && history.length) { g.putImageData(history.pop(), 0, 0); persist(); }
        if (a && a.dataset.padAct === "clear") { history.push(g.getImageData(0, 0, cv.width, cv.height)); paintBg(); setTimeout(persist, 50); }
        if (a) a.classList.toggle("on", a.dataset.padAct === "eraser" && erase);
      });
      pad.querySelector("[data-pad-size]").addEventListener("input", e => { size = +e.target.value; });
    });
  };

  /* ---------- page (browser only) */
  LPQ.boot = () => {
    const doc = root.document, $ = s => doc.querySelector(s);
    const nav = (root.navigator.language || "en").toLowerCase().slice(0, 2);
    S.lang = store.get("lang", LPQ.LANGS.includes(nav) ? nav : "en");
    if (!LPQ.LANGS.includes(S.lang)) S.lang = "en";
    S.nym = store.get("nym", ""); S.done = store.get("done", {});
    if (typeof S.nym !== "string") S.nym = "";
    if (!S.done || typeof S.done !== "object" || Array.isArray(S.done)) S.done = {}; /* a list: saved by the first prototype */
    const fromHash = () => { const h = root.location.hash.slice(1); return LPQ.byId[h] ? h : "home"; };
    S.view = fromHash();
    const css = LPQ.quests.filter(q => q.css).map(q => q.css).join("\n");
    if (css) { const st = doc.createElement("style"); st.textContent = css; doc.head.appendChild(st); }

    function header() {
      const G = LPQ.TEXT[S.lang], [n, t] = LPQ.boltCount();
      doc.documentElement.lang = S.lang;
      $("#title").textContent = G.title; $("#tagline").textContent = G.tagline; $("#nymLabel").textContent = G.nym;
      $("#nym").placeholder = G.nymPh; $("#foot").textContent = G.foot; $("#privacy").textContent = G.privacy; $("#clearall").textContent = G.clearAll;
      $("#clearq").textContent = G.clearAsk; $("#clearyes").textContent = G.clearYes; $("#clearno").textContent = G.clearNo;
      LPQ.LANGS.forEach(l => $("#lang-" + l).setAttribute("aria-pressed", S.lang === l));
      $("#boltcount").innerHTML = `${LPQ.boltSvg(true)}<span>${esc(G.bolts(n, t))}</span>`;
    }
    function card(q) {
      const L = (q.text[S.lang] || q.text.en);
      return `<a class="qcard${S.done[q.id] ? " got" : ""}" href="#${q.id}"><img src="img/hero/${q.hero}.webp" alt=""><span><b>${esc(L.title)}</b><small>${esc(L.sub || "")}</small></span>${q.bolt ? `<i class="qb">${LPQ.boltSvg(!!S.done[q.id])}</i>` : ""}</a>`;
    }
    function cert() {
      const G = LPQ.TEXT[S.lang], [n, t] = LPQ.boltCount();
      if (n < t) return `<p class="certleft">${LPQ.boltSvg(false)} ${esc(G.certLeft(t - n))}</p>`;
      return `<div class="cert"><h2>${esc(G.certT)}</h2><p>${esc(G.certBy)}</p><div class="nymbig">${esc(S.nym.trim() || G.certNo)}</div><p>${esc(G.certTxt)}</p>
        <div>${["hal", "satoshi", "piggy", "rabbit", "torogoz"].map(h => `<img src="img/hero/${h}.webp" alt="">`).join("")}</div>
        <button class="btn" data-core="reset-all">${esc(G.resetAll)}</button></div>`;
    }
    function home() {
      const G = LPQ.TEXT[S.lang];
      return cert() + LPQ.GROUPS.map(g => {
        const qs = LPQ.quests.filter(q => q.group === g);
        return qs.length ? `<section class="group"><h2>${esc(G.groups[g])}</h2><div class="qgrid">${qs.map(card).join("")}</div></section>` : "";
      }).join("");
    }
    function questView(id) {
      const q = LPQ.byId[id], G = LPQ.TEXT[S.lang], ctx = LPQ.ctx(id), all = LPQ.ordered(), i = all.indexOf(q);
      let body;
      try { body = q.render(ctx); } catch (e) { body = `<p class="feedback bad">Error: ${esc(e.message)}</p>`; root.console.error(e); }
      const nx = all[(i + 1) % all.length], pv = all[(i - 1 + all.length) % all.length];
      return `<nav class="qnav"><a class="btn small" href="#home">← ${esc(G.all)}</a><span class="qnav-r"><a class="btn small" href="#${pv.id}" aria-label="${esc(G.prev)}">←</a><a class="btn small go" href="#${nx.id}">${esc(G.next)} →</a></span></nav>
        <section class="panel" data-quest="${id}" tabindex="-1" aria-label="${esc((q.text[S.lang] || q.text.en).title)}"><div class="qmain">${body}</div>
        <aside class="side">${LPQ.heroImg(q.hero)}<p>${esc((q.text[S.lang] || q.text.en).side || "")}</p>${q.bolt ? `<div class="sidebolt${S.done[id] ? " on" : ""}">${LPQ.boltSvg(!!S.done[id])}</div>` : ""}</aside></section>`;
    }
    LPQ.render = () => {
      header();
      const main = $("#view");
      const keepY = root.scrollY;
      main.innerHTML = S.view === "home" ? home() : questView(S.view);
      if (S.view !== "home") {
        const panel = main.querySelector(".panel"), q = LPQ.byId[S.view];
        LPQ.mountPads(panel);
        if (q.mount) try { q.mount(panel, LPQ.ctx(S.view)); } catch (e) { root.console.error(e); }
      }
      root.scrollTo(0, keepY);
    };
    LPQ.onAward = () => header();
    // Rendering replaces the control that had the keyboard's focus. keepFocus(el) is called before it, and what it
    // returns after it: that gives the focus to the same control again (by its id, or else by its data-* values and
    // its place among equals), or else to the quest, unless the quest has put it somewhere itself.
    const keepFocus = el => {
      if (!el || !el.contains(doc.activeElement)) return () => {};
      const key = e => JSON.stringify(Object.entries(e.dataset).sort());
      const all = () => [...doc.querySelectorAll(".panel[data-quest] [data-act]")];
      const id = el.id, k = key(el), act = el.dataset.act, n = all().filter(e => key(e) === k).indexOf(el);
      const m = all().filter(e => e.dataset.act === act).indexOf(el);
      return () => {
        if (doc.activeElement !== doc.body) return;
        const t = (id && doc.getElementById(id)) || all().filter(e => key(e) === k)[n] || all().filter(e => e.dataset.act === act)[m];
        if (t) t.focus({preventScroll: true});
        const p = doc.querySelector(".panel[data-quest]");
        if (p && doc.activeElement === doc.body) p.focus({preventScroll: true});
      };
    };
    const go = view => { S.view = view; LPQ.render(); root.scrollTo(0, view === "home" ? 0 : Math.min(root.scrollY, ($("#view").offsetTop || 0) - 8)); };
    root.addEventListener("hashchange", () => go(fromHash()));
    doc.addEventListener("click", e => {
      const c = e.target.closest("[data-core]");
      if (c && c.dataset.core === "reset-all") { S.done = {}; S.states = {}; store.set("done", S.done); LPQ.render(); return; }
      const el = e.target.closest("[data-act]"), panel = e.target.closest(".panel[data-quest]");
      if (!el || !panel) return;
      const q = LPQ.byId[panel.dataset.quest];
      if (!q.click) return;
      const again = keepFocus(el);
      const r = q.click(el.dataset.act, el, LPQ.ctx(q.id));
      if (r !== false) LPQ.render();
      const f = el.dataset.focus || (r !== false && doc.querySelector(".panel [data-autofocus]") ? "[data-autofocus]" : null);
      if (f) { const t = doc.querySelector(".panel " + f); if (t) t.focus(); }
      again();
    });
    doc.addEventListener("input", e => {
      if (e.target.id === "nym") { S.nym = e.target.value; store.set("nym", S.nym); const nb = doc.querySelector(".nymbig"); if (nb) nb.textContent = S.nym.trim() || LPQ.TEXT[S.lang].certNo; return; }
      const panel = e.target.closest(".panel[data-quest]"); if (!panel || e.target.closest(".pad")) return;
      const q = LPQ.byId[panel.dataset.quest];
      if (q.input && q.input(e.target, LPQ.ctx(q.id)) === true) LPQ.render();
    });
    doc.addEventListener("keydown", e => {
      const panel = e.target.closest && e.target.closest(".panel[data-quest]");
      const q = panel ? LPQ.byId[panel.dataset.quest] : S.view !== "home" ? LPQ.byId[S.view] : null;
      if (!q || !q.key) return;
      const again = keepFocus(panel && e.target.closest("[data-act]"));
      if (q.key(e, LPQ.ctx(q.id)) === true) { LPQ.render(); again(); }
    });
    LPQ.LANGS.forEach(l => $("#lang-" + l).addEventListener("click", () => { S.lang = l; store.set("lang", l); LPQ.render(); }));
    // Clear everything, asked on the page (not a dialog, which some in-app browsers block): the storage, then the page
    // again from the start, so nothing held in memory (a colouring) comes back
    const fresh = () => root.location.replace(root.location.pathname + root.location.search), ask = $("#clearask");
    $("#clearall").addEventListener("click", () => { ask.hidden = false; $("#clearno").focus(); });
    $("#clearno").addEventListener("click", () => { ask.hidden = true; $("#clearall").focus(); });
    $("#clearyes").addEventListener("click", () => { store.clear(); fresh(); });
    // everything was cleared in another tab: start again here too, or this tab's progress would be saved back
    root.addEventListener("storage", e => {
      if (e.storageArea === root.localStorage && (e.key === null || (e.key.startsWith("lpq-") && e.newValue === null))) fresh();
    });
    const start = d => {
      if (d && d.lang) { S.lang = d.lang; if (d.view && (d.view === "home" || LPQ.byId[d.view])) S.view = d.view; S.states = d.states || {}; }
      $("#nym").value = S.nym; LPQ.render();
    };
    start({});
  };
})(typeof window !== "undefined" ? window : globalThis);
