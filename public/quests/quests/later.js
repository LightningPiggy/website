/* Now or Later? (book page "Now or Later?"): the two-path story with its maths, "would you rather" choices
   (no wrong answer, each gets a kind explanation), Lightning Squirrel's winter nuts and a savings-goal calculator.
   The bolt is earned when the story maths (path A, path B and the kite week) are right. */
(function () {
  // the book's numbers (generator/new/later/page.py: LATER_EARN, LATER_SWEET, LATER_KITE, LATER_WEEKS, LATER_NUTS, LATER_GOALS)
  const EARN = 10, SWEET = 10, KITE = 40, WEEKS = 4, NUTS = [5, 6], GOALS = [[5, 30], [20, 100]];
  const totals = () => Array.from({length: WEEKS}, (_, w) => EARN * (w + 1));      // 10, 20, 30, 40
  const kiteWeek = () => totals().findIndex(s => s >= KITE) + 1;                      // 4
  const weeksFor = (per, goal) => Math.ceil(goal / per);                              // rounded up
  const MAX_PER = 1000000, MAX_GOAL = 100000000;

  // A typed whole number: "40", "40 sats", "1,000", "1.000", "1 000". Returns the number or null.
  function parse(v) {
    let t = String(v == null ? "" : v).toLowerCase().replace(/[^\d.,]/g, "");
    if (!t) return null;
    if (/^\d{1,3}([.,]\d{3})+$/.test(t) && t[0] !== "0") t = t.replace(/[.,]/g, "");
    if (!/^\d+$/.test(t)) return null;
    const n = parseInt(t, 10);
    return Number.isSafeInteger(n) ? n : null;
  }

  // the calculator's answer: {weeks, kind, ...} or null for bad input
  function calc(perTxt, goalTxt) {
    const per = parse(perTxt), goal = parse(goalTxt);
    if (!per || !goal || per > MAX_PER || goal > MAX_GOAL) return null;
    const w = weeksFor(per, goal);
    if (per >= goal) return {per, goal, weeks: 1, kind: "one"};
    if (goal % per === 0) return {per, goal, weeks: w, kind: "exact"};
    return {per, goal, weeks: w, kind: "up", lo: w - 1, loSats: (w - 1) * per, hiSats: w * per};
  }

  const LOLLY = `<svg viewBox="0 0 40 64" class="nl-pic" aria-hidden="true"><path d="M20 34v28" stroke="#1e1630" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="18" r="16" fill="#FF2D95" stroke="#1e1630" stroke-width="2.5"/><path d="M20 18m0 0a3 3 0 0 1 3 3a6 6 0 0 1-6 6a9 9 0 0 1-9-9a12 12 0 0 1 12-12" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  const KITE_SVG = `<svg viewBox="0 0 60 100" class="nl-pic" aria-hidden="true"><path d="M30 2 52 32 30 68 8 32z" fill="#2EA8FF" stroke="#1e1630" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 2v66M8 32h44" stroke="#1e1630" stroke-width="1.5"/><path d="M30 68q8 8 0 14t2 16" fill="none" stroke="#1e1630" stroke-width="2"/><path d="M30 78l-7-4v8zM30 78l7-4v8zM31 92l-7-4v8zM31 92l7-4v8z" fill="#FFD700" stroke="#1e1630" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const COIN = `<svg viewBox="0 0 32 32" class="nl-coin" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#FFD700" stroke="#1e1630" stroke-width="2"/><path d="M18 6 10 18h5l-2 8 8-12h-5z" fill="#1e1630"/></svg>`;
  const NUT = `<svg viewBox="0 0 32 32" class="nl-coin" aria-hidden="true"><path d="M6 13q10-9 20 0z" fill="#8B5A2B" stroke="#1e1630" stroke-width="2" stroke-linejoin="round"/><path d="M7 13h18q0 15-9 16q-9-1-9-16z" fill="#F4A582" stroke="#1e1630" stroke-width="2" stroke-linejoin="round"/><path d="M16 4v5" stroke="#1e1630" stroke-width="2" stroke-linecap="round"/></svg>`;

  LPQ.register({
    id: "later", group: "maths", hero: "squirrel", bolt: true,
    css: `.nl-paths{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
.nl-paths .btn{min-height:56px;width:100%;white-space:normal;line-height:1.2}
.nl-paths .btn[aria-pressed=true]{outline:3px solid var(--purple);outline-offset:2px}
.nl-box{border:2px solid var(--line);border-radius:16px;padding:14px;background:var(--panel);margin:0 0 14px;min-width:0}
.nl-box.solved{border-color:var(--good);background:var(--good-bg)}
.nl-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.nl-pic{width:44px;height:auto;flex:none}
.nl-coin{width:26px;height:26px;flex:none;vertical-align:middle}
.nl-stones{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}
.nl-stone{border:2px dashed var(--line);border-radius:12px;padding:6px 4px;text-align:center;background:var(--gold-soft);min-width:0;color:#1e1630}
.nl-stone b{display:block;font-size:14px;color:var(--purple)}
.nl-stone .ans{width:100%;max-width:5em;text-align:center;min-height:44px;padding:6px 4px}
.nl-stone .nl-fix{display:block;font-size:22px;font-weight:700;line-height:44px}
.nl-stone small{display:block;font-size:12px}
.nl-weeks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:8px 0}
.nl-weeks .opt{text-align:center;padding:10px 4px;min-height:48px}
.nl-wyr{display:grid;gap:12px}
.nl-wyr .nl-two{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center}
.nl-wyr .opt{min-height:56px;width:100%;font-size:16px}
.nl-wyr .opt[aria-pressed=true]{background:var(--gold-soft);border-color:var(--gold);color:#1e1630}
.nl-or{font-weight:700;color:var(--purple)}
.nl-calc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}
.nl-calc label{display:flex;flex-direction:column;gap:4px;font-weight:700;min-width:0}
.nl-calc .ans{width:100%;min-height:48px}
.nl-big{font-size:clamp(20px,5vw,26px);font-weight:700;margin:8px 0 2px}
.nl-box .feedback{margin-top:10px}
@media(max-width:480px){.nl-wyr .nl-two{grid-template-columns:minmax(0,1fr)}.nl-or{text-align:center}.nl-paths{grid-template-columns:minmax(0,1fr)}.nl-weeks .opt{font-size:15px}.nl-stone b{font-size:13px}}`,
    text: {
      en: {
        title: "Now or Later?", sub: "Spend now, or save for later?",
        side: "Lightning Squirrel hides nuts for winter, and still eats lunch today. Now or later? You choose!",
        lead: "Lightning Piggy earned 10 sats for his chores. Will he spend them now, or save them for later? Try both paths!",
        pathA: "Path A: Spend now", pathB: "Path B: Save for later", pick: "Tap a path to follow it.", doneMark: "done",
        aStory: "He buys a sweet for 10 sats. Yum!", aQ: "How many sats does he have left?",
        aRight: "10 - 10 = 0. The sweet was yummy, and that's fine! But the kite will have to wait.",
        aHint: "He had 10 sats and the sweet cost 10 sats. What is 10 - 10?",
        bStory: "Lightning Piggy really wants a kite. It costs 40 sats. He saves his 10 sats, and every week he earns 10 more.",
        bQ: "How many sats has he saved after each week?", week: n => `Week ${n}`, saved: "sats saved",
        bRight: "10, 20, 30, 40: every week adds 10 sats.", bHint: "Add 10 sats every week: 10, then 10 + 10, then...",
        kiteQ: "The kite costs 40 sats. In which week can he buy it?",
        kiteRight: "Yes! In week 4 he has 40 sats: exactly enough. Four weeks of patience bought the kite!",
        kiteShort: (n, have, short) => `In week ${n} he has ${have} sats. That's ${short} sats short. Keep saving!`,
        both: "Both paths make sense!",
        bothWhy: "Path A gave a treat straight away. Path B took 4 weeks of patience, and gave the kite he really wanted. Choosing on purpose is the real superpower.",
        sats: "sats",
        wyrH: "Would you rather...?", wyrLead: "There is no wrong answer! Pick one, then think: why?", or: "or",
        fine: "Fine choice!", why: "Now say out loud why you chose it.",
        wyr: [
          ["1 sticker today", "3 stickers on Saturday",
            "A sticker today is a real treat, and it's yours right away. Lots of people pick that!",
            "Waiting a few days turns 1 sticker into 3. That's patience paying off!"],
          ["Eat 1 sunflower seed now", "Plant it and grow a sunflower full of seeds",
            "One crunchy seed, right now. Sometimes a little snack is just what you need!",
            "One seed can grow a sunflower with hundreds of seeds! It takes a whole summer of sun and watering."],
          ["1 cookie now", "Bake a whole tray of cookies together later",
            "A cookie now is lovely, especially when you're hungry!",
            "Baking takes time, but you get lots of cookies, and lots of fun, to share."],
          ["Watch one cartoon now", "Watch a whole film together on Saturday",
            "A cartoon now is a nice little break. Enjoying today matters too!",
            "Waiting for the weekend turns it into a special treat to share."]],
        nutsH: "Lightning Squirrel's winter nuts",
        nutsStory: "Every autumn, Lightning Squirrel finds lots of nuts. She eats some now, because she is hungry. She hides the rest in a hollow tree. When the snow comes, she has plenty to eat, and some to share!",
        nutsQ: "She hides 5 nuts a day for 6 days. How many nuts are in her tree?", nutsU: "nuts",
        nutsRight: "5 x 6 = 30 nuts. A few nuts every day soon make a big winter store!",
        nutsHint: "5 nuts every day for 6 days: 5 + 5 + 5 + 5 + 5 + 5.",
        calcH: "My savings goal", calcLead: "How many weeks until you reach a goal? Type how many sats you save each week, and your goal.",
        perL: "I save each week (sats)", goalL: "My goal (sats)", calcGo: "Work it out", examples: "The book's examples:",
        ex: (p, g) => `${p} a week, goal ${g}`, calcBad: "Type two whole numbers bigger than 0.",
        weeksTxt: n => n === "1" ? "1 week" : `${n} weeks`,
        calcExact: (g, p, w) => `${g} ÷ ${p} = ${w}. After ${w} weeks you have exactly ${g} sats!`,
        calcUp: (g, p, lo, loS, hi, hiS) => `${g} ÷ ${p} is not a whole number. After ${lo} you have ${loS} sats: not quite there. After ${hi} you have ${hiS} sats: goal reached! So we round up to ${hi}.`,
        calcOne: (p, g) => `You save ${p} sats a week, and your goal is ${g} sats. One week is enough!`,
        calcLong: "That's more than a year! Big goals need lots of patience. A smaller goal on the way can help too.",
        tip: "Patience is a superpower! But spending on things you need or love is fine too."
      },
      da: {
        title: "Nu eller senere?", sub: "Bruge nu eller spare til senere?",
        side: "Lightning Squirrel gemmer nødder til vinteren og spiser alligevel frokost i dag. Nu eller senere? Du vælger!",
        lead: "Lightning Piggy har tjent 10 sats for sine pligter. Skal han bruge dem nu eller spare dem til senere? Prøv begge veje!",
        pathA: "Vej A: Brug dem nu", pathB: "Vej B: Spar op til senere", pick: "Tryk på en vej for at følge den.", doneMark: "klaret",
        aStory: "Han køber et stykke slik for 10 sats. Mums!", aQ: "Hvor mange sats har han tilbage?",
        aRight: "10 - 10 = 0. Slikket smagte godt, og det er helt fint! Men dragen må vente.",
        aHint: "Han havde 10 sats, og slikket kostede 10 sats. Hvad er 10 - 10?",
        bStory: "Lightning Piggy vil så gerne have en drage. Den koster 40 sats. Han sparer sine 10 sats, og hver uge tjener han 10 mere.",
        bQ: "Hvor mange sats har han sparet efter hver uge?", week: n => `Uge ${n}`, saved: "sats sparet",
        bRight: "10, 20, 30, 40: hver uge kommer der 10 sats til.", bHint: "Læg 10 sats til hver uge: 10, så 10 + 10, så...",
        kiteQ: "Dragen koster 40 sats. I hvilken uge kan han købe den?",
        kiteRight: "Ja! I uge 4 har han 40 sats: præcis nok. Fire ugers tålmodighed gav ham dragen!",
        kiteShort: (n, have, short) => `I uge ${n} har han ${have} sats. Der mangler ${short} sats. Bliv ved med at spare!`,
        both: "Begge veje giver mening!",
        bothWhy: "Vej A gav en godbid med det samme. Vej B tog 4 ugers tålmodighed og gav den drage, han virkelig ønskede sig. At vælge med vilje er den rigtige superkraft.",
        sats: "sats",
        wyrH: "Hvad vil du helst...?", wyrLead: "Der er ikke noget forkert svar! Vælg en, og tænk så: hvorfor?", or: "eller",
        fine: "Fint valg!", why: "Sig nu højt, hvorfor du valgte det.",
        wyr: [
          ["1 klistermærke i dag", "3 klistermærker på lørdag",
            "Et klistermærke i dag er en rigtig godbid, og du får det med det samme. Det vælger mange!",
            "Et par dages ventetid gør 1 klistermærke til 3. Sådan betaler tålmodighed sig!"],
          ["Spise 1 solsikkekerne nu", "Plante den og få en solsikke fuld af kerner",
            "Én sprød kerne lige nu. Nogle gange er en lille snack lige det, du har brug for!",
            "Én kerne kan blive til en solsikke med hundredvis af kerner! Det tager en hel sommer med sol og vand."],
          ["1 småkage nu", "Bage en hel plade småkager sammen senere",
            "En småkage nu er dejligt, især når man er sulten!",
            "Det tager tid at bage, men så får I masser af småkager, og masser af sjov, at dele."],
          ["Se én tegnefilm nu", "Se en hel film sammen på lørdag",
            "En tegnefilm nu er en hyggelig lille pause. Det er også vigtigt at nyde i dag!",
            "Når I venter til weekenden, bliver det en særlig godbid at dele."]],
        nutsH: "Lightning Squirrels vinternødder",
        nutsStory: "Hvert efterår finder Lightning Squirrel masser af nødder. Hun spiser nogle med det samme, fordi hun er sulten. Resten gemmer hun i et hult træ. Når sneen kommer, har hun masser at spise, og noget at dele ud af!",
        nutsQ: "Hun gemmer 5 nødder om dagen i 6 dage. Hvor mange nødder er der i hendes træ?", nutsU: "nødder",
        nutsRight: "5 x 6 = 30 nødder. Et par nødder hver dag bliver hurtigt til et stort vinterlager!",
        nutsHint: "5 nødder hver dag i 6 dage: 5 + 5 + 5 + 5 + 5 + 5.",
        calcH: "Mit sparemål", calcLead: "Hvor mange uger går der, før du når et mål? Skriv, hvor mange sats du sparer om ugen, og dit mål.",
        perL: "Jeg sparer om ugen (sats)", goalL: "Mit mål (sats)", calcGo: "Regn det ud", examples: "Bogens eksempler:",
        ex: (p, g) => `${p} om ugen, mål ${g}`, calcBad: "Skriv to hele tal, der er større end 0.",
        weeksTxt: n => n === "1" ? "1 uge" : `${n} uger`,
        calcExact: (g, p, w) => `${g} ÷ ${p} = ${w}. Efter ${w} uger har du præcis ${g} sats!`,
        calcUp: (g, p, lo, loS, hi, hiS) => `${g} ÷ ${p} går ikke op. Efter ${lo} har du ${loS} sats: ikke helt nok. Efter ${hi} har du ${hiS} sats: målet er nået! Så vi runder op til ${hi}.`,
        calcOne: (p, g) => `Du sparer ${p} sats om ugen, og dit mål er ${g} sats. Én uge er nok!`,
        calcLong: "Det er mere end et år! Store mål kræver masser af tålmodighed. Et mindre mål på vejen kan også hjælpe.",
        tip: "Tålmodighed er en superkraft! Men det er også helt fint at bruge sats på ting, du har brug for eller holder af."
      },
      de: {
        title: "Jetzt oder später?", sub: "Jetzt ausgeben oder für später sparen?",
        side: "Lightning Squirrel versteckt Nüsse für den Winter und isst trotzdem heute zu Mittag. Jetzt oder später? Du entscheidest!",
        lead: "Lightning Piggy hat 10 Sats fürs Helfen verdient. Gibt er sie jetzt aus oder spart er sie für später? Probier beide Wege aus!",
        pathA: "Weg A: Jetzt ausgeben", pathB: "Weg B: Für später sparen", pick: "Tippe auf einen Weg, um ihm zu folgen.", doneMark: "geschafft",
        aStory: "Er kauft ein Bonbon für 10 Sats. Lecker!", aQ: "Wie viele Sats hat er noch übrig?",
        aRight: "10 - 10 = 0. Das Bonbon war lecker, und das ist völlig in Ordnung! Aber der Drachen muss warten.",
        aHint: "Er hatte 10 Sats, und das Bonbon hat 10 Sats gekostet. Was ist 10 - 10?",
        bStory: "Lightning Piggy wünscht sich einen Drachen. Er kostet 40 Sats. Er spart seine 10 Sats, und jede Woche verdient er 10 dazu.",
        bQ: "Wie viele Sats hat er nach jeder Woche gespart?", week: n => `Woche ${n}`, saved: "Sats gespart",
        bRight: "10, 20, 30, 40: Jede Woche kommen 10 Sats dazu.", bHint: "Jede Woche kommen 10 Sats dazu: 10, dann 10 + 10, dann...",
        kiteQ: "Der Drachen kostet 40 Sats. In welcher Woche kann er ihn kaufen?",
        kiteRight: "Ja! In Woche 4 hat er 40 Sats: genau genug. Vier Wochen Geduld, und der Drachen gehört ihm!",
        kiteShort: (n, have, short) => `In Woche ${n} hat er ${have} Sats. Es fehlen noch ${short} Sats. Spar weiter!`,
        both: "Beide Wege ergeben Sinn!",
        bothWhy: "Weg A brachte sofort etwas Leckeres. Weg B brauchte 4 Wochen Geduld und brachte den Drachen, den er sich so gewünscht hat. Mit Absicht zu wählen ist die echte Superkraft.",
        sats: "Sats",
        wyrH: "Was wäre dir lieber...?", wyrLead: "Es gibt keine falsche Antwort! Wähl eins und überleg dann: Warum?", or: "oder",
        fine: "Gute Wahl!", why: "Sag jetzt laut, warum du das gewählt hast.",
        wyr: [
          ["1 Sticker heute", "3 Sticker am Samstag",
            "Ein Sticker heute ist eine echte Freude, und er gehört sofort dir. Das wählen viele!",
            "Ein paar Tage warten, und aus 1 Sticker werden 3. So zahlt sich Geduld aus!"],
          ["Jetzt 1 Sonnenblumenkern essen", "Ihn einpflanzen und eine Sonnenblume voller Kerne ernten",
            "Ein knuspriger Kern, jetzt sofort. Manchmal ist ein kleiner Snack genau das Richtige!",
            "Aus einem Kern kann eine Sonnenblume mit Hunderten Kernen wachsen! Das dauert einen ganzen Sommer mit Sonne und Gießen."],
          ["1 Keks jetzt", "Später zusammen ein ganzes Blech Kekse backen",
            "Ein Keks jetzt ist schön, vor allem wenn man Hunger hat!",
            "Backen dauert, aber dann gibt es viele Kekse und viel Spaß zum Teilen."],
          ["Jetzt einen Zeichentrickfilm schauen", "Am Samstag zusammen einen ganzen Film schauen",
            "Ein Zeichentrickfilm jetzt ist eine schöne kleine Pause. Auch das Heute ist wichtig!",
            "Wer bis zum Wochenende wartet, macht daraus ein besonderes Erlebnis zum Teilen."]],
        nutsH: "Lightning Squirrels Nüsse für den Winter",
        nutsStory: "Jeden Herbst findet Lightning Squirrel viele Nüsse. Ein paar isst sie gleich, weil sie Hunger hat. Den Rest versteckt sie in einem hohlen Baum. Wenn der Schnee kommt, hat sie genug zu essen und noch etwas zum Teilen!",
        nutsQ: "Sie versteckt 6 Tage lang jeden Tag 5 Nüsse. Wie viele Nüsse sind in ihrem Baum?", nutsU: "Nüsse",
        nutsRight: "5 x 6 = 30 Nüsse. Jeden Tag ein paar Nüsse, und bald ist der Wintervorrat groß!",
        nutsHint: "6 Tage lang jeden Tag 5 Nüsse: 5 + 5 + 5 + 5 + 5 + 5.",
        calcH: "Mein Sparziel", calcLead: "Wie viele Wochen dauert es bis zu einem Ziel? Tippe ein, wie viele Sats du jede Woche sparst, und dein Ziel.",
        perL: "Ich spare pro Woche (Sats)", goalL: "Mein Ziel (Sats)", calcGo: "Ausrechnen", examples: "Die Beispiele aus dem Buch:",
        ex: (p, g) => `${p} pro Woche, Ziel ${g}`, calcBad: "Tippe zwei ganze Zahlen ein, die größer als 0 sind.",
        weeksTxt: n => n === "1" ? "1 Woche" : `${n} Wochen`,
        calcExact: (g, p, w) => `${g} ÷ ${p} = ${w}. Nach ${w} Wochen hast du genau ${g} Sats!`,
        calcUp: (g, p, lo, loS, hi, hiS) => `${g} ÷ ${p} geht nicht glatt auf. Nach ${lo} hast du ${loS} Sats: noch nicht ganz. Nach ${hi} hast du ${hiS} Sats: Ziel erreicht! Also runden wir auf ${hi} auf.`,
        calcOne: (p, g) => `Du sparst ${p} Sats pro Woche, und dein Ziel ist ${g} Sats. Eine Woche reicht!`,
        calcLong: "Das ist mehr als ein Jahr! Große Ziele brauchen viel Geduld. Ein kleineres Zwischenziel kann auch helfen.",
        tip: "Geduld ist eine Superkraft! Aber für Dinge, die du brauchst oder liebst, darfst du auch Sats ausgeben."
      },
      es: {
        title: "¿Ahora o después?", sub: "¿Gastar ya o ahorrar para después?",
        side: "Lightning Squirrel esconde nueces para el invierno, y aun así hoy se come su almuerzo. ¿Ahora o después? ¡Tú eliges!",
        lead: "Lightning Piggy ha ganado 10 sats con sus tareas. ¿Los gasta ya o los ahorra para después? ¡Prueba los dos caminos!",
        pathA: "Camino A: Gastar ya", pathB: "Camino B: Ahorrar para después", pick: "Toca un camino para seguirlo.", doneMark: "hecho",
        aStory: "Compra una golosina por 10 sats. ¡Qué rica!", aQ: "¿Cuántos sats le quedan?",
        aRight: "10 - 10 = 0. La golosina estaba rica, ¡y eso está bien! Pero la cometa tendrá que esperar.",
        aHint: "Tenía 10 sats y la golosina costó 10 sats. ¿Cuánto es 10 - 10?",
        bStory: "Lightning Piggy tiene muchas ganas de tener una cometa. Cuesta 40 sats. Ahorra sus 10 sats, y cada semana gana 10 más.",
        bQ: "¿Cuántos sats ha ahorrado después de cada semana?", week: n => `Semana ${n}`, saved: "sats ahorrados",
        bRight: "10, 20, 30, 40: cada semana suma 10 sats.", bHint: "Suma 10 sats cada semana: 10, luego 10 + 10, luego...",
        kiteQ: "La cometa cuesta 40 sats. ¿En qué semana puede comprarla?",
        kiteRight: "¡Sí! En la semana 4 tiene 40 sats: justo lo que necesita. ¡Cuatro semanas de paciencia y la cometa es suya!",
        kiteShort: (n, have, short) => `En la semana ${n} tiene ${have} sats. Le faltan ${short} sats. ¡Sigue ahorrando!`,
        both: "¡Los dos caminos tienen sentido!",
        bothWhy: "El camino A dio un capricho enseguida. El camino B necesitó 4 semanas de paciencia y dio la cometa que tanto quería. Elegir a propósito es el verdadero superpoder.",
        sats: "sats",
        wyrH: "¿Qué prefieres...?", wyrLead: "¡No hay respuestas incorrectas! Elige una y piensa: ¿por qué?", or: "o",
        fine: "¡Buena elección!", why: "Ahora di en voz alta por qué la elegiste.",
        wyr: [
          ["1 pegatina hoy", "3 pegatinas el sábado",
            "Una pegatina hoy es un buen capricho, y es tuya enseguida. ¡Mucha gente elige eso!",
            "Esperar unos días convierte 1 pegatina en 3. ¡Así da fruto la paciencia!"],
          ["Comer 1 pipa de girasol ya", "Plantarla y que crezca un girasol lleno de pipas",
            "Una pipa crujiente, ahora mismo. ¡A veces un pequeño tentempié es justo lo que necesitas!",
            "¡De una pipa puede crecer un girasol con cientos de pipas! Hace falta un verano entero de sol y riego."],
          ["1 galleta ahora", "Hornear luego juntos una bandeja de galletas",
            "Una galleta ahora es genial, ¡sobre todo si tienes hambre!",
            "Hornear lleva tiempo, pero salen muchas galletas, y mucha diversión, para compartir."],
          ["Ver un dibujo animado ahora", "Ver una película entera juntos el sábado",
            "Un dibujo animado ahora es un buen descanso. ¡Disfrutar del hoy también importa!",
            "Esperar al fin de semana lo convierte en un plan especial para compartir."]],
        nutsH: "Las nueces de invierno de Lightning Squirrel",
        nutsStory: "Cada otoño, Lightning Squirrel encuentra muchas nueces. Se come algunas enseguida, porque tiene hambre. El resto lo esconde en un árbol hueco. Cuando llega la nieve, tiene comida de sobra, ¡y hasta puede compartir!",
        nutsQ: "Esconde 5 nueces al día durante 6 días. ¿Cuántas nueces hay en su árbol?", nutsU: "nueces",
        nutsRight: "5 x 6 = 30 nueces. ¡Unas pocas nueces cada día pronto llenan la despensa de invierno!",
        nutsHint: "5 nueces cada día durante 6 días: 5 + 5 + 5 + 5 + 5 + 5.",
        calcH: "Mi meta de ahorro", calcLead: "¿Cuántas semanas faltan para llegar a una meta? Escribe cuántos sats ahorras cada semana y tu meta.",
        perL: "Ahorro cada semana (sats)", goalL: "Mi meta (sats)", calcGo: "Calcular", examples: "Los ejemplos del libro:",
        ex: (p, g) => `${p} a la semana, meta ${g}`, calcBad: "Escribe dos números enteros mayores que 0.",
        weeksTxt: n => n === "1" ? "1 semana" : `${n} semanas`,
        calcExact: (g, p, w) => `${g} ÷ ${p} = ${w}. ¡Después de ${w} semanas tienes justo ${g} sats!`,
        calcUp: (g, p, lo, loS, hi, hiS) => `${g} ÷ ${p} no es un número entero. Después de ${lo} tienes ${loS} sats: todavía no es suficiente. Después de ${hi} tienes ${hiS} sats: ¡meta conseguida! Así que redondeamos hacia arriba: ${hi}.`,
        calcOne: (p, g) => `Ahorras ${p} sats a la semana y tu meta es ${g} sats. ¡Con una semana basta!`,
        calcLong: "¡Eso es más de un año! Las metas grandes necesitan mucha paciencia. Una meta más pequeña por el camino también ayuda.",
        tip: "¡La paciencia es un superpoder! Pero también está bien gastar en cosas que necesitas o que te encantan."
      }
    },
    init: () => ({path: null, typed: {a: "", b2: "", b3: "", b4: "", nuts: "", per: "5", goal: "30"},
      res: {a: null, b: null, nuts: null}, kite: null, wyr: [null, null, null, null], calc: null}),
    // book data and pure helpers, exported for the test
    EARN, SWEET, KITE, WEEKS, NUTS, GOALS, totals, kiteWeek, weeksFor, parse, calc,
    storyDone(s) { return s.res.a === true && s.res.b === true && s.kite === kiteWeek(); },
    input(el, ctx) {
      const k = el.dataset && el.dataset.in, s = ctx.s;
      if (!k || !(k in s.typed)) return;
      const v = String(el.value == null ? "" : el.value).replace(/[^\d.,\s]/g, "").slice(0, 14);
      if (el.value !== v) el.value = v;
      s.typed[k] = v;
      if (el.classList) el.classList.remove("ok", "no");
      const grp = k === "a" ? "a" : k[0] === "b" ? "b" : k === "nuts" ? "nuts" : null;
      if (grp && s.res[grp] === false) s.res[grp] = null;
    },
    key(e, ctx) {
      const t = e.target, k = t && t.dataset && t.dataset.in;
      if (e.key !== "Enter" || !k) return;
      e.preventDefault();
      const grp = k === "a" ? "a" : k[0] === "b" ? "b" : k === "nuts" ? "nuts" : "calc";
      this.click(grp === "calc" ? "calc" : "check", {dataset: {g: grp}}, ctx);
      ctx.s.focus = t.id;
      return true;
    },
    mount(root, ctx) {
      const s = ctx.s;
      if (s.focus) { const el = root.querySelector("#" + s.focus); s.focus = null; if (el && el.focus) el.focus({preventScroll: true}); }
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset || {}, T = totals();
      if (act === "path") s.path = d.p === "b" ? "b" : "a";
      else if (act === "check") {
        if (d.g === "a") s.res.a = parse(s.typed.a) === EARN - SWEET;
        else if (d.g === "b") s.res.b = [2, 3, 4].every(w => parse(s.typed["b" + w]) === T[w - 1]);
        else if (d.g === "nuts") s.res.nuts = parse(s.typed.nuts) === NUTS[0] * NUTS[1];
        else return false;
      } else if (act === "kite") {
        if (s.res.b !== true || s.kite === kiteWeek()) return false;
        s.kite = +d.w;
      } else if (act === "wyr") s.wyr[+d.i] = +d.c;
      else if (act === "ex") { const g = GOALS[+d.i]; if (!g) return false; s.typed.per = String(g[0]); s.typed.goal = String(g[1]); s.calc = calc(s.typed.per, s.typed.goal) || "bad"; }
      else if (act === "calc") s.calc = calc(s.typed.per, s.typed.goal) || "bad";
      else return false;
      if (this.storyDone(s)) ctx.award();
    },
    render(ctx) {
      const {L, G, s, esc} = ctx, T = totals(), N = ctx.num;
      const inp = (k, id, cls, label) => `<input class="ans${cls ? " " + cls : ""}" id="${id}" data-in="${k}" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="14" value="${esc(s.typed[k])}" aria-label="${esc(label)}">`;
      const mark = ok => ok ? ` ✓ ${esc(L.doneMark)}` : "";
      const aOk = s.res.a === true, bOk = s.res.b === true, kOk = s.kite === kiteWeek();
      let h = `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>`;
      h += `<div class="nl-row">${ctx.hero("piggy", "hero", "nl-pic")}<span class="nl-big">${COIN} ${N(EARN)} ${esc(L.sats)}</span></div>`;
      h += `<div class="nl-paths"><button class="btn" data-act="path" data-p="a" aria-pressed="${s.path === "a"}">${esc(L.pathA)}${mark(aOk)}</button>
        <button class="btn" data-act="path" data-p="b" aria-pressed="${s.path === "b"}">${esc(L.pathB)}${mark(bOk && kOk)}</button></div>`;
      if (!s.path) h += `<p class="muted">${esc(L.pick)}</p>`;
      if (s.path === "a") {
        h += `<div class="nl-box${aOk ? " solved" : ""}"><div class="nl-row">${LOLLY}<p class="q">${esc(L.aStory)}</p></div>
          <p>${esc(L.aQ)}</p><div class="nl-row">${inp("a", "nl-a", aOk ? "ok" : s.res.a === false ? "no" : "", L.aQ)}<span>${esc(L.sats)}</span>
          ${aOk ? "" : `<button class="btn go small" data-act="check" data-g="a" data-focus="#nl-a">${esc(G.check)}</button>`}</div>
          ${s.res.a === true ? ctx.fb(true, G.right, L.aRight) : s.res.a === false ? ctx.fb(false, G.tryAgain, L.aHint) : ""}</div>`;
      }
      if (s.path === "b") {
        h += `<div class="nl-box${bOk && kOk ? " solved" : ""}"><div class="nl-row">${KITE_SVG}<p class="q">${esc(L.bStory)}</p></div><p>${esc(L.bQ)}</p>
          <div class="nl-stones">${T.map((v, i) => {
            const w = i + 1, k = "b" + w, typedOk = parse(s.typed[k]) === v;
            const cell = w === 1 ? `<span class="nl-fix">${N(v)}</span>` : inp(k, "nl-" + k, s.res.b === null ? "" : typedOk ? "ok" : "no", L.week(w));
            return `<div class="nl-stone"><b>${esc(L.week(w))}</b>${cell}<small>${esc(L.saved)}</small></div>`;
          }).join("")}</div>
          ${bOk ? "" : `<button class="btn go small" data-act="check" data-g="b" data-focus="#nl-b2">${esc(G.check)}</button>`}
          ${s.res.b === true ? ctx.fb(true, G.right, L.bRight) : s.res.b === false ? ctx.fb(false, G.tryAgain, L.bHint) : ""}`;
        if (bOk) {
          h += `<p class="q">${esc(L.kiteQ)}</p><div class="nl-weeks">${T.map((v, i) => {
            const w = i + 1, cls = s.kite === w ? (w === kiteWeek() ? " right" : " wrong") : "";
            return `<button class="opt${cls}" data-act="kite" data-w="${w}"${kOk ? " disabled" : ""}>${esc(L.week(w))}</button>`;
          }).join("")}</div>`;
          if (s.kite != null) h += kOk ? ctx.fb(true, G.right, L.kiteRight)
            : ctx.fb(false, G.tryAgain, L.kiteShort(N(s.kite), N(T[s.kite - 1]), N(KITE - T[s.kite - 1])));
        }
        h += `</div>`;
      }
      if (aOk && bOk && kOk) h += ctx.fb(true, L.both, L.bothWhy);
      else if (aOk || (bOk && kOk)) h += `<p class="muted">${esc(L.pick)}</p>`;
      // would you rather
      h += `<h3 class="sub">${esc(L.wyrH)}</h3><p>${esc(L.wyrLead)}</p><div class="nl-wyr">${L.wyr.map((q, i) => {
        const c = s.wyr[i];
        return `<div class="nl-box"><div class="nl-two"><button class="opt" data-act="wyr" data-i="${i}" data-c="0" aria-pressed="${c === 0}">${esc(q[0])}</button>
          <span class="nl-or">${esc(L.or)}</span><button class="opt" data-act="wyr" data-i="${i}" data-c="1" aria-pressed="${c === 1}">${esc(q[1])}</button></div>
          ${c === 0 || c === 1 ? ctx.fb(true, L.fine, q[2 + c] + " " + L.why) : ""}</div>`;
      }).join("")}</div>`;
      // the squirrel's story
      const nOk = s.res.nuts === true;
      h += `<h3 class="sub">${esc(L.nutsH)}</h3><div class="nl-box${nOk ? " solved" : ""}"><div class="nl-row">${ctx.hero("squirrel", "hero", "nl-pic")}<p>${esc(L.nutsStory)}</p></div>
        <p class="q">${esc(L.nutsQ)}</p><div class="nl-row">${NUT}${inp("nuts", "nl-nuts", nOk ? "ok" : s.res.nuts === false ? "no" : "", L.nutsQ)}<span>${esc(L.nutsU)}</span>
        ${nOk ? "" : `<button class="btn go small" data-act="check" data-g="nuts" data-focus="#nl-nuts">${esc(G.check)}</button>`}</div>
        ${nOk ? ctx.fb(true, G.right, L.nutsRight) : s.res.nuts === false ? ctx.fb(false, G.tryAgain, L.nutsHint) : ""}</div>`;
      // goal calculator
      h += `<h3 class="sub">${esc(L.calcH)}</h3><div class="nl-box"><p>${esc(L.calcLead)}</p>
        <div class="nl-calc"><label for="nl-per">${esc(L.perL)}${inp("per", "nl-per", "", L.perL)}</label><label for="nl-goal">${esc(L.goalL)}${inp("goal", "nl-goal", "", L.goalL)}</label></div>
        <div class="nl-row"><button class="btn go" data-act="calc">${esc(L.calcGo)}</button></div>
        <p class="muted">${esc(L.examples)}</p><div class="nl-row">${GOALS.map((g, i) => `<button class="btn small" data-act="ex" data-i="${i}">${esc(L.ex(N(g[0]), N(g[1])))}</button>`).join("")}</div>`;
      if (s.calc === "bad") h += ctx.fb(false, G.tryAgain, L.calcBad);
      else if (s.calc) {
        const r = s.calc, wt = n => L.weeksTxt(N(n));
        const why = r.kind === "one" ? L.calcOne(N(r.per), N(r.goal))
          : r.kind === "exact" ? L.calcExact(N(r.goal), N(r.per), N(r.weeks))
          : L.calcUp(N(r.goal), N(r.per), wt(r.lo), N(r.loSats), wt(r.weeks), N(r.hiSats));
        h += `<p class="nl-big">${esc(wt(r.weeks))}</p>` + ctx.fb(true, wt(r.weeks), why + (r.weeks > 52 ? " " + L.calcLong : ""));
      }
      h += `</div><div class="tip">${esc(L.tip)}</div>`;
      return h;
    }
  });
})();
