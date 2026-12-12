/* Piglet Treasure Map (book page "Piglet Treasure Map"): find the hidden Piglets, then answer the map questions */
(function () {
  // Book data (generator/book.py): columns A-H across the top, rows 1-8 down the side (row 1 at the top).
  const N = 8;
  const TREES = ["A1", "B1", "A2", "G6", "H6", "G7", "C8", "D8", "H1"];
  const MOUNT = ["E1", "F1", "F2"];
  const ITEMS = {E5: "hole", G2: "satoshi", D3: "hodlnaut", B7: "rabbit", H8: "chest"};
  const PIGLETS = ["C2", "F4", "A5", "E7"];
  const COLS = "ABCDEFGH";
  const code = (c, r) => COLS[c] + (r + 1);
  const colOf = k => COLS.indexOf(k[0]), rowOf = k => +k.slice(1) - 1;
  const ALL = Array.from({length: N * N}, (_, i) => code(i % N, Math.floor(i / N)));
  // squares where a bonus Piglet may hide: nothing else drawn there
  const FREE = ALL.filter(k => !TREES.includes(k) && !MOUNT.includes(k) && !ITEMS[k]);
  // seed 0 = the book's Piglets; other seeds = 4 different free squares
  const piglets = seed => seed ? LPQ.shuffle(FREE, LPQ.rng(seed * 7919 + 13)).slice(0, 4) : PIGLETS.slice();
  // Questions 2-6 of the book page. kind "sq" = the options are squares, "who" = hero keys, "n" = numbers.
  const QS = [
    {kind: "sq", opts: ["D3", "E5", "E3"], ans: "E5"},
    {kind: "who", opts: ["hodlnaut", "satoshi", "rabbit"], ans: "satoshi"},
    {kind: "who", opts: ["satoshi", "rabbit", "hodlnaut"], ans: "hodlnaut"},
    {kind: "n", opts: [8, 9, 10], ans: TREES.length},
    {kind: "sq", opts: ["H1", "H8", "A8"], ans: "H8"}
  ];
  // walk on the map: up = towards row 1
  const walk = (from, up, left) => code(colOf(from) - left, rowOf(from) - up);

  const tree = (x, y) => `<rect x="${x + .43}" y="${y + .55}" width=".14" height=".37" fill="#8B5A2B" stroke="#1e1630" stroke-width=".04"/><circle cx="${x + .5}" cy="${y + .4}" r=".29" fill="#4CAF50" stroke="#1e1630" stroke-width=".04"/>`;
  const mount = (x, y) => `<path d="M${x + .1} ${y + .85}L${x + .5} ${y + .1}L${x + .9} ${y + .85}Z" fill="#A79BB8" stroke="#1e1630" stroke-width=".04" stroke-linejoin="round"/><path d="M${x + .38} ${y + .32}L${x + .5} ${y + .1}L${x + .62} ${y + .32}Z" fill="#fff"/>`;
  const hole = (x, y) => `<ellipse cx="${x + .5}" cy="${y + .52}" rx=".38" ry=".23" fill="#2A1D12" stroke="#1e1630" stroke-width=".04"/>`;
  const chest = (x, y) => `<rect x="${x + .15}" y="${y + .35}" width=".7" height=".45" rx=".05" fill="#B8742A" stroke="#1e1630" stroke-width=".04"/><path d="M${x + .15} ${y + .5}H${x + .85}" stroke="#1e1630" stroke-width=".03"/><rect x="${x + .42}" y="${y + .45}" width=".16" height=".14" fill="#FFD700" stroke="#1e1630" stroke-width=".03"/>`;
  function mapSvg() {
    let g = `<rect x="0" y="0" width="8" height="8" fill="#F6E7C1"/>`;
    // the river, as in the book (converted from the PDF's upward y axis)
    g += `<path d="M0 4.96C2.4 3.6 4 7.04 8 5.6" fill="none" stroke="#7CC6F2" stroke-width=".45" stroke-linecap="round"/>`;
    for (const k of TREES) g += tree(colOf(k), rowOf(k));
    for (const k of MOUNT) g += mount(colOf(k), rowOf(k));
    for (const [k, w] of Object.entries(ITEMS)) { if (w === "hole") g += hole(colOf(k), rowOf(k)); if (w === "chest") g += chest(colOf(k), rowOf(k)); }
    for (let i = 1; i < N; i++) g += `<path d="M${i} 0V8M0 ${i}H8" stroke="#8C7A5B" stroke-width=".025"/>`;
    return `<svg class="tm-svg" viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden="true">${g}</svg>`;
  }

  LPQ.register({
    id: "map", group: "puzzles", hero: "hodlnaut", bolt: true,
    css: `.tm-wrap{max-width:480px;margin:12px auto}
.tm-grid{display:grid;grid-template-columns:20px repeat(8,minmax(0,1fr));gap:0;touch-action:manipulation;user-select:none}
.tm-lab{display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--purple);font-size:15px;min-height:22px}
.tm-svg{grid-row:2/10;grid-column:2/10;width:100%;height:100%;display:block;border:3px solid #1e1630;border-radius:6px;box-sizing:border-box}
.tm-cell{aspect-ratio:1;min-width:0;min-height:0;border:0;background:transparent;padding:2px;margin:0;border-radius:6px;position:relative;cursor:pointer;display:flex;align-items:center;justify-content:center}
.tm-cell img{width:100%;height:100%;object-fit:contain;pointer-events:none}
.tm-cell:focus-visible{outline:3px solid var(--pink);outline-offset:-3px}
.tm-cell.tm-miss{box-shadow:inset 0 0 0 3px var(--bad);background:rgba(255,80,80,.18)}
.tm-cell.tm-got{box-shadow:inset 0 0 0 3px var(--good)}
.tm-cell.tm-tap{box-shadow:inset 0 0 0 3px var(--purple);background:rgba(155,64,255,.15)}
.tm-cell.tm-pig img{animation:tm-pop .4s ease-out}
@keyframes tm-pop{from{transform:scale(.3)}to{transform:scale(1)}}
.tm-find{font-size:22px;font-weight:700;text-align:center;margin:6px 0}
.tm-find b{display:inline-block;background:var(--gold);color:#1e1630;border-radius:10px;padding:2px 12px;margin-left:4px}
.tm-said{text-align:center;min-height:24px;margin:4px 0}
.tm-opts{grid-template-columns:repeat(auto-fit,minmax(min(100%,120px),1fr))}
.tm-opts .opt{text-align:center;font-weight:700}
@media (prefers-reduced-motion:reduce){.tm-cell.tm-pig img{animation:none}}`,
    text: {
      en: {
        title: "Piglet Treasure Map", sub: "Find the hidden Piglets", side: "Hodlnaut floats above the map with a lightning-bolt headlight. Can you find every Piglet?",
        lead: "In real life, Piglets are hidden treasure tags you can hunt for with the Lightning Piggy app. Some even hold real sats! Use the letters across the top and the numbers down the side to find each square. (C2 means column C, row 2.)",
        hunt: "Part 1: Find the hidden Piglets", huntLead: "Tap the square on the map.", find: "Find the Piglet in", found: (n, of) => `${n} of ${of} Piglets found`,
        got: k => `Found it! A Piglet was hiding in ${k}.`, gotWhy: "Letter first (across the top), then number (down the side).",
        miss: k => `That's square ${k}. Not there!`, missWhy: (c, r) => `Find column ${c} along the top, then go down to row ${r}.`,
        allFound: "You found all 4 Piglets!", qs: "Part 2: Map questions", qOf: (i, n) => `Question ${i} of ${n}`, next: "Next",
        tapped: k => `You tapped square ${k}.`, tapHint: "Tip: tap any square on the map to see its name.",
        tryAgain: "Not quite. Have another look at the map!",
        quiz: [
          ["Which square is the rabbit hole in?", "Go along the top to column E, then down to row 5. The dark hole is there."],
          ["Who is waiting for you in square G2?", "Column G, row 2: Satoshi the owl is waiting for you!"],
          ["Start at the rabbit hole. Go 2 squares up and 1 square left. Who do you meet?", "From the rabbit hole in E5, go up 2 to E3, then left 1 to D3. Hello, Hodlnaut!"],
          ["How many trees can you count on the map?", "There are 9 trees: A1, B1, H1, A2, G6, H6, G7, C8 and D8."],
          ["Which square is the treasure chest in?", "Column H, row 8: the bottom right corner. H1 is the tree at the top!"]],
        done: "Treasure hunter! You read the whole map.", bonus: "Hide new Piglets", bonusLead: "Want more? Tap the button to hide 4 new Piglets somewhere on the map.",
        things: {tree: "tree", mount: "mountain", hole: "rabbit hole", chest: "treasure chest"},
        tip: "Treasure hunting in real life? Always go with a grown-up, stay safe near roads and water, and never post where you live."
      },
      da: {
        title: "Piglet-skattekort", sub: "Find de skjulte Piglets", side: "Hodlnaut svæver over kortet med en lyn-pandelampe. Kan du finde alle Piglets?",
        lead: "I virkeligheden er Piglets skjulte skattemærker, du kan gå på jagt efter med Lightning Piggy-appen. Nogle indeholder endda rigtige sats! Brug bogstaverne foroven og tallene i siden til at finde hvert felt. (C2 betyder kolonne C, række 2.)",
        hunt: "Del 1: Find de skjulte Piglets", huntLead: "Tryk på feltet på kortet.", find: "Find den Piglet, der gemmer sig i", found: (n, of) => `${n} af ${of} Piglets fundet`,
        got: k => `Fundet! Der gemte sig en Piglet i ${k}.`, gotWhy: "Først bogstavet (foroven), så tallet (i siden).",
        miss: k => `Det er felt ${k}. Den er her ikke!`, missWhy: (c, r) => `Find kolonne ${c} foroven, og gå så ned til række ${r}.`,
        allFound: "Du fandt alle 4 Piglets!", qs: "Del 2: Spørgsmål om kortet", qOf: (i, n) => `Spørgsmål ${i} af ${n}`, next: "Næste",
        tapped: k => `Du trykkede på felt ${k}.`, tapHint: "Tip: tryk på et felt på kortet for at se, hvad det hedder.",
        tryAgain: "Ikke helt. Kig på kortet en gang til!",
        quiz: [
          ["Hvilket felt er kaninhullet i?", "Gå hen ad toppen til kolonne E og så ned til række 5. Der er det mørke hul."],
          ["Hvem venter på dig i felt G2?", "Kolonne G, række 2: uglen Satoshi venter på dig!"],
          ["Start ved kaninhullet. Gå 2 felter op og 1 felt til venstre. Hvem møder du?", "Fra kaninhullet i E5 går du 2 op til E3 og så 1 til venstre til D3. Hej, Hodlnaut!"],
          ["Hvor mange træer kan du tælle på kortet?", "Der er 9 træer: A1, B1, H1, A2, G6, H6, G7, C8 og D8."],
          ["Hvilket felt er skattekisten i?", "Kolonne H, række 8: nederste højre hjørne. H1 er træet øverst!"]],
        done: "Skattejæger! Du kan læse hele kortet.", bonus: "Skjul nye Piglets", bonusLead: "Vil du have mere? Tryk på knappen, så skjuler vi 4 nye Piglets et sted på kortet.",
        things: {tree: "træ", mount: "bjerg", hole: "kaninhul", chest: "skattekiste"},
        tip: "Skattejagt i virkeligheden? Tag altid en voksen med, pas på ved veje og vand, og del aldrig, hvor du bor."
      },
      de: {
        title: "Piglet-Schatzkarte", sub: "Finde die versteckten Piglets", side: "Hodlnaut schwebt mit einer Blitz-Stirnlampe über der Karte. Findest du alle Piglets?",
        lead: "Im echten Leben sind Piglets versteckte Schatz-Anhänger, die du mit der Lightning Piggy-App suchen kannst. Manche enthalten sogar echte Sats! Mit den Buchstaben oben und den Zahlen an der Seite findest du jedes Feld. (C2 heißt Spalte C, Reihe 2.)",
        hunt: "Teil 1: Finde die versteckten Piglets", huntLead: "Tippe auf das Feld auf der Karte.", find: "Finde das Piglet in", found: (n, of) => `${n} von ${of} Piglets gefunden`,
        got: k => `Gefunden! In ${k} hat sich ein Piglet versteckt.`, gotWhy: "Zuerst der Buchstabe (oben), dann die Zahl (an der Seite).",
        miss: k => `Das ist Feld ${k}. Da ist es nicht!`, missWhy: (c, r) => `Such oben die Spalte ${c} und geh dann runter bis zur Reihe ${r}.`,
        allFound: "Du hast alle 4 Piglets gefunden!", qs: "Teil 2: Fragen zur Karte", qOf: (i, n) => `Frage ${i} von ${n}`, next: "Weiter",
        tapped: k => `Du hast auf Feld ${k} getippt.`, tapHint: "Tipp: Tippe auf ein Feld der Karte, dann siehst du, wie es heißt.",
        tryAgain: "Nicht ganz. Schau noch mal auf die Karte!",
        quiz: [
          ["In welchem Feld ist der Kaninchenbau?", "Geh oben entlang bis zur Spalte E und dann runter bis zur Reihe 5. Dort ist das dunkle Loch."],
          ["Wer wartet im Feld G2 auf dich?", "Spalte G, Reihe 2: Die Eule Satoshi wartet auf dich!"],
          ["Starte am Kaninchenbau. Geh 2 Felder hoch und 1 Feld nach links. Wen triffst du?", "Vom Kaninchenbau in E5 gehst du 2 hoch bis E3 und dann 1 nach links bis D3. Hallo, Hodlnaut!"],
          ["Wie viele Bäume zählst du auf der Karte?", "Es sind 9 Bäume: A1, B1, H1, A2, G6, H6, G7, C8 und D8."],
          ["In welchem Feld ist die Schatzkiste?", "Spalte H, Reihe 8: die Ecke unten rechts. H1 ist der Baum ganz oben!"]],
        done: "Geschafft! Du kannst die ganze Karte lesen.", bonus: "Neue Piglets verstecken", bonusLead: "Lust auf mehr? Tippe auf den Knopf, dann verstecken wir 4 neue Piglets irgendwo auf der Karte.",
        things: {tree: "Baum", mount: "Berg", hole: "Kaninchenbau", chest: "Schatzkiste"},
        tip: "Schatzsuche in echt? Geh immer mit einem Erwachsenen, pass an Straßen und Wasser auf und poste nie, wo du wohnst."
      },
      es: {
        title: "El mapa del tesoro de los Piglets", sub: "Encuentra los Piglets escondidos", side: "Hodlnaut flota sobre el mapa con su linterna frontal con forma de rayo. ¿Puedes encontrar todos los Piglets?",
        lead: "En la vida real, los Piglets son etiquetas de tesoro escondidas que puedes buscar con la app de Lightning Piggy. ¡Algunas tienen sats de verdad! Usa las letras de arriba y los números de la izquierda para encontrar cada casilla. (C2 es la columna C, fila 2.)",
        hunt: "Parte 1: Encuentra los Piglets escondidos", huntLead: "Toca la casilla en el mapa.", find: "Encuentra el Piglet en", found: (n, of) => `${n} de ${of} Piglets encontrados`,
        got: k => `¡Lo encontraste! Había un Piglet escondido en ${k}.`, gotWhy: "Primero la letra (arriba), luego el número (a la izquierda).",
        miss: k => `Esa es la casilla ${k}. ¡No está ahí!`, missWhy: (c, r) => `Busca la columna ${c} arriba y luego baja hasta la fila ${r}.`,
        allFound: "¡Encontraste los 4 Piglets!", qs: "Parte 2: Preguntas sobre el mapa", qOf: (i, n) => `Pregunta ${i} de ${n}`, next: "Siguiente",
        tapped: k => `Tocaste la casilla ${k}.`, tapHint: "Consejo: toca cualquier casilla del mapa para ver su nombre.",
        tryAgain: "Esa no es. ¡Vuelve a mirar el mapa!",
        quiz: [
          ["¿En qué casilla está la madriguera?", "Ve por arriba hasta la columna E y luego baja hasta la fila 5. Ahí está el agujero oscuro."],
          ["¿Quién te espera en la casilla G2?", "Columna G, fila 2: ¡el búho Satoshi te está esperando!"],
          ["Empieza en la madriguera. Sube 2 casillas y ve 1 a la izquierda. ¿A quién encuentras?", "Desde la madriguera en E5 subes 2 hasta E3 y luego vas 1 a la izquierda hasta D3. ¡Hola, Hodlnaut!"],
          ["¿Cuántos árboles hay en el mapa?", "Hay 9 árboles: A1, B1, H1, A2, G6, H6, G7, C8 y D8."],
          ["¿En qué casilla está el cofre del tesoro?", "Columna H, fila 8: la esquina de abajo a la derecha. ¡H1 es el árbol de arriba!"]],
        done: "¡Lo lograste! Ya sabes leer todo el mapa.", bonus: "Esconder Piglets nuevos", bonusLead: "¿Quieres más? Toca el botón y esconderemos 4 Piglets nuevos en algún lugar del mapa.",
        things: {tree: "árbol", mount: "montaña", hole: "madriguera", chest: "cofre del tesoro"},
        tip: "¿Buscas tesoros de verdad? Ve siempre con un adulto, ten cuidado cerca de calles y agua, y nunca publiques dónde vives."
      }
    },
    init: () => ({seed: 0, found: [], miss: null, tapped: null, qi: 0, wrong: [], ok: false, results: [], quizDone: false}),
    render(ctx) {
      const {L, esc, s, names} = ctx, pigs = piglets(s.seed), hunting = s.found.length < pigs.length;
      const quizzing = !hunting && !s.quizDone, finished = !hunting && s.quizDone;
      if (finished) ctx.award();
      const target = hunting ? pigs[s.found.length] : null;
      const lastGot = s.found[s.found.length - 1];
      let cells = "";
      for (let r = 0; r < N; r++) {
        cells += `<div class="tm-lab" style="grid-row:${r + 2};grid-column:1">${r + 1}</div>`;
        for (let c = 0; c < N; c++) {
          const k = code(c, r), item = ITEMS[k], pig = s.found.includes(k);
          let inner = "", label = k;
          if (pig) { inner = ctx.hero("piggy"); label += ", Piglet"; }
          if (item && item !== "hole" && item !== "chest") { if (!pig) inner = ctx.hero(item); label += ", " + names[item]; }
          else if (item) label += ", " + L.things[item];
          if (TREES.includes(k)) label += ", " + L.things.tree;
          if (MOUNT.includes(k)) label += ", " + L.things.mount;
          const cls = ["tm-cell", pig ? "tm-pig" : "", s.miss === k ? "tm-miss" : "",quizzing && s.tapped === k ? "tm-tap" : "", hunting && pig && k === lastGot ? "tm-got" : ""].filter(Boolean).join(" ");
          cells += `<button type="button" class="${cls}" style="grid-row:${r + 2};grid-column:${c + 2}" data-act="cell" data-k="${k}" aria-label="${esc(label)}">${inner}</button>`;
        }
      }
      const top = `<div></div>` + [...COLS].map((ch, c) => `<div class="tm-lab" style="grid-row:1;grid-column:${c + 2}">${ch}</div>`).join("");
      const map = `<div class="tm-wrap"><div class="tm-grid">${top}${mapSvg()}${cells}</div></div>`;
      let body = "";
      if (hunting) {
        body = `<h3 class="sub">${esc(L.hunt)}</h3><p>${esc(L.huntLead)}</p><p class="tm-find">${esc(L.find)} <b>${esc(target)}</b></p>
          <p class="muted" style="text-align:center">${esc(L.found(s.found.length, pigs.length))}</p>${map}`;
        if (s.miss) body += ctx.fb(false, L.miss(s.miss), L.missWhy(target[0], target.slice(1)));
        else if (lastGot) body += ctx.fb(true, L.got(lastGot), L.gotWhy);
      } else if (quizzing) {
        const Q = QS[s.qi], [qText, why] = L.quiz[s.qi];
        const show = v => Q.kind === "who" ? names[v] : Q.kind === "n" ? ctx.num(v) : v;
        body = (s.qi === 0 && !s.seed ? ctx.fb(true, L.allFound, "") : "") + `<h3 class="sub">${esc(L.qs)}</h3>${ctx.dots(QS.length, s.results, s.qi)}
          <p class="muted">${esc(L.qOf(s.qi + 1, QS.length))}</p><p class="q">${esc(qText)}</p>
          <div class="opts tm-opts">${Q.opts.map((o, j) => {
            const right = o === Q.ans, cls = s.ok && right ? "right" : s.wrong.includes(j) ? "wrong" : "";
            return `<button class="opt ${cls}" data-act="pick" data-v="${j}" ${s.ok || s.wrong.includes(j) ? "disabled" : ""}>${esc(show(o))}</button>`;
          }).join("")}</div>`;
        if (s.ok) body += ctx.fb(true, ctx.G.right, why) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
        else if (s.wrong.length) body += ctx.fb(false, L.tryAgain, "");
        body += map + `<p class="tm-said">${esc(s.tapped ? L.tapped(s.tapped) : L.tapHint)}</p>`;
      } else {
        body = `<p class="score">${esc(L.done)}</p>${map}<p>${esc(L.bonusLead)}</p>
          <div class="row"><button class="btn go" data-act="bonus">${esc(L.bonus)}</button><button class="btn" data-act="again">${esc(ctx.G.again)}</button></div>`;
      }
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>${body}<div class="tip">${esc(L.tip)}</div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, pigs = piglets(s.seed);
      if (act === "cell") {
        const k = el.dataset.k;
        if (!ALL.includes(k)) return false;
        if (s.found.length < pigs.length) {
          if (k === pigs[s.found.length]) { s.found.push(k); s.miss = null; }
          else if (s.found.includes(k)) return false;
          else s.miss = k;
        } else if (!s.quizDone) s.tapped = k;
        else return false;
      } else if (act === "pick") {
        if (s.ok || s.found.length < pigs.length || s.quizDone) return false;
        const Q = QS[s.qi], j = +el.dataset.v;
        if (!(j >= 0 && j < Q.opts.length) || s.wrong.includes(j)) return false;
        if (Q.opts[j] === Q.ans) { s.ok = true; s.results.push(s.wrong.length === 0); }
        else s.wrong.push(j);
      } else if (act === "next") {
        if (!s.ok) return false;
        s.qi++; s.ok = false; s.wrong = []; s.tapped = null;
        if (s.qi >= QS.length) s.quizDone = true;
      } else if (act === "bonus") {
        if (!s.quizDone || s.found.length < pigs.length) return false;
        // new hidden Piglets; the questions are already done
        s.seed = (s.seed || 0) + 1; s.found = []; s.miss = null;
      } else if (act === "again") ctx.reset();
      else return false;
    },
    // exported for the test
    data: {N, TREES, MOUNT, ITEMS, PIGLETS, QS, FREE}, piglets, walk
  });
})();
