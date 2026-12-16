/* Put the Story in Order (book page "Put the Story in Order"). Tap the cards in story order, then Check. */
(function () {
  // where each of the six cards comes in the story, counted from 0 (0 = its first scene), in the order the book prints them
  const ORDER_SHOWN = [6, 1, 8, 3, 5, 2];
  const RIGHT = ORDER_SHOWN.slice().sort((a, b) => a - b);          // the story's own order
  const PIC = {1: "piggy", 2: "piggy", 3: "hodlnaut", 5: "craig", 6: "rabbit", 8: "torogoz"};
  // the numbers a reader writes in the book's boxes, top-left to bottom-right (as the book's answers give them)
  const bookAnswer = () => ORDER_SHOWN.map(si => RIGHT.indexOf(si) + 1);
  // the shuffled pile for a seed; seed 0 is the book's own layout. Never already in order.
  function deal(seed) {
    if (!seed) return ORDER_SHOWN.slice();
    for (let k = 0; k < 50; k++) {
      const a = LPQ.shuffle(RIGHT, LPQ.rng(7001 + seed * 7919 + k));
      if (a.some((x, i) => x !== RIGHT[i])) return a;
    }
    return ORDER_SHOWN.slice();
  }
  const SVG = {
    1: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M23 2 8 23h10l-4 15 18-23H21z" fill="#ffc83d" stroke="#1e1630" stroke-width="2" stroke-linejoin="round"/></svg>`,
    2: `<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="26" rx="17" ry="10" fill="#5a3b1f"/><ellipse cx="20" cy="27" rx="12" ry="6" fill="#1e1630"/></svg>`
  };

  LPQ.register({
    id: "order", group: "story", hero: "rabbit", bolt: true,
    css: `.ord-lab{font-weight:700;margin:14px 0 6px}
.ord-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:700px){.ord-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ord-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:44px;width:100%;max-width:100%;
  padding:10px 8px;border:3px solid var(--line);border-radius:16px;background:var(--panel);color:var(--ink);font:inherit;font-size:15px;
  line-height:1.3;text-align:center;cursor:pointer;touch-action:manipulation;overflow-wrap:anywhere}
.ord-card:focus-visible{outline:3px solid var(--purple);outline-offset:2px}
.ord-pic{position:relative;width:64px;height:64px;flex:none}
.ord-pic img{width:64px;height:64px;object-fit:contain}
.ord-pic svg{position:absolute;right:-8px;bottom:-4px;width:34px;height:34px}
.ord-num{position:absolute;top:6px;left:6px;min-width:30px;height:30px;border-radius:50%;background:var(--gold);color:#1e1630;
  font-weight:700;display:flex;align-items:center;justify-content:center;font-size:16px}
.ord-slot{display:flex;align-items:center;justify-content:center;min-height:90px;border:3px dashed var(--line);border-radius:16px;
  color:var(--muted);font-weight:700;font-size:22px;background:var(--soft)}
.ord-card.ok{border-color:var(--good);background:var(--good-bg)}
.ord-card.no{border-color:var(--bad);background:var(--bad-bg)}
.ord-pile .ord-card{background:var(--gold-soft)}
.ord-why{margin:8px 0 0;padding-left:20px}
.ord-why li{margin:4px 0}`,
    text: {
      en: {
        title: "Put the Story in Order", sub: "Oh no, the story got mixed up!",
        side: "The White Rabbit was there when it happened. Can you remember how Lightning Piggy's story goes?",
        lead: "Oh no, the story got mixed up! Tap the cards in the order they happen in the story. Tap a card in your story to take it back.",
        yourStory: "Your story", cards: "Mixed-up cards", empty: "Tap a card below to start your story.",
        allPlaced: "All the cards are in your story. Press Check!",
        newP: "Mix them again", need: n => `Put ${n} more ${n === 1 ? "card" : "cards"} in your story first.`,
        cardsText: {
          1: "CRACK! Lightning strikes the truck and the piggy runs free.",
          2: "The piggy dives down a very deep rabbit hole.",
          3: "Hodlnaut the space cat gives him a lightning-bolt headlight.",
          5: "Craig the rat sends him the wrong way, towards the killer ants.",
          6: "The white rabbit gives him a map to the Chamber of Answers.",
          8: "Torogoz leads him out to a new, free world."
        },
        good: n => n === 1 ? "1 card is already in the right place." : `${n} cards are already in the right place.`,
        moveIt: (txt, at) => `"${txt}" is not number ${at}.`,
        hint: "Tap the red cards to take them back, then try again. Need help? Read the story at the start of the book.",
        win: "You put the whole story in order!",
        winWhy: "First the storm set the piggy free. Then he dived down the rabbit hole, got a light from Hodlnaut, was tricked by Craig and got a map from the White Rabbit. At last Torogoz led him out to a free world.",
        book: a => `In the book, write these numbers in the boxes from top-left to bottom-right: ${a}.`
      },
      da: {
        title: "Sæt historien i rækkefølge", sub: "Åh nej, historien er blevet blandet sammen!",
        side: "Den Hvide Kanin var med, da det skete. Kan du huske, hvordan Lightning Piggys historie går?",
        lead: "Åh nej, historien er blevet blandet sammen! Tryk på kortene i den rækkefølge, de sker i historien. Tryk på et kort i din historie for at tage det tilbage.",
        yourStory: "Din historie", cards: "Blandede kort", empty: "Tryk på et kort herunder for at starte din historie.",
        allPlaced: "Alle kortene er i din historie. Tryk på Tjek!",
        newP: "Bland dem igen", need: n => `Sæt ${n} kort mere i din historie først.`,
        cardsText: {
          1: "KRAK! Lynet slår ned i lastbilen, og grisen slipper fri.",
          2: "Grisen dykker ned i et meget dybt kaninhul.",
          3: "Rumkatten Hodlnaut giver ham en pandelampe formet som et lyn.",
          5: "Rotten Craig sender ham den forkerte vej, mod dræbermyrerne.",
          6: "Den hvide kanin giver ham et kort til Svarenes Kammer.",
          8: "Torogoz fører ham ud til en ny, fri verden."
        },
        good: n => n === 1 ? "1 kort er allerede på den rigtige plads." : `${n} kort er allerede på den rigtige plads.`,
        moveIt: (txt, at) => `»${txt}« er ikke nummer ${at}.`,
        hint: "Tryk på de røde kort for at tage dem tilbage, og prøv så igen. Brug for hjælp? Læs historien forrest i bogen.",
        win: "Du har sat hele historien i rækkefølge!",
        winWhy: "Først satte uvejret grisen fri. Så dykkede han ned i kaninhullet, fik et lys af Hodlnaut, blev narret af Craig og fik et kort af Den Hvide Kanin. Til sidst førte Torogoz ham ud til en fri verden.",
        book: a => `I bogen skriver du disse tal i felterne fra øverst til venstre til nederst til højre: ${a}.`
      },
      de: {
        title: "Ordne die Geschichte", sub: "Oh nein, die Geschichte ist durcheinandergeraten!",
        side: "Das Weiße Kaninchen war dabei, als es passiert ist. Weißt du noch, wie die Geschichte von Lightning Piggy geht?",
        lead: "Oh nein, die Geschichte ist durcheinandergeraten! Tippe die Karten in der Reihenfolge an, in der sie in der Geschichte passieren. Tippe eine Karte in deiner Geschichte an, um sie zurückzunehmen.",
        yourStory: "Deine Geschichte", cards: "Gemischte Karten", empty: "Tippe unten eine Karte an, um deine Geschichte zu beginnen.",
        allPlaced: "Alle Karten sind in deiner Geschichte. Drück auf Prüfen!",
        newP: "Noch mal mischen", need: n => `Leg zuerst noch ${n} ${n === 1 ? "Karte" : "Karten"} in deine Geschichte.`,
        cardsText: {
          1: "KRACH! Der Blitz trifft den Lastwagen, und das Schweinchen kommt frei.",
          2: "Das Schweinchen springt in einen sehr tiefen Kaninchenbau.",
          3: "Die Weltraumkatze Hodlnaut schenkt ihm eine Blitz-Stirnlampe.",
          5: "Die Ratte Craig schickt ihn in die falsche Richtung: zu den Killerameisen.",
          6: "Das Weiße Kaninchen gibt ihm eine Karte zur Kammer der Antworten.",
          8: "Torogoz führt ihn hinaus in eine neue, freie Welt."
        },
        good: n => n === 1 ? "1 Karte liegt schon an der richtigen Stelle." : `${n} Karten liegen schon an der richtigen Stelle.`,
        moveIt: (txt, at) => `„${txt}“ ist nicht Nummer ${at}.`,
        hint: "Tippe die roten Karten an, um sie zurückzunehmen, und versuch es dann noch mal. Brauchst du Hilfe? Lies die Geschichte vorne im Buch.",
        win: "Du hast die ganze Geschichte in die richtige Reihenfolge gebracht!",
        winWhy: "Zuerst hat das Gewitter Lightning Piggy befreit. Dann ist er in den Kaninchenbau gesprungen, hat von Hodlnaut eine Stirnlampe bekommen, wurde von Craig hereingelegt und hat vom Weißen Kaninchen eine Karte bekommen. Zum Schluss hat Torogoz ihn hinaus in eine freie Welt geführt.",
        book: a => `Schreib im Buch diese Zahlen in die Kästchen, von oben links bis unten rechts: ${a}.`
      },
      es: {
        title: "Ordena la historia", sub: "¡Oh, no! ¡La historia se ha desordenado!",
        side: "El Conejo Blanco estaba allí cuando pasó. ¿Recuerdas cómo es la historia de Lightning Piggy?",
        lead: "¡Oh, no! ¡La historia se ha desordenado! Toca las tarjetas en el orden en que pasan en la historia. Toca una tarjeta de tu historia para quitarla.",
        yourStory: "Tu historia", cards: "Tarjetas mezcladas", empty: "Toca una tarjeta de abajo para empezar tu historia.",
        allPlaced: "Todas las tarjetas están en tu historia. ¡Toca Comprobar!",
        newP: "Mezclar otra vez", need: n => `Primero pon ${n} ${n === 1 ? "tarjeta más" : "tarjetas más"} en tu historia.`,
        cardsText: {
          1: "¡CRAC! Un rayo cae sobre el camión y el cerdito escapa.",
          2: "El cerdito se mete en una madriguera muy profunda.",
          3: "El gato espacial Hodlnaut le da una linterna con forma de rayo.",
          5: "La rata Craig lo manda hacia las hormigas asesinas.",
          6: "El Conejo Blanco le da un mapa hacia la Cámara de las Respuestas.",
          8: "Torogoz lo guía hacia un mundo nuevo y libre."
        },
        good: n => n === 1 ? "1 tarjeta ya está en el lugar correcto." : `${n} tarjetas ya están en el lugar correcto.`,
        moveIt: (txt, at) => `«${txt}» no es la número ${at}.`,
        hint: "Toca las tarjetas rojas para quitarlas y vuelve a intentarlo. ¿Necesitas ayuda? Lee la historia al principio del libro.",
        win: "¡Has ordenado toda la historia!",
        winWhy: "Primero, la tormenta liberó al cerdito. Luego se metió en la madriguera, Hodlnaut le dio una linterna, Craig lo engañó y el Conejo Blanco le dio un mapa. Al final, Torogoz lo guio hacia un mundo libre.",
        book: a => `En el libro, escribe estos números en las casillas, de arriba a la izquierda hasta abajo a la derecha: ${a}.`
      }
    },
    init: () => ({seed: 0, placed: [], checked: false, won: false}),
    render(ctx) {
      const {L, G, s, esc} = ctx, pile = deal(s.seed).filter(si => !s.placed.includes(si));
      const marks = s.checked ? s.placed.map((si, i) => si === RIGHT[i]) : null;
      const pic = si => `<span class="ord-pic">${ctx.hero(PIC[si], "hero", "")}${SVG[si] || ""}</span>`;
      const card = (si, act, i) => {
        const cls = marks ? (marks[i] ? " ok" : " no") : "";
        const inner = `${i !== undefined ? `<span class="ord-num">${i + 1}</span>` : ""}${pic(si)}<span>${esc(L.cardsText[si])}</span>`;
        return s.won ? `<div class="ord-card${cls}">${inner}</div>` : `<button class="ord-card${cls}" data-act="${act}" data-si="${si}">${inner}</button>`;
      };
      const slots = RIGHT.map((_, i) => i < s.placed.length ? card(s.placed[i], "take", i) : `<div class="ord-slot" aria-hidden="true">${i + 1}</div>`).join("");
      let fb = "";
      if (s.won) {
        fb = ctx.fb(true, L.win, L.winWhy) + `<p class="tip">${esc(L.book(bookAnswer().join(", ")))}</p>` +
          `<button class="btn go" data-act="new" data-autofocus>${esc(G.again)}</button>`;
      } else if (s.checked) {
        const good = marks.filter(Boolean).length;
        const wrong = s.placed.map((si, i) => marks[i] ? "" : `<li>${esc(L.moveIt(L.cardsText[si], i + 1))}</li>`).join("");
        fb = ctx.fb(false, G.tryAgain, L.good(good)) + `<ul class="ord-why">${wrong}</ul><p class="muted">${esc(L.hint)}</p>`;
      }
      const full = s.placed.length === RIGHT.length;
      const controls = s.won ? "" : `<div class="row" style="margin-top:14px">
        <button class="btn go" data-act="check"${full ? "" : " disabled"}>${esc(G.check)}</button>
        <button class="btn small" data-act="new">${esc(L.newP)}</button>
        ${s.placed.length ? `<button class="btn small" data-act="clear">${esc(G.reset)}</button>` : ""}</div>
        ${full ? (s.checked ? "" : `<p class="muted">${esc(L.allPlaced)}</p>`) : `<p class="muted">${esc(s.placed.length ? L.need(RIGHT.length - s.placed.length) : L.empty)}</p>`}`;
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>
        <p class="ord-lab">${esc(L.yourStory)}</p><div class="ord-grid">${slots}</div>
        ${controls}${fb}
        ${pile.length && !s.won ? `<p class="ord-lab">${esc(L.cards)}</p><div class="ord-grid ord-pile">${pile.map(si => card(si, "put")).join("")}</div>` : ""}`;
    },
    click(act, el, ctx) {
      const s = ctx.s, si = +el.dataset.si;
      if (act === "put") {
        if (s.won || s.placed.includes(si) || !RIGHT.includes(si)) return false;
        s.placed.push(si); s.checked = false;
        // keep keyboard focus in the pile, or move it to Check when the story is full
        el.dataset.focus = s.placed.length === RIGHT.length ? "[data-act=check]" : ".ord-pile .ord-card";
      } else if (act === "take") {
        if (s.won) return false;
        s.placed = s.placed.filter(x => x !== si); s.checked = false;
      } else if (act === "check") {
        if (s.placed.length !== RIGHT.length) return false;
        s.checked = true;
        if (s.placed.every((x, i) => x === RIGHT[i])) { s.won = true; ctx.award(); }
      } else if (act === "clear") { s.placed = []; s.checked = false; }
      else if (act === "new") { const seed = s.seed + 1; Object.assign(s, {seed, placed: [], checked: false, won: false}); }
      else return false;
    },
    ORDER_SHOWN, RIGHT, deal, bookAnswer
  });
})();
