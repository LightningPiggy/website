/* Word Search (book pages "Word Search: Easy" and "Word Search: Brain-Buster"). New grid every time. */
(function () {
  const ALL8 = [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, -1], [-1, 1]];
  // Rude and offensive words, in the four languages, that the letters of a grid must never spell, in any direction.
  // Written in ROT13 (A is N, B is O...), so the words themselves aren't in the page. The printed book uses the same list.
  const NEVER = ("ABAPR AHGGR AHQR ANMV ARTEB ARTRE AVT CBBC CBEA CBYYN CEVPX CHFFL CHGB CHGN CNGGRE CNRQB CNXV CRAQRWB " +
    "CRAR CRAVF CREXRE CRQB CVAPUR CVF CVWN CVX CVZZRY ENCR EØI FCNFG FCNM FCVP FINAF FNH FPUJHPU FPURVF " +
    "FPUYNZCR FRZRA FUVG FVQN FXVQ FYHG FYNT GHEQ GJNG GRGN GVG IBGMR IRETN JNAX JVPUF MBEEN NAHF NEFPU NEFR " +
    "NFF OBBO OBYYR ONFGNEQ OVGPU PBAB PBBA PBPX PBWBA PENC PHAG PHYB PHZ PNOEBA PNPN PNTN PUBPUB PUVATN " +
    "PUVAX QLXR QNZA QVPX SBGMR SBYYN SHPX SHX SNT SVFFR SVPX TBBX TRVY UBER UBZB UHER URVY UVGYRE WBQR XANYQ " +
    "XARC XHFFR XNANXR XNPX XVXR XVYY XXX YBEG YHQRE ZBATB ZHFPUV ZHSS ZNEVPN ZNZBA ZVREQN")
    .replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 52) % 26 + 65)).split(" ");
  const spells = (g, w) => {
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g.length; x++) if (g[y][x] === w[0])
      for (const [dx, dy] of ALL8) if ([...w].every((ch, i) => (g[y + dy * i] || [])[x + dx * i] === ch)) return true;
    return false;
  };
  function makeWS(words, n, dirs, filler, seed) {
    for (let attempt = 0; attempt < 80; attempt++) {
      const r = LPQ.rng(seed + attempt * 7919), g = Array.from({length: n}, () => Array(n).fill("")), placed = {};
      let ok = true;
      for (const w of [...words].sort((a, b) => b.length - a.length)) {
        let done = false;
        for (let tries = 0; tries < 400 && !done; tries++) {
          const [dx, dy] = dirs[Math.floor(r() * dirs.length)], x = Math.floor(r() * n), y = Math.floor(r() * n);
          const ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1);
          if (ex < 0 || ey < 0 || ex >= n || ey >= n) continue;
          if ([...w].every((ch, i) => !g[y + dy * i][x + dx * i] || g[y + dy * i][x + dx * i] === ch)) {
            [...w].forEach((ch, i) => { g[y + dy * i][x + dx * i] = ch; }); placed[w] = [x, y, ex, ey]; done = true;
          }
        }
        if (!done) { ok = false; break; }
      }
      if (!ok) continue;
      for (const row of g) for (let i = 0; i < n; i++) if (!row[i]) row[i] = filler[Math.floor(r() * filler.length)];
      if (NEVER.some(w => spells(g, w))) continue;
      const count = w => { let c = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx, dy] of ALL8) { if ([...w].every((ch, i) => (g[y + dy * i] || [])[x + dx * i] === ch)) c++; } return w === [...w].reverse().join("") ? c / 2 : c; };
      if (words.every(w => count(w) === 1)) return {g: g.map(r => r.join("")), placed, n};
    }
    return null;
  }
  LPQ.register({
    id: "words", group: "puzzles", hero: "rabbit",
    css: `.ws{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:20px;align-items:start}
.wgrid{display:grid;gap:3px;background:var(--soft);padding:8px;border-radius:16px;border:3px solid var(--line);touch-action:manipulation;user-select:none}
.wgrid button{aspect-ratio:1;border:0;border-radius:8px;background:var(--panel);font-weight:700;font-size:clamp(14px,2.2vw,21px);padding:0;min-height:0}
.wgrid button.sel{background:var(--gold);color:#1e1630;outline:3px solid var(--purple)}
.wgrid button.found{background:var(--pink);color:#fff}
.wlist{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px;font-weight:700}
.wlist li.got{text-decoration:line-through;color:var(--muted)}
@media(max-width:860px){.ws{grid-template-columns:minmax(0,1fr)}}`,
    text: {
      en: {
        title: "Word Search", sub: "Find the hidden words", side: "The White Rabbit knows every tunnel. Can you find every word?",
        lead: "Tap the first letter of a word, then its last letter.", easy: "Easy", tricky: "Brain-buster", newP: "New puzzle",
        wEasy: "Words go across or down.", wTricky: "Words go any way, even backwards!", done: "You found them all!",
        easyW: ["PIGGY", "SATS", "SAVE", "OWL", "RABBIT", "BOLT", "ZAP", "COIN", "NYM", "MAP"],
        hardW: ["LIGHTNING", "BITCOIN", "HODLNAUT", "SATOSHI", "TOROGOZ", "PANTHER", "WALLET", "NOSTR", "PIGLET", "SAVINGS", "PRIVACY", "FREEDOM"],
        filler: "ABCDEFGHIJKLMNOPRSTUVWY"
      },
      da: {
        title: "Ordjagt", sub: "Find de skjulte ord", side: "Den Hvide Kanin kender alle tunneler. Kan du finde alle ordene?",
        lead: "Tryk på det første bogstav i et ord og derefter på det sidste.", easy: "Let", tricky: "Hjernevrider", newP: "Ny opgave",
        wEasy: "Ordene står vandret eller lodret.", wTricky: "Ordene kan stå alle veje, også baglæns!", done: "Du fandt dem alle!",
        easyW: ["GRIS", "SATS", "SPAR", "UGLE", "KANIN", "LYN", "ZAP", "KAT", "NYM", "KORT"],
        hardW: ["LYNET", "BITCOIN", "HODLNAUT", "SATOSHI", "TOROGOZ", "PANTER", "TEGNEBOG", "NOSTR", "PIGLET", "OPSPARING", "FRIHED", "PRIVATLIV"],
        filler: "ABDEFGHIJKLMNOPRSTUVYÆØÅ"
      },
      de: {
        title: "Suchrätsel", sub: "Finde die versteckten Wörter", side: "Das Weiße Kaninchen kennt jeden Tunnel. Findest du alle Wörter?",
        lead: "Tippe auf den ersten Buchstaben eines Wortes und dann auf den letzten.", easy: "Leicht", tricky: "Kopfnuss", newP: "Neues Rätsel",
        wEasy: "Die Wörter stehen waagerecht oder senkrecht.", wTricky: "Die Wörter können in alle Richtungen laufen, sogar rückwärts!", done: "Du hast alle gefunden!",
        easyW: ["SCHWEIN", "SATS", "SPAREN", "EULE", "KANINCHEN", "BLITZ", "ZAP", "KATZE", "NYM", "KARTE"],
        hardW: ["GEWITTER", "BITCOIN", "HODLNAUT", "SATOSHI", "TOROGOZ", "PANTHER", "WALLET", "NOSTR", "PIGLET", "ERSPARNIS", "GEHEIMNIS", "FREIHEIT"],
        filler: "ABCDEFGHIJKLMNOPRSTUVWZ"
      },
      es: {
        title: "Sopa de letras", sub: "Encuentra las palabras escondidas", side: "El Conejo Blanco conoce todos los túneles. ¿Puedes encontrar todas las palabras?",
        lead: "Toca la primera letra de una palabra y luego la última.", easy: "Fácil", tricky: "Reto de genios", newP: "Nueva sopa",
        wEasy: "Las palabras van en horizontal o en vertical.", wTricky: "¡Las palabras van en cualquier dirección, hasta al revés!", done: "¡Las encontraste todas!",
        easyW: ["CERDO", "SATS", "AHORRA", "BUHO", "CONEJO", "RAYO", "ZAP", "MONEDA", "NYM", "MAPA"],
        hardW: ["RELAMPAGO", "BITCOIN", "HODLNAUT", "SATOSHI", "TOROGOZ", "PANTERA", "MONEDERO", "NOSTR", "PIGLET", "AHORROS", "PRIVACIDAD", "LIBERTAD"],
        filler: "ABCDEFGHIJLMNOPRSTUVZ"
      }
    },
    init: () => ({mode: "easy", seed: 1, found: [], start: null, key: null, done: {}}),
    puzzle(ctx) {
      const s = ctx.s, L = ctx.L, easy = s.mode === "easy", key = ctx.lang + s.mode + s.seed;
      if (!this._cache || this._cache.key !== key) {
        this._cache = {key, p: makeWS(easy ? L.easyW : L.hardW, easy ? 10 : 12, easy ? [[1, 0], [0, 1]] : ALL8, L.filler, 1000 + s.seed * 104729 + (easy ? 0 : 31))};
      }
      if (s.key !== key) { s.key = key; s.found = []; s.start = null; }
      return this._cache.p;
    },
    render(ctx) {
      const {L, esc, s} = ctx, p = this.puzzle(ctx), n = p.n, words = Object.keys(p.placed);
      const cells = new Set();
      for (const w of s.found) { const [x, y, ex, ey] = p.placed[w], dx = Math.sign(ex - x), dy = Math.sign(ey - y); for (let i = 0; i < w.length; i++) cells.add((y + dy * i) * n + x + dx * i); }
      const done = s.found.length === words.length;
      if (done) { s.done[s.mode] = true; ctx.award(); }
      const grid = p.g.join("").split("").map((ch, i) => `<button data-act="cell" data-i="${i}" class="${cells.has(i) ? "found" : ""}${s.start === i ? " sel" : ""}" aria-label="${esc(ch)}, ${Math.floor(i / n) + 1}-${i % n + 1}">${esc(ch)}</button>`).join("");
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)} ${esc(s.mode === "easy" ? L.wEasy : L.wTricky)}</p>
        <div class="ws"><div class="wgrid" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${grid}</div>
        <div><div class="row" style="margin-bottom:14px"><div class="seg"><button data-act="mode" data-v="easy" aria-pressed="${s.mode === "easy"}">${esc(L.easy)}</button><button data-act="mode" data-v="tricky" aria-pressed="${s.mode === "tricky"}">${esc(L.tricky)}</button></div>
        <button class="btn small" data-act="new">${esc(L.newP)}</button></div>
        <ul class="wlist">${words.sort().map(w => `<li class="${s.found.includes(w) ? "got" : ""}">${esc(w)}</li>`).join("")}</ul>
        ${done ? ctx.fb(true, L.done, "") : ""}</div></div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s;
      if (act === "mode") { s.mode = el.dataset.v; s.seed = 1; }
      else if (act === "new") s.seed++;
      else if (act === "cell") {
        const p = this.puzzle(ctx), n = p.n, i = +el.dataset.i;
        if (s.start === null) { s.start = i; return; }
        const a = s.start; s.start = null;
        if (a === i) return;
        const ax = a % n, ay = Math.floor(a / n), bx = i % n, by = Math.floor(i / n);
        for (const [w, [x, y, ex, ey]] of Object.entries(p.placed))
          if (!s.found.includes(w) && ((x === ax && y === ay && ex === bx && ey === by) || (x === bx && y === by && ex === ax && ey === ay))) s.found.push(w);
      } else return false;
    },
    makeWS,
    never: NEVER
  });
})();
