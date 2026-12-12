/* What Makes Good Money? + Only 21 Million (book page "What Makes Good Money?", a Money page):
   1) the Money Test: tap each box of a table (6 things x 4 properties) for yes / no, then check;
      every box that needs another look explains why
   2) only 21 million: the golden sticker story, then typed sums:
      21,000,000 x 100,000,000 = 2,100,000,000,000,000 sats; 21,000,000 - 19,500,000 = 1,500,000 bitcoin
      (19,500,000 is an example, not today's number); 1,500,000 x 100,000,000 = 150,000,000,000,000 sats */
(function () {
  const THINGS = ["apple", "sand", "shell", "gold", "sticker", "bitcoin"];
  const PROPS = ["lock", "hourglass", "globe", "pie"];   // hard to make more, lasts, quick to send far, splits
  // the answer key: 1 = yes, 0 = no (same as SCARCE_THINGS in generator/new/scarce/page.py)
  const KEY = [[0, 0, 0, 0], [0, 1, 0, 1], [0, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1]];
  const BTC = 21000000, SATS = 100000000, MINED = 19500000;
  const QS = [
    {id: "total", a: BTC * SATS},              // 2,100,000,000,000,000
    {id: "left", a: BTC - MINED},              // 1,500,000
    {id: "leftSats", a: (BTC - MINED) * SATS}  // 150,000,000,000,000
  ];
  const STICKER = 1;   // "No, they would stop being special"
  // Read a typed number: 1500000, 1,500,000, 1.500.000, 1 500 000, "1.500.000 bitcoin". NaN if it is not a number.
  const parse = v => {
    let s = String(v == null ? "" : v).trim();
    if (/^\d[\d.,\s]*[a-zæøåäöüßñáéíóú][a-zæøåäöüßñáéíóú¡!,.\s]*$/i.test(s)) s = s.replace(/[\s.,]*[a-zæøåäöüßñáéíóú][a-zæøåäöüßñáéíóú¡!,.\s]*$/i, "");
    s = s.replace(/[\s  ]/g, "").replace(/[.,!]+$/, "");
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  };
  const cellKey = (r, c) => r + "-" + c;
  const tableDone = s => s.marks && THINGS.every((_, r) => PROPS.every((_, c) => s.marks[cellKey(r, c)] === true));
  const allDone = s => tableDone(s) && s.sticker === STICKER && QS.every(q => s.ok[q.id]);

  // little pictures (inline SVG, colours from the book)
  const ICON = {
    apple: `<circle cx="17" cy="23" r="9" fill="#E53935"/><circle cx="25" cy="23" r="9" fill="#E53935"/><path d="M21 15 L22 7" stroke="#1E1630" stroke-width="2"/><ellipse cx="27" cy="9" rx="5" ry="2.6" fill="#4CAF50" stroke="#1E1630"/>`,
    sand: `<path d="M5 31 C11 20 16 12 21 12 C26 12 31 20 37 31 Z" fill="#F2D16B" stroke="#1E1630" stroke-width="1.5"/><circle cx="16" cy="25" r="1" fill="#B8860B"/><circle cx="23" cy="20" r="1" fill="#B8860B"/><circle cx="27" cy="27" r="1" fill="#B8860B"/>`,
    shell: `<path d="M21 31 L7 20 A15 15 0 0 1 35 20 Z" fill="#FFC9DE" stroke="#1E1630" stroke-width="1.5"/><path d="M21 31 L13 9 M21 31 L21 6 M21 31 L29 9" stroke="#1E1630" stroke-width="1.2"/>`,
    gold: `<path d="M5 30 L37 30 L31 15 L11 15 Z" fill="#FFD700" stroke="#1E1630" stroke-width="1.5"/><path d="M14 19 L22 19" stroke="#fff" stroke-width="2"/>`,
    sticker: `<path d="M6 6 L36 6 L36 26 L28 36 L6 36 Z" fill="#fff" stroke="#1E1630" stroke-width="1.5"/><path d="M28 36 L28 26 L36 26 Z" fill="#F1E6FF" stroke="#1E1630" stroke-width="1.2"/><path d="M20 11 L22.6 17.5 L29 17.5 L24 21.5 L26 28 L20 24 L14 28 L16 21.5 L11 17.5 L17.4 17.5 Z" fill="#FFD700" stroke="#1E1630"/>`,
    bitcoin: `<circle cx="21" cy="21" r="16" fill="#FF9F1C" stroke="#1E1630" stroke-width="1.5"/><text x="21" y="28" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" font-family="Andika, sans-serif">₿</text>`,
    lock: `<path d="M13 19 V13 A8 8 0 0 1 29 13 V19" fill="none" stroke="#1E1630" stroke-width="3"/><rect x="9" y="18" width="24" height="18" rx="3" fill="#FFD700" stroke="#1E1630" stroke-width="1.5"/><circle cx="21" cy="27" r="2.5" fill="#1E1630"/>`,
    hourglass: `<path d="M11 5 H31 L22 21 L31 37 H11 L20 21 Z" fill="#FFF6CC" stroke="#1E1630" stroke-width="1.5"/><path d="M14 35 H28 L21 27 Z" fill="#F2D16B"/><path d="M8 5 H34 M8 37 H34" stroke="#1E1630" stroke-width="2.5"/>`,
    globe: `<circle cx="18" cy="22" r="13" fill="#BFE6FF" stroke="#1E1630" stroke-width="1.5"/><ellipse cx="18" cy="22" rx="5" ry="13" fill="none" stroke="#1E1630"/><path d="M5 22 H31" stroke="#1E1630"/><path d="M33 3 L26 15 L31 15 L28 25 L37 11 L32 11 L35 3 Z" fill="#FFD700" stroke="#1E1630"/>`,
    pie: `<path d="M23 19 L23 6 A13 13 0 0 1 36 19 Z" fill="#FF2D95" stroke="#1E1630" stroke-width="1.3"/><path d="M21 21 L8 21 A13 13 0 0 1 21 8 Z" fill="#9B40FF" stroke="#1E1630" stroke-width="1.3"/><path d="M21 21 L21 34 A13 13 0 0 1 8 21 Z" fill="#2EA8FF" stroke="#1E1630" stroke-width="1.3"/><path d="M21 21 L34 21 A13 13 0 0 1 21 34 Z" fill="#4CAF50" stroke="#1E1630" stroke-width="1.3"/>`
  };
  const svg = k => `<svg class="sc-ic" viewBox="0 0 42 42" aria-hidden="true">${ICON[k]}</svg>`;

  LPQ.register({
    id: "scarce", group: "bitcoin", hero: "lion", bolt: true,
    css: `.sc-grid{display:grid;grid-template-columns:minmax(0,1.35fr) repeat(4,minmax(0,1fr));gap:4px;margin:12px 0;align-items:stretch}
.sc-h{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;text-align:center;font-weight:700;font-size:12.5px;line-height:1.15;color:var(--purple);overflow-wrap:anywhere;hyphens:auto;min-width:0}
.sc-corner{font-family:"Luckiest Guy",cursive;color:var(--pink);font-size:16px;align-self:center;text-align:left;min-width:0}
.sc-ic{width:30px;height:30px;flex:none}
.sc-name{display:flex;align-items:center;gap:4px;font-weight:700;font-size:14px;line-height:1.15;min-width:0;overflow-wrap:anywhere;hyphens:auto}
.sc-name .sc-ic{width:26px;height:26px}
.sc-cell{min-height:48px;min-width:0;width:100%;border:3px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink);font-size:22px;font-weight:700;padding:0;cursor:pointer}
.sc-cell.sc-yes{border-color:var(--purple)}
.sc-cell.sc-no{border-color:var(--purple)}
.sc-cell.sc-right{background:var(--good-bg);border-color:var(--good)}
.sc-cell.sc-wrong{background:var(--bad-bg);border-color:var(--bad)}
.sc-why{margin:6px 0;padding-left:1.2em}
.sc-why li{margin:4px 0}
.sc-sec{border-top:2px dashed var(--line);margin-top:22px;padding-top:6px}
.sc-card{border:3px solid var(--line);border-radius:16px;padding:12px 14px;margin:12px 0;background:var(--panel)}
.sc-card.sc-ok{border-color:var(--good);background:var(--good-bg)}
.sc-card .q{margin:0 0 8px}
.sc-row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}
.sc-row .ans{width:15em;max-width:100%;min-height:48px;font-size:19px}
.sc-unit{font-weight:700}
.sc-story{display:flex;gap:10px;align-items:flex-start}
.sc-story img{width:76px;max-width:24%;height:auto;flex:none}
@media (max-width:440px){.sc-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:3px 4px}.sc-corner{grid-column:1/-1;font-size:15px;text-align:center}.sc-name{grid-column:1/-1;font-size:14px;margin-top:6px;overflow-wrap:normal}.sc-name .sc-ic{width:24px;height:24px}.sc-h{font-size:11px;overflow-wrap:normal;hyphens:manual}.sc-ic{width:24px;height:24px}}`,
    text: {
      en: {
        title: "Good Money", sub: "What makes good money? Only 21 million!",
        side: "Lightning Lion is brave and curious. Let's test which things make good money, and find out why there will only ever be 21 million bitcoin!",
        h: "What Makes Good Money?",
        lead: "People have used shells, salt and even giant stones as money. Which things work best? Let's test them!",
        s1: "1. The Money Test", how: "Tap a box once for YES (✓), and again for NO (✗). When every box is filled, tap Check.",
        corner: "Test", props: ["Hard to make more", "Lasts a long time", "Quick to send far away", "Splits into small bits"],
        things: ["Apples", "Sand", "Seashells", "Gold", "Paper stickers anyone can print", "Bitcoin"],
        yes: "yes", no: "no", unset: "not filled in yet",
        ex: [
          ["Apple trees grow lots more apples every year.", "Apples go soft and rotten after a few weeks.", "You would have to carry them or post them, and they are heavy and bruise.", "You can cut an apple, but the pieces go brown fast."],
          ["Beaches and deserts are full of sand. Anyone can scoop up more!", "Sand lasts for thousands of years.", "Sand is heavy and spills. You can't send it far quickly.", "Sand splits into tiny grains easily."],
          ["The sea keeps washing up more shells on the beach.", "Shells are hard and last a very long time.", "You would have to carry them or post them. That's slow.", "A broken shell is just broken bits, not small change."],
          ["Gold is rare and very hard to dig up.", "Gold never rusts. Old gold coins still shine!", "Gold is heavy. Sending it far needs lorries, planes and guards.", "Cutting gold into exact tiny bits needs special tools and scales."],
          ["Anyone with a printer can make more.", "Paper tears, gets wet and fades.", "You would have to post them. That takes days.", "Half a sticker is just a ruined sticker."],
          ["There will only ever be 21 million bitcoin. Nobody can make more.", "Bitcoin doesn't rot or rust: it is kept on thousands of computers all over the world.", "You can send bitcoin around the world in minutes, and with Lightning in seconds.", "1 bitcoin splits into 100,000,000 sats."]
        ],
        fill: "Fill in every box first: tap it for YES or NO.",
        wrongN: n => n === 1 ? "1 box needs another look. Read why, change it and check again." : `${n} boxes need another look. Read why, change them and check again.`,
        tableOk: "Every box is right!",
        tableWhy: "Each thing has its own strengths. In this test, bitcoin is the only one that ticks all four boxes: hard to make more, lasts a long time, quick to send far away, and splits into 100,000,000 sats.",
        s2: "2. Only 21 Million",
        story: "Lightning Lion's class earns golden stickers for being kind. Everyone loves them, because they are hard to get. Then Craig the trickster rat finds the sticker printer and prints 10,000 more!",
        stickerQ: "If anyone could print more golden stickers, would they still be special?",
        stickerOpts: ["Yes, just as special", "No, they would stop being special"],
        stickerWrong: "Hmm, think again! What happens when there are 10,000 more of them?",
        stickerWhy: "When anyone can print as many as they like, there are golden stickers everywhere, so getting one doesn't mean much any more.",
        fact: "Bitcoin is different: there will only ever be 21 million bitcoin, and nobody can print more, not even Satoshi! Thousands of computers all over the world check the rules.",
        qs: {
          total: ["a) 1 bitcoin = 100,000,000 sats. How many sats will there ever be? (21,000,000 × 100,000,000)", "sats", "21,000,000 × 100,000,000 = 2,100,000,000,000,000 sats, and not one more!", "Write 21, then all the zeros: 6 zeros from 21,000,000 and 8 zeros from 100,000,000. That's 14 zeros."],
          left: ["b) Imagine 19,500,000 bitcoin have been found so far. How many are still left to find?", "bitcoin", "21,000,000 − 19,500,000 = 1,500,000 bitcoin still to find.", "Take 19,500,000 away from 21,000,000."],
          leftSats: ["c) How many sats are in the bitcoin still left to find?", "sats", "1,500,000 × 100,000,000 = 150,000,000,000,000 sats.", "Multiply your answer to b) by 100,000,000: that adds 8 zeros on the end."]
        },
        yourAns: "Your answer", notQuite: "Not quite!", typeFirst: "Type a number first.", notNumber: "Hmm, that doesn't look like a number. Use digits, like 42.",
        progress: (n, m) => `${n} of ${m} parts done`,
        done: "You did it! Now you know what makes good money.",
        doneWhy: "Nobody can print more bitcoin: there will only ever be 21 million, and that is 2,100,000,000,000,000 sats."
      },
      da: {
        title: "Gode penge", sub: "Hvad er gode penge? Kun 21 millioner!",
        side: "Lightning Lion er modig og nysgerrig. Lad os teste, hvad der er gode penge, og finde ud af, hvorfor der aldrig vil findes mere end 21 millioner bitcoin!",
        h: "Hvad er gode penge?",
        lead: "Folk har brugt skaller, salt og endda kæmpestore sten som penge. Hvad virker bedst? Lad os teste det!",
        s1: "1. Pengetesten", how: "Tryk én gang på en boks for JA (✓) og igen for NEJ (✗). Når alle bokse er udfyldt, så tryk på Tjek.",
        corner: "Test", props: ["Svært at lave mere af", "Holder længe", "Hurtig at sende langt væk", "Kan deles i små bidder"],
        things: ["Æbler", "Sand", "Muslingeskaller", "Guld", "Klistermærker af papir, som alle kan printe", "Bitcoin"],
        yes: "ja", no: "nej", unset: "ikke udfyldt endnu",
        ex: [
          ["Æbletræer giver masser af nye æbler hvert år.", "Æbler bliver bløde og rådne efter få uger.", "Du skal bære dem eller sende dem med posten, og de er tunge og får mærker.", "Du kan skære et æble i stykker, men stykkerne bliver hurtigt brune."],
          ["Strande og ørkener er fulde af sand. Alle kan skovle mere op!", "Sand holder i tusindvis af år.", "Sand er tungt og drysser. Du kan ikke sende det langt hurtigt.", "Sand kan nemt deles i bittesmå korn."],
          ["Havet skyller hele tiden flere skaller op på stranden.", "Skaller er hårde og holder meget længe.", "Du skal bære dem eller sende dem med posten. Det går langsomt.", "En knækket skal er bare knækkede stykker, ikke småpenge."],
          ["Guld er sjældent og meget svært at grave op.", "Guld ruster aldrig. Gamle guldmønter skinner stadig!", "Guld er tungt. At sende det langt kræver lastbiler, fly og vagter.", "At skære guld i præcise små stykker kræver særligt værktøj og en vægt."],
          ["Alle med en printer kan lave flere.", "Papir går i stykker, bliver vådt og falmer.", "Du skal sende dem med posten. Det tager flere dage.", "Et halvt klistermærke er bare et ødelagt klistermærke."],
          ["Der vil aldrig findes mere end 21 millioner bitcoin. Ingen kan lave flere.", "Bitcoin rådner og ruster ikke: den er gemt på tusindvis af computere over hele verden.", "Du kan sende bitcoin jorden rundt på få minutter, og med Lightning på få sekunder.", "1 bitcoin kan deles i 100.000.000 sats."]
        ],
        fill: "Udfyld alle bokse først: tryk for JA eller NEJ.",
        wrongN: n => n === 1 ? "1 boks skal ses på igen. Læs hvorfor, ret den og tjek igen." : `${n} bokse skal ses på igen. Læs hvorfor, ret dem og tjek igen.`,
        tableOk: "Alle bokse er rigtige!",
        tableWhy: "Hver ting har sine egne styrker. I denne test er bitcoin den eneste, der får flueben i alle fire bokse: svær at lave mere af, holder længe, hurtig at sende langt væk og kan deles i 100.000.000 sats.",
        s2: "2. Kun 21 millioner",
        story: "Lightning Lions klasse får guldklistermærker, når de er søde ved hinanden. Alle elsker dem, fordi de er svære at få. Men så finder Craig, den snu rotte, klistermærkeprinteren og printer 10.000 flere!",
        stickerQ: "Hvis alle kunne printe flere guldklistermærker, ville de så stadig være noget særligt?",
        stickerOpts: ["Ja, lige så særlige", "Nej, så er de ikke noget særligt længere"],
        stickerWrong: "Hmm, tænk dig om igen! Hvad sker der, når der kommer 10.000 flere?",
        stickerWhy: "Når alle kan printe lige så mange, de vil, er der guldklistermærker overalt, og så betyder det ikke ret meget at få et.",
        fact: "Bitcoin er anderledes: Der vil aldrig findes mere end 21 millioner bitcoin, og ingen kan printe flere, ikke engang Satoshi! Tusindvis af computere over hele verden tjekker reglerne.",
        qs: {
          total: ["a) 1 bitcoin = 100.000.000 sats. Hvor mange sats vil der i alt nogensinde være? (21.000.000 × 100.000.000)", "sats", "21.000.000 × 100.000.000 = 2.100.000.000.000.000 sats, og ikke én mere!", "Skriv 21 og så alle nullerne: 6 nuller fra 21.000.000 og 8 nuller fra 100.000.000. Det er 14 nuller."],
          left: ["b) Forestil dig, at 19.500.000 bitcoin er fundet indtil nu. Hvor mange mangler der stadig at blive fundet?", "bitcoin", "21.000.000 − 19.500.000 = 1.500.000 bitcoin mangler stadig at blive fundet.", "Træk 19.500.000 fra 21.000.000."],
          leftSats: ["c) Hvor mange sats er de bitcoin, der mangler at blive fundet?", "sats", "1.500.000 × 100.000.000 = 150.000.000.000.000 sats.", "Gang dit svar fra b) med 100.000.000: det sætter 8 nuller bag på."]
        },
        yourAns: "Dit svar", notQuite: "Ikke helt!", typeFirst: "Skriv et tal først.", notNumber: "Hmm, det ligner ikke et tal. Brug cifre, fx 42.",
        progress: (n, m) => `${n} af ${m} dele klaret`,
        done: "Du klarede det! Nu ved du, hvad der gør penge gode.",
        doneWhy: "Ingen kan printe flere bitcoin: Der vil aldrig findes mere end 21 millioner, og det er 2.100.000.000.000.000 sats."
      },
      de: {
        title: "Gutes Geld", sub: "Was ist gutes Geld? Nur 21 Millionen!",
        side: "Lightning Lion ist mutig und neugierig. Lass uns testen, was gutes Geld ist, und herausfinden, warum es nie mehr als 21 Millionen Bitcoin geben wird!",
        h: "Was ist gutes Geld?",
        lead: "Menschen haben schon Muscheln, Salz und sogar riesige Steine als Geld benutzt. Was klappt am besten? Lass es uns testen!",
        s1: "1. Der Geld-Test", how: "Tippe einmal auf ein Kästchen für JA (✓) und noch einmal für NEIN (✗). Wenn alle Kästchen ausgefüllt sind, tippe auf „Prüfen“.",
        corner: "Test", props: ["Schwer zu vermehren", "Hält sehr lange", "Schnell weit weg zu schicken", "Lässt sich fein teilen"],
        things: ["Äpfel", "Sand", "Muscheln", "Gold", "Papier-Sticker, die jeder drucken kann", "Bitcoin"],
        yes: "ja", no: "nein", unset: "noch nicht ausgefüllt",
        ex: [
          ["Apfelbäume tragen jedes Jahr viele neue Äpfel.", "Äpfel werden nach ein paar Wochen weich und faulig.", "Du müsstest sie tragen oder mit der Post schicken, und sie sind schwer und bekommen Druckstellen.", "Du kannst einen Apfel schneiden, aber die Stücke werden schnell braun."],
          ["Strände und Wüsten sind voller Sand. Jeder kann mehr davon schaufeln!", "Sand hält Tausende von Jahren.", "Sand ist schwer und rieselt. Du kannst ihn nicht schnell weit weg schicken.", "Sand lässt sich ganz leicht in winzige Körner teilen."],
          ["Das Meer spült immer neue Muscheln an den Strand.", "Muscheln sind hart und halten sehr lange.", "Du müsstest sie tragen oder mit der Post schicken. Das dauert.", "Eine zerbrochene Muschel ist einfach kaputt, kein Kleingeld."],
          ["Gold ist selten und sehr schwer auszugraben.", "Gold rostet nie. Alte Goldmünzen glänzen immer noch!", "Gold ist schwer. Um es weit weg zu bringen, braucht man Lastwagen, Flugzeuge und Wachleute.", "Gold in genaue winzige Stücke zu schneiden, braucht Spezialwerkzeug und eine Waage."],
          ["Jeder mit einem Drucker kann mehr machen.", "Papier reißt, wird nass und verblasst.", "Du müsstest sie mit der Post schicken. Das dauert Tage.", "Ein halber Sticker ist einfach ein kaputter Sticker."],
          ["Es wird nie mehr als 21 Millionen Bitcoin geben. Niemand kann mehr machen.", "Bitcoin verfault und rostet nicht: Er ist auf Tausenden Computern auf der ganzen Welt gespeichert.", "Du kannst Bitcoin in Minuten um die ganze Welt schicken, mit Lightning sogar in Sekunden.", "1 Bitcoin lässt sich in 100.000.000 Sats teilen."]
        ],
        fill: "Füll zuerst alle Kästchen aus: Tippe für JA oder NEIN.",
        wrongN: n => n === 1 ? "1 Kästchen solltest du dir noch mal ansehen. Lies, warum, ändere es und prüfe noch einmal." : `${n} Kästchen solltest du dir noch mal ansehen. Lies, warum, ändere sie und prüfe noch einmal.`,
        tableOk: "Alle Kästchen sind richtig!",
        tableWhy: "Jedes Ding hat seine eigenen Stärken. In diesem Test ist Bitcoin das Einzige mit einem Haken in allen vier Kästchen: schwer zu vermehren, hält sehr lange, schnell weit weg zu schicken und teilbar in 100.000.000 Sats.",
        s2: "2. Nur 21 Millionen",
        story: "Die Klasse von Lightning Lion bekommt goldene Sticker fürs Nettsein. Alle lieben sie, weil sie selten sind. Dann findet Craig, die Schwindler-Ratte, den Sticker-Drucker und druckt 10.000 Stück mehr!",
        stickerQ: "Wenn jeder mehr goldene Sticker drucken könnte, wären sie dann noch etwas Besonderes?",
        stickerOpts: ["Ja, genauso besonders", "Nein, dann wären sie nichts Besonderes mehr"],
        stickerWrong: "Hmm, überleg noch mal! Was passiert, wenn es 10.000 Stück mehr gibt?",
        stickerWhy: "Wenn jeder so viele drucken kann, wie er will, gibt es überall goldene Sticker, und einen zu bekommen, bedeutet nicht mehr viel.",
        fact: "Bitcoin ist anders: Es wird nie mehr als 21 Millionen Bitcoin geben, und niemand kann mehr drucken, nicht einmal Satoshi! Tausende Computer auf der ganzen Welt prüfen die Regeln.",
        qs: {
          total: ["a) 1 Bitcoin = 100.000.000 Sats. Wie viele Sats wird es insgesamt geben? (21.000.000 × 100.000.000)", "Sats", "21.000.000 × 100.000.000 = 2.100.000.000.000.000 Sats, und kein einziger mehr!", "Schreib 21 und dann alle Nullen: 6 Nullen von 21.000.000 und 8 Nullen von 100.000.000. Das sind 14 Nullen."],
          left: ["b) Stell dir vor, bisher wurden 19.500.000 Bitcoin gefunden. Wie viele sind noch zu finden?", "Bitcoin", "21.000.000 − 19.500.000 = 1.500.000 Bitcoin sind noch zu finden.", "Zieh 19.500.000 von 21.000.000 ab."],
          leftSats: ["c) Wie viele Sats stecken in den Bitcoin, die noch zu finden sind?", "Sats", "1.500.000 × 100.000.000 = 150.000.000.000.000 Sats.", "Nimm deine Antwort von b) mal 100.000.000: Das hängt 8 Nullen hinten dran."]
        },
        yourAns: "Deine Antwort", notQuite: "Nicht ganz!", typeFirst: "Schreib zuerst eine Zahl hin.", notNumber: "Hmm, das sieht nicht wie eine Zahl aus. Nimm Ziffern, zum Beispiel 42.",
        progress: (n, m) => `${n} von ${m} Teilen geschafft`,
        done: "Geschafft! Jetzt weißt du, was gutes Geld ausmacht.",
        doneWhy: "Niemand kann mehr Bitcoin drucken: Es wird nie mehr als 21 Millionen geben, und das sind 2.100.000.000.000.000 Sats."
      },
      es: {
        title: "Buen dinero", sub: "¿Qué hace que el dinero sea bueno? ¡Solo 21 millones!",
        side: "Lightning Lion es valiente y curioso. ¡Vamos a comprobar qué cosas son buen dinero y a descubrir por qué nunca habrá más de 21 millones de bitcoins!",
        h: "¿Qué hace que el dinero sea bueno?",
        lead: "La gente ha usado conchas, sal y hasta piedras gigantes como dinero. ¿Qué funciona mejor? ¡Vamos a comprobarlo!",
        s1: "1. El test del dinero", how: "Toca una casilla una vez para SÍ (✓) y otra vez para NO (✗). Cuando estén todas llenas, toca Comprobar.",
        corner: "Test", props: ["Difícil hacer más", "Dura mucho tiempo", "Rápido de enviar lejos", "Se divide en trocitos"],
        things: ["Manzanas", "Arena", "Conchas", "Oro", "Pegatinas de papel que cualquiera puede imprimir", "Bitcoin"],
        yes: "sí", no: "no", unset: "todavía sin marcar",
        ex: [
          ["Los manzanos dan muchas manzanas nuevas cada año.", "Las manzanas se ablandan y se pudren en pocas semanas.", "Tendrías que llevarlas o enviarlas por correo, y pesan y se golpean.", "Puedes cortar una manzana, pero los trozos se ponen marrones enseguida."],
          ["Las playas y los desiertos están llenos de arena. ¡Cualquiera puede coger más!", "La arena dura miles de años.", "La arena pesa y se derrama. No puedes enviarla lejos rápido.", "La arena se divide fácilmente en granitos diminutos."],
          ["El mar no para de traer más conchas a la playa.", "Las conchas son duras y duran muchísimo.", "Tendrías que llevarlas o enviarlas por correo. Es lento.", "Una concha rota solo son trozos rotos, no cambio."],
          ["El oro es raro y muy difícil de sacar de la tierra.", "El oro nunca se oxida. ¡Las monedas de oro antiguas todavía brillan!", "El oro pesa mucho. Para llevarlo lejos hacen falta camiones, aviones y guardias.", "Cortar oro en trocitos exactos necesita herramientas especiales y una balanza."],
          ["Cualquiera con una impresora puede hacer más.", "El papel se rompe, se moja y se destiñe.", "Tendrías que enviarlas por correo. Tarda días.", "Media pegatina es solo una pegatina estropeada."],
          ["Nunca habrá más de 21 millones de bitcoins. Nadie puede hacer más.", "Bitcoin no se pudre ni se oxida: se guarda en miles de computadoras de todo el mundo.", "Puedes enviar bitcoins por todo el mundo en minutos, y con Lightning en segundos.", "1 bitcoin se divide en 100.000.000 sats."]
        ],
        fill: "Primero rellena todas las casillas: toca para SÍ o NO.",
        wrongN: n => n === 1 ? "Hay 1 casilla que revisar. Lee por qué, cámbiala y vuelve a comprobar." : `Hay ${n} casillas que revisar. Lee por qué, cámbialas y vuelve a comprobar.`,
        tableOk: "¡Todas las casillas están bien!",
        tableWhy: "Cada cosa tiene sus puntos fuertes. En este test, bitcoin es el único que marca las cuatro casillas: es difícil hacer más, dura mucho tiempo, es rápido de enviar lejos y se divide en 100.000.000 sats.",
        s2: "2. Solo 21 millones",
        story: "En la clase de Lightning Lion se ganan pegatinas doradas por ser amables. A todos les encantan, porque son difíciles de conseguir. ¡Pero entonces Craig, la rata tramposa, encuentra la impresora de pegatinas e imprime 10.000 más!",
        stickerQ: "Si cualquiera pudiera imprimir más pegatinas doradas, ¿seguirían siendo especiales?",
        stickerOpts: ["Sí, igual de especiales", "No, dejarían de ser especiales"],
        stickerWrong: "Mmm, ¡piénsalo otra vez! ¿Qué pasa cuando hay 10.000 más?",
        stickerWhy: "Cuando cualquiera puede imprimir todas las que quiera, hay pegatinas doradas por todas partes, y conseguir una ya no significa mucho.",
        fact: "Bitcoin es diferente: nunca habrá más de 21 millones de bitcoins, y nadie puede imprimir más, ¡ni siquiera Satoshi! Miles de computadoras de todo el mundo comprueban las reglas.",
        qs: {
          total: ["a) 1 bitcoin = 100.000.000 sats. ¿Cuántos sats habrá en total? (21.000.000 × 100.000.000)", "sats", "21.000.000 × 100.000.000 = 2.100.000.000.000.000 sats, ¡ni uno más!", "Escribe 21 y luego todos los ceros: 6 ceros de 21.000.000 y 8 ceros de 100.000.000. Son 14 ceros."],
          left: ["b) Imagina que ya se han encontrado 19.500.000 bitcoins. ¿Cuántos quedan por encontrar?", "bitcoins", "21.000.000 − 19.500.000 = 1.500.000 bitcoins quedan por encontrar.", "Resta 19.500.000 a 21.000.000."],
          leftSats: ["c) ¿Cuántos sats son los bitcoins que quedan por encontrar?", "sats", "1.500.000 × 100.000.000 = 150.000.000.000.000 sats.", "Multiplica tu respuesta de la b) por 100.000.000: eso añade 8 ceros al final."]
        },
        yourAns: "Tu respuesta", notQuite: "¡Todavía no!", typeFirst: "Primero escribe un número.", notNumber: "Mmm, eso no parece un número. Usa cifras, por ejemplo 42.",
        progress: (n, m) => `${n} de ${m} partes hechas`,
        done: "¡Lo has conseguido! Ya sabes qué hace que el dinero sea bueno.",
        doneWhy: "Nadie puede imprimir más bitcoins: nunca habrá más de 21 millones, y eso son 2.100.000.000.000.000 sats."
      }
    },
    init: () => ({cells: {}, marks: {}, msg: null, sticker: null, stickerTry: null, typed: {}, ok: {}, last: {}, focus: null}),
    render(ctx) {
      const {L, G, s, esc} = ctx, num = ctx.num;
      // ---- 1) the money test table
      let grid = `<div class="sc-corner">${esc(L.corner)}</div>` +
        PROPS.map((p, c) => `<div class="sc-h">${svg(p)}<span>${esc(L.props[c])}</span></div>`).join("");
      THINGS.forEach((t, r) => {
        grid += `<div class="sc-name">${svg(t)}<span>${esc(L.things[r])}</span></div>`;
        PROPS.forEach((_, c) => {
          const k = cellKey(r, c), v = s.cells[k], m = s.marks[k];
          const cls = "sc-cell" + (v === 1 ? " sc-yes" : v === 0 ? " sc-no" : "") + (m === true ? " sc-right" : m === false ? " sc-wrong" : "");
          const label = `${L.things[r]}: ${L.props[c]}: ${v === 1 ? L.yes : v === 0 ? L.no : L.unset}`;
          grid += `<button class="${cls}" data-act="cell" data-r="${r}" data-c="${c}" aria-label="${esc(label)}"${tableDone(s) ? " disabled" : ""}>${v === 1 ? "✓" : v === 0 ? "✗" : ""}</button>`;
        });
      });
      let t1 = `<div class="sc-grid" role="group" aria-label="${esc(L.s1)}">${grid}</div>`;
      if (tableDone(s)) t1 += ctx.fb(true, L.tableOk, L.tableWhy);
      else {
        t1 += `<p class="row"><button class="btn go" data-act="check">${esc(G.check)}</button></p>`;
        if (s.msg === "fill") t1 += ctx.fb(false, L.fill, "");
        const wrong = Object.keys(s.marks).filter(k => s.marks[k] === false);
        if (wrong.length) {
          t1 += ctx.fb(false, L.wrongN(wrong.length), "");
          t1 += `<ul class="sc-why">${wrong.map(k => { const [r, c] = k.split("-").map(Number); return `<li><b>${esc(L.things[r])}, ${esc(L.props[c])}:</b> ${esc(L.ex[r][c])}</li>`; }).join("")}</ul>`;
        }
      }
      // ---- 2) only 21 million
      let st = `<div class="sc-card${s.sticker === STICKER ? " sc-ok" : ""}"><p class="q"><b>${esc(L.stickerQ)}</b></p><div class="opts">` +
        L.stickerOpts.map((o, i) => {
          const cls = s.sticker === STICKER && i === STICKER ? " right" : s.stickerTry === i && i !== STICKER ? " wrong" : "";
          return `<button class="opt${cls}" data-act="sticker" data-v="${i}"${s.sticker === STICKER ? " disabled" : ""}>${esc(o)}</button>`;
        }).join("") + `</div>`;
      if (s.sticker === STICKER) st += ctx.fb(true, G.right, L.stickerWhy);
      else if (s.stickerTry !== null) st += ctx.fb(false, L.stickerWrong, "");
      st += `</div>`;
      const card = q => {
        const [text, unit, why, hint] = L.qs[q.id], ok = !!s.ok[q.id], last = s.last[q.id];
        let h = `<div class="sc-card${ok ? " sc-ok" : ""}"><p class="q"><label for="sc-${q.id}">${esc(text)}</label></p>
          <div class="sc-row"><input class="ans${ok ? " ok" : last === "wrong" ? " no" : ""}" id="sc-${q.id}" data-q="${q.id}" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="${esc(L.yourAns)}" value="${esc(ok ? num(q.a) : s.typed[q.id] || "")}"${ok ? " disabled" : ""}>
          <span class="sc-unit">${esc(unit)}</span>${ok ? "" : `<button class="btn small go" data-act="answer" data-q="${q.id}">${esc(G.check)}</button>`}</div>`;
        if (ok) h += ctx.fb(true, G.right, why);
        else if (last === "wrong") h += ctx.fb(false, L.notQuite, hint);
        else if (last === "empty") h += ctx.fb(false, L.typeFirst, "");
        else if (last === "nan") h += ctx.fb(false, L.notNumber, "");
        return h + `</div>`;
      };
      const parts = [tableDone(s), s.sticker === STICKER, ...QS.map(q => !!s.ok[q.id])];
      let end = `<p class="muted">${esc(L.progress(parts.filter(Boolean).length, parts.length))}</p>`;
      if (allDone(s)) end = ctx.fb(true, L.done, L.doneWhy) + `<p><button class="btn" data-act="again">${esc(G.again)}</button></p>`;
      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>
        <h3 class="sub">${esc(L.s1)}</h3><p class="muted">${esc(L.how)}</p>${t1}
        <div class="sc-sec"><h3 class="sub">${esc(L.s2)}</h3>
        <div class="sc-story">${ctx.hero("craig")}<p>${esc(L.story)}</p></div>${st}
        <div class="tip">${esc(L.fact)}</div>${QS.map(card).join("")}</div>${end}`;
    },
    mount(root, ctx) {
      const f = ctx.s.focus;
      ctx.s.focus = null;
      if (f && root && root.querySelector) { const el = root.querySelector("#sc-" + f); if (el && !el.disabled) el.focus(); }
    },
    answer(id, value, ctx) {
      const s = ctx.s, q = QS.find(x => x.id === id);
      if (!q || s.ok[id]) return;
      const raw = String(value == null ? "" : value).trim(), n = parse(raw);
      if (!raw) s.last[id] = "empty";
      else if (isNaN(n)) s.last[id] = "nan";
      else if (n === q.a) { s.ok[id] = true; s.last[id] = "right"; }
      else s.last[id] = "wrong";
      if (allDone(s)) ctx.award();
    },
    input(el, ctx) {
      if (el.dataset && el.dataset.q) {
        ctx.s.typed[el.dataset.q] = el.value;
        if (el.classList) el.classList.remove("no");
      }
    },
    key(e, ctx) {
      const t = e.target;
      if (e.key === "Enter" && t && t.tagName === "INPUT" && t.dataset && t.dataset.q) {
        e.preventDefault();
        ctx.s.typed[t.dataset.q] = t.value;
        this.answer(t.dataset.q, t.value, ctx);
        const next = QS.find(q => !ctx.s.ok[q.id]);
        ctx.s.focus = ctx.s.ok[t.dataset.q] ? (next ? next.id : null) : t.dataset.q;
        return true;
      }
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset;
      if (act === "cell") {
        if (tableDone(s)) return false;
        const k = cellKey(+d.r, +d.c);
        s.cells[k] = s.cells[k] === 1 ? 0 : 1;   // empty -> yes -> no -> yes ...
        delete s.marks[k];
        s.msg = null;
      } else if (act === "check") {
        const filled = THINGS.every((_, r) => PROPS.every((_, c) => s.cells[cellKey(r, c)] !== undefined));
        if (!filled) { s.msg = "fill"; return; }
        s.msg = null;
        THINGS.forEach((_, r) => PROPS.forEach((_, c) => { s.marks[cellKey(r, c)] = s.cells[cellKey(r, c)] === KEY[r][c]; }));
        if (allDone(s)) ctx.award();
      } else if (act === "sticker") {
        if (s.sticker === STICKER) return false;
        s.stickerTry = +d.v;
        if (+d.v === STICKER) s.sticker = STICKER;
        if (allDone(s)) ctx.award();
      } else if (act === "answer") { this.answer(d.q, s.typed[d.q], ctx); if (!s.ok[d.q]) s.focus = d.q; }
      else if (act === "again") ctx.reset();
      else return false;
    },
    THINGS, PROPS, KEY, QS, STICKER, BTC, SATS, MINED, parse
  });
})();
