/* Piggy's Secret Seal (book page "Piggy's Secret Seal"): digital signatures explained with a wax seal.
   Part 1: compare the seal on each letter with Piggy's public seal print (Real / Fake, with why).
   Part 2: seal your own letter with a toy seal, change one word, and watch the check fail. */
(function () {
  const REAL = {dots: [0, 1, 3, 6], flip: false};          // Piggy's seal: the same as in the book
  const KINDS = ["missing", "extra", "moved", "flip"];       // the copycat tricks

  /* One round of 6 letters from a seed: 2 or 3 real, exactly 1 changed after sealing, the rest fakes
     that each use a different trick. nLetters = how many plain letters the language has. */
  function makeRound(seed, nLetters, nChanged) {
    const r = LPQ.rng(seed * 7919 + 17);
    const pick = arr => arr[Math.floor(r() * arr.length)];
    const nReal = 2 + Math.floor(r() * 2), nFake = 6 - nReal - 1;
    const kinds = LPQ.shuffle(KINDS, r).slice(0, nFake);
    const msgs = LPQ.shuffle(Array.from({length: nLetters}, (_, i) => i), r);
    const out = [];
    for (let k = 0; k < nReal; k++) out.push({kind: "real", msg: msgs.pop(), dots: REAL.dots.slice(), flip: false});
    for (const kind of kinds) {
      let dots = REAL.dots.slice(), flip = false;
      const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(d => !dots.includes(d));
      if (kind === "missing") dots.splice(Math.floor(r() * dots.length), 1);
      else if (kind === "extra") dots.push(pick(free));
      else if (kind === "moved") { dots.splice(Math.floor(r() * dots.length), 1); dots.push(pick(free)); }
      else flip = true;
      out.push({kind, msg: msgs.pop(), dots: dots.sort((a, b) => a - b), flip});
    }
    out.push({kind: "changed", msg: Math.floor(r() * nChanged), dots: REAL.dots.slice(), flip: false});
    return LPQ.shuffle(out, r);
  }
  const sameSeal = l => l.flip === REAL.flip && l.dots.join() === REAL.dots.join();
  const isReal = l => l.kind !== "changed" && sameSeal(l);   // what a seal checker says

  /* The toy seal for part 2: 12 dots worked out from the message's letters, mixed with a secret number.
     XOR with the secret keeps different messages different, so the test only has to check the messages. */
  function msgHash(s) {
    let h = 2166136261;
    for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
    return (h ^ (h >>> 12) ^ (h >>> 24)) & 0xfff;
  }
  const toySeal = (secret, msg) => (msgHash(msg) ^ secret) & 0xfff;
  const bitsToDots = v => Array.from({length: 12}, (_, i) => i).filter(i => v >> i & 1);
  const signMsg = (L, a, b) => L.signTpl.replace("{a}", L.signA[a]).replace("{b}", L.signB[b]);

  /* A seal as inline SVG: rings, a bolt (mirrored when flip) and dots on n spots (spot 0 at the top, clockwise). */
  function sealSvg(dots, flip, n, size, label, ghosts) {
    const pts = [[0.62, 1.0], [0.12, 0.42], [0.46, 0.42], [0.32, 0.0], [0.9, 0.6], [0.55, 0.6], [0.78, 1.0]];
    const bh = 41, bw = bh * 0.7;
    const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${((flip ? -1 : 1) * (x - 0.5) * bw).toFixed(1)} ${((0.5 - y) * bh).toFixed(1)}`).join(" ") + "Z";
    const spot = k => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [(Math.cos(a) * 32).toFixed(1), (Math.sin(a) * 32).toFixed(1)]; };
    const dotsSvg = Array.from({length: n}, (_, k) => k).map(k => {
      const [x, y] = spot(k);
      if (dots.includes(k)) return `<circle cx="${x}" cy="${y}" r="${n > 8 ? 4.6 : 5.2}" fill="#1e1630"/>`;
      return ghosts ? `<circle cx="${x}" cy="${y}" r="3.2" fill="none" stroke="#1e1630" stroke-opacity=".3" stroke-width="1.2"/>` : "";
    }).join("");
    return `<svg class="sl-seal" viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="${LPQ.esc(label)}">
      <circle r="47" fill="#ffe6f3" stroke="#1e1630" stroke-width="3"/><circle r="40" fill="none" stroke="#1e1630" stroke-width="1.6"/>
      <path d="${path}" fill="#ffd700" stroke="#1e1630" stroke-width="2.2" stroke-linejoin="round"/>${dotsSvg}</svg>`;
  }

  /* Screen readers get the seal described in words: which spots have dots and which way the bolt points. */
  const ariaSeal = (L, label, dots, flip) => `${label}: ${dots.length} ${L.ariaDots} ${dots.map(d => d + 1).join(", ")}; ${flip ? L.boltFlip : L.boltOk}`;

  const T = {
    en: {
      title: "Piggy's Secret Seal", sub: "Real or fake? Check the seals", side: "Lightning Dog checks every seal very closely. Can you spot the copycats?",
      h: "Piggy's Secret Seal",
      lead: "Lightning Piggy has a secret stamp that only he owns. He never shows it and never shares it, just like a private key. But everyone has seen his seal print, just like a public key, so anyone can check a letter. Tricksters try to copy it!",
      pub: "Piggy's public seal print", onLetter: "Seal on this letter", ariaDots: "dots on spots", boltOk: "bolt the normal way", boltFlip: "bolt mirrored", q: "Did Piggy really send this letter?",
      real: "Real", fake: "Fake", next: "Next letter", oops: "Not this time. Look again:",
      why: {
        real: "Same bolt, same dots in the same places, and nothing was changed. Only Piggy's secret stamp can make this seal.",
        missing: "Count the dots: one is missing. Whoever made this seal does not have Piggy's secret stamp.",
        extra: "Count the dots: there is one too many. A copycat made this seal.",
        moved: "One dot is in the wrong place. Close, but it is not Piggy's seal!",
        flip: "The bolt points the wrong way. A copycat made it back to front.",
        changed: "The seal print is perfect, but a word was crossed out and changed after sealing. A Bitcoin seal fits only the exact message, so the check fails."
      },
      score: (s, n) => `${s} of ${n} letters checked correctly!`,
      pass: "Super seal checker! Now try sealing a letter yourself.", retry: "Seal checking takes practice. Get 5 right to go on: try a new set of letters!",
      newLetters: "New letters",
      letters: ["Dear Hodlnaut, thank you for the lightning headlight!", "Dear Satoshi, I loved your secret code puzzle!",
        "Dear White Rabbit, thank you for the map!", "Dear Torogoz, see you at sunrise for our flight home!",
        "Dear Hal, shall we write some code together on Saturday?", "Dear Lightning Squirrel, how many acorns have you saved?",
        "Dear Lightning Llama, slow and steady saving wins!", "Dear Lightning Lion, I saved 21 sats this week!"],
      changed: [["Dear Torogoz, please send ", "10", "1,000", " sats to Craig."],
        ["Dear McPiggy, meet me at the ", "park", "ant nest", " at noon!"]],
      p2h: "Seal your own letter", p2lead: "Pick the words, then press your secret stamp on the letter.",
      signTpl: "Dear {a}, I will share {b} acorns with you!",
      signA: ["Hodlnaut", "Satoshi", "Torogoz", "Hal"], signB: ["2", "5", "10", "100"],
      wordA: "Who gets it?", wordB: "How many acorns?", seal: "Seal it with my secret stamp", yourSeal: "Your seal",
      craig: "Now pretend to be Craig the trickster: change one word in your sealed letter.",
      predictQ: "Craig changed a word. Will the seal still fit?", yes: "Yes, it still fits", no: "No, the check fails",
      fits: "The seal fits! This is exactly the message that was sealed.",
      fails: "The check fails! The seal does not fit this message.",
      failWhy: "The seal was made for the old message. The new message would need a new seal, and only your secret stamp can make it. Change the word back, and the seal fits again.",
      predRight: "You guessed it!", predWrong: "Surprise!",
      toy: "This is a toy: here the dots are worked out from the letters of the message, mixed with a secret number hidden in your stamp. Real Bitcoin seals (digital signatures) use much bigger maths: anyone can check them with the public key, but nobody can work out the secret key from them.",
      big: "Secret codes hide a message. A seal proves who sent it. Bitcoin uses seals (digital signatures): payments are not hidden, but only the owner of the secret key can sign them, and everyone can check. That's why you never share your secret key or seed words.",
      newSeal: "Seal a new letter"
    },
    da: {
      title: "Piggys hemmelige segl", sub: "Ægte eller falsk? Tjek seglene", side: "Lightning Dog tjekker hvert segl meget nøje. Kan du finde kopisterne?",
      h: "Piggys hemmelige segl",
      lead: "Lightning Piggy har et hemmeligt stempel, som kun han ejer. Han viser det aldrig og deler det aldrig, ligesom en privat nøgle. Men alle har set hans seglaftryk, ligesom en offentlig nøgle, så alle kan tjekke et brev. Snydere prøver at kopiere det!",
      pub: "Piggys offentlige seglaftryk", onLetter: "Seglet på dette brev", ariaDots: "prikker på pladserne", boltOk: "lynet vender rigtigt", boltFlip: "lynet er spejlvendt", q: "Har Piggy virkelig sendt dette brev?",
      real: "Ægte", fake: "Falsk", next: "Næste brev", oops: "Ikke denne gang. Kig igen:",
      why: {
        real: "Samme lyn, samme prikker på samme pladser, og intet er ændret. Kun Piggys hemmelige stempel kan lave dette segl.",
        missing: "Tæl prikkerne: der mangler en. Den, der lavede dette segl, har ikke Piggys hemmelige stempel.",
        extra: "Tæl prikkerne: der er en for meget. En kopist har lavet dette segl.",
        moved: "En prik sidder det forkerte sted. Tæt på, men det er ikke Piggys segl!",
        flip: "Lynet vender forkert. En kopist har lavet det spejlvendt.",
        changed: "Seglaftrykket er perfekt, men et ord er streget ud og ændret efter forseglingen. Et Bitcoin-segl passer kun til præcis den besked, så tjekket går galt."
      },
      score: (s, n) => `${s} af ${n} breve tjekket rigtigt!`,
      pass: "Du er en super segltjekker! Prøv nu selv at forsegle et brev.", retry: "Det kræver øvelse at tjekke segl. Få 5 rigtige for at gå videre: prøv nye breve!",
      newLetters: "Nye breve",
      letters: ["Kære Hodlnaut! Tak for lyn-pandelampen!", "Kære Satoshi! Jeg elskede din hemmelige kodegåde!",
        "Kære Hvide Kanin! Tak for kortet!", "Kære Torogoz! Vi ses ved solopgang til vores flyvetur hjem!",
        "Kære Hal! Skal vi skrive noget kode sammen på lørdag?", "Kære Lightning Squirrel! Hvor mange agern har du sparet?",
        "Kære Lightning Llama! Langsom og stabil opsparing vinder!", "Kære Lightning Lion! Jeg sparede 21 sats i denne uge!"],
      changed: [["Kære Torogoz! Send venligst ", "10", "1.000", " sats til Craig."],
        ["Kære McPiggy! Mød mig ved ", "parken", "myreboet", " klokken tolv!"]],
      p2h: "Forsegl dit eget brev", p2lead: "Vælg ordene, og tryk så dit hemmelige stempel på brevet.",
      signTpl: "Kære {a}! Jeg deler {b} agern med dig!",
      signA: ["Hodlnaut", "Satoshi", "Torogoz", "Hal"], signB: ["2", "5", "10", "100"],
      wordA: "Hvem får det?", wordB: "Hvor mange agern?", seal: "Forsegl med mit hemmelige stempel", yourSeal: "Dit segl",
      craig: "Lad nu som om, du er snyderen Craig: ændr ét ord i dit forseglede brev.",
      predictQ: "Craig har ændret et ord. Passer seglet stadig?", yes: "Ja, det passer stadig", no: "Nej, tjekket går galt",
      fits: "Seglet passer! Det er præcis den besked, der blev forseglet.",
      fails: "Tjekket går galt! Seglet passer ikke til denne besked.",
      failWhy: "Seglet blev lavet til den gamle besked. Den nye besked skulle have et nyt segl, og kun dit hemmelige stempel kan lave det. Ændr ordet tilbage, så passer seglet igen.",
      predRight: "Du gættede rigtigt!", predWrong: "Overraskelse!",
      toy: "Det her er bare et legetøjs-segl: her regnes prikkerne ud fra bogstaverne i beskeden, blandet med et hemmeligt tal, der er gemt i dit stempel. Rigtige Bitcoin-segl (digitale signaturer) bruger meget større matematik: alle kan tjekke dem med den offentlige nøgle, men ingen kan regne den hemmelige nøgle ud fra dem.",
      big: "Hemmelige koder skjuler en besked. Et segl beviser, hvem der sendte den. Bitcoin bruger segl (digitale signaturer): betalinger er ikke skjulte, men kun ejeren af den hemmelige nøgle kan underskrive dem, og alle kan tjekke dem. Derfor deler du aldrig din hemmelige nøgle eller din seed-frase.",
      newSeal: "Forsegl et nyt brev"
    },
    de: {
      title: "Piggys geheimes Siegel", sub: "Echt oder gefälscht? Prüf die Siegel", side: "Lightning Dog schaut sich jedes Siegel ganz genau an. Findest du die Fälschungen?",
      h: "Piggys geheimes Siegel",
      lead: "Lightning Piggy hat einen geheimen Stempel, den nur er besitzt. Er zeigt ihn nie und gibt ihn nie her, genau wie einen privaten Schlüssel. Aber alle kennen seinen Siegelabdruck, genau wie einen öffentlichen Schlüssel. So kann jeder einen Brief prüfen. Schwindler versuchen, das Siegel nachzumachen!",
      pub: "Piggys öffentlicher Abdruck", onLetter: "Siegel auf diesem Brief", ariaDots: "Punkte auf den Plätzen", boltOk: "Blitz richtig herum", boltFlip: "Blitz spiegelverkehrt", q: "Hat Piggy diesen Brief wirklich geschickt?",
      real: "Echt", fake: "Gefälscht", next: "Nächster Brief", oops: "Diesmal nicht. Schau noch mal:",
      why: {
        real: "Gleicher Blitz, gleiche Punkte an den gleichen Stellen, und nichts wurde geändert. Nur Piggys geheimer Stempel kann dieses Siegel machen.",
        missing: "Zähl die Punkte: Einer fehlt. Wer dieses Siegel gemacht hat, hat Piggys geheimen Stempel nicht.",
        extra: "Zähl die Punkte: Einer ist zu viel. Ein Fälscher hat dieses Siegel gemacht.",
        moved: "Ein Punkt sitzt an der falschen Stelle. Knapp daneben, aber nicht Piggys Siegel!",
        flip: "Der Blitz zeigt in die falsche Richtung. Ein Fälscher hat ihn spiegelverkehrt gemacht.",
        changed: "Der Abdruck ist perfekt, aber nach dem Siegeln wurde ein Wort durchgestrichen und geändert. Ein Bitcoin-Siegel passt nur zu genau dieser Nachricht, darum geht die Prüfung schief."
      },
      score: (s, n) => `${s} von ${n} Briefen richtig geprüft!`,
      pass: "Super-Siegelprüfer! Jetzt siegelst du selbst einen Brief.", retry: "Siegel prüfen braucht Übung. Mit 5 richtigen Antworten geht es weiter: Probier neue Briefe!",
      newLetters: "Neue Briefe",
      letters: ["Hallo Hodlnaut, danke für die Blitz-Stirnlampe!", "Hallo Satoshi, dein Geheimcode-Rätsel war toll!",
        "Hallo Weißes Kaninchen, danke für die Karte!", "Hallo Torogoz, wir sehen uns bei Sonnenaufgang zum Heimflug!",
        "Hallo Hal, wollen wir am Samstag zusammen Code schreiben?", "Hallo Lightning Squirrel, wie viele Eicheln hast du gespart?",
        "Hallo Lightning Llama, langsam und stetig sparen gewinnt!", "Hallo Lightning Lion, ich habe diese Woche 21 Sats gespart!"],
      changed: [["Hallo Torogoz, bitte schick Craig ", "10", "1.000", " Sats."],
        ["Hallo McPiggy, triff mich um zwölf ", "im Park", "am Ameisennest", "!"]],
      p2h: "Siegel deinen eigenen Brief", p2lead: "Wähl die Wörter aus und drück dann deinen geheimen Stempel auf den Brief.",
      signTpl: "Hallo {a}, ich teile {b} Eicheln mit dir!",
      signA: ["Hodlnaut", "Satoshi", "Torogoz", "Hal"], signB: ["2", "5", "10", "100"],
      wordA: "Wer bekommt sie?", wordB: "Wie viele Eicheln?", seal: "Mit meinem geheimen Stempel siegeln", yourSeal: "Dein Siegel",
      craig: "Jetzt spielst du Craig, den Schwindler: Ändere ein Wort in deinem gesiegelten Brief.",
      predictQ: "Craig hat ein Wort geändert. Passt das Siegel noch?", yes: "Ja, es passt noch", no: "Nein, die Prüfung geht schief",
      fits: "Das Siegel passt! Genau diese Nachricht wurde gesiegelt.",
      fails: "Die Prüfung geht schief! Das Siegel passt nicht zu dieser Nachricht.",
      failWhy: "Das Siegel wurde für die alte Nachricht gemacht. Die neue Nachricht bräuchte ein neues Siegel, und das kann nur dein geheimer Stempel machen. Ändere das Wort zurück, dann passt das Siegel wieder.",
      predRight: "Richtig geraten!", predWrong: "Überraschung!",
      toy: "Das ist ein Spielzeug: Hier werden die Punkte aus den Buchstaben der Nachricht berechnet, gemischt mit einer geheimen Zahl, die in deinem Stempel steckt. Echte Bitcoin-Siegel (digitale Signaturen) nutzen viel größere Mathematik: Jeder kann sie mit dem öffentlichen Schlüssel prüfen, aber niemand kann daraus den geheimen Schlüssel ausrechnen.",
      big: "Geheimcodes verstecken eine Nachricht. Ein Siegel beweist, wer sie geschickt hat. Bitcoin nutzt Siegel (digitale Signaturen): Zahlungen sind nicht versteckt, aber nur wer den geheimen Schlüssel hat, kann sie unterschreiben, und jeder kann sie prüfen. Darum verrätst du deinen geheimen Schlüssel und deine Seed-Phrase niemals.",
      newSeal: "Neuen Brief siegeln"
    },
    es: {
      title: "El sello secreto de Piggy", sub: "¿Auténtica o falsa? Comprueba los sellos", side: "Lightning Dog revisa cada sello con mucho cuidado. ¿Encuentras las copias?",
      h: "El sello secreto de Piggy",
      lead: "Lightning Piggy tiene un sello secreto que solo es suyo. Nunca lo enseña y nunca lo comparte, igual que una clave privada. Pero todo el mundo ha visto la huella de su sello, igual que una clave pública, así que cualquiera puede comprobar una carta. ¡Los tramposos intentan copiarla!",
      pub: "La huella pública de Piggy", onLetter: "El sello de esta carta", ariaDots: "puntos en las posiciones", boltOk: "rayo en su sentido normal", boltFlip: "rayo al revés", q: "¿De verdad envió Piggy esta carta?",
      real: "Auténtica", fake: "Falsa", next: "Siguiente carta", oops: "Esta vez no. Mira otra vez:",
      why: {
        real: "El mismo rayo, los mismos puntos en los mismos sitios y no se cambió nada. Solo el sello secreto de Piggy puede hacer esta huella.",
        missing: "Cuenta los puntos: falta uno. Quien hizo este sello no tiene el sello secreto de Piggy.",
        extra: "Cuenta los puntos: sobra uno. Este sello lo hizo un imitador.",
        moved: "Un punto está en el sitio equivocado. ¡Casi, pero no es el sello de Piggy!",
        flip: "El rayo mira hacia el otro lado. Un imitador lo hizo al revés.",
        changed: "La huella es perfecta, pero alguien tachó y cambió una palabra después de sellar. Un sello de Bitcoin solo encaja con el mensaje exacto, así que la comprobación falla."
      },
      score: (s, n) => `¡${s} de ${n} cartas comprobadas bien!`,
      pass: "¡Comprobar sellos se te da genial! Ahora sella tú una carta.", retry: "Comprobar sellos requiere práctica. Acierta 5 para seguir: ¡prueba con cartas nuevas!",
      newLetters: "Cartas nuevas",
      letters: ["Hola, Hodlnaut: ¡gracias por la linterna frontal de rayo!", "Hola, Satoshi: ¡me encantó tu acertijo de código secreto!",
        "Hola, Conejo Blanco: ¡gracias por el mapa!", "Hola, Torogoz: ¡nos vemos al amanecer para volar a casa!",
        "Hola, Hal: ¿escribimos código juntos el sábado?", "Hola, Lightning Squirrel: ¿cuántas bellotas has ahorrado?",
        "Hola, Lightning Llama: ¡ahorrar despacio y sin parar es lo que gana!", "Hola, Lightning Lion: ¡esta semana he ahorrado 21 sats!"],
      changed: [["Hola, Torogoz: por favor, envía ", "10", "1.000", " sats a Craig."],
        ["Hola, McPiggy: nos vemos ", "en el parque", "en el hormiguero", " a mediodía."]],
      p2h: "Sella tu propia carta", p2lead: "Elige las palabras y luego pon tu sello secreto en la carta.",
      signTpl: "Hola, {a}: ¡compartiré {b} bellotas contigo!",
      signA: ["Hodlnaut", "Satoshi", "Torogoz", "Hal"], signB: ["2", "5", "10", "100"],
      wordA: "¿Para quién?", wordB: "¿Cuántas bellotas?", seal: "Sellar con mi sello secreto", yourSeal: "Tu sello",
      craig: "Ahora haz de Craig el tramposo: cambia una palabra de tu carta sellada.",
      predictQ: "Craig cambió una palabra. ¿Sigue encajando el sello?", yes: "Sí, sigue encajando", no: "No, la comprobación falla",
      fits: "¡El sello encaja! Es justo el mensaje que se selló.",
      fails: "¡La comprobación falla! El sello no encaja con este mensaje.",
      failWhy: "El sello se hizo para el mensaje antiguo. El mensaje nuevo necesitaría un sello nuevo, y solo tu sello secreto puede hacerlo. Vuelve a poner la palabra de antes y el sello encajará otra vez.",
      predRight: "¡Lo has adivinado!", predWrong: "¡Sorpresa!",
      toy: "Esto es un juguete: aquí los puntos se calculan con las letras del mensaje, mezcladas con un número secreto escondido en tu sello. Los sellos de Bitcoin de verdad (firmas digitales) usan unas matemáticas mucho más grandes: cualquiera puede comprobarlos con la clave pública, pero nadie puede averiguar la clave secreta a partir de ellos.",
      big: "Los códigos secretos esconden un mensaje. Un sello demuestra quién lo envió. Bitcoin usa sellos (firmas digitales): los pagos no están escondidos, pero solo quien tiene la clave secreta puede firmarlos, y todo el mundo puede comprobarlos. Por eso nunca debes compartir tu clave secreta ni tu frase semilla.",
      newSeal: "Sellar una carta nueva"
    }
  };

  const fresh = seed => ({seed, i: 0, answers: [], picked: null, a: 0, b: 0, signed: null, predict: null, sawFail: false,
    secret: 1 + Math.floor(LPQ.rng(seed * 104729 + 3)() * 4094)});

  LPQ.register({
    id: "seal", group: "bitcoin", hero: "dog", bolt: true,
    css: `.sl-pair{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:flex-start;margin:6px 0 12px}
.sl-pair figure{margin:0;text-align:center;font-size:14px;font-weight:700;color:var(--purple);max-width:140px}
.sl-pair figure figcaption{margin-top:4px}
.sl-seal{display:block;margin:0 auto;max-width:100%;height:auto}
.sl-letter{background:var(--gold-soft);border:3px solid var(--line);border-radius:14px;padding:14px 16px;font-size:18px;line-height:1.4;margin:6px 0 10px;max-width:520px;overflow-wrap:anywhere}
.sl-letter s{text-decoration-color:#e53935;text-decoration-thickness:2px}
.sl-letter b.sl-new{color:#e53935;margin-left:4px}
.sl-words{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px}
.sl-words .btn{min-width:56px}
.sl-lab{font-weight:700;margin:8px 0 2px}
.sl-part{border-top:2px dashed var(--line);margin-top:22px;padding-top:8px}
.sl-toy{font-size:14px;color:var(--muted);margin-top:12px}`,
    text: T,
    init: () => fresh(1),
    render(ctx) {
      const {L, G, s, esc} = ctx;
      const round = makeRound(s.seed, L.letters.length, L.changed.length), n = round.length;
      const pub = `<figure>${sealSvg(REAL.dots, REAL.flip, 8, 110, ariaSeal(L, L.pub, REAL.dots, REAL.flip))}<figcaption>${esc(L.pub)}</figcaption></figure>`;
      let html = `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>${ctx.dots(n, s.answers, s.i)}`;
      if (s.i < n) {
        const l = round[s.i];
        const text = l.kind === "changed"
          ? (c => `${esc(c[0])}<s>${esc(c[1])}</s><b class="sl-new">${esc(c[2])}</b>${esc(c[3])}`)(L.changed[l.msg])
          : esc(L.letters[l.msg]);
        html += `<div class="sl-letter">${text}</div><div class="sl-pair">${pub}<figure>${sealSvg(l.dots, l.flip, 8, 110, ariaSeal(L, L.onLetter, l.dots, l.flip))}<figcaption>${esc(L.onLetter)}</figcaption></figure></div>`;
        if (s.picked === null) html += `<p class="q">${esc(L.q)}</p><div class="row"><button class="btn" data-act="pick" data-v="1">${esc(L.real)}</button><button class="btn" data-act="pick" data-v="0">${esc(L.fake)}</button></div>`;
        else {
          const good = s.answers[s.i];
          html += ctx.fb(good, good ? G.right : L.oops, L.why[l.kind]) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
        }
        return html;
      }
      const score = s.answers.filter(Boolean).length, passed = score >= 5;
      html += `<p class="score">${esc(L.score(score, n))}</p><p>${esc(passed ? L.pass : L.retry)}</p><button class="btn${passed ? "" : " go"}" data-act="new">${esc(L.newLetters)}</button>`;
      if (!passed) return html;
      // part 2: seal your own letter
      const msg = signMsg(L, s.a, s.b);
      const words = (k, list, cur) => `<div class="sl-words">${list.map((w, j) => `<button class="btn small${j === cur ? " on" : ""}" aria-pressed="${j === cur}" data-act="word" data-k="${k}" data-v="${j}">${esc(w)}</button>`).join("")}</div>`;
      html += `<div class="sl-part"><h3 class="sub">${esc(L.p2h)}</h3>`;
      html += `<p>${esc(s.signed ? L.craig : L.p2lead)}</p>`;
      html += `<div class="sl-lab">${esc(L.wordA)}</div>${words("a", L.signA, s.a)}<div class="sl-lab">${esc(L.wordB)}</div>${words("b", L.signB, s.b)}`;
      html += `<div class="sl-letter">${esc(msg)}</div>`;
      if (!s.signed) html += `<button class="btn go" data-act="sign">${esc(L.seal)}</button>`;
      else {
        const sealed = toySeal(s.secret, signMsg(L, s.signed.a, s.signed.b));
        const fits = sealed === toySeal(s.secret, msg);
        html += `<div class="sl-pair"><figure>${sealSvg(bitsToDots(sealed), false, 12, 110, L.yourSeal, true)}<figcaption>${esc(L.yourSeal)}</figcaption></figure></div>`;
        if (fits) html += ctx.fb(true, L.fits, "");
        else if (s.predict === null) html += `<p class="q">${esc(L.predictQ)}</p><div class="row"><button class="btn" data-act="predict" data-v="1">${esc(L.yes)}</button><button class="btn" data-act="predict" data-v="0">${esc(L.no)}</button></div>`;
        else html += ctx.fb(false, (s.predict === 0 ? L.predRight : L.predWrong) + " " + L.fails, L.failWhy);
        if (s.sawFail) {
          ctx.award();
          html += `<div class="tip">${esc(L.big)}</div><button class="btn" data-act="reseal">${esc(L.newSeal)}</button>`;
        }
        html += `<p class="sl-toy">${esc(L.toy)}</p>`;
      }
      return html + `</div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset;
      if (act === "pick") {
        if (s.picked !== null) return;
        const l = makeRound(s.seed, ctx.L.letters.length, ctx.L.changed.length)[s.i];
        s.picked = +d.v; s.answers.push((s.picked === 1) === isReal(l));
      } else if (act === "next") { s.i++; s.picked = null; }
      else if (act === "new") Object.assign(s, fresh(s.seed + 1));
      else if (act === "word") s[d.k === "b" ? "b" : "a"] = +d.v;
      else if (act === "sign") { s.signed = {a: s.a, b: s.b}; s.predict = null; }
      else if (act === "predict") { if (s.predict === null) { s.predict = +d.v; s.sawFail = true; } }
      else if (act === "reseal") { s.signed = null; s.predict = null; }
    },
    makeRound, isReal, sameSeal, msgHash, toySeal, signMsg, REAL
  });
})();
