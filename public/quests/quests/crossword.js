/* Lightning Crossword (book page "Lightning Crossword"). Words and clues are the book's CW_CLUES
   (Danish, German, Spanish: lang_da/lang_de/lang_es SRC CW_CLUES). The layout is generated here like generator/puzzles.py make_crossword,
   with a fresh layout for every "new puzzle" seed, kept narrow so it fits a phone. */
(function () {
  const K = (x, y) => x + "," + y;

  // Check a layout [{w, x, y, h}]: letters agree where words cross, every word is used exactly once,
  // every run of 2+ letters in the grid is exactly one placed word (no accidental words side by side),
  // and the grid is in one piece. Returns a list of problems (empty = valid).
  function checkCW(layout, words) {
    const errs = [], cells = new Map();
    for (const p of layout) {
      for (let i = 0; i < p.w.length; i++) {
        const k = p.h ? K(p.x + i, p.y) : K(p.x, p.y + i), cur = cells.get(k);
        if (cur && cur !== p.w[i]) errs.push(`clash at ${k}`);
        cells.set(k, p.w[i]);
      }
    }
    const used = layout.map(p => p.w).sort(), want = [...words].sort();
    if (JSON.stringify(used) !== JSON.stringify(want)) errs.push("words placed are not the word list");
    const runs = [];
    let maxX = 0, maxY = 0;
    for (const k of cells.keys()) { const [x, y] = k.split(",").map(Number); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); if (x < 0 || y < 0) errs.push("negative position"); }
    for (const h of [true, false]) {
      const A = h ? maxY : maxX, B = h ? maxX : maxY;
      for (let a = 0; a <= A; a++) {
        let run = "", start = 0;
        for (let b = 0; b <= B + 1; b++) {
          const ch = cells.get(h ? K(b, a) : K(a, b));
          if (ch) { if (!run) start = b; run += ch; }
          else { if (run.length > 1) runs.push({w: run, x: h ? start : a, y: h ? a : start, h}); run = ""; }
        }
      }
    }
    const sig = p => `${p.w}|${p.x}|${p.y}|${p.h}`;
    const rs = runs.map(sig).sort(), ls = layout.map(sig).sort();
    if (JSON.stringify(rs) !== JSON.stringify(ls)) errs.push("grid has letter runs that are not exactly the placed words");
    // one piece
    const keys = [...cells.keys()], seen = new Set([keys[0]]), todo = [keys[0]];
    while (todo.length) {
      const [x, y] = todo.pop().split(",").map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(x + dx, y + dy); if (cells.has(k) && !seen.has(k)) { seen.add(k); todo.push(k); } }
    }
    if (keys.length && seen.size !== keys.length) errs.push("grid is not in one piece");
    return errs;
  }

  // Greedy layout, as in the book's generator: longest words first, each new word must cross the grid
  // and may not touch other words side by side. Many tries; keep the narrowest, most compact one.
  function makeCW(words, seed, tries = 260, maxW = 11) {
    const r = LPQ.rng(seed);
    let best = null;
    for (let t = 0; t < tries; t++) {
      const order = LPQ.shuffle(words, r).map(w => [w, -w.length + r() * 3]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
      const cells = new Map(), placed = [];
      const can = (w, x, y, h) => {
        const dx = h ? 1 : 0, dy = h ? 0 : 1;
        if (cells.has(K(x - dx, y - dy)) || cells.has(K(x + dx * w.length, y + dy * w.length))) return -1;
        let inter = 0;
        for (let i = 0; i < w.length; i++) {
          const cx = x + dx * i, cy = y + dy * i, cur = cells.get(K(cx, cy));
          if (cur) { if (cur.ch !== w[i] || cur.h === h || cur.h === null) return -1; inter++; }
          else if (h ? (cells.has(K(cx, cy - 1)) || cells.has(K(cx, cy + 1))) : (cells.has(K(cx - 1, cy)) || cells.has(K(cx + 1, cy)))) return -1;
        }
        return inter;
      };
      const put = (w, x, y, h) => {
        for (let i = 0; i < w.length; i++) { const k = h ? K(x + i, y) : K(x, y + i), cur = cells.get(k); cells.set(k, {ch: w[i], h: cur ? null : h}); }
        placed.push({w, x, y, h});
      };
      put(order[0], 0, 0, r() < 0.5);
      let ok = true;
      for (const w of order.slice(1)) {
        const opts = [];
        for (const [k, c] of cells) {
          const [cx, cy] = k.split(",").map(Number);
          for (let i = 0; i < w.length; i++) {
            if (w[i] !== c.ch || c.h === null) continue;
            const h = !c.h, x = h ? cx - i : cx, y = h ? cy : cy - i, sc = can(w, x, y, h);
            if (sc > 0) opts.push([sc, r(), x, y, h]);
          }
        }
        if (!opts.length) { ok = false; break; }
        // prefer more crossings, then a narrow grid
        let xs0 = Infinity, xs1 = -Infinity;
        for (const k of cells.keys()) { const x = +k.split(",")[0]; xs0 = Math.min(xs0, x); xs1 = Math.max(xs1, x); }
        const width = o => Math.max(xs1, o[4] ? o[2] + w.length - 1 : o[2]) - Math.min(xs0, o[2]) + 1;
        opts.sort((a, b) => b[0] - a[0] || width(a) - width(b) || b[1] - a[1]);
        const [, , x, y, h] = opts[0];
        put(w, x, y, h);
      }
      if (!ok) continue;
      const pts = [...cells.keys()].map(k => k.split(",").map(Number));
      const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1]));
      const W = Math.max(...pts.map(p => p[0])) - mx + 1, H = Math.max(...pts.map(p => p[1])) - my + 1;
      const score = (W > maxW ? 1000 : 0) + Math.max(W, H) * 10 + W * H / 5;
      if (!best || score < best.score) {
        const layout = placed.map(p => ({w: p.w, x: p.x - mx, y: p.y - my, h: p.h}));
        if (!checkCW(layout, words).length) best = {score, layout, W, H};
      }
    }
    if (!best) return null;
    // numbers in reading order, like the book (an across and a down word may share a number)
    const starts = [...new Set(best.layout.map(p => K(p.x, p.y)))].map(k => k.split(",").map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const num = {};
    starts.forEach(([x, y], i) => { num[K(x, y)] = i + 1; });
    const sol = {};
    best.layout.forEach(p => { p.n = num[K(p.x, p.y)]; for (let i = 0; i < p.w.length; i++) sol[p.h ? K(p.x + i, p.y) : K(p.x, p.y + i)] = p.w[i]; });
    return {layout: best.layout, W: best.W, H: best.H, num, sol};
  }

  const cellsOf = p => Array.from({length: p.w.length}, (_, i) => p.h ? K(p.x + i, p.y) : K(p.x, p.y + i));

  LPQ.register({
    id: "crossword", group: "puzzles", hero: "satoshi", bolt: true,
    css: `.cwbox{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;margin:6px 0 14px;padding-bottom:4px}
.cwgrid{--cwc:clamp(26px,calc((100vw - 96px) / var(--cwn)),42px);display:grid;grid-template-columns:repeat(var(--cwn),var(--cwc));grid-auto-rows:var(--cwc);gap:0;width:max-content;margin:0 auto;touch-action:manipulation}
.cwgrid .cwc{position:relative;border:2px solid var(--line);margin:-1px;background:var(--panel);width:calc(var(--cwc) + 2px);height:calc(var(--cwc) + 2px)}
.cwgrid .cwc input{display:block;width:100%;height:100%;border:0;border-radius:0;padding:0;margin:0;text-align:center;font-weight:700;font-size:max(16px,calc(var(--cwc) * .55));line-height:1;text-transform:uppercase;background:transparent;color:var(--ink);caret-color:transparent}
.cwgrid .cwc input:focus{outline:none}
.cwgrid .cwc:focus-within{box-shadow:inset 0 0 0 3px var(--purple)}
.cwgrid .cwc.hl{background:var(--gold-soft)}
.cwgrid .cwc.cur{background:var(--gold);box-shadow:inset 0 0 0 3px var(--purple)}
.cwgrid .cwc.cur input{color:#1e1630}
.cwgrid .cwc.no{background:var(--bad-bg)}
.cwgrid .cwc.no input{color:var(--bad);text-decoration:line-through}
.cwgrid .cwc.rv input{color:var(--purple)}
.cwgrid .cwc.ok{background:var(--good-bg)}
.cwgrid .cwc small{position:absolute;left:2px;top:0;font-size:10px;font-weight:700;color:var(--purple);line-height:1.1;pointer-events:none}
.cwnow{font-weight:700;background:var(--gold-soft);border-radius:12px;padding:8px 12px;margin:0 0 10px;min-height:44px}
.cwclues{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 18px;margin-top:16px}
.cwclues h3{margin:4px 0}
.cwclues ul{list-style:none;padding:0;margin:0}
.cwclues button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:8px 8px;min-height:44px;border-radius:10px;font-size:16px;color:var(--ink)}
.cwclues button.on{background:var(--gold-soft);box-shadow:inset 0 0 0 2px var(--gold)}
.cwclues button b{color:var(--purple)}
.cwt{overflow-wrap:anywhere;hyphens:auto}
@media(max-width:600px){.cwclues{grid-template-columns:minmax(0,1fr)}}`,
    text: {
      en: {
        title: "Lightning Crossword", sub: "Solve Satoshi's crossword", side: "Satoshi the owl loves word puzzles. Most of the answers are in the origin story!",
        lead: "Use the clues to fill in the grid. Tap a square and type a letter. Tap the same square again to switch between across and down, or tap a clue.",
        across: "Across", down: "Down", check: "Check", reveal: "Show a letter", clear: "Clear", newP: "New puzzle",
        cell: (r, c) => `Row ${r}, square ${c}`,
        pick: "Tap a square or a clue to start.",
        wrong: n => n === 1 ? "1 letter needs another look" : `${n} letters need another look`,
        wrongWhy: "They are marked in red. Read the clue again and have another go!",
        goodSoFar: "Everything you have written so far is right!", goodWhy: "Keep going. You can do it!",
        done: "You solved the Lightning Crossword!", doneWhy: "Brilliant! Every word is in the right place.",
        helped: n => n === 1 ? "You used 1 letter as a hint. That is fine: hints help us learn." : `You used ${n} letters as hints. That is fine: hints help us learn.`,
        tooMany: "The grid is full, but most of the letters were hints.",
        tooManyWhy: "To earn the bolt, type at least half of the letters yourself. Tap New puzzle and have a go. You can do it!",
        words: ["PIGGY", "SATOSHI", "HAL", "TOROGOZ", "HODLNAUT", "RABBIT", "MAP", "SATS", "LIGHTNING", "WALLET", "SCHIFTY", "ANTS", "CODE", "NYM"],
        clues: ["Our pink hero who saves sats", "The wise owl in the Chamber of Answers", "The panther who writes code with Satoshi",
          "Colourful songbird that leads Piggy to a new world", "Space cat who gives Piggy a lightning-bolt headlight",
          "Orange-eyed and white, it knows the hole very well", "What the rabbit gives Piggy to find the way", "Tiny pieces of a bitcoin",
          "It struck the truck during the big storm", "Where your bitcoin are kept safe", "Golden monkey who wanted to swap for a lump of rock",
          "Craig sent Piggy towards a nest of killer ...", "Satoshi and Hal are busy writing this", "A made-up name you use online instead of your real name"]
      },
      da: {
        title: "Lightning-krydsord", sub: "Løs Satoshis krydsord", side: "Uglen Satoshi elsker ordgåder. De fleste svar står i historien!",
        lead: "Brug ledetrådene til at udfylde krydsordet. Tryk på et felt, og skriv et bogstav. Tryk på samme felt igen for at skifte mellem vandret og lodret, eller tryk på en ledetråd.",
        across: "Vandret", down: "Lodret", check: "Tjek", reveal: "Vis et bogstav", clear: "Ryd", newP: "Nyt krydsord",
        cell: (r, c) => `Række ${r}, felt ${c}`,
        pick: "Tryk på et felt eller en ledetråd for at begynde.",
        wrong: n => n === 1 ? "1 bogstav skal lige kigges på igen" : `${n} bogstaver skal lige kigges på igen`,
        wrongWhy: "De er markeret med rødt. Læs ledetråden igen, og prøv en gang til!",
        goodSoFar: "Alt, hvad du har skrevet indtil nu, er rigtigt!", goodWhy: "Bliv ved. Du kan godt!",
        done: "Du har løst Lightning-krydsordet!", doneWhy: "Flot klaret! Alle ord står det rigtige sted.",
        helped: n => n === 1 ? "Du brugte 1 bogstav som hjælp. Det er helt i orden: hjælp gør os klogere." : `Du brugte ${n} bogstaver som hjælp. Det er helt i orden: hjælp gør os klogere.`,
        tooMany: "Krydsordet er fyldt ud, men de fleste bogstaver var hjælp.",
        tooManyWhy: "For at få lynet skal du selv skrive mindst halvdelen af bogstaverne. Tryk på Nyt krydsord, og prøv igen. Du kan godt!",
        words: ["PIGGY", "SATOSHI", "HAL", "TOROGOZ", "HODLNAUT", "KANIN", "KORT", "SATS", "LYNET", "TEGNEBOG", "SCHIFTY", "MYRER", "KODE", "NYM"],
        clues: ["Vores lyserøde helt, der sparer op", "Den kloge ugle i Svarenes Kammer", "Panteren, der koder med Satoshi",
          "Sangfuglen, der fører Piggy ud", "Rumkat med en lyn-pandelampe", "Hvid, med orange øjne", "Det giver kaninen Piggy",
          "Bittesmå stykker af en bitcoin", "Det slog ned i lastbilen", "Her opbevares dine bitcoin", "Gylden abe, der ville bytte",
          "Craig sendte Piggy mod dræber...", "Det skriver Satoshi og Hal", "Opdigtet navn til nettet"]
      },
      de: {
        title: "Lightning-Kreuzworträtsel", sub: "Löse Satoshis Kreuzworträtsel", side: "Die Eule Satoshi liebt Worträtsel. Die meisten Antworten stehen in der Geschichte!",
        lead: "Füll das Gitter mit Hilfe der Hinweise aus. Tippe auf ein Kästchen und schreib einen Buchstaben. Tippe noch einmal auf dasselbe Kästchen, um zwischen waagerecht und senkrecht zu wechseln, oder tippe auf einen Hinweis.",
        across: "Waagerecht", down: "Senkrecht", check: "Prüfen", reveal: "Buchstaben zeigen", clear: "Löschen", newP: "Neues Rätsel",
        cell: (r, c) => `Reihe ${r}, Spalte ${c}`,
        pick: "Tippe auf ein Kästchen oder einen Hinweis, um anzufangen.",
        wrong: n => n === 1 ? "Schau dir 1 Buchstaben noch mal an" : `Schau dir ${n} Buchstaben noch mal an`,
        wrongWhy: "Sie sind rot markiert. Lies den Hinweis noch einmal und versuch es noch mal!",
        goodSoFar: "Alles, was du bis jetzt geschrieben hast, ist richtig!", goodWhy: "Mach weiter. Du schaffst das!",
        done: "Du hast das Lightning-Kreuzworträtsel gelöst!", doneWhy: "Super gemacht! Jedes Wort steht an der richtigen Stelle.",
        helped: n => n === 1 ? "Du hast dir 1 Buchstaben zeigen lassen. Das ist völlig in Ordnung: Tipps helfen uns beim Lernen." : `Du hast dir ${n} Buchstaben zeigen lassen. Das ist völlig in Ordnung: Tipps helfen uns beim Lernen.`,
        tooMany: "Das Gitter ist voll, aber die meisten Buchstaben wurden dir gezeigt.",
        tooManyWhy: "Um den Blitz zu bekommen, schreib mindestens die Hälfte der Buchstaben selbst. Tippe auf „Neues Rätsel“ und probier es selbst. Du schaffst das!",
        words: ["PIGGY", "SATOSHI", "HAL", "TOROGOZ", "HODLNAUT", "KANINCHEN", "KARTE", "SATS", "BLITZ", "WALLET", "SCHIFTY", "AMEISEN", "CODE", "NYM"],
        clues: ["Unser rosa Held, der Sats spart", "Die weise Eule in der Kammer", "Der Panther, der mit Satoshi codet",
          "Singvogel, der Piggy hinausführt", "Weltraumkatze mit Blitz-Lampe", "Weiß, mit orangen Augen", "Das gibt das Kaninchen Piggy",
          "Winzige Stücke eines Bitcoins", "Er schlug in den Lastwagen ein", "Hier sind deine Bitcoin sicher", "Goldener Affe, der tauschen will",
          "Craig schickte Piggy zu den Killer...", "Den schreiben Satoshi und Hal", "Erfundener Name fürs Internet"]
      },
      es: {
        title: "Crucigrama Lightning", sub: "Resuelve el crucigrama de Satoshi", side: "Al búho Satoshi le encantan los juegos de palabras. ¡Casi todas las respuestas están en la historia!",
        lead: "Usa las pistas para rellenar el crucigrama. Toca una casilla y escribe una letra. Toca otra vez la misma casilla para cambiar entre horizontal y vertical, o toca una pista.",
        across: "Horizontales", down: "Verticales", check: "Comprobar", reveal: "Mostrar una letra", clear: "Borrar", newP: "Nuevo crucigrama",
        cell: (r, c) => `Fila ${r}, casilla ${c}`,
        pick: "Toca una casilla o una pista para empezar.",
        wrong: n => n === 1 ? "Hay 1 letra que debes revisar" : `Hay ${n} letras que debes revisar`,
        wrongWhy: "Están marcadas en rojo. Lee otra vez la pista y ¡vuelve a intentarlo!",
        goodSoFar: "¡Todo lo que has escrito hasta ahora está bien!", goodWhy: "Sigue así. ¡Tú puedes!",
        done: "¡Has resuelto el crucigrama Lightning!", doneWhy: "¡Genial! Todas las palabras están en su sitio.",
        helped: n => n === 1 ? "Has usado 1 letra de ayuda. No pasa nada: así también se aprende." : `Has usado ${n} letras de ayuda. No pasa nada: así también se aprende.`,
        tooMany: "El crucigrama está lleno, pero la mayoría de las letras fueron ayudas.",
        tooManyWhy: "Para ganar el rayo, escribe tú al menos la mitad de las letras. Toca «Nuevo crucigrama» e inténtalo. ¡Tú puedes!",
        words: ["PIGGY", "SATOSHI", "HAL", "TOROGOZ", "HODLNAUT", "CONEJO", "MAPA", "SATS", "RAYO", "MONEDERO", "SCHIFTY", "HORMIGAS", "CODIGO", "NYM"],
        clues: ["Nuestro héroe rosa que ahorra", "El búho sabio de la Cámara", "La pantera que programa",
          "Pájaro que saca a Piggy del hoyo", "Gato espacial con linterna", "Blanco y de ojos naranjas", "Se lo da el conejo a Piggy",
          "Trocitos de un bitcoin", "Cayó sobre el camión", "Aquí guardas tus bitcoins", "Mono dorado que quiso un trueque",
          "Craig mandó a Piggy hacia las...", "Lo escriben Satoshi y Hal", "Nombre inventado para internet"]
      }
    },
    init: () => ({seed: 1, key: null, typed: {}, sel: null, checked: false, marks: [], revealed: []}),
    puzzle(ctx) {
      const s = ctx.s, key = ctx.lang + "/" + s.seed;
      if (!this._cache || this._cache.key !== key) this._cache = {key, p: makeCW(ctx.L.words, 7 + s.seed * 7919)};
      if (s.key !== key) { s.key = key; s.typed = {}; s.sel = null; s.checked = false; s.marks = []; s.revealed = []; }
      return this._cache.p;
    },
    // the word the selection is on
    selWord(p, s) {
      if (!s.sel) return null;
      return p.layout.find(q => q.h === s.sel.h && cellsOf(q).includes(K(s.sel.x, s.sel.y))) || null;
    },
    status(p, s) {
      const keys = Object.keys(p.sol);
      const full = keys.every(k => s.typed[k] === p.sol[k]);
      // the bolt needs the child to have typed at least half of the letters (not only pressed "Show a letter")
      return {wrong: keys.filter(k => s.typed[k] && s.typed[k] !== p.sol[k]).length, full, earned: full && s.revealed.length * 2 <= keys.length};
    },
    render(ctx) {
      const {L, esc, s} = ctx, p = this.puzzle(ctx);
      if (!p) return `<h2 class="cwt">${esc(L.title)}</h2>`;
      const sw = this.selWord(p, s), hl = new Set(sw ? cellsOf(sw) : []), st = this.status(p, s);
      if (st.earned) ctx.award();
      let grid = "";
      for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) {
        const k = K(x, y);
        if (!p.sol[k]) { grid += `<div aria-hidden="true"></div>`; continue; }
        const v = s.typed[k] || "", cur = s.sel && s.sel.x === x && s.sel.y === y;
        const cls = ["cwc", st.full ? "ok" : "", hl.has(k) ? "hl" : "", cur ? "cur" : "", s.marks.includes(k) ? "no" : "", s.revealed.includes(k) ? "rv" : ""].filter(Boolean).join(" ");
        grid += `<div class="${cls}" data-k="${k}">${p.num[k] ? `<small>${p.num[k]}</small>` : ""}<input id="cw-${x}-${y}" data-act="cell" data-x="${x}" data-y="${y}" data-focus="#cw-${x}-${y}" data-cw="${k}" value="${esc(v)}" maxlength="1" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(L.cell(y + 1, x + 1))}${p.num[k] ? " (" + p.num[k] + ")" : ""}"></div>`;
      }
      const clueOf = q => L.clues[L.words.indexOf(q.w)];
      const list = h => p.layout.filter(q => q.h === h).sort((a, b) => a.n - b.n).map(q => `<li><button data-act="clue" data-w="${p.layout.indexOf(q)}" data-focus="#cw-${q.x}-${q.y}" class="${sw === q ? "on" : ""}"><b>${q.n}.</b> ${esc(clueOf(q))} (${q.w.length})</button></li>`).join("");
      const now = sw ? `<b>${sw.n} ${esc(sw.h ? L.across : L.down)}:</b> ${esc(clueOf(sw))} (${sw.w.length})` : esc(L.pick);
      let fb = "";
      if (st.full && !st.earned) fb = ctx.fb(false, L.tooMany, L.tooManyWhy);
      else if (st.full) fb = ctx.fb(true, L.done, L.doneWhy + (s.revealed.length ? " " + L.helped(s.revealed.length) : ""));
      else if (s.checked) fb = st.wrong ? ctx.fb(false, L.wrong(st.wrong), L.wrongWhy) : ctx.fb(true, L.goodSoFar, L.goodWhy);
      return `<h2 class="cwt">${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>
        <p class="cwnow" id="cwnow" aria-live="polite">${now}</p>
        <div class="cwbox"><div class="cwgrid" style="--cwn:${p.W}">${grid}</div></div>
        <div class="row"><button class="btn go" data-act="check">${esc(L.check)}</button><button class="btn" data-act="reveal">${esc(L.reveal)}</button>
        <button class="btn small" data-act="clear">${esc(L.clear)}</button><button class="btn small" data-act="new">${esc(L.newP)}</button></div>
        <div id="cwfb">${fb}</div>
        <div class="cwclues"><div><h3 class="sub">${esc(L.across)}</h3><ul>${list(true)}</ul></div><div><h3 class="sub">${esc(L.down)}</h3><ul>${list(false)}</ul></div></div>`;
    },
    mount(root) {
      root.querySelectorAll("[data-cw]").forEach(i => i.addEventListener("focus", () => i.select()));
    },
    // move the selection to cell (x,y), keeping the direction if a word goes that way there
    select(p, s, x, y, toggle) {
      const k = K(x, y), dirs = [true, false].filter(h => p.layout.some(q => q.h === h && cellsOf(q).includes(k)));
      if (!dirs.length) return;
      const same = s.sel && s.sel.x === x && s.sel.y === y;
      let h = s.sel ? s.sel.h : dirs[0];
      if (same && toggle) h = !h;
      if (!dirs.includes(h)) h = dirs[0];
      s.sel = {x, y, h};
    },
    // update highlight classes without a re-render (so the phone keyboard stays open)
    paint(root, p, s, ctx) {
      if (!root) return;
      const sw = this.selWord(p, s), hl = new Set(sw ? cellsOf(sw) : []);
      root.querySelectorAll(".cwc").forEach(c => {
        const k = c.dataset.k;
        c.classList.toggle("hl", hl.has(k));
        c.classList.toggle("cur", !!s.sel && K(s.sel.x, s.sel.y) === k);
        c.classList.toggle("no", s.marks.includes(k));
        c.classList.toggle("rv", s.revealed.includes(k));
        c.classList.remove("ok");
      });
      const f = root.querySelector("#cwfb"); if (f && !s.checked) f.innerHTML = "";
      const L = ctx.L, now = root.querySelector("#cwnow");
      if (now && sw) now.innerHTML = `<b>${sw.n} ${ctx.esc(sw.h ? L.across : L.down)}:</b> ${ctx.esc(L.clues[L.words.indexOf(sw.w)])} (${sw.w.length})`;
      root.querySelectorAll("[data-act=clue]").forEach(b => b.classList.toggle("on", p.layout[+b.dataset.w] === sw));
    },
    focusCell(root, x, y) { const el = root && root.querySelector(`#cw-${x}-${y}`); if (el) el.focus(); },
    input(el, ctx) {
      if (!el.dataset || !el.dataset.cw) return;
      const s = ctx.s, p = this.puzzle(ctx), k = el.dataset.cw, [x, y] = k.split(",").map(Number);
      const root = el.closest ? el.closest(".panel") : null;
      // capitals in the page's language; German and Spanish grid words have no accents or umlauts,
      // so a typed Ó or Ä counts as O or A (Danish keeps Æ Ø Å)
      let v = (el.value || "").replace(/[^\p{L}]/gu, "").slice(-1).toLocaleUpperCase(ctx.lang);
      if (ctx.lang === "de" || ctx.lang === "es") v = v.normalize("NFD").replace(/\p{M}/gu, "");
      v = v.slice(-1); // ß becomes SS
      el.value = v;
      if (!s.sel || s.sel.x !== x || s.sel.y !== y) this.select(p, s, x, y, false);
      if (v) s.typed[k] = v; else delete s.typed[k];
      s.revealed = s.revealed.filter(r => r !== k || s.typed[k] === p.sol[k]);
      s.marks = s.marks.filter(m => m !== k);
      if (v) { // jump to the next square of the word
        const nx = s.sel.h ? x + 1 : x, ny = s.sel.h ? y : y + 1, sw = this.selWord(p, s);
        if (sw && cellsOf(sw).includes(K(nx, ny))) { s.sel = {x: nx, y: ny, h: s.sel.h}; this.focusCell(root, nx, ny); }
      }
      s.checked = false;
      if (this.status(p, s).full) { if (this.status(p, s).earned) ctx.award(); return true; }
      this.paint(root, p, s, ctx);
    },
    key(e, ctx) {
      const t = e.target;
      if (!t || !t.dataset || !t.dataset.cw) return;
      const s = ctx.s, p = this.puzzle(ctx), [x, y] = t.dataset.cw.split(",").map(Number), root = t.closest(".panel");
      const moves = {ArrowRight: [1, 0, true], ArrowLeft: [-1, 0, true], ArrowDown: [0, 1, false], ArrowUp: [0, -1, false]};
      if (moves[e.key]) {
        e.preventDefault();
        const [dx, dy, h] = moves[e.key];
        let nx = x + dx, ny = y + dy;
        while (nx >= 0 && ny >= 0 && nx < p.W && ny < p.H && !p.sol[K(nx, ny)]) { nx += dx; ny += dy; }
        if (p.sol[K(nx, ny)]) { s.sel = {x: nx, y: ny, h}; this.select(p, s, nx, ny, false); this.focusCell(root, nx, ny); this.paint(root, p, s, ctx); }
      } else if (e.key === "Backspace" && !t.value && s.sel) {
        const px = s.sel.h ? x - 1 : x, py = s.sel.h ? y : y - 1, sw = this.selWord(p, s);
        if (sw && cellsOf(sw).includes(K(px, py))) {
          e.preventDefault();
          const pk = K(px, py);
          delete s.typed[pk];
          s.marks = s.marks.filter(m => m !== pk); s.revealed = s.revealed.filter(r => r !== pk);
          s.sel = {x: px, y: py, h: s.sel.h};
          const el = root.querySelector(`#cw-${px}-${py}`); if (el) { el.value = ""; el.focus(); }
          this.paint(root, p, s, ctx);
        }
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        this.select(p, s, x, y, true); this.paint(root, p, s, ctx);
      }
    },
    click(act, el, ctx) {
      const s = ctx.s, p = this.puzzle(ctx);
      if (act === "cell") this.select(p, s, +el.dataset.x, +el.dataset.y, true);
      else if (act === "clue") { const q = p.layout[+el.dataset.w]; s.sel = {x: q.x, y: q.y, h: q.h}; }
      else if (act === "check") { s.checked = true; s.marks = Object.keys(p.sol).filter(k => s.typed[k] && s.typed[k] !== p.sol[k]); }
      else if (act === "clear") { s.typed = {}; s.checked = false; s.marks = []; s.revealed = []; }
      else if (act === "new") s.seed++;
      else if (act === "reveal") {
        const bad = k => s.typed[k] !== p.sol[k], sw = this.selWord(p, s);
        let k = s.sel && bad(K(s.sel.x, s.sel.y)) ? K(s.sel.x, s.sel.y) : null;
        if (!k && sw) k = cellsOf(sw).find(bad);
        if (!k) k = Object.keys(p.sol).find(bad);
        if (!k) return false;
        s.typed[k] = p.sol[k];
        s.marks = s.marks.filter(m => m !== k);
        if (!s.revealed.includes(k)) s.revealed.push(k);
        const [x, y] = k.split(",").map(Number);
        this.select(p, s, x, y, false);
        el.dataset.focus = `#cw-${x}-${y}`;
        if (this.status(p, s).earned) ctx.award();
      } else return false;
    },
    makeCW, checkCW, cellsOf
  });
})();
