/* Who Finds the Block? (book page "Who Finds the Block?", a Bitcoin dice race)
   You and three heroes are miners. Every roll of two dice is one try; the first miner whose total is at or
   under the target finds the block (ties: only the tied miners keep rolling until one wins alone). Between blocks the player sets the
   difficulty with the steady-pace rule, and after 5 blocks answers 3 questions. The bolt comes from
   finishing the race and answering the questions, never from winning a roll. */
(function () {
  const ROUNDS = 5, START = 4, MIN_T = 2, MAX_T = 7;
  const RIVALS = ["hodlnaut", "badger", "penguin"];
  const PIPS = {1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]],
    4: [[.27, .27], [.27, .73], [.73, .27], [.73, .73]], 5: [[.27, .27], [.27, .73], [.5, .5], [.73, .27], [.73, .73]],
    6: [[.27, .24], [.27, .5], [.27, .76], [.73, .24], [.73, .5], [.73, .76]]};

  // How many of the 36 ways two dice can land have a total at or under the target.
  const ways = t => { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b <= t) n++; return n; };
  // The chance that at least one of `pairs` pairs of dice wins on one roll, as a fraction [top, bottom].
  const chance = (t, pairs) => { const lose = 36 - ways(t); return [36 ** pairs - lose ** pairs, 36 ** pairs]; };
  // The steady-pace rule: 1 roll is too fast (harder), 4 or more too slow (easier), 2 or 3 just right.
  // The target stays between 2 and 7, so at the edges the right answer is to keep it.
  const pace = (rolls, t) => {
    const want = rolls <= 1 ? -1 : rolls >= 4 ? 1 : 0;
    return t + want < MIN_T || t + want > MAX_T ? 0 : want;
  };
  const want = rolls => rolls <= 1 ? -1 : rolls >= 4 ? 1 : 0;   // what the rule asks for before the limits
  // Seeded dice: replay the seeded random numbers so the state stays plain JSON.
  // (10 warm-up numbers first: a small seed's first numbers are always small)
  const draw = (ctx, s, n) => { const r = ctx.rng(s.seed); for (let i = 0; i < 10 + s.draws; i++) r(); const out = []; for (let i = 0; i < n; i++) out.push(1 + Math.floor(r() * 6)); s.draws += n; return out; };

  const die = (n, cls) => `<svg viewBox="0 0 40 40" class="rc-die${cls ? " " + cls : ""}" role="img" aria-label="${n}"><rect x="2" y="2" width="36" height="36" rx="8" fill="#fff" stroke="#1e1630" stroke-width="3"/>${PIPS[n].map(([x, y]) => `<circle cx="${x * 40}" cy="${y * 40}" r="4.2" fill="#1e1630"/>`).join("")}</svg>`;

  const blank = () => `<svg viewBox="0 0 40 40" class="rc-die" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="8" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4" opacity=".45"/></svg>`;

  const QUIZ_EN = [
    ["Why can't a miner just work out the winning roll?", ["Because it's random: the only way is to keep trying", "Because miners aren't allowed to do sums", "Because the answer is a secret password"], 0,
      "Nobody can predict a dice roll, and nobody can predict a winning number in Bitcoin either. Miners just make try after try."],
    ["The honey badger shows a winning roll. How do the others check it?", ["They roll all their dice again", "One quick look: add the two dice", "They ask the boss of Bitcoin"], 1,
      "Finding a block takes lots of tries, but checking it is quick and easy. That's why nobody can cheat: everyone checks."],
    ["Hodlnaut rolls 2 pairs of dice every time and you roll 1 pair. What is true?", ["Hodlnaut always wins", "It makes no difference", "Hodlnaut is more likely to win, but you can still win"], 2,
      "With target 4, Hodlnaut has an 11 in 36 chance on each roll and you have 6 in 36. More tries means more chances, but every single roll can win."]
  ];

  LPQ.register({
    id: "race", group: "bitcoin", hero: "badger", bolt: true,
    css: `.rc-target{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;background:var(--gold-soft);border:3px solid var(--line);border-radius:16px;padding:10px 14px;margin:10px 0}
.rc-target b{font-family:"Luckiest Guy","Arial Black",sans-serif;font-weight:400;font-size:26px;color:var(--purple)}
.rc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
.rc-p{border:3px solid var(--line);border-radius:16px;padding:8px;background:var(--panel);text-align:center}
.rc-p.win{border-color:var(--good);background:var(--good-bg)}
.rc-p.out{opacity:.5}
.rc-p img{width:52px;height:52px;object-fit:contain;display:block;margin:0 auto}
.rc-name{font-weight:700;font-size:15px;line-height:1.2;overflow-wrap:anywhere}
.rc-dice{display:flex;justify-content:center;gap:6px;margin:6px 0 2px}
.rc-die{width:40px;height:40px}
.rc-sum{font-weight:700}
.rc-you{width:52px;height:52px;margin:0 auto;border-radius:50%;background:var(--pink);color:#fff;display:flex;align-items:center;justify-content:center;font-family:"Luckiest Guy","Arial Black",sans-serif;font-size:24px}
.rc-roll{font-size:22px;min-width:160px}
.rc-pace{display:grid;gap:10px;margin:10px 0}
.rc-tab{width:100%;border-collapse:collapse;margin:12px 0;font-size:15px}
.rc-tab th,.rc-tab td{border:2px solid var(--line);padding:4px 6px;text-align:center}
.rc-tab th{background:var(--gold-soft)}`,
    text: {
      en: {
        title: "Who Finds the Block?", sub: "A dice race, just like real miners", side: "Honey badgers never give up, and nor do miners: they try and try until someone finds the block!",
        lead: "You and three heroes are miners. Each roll of two dice is one try, like a lottery ticket. The first miner whose total is at or under the target finds the block!",
        you: "You", blockOf: (i, n) => `Block ${i} of ${n}`,
        target: t => `Target: ${t} or less`, less: t => `${t} or less`, ways: w => `${w} of the 36 ways to roll two dice win.`,
        roll: "Roll!", rollNo: n => `Roll number ${n}`, start: "Tap Roll! Every miner rolls at the same time.",
        nobody: "Nobody found it. Roll again!", and: "and", tie: names => `${names} found it at the same time! Only the winners roll again.`,
        found: (name, n) => `${name} found the block in ${n} ${n === 1 ? "roll" : "rolls"}!`, youFound: n => `You found the block in ${n} ${n === 1 ? "roll" : "rolls"}!`,
        check: (a, b, t) => `Everyone checks with one quick look: ${a} + ${b} = ${a + b}, at or under ${t}.`,
        paceQ: n => `That block took ${n} ${n === 1 ? "roll" : "rolls"}. We want a steady pace: a block every 2 or 3 rolls. What should the target do?`,
        harder: t => `Harder: ${t} or less`, keep: t => `Keep it: ${t} or less`, easier: t => `Easier: ${t} or less`,
        whyHarder: "Too fast! A smaller target means fewer winning rolls, so the next block takes longer.",
        whyKeep: "Just right! Keep the target and the pace stays steady.",
        whyEasier: "Too slow! A bigger target means more winning rolls, so the next block comes sooner.",
        whyMin: "That was fast, but 2 or less is our smallest target. Only 1 of the 36 ways wins, so keep it.",
        whyMax: "That was slow, but 7 or less is our biggest target. 21 of the 36 ways already win, so keep it.",
        hintHarder: "Hmm. 1 roll is faster than we want. Which change makes the block harder to find?",
        hintKeep: "Hmm. 2 or 3 rolls is just the pace we want. Do we need to change anything?",
        hintEasier: "Hmm. That is slower than we want. Which change makes the block easier to find?",
        hintMin: "It was fast, but 2 or less is already our smallest target. So what can we do?",
        hintMax: "It was slow, but 7 or less is already our biggest target. So what can we do?",
        bitcoin: "Bitcoin does this too: every 2,016 blocks it makes its target harder or easier, so a new block comes about every 10 minutes. It looks at many blocks, not just one.",
        next: "Next block", toQuiz: "On to the questions!", tBlock: "Block", tTarget: "Target", tWho: "Who found it?", tRolls: "Rolls",
        qOf: (i, n) => `Question ${i} of ${n}`, qNext: "Next",
        done: "You raced 5 blocks and you know how miners find them!", mine: (k, n) => `You found ${k} of the ${n} blocks. Every roll is a fresh chance, for every miner.`,
        again: "Race again",
        quiz: QUIZ_EN
      },
      da: {
        title: "Hvem finder blokken?", sub: "Et terningeløb, ligesom rigtige minere", side: "Honninggrævlinger giver aldrig op, og det gør minere heller ikke: de prøver og prøver, til nogen finder blokken!",
        lead: "Du og tre helte er minere. Hvert slag med to terninger er ét forsøg, ligesom et lod i et lotteri. Den første miner, hvis sum er på eller under målet, finder blokken!",
        you: "Du", blockOf: (i, n) => `Blok ${i} af ${n}`,
        target: t => `Mål: ${t} eller mindre`, less: t => `${t} eller mindre`, ways: w => `${w} af de 36 måder at slå to terninger på vinder.`,
        roll: "Slå!", rollNo: n => `Slag nummer ${n}`, start: "Tryk på Slå! Alle minere slår på samme tid.",
        nobody: "Ingen fandt den. Slå igen!", and: "og", tie: names => `${names} fandt den på samme tid! Kun vinderne slår igen.`,
        found: (name, n) => `${name} fandt blokken på ${n} slag!`, youFound: n => `Du fandt blokken på ${n} slag!`,
        check: (a, b, t) => `Alle tjekker med et hurtigt blik: ${a} + ${b} = ${a + b}, på eller under ${t}.`,
        paceQ: n => `Den blok tog ${n} slag. Vi vil have et jævnt tempo: en blok hvert 2. eller 3. slag. Hvad skal der ske med målet?`,
        harder: t => `Sværere: ${t} eller mindre`, keep: t => `Behold: ${t} eller mindre`, easier: t => `Lettere: ${t} eller mindre`,
        whyHarder: "For hurtigt! Et mindre mål betyder færre vindende slag, så den næste blok tager længere tid.",
        whyKeep: "Helt rigtigt! Behold målet, så holder tempoet sig jævnt.",
        whyEasier: "For langsomt! Et større mål betyder flere vindende slag, så den næste blok kommer hurtigere.",
        whyMin: "Det gik hurtigt, men 2 eller mindre er vores mindste mål. Kun 1 af de 36 måder vinder, så behold det.",
        whyMax: "Det gik langsomt, men 7 eller mindre er vores største mål. 21 af de 36 måder vinder allerede, så behold det.",
        hintHarder: "Hmm. 1 slag er hurtigere, end vi vil have. Hvilken ændring gør blokken sværere at finde?",
        hintKeep: "Hmm. 2 eller 3 slag er lige præcis det tempo, vi vil have. Skal vi ændre noget?",
        hintEasier: "Hmm. Det er langsommere, end vi vil have. Hvilken ændring gør blokken lettere at finde?",
        hintMin: "Det gik hurtigt, men 2 eller mindre er allerede vores mindste mål. Hvad kan vi så gøre?",
        hintMax: "Det gik langsomt, men 7 eller mindre er allerede vores største mål. Hvad kan vi så gøre?",
        bitcoin: "Det gør Bitcoin også: for hver 2.016 blokke gør den sit mål sværere eller lettere, så der kommer en ny blok cirka hvert 10. minut. Den ser på mange blokke, ikke kun én.",
        next: "Næste blok", toQuiz: "Videre til spørgsmålene!", tBlock: "Blok", tTarget: "Mål", tWho: "Hvem fandt den?", tRolls: "Slag",
        qOf: (i, n) => `Spørgsmål ${i} af ${n}`, qNext: "Næste",
        done: "Du har været med i kapløbet om 5 blokke, og du ved, hvordan minere finder dem!", mine: (k, n) => `Du fandt ${k} af de ${n} blokke. Hvert slag er en ny chance, for alle minere.`,
        again: "Nyt kapløb",
        quiz: [
          ["Hvorfor kan en miner ikke bare regne det vindende slag ud?", ["Fordi det er tilfældigt: den eneste måde er at blive ved med at prøve", "Fordi minere ikke må regne", "Fordi svaret er en hemmelig adgangskode"], 0,
            "Ingen kan forudsige et terningeslag, og ingen kan forudsige et vindertal i Bitcoin. Minere laver bare forsøg efter forsøg."],
          ["Honninggrævlingen viser et vindende slag. Hvordan tjekker de andre det?", ["De slår alle deres terninger igen", "Et hurtigt blik: læg de to terninger sammen", "De spørger Bitcoins chef"], 1,
            "Det kræver mange forsøg at finde en blok, men det er hurtigt og nemt at tjekke den. Derfor kan ingen snyde: alle tjekker."],
          ["Hodlnaut slår med 2 par terninger hver gang, og du slår med 1 par. Hvad er rigtigt?", ["Hodlnaut vinder altid", "Det gør ingen forskel", "Hodlnaut har størst chance for at vinde, men du kan stadig vinde"], 2,
            "Med mål 4 har Hodlnaut en chance på 11 ud af 36 i hvert slag, og du har 6 ud af 36. Flere forsøg giver flere chancer, men hvert eneste slag kan vinde."]
        ]
      },
      de: {
        title: "Wer findet den Block?", sub: "Ein Würfelrennen wie bei echten Minern", side: "Honigdachse geben nie auf, und Miner auch nicht: Sie probieren und probieren, bis jemand den Block findet!",
        lead: "Du bist ein Miner, genau wie drei Helden. Jeder Wurf mit zwei Würfeln ist ein Versuch, wie ein Los bei einer Verlosung. Wer zuerst eine Summe gleich oder kleiner als die Zielzahl würfelt, findet den Block!",
        you: "Du", blockOf: (i, n) => `Block ${i} von ${n}`,
        target: t => `Zielzahl: ${t} oder weniger`, less: t => `${t} oder weniger`, ways: w => `${w} der 36 Würfe mit zwei Würfeln gewinnen.`,
        roll: "Würfeln!", rollNo: n => `Wurf Nummer ${n}`, start: "Tippe auf Würfeln! Alle Miner würfeln gleichzeitig.",
        nobody: "Keiner hat ihn gefunden. Würfle noch mal!", and: "und", tie: names => `${names} haben ihn gleichzeitig gefunden! Nur die Gewinner würfeln noch mal.`,
        found: (name, n) => `${name} hat den Block mit ${n} ${n === 1 ? "Wurf" : "Würfen"} gefunden!`, youFound: n => `Du hast den Block mit ${n} ${n === 1 ? "Wurf" : "Würfen"} gefunden!`,
        check: (a, b, t) => `Alle prüfen mit einem schnellen Blick: ${a} + ${b} = ${a + b}, gleich oder kleiner als ${t}.`,
        paceQ: n => `Dieser Block hat ${n} ${n === 1 ? "Wurf" : "Würfe"} gebraucht. Wir wollen ein gleichmäßiges Tempo: alle 2 oder 3 Würfe ein Block. Was soll mit der Zielzahl passieren?`,
        harder: t => `Schwerer: ${t} oder weniger`, keep: t => `Gleich lassen: ${t} oder weniger`, easier: t => `Leichter: ${t} oder weniger`,
        whyHarder: "Zu schnell! Eine kleinere Zielzahl heißt weniger Gewinnwürfe, also dauert der nächste Block länger.",
        whyKeep: "Genau richtig! Lass die Zielzahl, dann bleibt das Tempo gleich.",
        whyEasier: "Zu langsam! Eine größere Zielzahl heißt mehr Gewinnwürfe, also kommt der nächste Block schneller.",
        whyMin: "Das ging schnell, aber 2 oder weniger ist unsere kleinste Zielzahl. Nur 1 der 36 Würfe gewinnt, also lass sie.",
        whyMax: "Das ging langsam, aber 7 oder weniger ist unsere größte Zielzahl. Schon 21 der 36 Würfe gewinnen, also lass sie.",
        hintHarder: "Hmm. 1 Wurf ist schneller, als wir wollen. Welche Änderung macht den Block schwerer zu finden?",
        hintKeep: "Hmm. 2 oder 3 Würfe sind genau das Tempo, das wir wollen. Müssen wir etwas ändern?",
        hintEasier: "Hmm. Das ist langsamer, als wir wollen. Welche Änderung macht den Block leichter zu finden?",
        hintMin: "Das ging schnell, aber 2 oder weniger ist schon unsere kleinste Zielzahl. Was können wir also tun?",
        hintMax: "Das ging langsam, aber 7 oder weniger ist schon unsere größte Zielzahl. Was können wir also tun?",
        bitcoin: "Bitcoin macht das auch: Alle 2.016 Blöcke macht es seine Zielzahl schwerer oder leichter, damit etwa alle 10 Minuten ein neuer Block kommt. Dabei schaut es auf viele Blöcke, nicht nur auf einen.",
        next: "Nächster Block", toQuiz: "Weiter zu den Fragen!", tBlock: "Block", tTarget: "Ziel", tWho: "Wer hat ihn gefunden?", tRolls: "Würfe",
        qOf: (i, n) => `Frage ${i} von ${n}`, qNext: "Weiter",
        done: "Du warst bei 5 Blöcken dabei und weißt jetzt, wie Miner sie finden!", mine: (k, n) => `Du hast ${k} von ${n} Blöcken gefunden. Jeder Wurf ist eine neue Chance, für jeden Miner.`,
        again: "Noch ein Rennen",
        quiz: [
          ["Warum kann ein Miner den Gewinnwurf nicht einfach ausrechnen?", ["Weil er zufällig ist: Man kann nur immer weiter probieren", "Weil Miner nicht rechnen dürfen", "Weil die Antwort ein geheimes Passwort ist"], 0,
            "Niemand kann einen Würfelwurf vorhersagen, und niemand kann eine Gewinnzahl bei Bitcoin vorhersagen. Miner machen einfach Versuch um Versuch."],
          ["Der Honigdachs zeigt einen Gewinnwurf. Wie prüfen die anderen ihn?", ["Sie würfeln alle noch mal", "Ein schneller Blick: die zwei Würfel zusammenzählen", "Sie fragen den Chef von Bitcoin"], 1,
            "Einen Block zu finden braucht viele Versuche, aber ihn zu prüfen geht schnell und leicht. Darum kann niemand schummeln: Alle prüfen mit."],
          ["Hodlnaut würfelt jedes Mal mit 2 Würfelpaaren, du mit 1 Paar. Was stimmt?", ["Hodlnaut gewinnt immer", "Das macht keinen Unterschied", "Hodlnaut gewinnt eher, aber du kannst trotzdem gewinnen"], 2,
            "Mit Zielzahl 4 hat Hodlnaut bei jedem Wurf eine Chance von 11 aus 36, du von 6 aus 36. Mehr Versuche heißt mehr Chancen, aber jeder einzelne Wurf kann gewinnen."]
        ]
      },
      es: {
        title: "¿Quién encuentra el bloque?", sub: "Una carrera de dados, como los mineros de verdad", side: "Los tejones de la miel nunca se rinden, y los mineros tampoco: ¡prueban y prueban hasta que alguien encuentra el bloque!",
        lead: "Eres un minero, igual que tres héroes. Cada tirada de dos dados es un intento, como un billete de lotería. ¡El primer minero cuya suma sea igual o menor que el objetivo encuentra el bloque!",
        you: "Tú", blockOf: (i, n) => `Bloque ${i} de ${n}`,
        target: t => `Objetivo: ${t} o menos`, less: t => `${t} o menos`, ways: w => `${w} de las 36 formas de tirar dos dados ganan.`,
        roll: "¡A tirar!", rollNo: n => `Tirada número ${n}`, start: "Toca ¡A tirar! Todos los mineros tiran a la vez.",
        nobody: "Nadie lo encontró. ¡Tira otra vez!", and: "y", tie: names => `¡${names} lo encontraron a la vez! Solo los ganadores vuelven a tirar.`,
        found: (name, n) => `¡${name} encontró el bloque en ${n} ${n === 1 ? "tirada" : "tiradas"}!`, youFound: n => `¡Encontraste el bloque en ${n} ${n === 1 ? "tirada" : "tiradas"}!`,
        check: (a, b, t) => `Todos lo comprueban con un vistazo rápido: ${a} + ${b} = ${a + b}, igual o menor que ${t}.`,
        paceQ: n => `Ese bloque tardó ${n} ${n === 1 ? "tirada" : "tiradas"}. Queremos un ritmo constante: un bloque cada 2 o 3 tiradas. ¿Qué hacemos con el objetivo?`,
        harder: t => `Más difícil: ${t} o menos`, keep: t => `Igual: ${t} o menos`, easier: t => `Más fácil: ${t} o menos`,
        whyHarder: "¡Demasiado rápido! Un objetivo más pequeño significa menos tiradas ganadoras, así que el próximo bloque tardará más.",
        whyKeep: "¡Perfecto! Deja el objetivo igual y el ritmo seguirá constante.",
        whyEasier: "¡Demasiado lento! Un objetivo más grande significa más tiradas ganadoras, así que el próximo bloque llegará antes.",
        whyMin: "Fue rápido, pero 2 o menos es nuestro objetivo más pequeño. Solo gana 1 de las 36 formas, así que lo dejamos igual.",
        whyMax: "Fue lento, pero 7 o menos es nuestro objetivo más grande. Ya ganan 21 de las 36 formas, así que lo dejamos igual.",
        hintHarder: "Mmm. 1 tirada es más rápido de lo que queremos. ¿Qué cambio hace que el bloque sea más difícil de encontrar?",
        hintKeep: "Mmm. 2 o 3 tiradas es justo el ritmo que queremos. ¿Hace falta cambiar algo?",
        hintEasier: "Mmm. Eso es más lento de lo que queremos. ¿Qué cambio hace que el bloque sea más fácil de encontrar?",
        hintMin: "Fue rápido, pero 2 o menos ya es nuestro objetivo más pequeño. ¿Qué podemos hacer entonces?",
        hintMax: "Fue lento, pero 7 o menos ya es nuestro objetivo más grande. ¿Qué podemos hacer entonces?",
        bitcoin: "Bitcoin también lo hace: cada 2.016 bloques hace su objetivo más difícil o más fácil, para que llegue un bloque nuevo cada 10 minutos más o menos. Se fija en muchos bloques, no solo en uno.",
        next: "Siguiente bloque", toQuiz: "¡A las preguntas!", tBlock: "Bloque", tTarget: "Objetivo", tWho: "¿Quién lo encontró?", tRolls: "Tiradas",
        qOf: (i, n) => `Pregunta ${i} de ${n}`, qNext: "Siguiente",
        done: "¡Has completado una carrera de 5 bloques y ya sabes cómo los encuentran los mineros!", mine: (k, n) => `Encontraste ${k} de los ${n} bloques. Cada tirada es una nueva oportunidad, para cada minero.`,
        again: "Otra carrera",
        quiz: [
          ["¿Por qué un minero no puede calcular la tirada ganadora?", ["Porque es al azar: la única forma es seguir intentándolo", "Porque los mineros no pueden hacer sumas", "Porque la respuesta es una contraseña secreta"], 0,
            "Nadie puede adivinar una tirada de dados, y nadie puede adivinar un número ganador en Bitcoin. Los mineros hacen intento tras intento."],
          ["El tejón de la miel enseña una tirada ganadora. ¿Cómo la comprueban los demás?", ["Vuelven a tirar todos sus dados", "Con un vistazo rápido: suman los dos dados", "Se lo preguntan al jefe de Bitcoin"], 1,
            "Encontrar un bloque cuesta muchos intentos, pero comprobarlo es rápido y fácil. Por eso nadie puede hacer trampa: todos lo comprueban."],
          ["Hodlnaut tira 2 pares de dados cada vez y tú tiras 1 par. ¿Qué es verdad?", ["Hodlnaut gana siempre", "No hay ninguna diferencia", "Hodlnaut tiene más probabilidades de ganar, pero tú también puedes ganar"], 2,
            "Con el objetivo 4, Hodlnaut tiene 11 de 36 posibilidades en cada tirada y tú 6 de 36. Más intentos dan más oportunidades, pero cualquier tirada puede ganar."]
        ]
      }
    },
    // exported for the test
    ways, chance, pace, ROUNDS, START, RIVALS,

    init: () => ({seed: 2141, draws: 0, target: START, phase: "roll", block: 1, rolls: 0, dice: null, alive: [0, 1, 2, 3],
      winner: null, tie: false, picked: null, wrongPace: [], log: [], qi: 0, qPicked: null, qWrong: []}),

    render(ctx) {
      const {L, G, s, esc} = ctx;
      const who = i => i === 0 ? (ctx.nym() || L.you) : ctx.names[RIVALS[i - 1]];
      const pic = i => i === 0 ? `<div class="rc-you" aria-hidden="true">${esc((ctx.nym() || L.you).slice(0, 1).toUpperCase())}</div>` : ctx.hero(RIVALS[i - 1]);
      const table = () => s.log.length ? `<table class="rc-tab"><tr><th>${esc(L.tBlock)}</th><th>${esc(L.tTarget)}</th><th>${esc(L.tWho)}</th><th>${esc(L.tRolls)}</th></tr>${s.log.map((r, k) =>
        `<tr><td>${k + 1}</td><td>${esc(L.less(r.t))}</td><td>${esc(who(r.w))}</td><td>${r.n}</td></tr>`).join("")}</table>` : "";
      let h = `<h2>${esc(L.title)}</h2>`;

      if (s.phase === "quiz" || s.phase === "done") {
        if (s.phase === "done") {
          ctx.award();
          const mine = s.log.filter(r => r.w === 0).length;
          return h + `<p class="score">${esc(L.done)}</p><p>${esc(L.mine(mine, ROUNDS))}</p>${table()}<button class="btn go" data-act="again">${esc(L.again)}</button>`;
        }
        const [q, opts, right, why] = L.quiz[s.qi];
        h += `<p class="muted">${esc(L.qOf(s.qi + 1, L.quiz.length))}</p><p class="q">${esc(q)}</p><div class="opts">${opts.map((o, j) => {
          const cls = s.qPicked === right && j === right ? "right" : s.qWrong.includes(j) ? "wrong" : "";
          return `<button class="opt ${cls}" data-act="answer" data-v="${j}" ${s.qPicked === right || s.qWrong.includes(j) ? "disabled" : ""}>${"abc"[j]}) ${esc(o)}</button>`;
        }).join("")}</div>`;
        if (s.qPicked === right) h += ctx.fb(true, G.right, why) + `<button class="btn go" data-act="qnext" data-autofocus>${esc(L.qNext)}</button>`;
        else if (s.qWrong.length) h += ctx.fb(false, G.tryAgain, "");
        return h;
      }

      h += `<p class="lead">${esc(L.lead)}</p>`;
      h += `<p class="muted">${esc(L.blockOf(s.block, ROUNDS))}</p>${ctx.dots(ROUNDS, s.log.map(() => true), s.block - 1)}`;
      h += `<div class="rc-target"><b>${esc(L.target(s.target))}</b><span>${esc(L.ways(ways(s.target)))}</span></div>`;
      h += `<div class="rc-grid">${[0, 1, 2, 3].map(i => {
        const d = s.dice && s.dice[i], win = s.winner === i || (s.tie && s.alive.includes(i));
        const out = s.dice && !s.alive.includes(i) && s.winner !== i;
        return `<div class="rc-p${win ? " win" : ""}${out ? " out" : ""}">${pic(i)}<div class="rc-name">${esc(who(i))}</div>${d ? `<div class="rc-dice">${die(d[0])}${die(d[1])}</div><div class="rc-sum">${d[0]} + ${d[1]} = ${d[0] + d[1]}${d[0] + d[1] <= s.target ? " ✓" : ""}</div>` : `<div class="rc-dice">${blank()}${blank()}</div>`}</div>`;
      }).join("")}</div>`;

      if (s.phase === "roll") {
        if (s.rolls) h += `<p class="muted">${esc(L.rollNo(s.rolls))}</p>`;
        if (s.tie) {
          const names = s.alive.map(who);
          h += ctx.fb(true, L.tie(names.slice(0, -1).join(", ") + " " + L.and + " " + names[names.length - 1]), "");
        } else h += `<p>${esc(s.rolls ? L.nobody : L.start)}</p>`;
        h += `<div class="row"><button class="btn go rc-roll" data-act="roll" data-autofocus>${esc(L.roll)}</button></div>`;
      } else {
        const d = s.dice[s.winner];
        h += ctx.fb(true, s.winner === 0 ? L.youFound(s.rolls) : L.found(who(s.winner), s.rolls), L.check(d[0], d[1], s.target));
        if (s.block >= ROUNDS) {
          h += `<button class="btn go" data-act="toquiz" data-autofocus>${esc(L.toQuiz)}</button>`;
        } else {
          const right = pace(s.rolls, s.target);
          h += `<p class="q">${esc(L.paceQ(s.rolls))}</p><div class="rc-pace">${[-1, 0, 1].map(v => {
            const t = s.target + v, okT = t >= MIN_T && t <= MAX_T;
            const lab = v < 0 ? L.harder(t) : v > 0 ? L.easier(t) : L.keep(t);
            const cls = s.picked === null ? "" : v === right && s.picked === right ? "right" : s.wrongPace && s.wrongPace.includes(v) ? "wrong" : "";
            return `<button class="opt ${cls}" data-act="pace" data-v="${v}" ${!okT || s.picked === right ? "disabled" : ""}>${esc(lab)}</button>`;
          }).join("")}</div>`;
          if (s.picked === right) {
            const w = want(s.rolls), why = right === -1 ? L.whyHarder : right === 1 ? L.whyEasier : w === -1 ? L.whyMin : w === 1 ? L.whyMax : L.whyKeep;
            h += ctx.fb(true, G.right, why + " " + L.bitcoin) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
          } else if (s.picked !== null) {
            const w = want(s.rolls), hint = right === 0 && w !== 0 ? (w < 0 ? L.hintMin : L.hintMax) : w === -1 ? L.hintHarder : w === 1 ? L.hintEasier : L.hintKeep;
            h += ctx.fb(false, G.tryAgain, hint);
          }
        }
      }
      return h + table();
    },

    click(act, el, ctx) {
      const s = ctx.s;
      if (act === "roll" && s.phase === "roll") {
        const vals = draw(ctx, s, 8);
        s.dice = [0, 1, 2, 3].map(i => s.alive.includes(i) ? [vals[2 * i], vals[2 * i + 1]] : (s.dice ? s.dice[i] : null));
        s.rolls++;
        const wins = s.alive.filter(i => s.dice[i][0] + s.dice[i][1] <= s.target);
        if (wins.length === 1) { s.winner = wins[0]; s.tie = false; s.phase = "found"; s.picked = null; s.wrongPace = []; s.log.push({t: s.target, w: s.winner, n: s.rolls}); }
        else if (wins.length > 1) { s.alive = wins; s.tie = true; }
      } else if (act === "pace" && s.phase === "found") {
        const v = +el.dataset.v, right = pace(s.rolls, s.target);
        if (s.picked === right) return false;
        s.picked = v;
        if (v !== right && !s.wrongPace.includes(v)) s.wrongPace.push(v);
      } else if (act === "next" && s.phase === "found" && s.picked === pace(s.rolls, s.target)) {
        s.target += s.picked;
        Object.assign(s, {block: s.block + 1, rolls: 0, dice: null, alive: [0, 1, 2, 3], winner: null, tie: false, picked: null, wrongPace: [], phase: "roll"});
      } else if (act === "toquiz" && s.phase === "found" && s.block >= ROUNDS) {
        Object.assign(s, {phase: "quiz", qi: 0, qPicked: null, qWrong: []});
      } else if (act === "answer" && s.phase === "quiz") {
        const v = +el.dataset.v, right = ctx.L.quiz[s.qi][2];
        if (s.qPicked === right) return false;
        s.qPicked = v;
        if (v !== right && !s.qWrong.includes(v)) s.qWrong.push(v);
      } else if (act === "qnext" && s.phase === "quiz" && s.qPicked === ctx.L.quiz[s.qi][2]) {
        if (s.qi + 1 >= ctx.L.quiz.length) s.phase = "done";
        else Object.assign(s, {qi: s.qi + 1, qPicked: null, qWrong: []});
      } else if (act === "again") {
        const seed = s.seed;
        const n = ctx.reset();
        n.seed = (seed * 48271) % 2147483647;
      } else return false;
    }
  });
})();
