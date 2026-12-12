/* Dot-to-dot (book page "Dot-to-dot Piggy"): tap the dots in order, plus a harder lightning bolt. */
(function () {
  // The book's own 53 dots: page_dots() in generator/book.py traces Piggy's silhouette (1380 x 1800 px),
  // simplifies it, adds dots on long edges, drops crowded dots and starts at the top-most dot.
  const PIGGY = [[214, 9], [144, 18], [84, 65], [44, 165], [40, 299], [104, 341], [35, 492], [9, 638], [15, 780], [64, 912],
    [136, 995], [240, 1053], [142, 1207], [115, 1317], [124, 1400], [169, 1459], [262, 1478], [302, 1701], [374, 1775], [447, 1790],
    [546, 1779], [615, 1725], [633, 1655], [741, 1655], [767, 1737], [865, 1788], [988, 1777], [1068, 1699], [1108, 1482], [1215, 1452],
    [1255, 1371], [1228, 1209], [1188, 1129], [1130, 1058], [1214, 1017], [1283, 952], [1337, 861], [1364, 762], [1370, 633], [1357, 534],
    [1321, 420], [1277, 346], [1335, 223], [1337, 136], [1268, 22], [1196, 11], [1122, 40], [1032, 113], [890, 62], [739, 42],
    [561, 53], [376, 113], [312, 53]];
  // The harder picture: a lightning bolt. Its corners, with extra dots along every edge.
  const BOLT_CORNERS = [[650, 0], [120, 1010], [515, 1010], [300, 1800], [530, 1800], [1130, 670], [745, 670], [1080, 0]];
  function densify(corners, step) {
    const out = [];
    corners.forEach((p, i) => {
      const q = corners[(i + 1) % corners.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
      for (let k = 0; k < n; k++) out.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n)]);
    });
    return out;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1]); return l ? [v[0] / l, v[1] / l] : [0, 0]; }
  // The box a number takes up (centre x, y and half width, half height), in picture units.
  function labBox(i, c, font) { return [c[0], c[1], String(i + 1).length * 0.31 * font + 4, 0.4 * font + 4]; }
  // Where each number goes: just outside the outline, along the outward normal at that dot. If that spot
  // would touch another number, a dot or the outline, try turning either way (inside, as a last resort), then further out.
  function labels(pts, font, dotR) {
    const n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    const sgn = area > 0 ? 1 : -1;   // y points down: with a positive area, (dy, -dx) points outwards
    const placed = [];
    const clear = (i, c) => {
      const [x, y, hw, hh] = labBox(i, c, font);
      let gap = Infinity;
      for (const b of placed) gap = Math.min(gap, Math.max(Math.abs(x - b[0]) - hw - b[2], Math.abs(y - b[1]) - hh - b[3]));
      for (const p of pts) gap = Math.min(gap, Math.max(Math.abs(x - p[0]) - hw, Math.abs(y - p[1]) - hh) - dotR);
      for (let k = 0; k < n; k++) {   // the line the child will draw
        const a = pts[k], b = pts[(k + 1) % n], m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8);
        for (let t = 0; t <= m; t++) {
          const px = a[0] + (b[0] - a[0]) * t / m, py = a[1] + (b[1] - a[1]) * t / m;
          gap = Math.min(gap, Math.max(Math.abs(x - px) - hw, Math.abs(y - py) - hh) - dotR / 2);
        }
      }
      return gap;
    };
    return pts.map((p, i) => {
      const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      const n1 = norm([(p[1] - a[1]), -(p[0] - a[0])]), n2 = norm([(b[1] - p[1]), -(b[0] - p[0])]);
      let v = norm([n1[0] + n2[0], n1[1] + n2[1]]);
      if (!v[0] && !v[1]) v = n1;
      v = [sgn * v[0], sgn * v[1]];
      let best = null, bestGap = -Infinity;
      search: for (const off of [0.95, 1.2, 1.5]) for (const deg of [0, 25, -25, 50, -50, 75, -75, 100, -100, 130, -130, 155, -155, 180]) {
        const r = deg * Math.PI / 180, w = [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)];
        const c = [Math.round(p[0] + w[0] * font * off), Math.round(p[1] + w[1] * font * off)], g = clear(i, c);
        if (g > bestGap) { best = c; bestGap = g; }
        if (g >= 4) break search;
      }
      placed.push(labBox(i, best, font));
      return best;
    });
  }

  const PICS = {
    piggy: {pts: PIGGY, w: 1380, h: 1800, r: 15, font: 74, hit: 56, near: 95, fill: "var(--pink-soft)", ink: "var(--pink)",
      faint: "img/line/piggy.png", reveal: [0, 0, 1380, 1800]},
    bolt: {pts: densify(BOLT_CORNERS, 80), w: 1200, h: 1800, r: 15, font: 58, hit: 56, near: 96, fill: "var(--gold)", ink: "var(--purple)",
      faint: null, reveal: [-40, 1180, 320, 418]}
  };
  for (const p of Object.values(PICS)) {
    p.lab = labels(p.pts, p.font, p.r);
    // the view box: everything that is drawn, with a small margin, so the picture is as big as it can be
    const xs = [0, p.w, p.reveal[0], p.reveal[0] + p.reveal[2]], ys = [0, p.h, p.reveal[1], p.reveal[1] + p.reveal[3]];
    p.pts.forEach((q, i) => {
      xs.push(q[0] - p.hit, q[0] + p.hit); ys.push(q[1] - p.hit, q[1] + p.hit);
      const [x, y, hw, hh] = labBox(i, p.lab[i], p.font);
      xs.push(x - hw, x + hw); ys.push(y - hh, y + hh);
    });
    const x0 = Math.floor(Math.min(...xs)) - 8, y0 = Math.floor(Math.min(...ys)) - 8;
    p.vb = [x0, y0, Math.ceil(Math.max(...xs)) + 8 - x0, Math.ceil(Math.max(...ys)) + 8 - y0];
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  LPQ.register({
    id: "dots", group: "puzzles", hero: "piggy", bolt: true,
    css: `.dtd-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:4px 0 10px}
.dtd-count{font-weight:700;font-size:18px;color:var(--purple)}
.dtd-box{background:#fff;border:3px solid var(--line);border-radius:18px;padding:6px;max-width:560px;margin:0 auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.dtd-box svg{display:block;width:100%;height:auto;max-width:100%}
.dtd-dot{cursor:pointer;outline:none}
.dtd-dot .hit{fill:transparent}
.dtd-dot .pt{fill:#1e1630}
.dtd-dot text{fill:#1e1630;font-family:Andika,sans-serif;font-weight:700;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#fff;stroke-linejoin:round;pointer-events:none}
.dtd-dot.on .pt{fill:var(--pink)}
.dtd-dot.on text{fill:#9a8fb0}
.dtd-dot.next .ring{fill:none;stroke:var(--gold);stroke-width:10;animation:dtdPulse 1.2s ease-in-out infinite}
.dtd-dot.next.glow .ring{stroke:var(--pink);stroke-width:14}
.dtd-dot:focus-visible .hit{fill:rgba(124,58,237,.18);stroke:var(--purple);stroke-width:8}
.dtd-dot.wrong{animation:dtdShake .45s ease-in-out 2;transform-box:fill-box;transform-origin:center}
.dtd-dot.wrong .pt{fill:var(--bad)}
.dtd-line{fill:none;stroke-linecap:round;stroke-linejoin:round}
.dtd-pic{animation:dtdFade 1s ease-out both}
@keyframes dtdShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-30px)}75%{transform:translateX(30px)}}
@keyframes dtdPulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes dtdFade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.dtd-dot.wrong,.dtd-dot.next .ring,.dtd-pic{animation:none}}
.dtd-msg{background:var(--gold-soft);color:var(--ink);font-weight:700}
.dtd-oops{background:var(--pink-soft)}
.dtd-done{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.dtd-done img{width:90px;height:auto;flex:none}
.dtd-done>div{flex:1 1 200px;min-width:0}`,
    text: {
      en: {
        title: "Dot-to-dot", sub: "Join the dots to find a hero", side: "Who is hiding in the dots? Start at 1 and you'll find out!",
        h: "Dot-to-dot Piggy", lead: "Start at 1 and join the dots in order to find our hero. Tap dot 1, then 2, then 3...",
        pics: ["Piggy (53 dots)", "Lightning bolt (harder)"],
        leadBolt: "This one has even more dots. Start at 1 and keep going!",
        count: (a, n) => `${a} of ${n} dots`,
        start: "Tap dot 1 to start. It's the one with the gold ring.",
        next: n => `Well done! Now find dot ${n}.`,
        wrong: (j, n) => `That's dot ${j}. We need dot ${n} next. Look for the glowing ring!`,
        doneP: n => `You joined all ${n} dots and found Lightning Piggy!`,
        whyP: "Then colour him in, just like in the book! What colour will his lightning bolt be?",
        doneB: n => `You joined all ${n} dots and made a lightning bolt!`,
        whyB: "The Lightning Network makes bitcoin payments super fast, like a flash of lightning. That's how Lightning Piggy gets his sats!",
        tryBolt: "Try the lightning bolt", again: "Join them again", hint: "Show me the next dot",
        dot: n => `Dot ${n}`
      },
      da: {
        title: "Prik-til-prik", sub: "Forbind prikkerne, og find en helt", side: "Hvem gemmer sig i prikkerne? Start ved 1, så finder du ud af det!",
        h: "Prik-til-prik-Piggy", lead: "Start ved 1, og forbind prikkerne i rækkefølge for at finde vores helt. Tryk på prik 1, så 2, så 3...",
        pics: ["Piggy (53 prikker)", "Lyn (sværere)"],
        leadBolt: "Den her har endnu flere prikker. Start ved 1, og bliv ved!",
        count: (a, n) => `${a} af ${n} prikker`,
        start: "Tryk på prik 1 for at starte. Det er den med den gule ring.",
        next: n => `Godt gået! Find nu prik ${n}.`,
        wrong: (j, n) => `Det er prik ${j}. Nu skal vi finde prik ${n}. Kig efter den lysende ring!`,
        doneP: n => `Du forbandt alle ${n} prikker og fandt Lightning Piggy!`,
        whyP: "Farvelæg ham bagefter, ligesom i bogen! Hvilken farve skal hans lyn have?",
        doneB: n => `Du forbandt alle ${n} prikker og lavede et lyn!`,
        whyB: "Lightning-netværket gør bitcoin-betalinger lynhurtige, ligesom et lynglimt. Sådan får Lightning Piggy sine sats!",
        tryBolt: "Prøv lynet", again: "Forbind dem igen", hint: "Vis mig den næste prik",
        dot: n => `Prik ${n}`
      },
      de: {
        title: "Punkt-zu-Punkt", sub: "Verbinde die Punkte und finde einen Helden", side: "Wer versteckt sich in den Punkten? Fang bei 1 an, dann findest du es heraus!",
        h: "Punkt-zu-Punkt-Piggy", lead: "Fang bei 1 an und verbinde die Punkte der Reihe nach. Wer kommt heraus? Tippe auf Punkt 1, dann 2, dann 3...",
        pics: ["Piggy (53 Punkte)", "Blitz (schwerer)"],
        leadBolt: "Hier gibt es noch mehr Punkte. Fang bei 1 an und mach immer weiter!",
        count: (a, n) => `${a} von ${n} Punkten`,
        start: "Tippe auf Punkt 1, um anzufangen. Das ist der mit dem goldenen Ring.",
        next: n => `Super gemacht! Jetzt suchst du Punkt ${n}.`,
        wrong: (j, n) => `Das ist Punkt ${j}. Als Nächstes brauchen wir Punkt ${n}. Such den leuchtenden Ring!`,
        doneP: n => `Du hast alle ${n} Punkte verbunden und Lightning Piggy gefunden!`,
        whyP: "Jetzt kannst du ihn ausmalen, genau wie im Buch! Welche Farbe bekommt sein Blitz?",
        doneB: n => `Du hast alle ${n} Punkte verbunden und einen Blitz gezeichnet!`,
        whyB: "Das Lightning-Netzwerk macht Bitcoin-Zahlungen superschnell, wie ein Blitz. So bekommt Lightning Piggy seine Sats!",
        tryBolt: "Probier den Blitz", again: "Noch einmal verbinden", hint: "Zeig mir den nächsten Punkt",
        dot: n => `Punkt ${n}`
      },
      es: {
        title: "Punto a punto", sub: "Une los puntos y descubre a un héroe", side: "¿Quién se esconde en los puntos? ¡Empieza en el 1 y lo descubrirás!",
        h: "Piggy punto a punto", lead: "Empieza en el 1 y une los puntos en orden para descubrir a nuestro héroe. Toca el punto 1, luego el 2, luego el 3...",
        pics: ["Piggy (53 puntos)", "Rayo (más difícil)"],
        leadBolt: "Este tiene todavía más puntos. ¡Empieza en el 1 y sigue adelante!",
        count: (a, n) => `${a} de ${n} puntos`,
        start: "Toca el punto 1 para empezar. Es el que tiene el círculo dorado.",
        next: n => `¡Muy bien! Ahora busca el punto ${n}.`,
        wrong: (j, n) => `Ese es el punto ${j}. Ahora necesitamos el punto ${n}. ¡Busca el círculo que brilla!`,
        doneP: n => `¡Uniste los ${n} puntos y descubriste a Lightning Piggy!`,
        whyP: "¡Ahora coloréalo, igual que en el libro! ¿De qué color será su rayo?",
        doneB: n => `¡Uniste los ${n} puntos y dibujaste un rayo!`,
        whyB: "La red Lightning hace que los pagos con bitcoin sean superrápidos, como un rayo. ¡Así consigue Lightning Piggy sus sats!",
        tryBolt: "Prueba el rayo", again: "Únelos otra vez", hint: "Muéstrame el siguiente punto",
        dot: n => `Punto ${n}`
      }
    },
    init: () => ({pic: "piggy", joined: 0, wrong: null, glow: false, misses: 0, finished: {}, keep: {}}),
    render(ctx) {
      const {L, esc, s} = ctx;
      if (!PICS[s.pic]) Object.assign(s, this.init());   // a state from an older version of this quest
      const P = PICS[s.pic], n = P.pts.length, done = s.joined >= n;
      if (done) { s.finished[s.pic] = true; ctx.award(); }
      const vb = P.vb.join(" ");
      const line = s.joined > 1 ? `<${done ? "polygon" : "polyline"} class="dtd-line" points="${P.pts.slice(0, s.joined).map(p => p.join(",")).join(" ")}" style="stroke:${P.ink};stroke-width:${P.r * 1.1}${done ? `;fill:${P.fill}` : ""}"/>` : "";
      const faint = P.faint ? `<image href="${P.faint}" x="0" y="0" width="${P.w}" height="${P.h}" opacity="${done ? 0.5 : 0.15}" preserveAspectRatio="xMidYMid meet"/>` : "";
      const [rx, ry, rw, rh] = P.reveal;
      const pic = done ? `<image class="dtd-pic" href="img/hero/piggy.webp" x="${rx}" y="${ry}" width="${rw}" height="${rh}" preserveAspectRatio="xMidYMid meet"/>` : "";
      // joined dots first, then the rest, and the next dot last, so it is on top where tap areas overlap.
      // The next dot also has a bigger tap area (still smaller than P.near, so it never covers a far-away dot's centre).
      const order = [...P.pts.keys()].sort((a, b) => rank(a) - rank(b));
      function rank(i) { return i === s.joined ? 2 : i < s.joined ? 0 : 1; }
      const dots = done ? "" : order.map(i => {
        const [x, y] = P.pts[i], [lx, ly] = P.lab[i];
        const cls = ["dtd-dot", i < s.joined ? "on" : "", i === s.joined ? "next" : "", i === s.joined && s.glow ? "glow" : "", i === s.wrong ? "wrong" : ""].filter(Boolean).join(" ");
        return `<g class="${cls}" data-act="dot" data-i="${i}" tabindex="${i === s.joined ? 0 : -1}" role="button" aria-label="${esc(L.dot(i + 1))}">
<circle class="hit" cx="${x}" cy="${y}" r="${i === s.joined ? P.hit * 1.5 : P.hit}"/>${i === s.joined ? `<circle class="ring" cx="${x}" cy="${y}" r="${P.r * 2.6}"/>` : ""}<circle class="pt" cx="${x}" cy="${y}" r="${P.r}"/>
<text x="${lx}" y="${ly}" style="font-size:${P.font}px;stroke-width:${P.font * 0.22}px">${i + 1}</text></g>`;
      }).join("");
      let msg;
      if (done) msg = `<div class="dtd-done">${ctx.hero("piggy")}<div>${ctx.fb(true, s.pic === "piggy" ? L.doneP(n) : L.doneB(n), s.pic === "piggy" ? L.whyP : L.whyB)}</div></div>
        <div class="row">${s.pic === "piggy" ? `<button class="btn go" data-act="pic" data-v="bolt">${esc(L.tryBolt)}</button>` : ""}<button class="btn" data-act="again">${esc(L.again)}</button></div>`;
      else if (s.wrong !== null) msg = `<p class="feedback dtd-msg dtd-oops" role="status">${esc(L.wrong(s.wrong + 1, s.joined + 1))}</p>`;
      else msg = `<p class="feedback dtd-msg" role="status">${esc(s.joined ? L.next(s.joined + 1) : L.start)}</p>`;
      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(s.pic === "piggy" ? L.lead : L.leadBolt)}</p>
        <div class="dtd-top"><div class="seg">${["piggy", "bolt"].map((k, i) => `<button data-act="pic" data-v="${k}" aria-pressed="${s.pic === k}">${esc(L.pics[i])}</button>`).join("")}</div>
        <span class="dtd-count">${esc(L.count(Math.min(s.joined, n), n))}</span></div>
        <div class="dtd-box"><svg viewBox="${vb}" role="group" aria-label="${esc(L.h)}">${faint}${line}${pic}${dots}</svg></div>
        ${msg}${done ? "" : `<div class="row"><button class="btn small" data-act="hint">${esc(L.hint)}</button><button class="btn small" data-act="again">${esc(ctx.G.reset)}</button></div>`}`;
    },
    // a tap on dot i. Returns true when it joined a dot.
    tap(ctx, i) {
      const s = ctx.s, P = PICS[s.pic], n = P.pts.length;
      if (s.joined >= n || !(i >= 0 && i < n)) return false;
      if (i < s.joined) { s.wrong = null; return false; }       // an old dot: no harm, just ignore it
      // a tap that lands on a dot right next to the one we want counts too: fingers are big, dots are small
      if (i === s.joined || dist(P.pts[i], P.pts[s.joined]) <= P.near) { s.joined++; s.wrong = null; s.glow = false; return true; }
      s.wrong = i; s.glow = true; s.misses++;
      return false;
    },
    click(act, el, ctx) {
      const s = ctx.s;
      if (act === "dot") this.tap(ctx, +el.dataset.i);
      else if (act === "pic") {
        // each picture keeps its own progress, so a slip on the other button never loses the dots joined so far
        const v = el.dataset.v;
        if (PICS[v] && s.pic !== v) { s.keep = s.keep || {}; s.keep[s.pic] = s.joined; s.pic = v; s.joined = s.keep[v] || 0; s.wrong = null; s.glow = false; }
      }
      else if (act === "again") { s.joined = 0; s.wrong = null; s.glow = false; }
      else if (act === "hint") { s.glow = true; s.wrong = null; }
      else return false;
    },
    key(e, ctx) {
      const t = e.target;
      if (t && t.dataset && t.dataset.act === "dot" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault(); this.tap(ctx, +t.dataset.i); this._focus = true; return true;
      }
    },
    mount(root) {
      if (!this._focus) return;
      this._focus = false;
      const nx = root.querySelector(".dtd-dot.next");
      if (nx && nx.focus) nx.focus();
    },
    PICS, densify, labels, labBox
  });
})();
