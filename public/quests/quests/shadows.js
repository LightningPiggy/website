/* Match the Shadows (book page "Match the Shadows", SHADOW_LEFT / SHADOW_RIGHT in generator/book.py).
   Tap a hero, then the shadow that matches (or the other way round). Puzzle 1 is the book's order;
   "New puzzle" shuffles the shadows. */
(function () {
  const LEFT = ["piggy", "hodlnaut", "torogoz", "satoshi", "rabbit"];   // book SHADOW_LEFT
  const BOOK = ["rabbit", "satoshi", "piggy", "torogoz", "hodlnaut"];   // book SHADOW_RIGHT
  const COLS = ["#FF2D95", "#9B40FF", "#2EA8FF", "#4CAF50", "#FF9F1C"];
  // Spanish "de" + name: "de Satoshi", but "del Conejo Blanco" (de + el = del)
  const deEs = name => /^El /.test(name) ? "del " + name.slice(3) : "de " + name;
  // German "von" + name: "von Satoshi", but "vom Weißen Kaninchen" (von + dem = vom, adjective in the dative)
  const vonDe = name => /^Das Weiße /.test(name) ? "vom Weißen " + name.slice(10) : "von " + name;

  // shadow order for a puzzle: seed 0 is the book page; other seeds are shuffles where no shadow sits beside its own hero
  function order(seed) {
    if (!seed) return BOOK.slice();
    const r = LPQ.rng(seed * 7919 + 13);
    for (let i = 0; i < 200; i++) {
      const o = LPQ.shuffle(LEFT, r);
      if (o.every((k, j) => k !== LEFT[j])) return o;
    }
    return BOOK.slice();
  }

  // draw a line between each matched hero and its shadow (only in a real browser)
  let lastRoot = null;
  function lines(root) {
    const box = root && root.querySelector && root.querySelector(".shm");
    if (!box) return;
    const old = box.querySelector("svg.shm-lines"); if (old) old.remove();
    const b = box.getBoundingClientRect(), ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "shm-lines"); svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", b.width); svg.setAttribute("height", b.height);
    for (const h of box.querySelectorAll('[data-act="hero"].ok')) {
      const s = box.querySelector(`[data-act="shadow"][data-pair="${h.dataset.k}"]`);
      if (!s) continue;
      const hr = h.getBoundingClientRect(), sr = s.getBoundingClientRect();
      const ln = document.createElementNS(ns, "line");
      ln.setAttribute("x1", hr.right - b.left); ln.setAttribute("y1", hr.top + hr.height / 2 - b.top);
      ln.setAttribute("x2", sr.left - b.left); ln.setAttribute("y2", sr.top + sr.height / 2 - b.top);
      ln.setAttribute("stroke", h.dataset.c); ln.setAttribute("stroke-width", "6"); ln.setAttribute("stroke-linecap", "round");
      svg.appendChild(ln);
    }
    box.appendChild(svg);
  }
  if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("resize", () => { if (lastRoot && lastRoot.isConnected) lines(lastRoot); });

  LPQ.register({
    id: "shadows", group: "puzzles", hero: "schifty", bolt: true,
    css: `.shm{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(24px,72px) minmax(0,1fr);gap:10px 0;max-width:560px;margin:8px auto 14px}
.shm h3{margin:0;text-align:center;font-size:18px}
.shm-b{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:96px;width:100%;padding:6px;border-radius:16px;border:3px solid var(--line);background:var(--panel);color:var(--ink);font:inherit;font-weight:700;font-size:14px;line-height:1.15;cursor:pointer;touch-action:manipulation}
.shm-b img{width:auto;max-width:100%;height:72px;object-fit:contain;pointer-events:none}
.shm-b.sh{background:#f4eefc}
.shm-b.sh span{color:#1e1630}
.shm-b.sel{border-color:var(--gold);outline:4px solid var(--gold);outline-offset:2px;transform:scale(1.03)}
.shm-b.ok{cursor:default;border-width:4px}
.shm-b.ok::after{content:"\\2713";position:absolute;top:4px;right:6px;font-size:18px}
.shm-b:focus-visible{outline:4px solid var(--purple);outline-offset:2px}
.shm-mid{display:flex;align-items:center;justify-content:center}
.shm-mid i{width:12px;height:12px;border-radius:50%;background:var(--ink);opacity:.25}
.shm-lines{position:absolute;inset:0;pointer-events:none;z-index:2}
.shm-say{min-height:1.5em;font-weight:700;text-align:center;margin:4px 0 10px}
@media(max-width:420px){.shm-b{min-height:84px;font-size:12px}.shm-b img{height:60px}}`,
    text: {
      en: {
        title: "Match the Shadows", sub: "Which shadow belongs to which hero?",
        side: "Schifty the golden monkey loves swapping things. Now he has mixed up everyone's shadows!",
        lead: "Each hero has lost their shadow! Tap a hero, then tap the shadow that matches.",
        heroes: "Heroes", shadows: "Shadows", newP: "New puzzle", bookP: "Book puzzle",
        shadowN: n => `Shadow ${n}`,
        pickShadow: name => `Now tap the shadow of ${name}.`,
        pickHero: n => `Whose shadow is number ${n}? Tap the hero.`,
        got: name => `Yes! That is the shadow of ${name}.`,
        count: (a, b) => `${a} of ${b} matched`,
        look: "Look again: ",
        hints: {
          piggy: "Lightning Piggy has a big round head with two small ears on top, a round tummy and short legs.",
          hodlnaut: "Hodlnaut the space cat wears a big round space helmet. Look for the round bubble shape!",
          torogoz: "Torogoz is a bird. She spreads her wings out wide and has two long tail feathers.",
          satoshi: "Satoshi the owl has two little feather tufts on top of the head, like ears.",
          rabbit: "The White Rabbit has two very long ears pointing straight up."
        },
        done: "All the heroes have their shadows back!",
        doneWhy: n => n === 0 ? "Perfect, not a single mistake! Looking closely at shapes is a superpower."
          : `You did it with ${n} wrong ${n === 1 ? "try" : "tries"}. Looking closely at shapes is a superpower!`
      },
      da: {
        title: "Find skyggerne", sub: "Hvilken skygge hører til hvilken helt?",
        side: "Den gyldne abe Schifty elsker at bytte ting. Nu har han blandet alles skygger sammen!",
        lead: "Heltene har mistet deres skygger! Tryk på en helt og derefter på den skygge, der passer.",
        heroes: "Helte", shadows: "Skygger", newP: "Ny opgave", bookP: "Bogens opgave",
        shadowN: n => `Skygge ${n}`,
        pickShadow: name => `Tryk nu på skyggen af ${name}.`,
        pickHero: n => `Hvem har skygge nummer ${n}? Tryk på helten.`,
        got: name => `Ja! Det er skyggen af ${name}.`,
        count: (a, b) => `${a} af ${b} fundet`,
        look: "Kig igen: ",
        hints: {
          piggy: "Lightning Piggy har et stort rundt hoved med to små ører på toppen, en rund mave og korte ben.",
          hodlnaut: "Rumkatten Hodlnaut har en stor, rund rumhjelm på. Kig efter den runde boble!",
          torogoz: "Torogoz er en fugl. Hun breder vingerne helt ud og har to lange halefjer.",
          satoshi: "Uglen Satoshi har to små fjertoppe på hovedet, der ligner ører.",
          rabbit: "Den Hvide Kanin har to meget lange ører, der peger lige op."
        },
        done: "Alle heltene har fået deres skygger igen!",
        doneWhy: n => n === 0 ? "Perfekt, helt uden fejl! At kigge godt efter former er en superkraft."
          : `Du klarede det med ${n} ${n === 1 ? "forkert forsøg" : "forkerte forsøg"}. At kigge godt efter former er en superkraft!`
      },
      de: {
        title: "Finde die Schatten", sub: "Welcher Schatten gehört zu welchem Helden?",
        side: "Der goldene Affe Schifty tauscht für sein Leben gern. Jetzt hat er die Schatten aller Helden durcheinandergebracht!",
        lead: "Die Helden haben ihre Schatten verloren! Tippe auf einen Helden und dann auf den passenden Schatten.",
        heroes: "Helden", shadows: "Schatten", newP: "Neues Rätsel", bookP: "Rätsel aus dem Buch",
        shadowN: n => `Schatten ${n}`,
        pickShadow: name => `Tippe jetzt auf den Schatten ${vonDe(name)}.`,
        pickHero: n => `Wem gehört Schatten Nummer ${n}? Tippe auf den Helden.`,
        got: name => `Ja! Das ist der Schatten ${vonDe(name)}.`,
        count: (a, b) => `${a} von ${b} gefunden`,
        look: "Schau noch mal genau hin: ",
        hints: {
          piggy: "Lightning Piggy hat einen großen runden Kopf mit zwei kleinen Ohren obendrauf, einen runden Bauch und kurze Beine.",
          hodlnaut: "Die Weltraumkatze Hodlnaut trägt einen großen, runden Raumhelm. Such nach der runden Form!",
          torogoz: "Torogoz ist ein Vogel. Er breitet seine Flügel weit aus und hat zwei lange Schwanzfedern.",
          satoshi: "Die Eule Satoshi hat oben auf dem Kopf zwei kleine Federbüschel, die wie Ohren aussehen.",
          rabbit: "Das Weiße Kaninchen hat zwei sehr lange Ohren, die gerade nach oben zeigen."
        },
        done: "Alle Helden haben ihre Schatten wieder!",
        doneWhy: n => n === 0 ? "Perfekt, ganz ohne Fehler! Formen genau anzuschauen ist eine Superkraft."
          : `Du hast es mit ${n} ${n === 1 ? "falschen Versuch" : "falschen Versuchen"} geschafft. Formen genau anzuschauen ist eine Superkraft!`
      },
      es: {
        title: "Une las sombras", sub: "¿Qué sombra le corresponde a cada héroe?",
        side: "Al mono dorado Schifty le encanta intercambiar cosas. ¡Ahora ha mezclado las sombras de todos!",
        lead: "¡Los héroes han perdido su sombra! Toca a un héroe y después la sombra que le corresponde.",
        heroes: "Héroes", shadows: "Sombras", newP: "Nuevo reto", bookP: "Reto del libro",
        shadowN: n => `Sombra ${n}`,
        pickShadow: name => `Ahora toca la sombra ${deEs(name)}.`,
        pickHero: n => `¿De quién es la sombra número ${n}? Toca al héroe.`,
        got: name => `¡Sí! Es la sombra ${deEs(name)}.`,
        count: (a, b) => `${a} de ${b} encontradas`,
        look: "Mira otra vez: ",
        hints: {
          piggy: "Lightning Piggy tiene una cabeza grande y redonda con dos orejitas arriba, una barriga redonda y patas cortas.",
          hodlnaut: "Hodlnaut, el gato espacial, lleva un casco de astronauta grande y redondo. ¡Busca la forma de burbuja!",
          torogoz: "Torogoz es un pájaro. Extiende mucho las alas y tiene dos plumas largas en la cola.",
          satoshi: "Satoshi, el búho, tiene dos plumitas levantadas en la cabeza, como si fueran orejas.",
          rabbit: "El Conejo Blanco tiene dos orejas muy largas que apuntan hacia arriba."
        },
        done: "¡Todos los héroes han recuperado su sombra!",
        doneWhy: n => n === 0 ? "¡Perfecto, sin un solo error! Fijarse bien en las formas es un superpoder."
          : `Lo lograste con ${n} ${n === 1 ? "intento fallido" : "intentos fallidos"}. ¡Fijarse bien en las formas es un superpoder!`
      }
    },
    init: () => ({seed: 0, matched: [], sel: null, wrong: 0, msg: null}),
    order(ctx) { return order(ctx.s.seed); },
    render(ctx) {
      const {L, s, esc, names} = ctx, o = order(s.seed), n = LEFT.length;
      const all = s.matched.length === n;
      if (all) ctx.award();
      let rows = `<h3 class="sub">${esc(L.heroes)}</h3><span></span><h3 class="sub">${esc(L.shadows)}</h3>`;
      for (let i = 0; i < n; i++) {
        const k = LEFT[i], ok = s.matched.includes(k), c = COLS[i];
        const selH = s.sel && s.sel.side === "h" && s.sel.k === k;
        rows += `<button type="button" class="shm-b${ok ? " ok" : ""}${selH ? " sel" : ""}" data-act="hero" data-k="${k}" data-c="${c}"${ok ? ` style="border-color:${c}" aria-disabled="true"` : ""} aria-pressed="${selH}" aria-label="${esc(names[k])}">${ctx.hero(k, "hero")}<span>${esc(names[k])}</span></button>`;
        rows += `<div class="shm-mid"><i></i></div>`;
        const sk = o[i], sok = s.matched.includes(sk), sc = COLS[LEFT.indexOf(sk)];
        const selS = s.sel && s.sel.side === "s" && s.sel.i === i;
        rows += `<button type="button" class="shm-b sh${sok ? " ok" : ""}${selS ? " sel" : ""}" data-act="shadow" data-i="${i}"${sok ? ` data-pair="${sk}" style="border-color:${sc}" aria-disabled="true"` : ""} aria-pressed="${selS}" aria-label="${esc(L.shadowN(i + 1) + (sok ? ": " + names[sk] : ""))}">${ctx.hero(sk, "sil")}<span>${esc(sok ? names[sk] : L.shadowN(i + 1))}</span></button>`;
      }
      let say = "";
      if (all) say = ctx.fb(true, L.done, L.doneWhy(s.wrong));
      else if (s.msg && s.msg.t === "bad") say = ctx.fb(false, ctx.G.tryAgain, L.look + L.hints[s.msg.k]);
      else if (s.msg && s.msg.t === "good") say = ctx.fb(true, L.got(names[s.msg.k]), "");
      const prompt = s.sel ? (s.sel.side === "h" ? L.pickShadow(names[s.sel.k]) : L.pickHero(s.sel.i + 1)) : "";
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>
        <div class="row"><span class="muted">${esc(L.count(s.matched.length, n))}</span>
        <button class="btn small" data-act="new">${esc(L.newP)}</button>${s.seed ? `<button class="btn small" data-act="book">${esc(L.bookP)}</button>` : ""}</div>
        <p class="shm-say" aria-live="polite">${esc(prompt)}</p>${say}
        <div class="shm">${rows}</div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, o = order(s.seed);
      if (act === "new") { const seed = s.seed + 1; ctx.reset().seed = seed; return; }
      if (act === "book") { ctx.reset(); return; }
      if (act !== "hero" && act !== "shadow") return false;
      let pick;
      if (act === "hero") { const k = el.dataset.k; if (!LEFT.includes(k) || s.matched.includes(k)) return false; pick = {side: "h", k}; }
      else { const i = +el.dataset.i; if (!(i >= 0 && i < o.length) || s.matched.includes(o[i])) return false; pick = {side: "s", i}; }
      const sel = s.sel;
      if (!sel || sel.side === pick.side) {
        // first tap, or a change of mind on the same side (tap the same one again to let go)
        s.sel = sel && sel.side === pick.side && sel.k === pick.k && sel.i === pick.i ? null : pick;
        s.msg = null;
        return;
      }
      const hk = pick.side === "h" ? pick.k : sel.k, si = pick.side === "s" ? pick.i : sel.i;
      s.sel = null;
      if (o[si] === hk) {
        s.matched.push(hk); s.msg = {t: "good", k: hk};
        if (s.matched.length === LEFT.length) ctx.award();
      } else { s.wrong++; s.msg = {t: "bad", k: hk}; }
    },
    mount(root) {
      lastRoot = root;
      if (typeof document === "undefined") return;
      lines(root);
      for (const im of root.querySelectorAll(".shm img")) if (!im.complete) im.addEventListener("load", () => lines(root), {once: true});
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (root.isConnected) lines(root); });
    },
    LEFT, BOOK, orderFor: order
  });
})();
