/* Spot the 7 Differences (book page "Spot the 7 Differences", DIFFS and draw_scene in generator/book.py) */
(function () {
  // Same scene and the same 7 differences as the book. Book coordinates are fractions of the picture,
  // measured from the bottom-left (PDF style); the SVG below flips y.
  const DIFFS = [
    ["sun", 0.85, 0.80], ["cloud", 0.52, 0.90], ["small tree", 0.05, 0.47], ["coin", 0.80, 0.08],
    ["bolt", 0.33, 0.78], ["tree", 0.90, 0.58], ["flower", 0.66, 0.18]];
  const R = [48, 52, 52, 48, 48, 52, 48];   // tap-zone radius (viewBox units): >= 44px across even when the picture is only ~280px wide
  const W = 600, H = 358, N = DIFFS.length;   // same shape as the book page picture (523 x 313 pt)
  const C = {ink: "#1E1630", gold: "#FFD700", orange: "#FF9F1C", green: "#4CAF50", pink: "#FF2D95", blue: "#2EA8FF", trunk: "#8B5A2B"};
  const X = f => +(W * f).toFixed(1), Y = f => +(H * (1 - f)).toFixed(1), n1 = v => +v.toFixed(1);
  const BOLT = [[0.62, 1.0], [0.12, 0.42], [0.46, 0.42], [0.32, 0.0], [0.9, 0.6], [0.55, 0.6], [0.78, 1.0]];

  const bolt = (fx, fy, fh) => {
    const h = fh * H, w = h * 0.7, x = X(fx), y = Y(fy);
    return `<path d="M${BOLT.map(([bx, by]) => `${n1(x + bx * w - w / 2)} ${n1(y - (by * h - h / 2))}`).join("L")}Z" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
  };
  const cloud = (fx, fy, fs) => {
    const s = fs * W, x = X(fx), y = Y(fy);
    return [[-0.5, 0, 0.35], [0, 0.15, 0.48], [0.5, 0, 0.35]].map(([dx, dy, r]) =>
      `<circle cx="${n1(x + dx * s)}" cy="${n1(y - dy * s)}" r="${n1(r * s)}" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>`).join("") +
      `<rect x="${n1(x - 0.5 * s)}" y="${n1(y + 0.03 * s)}" width="${n1(s)}" height="${n1(0.3 * s)}" fill="#fff"/>` +
      `<line x1="${n1(x - 0.5 * s)}" y1="${n1(y + 0.35 * s)}" x2="${n1(x + 0.5 * s)}" y2="${n1(y + 0.35 * s)}" stroke="${C.ink}" stroke-width="1.5"/>`;
  };
  const tree = (fx, fy, fs, canopy) => {
    const s = fs * H, x = X(fx), y = Y(fy);
    return `<rect x="${n1(x - s * 0.1)}" y="${n1(y - s * 0.6)}" width="${n1(s * 0.2)}" height="${n1(s * 0.6)}" fill="${C.trunk}" stroke="${C.ink}" stroke-width="1.5"/>` +
      `<circle cx="${x}" cy="${n1(y - s * 0.85)}" r="${n1(s * 0.42)}" fill="${canopy}" stroke="${C.ink}" stroke-width="1.5"/>`;
  };
  const flower = (fx, fy, fs, col) => {
    const s = fs * H, x = X(fx), y = Y(fy);
    let out = `<line x1="${x}" y1="${y}" x2="${x}" y2="${n1(y - s)}" stroke="${C.ink}" stroke-width="1.4"/>`;
    for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; out += `<circle cx="${n1(x + Math.cos(a) * s * 0.25)}" cy="${n1(y - s - Math.sin(a) * s * 0.25)}" r="${n1(s * 0.18)}" fill="${col}" stroke="${C.ink}" stroke-width="1.4"/>`; }
    return out + `<circle cx="${x}" cy="${n1(y - s)}" r="${n1(s * 0.15)}" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.4"/>`;
  };
  const coin = (fx, fy, fr) => { const r = fr * H, x = X(fx), y = Y(fy);
    return `<circle cx="${x}" cy="${y}" r="${n1(r)}" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${n1(r * 0.78)}" fill="none" stroke="${C.ink}" stroke-width="1.2"/>`; };
  // hero picture placed like hero_img(c, key, x, y, w, h): box from bottom-left corner, picture fitted inside
  const hero = (key, fx, fy, fw, fh) => `<image href="img/hero/${key}.webp" x="${X(fx)}" y="${Y(fy + fh)}" width="${X(fw)}" height="${n1(fh * H)}" preserveAspectRatio="xMidYMid meet" pointer-events="none"/>`;

  // The scene, drawn exactly like draw_scene() in book.py. variant 0 = picture A (original), 1 = picture B (changed).
  function scene(variant) {
    const v0 = variant === 0;
    let g = "";
    g += `<circle cx="${X(0.85)}" cy="${Y(0.80)}" r="${n1(H * 0.09)}" fill="${v0 ? C.gold : C.orange}" stroke="${C.ink}" stroke-width="1.6" data-part="sun"/>`;
    g += cloud(0.22, 0.86, 0.13);
    if (v0) g += `<g data-part="cloud">${cloud(0.52, 0.88, 0.11)}</g>`;
    g += bolt(0.12, 0.66, 0.14);
    if (!v0) g += `<g data-part="bolt">${bolt(0.33, 0.78, 0.12)}</g>`;
    g += `<g data-part="tree">${tree(0.9, 0.26, 0.38, v0 ? C.green : C.pink)}</g>`;
    if (v0) g += `<g data-part="small tree">${tree(0.05, 0.26, 0.3, C.green)}</g>`;
    g += hero("piggy", 0.38, 0.10, 0.26, 0.62);
    g += hero("rabbit", 0.08, 0.10, 0.2, 0.5);
    g += hero("torogoz", 0.64, 0.48, 0.16, 0.32);
    [0.32, 0.36, 0.72, 0.80].forEach((cx, i) => { if (!v0 && i === 3) return; g += i === 3 ? `<g data-part="coin">${coin(cx, 0.08, 0.04)}</g>` : coin(cx, 0.08, 0.04); });
    if (v0) g += `<g data-part="flower">${flower(0.66, 0.1, 0.09, C.pink)}</g>`;
    g += flower(0.27, 0.1, 0.09, C.blue);
    return g;
  }

  function picture(pic, ctx) {
    const {s, L, esc} = ctx, id = `spclip${pic}`;
    let out = `<svg class="spot-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(pic === "a" ? L.picA : L.picB)}">
<defs><clipPath id="${id}"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#${id})"><rect width="${W}" height="${H}" fill="#CFEAFF"/><rect y="${n1(H * 0.7)}" width="${W}" height="${n1(H * 0.3)}" fill="#8ED46B"/></g>
${scene(pic === "a" ? 0 : 1)}
<rect width="${W}" height="${H}" rx="14" fill="transparent" stroke="${C.ink}" stroke-width="2" data-act="miss" data-pic="${pic}"/>`;
    DIFFS.forEach(([, fx, fy], i) => {
      const found = s.found.includes(i);
      out += `<circle class="spot-zone" cx="${X(fx)}" cy="${Y(fy)}" r="${R[i]}" fill="transparent" data-act="find" data-i="${i}" data-pic="${pic}" tabindex="0" role="button" aria-label="${esc(found ? L.diffs[i] : L.spotHere)}"/>`;
      if (found) out += `<circle class="spot-ring" cx="${X(fx)}" cy="${Y(fy)}" r="${R[i] - 4}" fill="none" stroke="#E53935" stroke-width="6" pointer-events="none"/>`;
      else if (s.hint === i && pic === "b") out += `<circle class="spot-hint" cx="${X(fx)}" cy="${Y(fy)}" r="${R[i] + 6}" fill="none" stroke="${C.pink}" stroke-width="5" stroke-dasharray="12 9" pointer-events="none"/>`;
    });
    return out + `</svg>`;
  }

  LPQ.register({
    id: "spot", group: "puzzles", hero: "penguin", bolt: true,
    css: `.spot-pics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}
.spot-pics figure{margin:0;min-width:0}
.spot-pics figcaption{font-weight:700;color:var(--purple);margin-bottom:4px}
.spot-svg{display:block;width:100%;max-width:100%;height:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.spot-zone{cursor:pointer;outline:none}
.spot-zone:focus-visible{stroke:var(--purple);stroke-width:5;stroke-dasharray:8 6}
.spot-svg [data-act="miss"]{cursor:pointer}
.spot-hint{animation:spotpulse 1s ease-in-out infinite alternate}
@keyframes spotpulse{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.spot-hint{animation:none}}
.spot-count{font-size:22px;font-weight:700;margin:6px 0}
.spot-list{margin:6px 0 12px;padding-left:22px}
.spot-list li{margin:3px 0}
@media(max-width:700px){.spot-pics{grid-template-columns:minmax(0,1fr)}}`,
    text: {
      en: {
        title: "Spot the 7 Differences", sub: "Look closely!", side: "Lightning Penguin has very sharp eyes. Can you find all 7 changes too?",
        h: "Spot the 7 Differences", lead: "These two pictures look the same... but they're not! Tap each difference you find. You can tap it in either picture.",
        picA: "Picture A", picB: "Picture B", spotHere: "A spot in the picture",
        count: (n, t) => `${n} of ${t} found`,
        found: "Well spotted!", miss: "Not there.", missWhy: "Keep looking! Compare one small part of both pictures at a time.",
        already: "You already found that one!",
        hint: "Need a hint?", hintWhy: "Look at the dashed pink circle in picture B.",
        done: "You found all 7 differences!", doneWhy: "Brilliant spotting! Here they all are:",
        diffs: ["The sun is orange.", "A cloud is missing.", "The small tree by the rabbit is gone.", "A coin is missing.",
          "There is an extra lightning bolt.", "The big tree is pink.", "The pink flower is gone."]
      },
      da: {
        title: "Find de 7 forskelle", sub: "Kig godt efter!", side: "Lightning Penguin har meget skarpe øjne. Kan du også finde alle 7 ændringer?",
        h: "Find de 7 forskelle", lead: "De to billeder ser ens ud... men det er de ikke! Tryk på hver forskel, du finder. Du kan trykke i det ene eller det andet billede.",
        picA: "Billede A", picB: "Billede B", spotHere: "Et sted i billedet",
        count: (n, t) => `${n} af ${t} fundet`,
        found: "Godt set!", miss: "Ikke der.", missWhy: "Bliv ved med at kigge! Sammenlign et lille stykke af begge billeder ad gangen.",
        already: "Den har du allerede fundet!",
        hint: "Brug for et tip?", hintWhy: "Kig på den stiplede lyserøde ring i billede B.",
        done: "Du fandt alle 7 forskelle!", doneWhy: "Sikke skarpe øjne! Her er de alle sammen:",
        diffs: ["Solen er orange.", "En sky mangler.", "Det lille træ ved kaninen er væk.", "En mønt mangler.",
          "Der er et ekstra lyn.", "Det store træ er lyserødt.", "Den lyserøde blomst er væk."]
      },
      de: {
        title: "Finde die 7 Unterschiede", sub: "Genau hinsehen!", side: "Lightning Penguin hat sehr scharfe Augen. Findest du auch alle 7 Änderungen?",
        h: "Finde die 7 Unterschiede", lead: "Die beiden Bilder sehen gleich aus... sind sie aber nicht! Tippe auf jeden Unterschied, den du findest. Es ist egal, in welchem der beiden Bilder du tippst.",
        picA: "Bild A", picB: "Bild B", spotHere: "Eine Stelle im Bild",
        count: (n, t) => `${n} von ${t} gefunden`,
        found: "Gut gesehen!", miss: "Nicht da.", missWhy: "Schau weiter! Vergleiche immer nur ein kleines Stück von beiden Bildern.",
        already: "Den hast du schon gefunden!",
        hint: "Brauchst du einen Tipp?", hintWhy: "Schau dir den gestrichelten rosa Kreis in Bild B an.",
        done: "Du hast alle 7 Unterschiede gefunden!", doneWhy: "Super gesehen! Hier sind sie alle:",
        diffs: ["Die Sonne ist orange.", "Eine Wolke fehlt.", "Der kleine Baum beim Kaninchen ist weg.", "Eine Münze fehlt.",
          "Es gibt einen Blitz mehr.", "Der große Baum ist rosa.", "Die rosa Blume ist weg."]
      },
      es: {
        title: "Encuentra las 7 diferencias", sub: "¡Mira bien!", side: "Lightning Penguin tiene una vista muy aguda. ¿Puedes encontrar tú también los 7 cambios?",
        h: "Encuentra las 7 diferencias", lead: "Estos dos dibujos parecen iguales... ¡pero no lo son! Toca cada diferencia que encuentres. Puedes tocarla en cualquiera de los dos dibujos.",
        picA: "Dibujo A", picB: "Dibujo B", spotHere: "Un lugar del dibujo",
        count: (n, t) => `${n} de ${t} encontradas`,
        found: "¡Bien visto!", miss: "Ahí no.", missWhy: "¡Sigue buscando! Compara los dos dibujos poco a poco, parte por parte.",
        already: "¡Esa ya la encontraste!",
        hint: "¿Necesitas una pista?", hintWhy: "Mira el círculo rosa punteado en el dibujo B.",
        done: "¡Encontraste las 7 diferencias!", doneWhy: "¡Qué buena vista! Aquí están todas:",
        diffs: ["El sol es naranja.", "Falta una nube.", "No está el arbolito junto al conejo.", "Falta una moneda.",
          "Hay un rayo de más.", "El árbol grande es rosa.", "No está la flor rosa."]
      }
    },
    init: () => ({found: [], last: null, hint: null, misses: 0}),
    render(ctx) {
      const {L, s, esc} = ctx, all = s.found.length === N;
      if (all) ctx.award();
      let fb = "";
      if (all) fb = ctx.fb(true, L.done, L.doneWhy) + `<ol class="spot-list">${DIFFS.map((_, i) => `<li>${esc(L.diffs[i])}</li>`).join("")}</ol><button class="btn go" data-act="again">${esc(ctx.G.again)}</button>`;
      else if (s.last === "miss") fb = ctx.fb(false, L.miss, L.missWhy);
      else if (s.last === "again") fb = ctx.fb(true, L.already, "");
      else if (s.last === "hint") fb = `<div class="tip">${esc(L.hintWhy)}</div>`;
      else if (typeof s.last === "number") fb = ctx.fb(true, L.found, L.diffs[s.last]);
      const hintBtn = all ? "" : `<div class="row"><button class="btn small" data-act="hint">${esc(L.hint)}</button></div>`;
      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>
<p class="spot-count" role="status">${esc(L.count(s.found.length, N))}</p>
<div class="spot-pics"><figure><figcaption>${esc(L.picA)}</figcaption>${picture("a", ctx)}</figure><figure><figcaption>${esc(L.picB)}</figcaption>${picture("b", ctx)}</figure></div>
<div aria-live="polite">${fb}</div>${hintBtn}`;
    },
    click(act, el, ctx) {
      const s = ctx.s;
      if (act === "find") {
        const i = +el.dataset.i;
        if (!(i >= 0 && i < N)) return false;
        if (s.found.includes(i)) s.last = "again";
        else { s.found.push(i); s.last = i; if (s.hint === i) s.hint = null; }
        if (s.found.length === N) ctx.award();
      } else if (act === "miss") { if (s.found.length === N) return false; s.last = "miss"; s.misses++; }
      else if (act === "hint") { const i = DIFFS.findIndex((_, k) => !s.found.includes(k)); if (i < 0) return false; s.hint = i; s.last = "hint"; }
      else if (act === "again") ctx.reset();
      else return false;
    },
    key(e, ctx) {
      const t = e.target;
      if ((e.key === "Enter" || e.key === " ") && t && t.dataset && t.dataset.act === "find") {
        e.preventDefault();
        const i = t.dataset.i, pic = t.dataset.pic;
        this.click("find", t, ctx);
        ctx.rerender();
        const nx = document.querySelector(`.spot-zone[data-pic="${pic}"][data-i="${i}"]`); if (nx) nx.focus();
      }
    },
    DIFFS, R, W, H, scene
  });
})();
