/* Piggy Pips: Randomness Lab (the book's "Piggy Pips: Randomness Lab" page).
   1) Are you random? 20 made-up flips vs 20 real flips.  2) Make a practice secret: 4 REAL coin flips per word,
   heads scores 8/4/2/1, tails 0, the total picks a word from the word list (3 words, like the book).  3) The book's maths. */
(function () {
  const VALUES = [8, 4, 2, 1];   // the numbers above the four boxes in the book
  const WORDS = 3;               // the book has three word rows
  const TEST = 20;               // flips in the "are you random?" test
  const MATH = {a: 16 * 16, b: 16 ** 3, c: 11 * 11};   // the book's answers: 256, 4,096, 121

  // longest streak, number of switches, heads count, and the runs (start, length)
  const stats = arr => {
    const runs = [];
    arr.forEach((v, i) => { if (i && v === arr[i - 1]) runs[runs.length - 1][1]++; else runs.push([i, 1]); });
    return {heads: arr.filter(v => v === "H").length, tails: arr.filter(v => v === "T").length,
      longest: runs.reduce((m, r) => Math.max(m, r[1]), 0), switches: Math.max(0, runs.length - 1), runs};
  };
  // chance that n fair flips contain a streak of k or more (exact, by counting)
  const pStreak = (n, k) => {
    let dp = Array(k).fill(0); dp[1] = 2;   // dp[r] = sequences whose current run is r (all runs < k)
    for (let i = 1; i < n; i++) { const nx = Array(k).fill(0); const tot = dp.reduce((a, b) => a + b, 0); nx[1] = tot; for (let r = 1; r < k - 1; r++) nx[r + 1] = dp[r]; dp = nx; }
    return 1 - dp.reduce((a, b) => a + b, 0) / 2 ** n;
  };
  const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  // chance that the number of switches in n flips is at least lo or at most hi... used for the "too many switches" rule
  const pSwitchesAtLeast = (n, m) => { let c = 0; for (let k = m; k <= n - 1; k++) c += choose(n - 1, k); return c / 2 ** (n - 1); };
  const pExactHalf = n => choose(n, n / 2) / 2 ** n;
  // the book's mechanism: 4 flips -> heads scores 8, 4, 2, 1 -> total 0..15 -> word number
  const wordIndex = four => four.reduce((t, v, i) => t + (v === "H" ? VALUES[i] : 0), 0);
  const parseNum = v => { const t = String(v || "").replace(/[\s.,']/g, ""); return /^\d+$/.test(t) ? +t : null; };
  const humanish = st => st.longest <= 3 || st.switches >= 13 || st.switches <= 6;

  const P4 = pStreak(TEST, 4);              // about 0.77
  const PHALF = pExactHalf(TEST);           // about 0.18
  const in10 = p => Math.round(p * 10);
  const in100 = p => Math.round(p * 100);

  LPQ.register({
    id: "pips", group: "bitcoin", hero: "chicken", bolt: true,
    css: `.pp-flipbtns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin:10px 0}
.pp-flipbtns .btn{min-height:60px;font-size:20px;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:100%}
.pp-flipbtns svg{width:30px;height:30px;flex:none}
.pp-seq{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0;min-height:36px;max-width:100%}
.pp-seq span{display:inline-flex;align-items:center;justify-content:center;width:30px;height:32px;border-radius:7px;background:var(--soft);font-weight:700;font-size:16px}
.pp-seq span.pp-long{background:var(--gold);color:#1e1630}
.pp-seq span.pp-empty{background:transparent;border:2px dashed var(--line)}
.pp-count{font-weight:700;color:var(--purple)}
.pp-stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}
.pp-stat div{background:var(--gold-soft);border-radius:10px;padding:8px 6px;text-align:center;font-size:14px;line-height:1.25}
.pp-stat b{display:block;font-size:24px;color:var(--ink)}
.pp-words{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0}
.pp-words div{background:var(--soft);border-radius:8px;padding:6px 2px;text-align:center;font-size:14px;line-height:1.2;overflow-wrap:anywhere}
.pp-words div.pp-hit{background:var(--gold);color:#1e1630;font-weight:700}
.pp-words small{display:block;font-weight:700;color:var(--purple)}
.pp-words div.pp-hit small{color:#1e1630}
.pp-row{border:2px solid var(--line);border-radius:12px;padding:10px;margin:10px 0;max-width:100%}
.pp-row.pp-now{border-color:var(--pink)}
.pp-row h4{margin:0 0 6px;font-size:16px}
.pp-boxes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.pp-box{text-align:center}
.pp-box small{display:block;color:var(--muted);font-size:13px}
.pp-box div{height:46px;border:2px solid var(--line);border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;font-size:18px;line-height:1.05;background:var(--panel)}
.pp-box div i{font-style:normal;font-size:12px;font-weight:400;color:var(--muted)}
.pp-box div.pp-h{background:var(--gold-soft);border-color:var(--gold)}
.pp-sum{margin-top:8px;font-size:18px;font-weight:700;overflow-wrap:anywhere}
.pp-sum .pp-w{background:var(--gold);color:#1e1630;border-radius:8px;padding:2px 8px;display:inline-block}
.pp-secret{font-family:"Luckiest Guy",sans-serif;font-size:26px;letter-spacing:.04em;text-align:center;background:var(--gold-soft);border-radius:12px;padding:10px;margin:10px 0;overflow-wrap:anywhere}
.pp-math{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;margin:8px 0}
.pp-math .ans{width:110px;max-width:100%;min-height:44px}
.pp-mfb{grid-column:1/-1}
.pp-box2{border-top:2px dashed var(--line);margin-top:22px;padding-top:6px}`,
    text: {
      en: {
        title: "Piggy Pips", sub: "Randomness lab: let the coin decide", side: "Lightning Chicken loves surprises. A Bitcoin key needs the best surprise of all: a number nobody can guess!",
        h: "Piggy Pips: Randomness Lab",
        lead: "A Bitcoin key starts with a secret number that nobody can guess. At the Piggy Pips workshop, smart savers make one by drawing words from a bowl. Let's try with a coin!",
        why: "Why does randomness matter? A seed phrase (a wallet's secret words) must be picked by real chance. If a person chooses, they pick favourite words and patterns, and a clever thief can guess those. A coin has no favourites!",
        heads: "Heads", tails: "Tails", H: "H", T: "T", undo: "Undo", clear: "Clear",
        s1: "1. Are you random?", s1Lead: n => `First, NO coin! Make up ${n} flips in your head and tap them as fast as you can. Try to make them look as random as you can.`,
        count: (k, n) => `${k} of ${n}`,
        longest: "longest streak", switches: "switches", headsTails: "heads : tails",
        fakeHuman: "Caught you, human brain!", fakeRandom: "Wow, that looks quite random!",
        streakNo: (l, p) => `Your longest streak was only ${l}. A real coin gets a streak of 4 or more in about ${p} out of 10 tries of 20 flips. People avoid long streaks because they don't "feel" random, but they are!`,
        streakYes: l => `You made a streak of ${l}. Good thinking: real coins often do that.`,
        switchMany: s => `You switched sides ${s} times. A real coin switches about 9 or 10 times. Making up flips, people switch too often.`,
        switchFew: s => `You switched sides only ${s === 0 ? "0 times" : s === 1 ? "once" : s + " times"}. A real coin switches about 9 or 10 times.`,
        switchOk: s => `You switched sides ${s} times. A real coin switches about 9 or 10 times, so that looks real.`,
        fakeEnd: "Even good guessers fall into patterns somewhere. That's why real keys never come from a human brain.",
        s1b: n => `Now with a REAL coin: flip it ${n} times and tap what you get`,
        s1bLead: "No coin? Roll a real die instead: an even number (2, 4, 6) is heads, an odd number (1, 3, 5) is tails.",
        realHead: (h, t) => `Your real coin: heads ${h}, tails ${t}.`,
        realWhy: (l, p) => `Did you get exactly 10 of each? Real coins only do that about ${p} times out of 100. Random flips are rarely exactly half and half. Your longest real streak: ${l}.`,
        compare: (f, r) => `Made-up longest streak: ${f}. Real longest streak: ${r}.`,
        s2: "2. Make a practice secret",
        s2Lead: "Flip a real coin 4 times for each word. Heads scores the number above the box; tails scores 0. Add up your score and find your word in the list.",
        noVirtual: "Why is there no \"flip for me\" button? A game on a screen could only pretend, and you couldn't check it. Your own coin is truly random and you can watch it land. Real wallets use special chips built to make true randomness.",
        dieTip: "No coin? A real die works too: an even number is heads, an odd number is tails. Never pick the side you like: let the coin decide!",
        list: "The word list", word: n => `Word ${n}`, total: "=", flipNow: (w, f) => `Word ${w}, flip ${f}: what did your coin show?`,
        yourSecret: "Your practice secret", made: "You made a secret with real randomness!",
        madeWhy: n => `Nobody could guess it, not even you, because the coin decided. With 16 words there are ${n} different 3-word secrets.`,
        newSecret: "Make another one",
        warn: "PRACTICE ONLY! This is a game. Never use words from this page, or words made while other people are watching, for a real wallet. A real Bitcoin seed is made alone, with a trusted grown-up, and is never typed into a phone, a computer or a website.",
        s3: "3. Mind-blowing maths",
        mq: [["a", "a) With 16 words, how many different 2-word secrets can you make? (16 x 16)", "16 words for the first, times 16 for the second: 256."],
          ["b", "b) How many different 3-word secrets?", "256 x 16 = 4,096. Every extra word multiplies by 16!"],
          ["c", "c) Each real Bitcoin word is like 11 coin flips. How many flips for 11 words?", "11 x 11 = 121 flips. That makes a number so huge nobody could ever guess it."]],
        mOk: "Yes, that's right!", mNo: "Not quite yet. Keep trying!",
        bit: "Real Bitcoin seed words come from a list of 2,048 words. Picking one is like 11 coin flips instead of 4!",
        fact: "Did you know? A well-shuffled pack of cards is almost certainly in an order that has never existed before! Huge random numbers keep Bitcoin keys safe.",
        words: ["PIGGY", "BOLT", "COIN", "OWL", "MOON", "ZAP", "ACORN", "STORM", "HOLE", "MAP", "CAT", "RABBIT", "TREE", "KEY", "STAR", "NUT"]
      },
      da: {
        title: "Piggy Pips", sub: "Tilfældighedslab: lad mønten bestemme", side: "Lightning Chicken elsker overraskelser. En Bitcoin-nøgle har brug for den bedste overraskelse af alle: et tal, som ingen kan gætte!",
        h: "Piggy Pips: Tilfældighedslab",
        lead: "En Bitcoin-nøgle starter med et hemmeligt tal, som ingen kan gætte. På Piggy Pips-workshoppen laver kloge sparere et ved at trække ord fra en skål. Lad os prøve med en mønt!",
        why: "Hvorfor er tilfældighed vigtig? En seed-frase (en tegnebogs hemmelige ord) skal vælges af ægte tilfældighed. Hvis et menneske vælger, tager det sine yndlingsord og mønstre, og en snu tyv kan gætte dem. En mønt har ingen favoritter!",
        heads: "Krone", tails: "Plat", H: "K", T: "P", undo: "Fortryd", clear: "Ryd",
        s1: "1. Er du tilfældig?", s1Lead: n => `Først UDEN mønt! Find på ${n} kast inde i hovedet, og tryk dem ind så hurtigt, du kan. Prøv at få dem til at se så tilfældige ud som muligt.`,
        count: (k, n) => `${k} af ${n}`,
        longest: "længste stribe", switches: "skift", headsTails: "krone : plat",
        fakeHuman: "Afsløret, menneskehjerne!", fakeRandom: "Wow, det ser ret tilfældigt ud!",
        streakNo: (l, p) => `Din længste stribe var kun ${l}. En rigtig mønt får en stribe på 4 eller mere i cirka ${p} ud af 10 forsøg med 20 kast. Folk undgår lange striber, fordi de ikke "føles" tilfældige, men det er de!`,
        streakYes: l => `Du lavede en stribe på ${l}. Godt tænkt: det sker tit for rigtige mønter.`,
        switchMany: s => `Du skiftede side ${s} gange. En rigtig mønt skifter cirka 9 eller 10 gange. Når folk finder på kast, skifter de for tit.`,
        switchFew: s => `Du skiftede kun side ${s} ${s === 1 ? "gang" : "gange"}. En rigtig mønt skifter cirka 9 eller 10 gange.`,
        switchOk: s => `Du skiftede side ${s} gange. En rigtig mønt skifter cirka 9 eller 10 gange, så det ser ægte ud.`,
        fakeEnd: "Selv gode gættere falder i mønstre et sted. Derfor kommer rigtige nøgler aldrig fra en menneskehjerne.",
        s1b: n => `Nu med en RIGTIG mønt: slå plat og krone ${n} gange, og tryk det, du får`,
        s1bLead: "Ingen mønt? Slå med en rigtig terning i stedet: et lige tal (2, 4, 6) er krone, et ulige tal (1, 3, 5) er plat.",
        realHead: (h, t) => `Din rigtige mønt: krone ${h}, plat ${t}.`,
        realWhy: (l, p) => `Fik du præcis 10 af hver? Det sker kun cirka ${p} gange ud af 100 for rigtige mønter. Tilfældige kast giver sjældent præcis halvt af hver. Din længste rigtige stribe: ${l}.`,
        compare: (f, r) => `Opdigtet længste stribe: ${f}. Rigtig længste stribe: ${r}.`,
        s2: "2. Lav en øvehemmelighed",
        s2Lead: "Slå med en rigtig mønt 4 gange for hvert ord. Krone giver tallet over feltet; plat giver 0. Læg dine point sammen, og find dit ord på listen.",
        noVirtual: "Hvorfor er der ingen \"slå for mig\"-knap? Et spil på en skærm kan kun lade som om, og du kan ikke tjekke det. Din egen mønt er ægte tilfældig, og du kan se den lande. Rigtige tegnebøger bruger særlige chips, der er bygget til at lave ægte tilfældighed.",
        dieTip: "Ingen mønt? En rigtig terning virker også: et lige tal er krone, et ulige tal er plat. Vælg aldrig den side, du bedst kan lide: lad mønten bestemme!",
        list: "Ordlisten", word: n => `Ord ${n}`, total: "=", flipNow: (w, f) => `Ord ${w}, kast ${f}: hvad viste din mønt?`,
        yourSecret: "Din øvehemmelighed", made: "Du lavede en hemmelighed med ægte tilfældighed!",
        madeWhy: n => `Ingen kunne gætte den, ikke engang dig, for mønten bestemte. Med 16 ord er der ${n} forskellige hemmeligheder på 3 ord.`,
        newSecret: "Lav en til",
        warn: "KUN TIL ØVELSE! Det her er en leg. Brug aldrig ord fra denne side, eller ord lavet mens andre kigger på, til en rigtig tegnebog. En rigtig Bitcoin-seed laves alene, sammen med en voksen, du stoler på, og skrives aldrig ind på en telefon, en computer eller en hjemmeside.",
        s3: "3. Vild matematik",
        mq: [["a", "a) Med 16 ord, hvor mange forskellige hemmeligheder på 2 ord kan du lave? (16 x 16)", "16 ord til det første gange 16 til det andet: 256."],
          ["b", "b) Hvor mange forskellige hemmeligheder på 3 ord?", "256 x 16 = 4.096. Hvert ekstra ord ganger med 16!"],
          ["c", "c) Hvert rigtigt Bitcoin-ord svarer til 11 møntkast. Hvor mange kast er 11 ord?", "11 x 11 = 121 kast. Det giver et tal, der er så kæmpestort, at ingen nogensinde kan gætte det."]],
        mOk: "Ja, det er rigtigt!", mNo: "Ikke helt endnu. Bliv ved!",
        bit: "Rigtige Bitcoin-seed-ord kommer fra en liste med 2.048 ord. At vælge ét svarer til 11 møntkast i stedet for 4!",
        fact: "Vidste du det? Et godt blandet spil kort ligger næsten helt sikkert i en rækkefølge, som aldrig har eksisteret før! Kæmpestore tilfældige tal holder Bitcoin-nøgler sikre.",
        words: ["GRIS", "LYN", "MØNT", "UGLE", "MÅNE", "ZAP", "AGERN", "STORM", "HUL", "KORT", "KAT", "KANIN", "TRÆ", "NØGLE", "SOL", "NØD"]
      },
      de: {
        title: "Piggy Pips", sub: "Zufallslabor: Die Münze entscheidet", side: "Lightning Chicken liebt Überraschungen. Ein Bitcoin-Schlüssel braucht die beste Überraschung von allen: eine Zahl, die niemand erraten kann!",
        h: "Piggy Pips: Zufallslabor",
        lead: "Ein Bitcoin-Schlüssel beginnt mit einer geheimen Zahl, die niemand erraten kann. Im Piggy-Pips-Workshop ziehen kluge Sparer dafür Wörter aus einer Schüssel. Probieren wir es mit einer Münze!",
        why: "Warum ist Zufall so wichtig? Eine Seed-Phrase (die Geheimwörter einer Wallet) muss vom echten Zufall ausgesucht werden. Wenn ein Mensch aussucht, nimmt er Lieblingswörter und Muster, und ein schlauer Dieb kann sie erraten. Eine Münze hat keine Lieblinge!",
        heads: "Kopf", tails: "Zahl", H: "K", T: "Z", undo: "Zurück", clear: "Löschen",
        s1: "1. Bist du zufällig?", s1Lead: n => `Zuerst OHNE Münze! Denk dir ${n} Würfe im Kopf aus und tippe sie so schnell ein, wie du kannst. Versuch, sie so zufällig wie möglich aussehen zu lassen.`,
        count: (k, n) => `${k} von ${n}`,
        longest: "längste Serie", switches: "Wechsel", headsTails: "Kopf : Zahl",
        fakeHuman: "Erwischt, Menschenhirn!", fakeRandom: "Wow, das sieht ziemlich zufällig aus!",
        streakNo: (l, p) => `Deine längste Serie war nur ${l}. Eine echte Münze schafft bei 20 Würfen in etwa ${p} von 10 Versuchen eine Serie von 4 oder mehr. Menschen vermeiden lange Serien, weil sie sich nicht zufällig „anfühlen“. Dabei sind sie es!`,
        streakYes: l => `Du hast eine Serie von ${l} gemacht. Gut überlegt: Das passiert bei echten Münzen oft.`,
        switchMany: s => `Du hast ${s}-mal die Seite gewechselt. Eine echte Münze wechselt etwa 9- oder 10-mal. Wer sich Würfe ausdenkt, wechselt zu oft.`,
        switchFew: s => `${s === 0 ? "Du hast die Seite kein einziges Mal gewechselt." : `Du hast nur ${s === 1 ? "einmal" : s + "-mal"} die Seite gewechselt.`} Eine echte Münze wechselt etwa 9- oder 10-mal.`,
        switchOk: s => `Du hast ${s}-mal die Seite gewechselt. Eine echte Münze wechselt etwa 9- oder 10-mal, das sieht also echt aus.`,
        fakeEnd: "Sogar gute Rater rutschen irgendwo in ein Muster. Darum kommen echte Schlüssel nie aus einem Menschenhirn.",
        s1b: n => `Jetzt mit einer ECHTEN Münze: Wirf sie ${n}-mal und tippe ein, was du bekommst`,
        s1bLead: "Keine Münze? Nimm einen echten Würfel: Eine gerade Zahl (2, 4, 6) ist Kopf, eine ungerade Zahl (1, 3, 5) ist Zahl.",
        realHead: (h, t) => `Deine echte Münze: Kopf ${h}, Zahl ${t}.`,
        realWhy: (l, p) => `Hast du genau 10 von jedem? Das passiert bei echten Münzen nur etwa ${p}-mal von 100. Zufällige Würfe sind selten genau halb und halb. Deine längste echte Serie: ${l}.`,
        compare: (f, r) => `Ausgedachte längste Serie: ${f}. Echte längste Serie: ${r}.`,
        s2: "2. Mach ein Übungs-Geheimnis",
        s2Lead: "Wirf für jedes Wort 4-mal eine echte Münze. Kopf zählt die Zahl über dem Kästchen, Zahl zählt 0. Rechne alles zusammen und such dein Wort in der Liste.",
        noVirtual: "Warum gibt es keinen „Wirf für mich“-Knopf? Ein Spiel auf dem Bildschirm könnte nur so tun, und du könntest es nicht nachprüfen. Deine eigene Münze ist echt zufällig, und du siehst, wie sie landet. Echte Wallets haben dafür besondere Chips, die echten Zufall erzeugen.",
        dieTip: "Keine Münze? Ein echter Würfel geht auch: Eine gerade Zahl ist Kopf, eine ungerade Zahl ist Zahl. Such dir nie eine Seite aus: Die Münze entscheidet!",
        list: "Die Wortliste", word: n => `Wort ${n}`, total: "=", flipNow: (w, f) => `Wort ${w}, Wurf ${f}: Was zeigt deine Münze?`,
        yourSecret: "Dein Übungs-Geheimnis", made: "Du hast ein Geheimnis mit echtem Zufall gemacht!",
        madeWhy: n => `Niemand könnte es erraten, nicht mal du, denn die Münze hat entschieden. Mit 16 Wörtern gibt es ${n} verschiedene Geheimnisse aus 3 Wörtern.`,
        newSecret: "Noch eins machen",
        warn: "NUR ZUM ÜBEN! Das ist ein Spiel. Nimm für eine echte Wallet nie Wörter von dieser Seite oder Wörter, bei denen andere zugeschaut haben. Eine echte Seed-Phrase macht man allein mit einem Erwachsenen, dem man vertraut, und tippt sie nie in ein Handy, einen Computer oder eine Website.",
        s3: "3. Mathe zum Staunen",
        mq: [["a", "a) 16 Wörter: Wie viele Geheimnisse aus 2 Wörtern gibt es? (16 x 16)", "16 Wörter für das erste Wort mal 16 für das zweite: 256."],
          ["b", "b) Wie viele aus 3 Wörtern?", "256 x 16 = 4.096. Mit jedem weiteren Wort gibt es 16-mal so viele!"],
          ["c", "c) Ein Bitcoin-Wort ist wie 11 Münzwürfe. Wie viele Würfe sind 11 Wörter?", "11 x 11 = 121 Würfe. Das ergibt eine so riesige Zahl, dass niemand sie je erraten kann."]],
        mOk: "Ja, genau richtig!", mNo: "Noch nicht ganz. Probier weiter!",
        bit: "Echte Bitcoin-Seed-Wörter kommen aus einer Liste mit 2.048 Wörtern. Eins auszusuchen ist wie 11 Münzwürfe statt 4!",
        fact: "Schon gewusst? Gut gemischte Karten liegen fast sicher in einer ganz neuen Reihenfolge! Riesige Zufallszahlen schützen Bitcoin-Schlüssel.",
        words: ["FERKEL", "BLITZ", "GELD", "EULE", "MOND", "ZAP", "EICHEL", "STURM", "LOCH", "KARTE", "KATZE", "HASE", "BAUM", "TOR", "STERN", "NUSS"]
      },
      es: {
        title: "Piggy Pips", sub: "Laboratorio del azar: que decida la moneda", side: "A Lightning Chicken le encantan las sorpresas. Una clave de Bitcoin necesita la mejor sorpresa de todas: ¡un número que nadie puede adivinar!",
        h: "Piggy Pips: laboratorio del azar",
        lead: "Una clave de Bitcoin empieza con un número secreto que nadie puede adivinar. En el taller Piggy Pips, los ahorradores listos crean uno sacando palabras de un cuenco. ¡Probemos con una moneda!",
        why: "¿Por qué importa el azar? Una frase semilla (las palabras secretas de un monedero) tiene que elegirla el azar de verdad. Si elige una persona, escoge sus palabras favoritas y sigue patrones, y un ladrón astuto puede adivinarlos. ¡Una moneda no tiene favoritos!",
        heads: "Cara", tails: "Cruz", H: "C", T: "X", undo: "Deshacer", clear: "Borrar",
        s1: "1. ¿Puedes imitar el azar?", s1Lead: n => `¡Primero SIN moneda! Inventa ${n} lanzamientos en tu cabeza y márcalos lo más rápido que puedas. Intenta que parezcan lo más aleatorios posible.`,
        count: (k, n) => `${k} de ${n}`,
        longest: "racha más larga", switches: "cambios", headsTails: "cara : cruz",
        fakeHuman: "¡Te atrapé, cerebro humano!", fakeRandom: "¡Guau, eso parece bastante aleatorio!",
        streakNo: (l, p) => `Tu racha más larga fue solo de ${l}. Una moneda de verdad saca una racha de 4 o más en unos ${p} de cada 10 intentos de 20 lanzamientos. La gente evita las rachas largas porque no «parecen» aleatorias, ¡pero lo son!`,
        streakYes: l => `Hiciste una racha de ${l}. ¡Bien pensado! A las monedas de verdad les pasa a menudo.`,
        switchMany: s => `Cambiaste de lado ${s} veces. Una moneda de verdad cambia unas 9 o 10 veces. Cuando la gente inventa lanzamientos, cambia demasiado.`,
        switchFew: s => `${s === 0 ? "No cambiaste de lado ni una vez." : `Cambiaste de lado solo ${s === 1 ? "una vez" : s + " veces"}.`} Una moneda de verdad cambia unas 9 o 10 veces.`,
        switchOk: s => `Cambiaste de lado ${s} veces. Una moneda de verdad cambia unas 9 o 10 veces, así que parece real.`,
        fakeEnd: "Hasta quien adivina bien cae en algún patrón. Por eso las claves de verdad nunca salen de un cerebro humano.",
        s1b: n => `Ahora con una moneda DE VERDAD: lánzala ${n} veces y marca lo que te salga`,
        s1bLead: "¿No tienes moneda? Usa un dado de verdad: un número par (2, 4, 6) es cara y un número impar (1, 3, 5) es cruz.",
        realHead: (h, t) => `Tu moneda de verdad: cara ${h}, cruz ${t}.`,
        realWhy: (l, p) => `¿Te salieron justo 10 de cada? Con monedas de verdad eso solo pasa unas ${p} veces de cada 100. Al azar casi nunca sale justo la mitad. Tu racha real más larga: ${l}.`,
        compare: (f, r) => `Racha más larga inventada: ${f}. Racha más larga real: ${r}.`,
        s2: "2. Crea un secreto de práctica",
        s2Lead: "Lanza una moneda de verdad 4 veces para cada palabra. Cara vale el número que hay sobre la casilla; cruz vale 0. Suma tus puntos y busca tu palabra en la lista.",
        noVirtual: "¿Por qué no hay un botón de «lanza por mí»? Un juego en una pantalla solo podría fingir, y tú no podrías comprobarlo. Tu propia moneda es aleatoria de verdad y puedes ver cómo cae. Los monederos de verdad usan chips especiales hechos para crear azar de verdad.",
        dieTip: "¿No tienes moneda? Un dado de verdad también sirve: un número par es cara y uno impar es cruz. No elijas el lado que te guste: ¡que decida la moneda!",
        list: "La lista de palabras", word: n => `Palabra ${n}`, total: "=", flipNow: (w, f) => `Palabra ${w}, lanzamiento ${f}: ¿qué salió en tu moneda?`,
        yourSecret: "Tu secreto de práctica", made: "¡Creaste un secreto con azar de verdad!",
        madeWhy: n => `Nadie podría adivinarlo, ni siquiera tú, porque decidió la moneda. Con 16 palabras hay ${n} secretos distintos de 3 palabras.`,
        newSecret: "Crear otro",
        warn: "¡SOLO PARA PRACTICAR! Esto es un juego. Nunca uses palabras de esta página, ni palabras creadas delante de otras personas, para un monedero de verdad. Una frase semilla real se crea a solas, con un adulto de confianza, y nunca se escribe en un teléfono, una computadora ni una web.",
        s3: "3. Matemáticas alucinantes",
        mq: [["a", "a) Con 16 palabras, ¿cuántos secretos de 2 palabras puedes crear? (16 x 16)", "16 palabras para la primera por 16 para la segunda: 256."],
          ["b", "b) ¿Cuántos secretos distintos de 3 palabras?", "256 x 16 = 4.096. ¡Cada palabra extra multiplica por 16!"],
          ["c", "c) Cada palabra real de Bitcoin vale 11 lanzamientos. ¿Cuántos son 11 palabras?", "11 x 11 = 121 lanzamientos. Eso da un número tan enorme que nadie podría adivinarlo nunca."]],
        mOk: "¡Sí, correcto!", mNo: "Todavía no. ¡Sigue intentándolo!",
        bit: "Las palabras de una frase semilla real de Bitcoin salen de una lista de 2.048 palabras. ¡Elegir una es como 11 lanzamientos de moneda en vez de 4!",
        fact: "¿Sabías que una baraja bien mezclada casi seguro está en un orden que nunca ha existido? ¡Los números aleatorios enormes protegen las claves de Bitcoin!",
        words: ["CERDO", "RAYO", "ORO", "BÚHO", "LUNA", "ZAP", "FLOR", "NUBE", "HOYO", "MAPA", "GATO", "PATO", "ÁRBOL", "CLAVE", "SOL", "NUEZ"]
      }
    },
    init: () => ({fake: [], real: [], flips: [], math: {a: "", b: "", c: ""}}),
    render(ctx) {
      const {L, s, esc} = ctx;
      const coin = h => `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="${h ? "#FFD700" : "#E0C060"}" stroke="#1e1630" stroke-width="2"/><text x="15" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#1e1630">${esc(h ? L.H : L.T)}</text></svg>`;
      const btns = (act, off) => `<div class="pp-flipbtns"><button class="btn" data-act="${act}" data-v="H" ${off ? "disabled" : ""}>${coin(true)}${esc(L.heads)}</button><button class="btn" data-act="${act}" data-v="T" ${off ? "disabled" : ""}>${coin(false)}${esc(L.tails)}</button></div>`;
      const tools = (act, arr) => `<div class="row"><button class="btn small" data-act="${act}" data-v="undo" ${arr.length ? "" : "disabled"}>${esc(L.undo)}</button><button class="btn small" data-act="${act}" data-v="clear" ${arr.length ? "" : "disabled"}>${esc(L.clear)}</button></div>`;
      const seq = arr => { const st = stats(arr), long = new Set(); st.runs.forEach(([a, n]) => { if (n >= 4) for (let i = a; i < a + n; i++) long.add(i); });
        return `<div class="pp-seq" aria-label="${esc(arr.map(v => L[v]).join(" "))}">${Array.from({length: TEST}, (_, i) => i < arr.length ? `<span class="${long.has(i) ? "pp-long" : ""}">${esc(L[arr[i]])}</span>` : `<span class="pp-empty"></span>`).join("")}</div><p class="pp-count">${esc(L.count(arr.length, TEST))}</p>`; };
      const statBox = st => `<div class="pp-stat"><div><b>${st.longest}</b>${esc(L.longest)}</div><div><b>${st.switches}</b>${esc(L.switches)}</div><div><b>${st.heads} : ${st.tails}</b>${esc(L.headsTails)}</div></div>`;

      // 1. are you random?
      let s1 = `<h3 class="sub">${esc(L.s1)}</h3><p>${esc(L.s1Lead(TEST))}</p>${seq(s.fake)}`;
      if (s.fake.length < TEST) s1 += btns("fake") + tools("fake", s.fake);
      else {
        const st = stats(s.fake);
        s1 += statBox(st) + ctx.fb(!humanish(st), humanish(st) ? L.fakeHuman : L.fakeRandom,
          [st.longest >= 4 ? L.streakYes(st.longest) : L.streakNo(st.longest, in10(P4)),
            st.switches >= 13 ? L.switchMany(st.switches) : st.switches <= 6 ? L.switchFew(st.switches) : L.switchOk(st.switches), L.fakeEnd].join(" ")) + tools("fake", s.fake);
        s1 += `<h3 class="sub">${esc(L.s1b(TEST))}</h3><p class="muted">${esc(L.s1bLead)}</p>${seq(s.real)}`;
        if (s.real.length < TEST) s1 += btns("real") + tools("real", s.real);
        else {
          const rt = stats(s.real);
          s1 += statBox(rt) + ctx.fb(true, L.realHead(rt.heads, rt.tails), L.realWhy(rt.longest, in100(PHALF)) + " " + L.compare(st.longest, rt.longest)) + tools("real", s.real);
        }
      }

      // 2. make a practice secret
      const list = `<p class="muted"><b>${esc(L.list)}</b></p><div class="pp-words">${L.words.map((w, i) => `<div class="${s.flips.length >= 4 && Array.from({length: Math.floor(s.flips.length / 4)}, (_, k) => wordIndex(s.flips.slice(k * 4, k * 4 + 4))).includes(i) ? "pp-hit" : ""}"><small>${i}</small>${esc(w)}</div>`).join("")}</div>`;
      let rows = "";
      for (let w = 0; w < WORDS; w++) {
        const four = s.flips.slice(w * 4, w * 4 + 4), full = four.length === 4, now = s.flips.length >= w * 4 && s.flips.length < w * 4 + 4;
        rows += `<div class="pp-row ${now ? "pp-now" : ""}"><h4>${esc(L.word(w + 1))}</h4><div class="pp-boxes">${VALUES.map((v, i) => `<div class="pp-box"><small>${v}</small><div class="${four[i] === "H" ? "pp-h" : ""}">${four[i] ? `${esc(L[four[i]])}<i>${four[i] === "H" ? v : 0}</i>` : ""}</div></div>`).join("")}</div>`
          + (full ? `<div class="pp-sum">${four.map((v, i) => v === "H" ? VALUES[i] : 0).join(" + ")} ${esc(L.total)} ${wordIndex(four)} &rarr; <span class="pp-w">${esc(L.words[wordIndex(four)])}</span></div>` : "") + `</div>`;
      }
      const doneW = s.flips.length >= WORDS * 4;
      let s2 = `<div class="pp-box2"><h3 class="sub">${esc(L.s2)}</h3><p>${esc(L.s2Lead)}</p><p class="muted">${esc(L.dieTip)}</p><div class="tip">${esc(L.noVirtual)}</div>${list}${rows}`;
      if (!doneW) s2 += `<p class="q">${esc(L.flipNow(Math.floor(s.flips.length / 4) + 1, s.flips.length % 4 + 1))}</p>${btns("flip")}${tools("flip", s.flips)}`;
      else {
        const secret = Array.from({length: WORDS}, (_, k) => L.words[wordIndex(s.flips.slice(k * 4, k * 4 + 4))]);
        s2 += `<p class="muted"><b>${esc(L.yourSecret)}</b></p><div class="pp-secret">${esc(secret.join(" · "))}</div>`
          + ctx.fb(true, L.made, L.madeWhy(ctx.num(16 ** WORDS))) + `<button class="btn go" data-act="flip" data-v="clear">${esc(L.newSecret)}</button>`;
      }
      s2 += `<div class="warn">${esc(L.warn)}</div></div>`;

      // 3. maths
      const s3 = `<div class="pp-box2"><h3 class="sub">${esc(L.s3)}</h3><p class="muted">${esc(L.bit)}</p>${L.mq.map(([k, q, why]) => {
        const v = s.math[k] || "", n = parseNum(v), ok = n === MATH[k];
        return `<div class="pp-math"><label for="pp-m-${k}">${esc(q)}</label><input id="pp-m-${k}" class="ans ${v ? (ok ? "ok" : "no") : ""}" data-m="${k}" inputmode="numeric" autocomplete="off" value="${esc(v)}"><div class="pp-mfb" id="pp-mfb-${k}">${v ? ctx.fb(ok, ok ? L.mOk : L.mNo, ok ? why : "") : ""}</div></div>`;
      }).join("")}<div class="tip">${esc(L.fact)}</div></div>`;

      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p><div class="tip">${esc(L.why)}</div>${s1}${s2}${s3}`;
    },
    click(act, el, ctx) {
      const s = ctx.s, v = el.dataset.v, key = act === "fake" ? "fake" : act === "real" ? "real" : act === "flip" ? "flips" : null;
      if (!key) return false;
      const arr = s[key], max = key === "flips" ? WORDS * 4 : TEST;
      if (v === "undo") arr.pop();
      else if (v === "clear") { arr.length = 0; if (key === "fake") s.real = []; }
      else if ((v === "H" || v === "T") && arr.length < max) arr.push(v);
      else return false;
      if (key === "flips" && s.flips.length === WORDS * 4) ctx.award();
    },
    input(el, ctx) {
      const k = el.dataset && el.dataset.m;
      if (!k || !(k in MATH)) return;
      ctx.s.math[k] = el.value;
      const n = parseNum(el.value), ok = n === MATH[k], L = ctx.L, why = L.mq.find(q => q[0] === k)[2];
      if (el.classList) { el.classList.toggle("ok", !!el.value && ok); el.classList.toggle("no", !!el.value && !ok); }
      const root = el.closest && el.closest(".panel"), box = root && root.querySelector("#pp-mfb-" + k);
      if (box) box.innerHTML = el.value ? ctx.fb(ok, ok ? L.mOk : L.mNo, ok ? why : "") : "";
    },
    stats, pStreak, pSwitchesAtLeast, pExactHalf, wordIndex, parseNum, humanish, VALUES, MATH
  });
})();
