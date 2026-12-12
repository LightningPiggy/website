/* Meet the Heroes (book page "Meet the Lightning Heroes" + the facts on the hero colouring pages).
   A gallery of hero cards to read about, then a "Who is this?" game: 6 seeded rounds, 3 names each. */
(function () {
  // The book's three groups, in the book's order (page_meet in generator/book.py).
  const GROUPS = [
    ["crew", ["piggy", "hodlnaut", "schifty", "craig", "rabbit", "satoshi", "hal", "torogoz"]],
    ["family", ["chicken", "dino", "dog", "badger", "lion", "llama", "penguin", "squirrel"]],
    ["friends", ["kiki", "rufus", "toby", "ubel", "mcpiggy", "love"]]
  ];
  const KEYS = GROUPS.flatMap(g => g[1]);
  // Heroes that look too alike to be fair wrong answers next to each other (three piggies, two owls).
  const ALIKE = [["piggy", "mcpiggy", "love"], ["satoshi", "ubel"]];
  const alike = (a, b) => ALIKE.some(g => g.includes(a) && g.includes(b));
  const ROUNDS = 6;

  function makeRounds(seed) {
    const r = LPQ.rng(seed * 7919 + 13);
    return LPQ.shuffle(KEYS, r).slice(0, ROUNDS).map(k => {
      const others = LPQ.shuffle(KEYS.filter(o => o !== k && !alike(o, k)), r);
      const pick = [others[0]];
      for (const o of others.slice(1)) if (!alike(o, pick[0])) { pick.push(o); break; }
      return {k, opts: LPQ.shuffle([k, ...pick], r)};
    });
  }

  LPQ.register({
    id: "meet", group: "story", hero: "hodlnaut", bolt: true,
    css: `.mt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:8px 0 18px}
.mt-card{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-height:44px;padding:8px 4px;border:3px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);font:inherit;font-size:14px;font-weight:700;line-height:1.2;cursor:pointer;overflow-wrap:anywhere;text-align:center;min-width:0}
.mt-card img{width:100%;max-width:84px;height:78px;object-fit:contain}
.mt-card.on{border-color:var(--pink);background:var(--pink-soft)}
.mt-card:focus-visible,.mt-close:focus-visible,.mt-big:focus-visible{outline:3px solid var(--purple);outline-offset:2px}
.mt-big{display:grid;grid-template-columns:minmax(0,200px) minmax(0,1fr);gap:16px;align-items:center;border:3px solid var(--pink);border-radius:18px;background:var(--pink-soft);padding:14px;margin:8px 0 18px}
.mt-big img{width:100%;max-width:200px;max-height:220px;object-fit:contain;justify-self:center}
.mt-big h3{margin:0 0 6px;font-family:"Luckiest Guy",cursive;color:var(--purple);font-size:24px;font-weight:400}
.mt-big p{margin:0 0 12px;font-size:17px}
.mt-pic{display:flex;justify-content:center;align-items:center;background:#fff;border:3px solid var(--line);border-radius:18px;padding:12px;margin:10px auto;max-width:280px}
.mt-pic img{width:100%;max-width:220px;height:200px;object-fit:contain}
.mt-top{margin-bottom:12px}
.mt-odd{margin-top:8px}
@media(max-width:520px){.mt-big{grid-template-columns:minmax(0,1fr);text-align:center}.mt-big img{max-height:180px}}`,
    text: {
      en: {
        title: "Meet the Heroes", sub: "Who's who, and a guessing game", side: "Hodlnaut the space cat knows everyone in the rabbit hole. Come and say hello!",
        h: "Meet the Lightning Heroes", tabMeet: "Meet the heroes", tabGame: "Who is this?",
        lead: "Every hero has a lightning bolt and a sign that says 21,000 sats. You can pick any of them to show on the screen of a real Lightning Piggy! (Kiki, Rufus, Toby and Ubel Owl come from our friends at Ubel Owl Studios.)",
        tapHint: "Tap a hero to read about them.", close: "Close",
        groups: {crew: "The Origin Story crew", family: "The Lightning Family", friends: "Friends of the Piggy"},
        facts: {
          piggy: "Lightning Piggy is a Bitcoin piggy bank. His screen shows how many sats you have saved!",
          hodlnaut: "Hodlnaut the space cat floats deep in the rabbit hole and gave Piggy a lightning-bolt headlight to find the way.",
          schifty: "Schifty the golden monkey wanted to swap Piggy's light for a lump of rock. Piggy politely said: \"No, thank you!\"",
          craig: "Lost, hungry and scared, the piggy met a rat called Craig. Craig sent him the wrong way: straight towards a nest of killer ants! Uh-oh!",
          rabbit: "The orange-eyed white rabbit knows every tunnel of the rabbit hole. She gave Piggy a map!",
          satoshi: "Satoshi the wise owl writes code in the Chamber of Answers. Bitcoin's creator used the nym Satoshi Nakamoto, and to this day nobody knows who they really are!",
          hal: "Hal the panther is a cypherpunk: someone who writes code to keep people private and free.",
          torogoz: "Torogoz is a real bird too! It's the national bird of El Salvador, and it led Piggy out to a new, free world.",
          chicken: "Cluck! The chicken is a hero of the Lightning Family.",
          dino: "Secret tip: tap the little lightning bolt on a Lightning Piggy screen 3 times fast, and a hidden jumping game appears!",
          dog: "A loyal friend who always guards the piggy bank.",
          badger: "Honey badgers are famous for never giving up. Bitcoiners love them!",
          lion: "Lightning Lion is brave! It takes courage to save your sats instead of spending them straight away.",
          llama: "Lightning Llama is calm and patient. Saving a little bit every week really adds up!",
          penguin: "Lightning Penguin was one of the very first heroes you could choose to show on a Lightning Piggy screen.",
          squirrel: "Squirrels save nuts for winter. That's saving!",
          kiki: "Kiki is a friend from Ubel Owl Studios.",
          rufus: "Rufus is Kiki's pal from Ubel Owl Studios.",
          toby: "Toby is ready for an adventure!",
          ubel: "Ubel Owl gives the studio its name.",
          mcpiggy: "McPiggy is Lightning Piggy in his work cap.",
          love: "Thank you for colouring, puzzling and learning with the Lightning heroes. We love you!"
        },
        odd: "Spot the odd one out: one hero in the Origin Story crew is a bit of a trickster. Who is it, and what did he do? (Hint: read part 2 of the story.)",
        oddShow: "Show the answer", oddAns: "Craig the rat: he sent the piggy the wrong way, towards the killer ants.",
        gameLead: "Look at the picture. Which hero is it? Tap the right name.", pic: "Picture", sil: "Shadow",
        of: (i, n) => `Hero ${i} of ${n}`, itWas: n => `That one is ${n}.`, next: "Next",
        done: (s, n) => `You knew ${s} of ${n} heroes!`, wellDone: "Well done, hero spotter!", doneWhy: "Every hero you meet makes the rabbit hole a friendlier place.",
        newGame: "Play again with new heroes", back: "Back to the heroes", play: "Play \"Who is this?\""
      },
      da: {
        title: "Mød heltene", sub: "Hvem er hvem, og et gættespil", side: "Rumkatten Hodlnaut kender alle i kaninhullet. Kom og sig hej!",
        h: "Mød Lightning-heltene", tabMeet: "Mød heltene", tabGame: "Hvem er det?",
        lead: "Alle helte har et lyn og et skilt, hvor der står 21.000 sats. Du kan vælge hvem som helst af dem til skærmen på en rigtig Lightning Piggy! (Kiki, Rufus, Toby og Ubel Owl kommer fra vores venner hos Ubel Owl Studios.)",
        tapHint: "Tryk på en helt for at læse mere om den.", close: "Luk",
        groups: {crew: "Holdet fra historien", family: "Lightning-familien", friends: "Grisens venner"},
        facts: {
          piggy: "Lightning Piggy er en Bitcoin-sparegris. Hans skærm viser, hvor mange sats du har sparet!",
          hodlnaut: "Rumkatten Hodlnaut svæver dybt nede i kaninhullet og gav Piggy en pandelampe formet som et lyn, så han kunne finde vej.",
          schifty: "Den gyldne abe Schifty ville bytte Piggys lys for en klump sten. Piggy sagde høfligt: \"Nej tak!\"",
          craig: "Fortabt, sulten og bange mødte grisen en rotte ved navn Craig. Craig sendte ham den forkerte vej: lige mod en rede af dræbermyrer! Åh nej!",
          rabbit: "Den hvide kanin med de orange øjne kender alle tunneler i kaninhullet. Hun gav Piggy et kort!",
          satoshi: "Uglen Satoshi skriver kode i Svarenes Kammer. Bitcoins skaber brugte nymmet Satoshi Nakamoto, og den dag i dag ved ingen, hvem det i virkeligheden er!",
          hal: "Panteren Hal er en cypherpunk: en, der skriver kode for at holde folk private og frie.",
          torogoz: "Torogoz findes også i virkeligheden! Det er El Salvadors nationalfugl, og den førte Piggy ud til en ny, fri verden.",
          chicken: "Kluk! Hønen er en helt i Lightning-familien.",
          dino: "Hemmeligt tip: tryk hurtigt 3 gange på det lille lyn på en Lightning Piggy-skærm, så dukker et skjult hoppespil op!",
          dog: "En trofast ven, der altid vogter sparegrisen.",
          badger: "Honninggrævlinger er kendt for aldrig at give op. Bitcoinere elsker dem!",
          lion: "Lightning Lion er modig! Det kræver mod at spare sine sats i stedet for at bruge dem med det samme.",
          llama: "Lightning Llama er rolig og tålmodig. At spare lidt op hver uge bliver til meget!",
          penguin: "Lightning Penguin var en af de allerførste helte, man kunne vælge at vise på skærmen på en Lightning Piggy.",
          squirrel: "Egern sparer nødder til vinteren. Det er at spare op!",
          kiki: "Kiki er en ven fra Ubel Owl Studios.",
          rufus: "Rufus er Kikis kammerat fra Ubel Owl Studios.",
          toby: "Toby er klar til eventyr!",
          ubel: "Ubel Owl har givet studiet sit navn.",
          mcpiggy: "McPiggy er Lightning Piggy med arbejdskasket på.",
          love: "Tak, fordi du farvelagde, løste opgaver og lærte sammen med Lightning-heltene. Vi elsker dig!"
        },
        odd: "Find den, der ikke passer ind: én af heltene fra historien er lidt af en snydepels. Hvem er det, og hvad gjorde han? (Tip: læs del 2 af historien.)",
        oddShow: "Vis svaret", oddAns: "Rotten Craig: han sendte grisen den forkerte vej, mod dræbermyrerne.",
        gameLead: "Kig på billedet. Hvilken helt er det? Tryk på det rigtige navn.", pic: "Billede", sil: "Skygge",
        of: (i, n) => `Helt ${i} af ${n}`, itWas: n => `Det er ${n}.`, next: "Næste",
        done: (s, n) => `Du kendte ${s} af ${n} helte!`, wellDone: "Godt gået, heltespotter!", doneWhy: "Hver helt, du møder, gør kaninhullet til et venligere sted.",
        newGame: "Spil igen med nye helte", back: "Tilbage til heltene", play: "Spil \"Hvem er det?\""
      },
      de: {
        title: "Triff die Helden", sub: "Wer ist wer? Und ein Ratespiel", side: "Die Weltraumkatze Hodlnaut kennt jeden im Kaninchenbau. Komm und sag Hallo!",
        h: "Die Lightning-Helden", tabMeet: "Triff die Helden", tabGame: "Wer ist das?",
        lead: "Jeder Held hat einen Blitz und ein Schild mit 21.000 Sats. Du kannst jeden von ihnen auf dem Bildschirm eines echten Lightning Piggy zeigen! (Kiki, Rufus, Toby und Ubel Owl kommen von unseren Freunden bei Ubel Owl Studios.)",
        tapHint: "Tippe auf einen Helden, um mehr über ihn zu lesen.", close: "Schließen",
        groups: {crew: "Die Helden der Geschichte", family: "Die Lightning-Familie", friends: "Freunde von Piggy"},
        facts: {
          piggy: "Lightning Piggy ist ein Bitcoin-Sparschwein. Sein Bildschirm zeigt, wie viele Sats du gespart hast!",
          hodlnaut: "Die Weltraumkatze Hodlnaut schwebt tief im Kaninchenbau und schenkte Piggy eine Blitz-Stirnlampe, damit er den Weg findet.",
          schifty: "Der goldene Affe Schifty wollte Piggys Lampe gegen einen Steinklumpen tauschen. Piggy sagte höflich: „Nein, danke!“",
          craig: "Verirrt, hungrig und ängstlich traf das Schweinchen eine Ratte namens Craig. Craig schickte ihn in die falsche Richtung: direkt zu einem Nest voller Killerameisen! Oh nein!",
          rabbit: "Das Weiße Kaninchen mit den orangen Augen kennt jeden Tunnel im Kaninchenbau. Es gab Piggy eine Karte!",
          satoshi: "Die weise Eule Satoshi schreibt Code in der Kammer der Antworten. Der Erfinder von Bitcoin nannte sich Satoshi Nakamoto, und bis heute weiß niemand, wer das wirklich ist!",
          hal: "Der Panther Hal ist ein Cypherpunk: jemand, der Code schreibt, damit Menschen privat und frei bleiben.",
          torogoz: "Den Torogoz gibt es wirklich! Er ist der Nationalvogel von El Salvador und führte Piggy hinaus in eine neue, freie Welt.",
          chicken: "Gack! Das Huhn ist ein Held der Lightning-Familie.",
          dino: "Geheimtipp: Tippe 3-mal schnell auf den kleinen Blitz auf dem Bildschirm eines Lightning Piggy, dann erscheint ein verstecktes Hüpfspiel!",
          dog: "Ein treuer Freund, der immer das Sparschwein bewacht.",
          badger: "Honigdachse sind berühmt dafür, nie aufzugeben. Bitcoiner lieben sie!",
          lion: "Lightning Lion ist mutig! Es braucht Mut, seine Sats zu sparen, statt sie gleich auszugeben.",
          llama: "Lightning Llama ist ruhig und geduldig. Wer jede Woche ein bisschen spart, hat bald eine Menge!",
          penguin: "Lightning Penguin war einer der allerersten Helden, die man auf dem Bildschirm eines Lightning Piggy zeigen konnte.",
          squirrel: "Eichhörnchen sammeln Nüsse für den Winter. Das ist Sparen!",
          kiki: "Kiki ist eine Freundin von Ubel Owl Studios.",
          rufus: "Rufus ist Kikis Kumpel von Ubel Owl Studios.",
          toby: "Toby ist bereit für ein Abenteuer!",
          ubel: "Ubel Owl hat dem Studio seinen Namen gegeben.",
          mcpiggy: "McPiggy ist Lightning Piggy mit Arbeitsmütze.",
          love: "Danke, dass du mit den Lightning-Helden gemalt, gerätselt und gelernt hast. Wir haben dich lieb!"
        },
        odd: "Wer tanzt aus der Reihe? Einer aus der Geschichte ist ein kleiner Schwindler. Wer ist es, und was hat er getan? (Tipp: Lies Teil 2 der Geschichte.)",
        oddShow: "Antwort zeigen", oddAns: "Die Ratte Craig: Er schickte das Schweinchen in die falsche Richtung, zu den Killerameisen.",
        gameLead: "Schau dir das Bild an. Welcher Held ist das? Tippe auf den richtigen Namen.", pic: "Bild", sil: "Schatten",
        of: (i, n) => `Held ${i} von ${n}`, itWas: n => `Das ist ${n}.`, next: "Weiter",
        done: (s, n) => `Du hast ${s} von ${n} Helden erkannt!`, wellDone: "Super gemacht, Heldenprofi!", doneWhy: "Jeder Held, den du kennenlernst, macht den Kaninchenbau zu einem freundlicheren Ort.",
        newGame: "Noch mal mit neuen Helden spielen", back: "Zurück zu den Helden", play: "Spiel „Wer ist das?“"
      },
      es: {
        title: "Conoce a los héroes", sub: "Quién es quién y un juego de adivinanzas", side: "El gato espacial Hodlnaut conoce a todos en la madriguera. ¡Ven a saludar!",
        h: "Conoce a los héroes Lightning", tabMeet: "Conoce a los héroes", tabGame: "¿Quién es?",
        lead: "Cada héroe tiene un rayo y un cartel que dice 21.000 sats. ¡Puedes elegir a cualquiera para la pantalla de un Lightning Piggy de verdad! (Kiki, Rufus, Toby y Ubel Owl vienen de nuestros amigos de Ubel Owl Studios.)",
        tapHint: "Toca a un héroe para leer sobre él.", close: "Cerrar",
        groups: {crew: "El equipo de la historia", family: "La familia Lightning", friends: "Amigos de Piggy"},
        facts: {
          piggy: "Lightning Piggy es una alcancía de Bitcoin. ¡Su pantalla muestra cuántos sats has ahorrado!",
          hodlnaut: "El gato espacial Hodlnaut flota en lo más hondo de la madriguera y le dio a Piggy una linterna con forma de rayo para encontrar el camino.",
          schifty: "El mono dorado Schifty quería cambiarle la luz a Piggy por una piedra. Piggy dijo con educación: «¡No, gracias!»",
          craig: "Perdido, hambriento y asustado, el cerdito conoció a una rata llamada Craig. Craig lo mandó por el camino equivocado: ¡directo a un nido de hormigas asesinas! ¡Oh, no!",
          rabbit: "El Conejo Blanco, de ojos naranjas, conoce todos los túneles de la madriguera. ¡Le dio un mapa a Piggy!",
          satoshi: "El sabio búho Satoshi escribe código en la Cámara de las Respuestas. El creador de Bitcoin usaba el nym Satoshi Nakamoto, ¡y hasta hoy nadie sabe quién es en realidad!",
          hal: "La pantera Hal es cypherpunk: alguien que escribe código para que la gente tenga privacidad y libertad.",
          torogoz: "¡El torogoz también es un pájaro de verdad! Es el ave nacional de El Salvador, y guio a Piggy hacia un mundo nuevo y libre.",
          chicken: "¡Cloc, cloc! La gallina es una heroína de la familia Lightning.",
          dino: "Truco secreto: toca 3 veces rápido el rayito de la pantalla de un Lightning Piggy, ¡y aparece un juego de saltos escondido!",
          dog: "Un amigo fiel que siempre vigila la alcancía.",
          badger: "Los tejones de la miel son famosos por no rendirse nunca. ¡A los bitcoiners les encantan!",
          lion: "¡Lightning Lion es valiente! Hace falta valor para ahorrar tus sats en vez de gastarlos enseguida.",
          llama: "Lightning Llama es tranquila y paciente. ¡Ahorrar un poquito cada semana suma mucho!",
          penguin: "Lightning Penguin fue uno de los primeros héroes que se podían elegir para la pantalla de un Lightning Piggy.",
          squirrel: "Las ardillas guardan nueces para el invierno. ¡Eso es ahorrar!",
          kiki: "Kiki es una amiga de Ubel Owl Studios.",
          rufus: "Rufus es el compañero de Kiki en Ubel Owl Studios.",
          toby: "¡Toby está listo para una aventura!",
          ubel: "Ubel Owl le da nombre al estudio.",
          mcpiggy: "McPiggy es Lightning Piggy con su gorra de trabajo.",
          love: "Gracias por colorear, resolver y aprender con los héroes Lightning. ¡Te queremos!"
        },
        odd: "Busca al tramposo: uno de los personajes de la historia es un poco pillo. ¿Quién es y qué hizo? (Pista: lee la parte 2 de la historia.)",
        oddShow: "Ver la respuesta", oddAns: "La rata Craig: mandó al cerdito por el camino equivocado, hacia las hormigas asesinas.",
        gameLead: "Mira el dibujo. ¿Qué héroe es? Toca el nombre correcto.", pic: "Dibujo", sil: "Sombra",
        of: (i, n) => `Héroe ${i} de ${n}`, itWas: n => `Es ${n}.`, next: "Siguiente",
        done: (s, n) => `¡Reconociste ${s} de ${n} héroes!`, wellDone: "¡Muy bien, experto en héroes!", doneWhy: "Cada héroe que conoces hace de la madriguera un lugar más amable.",
        newGame: "Jugar otra vez con héroes nuevos", back: "Volver a los héroes", play: "Jugar a «¿Quién es?»"
      }
    },
    init: () => ({view: "meet", open: null, odd: false, mode: "pic", seed: 1, rounds: makeRounds(1), i: 0, answers: [], picked: null}),
    render(ctx) {
      const {L, G, s, esc, names} = ctx;
      const tabs = `<div class="row mt-top"><div class="seg"><button data-act="view" data-v="meet" aria-pressed="${s.view === "meet"}">${esc(L.tabMeet)}</button><button data-act="view" data-v="game" aria-pressed="${s.view === "game"}">${esc(L.tabGame)}</button></div></div>`;
      let body = "";
      if (s.view === "meet") {
        body += `<p class="lead">${esc(L.lead)}</p><p class="muted">${esc(L.tapHint)}</p>`;
        for (const [g, keys] of GROUPS) {
          body += `<h3 class="sub">${esc(L.groups[g])}</h3><div class="mt-grid">${keys.map(k =>
            `<button class="mt-card${s.open === k ? " on" : ""}" data-act="open" data-k="${k}" aria-pressed="${s.open === k}">${ctx.img(`img/hero/${k}.webp`, "")}<span>${esc(names[k])}</span></button>`).join("")}</div>`;
          // The big card opens right under its own group, so a child on a phone sees it next to where they tapped.
          if (keys.includes(s.open)) {
            const k = s.open;
            body += `<div class="mt-big" role="region" aria-label="${esc(names[k])}" tabindex="-1" data-autofocus>${ctx.img(`img/hero/${k}.webp`, names[k])}<div><h3>${esc(names[k])}</h3><p>${esc(L.facts[k])}</p><button class="btn small mt-close" data-act="close" data-focus='[data-act="open"][data-k="${k}"]'>${esc(L.close)}</button></div></div>`;
          }
        }
        body += `<div class="tip">${esc(L.odd)}${s.odd ? `<div class="mt-odd"><b>${esc(L.oddAns)}</b></div>` : `<div class="mt-odd"><button class="btn small" data-act="odd">${esc(L.oddShow)}</button></div>`}</div>`;
        body += `<div class="row"><button class="btn go" data-act="view" data-v="game">${esc(L.play)}</button></div>`;
      } else {
        const n = s.rounds.length;
        body += `<p class="lead">${esc(L.gameLead)}</p><div class="row" style="margin-bottom:8px"><div class="seg"><button data-act="mode" data-v="pic" aria-pressed="${s.mode === "pic"}">${esc(L.pic)}</button><button data-act="mode" data-v="sil" aria-pressed="${s.mode === "sil"}">${esc(L.sil)}</button></div></div>${ctx.dots(n, s.answers, s.i)}`;
        if (s.i >= n) {
          body += `<p class="score">${esc(L.done(s.answers.filter(Boolean).length, n))}</p>${ctx.fb(true, L.wellDone, L.doneWhy)}<div class="row"><button class="btn go" data-act="again" data-autofocus>${esc(L.newGame)}</button><button class="btn" data-act="view" data-v="meet">${esc(L.back)}</button></div>`;
        } else {
          const {k, opts} = s.rounds[s.i];
          body += `<p class="muted">${esc(L.of(s.i + 1, n))}</p><div class="mt-pic">${ctx.img(`img/${s.mode === "sil" ? "sil" : "hero"}/${k}.webp`, L.tabGame)}</div>
            <div class="opts">${opts.map(o => `<button class="opt ${s.picked === null ? "" : o === k ? "right" : o === s.picked ? "wrong" : ""}" data-act="pick" data-k="${o}" ${s.picked === null ? "" : "disabled"}>${esc(names[o])}</button>`).join("")}</div>`;
          if (s.picked !== null) {
            const good = s.picked === k;
            body += ctx.fb(good, good ? G.right : L.itWas(names[k]), L.facts[k]) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
          }
        }
      }
      return `<h2>${esc(L.h)}</h2>${tabs}${body}`;
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset;
      if (act === "view") { s.view = d.v === "game" ? "game" : "meet"; }
      else if (act === "open") { s.open = KEYS.includes(d.k) ? d.k : null; }
      else if (act === "close") s.open = null;
      else if (act === "odd") s.odd = true;
      else if (act === "mode") s.mode = d.v === "sil" ? "sil" : "pic";
      else if (act === "pick") {
        const r = s.rounds[s.i];
        if (!r || s.picked !== null || !r.opts.includes(d.k)) return false;
        s.picked = d.k; s.answers.push(d.k === r.k);
      } else if (act === "next") {
        if (s.picked === null) return false;
        s.i++; s.picked = null;
        if (s.i >= s.rounds.length) ctx.award(); // the bolt is for playing all the rounds
      }
      else if (act === "again") { s.seed++; s.rounds = makeRounds(s.seed); s.i = 0; s.answers = []; s.picked = null; }
      else return false;
    },
    makeRounds, GROUPS, KEYS, ALIKE, ROUNDS
  });
})();
