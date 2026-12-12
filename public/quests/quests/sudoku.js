/* Hero Sudoku (book page "Hero Sudoku"): 4 x 4 warm-up and 6 x 6 challenge with hero pictures or letters.
   Puzzle 1 of each size is the book's own puzzle; "New puzzle" generates a fresh one with a unique solution. */
(function () {
  const ICONS = {4: ["piggy", "hodlnaut", "rabbit", "satoshi"], 6: ["piggy", "hodlnaut", "rabbit", "satoshi", "torogoz", "dino"]};
  const BOX = n => n === 4 ? [2, 2] : [2, 3];   // [rows, cols] of a thick-lined box
  // The book's puzzles (generator/puzzles.py make_sudoku(4, 11, 10) and make_sudoku(6, 5, 21)); 0 = empty.
  const BOOK = {
    4: {puz: [[1, 0, 3, 0], [0, 3, 4, 0], [4, 1, 0, 0], [0, 0, 0, 0]],
        sol: [[1, 4, 3, 2], [2, 3, 4, 1], [4, 1, 2, 3], [3, 2, 1, 4]]},
    6: {puz: [[2, 0, 4, 0, 1, 3], [0, 0, 1, 4, 0, 6], [6, 4, 0, 0, 0, 0], [5, 0, 0, 0, 0, 0], [4, 0, 0, 0, 0, 5], [0, 0, 0, 2, 6, 4]],
        sol: [[2, 6, 4, 5, 1, 3], [3, 5, 1, 4, 2, 6], [6, 4, 2, 3, 5, 1], [5, 1, 3, 6, 4, 2], [4, 2, 6, 1, 3, 5], [1, 3, 5, 2, 6, 4]]}
  };
  const BLANKS = {4: 10, 6: 21};   // as many empty cells as the book's puzzles

  function cands(g, n, r, c) {
    const [br, bc] = BOX(n), used = new Set(g[r]);
    for (let i = 0; i < n; i++) used.add(g[i][c]);
    const r0 = r - r % br, c0 = c - c % bc;
    for (let i = r0; i < r0 + br; i++) for (let j = c0; j < c0 + bc; j++) used.add(g[i][j]);
    const out = [];
    for (let v = 1; v <= n; v++) if (!used.has(v)) out.push(v);
    return out;
  }
  // number of solutions, stopping at `limit`
  function countSolutions(g0, limit = 2) {
    const n = g0.length, g = g0.map(r => r.slice());
    const go = () => {
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) {
        let total = 0;
        for (const v of cands(g, n, r, c)) { g[r][c] = v; total += go(); g[r][c] = 0; if (total >= limit) return total; }
        return total;
      }
      return 1;
    };
    return go();
  }
  function solve(g0) {
    const n = g0.length, g = g0.map(r => r.slice());
    const go = () => {
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) {
        for (const v of cands(g, n, r, c)) { g[r][c] = v; if (go()) return true; g[r][c] = 0; }
        return false;
      }
      return true;
    };
    return go() ? g : null;
  }
  // a full grid that follows the rules (every row, column and box has 1..n once)
  function validFull(g) {
    const n = g.length, [br, bc] = BOX(n), want = Array.from({length: n}, (_, i) => i + 1).join();
    const ok = a => a.slice().sort((x, y) => x - y).join() === want;
    for (let i = 0; i < n; i++) { if (!ok(g[i]) || !ok(g.map(r => r[i]))) return false; }
    for (let r0 = 0; r0 < n; r0 += br) for (let c0 = 0; c0 < n; c0 += bc) {
      const a = []; for (let i = r0; i < r0 + br; i++) for (let j = c0; j < c0 + bc; j++) a.push(g[i][j]);
      if (!ok(a)) return false;
    }
    return true;
  }
  function makeSudoku(n, seed) {
    if (seed <= 1) return {puz: BOOK[n].puz.map(r => r.slice()), sol: BOOK[n].sol.map(r => r.slice()), n};
    const r = LPQ.rng(seed * 7919 + n * 104729), sol = Array.from({length: n}, () => Array(n).fill(0));
    const fill = () => {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!sol[i][j]) {
        for (const v of LPQ.shuffle(cands(sol, n, i, j), r)) { sol[i][j] = v; if (fill()) return true; }
        sol[i][j] = 0; return false;
      }
      return true;
    };
    fill();
    const puz = sol.map(row => row.slice());
    let blanks = 0;
    for (const k of LPQ.shuffle(Array.from({length: n * n}, (_, i) => i), r)) {
      if (blanks >= BLANKS[n]) break;
      const i = Math.floor(k / n), j = k % n, v = puz[i][j];
      puz[i][j] = 0;
      if (countSolutions(puz) !== 1) puz[i][j] = v; else blanks++;
    }
    return {puz, sol, n};
  }

  LPQ.register({
    id: "sudoku", group: "puzzles", hero: "dino", bolt: true,
    css: `.sdk-wrap{max-width:440px}
.sdk-grid{display:grid;gap:0;border:4px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--ink);width:100%;max-width:100%;touch-action:manipulation;user-select:none}
.sdk-grid button{aspect-ratio:1;min-height:44px;min-width:0;border:0;margin:0;padding:3px;border-radius:0;background:var(--panel);color:var(--ink);font-weight:700;font-size:clamp(20px,6vw,30px);font-family:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer}
.sdk-grid button img{width:86%;height:86%;object-fit:contain;pointer-events:none}
.sdk-grid button.giv{background:var(--gold-soft);cursor:default}
.sdk-grid button.me{color:var(--purple)}
.sdk-grid button.sel{outline:4px solid var(--pink);outline-offset:-4px;position:relative;z-index:1}
.sdk-grid button.peer:not(.giv):not(.sel){background:var(--soft)}
.sdk-grid button.bad{background:var(--bad-bg);color:var(--bad);outline:3px solid var(--bad);outline-offset:-3px}
.sdk-grid button:focus-visible{outline:4px solid var(--purple);outline-offset:-4px;z-index:2}
.sdk-pick{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.sdk-pick button{min-width:52px;min-height:52px;border:3px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font-weight:700;font-size:22px;font-family:inherit;padding:2px 6px;display:flex;align-items:center;gap:4px;cursor:pointer}
.sdk-pick button img{width:36px;height:36px;object-fit:contain;pointer-events:none}
.sdk-pick button:disabled{opacity:.45;cursor:default}
.sdk-pick button.sdk-erase{font-size:16px}
.sdk-legend{display:flex;flex-wrap:wrap;gap:6px 14px;margin:6px 0 12px;font-weight:700;font-size:15px}
.sdk-legend span{display:flex;align-items:center;gap:4px}
.sdk-legend img{width:30px;height:30px;object-fit:contain}`,
    text: {
      en: {
        title: "Hero Sudoku", sub: "Each hero once in every row", side: "Lightning Dino loves a logic puzzle. Think it through, one square at a time!",
        lead: "Every row, every column and every thick-lined box must have each hero exactly once.",
        how: "Tap an empty square, then tap a hero below. The gold squares are already filled in.",
        easy: "Warm-up: 4 x 4", hard: "Challenge: 6 x 6", pics: "Pictures", letters: "Letters", newP: "New puzzle",
        bookP: "This is the puzzle from the book.",
        easyNote: "Uses only Piggy, Hodlnaut, the White Rabbit and Satoshi.",
        hardNote: "Uses all six heroes. The thick boxes are 2 rows tall and 3 columns wide.",
        tip: "Tip: look for a row or column that is missing just one hero!",
        pickFirst: "Tap an empty square first.", erase: "Clear",
        cell: (r, c) => `Row ${r}, column ${c}`, empty: "empty",
        letters4: ["P", "H", "R", "S"], letters6: ["P", "H", "R", "S", "T", "D"],
        allGood: "So far, so good! Keep going.",
        bad: n => n === 1 ? "1 square needs another look." : `${n} squares need another look.`,
        badWhy: "They are marked in red. Remember: each hero only once in every row, column and box. Wrong guesses are how puzzlers learn!",
        solved: "You solved it!", solvedWhy: "Every row, column and box has each hero exactly once. Real puzzle power!"
      },
      da: {
        title: "Helte-sudoku", sub: "Hver helt én gang i hver række", side: "Lightning Dino elsker logikopgaver. Tænk dig om, ét felt ad gangen!",
        lead: "Hver række, hver kolonne og hver boks med tyk kant skal have hver helt præcis én gang.",
        how: "Tryk på et tomt felt, og tryk så på en helt nedenunder. De gyldne felter er udfyldt på forhånd.",
        easy: "Opvarmning: 4 x 4", hard: "Udfordring: 6 x 6", pics: "Billeder", letters: "Bogstaver", newP: "Ny opgave",
        bookP: "Det er opgaven fra bogen.",
        easyNote: "Bruger kun Piggy, Hodlnaut, Kaninen og Satoshi.",
        hardNote: "Bruger alle seks helte. De tykke bokse er 2 rækker høje og 3 kolonner brede.",
        tip: "Tip: kig efter en række eller kolonne, hvor der kun mangler én helt!",
        pickFirst: "Tryk først på et tomt felt.", erase: "Slet",
        cell: (r, c) => `Række ${r}, kolonne ${c}`, empty: "tomt",
        letters4: ["P", "H", "K", "S"], letters6: ["P", "H", "K", "S", "T", "D"],
        allGood: "Indtil videre er alt rigtigt! Bliv ved.",
        bad: n => n === 1 ? "1 felt skal kigges på igen." : `${n} felter skal kigges på igen.`,
        badWhy: "De er markeret med rødt. Husk: hver helt kun én gang i hver række, kolonne og boks. Det er sådan, man lærer at løse opgaver!",
        solved: "Du løste den!", solvedWhy: "Hver række, kolonne og boks har hver helt præcis én gang. Stærkt tænkt!"
      },
      de: {
        title: "Helden-Sudoku", sub: "Jeder Held einmal in jeder Reihe", side: "Lightning Dino liebt Logikrätsel. Denk gut nach, ein Feld nach dem anderen!",
        lead: "In jeder Reihe, jeder Spalte und jedem dick umrandeten Kasten muss jeder Held genau einmal vorkommen.",
        how: "Tippe auf ein leeres Feld und dann unten auf einen Helden. Die goldenen Felder sind schon ausgefüllt.",
        easy: "Zum Start: 4 x 4", hard: "Für Profis: 6 x 6", pics: "Bilder", letters: "Buchstaben", newP: "Neues Rätsel",
        bookP: "Das ist das Rätsel aus dem Buch.",
        easyNote: "Nur mit Piggy, Hodlnaut, dem Weißen Kaninchen und Satoshi.",
        hardNote: "Mit allen sechs Helden. Die dicken Kästen sind 2 Reihen hoch und 3 Spalten breit.",
        tip: "Tipp: Such eine Reihe oder Spalte, in der nur ein Held fehlt!",
        pickFirst: "Tippe zuerst auf ein leeres Feld.", erase: "Löschen",
        cell: (r, c) => `Reihe ${r}, Spalte ${c}`, empty: "leer",
        letters4: ["P", "H", "K", "S"], letters6: ["P", "H", "K", "S", "T", "D"],
        allGood: "Bis jetzt ist alles richtig! Weiter so.",
        bad: n => n === 1 ? "1 Feld solltest du dir noch mal ansehen." : `${n} Felder solltest du dir noch mal ansehen.`,
        badWhy: "Sie sind rot markiert. Denk dran: jeder Held nur einmal in jeder Reihe, Spalte und jedem Kasten. Aus Fehlern lernt man, und so wirst du zum Rätselprofi!",
        solved: "Du hast es gelöst!", solvedWhy: "In jeder Reihe, Spalte und jedem Kasten ist jeder Held genau einmal. Super nachgedacht!"
      },
      es: {
        title: "Sudoku de héroes", sub: "Cada héroe una vez en cada fila", side: "A Lightning Dino le encantan los acertijos de lógica. ¡Piénsalo bien, casilla por casilla!",
        lead: "Cada fila, cada columna y cada recuadro grueso debe tener a cada héroe una sola vez.",
        how: "Toca una casilla vacía y luego toca un héroe de abajo. Las casillas doradas ya están llenas.",
        easy: "Fácil: 4 x 4", hard: "Desafío: 6 x 6", pics: "Dibujos", letters: "Letras", newP: "Nuevo sudoku",
        bookP: "Este es el sudoku del libro.",
        easyNote: "Usa solo a Piggy, Hodlnaut, el Conejo Blanco y Satoshi.",
        hardNote: "Usa a los seis héroes. Los recuadros gruesos tienen 2 filas de alto y 3 columnas de ancho.",
        tip: "Truco: ¡busca una fila o columna a la que solo le falte un héroe!",
        pickFirst: "Primero toca una casilla vacía.", erase: "Borrar",
        cell: (r, c) => `Fila ${r}, columna ${c}`, empty: "vacía",
        letters4: ["P", "H", "C", "S"], letters6: ["P", "H", "C", "S", "T", "D"],
        allGood: "¡De momento, todo bien! Sigue así.",
        bad: n => n === 1 ? "Revisa otra vez 1 casilla." : `Revisa otra vez ${n} casillas.`,
        badWhy: "Están marcadas en rojo. Recuerda: cada héroe solo una vez en cada fila, columna y recuadro. ¡Equivocarse es parte de aprender!",
        solved: "¡Lo resolviste!", solvedWhy: "Cada fila, columna y recuadro tiene a cada héroe una sola vez. ¡Qué buena cabeza!"
      }
    },
    init: () => ({mode: "easy", show: "pics", seed: {easy: 1, hard: 1}, key: null, grid: null, sel: null, checked: false, solved: {}, saved: {}}),
    puzzle(ctx) {
      const s = ctx.s, n = s.mode === "easy" ? 4 : 6, seed = s.seed[s.mode], key = s.mode + "-" + seed;
      if (!this._cache || this._cache.key !== key) this._cache = {key, p: makeSudoku(n, seed)};
      if (s.key !== key) {   // a new puzzle, or back to the other size: keep that size's work if it is the same puzzle
        const sv = (s.saved || {})[s.mode];
        s.grid = sv && sv.key === key ? sv.grid : this._cache.p.puz.map(r => r.slice());
        s.key = key; s.sel = null; s.checked = false;
      }
      return this._cache.p;
    },
    sym(ctx, n, v, cls) {
      const L = ctx.L, key = ICONS[n][v - 1], letter = L["letters" + n][v - 1];
      return ctx.s.show === "pics" ? ctx.hero(key, "hero", cls) : ctx.esc(letter);
    },
    render(ctx) {
      const {L, G, esc, s} = ctx, p = this.puzzle(ctx), n = p.n, [br, bc] = BOX(n);
      const letters = L["letters" + n], filled = s.grid.every(r => r.every(Boolean));
      const solved = filled && validFull(s.grid);
      if (solved) { s.solved[s.mode] = true; ctx.award(); }
      const sr = s.sel === null ? -1 : Math.floor(s.sel / n), sc = s.sel === null ? -1 : s.sel % n;
      const name = v => `${ctx.names[ICONS[n][v - 1]]} (${letters[v - 1]})`;
      let cells = "", wrong = 0;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const i = r * n + c, v = s.grid[r][c], giv = !!p.puz[r][c];
        const bad = s.checked && v && !giv && v !== p.sol[r][c];
        if (bad) wrong++;
        const peer = s.sel !== null && (r === sr || c === sc || (Math.floor(r / br) === Math.floor(sr / br) && Math.floor(c / bc) === Math.floor(sc / bc)));
        const bw = `border-right:${c === n - 1 ? 0 : (c + 1) % bc ? 1 : 4}px solid var(--ink);border-bottom:${r === n - 1 ? 0 : (r + 1) % br ? 1 : 4}px solid var(--ink)`;
        cells += `<button data-act="cell" data-i="${i}" class="${giv ? "giv" : "me"}${s.sel === i ? " sel" : ""}${peer ? " peer" : ""}${bad ? " bad" : ""}" style="${bw}" aria-label="${esc(L.cell(r + 1, c + 1))}: ${esc(v ? name(v) : L.empty)}"${giv ? ` aria-disabled="true"` : ""}${s.sel === i ? ` aria-pressed="true"` : ""}>${v ? this.sym(ctx, n, v) : ""}</button>`;
      }
      const canPick = s.sel !== null && !p.puz[sr][sc] && !solved;
      const picker = Array.from({length: n}, (_, k) => `<button data-act="put" data-v="${k + 1}" aria-label="${esc(name(k + 1))}"${canPick ? "" : " disabled"}>${s.show === "pics" ? ctx.hero(ICONS[n][k]) : ""}${esc(letters[k])}</button>`).join("")
        + `<button class="sdk-erase" data-act="put" data-v="0"${canPick ? "" : " disabled"}>${esc(L.erase)}</button>`;
      const legend = ICONS[n].map((k, j) => `<span>${ctx.hero(k)}${esc(ctx.names[k])} = ${esc(letters[j])}</span>`).join("");
      let fb = "";
      if (solved) fb = ctx.fb(true, L.solved, L.solvedWhy);
      else if (s.checked) fb = wrong ? ctx.fb(false, L.bad(wrong), L.badWhy) : ctx.fb(true, L.allGood, L.tip);
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)} ${esc(L.how)}</p>
        <div class="row" style="margin-bottom:10px"><div class="seg"><button data-act="mode" data-v="easy" aria-pressed="${s.mode === "easy"}">${esc(L.easy)}</button><button data-act="mode" data-v="hard" aria-pressed="${s.mode === "hard"}">${esc(L.hard)}</button></div>
        <div class="seg"><button data-act="show" data-v="pics" aria-pressed="${s.show === "pics"}">${esc(L.pics)}</button><button data-act="show" data-v="letters" aria-pressed="${s.show === "letters"}">${esc(L.letters)}</button></div></div>
        <p class="muted">${esc(s.mode === "easy" ? L.easyNote : L.hardNote)}${s.seed[s.mode] <= 1 ? " " + esc(L.bookP) : ""}</p>
        <div class="sdk-legend">${legend}</div>
        <div class="sdk-wrap"><div class="sdk-grid" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${cells}</div>
        <div class="sdk-pick" role="group">${picker}</div>
        ${s.sel === null && !solved ? `<p class="muted">${esc(L.pickFirst)}</p>` : ""}
        ${fb}
        <div class="row">${solved ? "" : `<button class="btn go" data-act="check">${esc(G.check)}</button>`}<button class="btn" data-act="new">${esc(L.newP)}</button><button class="btn small" data-act="clear">${esc(G.reset)}</button></div></div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, p = this.puzzle(ctx), n = p.n;
      if (act === "mode") {
        const m = el.dataset.v === "hard" ? "hard" : "easy";
        if (m !== s.mode) { s.saved = s.saved || {}; s.saved[s.mode] = {key: s.key, grid: s.grid}; s.mode = m; this.puzzle(ctx); }
      }
      else if (act === "show") s.show = el.dataset.v === "letters" ? "letters" : "pics";
      else if (act === "new") { s.seed[s.mode]++; this.puzzle(ctx); }
      else if (act === "clear") { s.grid = p.puz.map(r => r.slice()); s.sel = null; s.checked = false; }
      else if (act === "check") s.checked = true;
      else if (act === "cell") {
        const i = +el.dataset.i;
        if (p.puz[Math.floor(i / n)][i % n]) { s.sel = null; return; }   // givens are locked
        s.sel = i;
      } else if (act === "put") {
        if (s.sel === null) return;
        const r = Math.floor(s.sel / n), c = s.sel % n, v = +el.dataset.v;
        if (p.puz[r][c] || v < 0 || v > n || (s.grid.every(row => row.every(Boolean)) && validFull(s.grid))) return;
        s.grid[r][c] = v; s.checked = false;
      } else return false;
    },
    key(e, ctx) {
      const tg = e.target && e.target.tagName;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tg || "") || (e.target && e.target.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return;   // e.g. typing a nym
      const s = ctx.s, p = this.puzzle(ctx), n = p.n;
      const moves = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]};
      if (s.sel === null) {   // the first arrow press picks the first empty square
        if (!moves[e.key]) return;
        e.preventDefault && e.preventDefault();
        s.sel = p.puz.flat().findIndex(v => !v); return true;
      }
      let r = Math.floor(s.sel / n), c = s.sel % n;
      if (moves[e.key]) {
        e.preventDefault && e.preventDefault();
        do { r = (r + moves[e.key][0] + n) % n; c = (c + moves[e.key][1] + n) % n; } while (p.puz[r][c] && !(r * n + c === s.sel));
        s.sel = r * n + c; return true;
      }
      if (p.puz[r][c] || (s.grid.every(row => row.every(Boolean)) && validFull(s.grid))) return;   // givens and a solved grid stay put
      const letters = ctx.L["letters" + n], k = String(e.key || "").toUpperCase();
      let v = letters.indexOf(k) + 1;
      if (!v && /^[1-9]$/.test(k) && +k <= n) v = +k;
      if (["BACKSPACE", "DELETE", "0"].includes(k)) v = 0; else if (!v) return;
      s.grid[r][c] = v; s.checked = false; return true;
    },
    makeSudoku, countSolutions, solve, validFull, BOOK, ICONS
  });
})();
