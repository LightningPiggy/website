/* Mazes (book pages "Down the Rabbit Hole" (easy, 8x9, seed 4) and "The Deep, Deep Tunnels" (hard, 16x19, seed 12)).
   The generator is the book's generator/puzzles.py make_maze, including Python's Mersenne Twister, so the
   first maze of each level is exactly the maze printed in the book. "New maze" uses fresh seeds. */
(function () {
  // Python-compatible random.Random(seed) for a non-negative int seed below 2^32: MT19937 + init_by_array.
  function pyRandom(seed) {
    const N = 624, mt = new Uint32Array(N);
    let idx = N;
    const initGen = s => { mt[0] = s >>> 0; for (let i = 1; i < N; i++) { const p = mt[i - 1] ^ (mt[i - 1] >>> 30); mt[i] = (Math.imul(1812433253, p) + i) >>> 0; } };
    const key = [seed >>> 0];
    initGen(19650218);
    let i = 1, j = 0;
    for (let k = Math.max(N, key.length); k; k--) {
      const p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ Math.imul(p, 1664525)) + key[j] + j) >>> 0;
      i++; j++;
      if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (let k = N - 1; k; k--) {
      const p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ Math.imul(p, 1566083941)) - i) >>> 0;
      i++;
      if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
    }
    mt[0] = 0x80000000;
    const u32 = () => {
      if (idx >= N) {
        for (let kk = 0; kk < N; kk++) {
          const y = (mt[kk] & 0x80000000) | (mt[(kk + 1) % N] & 0x7fffffff);
          mt[kk] = mt[(kk + 397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        idx = 0;
      }
      let y = mt[idx++];
      y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
      return y >>> 0;
    };
    const below = n => { const k = 32 - Math.clz32(n); let r; do { r = u32() >>> (32 - k); } while (r >= n); return r; };
    return {u32, choice: arr => arr[below(arr.length)]};
  }

  // Walls as bit masks of OPEN sides: N=1, E=2, S=4, W=8. Same walk order as puzzles.py (N, S, E, W).
  const BIT = {N: 1, E: 2, S: 4, W: 8}, OPP = {N: "S", S: "N", E: "W", W: "E"};
  const DIRS = [["N", 0, -1], ["S", 0, 1], ["E", 1, 0], ["W", -1, 0]], STEP = {N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0]};
  function makeMaze(cols, rows, seed) {
    const rnd = pyRandom(seed), open = Array(cols * rows).fill(0), seen = new Set([0]), stack = [[0, 0]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nbrs = DIRS.filter(([, dx, dy]) => x + dx >= 0 && x + dx < cols && y + dy >= 0 && y + dy < rows && !seen.has((y + dy) * cols + x + dx));
      if (!nbrs.length) { stack.pop(); continue; }
      const [k, dx, dy] = rnd.choice(nbrs), nx = x + dx, ny = y + dy;
      open[y * cols + x] |= BIT[k]; open[ny * cols + nx] |= BIT[OPP[k]];
      seen.add(ny * cols + nx); stack.push([nx, ny]);
    }
    return {cols, rows, open, seed};
  }
  const canGo = (m, i, d) => {
    if (!(m.open[i] & BIT[d])) return false;
    const x = i % m.cols + STEP[d][0], y = Math.floor(i / m.cols) + STEP[d][1];
    return x >= 0 && y >= 0 && x < m.cols && y < m.rows;
  };
  const go = (m, i, d) => i + STEP[d][0] + STEP[d][1] * m.cols;
  // shortest path (cell indices) from a to b, like solve_maze in puzzles.py
  function solve(m, a, b) {
    const prev = new Map([[a, -1]]), q = [a];
    while (q.length) { const c = q.shift(); if (c === b) break; for (const d of "NSEW") if (canGo(m, c, d)) { const n = go(m, c, d); if (!prev.has(n)) { prev.set(n, c); q.push(n); } } }
    if (!prev.has(b)) return null;
    const path = []; for (let c = b; c !== -1; c = prev.get(c)) path.push(c);
    return path.reverse();
  }

  const LEVELS = {easy: {cols: 8, rows: 9, book: 4}, hard: {cols: 16, rows: 19, book: 12}};
  const ARROW = {N: "↑", S: "↓", W: "←", E: "→"};
  const KEYS = {ArrowUp: "N", ArrowDown: "S", ArrowLeft: "W", ArrowRight: "E", w: "N", s: "S", a: "W", d: "E"};

  LPQ.register({
    id: "mazes", group: "puzzles", hero: "craig", bolt: true,
    css: `.mz{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:18px;align-items:start}
.mz-board{background:var(--gold-soft);border-radius:16px;padding:10px;max-width:100%;margin:0 auto;box-sizing:border-box}
.mz-board.easy{width:460px}.mz-board.hard{width:600px}
.mz-board svg{display:block;width:100%;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.mz-cell{fill:#fff;fill-opacity:0;pointer-events:all;cursor:pointer}
.mz-wall{stroke:var(--ink);stroke-linecap:round;fill:none;pointer-events:none}
.mz-trail{stroke:var(--pink);fill:none;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;opacity:.75}
.mz-help{stroke:var(--purple);fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1.5 2.5;pointer-events:none}
.mz-ends{display:flex;justify-content:space-between;align-items:center;gap:8px;font-family:"Luckiest Guy",cursive;font-size:18px;line-height:1.1;min-width:0}
.mz-ends img{width:46px;height:46px;object-fit:contain;flex:none}
.mz-ends .s{color:var(--pink)}.mz-ends .f{color:var(--purple);text-align:right}
.mz-ends .f small{display:block;font-family:Andika,sans-serif;font-size:14px;color:var(--muted)}
.mz-ends div{display:flex;align-items:center;gap:6px;min-width:0}
.mz-pad{display:grid;grid-template-columns:repeat(3,58px);grid-template-rows:repeat(3,58px);gap:6px;justify-content:center;margin:4px 0 14px}
.mz-pad .btn{padding:0;min-height:58px;font-size:28px;line-height:1}
.mz-side .row{margin-bottom:10px}
.mz-msg{min-height:1.4em;font-weight:700;color:var(--purple);text-align:center;margin:0 0 8px}
@media(max-width:760px){.mz{grid-template-columns:minmax(0,1fr)}.mz-side{max-width:420px;margin:0 auto;width:100%}}`,
    text: {
      en: {
        title: "Mazes", sub: "Guide Piggy through the tunnels", side: "Psst, I'm Craig! There are LOADS of ways through these tunnels. Trust me!",
        easy: "Easy", hard: "Hard", hEasy: "Down the Rabbit Hole", hHard: "The Deep, Deep Tunnels",
        leadEasy: "Help Lightning Piggy find his way through the rabbit hole to the Chamber of Answers.",
        leadHard: "The rabbit hole goes very deep indeed! Can you find the only path to the Chamber of Answers?",
        how: "Move Piggy with the arrow buttons, the arrow keys, or by tapping a square next to him. Piggy can't walk through walls!",
        craig: "Don't listen to Craig: there's only ONE way through!",
        book: "This is the maze from the book.", fresh: "A brand-new maze, just for you.",
        start: "START", finish: "FINISH", chamber: "Chamber of Answers",
        newM: "New maze", restart: "Start again", help: "Show the way", hideHelp: "Hide the way",
        dirs: {N: "Up", S: "Down", W: "Left", E: "Right"},
        bump: "Bonk! A wall is in the way. Try another tunnel.",
        far: "Tap a square next to Piggy, or further along a straight, open tunnel.",
        board: (r, c) => `Maze. Piggy is in row ${r}, column ${c}.`,
        won: "You reached the Chamber of Answers!",
        wonWhy: (steps, best) => steps === best ? `${steps} steps: that's the shortest way there!` :
          `You took ${steps} steps, and the shortest way is ${best}. Every dead end you tried helped you find the way!`,
        next: "Try a new maze, or switch level."
      },
      da: {
        title: "Labyrinter", sub: "Før Piggy gennem tunnelerne", side: "Psst, jeg er Craig! Der er MASSER af veje gennem tunnelerne. Stol på mig!",
        easy: "Let", hard: "Svær", hEasy: "Ned i kaninhullet", hHard: "De dybe, dybe tunneler",
        leadEasy: "Hjælp Lightning Piggy med at finde vej gennem kaninhullet til Svarenes Kammer.",
        leadHard: "Kaninhullet er meget, meget dybt! Kan du finde den eneste vej til Svarenes Kammer?",
        how: "Flyt Piggy med pileknapperne, piletasterne eller ved at trykke på et felt ved siden af ham. Piggy kan ikke gå gennem mure!",
        craig: "Lyt ikke til Craig: der er kun ÉN vej igennem!",
        book: "Det er labyrinten fra bogen.", fresh: "En helt ny labyrint, kun til dig.",
        start: "START", finish: "MÅL", chamber: "Svarenes Kammer",
        newM: "Ny labyrint", restart: "Start forfra", help: "Vis vejen", hideHelp: "Skjul vejen",
        dirs: {N: "Op", S: "Ned", W: "Venstre", E: "Højre"},
        bump: "Bonk! Der er en mur i vejen. Prøv en anden tunnel.",
        far: "Tryk på et felt ved siden af Piggy eller længere henne i en lige, åben tunnel.",
        board: (r, c) => `Labyrint. Piggy står i række ${r}, kolonne ${c}.`,
        won: "Du nåede frem til Svarenes Kammer!",
        wonWhy: (steps, best) => steps === best ? `${steps} skridt: det er den korteste vej!` :
          `Du brugte ${steps} skridt, og den korteste vej er ${best}. Hver blindgyde, du prøvede, hjalp dig med at finde vej!`,
        next: "Prøv en ny labyrint, eller skift sværhedsgrad."
      },
      de: {
        title: "Labyrinthe", sub: "Führe Piggy durch die Tunnel", side: "Psst, ich bin Craig! Es gibt JEDE MENGE Wege durch diese Tunnel. Glaub mir!",
        easy: "Leicht", hard: "Schwer", hEasy: "Ab in den Kaninchenbau", hHard: "Die tiefen, tiefen Tunnel",
        leadEasy: "Hilf Lightning Piggy, durch den Kaninchenbau den Weg zur Kammer der Antworten zu finden!",
        leadHard: "Der Kaninchenbau ist wirklich sehr tief! Findest du den einzigen Weg zur Kammer der Antworten?",
        how: "Bewege Piggy mit den Pfeil-Knöpfen, den Pfeiltasten oder indem du auf ein Feld neben ihm tippst. Piggy kann nicht durch Wände gehen!",
        craig: "Hör nicht auf Craig, es gibt nur EINEN Weg!",
        book: "Das ist das Labyrinth aus dem Buch.", fresh: "Ein ganz neues Labyrinth, nur für dich.",
        start: "START", finish: "ZIEL", chamber: "Kammer der Antworten",
        newM: "Neues Labyrinth", restart: "Neu anfangen", help: "Weg zeigen", hideHelp: "Weg ausblenden",
        dirs: {N: "Nach oben", S: "Nach unten", W: "Nach links", E: "Nach rechts"},
        bump: "Autsch! Da ist eine Wand im Weg. Probier einen anderen Tunnel.",
        far: "Tippe auf ein Feld direkt neben Piggy oder auf eins weiter weg in einem geraden, offenen Tunnel.",
        board: (r, c) => `Labyrinth. Piggy steht in Reihe ${r}, Spalte ${c}.`,
        won: "Du hast die Kammer der Antworten erreicht!",
        wonWhy: (steps, best) => steps === best ? `${steps} Schritte: Das ist der kürzeste Weg!` :
          `Du hast ${steps} Schritte gebraucht, und der kürzeste Weg ist ${best} Schritte lang. Jede Sackgasse, die du ausprobiert hast, hat dir geholfen, den Weg zu finden!`,
        next: "Probier ein neues Labyrinth oder wechsle die Stufe."
      },
      es: {
        title: "Laberintos", sub: "Guía a Piggy por los túneles", side: "Psst, ¡soy Craig! Hay MUCHÍSIMOS caminos por estos túneles. ¡Créeme!",
        easy: "Fácil", hard: "Difícil", hEasy: "Por la madriguera", hHard: "Los túneles profundos",
        leadEasy: "Ayuda a Lightning Piggy a cruzar la madriguera hasta la Cámara de las Respuestas.",
        leadHard: "¡La madriguera es profundísima! ¿Encuentras el único camino a la Cámara de las Respuestas?",
        how: "Mueve a Piggy con los botones de flecha, las flechas del teclado o tocando una casilla a su lado. ¡Piggy no puede atravesar paredes!",
        craig: "No le hagas caso a Craig: ¡solo hay UN camino!",
        book: "Este es el laberinto del libro.", fresh: "Un laberinto totalmente nuevo, solo para ti.",
        start: "SALIDA", finish: "META", chamber: "Cámara de las Respuestas",
        newM: "Nuevo laberinto", restart: "Empezar de nuevo", help: "Mostrar el camino", hideHelp: "Ocultar el camino",
        dirs: {N: "Arriba", S: "Abajo", W: "Izquierda", E: "Derecha"},
        bump: "¡Pum! Hay una pared en el camino. Prueba otro túnel.",
        far: "Toca una casilla al lado de Piggy, o una más lejos en un túnel recto y abierto.",
        board: (r, c) => `Laberinto. Piggy está en la fila ${r}, columna ${c}.`,
        won: "¡Llegaste a la Cámara de las Respuestas!",
        wonWhy: (steps, best) => steps === best ? `${steps} pasos: ¡es el camino más corto!` :
          `Diste ${steps} pasos, y el camino más corto es de ${best}. ¡Cada callejón sin salida que probaste te ayudó a encontrar el camino!`,
        next: "Prueba un laberinto nuevo o cambia de nivel."
      }
    },
    init: () => ({mode: "easy", seed: 4, nxt: {easy: 1001, hard: 1501}, pos: 0, trail: [0], steps: 0, msg: "", help: false, won: {}}),
    maze(ctx) {
      const s = ctx.s, lv = LEVELS[s.mode], key = s.mode + ":" + s.seed;
      if (!this._cache || this._cache.key !== key) this._cache = {key, m: makeMaze(lv.cols, lv.rows, s.seed)};
      return this._cache.m;
    },
    fresh(s) { s.pos = 0; s.trail = [0]; s.steps = 0; s.msg = ""; s.help = false; },
    // move one square; returns true if Piggy moved
    step(m, s, d) {
      if (!canGo(m, s.pos, d)) return false;
      const n = go(m, s.pos, d);
      if (s.trail.length > 1 && s.trail[s.trail.length - 2] === n) s.trail.pop(); else s.trail.push(n);
      s.pos = n; s.steps++;
      return true;
    },
    move(d, ctx) {
      const s = ctx.s, m = this.maze(ctx);
      s.msg = this.step(m, s, d) ? "" : "bump";
      this.check(ctx);
    },
    check(ctx) {
      const s = ctx.s, m = this.maze(ctx);
      if (s.pos === m.cols * m.rows - 1) { s.won[s.mode] = true; ctx.award(); }
    },
    render(ctx) {
      const {L, esc, s} = ctx, m = this.maze(ctx), {cols, rows} = m, end = cols * rows - 1, C = 10;
      const px = i => (i % cols) * C + C / 2, py = i => Math.floor(i / cols) * C + C / 2;
      const at = s.pos === end;
      let walls = "";
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const o = m.open[y * cols + x], x0 = x * C, y0 = y * C;
        if (!(o & BIT.N) && !(x === 0 && y === 0)) walls += `M${x0} ${y0}h${C}`;
        if (!(o & BIT.W)) walls += `M${x0} ${y0}v${C}`;
        if (y === rows - 1 && x !== cols - 1) walls += `M${x0} ${y0 + C}h${C}`;
        if (x === cols - 1) walls += `M${x0 + C} ${y0}v${C}`;
      }
      const line = path => path.map((c, i) => `${i ? "L" : "M"}${px(c)} ${py(c)}`).join("");
      const sol = s.help ? solve(m, 0, end) : null;
      const cells = Array.from({length: cols * rows}, (_, i) => `<rect class="mz-cell" data-act="cell" data-i="${i}" x="${(i % cols) * C}" y="${Math.floor(i / cols) * C}" width="${C}" height="${C}"></rect>`).join("");
      const lw = s.mode === "easy" ? 0.9 : 0.75, pig = C * 0.92;
      const svg = `<svg viewBox="-2 -2 ${cols * C + 4} ${rows * C + 4}" role="img" aria-label="${esc(L.board(Math.floor(s.pos / cols) + 1, s.pos % cols + 1))}">
        <rect x="${(cols - 1) * C + 1}" y="${(rows - 1) * C + 1}" width="${C - 2}" height="${C - 2}" rx="2" style="fill:var(--gold)"></rect>
        <path d="M${px(end)} ${py(end) - 3.4}l1 2.3 2.5.2-1.9 1.6.6 2.5-2.2-1.4-2.2 1.4.6-2.5-1.9-1.6 2.5-.2z" style="fill:var(--pink)"></path>
        ${sol ? `<path class="mz-help" d="${line(sol)}" stroke-width="1.1"></path>` : ""}
        ${s.trail.length > 1 ? `<path class="mz-trail" d="${line(s.trail)}" stroke-width="${C * 0.28}"></path>` : ""}
        <path class="mz-wall" d="${walls}" stroke-width="${lw}"></path>
        ${cells}
        <image href="img/hero/piggy.webp" x="${px(s.pos) - pig / 2}" y="${py(s.pos) - pig / 2}" width="${pig}" height="${pig}" style="pointer-events:none"></image>
      </svg>`;
      const pad = ["", "N", "", "W", "", "E", "", "S", ""].map(d => d ? `<button class="btn" data-act="move" data-d="${d}" data-focus="[data-d=${d}]" aria-label="${esc(L.dirs[d])}">${ARROW[d]}</button>` : "<span></span>").join("");
      const msg = s.msg === "bump" ? L.bump : s.msg === "far" ? L.far : "";
      const best = solve(m, 0, end).length - 1;
      const isBook = s.seed === LEVELS[s.mode].book;
      return `<h2>${esc(L.title)}</h2>
        <div class="row" style="margin-bottom:10px"><div class="seg"><button data-act="mode" data-v="easy" aria-pressed="${s.mode === "easy"}">${esc(L.easy)}</button><button data-act="mode" data-v="hard" aria-pressed="${s.mode === "hard"}">${esc(L.hard)}</button></div>
        <button class="btn small" data-act="new">${esc(L.newM)}</button></div>
        <h3 class="sub">${esc(s.mode === "easy" ? L.hEasy : L.hHard)}</h3>
        <p class="lead">${esc(s.mode === "easy" ? L.leadEasy : L.leadHard)} ${esc(L.how)}</p>
        ${s.mode === "hard" ? `<p class="tip">${esc(L.craig)}</p>` : ""}
        <div class="mz"><div class="mz-board ${s.mode}">
          <div class="mz-ends"><div class="s">${ctx.hero("piggy", "hero")}<span>${esc(L.start)}</span></div><span class="muted" style="font-family:Andika,sans-serif;font-size:14px;text-align:right">${esc(isBook ? L.book : L.fresh)}</span></div>
          ${svg}
          <div class="mz-ends"><span></span><div class="f"><span>${esc(L.chamber)}<small>${esc(L.finish)}</small></span>${ctx.hero("satoshi", "hero")}${ctx.hero("hal", "hero")}</div></div>
        </div>
        <div class="mz-side"><p class="mz-msg" aria-live="polite">${esc(msg)}</p>
          <div class="mz-pad">${pad}</div>
          <div class="row"><button class="btn small" data-act="help">${esc(s.help ? L.hideHelp : L.help)}</button><button class="btn small" data-act="restart">${esc(L.restart)}</button></div>
          ${at ? ctx.fb(true, L.won, `${L.wonWhy(ctx.num(s.steps), ctx.num(best))} ${L.next}`) : ""}
        </div></div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s;
      if (act === "mode") { if (s.mode === el.dataset.v) return false; s.mode = el.dataset.v; s.seed = LEVELS[s.mode].book; this.fresh(s); }
      else if (act === "new") {
        // a fresh seed per level that keeps counting up, so switching level and back never repeats a "new" maze
        if (!s.nxt) s.nxt = {easy: 1001, hard: 1501};
        s.seed = s.nxt[s.mode]++; this.fresh(s);
      }
      else if (act === "restart") this.fresh(s);
      else if (act === "help") s.help = !s.help;
      else if (act === "move") this.move(el.dataset.d, ctx);
      else if (act === "cell") {
        const m = this.maze(ctx), i = +el.dataset.i, cols = m.cols;
        if (!(i >= 0 && i < cols * m.rows) || i === s.pos) return false;
        const ax = s.pos % cols, ay = Math.floor(s.pos / cols), bx = i % cols, by = Math.floor(i / cols);
        if (ax !== bx && ay !== by) { s.msg = "far"; return; }
        const d = ax === bx ? (by < ay ? "N" : "S") : (bx < ax ? "W" : "E");
        // slide along a straight open tunnel; stop at the first wall
        let c = s.pos, ok = true;
        while (c !== i) { if (!canGo(m, c, d)) { ok = false; break; } c = go(m, c, d); }
        if (!ok) { s.msg = Math.abs(ax - bx) + Math.abs(ay - by) === 1 ? "bump" : "far"; return; }
        while (s.pos !== i) this.step(m, s, d);
        s.msg = ""; this.check(ctx);
      } else return false;
    },
    key(e, ctx) {
      const t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable) || e.altKey || e.ctrlKey || e.metaKey) return false;
      const d = KEYS[e.key] || KEYS[String(e.key || "").toLowerCase()];
      if (!d) return false;
      if (e.preventDefault) e.preventDefault();
      this.move(d, ctx);
      return true;
    },
    makeMaze, solve, pyRandom, LEVELS, BIT
  });
})();
