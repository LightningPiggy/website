/* Build a Block (book page "Build a Block"): pick the 4 slips with the highest fees from the mempool,
   find the block Craig changed (its fingerprint no longer matches the next block's note), then the halving steps. */
(function () {
  const NAMES = ["Piggy", "Hodlnaut", "Schifty", "Satoshi", "Hal", "Torogoz", "Lion", "Llama", "Penguin", "Dino"];
  const ROOM = 4;
  const LETTERS = "ABCDEFGH";
  const pickName = (r, not) => { let n; do { n = NAMES[Math.floor(r() * NAMES.length)]; } while (n === not); return n; };

  /* 8 slips with 8 different fees (so the best 4 are always unique). The biggest payment pays the smallest fee:
     fees, not the size of a payment, decide what gets in. */
  function mempool(seed) {
    const r = LPQ.rng(seed * 7 + 3);
    const fees = LPQ.shuffle(Array.from({length: 20}, (_, i) => i + 1), r).slice(0, 8);
    const slips = fees.map((fee, i) => {
      const from = pickName(r);
      return {id: LETTERS[i], from, to: pickName(r, from), sats: 10 * (2 + Math.floor(r() * 49)), fee};
    });
    const low = slips.reduce((a, b) => (b.fee < a.fee ? b : a));
    low.sats = 100 * (8 + Math.floor(r() * 2)) + 10 * Math.floor(r() * 10); // 800..990, bigger than every other slip (max 500)
    return slips;
  }
  const best = slips => slips.slice().sort((a, b) => b.fee - a.fee).slice(0, ROOM).map(s => s.id).sort();

  /* 3 blocks of 3 slips. Craig changed one slip in block 1 or 2 (index t) so it pays him more.
     notes[k] is what block k wrote down about block k-1: the honest fingerprint from before the change. */
  function chain(seed) {
    const r = LPQ.rng(seed * 13 + 5);
    const blocks = Array.from({length: 3}, () => Array.from({length: 3}, () => {
      const from = pickName(r);
      return {from, to: pickName(r, from), sats: 5 * (2 + Math.floor(r() * 29))};
    }));
    const t = Math.floor(r() * 2), j = Math.floor(r() * 3);
    const slip = blocks[t][j];
    if (slip.from === "Craig") slip.from = "Hal";
    slip.to = "Craig";
    const fp = b => b.reduce((a, s) => a + s.sats, 0);
    const notes = [null, fp(blocks[0]), fp(blocks[1])];
    const old = slip.sats, plus = 10 * (2 + Math.floor(r() * 8));
    slip.sats = old + plus;
    return {blocks, notes, t, j, old, fps: blocks.map(fp)};
  }
  const broken = ch => [0, 1].filter(k => ch.notes[k + 1] !== ch.fps[k]);

  const HALF = [[3.25, 3.125, 3], [1.5, 1.625, 1.5625]];
  const HALF_RIGHT = [3.125, 1.5625];

  LPQ.register({
    id: "block", group: "bitcoin", hero: "dino", bolt: true,
    css: `.bk-slips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}
.bk-slip{border:3px solid var(--line);border-radius:12px;background:var(--gold-soft);padding:8px 10px;min-height:44px;text-align:left;font-size:15px;line-height:1.3;color:var(--ink)}
.bk-slip b{display:block;font-size:18px}
.bk-slip .bk-id{display:inline-block;min-width:24px;height:24px;border-radius:50%;background:var(--panel);border:2px solid var(--ink);text-align:center;font-weight:700;font-size:14px;line-height:20px;margin-right:4px}
.bk-slip .bk-fee{display:block;margin-top:4px;background:var(--pink-soft);color:var(--pink);font-weight:700;border-radius:6px;text-align:center;font-size:14px}
.bk-slip.on{border-color:var(--purple);background:var(--soft);outline:3px solid var(--purple)}
.bk-blockbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 12px;padding:10px;border:3px dashed var(--purple);border-radius:14px}
.bk-blockbar .bk-slot{width:44px;height:44px;border-radius:10px;border:2px solid var(--line);background:var(--panel);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:20px}
.bk-total{font-weight:700;font-size:18px;margin-left:auto}
.bk-chain{display:grid;grid-template-columns:minmax(0,1fr) 36px minmax(0,1fr) 36px minmax(0,1fr);gap:4px;align-items:center;margin:10px 0}
.bk-blk{border:3px solid var(--purple);border-radius:14px;background:var(--soft);padding:8px;text-align:left;font-size:14px;line-height:1.35;min-height:44px;color:var(--ink)}
.bk-blk .bk-h{display:block;margin:0 0 4px;font-family:"Luckiest Guy",cursive;color:var(--purple);font-size:18px;font-weight:400}
.bk-blk .bk-note{font-weight:700;display:block;margin-bottom:4px}
.bk-blk .bk-row{display:flex;justify-content:space-between;gap:4px;background:var(--panel);border-radius:6px;padding:1px 6px;margin:2px 0}
.bk-blk .bk-fp{display:block;margin-top:6px;font-weight:700;background:var(--gold-soft);border-radius:6px;padding:2px 6px}
.bk-blk.right{border-color:var(--good);background:var(--good-bg)}
.bk-blk.wrong{border-color:var(--bad);background:var(--bad-bg)}
.bk-row.craig{outline:2px solid var(--bad)}
.bk-link{text-align:center;color:var(--muted);line-height:0}
.bk-link svg{max-width:100%}
.bk-link.bad{color:var(--bad)}
.bk-stairs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0;font-weight:700;font-size:18px}
.bk-stairs span{border:2px solid var(--line);border-radius:10px;padding:6px 10px;min-width:44px;text-align:center;background:var(--gold-soft)}
.bk-stairs span.bk-q{background:var(--panel);border-style:dashed}
@media(max-width:700px){.bk-slips{grid-template-columns:repeat(2,minmax(0,1fr))}
.bk-chain{grid-template-columns:minmax(0,1fr)}.bk-link{transform:rotate(90deg)}}`,
    text: {
      en: {
        title: "Build a Block", sub: "Be a miner: pick the best fees", side: "Lightning Dino digs for blocks! A new block of payments joins the chain about every 10 minutes.",
        h1: "1. Fill your block", lead1: "These payment slips wait in the mempool, the waiting room for payments. Your block has room for only 4. Miners keep the fees, and all slips are the same size, so they pick the slips that pay the highest fees. Tap 4 slips!",
        pays: (a, b) => `${a} pays ${b}`, sats: n => `${n} sats`, fee: n => `fee: ${n} sats`, yourBlock: "Your block:", total: n => `Fees: ${n} sats`,
        more: n => `Pick ${n} more ${n === 1 ? "slip" : "slips"}.`, newPool: "New mempool", next: "Next",
        good1: n => `The best block! Total fees: ${n} sats.`, why1: "Miners keep the fees, so they choose the slips that pay the most. The big payment with the tiny fee waits for a later block.",
        swap: (a, fa, b, fb) => `Slip ${a} (fee ${fa}) is still waiting, but slip ${b} (fee ${fb}) is in your block. A miner would swap them!`,
        h2: "2. Who broke the chain?", lead2: "Each block writes down the fingerprint of the block before it: that links the blocks into a chain. Our toy fingerprint: add up all the sats in the block. Craig the trickster rat changed one slip in an old block. Which block did he change? Tap it!",
        blockN: n => `Block ${n}`, first: "The very first block!", note: (n, f) => `Fingerprint of block ${n}: ${f}`, fp: n => `Fingerprint: ${n}`,
        good2: (n, a, b, old, now) => `Caught you, Craig! In block ${n} he changed "${a} pays ${b}" from ${old} to ${now} sats. Now block ${n} adds up to a new fingerprint, and the next block's note no longer matches.`,
        why2: "Thousands of computers keep a copy of the chain and check every link, so everyone would notice. That's why old blocks are safe!",
        close: (n, m) => `Close! Block ${n} still has the right note: it wrote down block ${m}'s fingerprint from before. Which block no longer adds up to that?`,
        fine: n => `Block ${n} matches its link. Look for a note that doesn't match the fingerprint of the block before it.`,
        h3: "Bonus: the shrinking reward", lead3: "The miner of a new block also gets brand-new bitcoin, the block reward, plus all the fees. The reward started at 50 bitcoin and halves every 210,000 blocks.",
        ask3: "What comes next?", good3: "Yes! Half of the step before.", bad3: "Not quite: take half of the step before.",
        done: "Block built!", doneWhy: "You built the best block, caught Craig and finished the staircase. Miners pick the highest fees, every block remembers the one before it, and the reward halves every 210,000 blocks."
      },
      da: {
        title: "Byg en blok", sub: "Vær miner: vælg de bedste gebyrer", side: "Lightning Dino graver efter blokke! En ny blok med betalinger kommer på kæden cirka hvert 10. minut.",
        h1: "1. Fyld din blok", lead1: "Disse betalingssedler venter i mempoolen, venteværelset for betalinger. Din blok har kun plads til 4. Minerne får gebyrerne, og alle sedler er lige store, så de vælger de sedler, der betaler de højeste gebyrer. Tryk på 4 sedler!",
        pays: (a, b) => `${a} betaler ${b}`, sats: n => `${n} sats`, fee: n => `gebyr: ${n} sats`, yourBlock: "Din blok:", total: n => `Gebyrer: ${n} sats`,
        more: n => `Vælg ${n} ${n === 1 ? "seddel" : "sedler"} mere.`, newPool: "Ny mempool", next: "Næste",
        good1: n => `Den bedste blok! Gebyrer i alt: ${n} sats.`, why1: "Minerne får gebyrerne, så de vælger de sedler, der betaler mest. Den store betaling med det lille gebyr må vente på en senere blok.",
        swap: (a, fa, b, fb) => `Seddel ${a} (gebyr ${fa}) venter stadig, men seddel ${b} (gebyr ${fb}) er i din blok. En miner ville bytte dem!`,
        h2: "2. Hvem brød kæden?", lead2: "Hver blok skriver fingeraftrykket af blokken før den ned: sådan bliver blokkene til en kæde. Vores lege-fingeraftryk: læg alle sats i blokken sammen. Rotten Craig, den gamle snydepels, har ændret en seddel i en gammel blok. Hvilken blok? Tryk på den!",
        blockN: n => `Blok ${n}`, first: "Den allerførste blok!", note: (n, f) => `Fingeraftryk af blok ${n}: ${f}`, fp: n => `Fingeraftryk: ${n}`,
        good2: (n, a, b, old, now) => `Fanget, Craig! I blok ${n} ændrede han "${a} betaler ${b}" fra ${old} til ${now} sats. Nu giver blok ${n} et nyt fingeraftryk, og noten i den næste blok passer ikke længere.`,
        why2: "Tusindvis af computere har en kopi af kæden og tjekker hvert led, så alle ville opdage det. Derfor er gamle blokke sikre!",
        close: (n, m) => `Tæt på! Blok ${n} har den rigtige note: den skrev blok ${m}s gamle fingeraftryk ned. Hvilken blok giver ikke længere det tal?`,
        fine: n => `Blok ${n} passer med sit led. Find en note, der ikke passer med fingeraftrykket af blokken før.`,
        h3: "Bonus: den skrumpende belønning", lead3: "Den miner, der laver en ny blok, får også helt nye bitcoin, blokbelønningen, plus alle gebyrerne. Belønningen startede på 50 bitcoin og halveres for hver 210.000 blokke.",
        ask3: "Hvad kommer så?", good3: "Ja! Halvdelen af trinnet før.", bad3: "Ikke helt: tag halvdelen af trinnet før.",
        done: "Blokken er bygget!", doneWhy: "Du byggede den bedste blok, fangede Craig og gjorde trappen færdig. Minerne vælger de højeste gebyrer, hver blok husker blokken før, og belønningen halveres for hver 210.000 blokke."
      },
      de: {
        title: "Bau einen Block", sub: "Sei ein Miner: Nimm die besten Gebühren", side: "Lightning Dino gräbt nach Blöcken! Etwa alle 10 Minuten kommt ein neuer Block mit Zahlungen an die Kette.",
        h1: "1. Füll deinen Block", lead1: "Diese Zahlungszettel warten im Mempool, dem Wartezimmer für Zahlungen. In deinen Block passen nur 4. Der Miner bekommt die Gebühren, und alle Zettel sind gleich groß, also nimmt er die Zettel mit den höchsten Gebühren. Tippe 4 Zettel an!",
        pays: (a, b) => `${a} zahlt ${b}`, sats: n => `${n} Sats`, fee: n => `Gebühr: ${n} Sats`, yourBlock: "Dein Block:", total: n => `Gebühren: ${n} Sats`,
        more: n => `Wähl noch ${n} Zettel.`, newPool: "Neuer Mempool", next: "Weiter",
        good1: n => `Der beste Block! Gebühren gesamt: ${n} Sats.`, why1: "Der Miner bekommt die Gebühren, also nimmt er die Zettel, die am meisten zahlen. Die große Zahlung mit der winzigen Gebühr wartet auf einen späteren Block.",
        swap: (a, fa, b, fb) => `Zettel ${a} (Gebühr ${fa}) wartet noch, aber Zettel ${b} (Gebühr ${fb}) ist in deinem Block. Ein Miner würde sie tauschen!`,
        h2: "2. Wer hat die Kette zerbrochen?", lead2: "Jeder Block notiert den Fingerabdruck des Blocks davor: So entsteht eine Kette. Unser Spiel-Fingerabdruck: Zähl alle Sats im Block zusammen. Craig, die Schwindler-Ratte, hat einen Zettel in einem alten Block geändert. In welchem Block? Tippe ihn an!",
        blockN: n => `Block ${n}`, first: "Der allererste Block!", note: (n, f) => `Fingerabdruck von Block ${n}: ${f}`, fp: n => `Fingerabdruck: ${n}`,
        good2: (n, a, b, old, now) => `Erwischt, Craig! In Block ${n} hat er „${a} zahlt ${b}“ von ${old} auf ${now} Sats geändert. Jetzt hat Block ${n} einen neuen Fingerabdruck, und die Notiz im nächsten Block passt nicht mehr.`,
        why2: "Tausende Computer haben eine Kopie der Kette und prüfen jedes Glied, also würden es alle merken. Darum sind alte Blöcke sicher!",
        close: (n, m) => `Fast! Block ${n} hat die richtige Notiz: Er hat sich den Fingerabdruck von Block ${m} von früher notiert. Welcher Block ergibt diese Zahl nicht mehr?`,
        fine: n => `Block ${n} passt zu seinem Glied. Such eine Notiz, die nicht zum Fingerabdruck des Blocks davor passt.`,
        h3: "Bonus: die schrumpfende Belohnung", lead3: "Der Miner eines neuen Blocks bekommt auch ganz neue Bitcoin, die Blockbelohnung, und dazu alle Gebühren. Die Belohnung begann bei 50 Bitcoin und halbiert sich alle 210.000 Blöcke.",
        ask3: "Was kommt als Nächstes?", good3: "Ja! Die Hälfte der Stufe davor.", bad3: "Nicht ganz: Nimm die Hälfte der Stufe davor.",
        done: "Block gebaut!", doneWhy: "Du hast den besten Block gebaut, Craig erwischt und die Treppe fertig gemacht. Miner nehmen die höchsten Gebühren, jeder Block merkt sich den Block davor, und die Belohnung halbiert sich alle 210.000 Blöcke."
      },
      es: {
        title: "Construye un bloque", sub: "Hazte minero: elige las mejores comisiones", side: "¡Lightning Dino excava bloques! Más o menos cada 10 minutos se añade a la cadena un bloque nuevo de pagos.",
        h1: "1. Llena tu bloque", lead1: "Estos papelitos de pago esperan en la mempool, la sala de espera de los pagos. En tu bloque solo caben 4. Las comisiones son para el minero y todos los papelitos ocupan lo mismo, así que elige los papelitos que pagan las comisiones más altas. ¡Toca 4 papelitos!",
        pays: (a, b) => `${a} paga a ${b}`, sats: n => `${n} sats`, fee: n => `comisión: ${n} sats`, yourBlock: "Tu bloque:", total: n => `Comisiones: ${n} sats`,
        more: n => `Elige ${n} ${n === 1 ? "papelito" : "papelitos"} más.`, newPool: "Nueva mempool", next: "Siguiente",
        good1: n => `¡El mejor bloque! Comisiones en total: ${n} sats.`, why1: "Las comisiones son para el minero, así que elige los papelitos que más pagan. El pago grande con la comisión pequeñita espera a un bloque posterior.",
        swap: (a, fa, b, fb) => `El papelito ${a} (comisión ${fa}) sigue esperando, pero el papelito ${b} (comisión ${fb}) está en tu bloque. ¡Un minero los cambiaría!`,
        h2: "2. ¿Quién rompió la cadena?", lead2: "Cada bloque apunta la huella del bloque anterior: así los bloques forman una cadena. Nuestra huella de juguete: suma todos los sats del bloque. Craig, la rata tramposa, cambió un papelito de un bloque antiguo. ¿Qué bloque cambió? ¡Tócalo!",
        blockN: n => `Bloque ${n}`, first: "¡El primer bloque de todos!", note: (n, f) => `Huella del bloque ${n}: ${f}`, fp: n => `Huella: ${n}`,
        good2: (n, a, b, old, now) => `¡Te pillé, Craig! En el bloque ${n} cambió “${a} paga a ${b}” de ${old} a ${now} sats. Ahora el bloque ${n} tiene una huella nueva, y la nota del bloque siguiente ya no coincide.`,
        why2: "Miles de ordenadores guardan una copia de la cadena y revisan cada eslabón, así que todos se darían cuenta. ¡Por eso los bloques antiguos están seguros!",
        close: (n, m) => `¡Casi! El bloque ${n} tiene la nota correcta: apuntó la huella que tenía antes el bloque ${m}. ¿Qué bloque ya no suma ese número?`,
        fine: n => `El bloque ${n} coincide con su eslabón. Busca una nota que no coincida con la huella del bloque anterior.`,
        h3: "Extra: la recompensa que encoge", lead3: "El minero de un bloque nuevo también recibe bitcoins recién creados, la recompensa del bloque, más todas las comisiones. La recompensa empezó en 50 bitcoins y se reduce a la mitad cada 210.000 bloques.",
        ask3: "¿Qué viene después?", good3: "¡Sí! La mitad del escalón anterior.", bad3: "Casi: calcula la mitad del escalón anterior.",
        done: "¡Bloque construido!", doneWhy: "Has construido el mejor bloque, has pillado a Craig y has completado la escalera. Los mineros eligen las comisiones más altas, cada bloque recuerda el anterior y la recompensa se reduce a la mitad cada 210.000 bloques."
      }
    },
    init: () => ({step: 0, seed: 1, pick: [], ok1: null, chainSeed: 1, blk: null, half: [null, null], halfWrong: null}),
    render(ctx) {
      const {L, G, s, esc} = ctx;
      const n = ctx.num;
      const slips = mempool(s.seed);
      let h = `<h2>${esc(L.title)}</h2>${ctx.dots(3, [s.step > 0, s.step > 1, s.half[1] !== null].slice(0, s.step === 2 && s.half[1] !== null ? 3 : s.step), Math.min(s.step, 2))}`;
      if (s.step === 0) {
        const tot = slips.filter(x => s.pick.includes(x.id)).reduce((a, x) => a + x.fee, 0);
        h += `<h3 class="sub">${esc(L.h1)}</h3><p class="lead">${esc(L.lead1)}</p><div class="bk-slips">${slips.map(x =>
          `<button class="bk-slip${s.pick.includes(x.id) ? " on" : ""}" data-act="slip" data-id="${x.id}" aria-pressed="${s.pick.includes(x.id)}"${s.ok1 ? " disabled" : ""}>
          <span class="bk-id">${x.id}</span>${esc(L.pays(x.from, x.to))}<b>${esc(L.sats(n(x.sats)))}</b><span class="bk-fee">${esc(L.fee(n(x.fee)))}</span></button>`).join("")}</div>
          <div class="bk-blockbar"><b>${esc(L.yourBlock)}</b>${Array.from({length: ROOM}, (_, k) => `<span class="bk-slot">${esc(s.pick.slice().sort()[k] || "")}</span>`).join("")}
          <span class="bk-total" aria-live="polite">${esc(L.total(n(tot)))}</span></div>`;
        if (s.ok1) h += ctx.fb(true, L.good1(n(tot)), L.why1) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
        else {
          if (s.ok1 === false) {
            const right = best(slips), picked = slips.filter(x => s.pick.includes(x.id));
            const out = slips.filter(x => right.includes(x.id) && !s.pick.includes(x.id)).sort((a, b) => b.fee - a.fee)[0];
            const inn = picked.filter(x => !right.includes(x.id)).sort((a, b) => a.fee - b.fee)[0];
            h += ctx.fb(false, G.tryAgain, L.swap(out.id, n(out.fee), inn.id, n(inn.fee)));
          }
          h += `<div class="row">${s.pick.length === ROOM ? `<button class="btn go" data-act="check1">${esc(G.check)}</button>` : `<span class="muted">${esc(L.more(ROOM - s.pick.length))}</span>`}
            <button class="btn small" data-act="newpool">${esc(L.newPool)}</button></div>`;
        }
      } else if (s.step === 1) {
        const ch = chain(s.chainSeed), solved = s.blk === ch.t;
        const cards = ch.blocks.map((b, k) => `<button class="bk-blk${s.blk === k ? (solved ? " right" : " wrong") : ""}" data-act="blk" data-b="${k}"${solved ? " disabled" : ""}>
          <span class="bk-h">${esc(L.blockN(k + 1))}</span><span class="bk-note">${esc(k === 0 ? L.first : L.note(k, n(ch.notes[k])))}</span>
          ${b.map((x, j) => `<span class="bk-row${solved && k === ch.t && j === ch.j ? " craig" : ""}"><span>${esc(L.pays(x.from, x.to))}</span><b>${esc(n(x.sats))}</b></span>`).join("")}
          <span class="bk-fp">${esc(L.fp(n(ch.fps[k])))}</span></button>`);
        const link = k => { const bad = solved && k === ch.t, g = bad ? 8 : 0;
          return `<div class="bk-link${bad ? " bad" : ""}" aria-hidden="true"><svg viewBox="0 0 36 16" width="36" height="16"><rect x="${2 - g / 2}" y="3" width="17" height="10" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="${17 + g / 2}" y="3" width="17" height="10" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></div>`; };
        h += `<h3 class="sub">${esc(L.h2)}</h3><p class="lead">${esc(L.lead2)}</p><div class="bk-chain">${cards[0]}${link(0)}${cards[1]}${link(1)}${cards[2]}</div>`;
        if (solved) {
          const x = ch.blocks[ch.t][ch.j];
          h += ctx.fb(true, L.good2(ch.t + 1, x.from, x.to, n(ch.old), n(x.sats)), L.why2) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
        } else if (s.blk !== null) {
          h += ctx.fb(false, G.tryAgain, s.blk === ch.t + 1 ? L.close(s.blk + 1, s.blk) : L.fine(s.blk + 1));
        }
      } else {
        const k = s.half[0] === null ? 0 : s.half[1] === null ? 1 : 2;
        const shown = [50, 25, 12.5, 6.25].concat(s.half.filter(v => v !== null));
        h += `<h3 class="sub">${esc(L.h3)}</h3><p class="lead">${esc(L.lead3)}</p><div class="bk-stairs">${shown.map(v => `<span>${esc(n(v))}</span>`).join("")}${k < 2 ? `<span class="bk-q">?</span>` : ""}</div>`;
        if (k < 2) {
          h += `<p class="q">${esc(L.ask3)}</p><div class="opts">${HALF[k].map((v, i) => `<button class="opt${s.halfWrong === i ? " wrong" : ""}" data-act="half" data-v="${i}">${esc(n(v))}</button>`).join("")}</div>`;
          if (s.halfWrong !== null) h += ctx.fb(false, G.tryAgain, L.bad3);
        } else {
          ctx.award();
          h += ctx.fb(true, L.good3, "") + `<p class="score">${esc(L.done)}</p><p>${esc(L.doneWhy)}</p><button class="btn go" data-act="again">${esc(G.again)}</button>`;
        }
      }
      return h;
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset;
      if (act === "slip" && !s.ok1) {
        const i = s.pick.indexOf(d.id);
        if (i >= 0) s.pick.splice(i, 1); else if (s.pick.length < ROOM) s.pick.push(d.id);
        s.ok1 = null;
      } else if (act === "check1" && s.pick.length === ROOM) {
        s.ok1 = s.pick.slice().sort().join() === best(mempool(s.seed)).join();
      } else if (act === "newpool") { s.seed++; s.pick = []; s.ok1 = null; }
      else if (act === "next") {
        if (s.step === 0 && s.ok1) { s.step = 1; s.chainSeed = s.seed; s.blk = null; }
        else if (s.step === 1 && s.blk === chain(s.chainSeed).t) s.step = 2;
        else return false;
      } else if (act === "blk") {
        if (s.blk !== chain(s.chainSeed).t) s.blk = +d.b;
      } else if (act === "half") {
        const k = s.half[0] === null ? 0 : 1, v = HALF[k][+d.v];
        if (v === HALF_RIGHT[k]) { s.half[k] = v; s.halfWrong = null; } else s.halfWrong = +d.v;
      } else if (act === "again") { const seed = s.seed + 1; ctx.reset(); ctx.s.seed = seed; }
      else return false;
    },
    mempool, best, chain, broken, HALF, HALF_RIGHT
  });
})();
