/* Bitcoin's Magic Numbers (book page "Bitcoin's Magic Numbers", a Maths page):
   1) the heartbeat: 6 blocks an hour, 144 a day, 2,016 in two weeks
   2) the halving staircase: 50, 25, 12.5, 6.25, 3.125 (built by tapping "Halve")
   3) 100 x 210,000 = 21,000,000
   4) the shrinking treasure: era 2 = 5,250,000, era 3 = 2,625,000 */
(function () {
  // Every question: section, right answer, three choices (the answer plus two likely mistakes).
  const QS = [
    {id: "hour", sec: 1, a: 60 / 10, opts: [6, 10, 60]},
    {id: "day", sec: 1, a: 6 * 24, opts: [144, 24, 240]},
    {id: "fort", sec: 1, a: 6 * 24 * 14, opts: [2016, 1008, 336]},
    {id: "total", sec: 3, a: 100 * 210000, opts: [21000000, 2100000, 210000000]},
    {id: "era2", sec: 4, a: 10500000 / 2, opts: [5250000, 1050000, 2625000]},
    {id: "era3", sec: 4, a: 10500000 / 4, opts: [2625000, 5250000, 1312500]}
  ];
  const STAIR = [50, 25, 12.5, 6.25, 3.125];   // the book's halving staircase, era 1 to era 5
  // Read a typed number: 2016, 2,016, 2.016, 2 016; decimals 12.5 or 12,5. NaN if it is not a number.
  const parse = v => {
    let s = String(v == null ? "" : v).trim();
    // a child may type the unit too: "6 blocks", "144 blokke", "144 Blöcke", "21.000.000 bitcoins, ¡ni uno más!"
    if (/^\d[\d.,\s]*[a-zæøåäöüßñáéíóú][a-zæøåäöüßñáéíóú¡!,.\s]*$/i.test(s)) s = s.replace(/[\s.,]*[a-zæøåäöüßñáéíóú][a-zæøåäöüßñáéíóú¡!,.\s]*$/i, "");
    s = s.replace(/[\s ]/g, "");
    s = s.replace(/[.,!]+$/, "");   // "6." or "144!"
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  };
  const allDone = s => QS.every(q => s.ok[q.id]) && s.halves >= STAIR.length - 1;

  LPQ.register({
    id: "magic", group: "maths", hero: "llama", bolt: true,
    css: `.mg-card{border:3px solid var(--line);border-radius:16px;padding:12px 14px;margin:12px 0;background:var(--panel)}
.mg-card.mg-ok{border-color:var(--good);background:var(--good-bg)}
.mg-card .q{margin:0 0 8px}
.mg-row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}
.mg-row .ans{width:9em;max-width:100%;min-height:48px;font-size:20px}
.mg-unit{font-weight:700}
.mg-card .opts{grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr))}
.mg-card .opt{text-align:center;font-weight:700;font-size:18px}
.mg-sec{border-top:2px dashed var(--line);margin-top:22px;padding-top:6px}
.mg-stair{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;align-items:end;margin:14px 0 4px}
.mg-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-width:0}
.mg-val{font-weight:700;font-size:15px;line-height:1.1;white-space:nowrap}
.mg-bar{width:100%;border:3px solid var(--ink);border-radius:8px 8px 3px 3px;background:var(--gold);transition:height .4s}
.mg-bar.mg-empty{border-style:dashed;border-color:var(--line);background:transparent}
.mg-era{font-size:13px;color:var(--muted);white-space:nowrap}
.mg-total{font-weight:700;font-size:20px;margin:4px 0 10px}`,
    text: {
      en: {
        title: "Magic Numbers", sub: "Bitcoin's clever numbers", side: "Lightning Llama is calm and patient, just like Bitcoin's steady heartbeat. Let's work out its magic numbers together!",
        h: "Bitcoin's Magic Numbers",
        lead: "Bitcoin runs on a few clever numbers that never change. Nobody is in charge of them: not a king, not a bank, not a president. Work them out!",
        howTo: "Type your answer and tap Check. Stuck? Tap \"Show me 3 choices\".",
        s1: "1. Bitcoin's heartbeat", s1Lead: "All over the world, a new block of Bitcoin payments is added about every 10 minutes, day and night.",
        s1Note: "Your answer to c) is special: every two weeks, Bitcoin checks itself and makes its puzzle harder or easier, to keep the heartbeat steady. A thermostat with nobody's hand on the dial!",
        s2: "2. The halving staircase", s2Lead: "Miners who add a block earn new bitcoin. Every 210,000 blocks (about 4 years) that reward is cut in half. Fill in the steps!",
        halveHint: "Era 1 starts with 50 bitcoin for every block. Tap \"Halve it!\" to build the next step.",
        halve: "Halve it!", era: n => `Era ${n}`, stepWhy: (a, b) => `Half of ${a} is ${b}.`,
        stairDone: "Staircase built!", stairWhy: (seq, sum) => `${seq} = ${sum}. That's already very close to 100, and the steps keep getting smaller!`,
        s3: "3. Where does 21 million come from?", s3Lead: "Add up the staircase forever (50 + 25 + 12.5 + ...) and you get closer and closer to 100, but never past it. Each era has 210,000 blocks.",
        s4: "4. The shrinking treasure", s4Lead: "In era 1, miners dug up 10,500,000 bitcoin. Each era digs up half as much as the one before.",
        qs: {
          hour: ["a) How many blocks in one hour?", "blocks", "An hour has 60 minutes, and 60 ÷ 10 = 6. So about 6 blocks every hour.", "An hour has 60 minutes. How many tens fit into 60?"],
          day: ["b) How many blocks in one day? (24 hours)", "blocks", "6 blocks every hour × 24 hours = 144 blocks a day.", "Use your answer to a): 6 blocks every hour, for 24 hours. Try 6 × 24."],
          fort: ["c) How many blocks in two weeks? (14 days)", "blocks", "144 blocks a day × 14 days = 2,016 blocks.", "Use your answer to b): 144 blocks a day, for 14 days. Try 144 × 14."],
          total: ["100 × 210,000 =", "bitcoin, and not one more!", "100 × 210,000 = 21,000,000. That's where the 21 million comes from!", "Multiply 100 by 210,000. Tip: times 100 just adds two zeros on the end."],
          era2: ["a) Era 2:", "bitcoin", "Half of 10,500,000 is 5,250,000.", "Each era digs up half as much. What is half of 10,500,000?"],
          era3: ["b) Era 3:", "bitcoin", "Half of 5,250,000 is 2,625,000.", "Take your answer for era 2 and halve it again."]
        },
        yourAns: "Your answer", choices: "Show me 3 choices", notQuite: "Not quite!", typeFirst: "Type a number first, or tap \"Show me 3 choices\".",
        notNumber: "Hmm, that doesn't look like a number. Use digits, like 42.",
        progress: (n, m) => `${n} of ${m} magic numbers found`,
        allDone: "You found all of Bitcoin's magic numbers!", allWhy: "Nobody is in charge of them: not a king, not a bank, not a president. They work the same for everyone.",
        fact: "Did you know? A well-shuffled pack of cards is almost certainly in an order that has never existed before! Huge random numbers keep Bitcoin keys safe."
      },
      da: {
        title: "Magiske tal", sub: "Bitcoins smarte tal", side: "Lightning Llama er rolig og tålmodig, ligesom Bitcoins faste hjerteslag. Lad os regne de magiske tal ud sammen!",
        h: "Bitcoins magiske tal",
        lead: "Bitcoin kører på nogle få smarte tal, som aldrig ændrer sig. Ingen bestemmer over dem: ikke en konge, ikke en bank, ikke en præsident. Regn dem ud!",
        howTo: "Skriv dit svar, og tryk på Tjek. Går du i stå? Tryk på \"Vis mig 3 svar\".",
        s1: "1. Bitcoins hjerteslag", s1Lead: "Over hele verden kommer der en ny blok Bitcoin-betalinger ca. hvert 10. minut, dag og nat.",
        s1Note: "Dit svar på c) er specielt: hver anden uge tjekker Bitcoin sig selv og gør sin opgave sværere eller lettere, så hjerteslaget holder takten. En termostat, som ingen har hånden på!",
        s2: "2. Halveringstrappen", s2Lead: "Minere, der tilføjer en blok, tjener nye bitcoin. For hver 210.000 blokke (cirka 4 år) bliver belønningen halveret. Udfyld trinene!",
        halveHint: "Æra 1 starter med 50 bitcoin for hver blok. Tryk på \"Halvér!\" for at bygge det næste trin.",
        halve: "Halvér!", era: n => `Æra ${n}`, stepWhy: (a, b) => `Halvdelen af ${a} er ${b}.`,
        stairDone: "Trappen er bygget!", stairWhy: (seq, sum) => `${seq} = ${sum}. Det er allerede meget tæt på 100, og trinene bliver ved med at blive mindre!`,
        s3: "3. Hvor kommer 21 millioner fra?", s3Lead: "Læg trappen sammen for evigt (50 + 25 + 12,5 + ...), og du kommer tættere og tættere på 100, men aldrig forbi. Hver æra har 210.000 blokke.",
        s4: "4. Den skrumpende skat", s4Lead: "I æra 1 gravede minerne 10.500.000 bitcoin frem. Hver æra giver halvt så meget.",
        qs: {
          hour: ["a) Hvor mange blokke på én time?", "blokke", "En time har 60 minutter, og 60 delt med 10 er 6. Altså ca. 6 blokke hver time.", "En time har 60 minutter. Hvor mange tiere er der i 60?"],
          day: ["b) Hvor mange blokke på ét døgn? (24 timer)", "blokke", "6 blokke i timen × 24 timer = 144 blokke på et døgn.", "Brug dit svar fra a): 6 blokke i timen i 24 timer. Prøv 6 × 24."],
          fort: ["c) Hvor mange blokke på to uger? (14 dage)", "blokke", "144 blokke på et døgn × 14 dage = 2.016 blokke.", "Brug dit svar fra b): 144 blokke på et døgn i 14 dage. Prøv 144 × 14."],
          total: ["100 × 210.000 =", "bitcoin, og ikke én mere!", "100 × 210.000 = 21.000.000. Det er derfor, der kun findes 21 millioner!", "Gang 100 med 210.000. Tip: gange 100 sætter bare to nuller bag på."],
          era2: ["a) Æra 2:", "bitcoin", "Halvdelen af 10.500.000 er 5.250.000.", "Hver æra giver halvt så meget. Hvad er halvdelen af 10.500.000?"],
          era3: ["b) Æra 3:", "bitcoin", "Halvdelen af 5.250.000 er 2.625.000.", "Tag dit svar for æra 2, og halvér det igen."]
        },
        yourAns: "Dit svar", choices: "Vis mig 3 svar", notQuite: "Ikke helt!", typeFirst: "Skriv et tal først, eller tryk på \"Vis mig 3 svar\".",
        notNumber: "Hmm, det ligner ikke et tal. Brug cifre, fx 42.",
        progress: (n, m) => `${n} af ${m} magiske tal fundet`,
        allDone: "Du har fundet alle Bitcoins magiske tal!", allWhy: "Ingen bestemmer over dem: ikke en konge, ikke en bank, ikke en præsident. De virker ens for alle.",
        fact: "Vidste du det? Et godt blandet spil kort ligger næsten helt sikkert i en rækkefølge, som aldrig har eksisteret før! Kæmpestore tilfældige tal holder Bitcoin-nøgler sikre."
      },
      de: {
        title: "Zauberzahlen", sub: "Die schlauen Zahlen von Bitcoin", side: "Lightning Llama ist ruhig und geduldig, genau wie der gleichmäßige Herzschlag von Bitcoin. Lass uns die Zauberzahlen zusammen ausrechnen!",
        h: "Die Zauberzahlen von Bitcoin",
        lead: "Bitcoin läuft mit ein paar schlauen Zahlen, die sich nie ändern. Niemand bestimmt über sie: kein König, keine Bank, kein Präsident. Rechne sie aus!",
        howTo: "Schreib deine Antwort hin und tippe auf „Prüfen“. Kommst du nicht weiter? Tippe auf „Zeig mir 3 Antworten“.",
        s1: "1. Der Herzschlag von Bitcoin", s1Lead: "Auf der ganzen Welt kommt etwa alle 10 Minuten ein neuer Block Bitcoin-Zahlungen dazu, Tag und Nacht.",
        s1Note: "Deine Antwort bei c) ist besonders: Alle zwei Wochen macht Bitcoin sein Rätsel schwerer oder leichter, damit der Herzschlag gleich bleibt. Ein Thermostat, an dem niemand dreht!",
        s2: "2. Die Halbierungstreppe", s2Lead: "Miner, die einen Block anhängen, verdienen neue Bitcoin. Alle 210.000 Blöcke (etwa 4 Jahre) wird die Belohnung halbiert. Füll die Stufen aus!",
        halveHint: "Ära 1 beginnt mit 50 Bitcoin für jeden Block. Tippe auf „Halbieren!“, um die nächste Stufe zu bauen.",
        halve: "Halbieren!", era: n => `Ära ${n}`, stepWhy: (a, b) => `Die Hälfte von ${a} ist ${b}.`,
        stairDone: "Die Treppe ist fertig!", stairWhy: (seq, sum) => `${seq} = ${sum}. Das ist schon ganz nah an 100, und die Stufen werden immer kleiner!`,
        s3: "3. Woher kommen die 21 Millionen?", s3Lead: "Zählst du die Treppe endlos zusammen (50 + 25 + 12,5 + ...), kommst du immer näher an 100, aber nie darüber. Jede Ära hat 210.000 Blöcke.",
        s4: "4. Der schrumpfende Schatz", s4Lead: "In Ära 1 schürften die Miner 10.500.000 Bitcoin. Jede Ära bringt halb so viel wie die davor.",
        qs: {
          hour: ["a) Wie viele Blöcke in einer Stunde?", "Blöcke", "Eine Stunde hat 60 Minuten, und 60 geteilt durch 10 ist 6. Also etwa 6 Blöcke pro Stunde.", "Eine Stunde hat 60 Minuten. Wie oft passt die 10 in die 60?"],
          day: ["b) Wie viele Blöcke an einem Tag? (24 Stunden)", "Blöcke", "6 Blöcke pro Stunde × 24 Stunden = 144 Blöcke am Tag.", "Nimm deine Antwort von a): 6 Blöcke pro Stunde, 24 Stunden lang. Rechne 6 × 24."],
          fort: ["c) Wie viele Blöcke in zwei Wochen? (14 Tage)", "Blöcke", "144 Blöcke am Tag × 14 Tage = 2.016 Blöcke.", "Nimm deine Antwort von b): 144 Blöcke am Tag, 14 Tage lang. Rechne 144 × 14."],
          total: ["100 × 210.000 =", "Bitcoin, kein einziger mehr!", "100 × 210.000 = 21.000.000. Daher kommen die 21 Millionen!", "Rechne 100 mal 210.000. Tipp: Mal 100 hängt einfach zwei Nullen hinten dran."],
          era2: ["a) Ära 2:", "Bitcoin", "Die Hälfte von 10.500.000 ist 5.250.000.", "Jede Ära bringt halb so viel. Was ist die Hälfte von 10.500.000?"],
          era3: ["b) Ära 3:", "Bitcoin", "Die Hälfte von 5.250.000 ist 2.625.000.", "Nimm deine Antwort für Ära 2 und halbier sie noch einmal."]
        },
        yourAns: "Deine Antwort", choices: "Zeig mir 3 Antworten", notQuite: "Nicht ganz!", typeFirst: "Schreib zuerst eine Zahl hin oder tippe auf „Zeig mir 3 Antworten“.",
        notNumber: "Hmm, das sieht nicht wie eine Zahl aus. Nimm Ziffern, zum Beispiel 42.",
        progress: (n, m) => `${n} von ${m} Zauberzahlen gefunden`,
        allDone: "Du hast alle Zauberzahlen von Bitcoin gefunden!", allWhy: "Niemand bestimmt über sie: kein König, keine Bank, kein Präsident. Sie gelten für alle gleich.",
        fact: "Schon gewusst? Ein gut gemischtes Kartenspiel liegt fast sicher in einer Reihenfolge, die es noch nie gab! Riesige Zufallszahlen schützen Bitcoin-Schlüssel."
      },
      es: {
        title: "Números mágicos", sub: "Los números listos de Bitcoin", side: "Lightning Llama es tranquila y paciente, igual que el latido constante de Bitcoin. ¡Vamos a calcular juntos sus números mágicos!",
        h: "Los números mágicos de Bitcoin",
        lead: "Bitcoin funciona con unos números muy listos que nunca cambian. Nadie los controla: ni un rey, ni un banco, ni un presidente. ¡Calcúlalos!",
        howTo: "Escribe tu respuesta y toca Comprobar. ¿Necesitas ayuda? Toca «Muéstrame 3 respuestas».",
        s1: "1. El latido de Bitcoin", s1Lead: "En todo el mundo se añade un nuevo bloque de pagos de Bitcoin cada 10 minutos más o menos, de día y de noche.",
        s1Note: "Tu respuesta a la c) es especial: cada dos semanas, Bitcoin se revisa y hace su acertijo más difícil o más fácil para que el latido siga a buen ritmo. ¡Un termostato que nadie toca!",
        s2: "2. La escalera del halving", s2Lead: "Los mineros que añaden un bloque ganan bitcoins nuevos. Cada 210.000 bloques (unos 4 años), ese premio se reduce a la mitad. ¡Completa los escalones!",
        halveHint: "La era 1 empieza con 50 bitcoins por cada bloque. Toca «¡Pártelo a la mitad!» para construir el siguiente escalón.",
        halve: "¡Pártelo a la mitad!", era: n => `Era ${n}`, stepWhy: (a, b) => `La mitad de ${a} es ${b}.`,
        stairDone: "¡Escalera terminada!", stairWhy: (seq, sum) => `${seq} = ${sum}. Eso ya está muy cerca de 100, ¡y los escalones son cada vez más pequeños!`,
        s3: "3. ¿De dónde salen los 21 millones?", s3Lead: "Suma la escalera para siempre (50 + 25 + 12,5 + ...) y te acercas cada vez más a 100, pero nunca lo pasas. Cada era tiene 210.000 bloques.",
        s4: "4. El tesoro menguante", s4Lead: "En la era 1, los mineros sacaron 10.500.000 bitcoins. Cada era saca la mitad que la anterior.",
        qs: {
          hour: ["a) ¿Cuántos bloques en una hora?", "bloques", "Una hora tiene 60 minutos, y 60 entre 10 es 6. Así que unos 6 bloques cada hora.", "Una hora tiene 60 minutos. ¿Cuántas veces cabe el 10 en el 60?"],
          day: ["b) ¿Cuántos bloques en un día? (24 horas)", "bloques", "6 bloques cada hora × 24 horas = 144 bloques al día.", "Usa tu respuesta de la a): 6 bloques cada hora, durante 24 horas. Prueba con 6 × 24."],
          fort: ["c) ¿Cuántos bloques en dos semanas? (14 días)", "bloques", "144 bloques al día × 14 días = 2.016 bloques.", "Usa tu respuesta de la b): 144 bloques al día, durante 14 días. Prueba con 144 × 14."],
          total: ["100 × 210.000 =", "bitcoins, ¡ni uno más!", "100 × 210.000 = 21.000.000. ¡De ahí salen los 21 millones!", "Multiplica 100 por 210.000. Truco: multiplicar por 100 solo añade dos ceros al final."],
          era2: ["a) Era 2:", "bitcoins", "La mitad de 10.500.000 es 5.250.000.", "Cada era saca la mitad que la anterior. ¿Cuánto es la mitad de 10.500.000?"],
          era3: ["b) Era 3:", "bitcoins", "La mitad de 5.250.000 es 2.625.000.", "Toma tu respuesta de la era 2 y pártela otra vez a la mitad."]
        },
        yourAns: "Tu respuesta", choices: "Muéstrame 3 respuestas", notQuite: "¡Todavía no!", typeFirst: "Primero escribe un número o toca «Muéstrame 3 respuestas».",
        notNumber: "Mmm, eso no parece un número. Usa cifras, por ejemplo 42.",
        progress: (n, m) => `${n} de ${m} números mágicos encontrados`,
        allDone: "¡Has encontrado todos los números mágicos de Bitcoin!", allWhy: "Nadie los controla: ni un rey, ni un banco, ni un presidente. Funcionan igual para todos.",
        fact: "¿Sabías que una baraja bien mezclada casi seguro está en un orden que nunca ha existido? ¡Los números aleatorios enormes protegen las claves de Bitcoin!"
      }
    },
    init: () => ({typed: {}, ok: {}, last: {}, show: {}, halves: 0, focus: null}),
    render(ctx) {
      const {L, G, s, esc} = ctx, num = ctx.num;
      const card = q => {
        const [text, unit, why, hint] = L.qs[q.id], ok = !!s.ok[q.id], last = s.last[q.id];
        const opts = ctx.shuffle(q.opts, ctx.rng(q.a));
        let h = `<div class="mg-card${ok ? " mg-ok" : ""}"><p class="q"><label for="mg-${q.id}">${esc(text)}</label></p>
          <div class="mg-row"><input class="ans${ok ? " ok" : last === "wrong" ? " no" : ""}" id="mg-${q.id}" data-q="${q.id}" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="${esc(L.yourAns)}" value="${esc(ok ? num(q.a) : s.typed[q.id] || "")}"${ok ? " disabled" : ""}>
          <span class="mg-unit">${esc(unit)}</span>${ok ? "" : `<button class="btn small go" data-act="check" data-q="${q.id}">${esc(G.check)}</button>`}</div>`;
        if (!ok) h += s.show[q.id] ? `<div class="opts">${opts.map(v => `<button class="opt" data-act="pick" data-q="${q.id}" data-v="${v}">${esc(num(v))}</button>`).join("")}</div>`
          : `<p><button class="btn small" data-act="show" data-q="${q.id}">${esc(L.choices)}</button></p>`;
        if (ok) h += ctx.fb(true, G.right, why);
        else if (last === "wrong") h += ctx.fb(false, L.notQuite, hint);
        else if (last === "empty") h += ctx.fb(false, L.typeFirst, "");
        else if (last === "nan") h += ctx.fb(false, L.notNumber, "");
        return h + `</div>`;
      };
      const cards = sec => QS.filter(q => q.sec === sec).map(card).join("");
      // the staircase: one bar per era, height proportional to the reward
      const k = s.halves, cols = STAIR.map((v, i) => {
        const built = i <= k, hgt = Math.max(8, Math.round(v / STAIR[0] * 150));
        return `<div class="mg-col"><span class="mg-val">${built ? esc(num(v)) : "?"}</span><div class="mg-bar${built ? "" : " mg-empty"}" style="height:${hgt}px"></div><span class="mg-era">${esc(L.era(i + 1))}</span></div>`;
      }).join("");
      const stairOk = k >= STAIR.length - 1;
      let stair = `<div class="mg-stair" role="img" aria-label="${esc(STAIR.slice(0, k + 1).map(v => num(v)).join(", "))}">${cols}</div>`;
      if (stairOk) {
        const sum = STAIR.reduce((a, b) => a + b, 0);
        stair += ctx.fb(true, L.stairDone, L.stairWhy(STAIR.map(v => num(v)).join(" + "), num(sum)));
      } else {
        stair += `<p class="row"><button class="btn go" data-act="halve">${esc(L.halve)}</button></p>`;
        stair += k === 0 ? `<p class="muted">${esc(L.halveHint)}</p>` : `<p class="mg-total">${esc(L.stepWhy(num(STAIR[k - 1]), num(STAIR[k])))}</p>`;
      }
      const found = QS.filter(q => s.ok[q.id]).length + (stairOk ? 1 : 0), total = QS.length + 1;
      let end = `<p class="muted">${esc(L.progress(found, total))}</p>`;
      if (allDone(s)) end = ctx.fb(true, L.allDone, L.allWhy) + `<p><button class="btn" data-act="again">${esc(G.again)}</button></p>`;
      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p><p class="muted">${esc(L.howTo)}</p>
        <h3 class="sub">${esc(L.s1)}</h3><p>${esc(L.s1Lead)}</p>${cards(1)}${s.ok.fort ? `<div class="tip">${esc(L.s1Note)}</div>` : ""}
        <div class="mg-sec"><h3 class="sub">${esc(L.s2)}</h3><p>${esc(L.s2Lead)}</p>${stair}</div>
        <div class="mg-sec"><h3 class="sub">${esc(L.s3)}</h3><p>${esc(L.s3Lead)}</p>${cards(3)}</div>
        <div class="mg-sec"><h3 class="sub">${esc(L.s4)}</h3><p>${esc(L.s4Lead)}</p>${cards(4)}</div>
        ${end}<div class="tip">${esc(L.fact)}</div>`;
    },
    mount(root, ctx) {
      const f = ctx.s.focus;
      ctx.s.focus = null;
      if (f && root && root.querySelector) { const el = root.querySelector("#mg-" + f); if (el && !el.disabled) el.focus(); }
    },
    answer(id, value, ctx) {     // mark an answer (typed text or a picked number) and give the bolt when everything is done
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
      // only the answer boxes: Enter on a focused Check/choice button must stay a normal button press
      if (e.key === "Enter" && t && t.tagName === "INPUT" && t.dataset && t.dataset.q) {
        e.preventDefault();
        ctx.s.typed[t.dataset.q] = t.value;
        this.answer(t.dataset.q, t.value, ctx);
        const next = QS.find(q => !ctx.s.ok[q.id]);
        ctx.s.focus = ctx.s.ok[t.dataset.q] ? (next && next.sec === QS.find(q => q.id === t.dataset.q).sec ? next.id : null) : t.dataset.q;
        return true;
      }
    },
    click(act, el, ctx) {
      const s = ctx.s, id = el.dataset.q;
      if (act === "check") { this.answer(id, s.typed[id], ctx); if (!s.ok[id]) s.focus = id; }
      else if (act === "pick") this.answer(id, el.dataset.v, ctx);
      else if (act === "show") s.show[id] = true;
      else if (act === "halve") { if (s.halves < STAIR.length - 1) s.halves++; if (allDone(s)) ctx.award(); }
      else if (act === "again") ctx.reset();
      else return false;
    },
    QS, STAIR, parse
  });
})();
