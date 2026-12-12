/* Swap Shop: The Trading Chain (book page "Swap Shop: The Trading Chain").
   Round 1, barter: Lightning Piggy has one thing and wants another. Tap a hero to swap: it only works if that
   hero WANTS what Piggy HAS. Exactly one chain of swaps reaches the goal (the others end in a dead end).
   Round 2, sats: everyone buys and sells for sats, so one tap buys the goal; then a "sats left" question.
   "New market" makes a fresh seeded market (always exactly one working chain, checked in the test). */
(function () {
  const ITEMS = ["acorn", "kite", "carrot", "ball", "banana", "fish", "rock", "apple", "flower", "book"];
  const POOL = ["squirrel", "rabbit", "dino", "schifty", "penguin", "hodlnaut", "lion", "llama", "chicken", "dog",
    "badger", "torogoz", "satoshi", "hal", "kiki", "toby"];
  // the book's market (generator book page: TRADE_MARKET, TRADE_SATS, TRADE_PRICE), in the book's order
  const BOOK = {
    start: "acorn", goal: "kite", sats: 50, price: 30,
    heroes: [
      {h: "penguin", has: "fish", wants: "ball"}, {h: "schifty", has: "kite", wants: "banana"},
      {h: "squirrel", has: "carrot", wants: "acorn"}, {h: "hodlnaut", has: "rock", wants: "fish"},
      {h: "dino", has: "banana", wants: "ball"}, {h: "rabbit", has: "ball", wants: "carrot"}]
  };

  // every chain of swaps (hero indices) from start to goal; each hero swaps once, only for what they want
  function paths(m) {
    const found = [], dead = [];
    const walk = (item, used) => {
      if (item === m.goal) { found.push(used); return; }
      const nxt = m.heroes.map((x, i) => i).filter(i => m.heroes[i].wants === item && !used.includes(i));
      if (!nxt.length) dead.push(used);
      for (const i of nxt) walk(m.heroes[i].has, used.concat([i]));
    };
    walk(m.start, []);
    return {found, dead};
  }

  // the sats question: three different answers, one right
  function options(m) {
    const left = m.sats - m.price;
    const o = [left, m.sats + m.price, m.price === left ? left + 10 : m.price];
    return LPQ.shuffle(o, LPQ.rng(m.sats * 101 + m.price));
  }

  function makeMarket(seed) {
    if (!seed) return BOOK;
    const r = LPQ.rng(seed * 7919 + 17), int = (a, b) => a + Math.floor(r() * (b - a + 1));
    for (let tries = 0; tries < 200; tries++) {
      const items = LPQ.shuffle(ITEMS, r), heroes = LPQ.shuffle(POOL, r), k = int(3, 4);
      const chain = items.slice(0, k + 1), spare = items.slice(k + 1);
      const list = [];
      for (let j = 1; j <= k; j++) list.push({h: heroes[j - 1], has: chain[j], wants: chain[j - 1]});
      const deadHas = [];
      for (let d = 0; d < 6 - k; d++) {
        // the first distractor branches off early (so the first choice matters); later ones may extend a dead end
        const can = d === 0 ? chain.slice(0, 2) : chain.slice(0, k).concat(deadHas);
        const has = spare[d];
        list.push({h: heroes[k + d], has, wants: can[Math.floor(r() * can.length)]});
        deadHas.push(has);
      }
      const sats = 10 * int(4, 9), price = 5 * int(2, sats / 5 - 2);
      const m = {start: chain[0], goal: chain[k], sats, price, heroes: LPQ.shuffle(list, r)};
      const p = paths(m);
      if (p.found.length === 1 && p.found[0].length === k && p.dead.length > 0) return m;
    }
    return BOOK;
  }

  const S = 'viewBox="0 0 40 40" class="tq-ic" aria-hidden="true"', K = 'stroke="#1e1630" stroke-width="2" stroke-linejoin="round"';
  const ICON = {
    acorn: `<svg ${S}><ellipse cx="14" cy="25" rx="6" ry="9" fill="#C68B4E" ${K}/><path d="M7 20a7 6 0 0 1 14 0z" fill="#7A4A1E" ${K}/><ellipse cx="26" cy="25" rx="6" ry="9" fill="#C68B4E" ${K}/><path d="M19 20a7 6 0 0 1 14 0z" fill="#7A4A1E" ${K}/></svg>`,
    kite: `<svg ${S}><path d="M20 3 31 15 20 29 9 15z" fill="#FF2D95" ${K}/><path d="M20 3v26M9 15h22" ${K}/><path d="M20 29c-5 3 5 5 0 9" fill="none" ${K}/></svg>`,
    carrot: `<svg ${S}><path d="M16 4l3 9M20 3v10M24 4l-3 9" stroke="#4CAF50" stroke-width="3" stroke-linecap="round"/><path d="M13 13h14L20 38z" fill="#FF9F1C" ${K}/></svg>`,
    ball: `<svg ${S}><circle cx="20" cy="20" r="15" fill="#2EA8FF" ${K}/><path d="M6 17c9 6 19 6 28 0" fill="none" stroke="#fff" stroke-width="3"/></svg>`,
    banana: `<svg ${S}><path d="M4 9c0 20 26 28 33 7-9 8-25 4-33-7z" fill="#FFD700" ${K}/></svg>`,
    fish: `<svg ${S}><path d="M28 20l10-8v16z" fill="#2EA8FF" ${K}/><ellipse cx="18" cy="20" rx="13" ry="9" fill="#7FDBFF" ${K}/><circle cx="11" cy="18" r="1.8" fill="#1e1630"/></svg>`,
    rock: `<svg ${S}><path d="M5 22 9 9l13-5 12 7 2 14-10 10H12z" fill="#B8B2C4" ${K}/><circle cx="15" cy="17" r="3.5" fill="#8E879C"/><circle cx="25" cy="25" r="4" fill="#8E879C"/></svg>`,
    apple: `<svg ${S}><path d="M20 12c-6-4-14 0-13 9 1 10 7 15 13 13 6 2 12-3 13-13 1-9-7-13-13-9z" fill="#E53935" ${K}/><path d="M20 12c0-4 1-6 3-8" fill="none" ${K}/><path d="M22 8c4-3 8-2 9 0-3 3-7 2-9 0z" fill="#4CAF50" ${K}/></svg>`,
    flower: `<svg ${S}><path d="M20 22v16" ${K}/><g fill="#FF2D95" ${K}><circle cx="20" cy="8" r="5"/><circle cx="29" cy="15" r="5"/><circle cx="25" cy="25" r="5"/><circle cx="15" cy="25" r="5"/><circle cx="11" cy="15" r="5"/></g><circle cx="20" cy="17" r="4.5" fill="#FFD700" ${K}/></svg>`,
    book: `<svg ${S}><path d="M4 9c6-2 12-2 16 2v24c-4-4-10-4-16-2z" fill="#9B40FF" ${K}/><path d="M36 9c-6-2-12-2-16 2v24c4-4 10-4 16-2z" fill="#C79BFF" ${K}/></svg>`
  };
  const COIN = `<svg viewBox="0 0 32 32" class="tq-ic" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#FFD700" stroke="#1e1630" stroke-width="2"/><path d="M18 6 10 18h5l-2 8 8-12h-5z" fill="#1e1630"/></svg>`;

  LPQ.register({
    id: "trade", group: "maths", hero: "schifty", bolt: true,
    css: `.tq-bar{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}
.tq-pill{display:inline-flex;align-items:center;gap:6px;background:var(--gold-soft);border:2px solid var(--line);border-radius:999px;padding:4px 12px 4px 6px;font-weight:700;max-width:100%}
.tq-pill.want{background:var(--pink-soft)}
.tq-pill small{font-weight:400;color:var(--muted)}
.tq-ic{width:30px;height:30px;flex:none}
.tq-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}
@media(max-width:620px){.tq-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tq-hero{display:flex;flex-direction:column;align-items:stretch;gap:4px;text-align:left;border:3px solid var(--line);border-radius:16px;background:var(--panel);padding:8px;min-height:44px;min-width:0;font:inherit;color:inherit;cursor:pointer}
.tq-hero:focus-visible{outline:3px solid var(--pink);outline-offset:2px}
.tq-hero.used{opacity:.55;border-style:dashed}
.tq-hero.goal{border-color:var(--gold)}
.tq-top{display:flex;align-items:center;gap:6px;min-width:0}
.tq-top img{width:44px;height:44px;object-fit:contain;flex:none}
.tq-top b{font-size:14px;line-height:1.15;overflow-wrap:anywhere;min-width:0}
.tq-tag{display:flex;align-items:center;gap:4px;border-radius:10px;padding:2px 6px;font-size:14px;font-weight:700;min-width:0;overflow-wrap:anywhere}
.tq-tag small{display:block;font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase}
.tq-tag .tq-ic{width:28px;height:28px}
.tq-done{color:var(--good);background:var(--good-bg);min-height:36px}
.tq-has{background:var(--gold-soft)}
.tq-wants{background:var(--pink-soft)}
.tq-price{background:var(--gold-soft);font-size:15px}
.tq-log{margin:8px 0;padding-left:22px}
.tq-log li{margin:2px 0}
.tq-foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}`,
    text: {
      en: {
        title: "Swap Shop", sub: "Find the trading chain", side: "Schifty loves swapping! But a swap only works when you both want what the other one has.",
        h: "Swap Shop: The Trading Chain",
        lead: "There is no money at the Swap Shop. Lightning Piggy wants to swap his way to his goal. Tap a hero to swap with them: it only works if they WANT what Piggy HAS. Clever trick: start at the goal and work backwards!",
        youHave: "Piggy has", youWant: "Piggy wants", has: "has", wants: "wants", sells: "sells", swapped: "Swapped!",
        swapsDone: n => `Swaps so far: ${n}`,
        items: {acorn: ["acorns", "acorns"], kite: ["kite", "a kite"], carrot: ["carrot", "a carrot"], ball: ["ball", "a ball"],
          banana: ["banana", "a banana"], fish: ["fish", "a fish"], rock: ["moon rock", "a moon rock"], apple: ["apple", "an apple"],
          flower: ["flower", "a flower"], book: ["book", "a book"]},
        swapOk: (name, give, get) => `Swap with ${name}: ${give} for ${get}.`,
        noHead: "No swap!", noWhy: (name, want, have) => `${name} wants ${want}, but Piggy has ${have}. A swap only works if they want what Piggy has.`,
        usedWhy: name => `${name} has already swapped with Piggy.`,
        deadHead: "Oh no, a dead end!", deadWhy: have => `Nobody here wants ${have}. Start again and try a different swap. Who has the thing Piggy wants? Start there and work backwards.`,
        restart: "Start again",
        wonHead: n => `You did it in ${n} swaps!`,
        wonWhy: "Every swap needed a hero who wanted exactly what Piggy had at that moment. That took a lot of searching!",
        toSats: "Now try it with sats",
        satsH: "Now the market uses sats!",
        satsLead: (sats, goal) => `Now everyone buys and sells for sats. Piggy has ${sats} sats in his piggy bank. Tap the hero who sells ${goal}.`,
        wrongSeller: (name, item, goal) => `${name} sells ${item}, but Piggy wants ${goal}.`,
        boughtHead: "Bought in one tap!",
        boughtWhy: (name, price, start) => `Piggy paid ${name} ${price} sats. Nobody had to want ${start}: everyone accepts sats.`,
        q: "How many sats does Piggy have left?",
        qWrong: (sats, price) => `Piggy had ${sats} sats and paid ${price} sats. Take ${price} away from ${sats}.`,
        qRight: (sats, price, left, n) => `${sats} - ${price} = ${left} sats. With sats it took 1 step instead of ${n} swaps.`,
        tip: "Swapping only works when BOTH of you want what the other one has, and that is rare! Sats are something everyone accepts, so one step is enough.",
        unit: "sats", newMarket: "New market", bookMarket: "The book's market"
      },
      da: {
        title: "Byttebutikken", sub: "Find byttekæden", side: "Schifty elsker at bytte! Men en byttehandel virker kun, når I begge vil have det, den anden har.",
        h: "Byttebutikken: Byttekæden",
        lead: "Der er ingen penge i Byttebutikken. Lightning Piggy vil bytte sig frem til sit mål. Tryk på en helt for at bytte: det virker kun, hvis helten VIL HAVE det, Piggy HAR. Smart trick: start ved målet, og arbejd baglæns!",
        youHave: "Piggy har", youWant: "Piggy vil have", has: "har", wants: "vil have", sells: "sælger", swapped: "Byttet!",
        swapsDone: n => `Antal byttehandler indtil nu: ${n}`,
        items: {acorn: ["agern", "agern"], kite: ["drage", "en drage"], carrot: ["gulerod", "en gulerod"], ball: ["bold", "en bold"],
          banana: ["banan", "en banan"], fish: ["fisk", "en fisk"], rock: ["månesten", "en månesten"], apple: ["æble", "et æble"],
          flower: ["blomst", "en blomst"], book: ["bog", "en bog"]},
        swapOk: (name, give, get) => `${name}: Piggy giver ${give} og får ${get}.`,
        noHead: "Ingen byttehandel!", noWhy: (name, want, have) => `${name} vil have ${want}, men Piggy har ${have}. En byttehandel virker kun, hvis helten vil have det, Piggy har.`,
        usedWhy: name => `${name} har allerede byttet med Piggy.`,
        deadHead: "Åh nej, en blindgyde!", deadWhy: have => `Ingen her vil have ${have}. Start forfra, og prøv en anden byttehandel. Hvem har det, Piggy vil have? Start der, og arbejd baglæns.`,
        restart: "Start forfra",
        wonHead: n => `Du klarede det med ${n} byttehandler!`,
        wonWhy: "Hver byttehandel krævede en helt, der ville have præcis det, Piggy havde lige der. Det krævede en masse leden!",
        toSats: "Prøv nu med sats",
        satsH: "Nu bruger markedet sats!",
        satsLead: (sats, goal) => `Nu køber og sælger alle for sats. Piggy har ${sats} sats i sin sparegris. Tryk på den helt, der sælger ${goal}.`,
        wrongSeller: (name, item, goal) => `${name} sælger ${item}, men Piggy vil have ${goal}.`,
        boughtHead: "Købt med ét tryk!",
        boughtWhy: (name, price, start) => `Piggy betalte ${name} ${price} sats. Ingen behøvede at ville have ${start}: alle tager imod sats.`,
        q: "Hvor mange sats har Piggy tilbage?",
        qWrong: (sats, price) => `Piggy havde ${sats} sats og betalte ${price} sats. Træk ${price} fra ${sats}.`,
        qRight: (sats, price, left, n) => `${sats} - ${price} = ${left} sats. Med sats tog det 1 skridt i stedet for ${n} byttehandler.`,
        tip: "At bytte virker kun, når I BEGGE vil have det, den anden har, og det sker sjældent! Sats er noget, alle tager imod, så ét skridt er nok.",
        unit: "sats", newMarket: "Nyt marked", bookMarket: "Bogens marked"
      },
      de: {
        title: "Tauschladen", sub: "Finde die Tauschkette", side: "Schifty liebt Tauschen! Aber ein Tausch klappt nur, wenn jeder von euch das will, was der andere hat.",
        h: "Tauschladen: Die Tauschkette",
        lead: "Im Tauschladen gibt es kein Geld. Lightning Piggy möchte sich bis zu seinem Ziel durchtauschen. Tippe auf einen Helden, um mit ihm zu tauschen: Das klappt nur, wenn er MÖCHTE, was Piggy HAT. Schlauer Trick: Fang beim Ziel an und geh rückwärts!",
        youHave: "Piggy hat", youWant: "Piggy möchte", has: "hat", wants: "möchte", sells: "verkauft", swapped: "Getauscht!",
        swapsDone: n => `Bisher getauscht: ${n}`,
        items: {acorn: ["Eicheln", "Eicheln"], kite: ["Drachen", "einen Drachen"], carrot: ["Karotte", "eine Karotte"], ball: ["Ball", "einen Ball"],
          banana: ["Banane", "eine Banane"], fish: ["Fisch", "einen Fisch"], rock: ["Mondstein", "einen Mondstein"], apple: ["Apfel", "einen Apfel"],
          flower: ["Blume", "eine Blume"], book: ["Buch", "ein Buch"]},
        swapOk: (name, give, get) => `${name}: Piggy gibt ${give} und bekommt ${get}.`,
        noHead: "Kein Tausch!", noWhy: (name, want, have) => `${name} möchte ${want}, aber Piggy hat ${have}. Ein Tausch klappt nur, wenn der andere möchte, was Piggy hat.`,
        usedWhy: name => `${name} hat schon mit Piggy getauscht.`,
        deadHead: "Oh nein, eine Sackgasse!", deadWhy: have => `Niemand hier möchte ${have}. Fang noch mal an und probier einen anderen Tausch. Wer hat das, was Piggy möchte? Fang dort an und geh rückwärts.`,
        restart: "Noch mal von vorn",
        wonHead: n => `Geschafft, mit ${n} Tauschgeschäften!`,
        wonWhy: "Für jeden Tausch brauchte Piggy einen Helden, der genau das wollte, was Piggy gerade hatte. Das war ganz schön viel Sucherei!",
        toSats: "Jetzt mit Sats probieren",
        satsH: "Jetzt gibt es Sats auf dem Markt!",
        satsLead: (sats, goal) => `Jetzt kaufen und verkaufen alle mit Sats. Piggy hat ${sats} Sats in seinem Sparschwein. Tippe auf den Helden, der ${goal} verkauft.`,
        wrongSeller: (name, item, goal) => `${name} verkauft ${item}, aber Piggy möchte ${goal}.`,
        boughtHead: "Mit einem Antippen gekauft!",
        boughtWhy: (name, price, start) => `${name} hat ${price} Sats bekommen. Niemand musste ${start} haben wollen: Sats nimmt jeder an.`,
        q: "Wie viele Sats hat Piggy noch?",
        qWrong: (sats, price) => `Piggy hatte ${sats} Sats und hat ${price} Sats bezahlt. Zieh ${price} von ${sats} ab.`,
        qRight: (sats, price, left, n) => `${sats} - ${price} = ${left} Sats. Mit Sats war es 1 Schritt statt ${n} Tauschgeschäften.`,
        tip: "Tauschen klappt nur, wenn JEDER von euch das will, was der andere hat – und das ist selten! Sats nimmt jeder an, deshalb reicht ein einziger Schritt.",
        unit: "Sats", newMarket: "Neuer Markt", bookMarket: "Der Markt aus dem Buch"
      },
      es: {
        title: "Tienda del trueque", sub: "Encuentra la cadena de cambios", side: "¡A Schifty le encanta cambiar cosas! Pero un cambio solo funciona si cada uno quiere lo que tiene el otro.",
        h: "La tienda del trueque: la cadena de cambios",
        lead: "En la tienda del trueque no hay dinero. Lightning Piggy quiere llegar a su objetivo cambiando cosas. Toca a un héroe para cambiar con él: solo funciona si QUIERE lo que Piggy TIENE. Truco inteligente: ¡empieza por el objetivo y ve hacia atrás!",
        youHave: "Piggy tiene", youWant: "Piggy quiere", has: "tiene", wants: "quiere", sells: "vende", swapped: "¡Cambiado!",
        swapsDone: n => `Cambios hasta ahora: ${n}`,
        items: {acorn: ["bellotas", "bellotas"], kite: ["cometa", "una cometa"], carrot: ["zanahoria", "una zanahoria"], ball: ["pelota", "una pelota"],
          banana: ["plátano", "un plátano"], fish: ["pescado", "un pescado"], rock: ["piedra lunar", "una piedra lunar"], apple: ["manzana", "una manzana"],
          flower: ["flor", "una flor"], book: ["libro", "un libro"]},
        swapOk: (name, give, get) => `${name}: Piggy da ${give} y recibe ${get}.`,
        noHead: "¡No hay cambio!", noWhy: (name, want, have) => `${name} quiere ${want}, pero Piggy tiene ${have}. Un cambio solo funciona si el otro quiere lo que tiene Piggy.`,
        usedWhy: name => `${name} ya ha cambiado con Piggy.`,
        deadHead: "¡Oh, no, un callejón sin salida!", deadWhy: have => `Aquí nadie quiere ${have}. Empieza de nuevo y prueba otro cambio. ¿Quién tiene lo que quiere Piggy? Empieza por ahí y ve hacia atrás.`,
        restart: "Empezar de nuevo",
        wonHead: n => `¡Lo lograste con ${n} cambios!`,
        wonWhy: "Para cada cambio hacía falta un héroe que quisiera justo lo que Piggy tenía en ese momento. ¡Hubo que buscar mucho!",
        toSats: "Ahora prueba con sats",
        satsH: "¡Ahora el mercado usa sats!",
        satsLead: (sats, goal) => `Ahora todos compran y venden con sats. Piggy tiene ${sats} sats en su alcancía. Toca al héroe que vende ${goal}.`,
        wrongSeller: (name, item, goal) => `${name} vende ${item}, pero Piggy quiere ${goal}.`,
        boughtHead: "¡Comprado con un toque!",
        boughtWhy: (name, price, start) => `${name} recibió ${price} sats. Nadie tuvo que querer ${start}: todo el mundo acepta sats.`,
        q: "¿Cuántos sats le quedan a Piggy?",
        qWrong: (sats, price) => `Piggy tenía ${sats} sats y pagó ${price} sats. Quita ${price} de ${sats}.`,
        qRight: (sats, price, left, n) => `${sats} - ${price} = ${left} sats. Con sats fue 1 paso en vez de ${n} cambios.`,
        tip: "El trueque solo funciona si CADA UNO quiere lo que tiene el otro, ¡y eso es raro! Todo el mundo acepta sats, así que basta con un paso.",
        unit: "sats", newMarket: "Mercado nuevo", bookMarket: "El mercado del libro"
      }
    },
    init: () => ({seed: 0, n: 0, phase: "barter", has: "acorn", used: [], log: [], msg: null, answer: null}),
    render(ctx) {
      const {L, G, s, esc} = ctx, m = makeMarket(s.seed), it = k => L.items[k], nm = i => ctx.names[m.heroes[i].h];
      const pill = (label, item, cls) => `<span class="tq-pill ${cls || ""}">${ICON[item]}<span><small>${esc(label)}</small><br>${esc(it(item)[0])}</span></span>`;
      const grid = sats => `<div class="tq-grid">${m.heroes.map((x, i) => {
        const used = !sats && s.used.includes(i), hasNow = used ? x.wants : x.has;  // after a swap they hold what Piggy gave
        const tags = sats
          ? `<span class="tq-tag tq-price">${ICON[x.has]}<span><small>${esc(L.sells)}</small>${esc(it(x.has)[0])}<br>${ctx.num(x.has === m.goal ? m.price : 5 + 5 * ((i * 3 + s.seed) % 6))} ${esc(L.unit)}</span></span>`
          : `<span class="tq-tag tq-has">${ICON[hasNow]}<span><small>${esc(L.has)}</small>${esc(it(hasNow)[0])}</span></span>` + (used
            ? `<span class="tq-tag tq-done">✓ ${esc(L.swapped)}</span>`
            : `<span class="tq-tag tq-wants">${ICON[x.wants]}<span><small>${esc(L.wants)}</small>${esc(it(x.wants)[0])}</span></span>`);
        return `<button type="button" class="tq-hero${used ? " used" : ""}" data-act="${sats ? "buy" : "trade"}" data-h="${i}" aria-label="${esc(nm(i))}">
          <span class="tq-top">${ctx.hero(x.h)}<b>${esc(nm(i))}</b></span>${tags}</button>`;
      }).join("")}</div>`;
      const msg = () => {
        const g = s.msg;
        if (!g) return "";
        const name = g.h != null ? nm(g.h) : "";
        if (g.k === "swap") return ctx.fb(true, L.swapOk(name, it(g.give)[1], it(g.get)[1]), "");
        if (g.k === "no") return ctx.fb(false, L.noHead, L.noWhy(name, it(m.heroes[g.h].wants)[1], it(s.has)[1]));
        if (g.k === "used") return ctx.fb(false, L.noHead, L.usedWhy(name));
        if (g.k === "seller") return ctx.fb(false, G.tryAgain, L.wrongSeller(name, it(m.heroes[g.h].has)[1], it(m.goal)[1]));
        return "";
      };
      const n = paths(m).found[0].length;
      const foot = `<div class="tq-foot"><button type="button" class="btn small" data-act="new">${esc(L.newMarket)}</button>${s.seed ? `<button type="button" class="btn small" data-act="book">${esc(L.bookMarket)}</button>` : ""}</div>`;
      let body = "";
      if (s.phase === "barter") {
        const stuck = s.has !== m.goal && !m.heroes.some((x, i) => x.wants === s.has && !s.used.includes(i));
        body = `<p class="lead">${esc(L.lead)}</p>
          <div class="tq-bar">${pill(L.youHave, s.has)}${pill(L.youWant, m.goal, "want")}</div>
          <p class="muted">${esc(L.swapsDone(s.log.length))}</p>${grid(false)}${msg()}`;
        if (s.log.length) body += `<ol class="tq-log">${s.log.map(([h, give, get]) => `<li>${esc(L.swapOk(nm(h), it(give)[1], it(get)[1]))}</li>`).join("")}</ol>`;
        if (stuck) body += ctx.fb(false, L.deadHead, L.deadWhy(it(s.has)[1])) + `<button type="button" class="btn go" data-act="restart" data-autofocus>${esc(L.restart)}</button>`;
      } else if (s.phase === "won") {
        body = `<div class="tq-bar">${pill(L.youHave, m.goal)}</div>
          <ol class="tq-log">${s.log.map(([h, give, get]) => `<li>${esc(L.swapOk(nm(h), it(give)[1], it(get)[1]))}</li>`).join("")}</ol>
          ${ctx.fb(true, L.wonHead(s.log.length), L.wonWhy)}<button type="button" class="btn go" data-act="sats" data-autofocus>${esc(L.toSats)}</button>`;
      } else if (s.phase === "sats") {
        body = `<h3 class="sub">${esc(L.satsH)}</h3><p class="lead">${esc(L.satsLead(ctx.num(m.sats), it(m.goal)[1]))}</p>
          <div class="tq-bar"><span class="tq-pill">${COIN}<span><small>${esc(L.youHave)}</small><br>${ctx.num(m.sats)} ${esc(L.unit)}</span></span>${pill(L.youWant, m.goal, "want")}</div>${grid(true)}${msg()}`;
      } else {
        const seller = m.heroes.findIndex(x => x.has === m.goal), left = m.sats - m.price;
        body = `<h3 class="sub">${esc(L.satsH)}</h3><div class="tq-bar">${pill(L.youHave, m.goal)}</div>
          ${ctx.fb(true, L.boughtHead, L.boughtWhy(nm(seller), ctx.num(m.price), it(m.start)[1]))}
          <p class="q">${esc(L.q)}</p><div class="row">${options(m).map(v => `<button type="button" class="opt${s.answer === v ? (v === left ? " right" : " wrong") : ""}" data-act="answer" data-v="${v}">${ctx.num(v)} ${esc(L.unit)}</button>`).join("")}</div>`;
        if (s.answer != null) body += s.answer === left
          ? ctx.fb(true, G.right, L.qRight(ctx.num(m.sats), ctx.num(m.price), ctx.num(left), n)) + `<p class="tip">${esc(L.tip)}</p>`
          : ctx.fb(false, G.tryAgain, L.qWrong(ctx.num(m.sats), ctx.num(m.price)));
      }
      return `<h2>${esc(L.h)}</h2>${body}${foot}`;
    },
    click(act, el, ctx) {
      const s = ctx.s, m = makeMarket(s.seed), i = +el.dataset.h;
      if (act === "trade" && s.phase === "barter") {
        const x = m.heroes[i];
        if (!x) return;
        if (s.used.includes(i)) s.msg = {k: "used", h: i};
        else if (x.wants !== s.has) s.msg = {k: "no", h: i};
        else {
          s.log.push([i, s.has, x.has]); s.used.push(i); s.msg = {k: "swap", h: i, give: s.has, get: x.has}; s.has = x.has;
          if (s.has === m.goal) { s.phase = "won"; s.msg = null; }
        }
      } else if (act === "restart") { Object.assign(s, {phase: "barter", has: m.start, used: [], log: [], msg: null}); }
      else if (act === "sats") { s.phase = "sats"; s.msg = null; }
      else if (act === "buy" && s.phase === "sats") {
        if (m.heroes[i] && m.heroes[i].has === m.goal) { s.phase = "quiz"; s.msg = null; s.answer = null; }
        else if (m.heroes[i]) s.msg = {k: "seller", h: i};
      } else if (act === "answer" && s.phase === "quiz") {
        s.answer = +el.dataset.v;
        if (s.answer === m.sats - m.price) ctx.award();
      } else if (act === "new" || act === "book") {
        s.n++;
        const seed = act === "book" ? 0 : 1 + Math.floor(ctx.rng(s.seed * 31 + s.n * 977 + 7)() * 99998);
        const nm = makeMarket(seed);
        Object.assign(s, {seed, phase: "barter", has: nm.start, used: [], log: [], msg: null, answer: null});
      }
    }
  });
  Object.assign(LPQ.byId.trade, {makeMarket, paths, options, BOOK, ITEMS, ICON});
})();
