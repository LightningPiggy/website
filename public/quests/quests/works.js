/* How a Lightning Piggy Works (book workshop page "How a Lightning Piggy Works"):
   1) match each part to its job (tap a part, then a job), 2) put the "follow the sats" steps in order. */
(function () {
  // book.py: the job printed in row j (letter "ABCDEFG"[j]) is PARTS[PARTS_SHOWN[j]]
  const PARTS_SHOWN = [3, 5, 0, 6, 1, 4, 2];
  // book.py: box j (left to right) shows FLOW[FLOW_SHOWN[j]]
  const FLOW_SHOWN = [2, 0, 3, 1];
  const LETTERS = "ABCDEFG";
  const letterOf = i => LETTERS[PARTS_SHOWN.indexOf(i)];
  // book.py answers_text()["works"], part 1: [part name, letter] in PARTS order
  const bookAnswer1 = L => L.parts.map((p, i) => [p[0], letterOf(i)]);
  // part 2: the numbers written in the boxes, left to right
  const bookAnswer2 = () => FLOW_SHOWN.map(k => k + 1);

  const BOLT = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M23 2 8 23h10l-4 15 18-23H21z" fill="#ffc83d" stroke="#1e1630" stroke-width="2" stroke-linejoin="round"/></svg>`;

  LPQ.register({
    id: "works", group: "bitcoin", hero: "piggy", bolt: true,
    css: `.wk-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
@media(min-width:640px){.wk-grid{grid-template-columns:minmax(0,2fr) minmax(0,3fr)}}
.wk-col{display:flex;flex-direction:column;gap:8px;min-width:0}
.wk-lab{font-weight:700;margin:0 0 2px;color:var(--muted);font-size:15px}
.wk-b{display:flex;align-items:center;gap:10px;width:100%;max-width:100%;min-height:48px;padding:8px 12px;border:3px solid var(--line);
  border-radius:14px;color:var(--ink);font:inherit;font-size:16px;line-height:1.3;text-align:left;cursor:pointer;touch-action:manipulation;overflow-wrap:anywhere}
.wk-b:focus-visible{outline:3px solid var(--purple);outline-offset:2px}
.wk-part{background:var(--gold-soft);font-weight:700}
.wk-job{background:var(--soft)}
.wk-b.sel{border-color:var(--pink);box-shadow:0 0 0 3px var(--pink-soft)}
.wk-b.ok{border-color:var(--good);background:var(--good-bg);cursor:default}
.wk-b.no{border-color:var(--bad);background:var(--bad-bg)}
.wk-let{flex:none;display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:var(--purple);color:#fff;font-weight:700}
.wk-tag{margin-left:auto;flex:none;font-weight:700;color:var(--good)}
.wk-txt{min-width:0}
.wk-flow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}
@media(min-width:640px){.wk-flow{grid-template-columns:repeat(4,minmax(0,1fr))}}
.wk-step{position:relative;flex-direction:column;align-items:flex-start;min-height:110px;padding:42px 10px 10px;background:var(--panel)}
.wk-num{position:absolute;top:6px;right:6px;width:32px;height:32px;border-radius:50%;border:2px solid var(--ink);background:var(--panel);
  display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px}
.wk-step.on .wk-num{background:var(--gold);color:#1e1630;border-color:#1e1630}
.wk-sec{border-top:2px dashed var(--line);margin-top:22px;padding-top:6px}
.wk-done{display:flex;align-items:center;gap:10px}
.wk-done svg{width:44px;height:44px;flex:none}
.wk-ans{font-size:15px}`,
    text: {
      en: {
        title: "How a Lightning Piggy Works", sub: "Match the parts and follow the sats",
        side: "I'm a tiny computer that watches a wallet. Let's see what's inside me!",
        lead: "A Lightning Piggy is a tiny computer that watches a wallet and shows the sats inside. At a Group Build Workshop, builders put one together in about an hour!",
        h1: "1. Match each part to its job", lead1: "Tap a part, then tap the job it does.",
        partsLab: "Parts", jobsLab: "Jobs",
        pickPart: "First tap a part.", pickJob: p => `Now tap the job for "${p}".`,
        wrong: (p, j) => `"${j}" isn't the job of "${p}". Try another job!`,
        matchedAll: "You matched every part!",
        h2: "2. Follow the sats!", lead2: "Tap the boxes in order, from 1 to 4, to show how sats travel to your piggy. Tap a numbered box to take its number back.",
        need: n => `Number ${n} more ${n === 1 ? "box" : "boxes"} first.`,
        flowWrong: n => n === 1 ? "1 box has the wrong number. Tap it to take its number back, then try again." : `${n} boxes have the wrong number. Tap them to take their numbers back, then try again.`,
        flowWhy: "First a friend scans the QR code, then the sats zoom across the Lightning Network, land in your wallet, and last of all your piggy shows the new total.",
        flowRight: "That's how sats travel to your piggy!",
        win: "You know how a Lightning Piggy works!",
        winWhy: "The piggy never holds your sats. They live in your wallet, and the piggy just watches it and shows you the total.",
        book1: "In the book, part 1:", book2: a => `In the book, part 2, write ${a} in the boxes from left to right.`,
        tip: "Lightning Piggy is open source: anyone can read its code, build one and help make it better. Ask a grown-up if there is a build workshop or maker space near you!",
        parts: [
          ["ESP32 board", "The tiny computer: the piggy's brain", "The ESP32 is a little computer chip. It runs the piggy's code."],
          ["Screen", "Shows how many sats you have saved", "The screen is where you see your savings grow."],
          ["USB-C cable", "Gives the piggy power", "Like a phone charger, the cable brings the electricity."],
          ["WiFi", "Connects the piggy to the internet", "WiFi lets the piggy check your wallet over the internet."],
          ["Wallet", "Where the sats really live (the piggy only watches it)", "Your sats are safe in the wallet, not inside the piggy."],
          ["Case", "Keeps the parts safe, and makes it look like a pig!", "The case is the piggy's body. You can even design your own!"],
          ["Lightning Address or QR code", "Lets family and friends send you sats", "Scan the QR code or use the address to send sats to the piggy's wallet."]],
        flow: ["A friend scans your piggy's QR code", "Sats zoom across the Lightning Network",
          "The sats land in your wallet", "Your piggy's screen shows the new total"]
      },
      da: {
        title: "Sådan virker en Lightning Piggy", sub: "Find delene, og følg dine sats",
        side: "Jeg er en lille computer, der holder øje med en tegnebog. Kom og se, hvad der er inden i mig!",
        lead: "En Lightning Piggy er en lille computer, der holder øje med en tegnebog og viser de sats, der er i den. På en byggeworkshop samler deltagerne en på cirka en time!",
        h1: "1. Find hver dels opgave", lead1: "Tryk på en del, og tryk så på den opgave, den har.",
        partsLab: "Dele", jobsLab: "Opgaver",
        pickPart: "Tryk først på en del.", pickJob: p => `Tryk nu på opgaven for "${p}".`,
        wrong: (p, j) => `"${j}" er ikke opgaven for "${p}". Prøv en anden opgave!`,
        matchedAll: "Du fandt opgaven for alle delene!",
        h2: "2. Følg dine sats!", lead2: "Tryk på felterne i rækkefølge, fra 1 til 4, så de viser, hvordan sats rejser hen til din gris. Tryk på et felt med et tal for at tage tallet tilbage.",
        need: n => `Giv ${n} ${n === 1 ? "felt" : "felter"} mere et tal først.`,
        flowWrong: n => n === 1 ? "1 felt har det forkerte tal. Tryk på det for at tage tallet tilbage, og prøv så igen." : `${n} felter har det forkerte tal. Tryk på dem for at tage tallene tilbage, og prøv så igen.`,
        flowWhy: "Først scanner en ven QR-koden, så suser dine sats hen over Lightning-netværket og lander i din tegnebog, og til sidst viser din gris det nye beløb.",
        flowRight: "Sådan rejser sats hen til din gris!",
        win: "Du ved, hvordan en Lightning Piggy virker!",
        winWhy: "Grisen har aldrig selv dine sats. De bor i din tegnebog, og grisen kigger bare på den og viser dig beløbet.",
        book1: "I bogen, opgave 1:", book2: a => `I bogen, opgave 2, skriver du ${a} i felterne fra venstre mod højre.`,
        tip: "Lightning Piggy er open source: alle kan læse koden, bygge en og hjælpe med at gøre den bedre. Spørg en voksen, om der er en byggeworkshop eller et makerspace i nærheden!",
        parts: [
          ["ESP32-board", "Den lille computer: grisens hjerne", "ESP32 er en lille computerchip. Den kører grisens kode."],
          ["Skærm", "Viser, hvor mange sats du har sparet", "På skærmen kan du se din opsparing vokse."],
          ["USB-C-kabel", "Giver grisen strøm", "Ligesom en telefonoplader giver kablet strøm."],
          ["WiFi", "Forbinder grisen til internettet", "Med WiFi kan grisen tjekke din tegnebog over internettet."],
          ["Tegnebog", "Hvor dine sats i virkeligheden bor (grisen kigger bare på den)", "Dine sats er i sikkerhed i tegnebogen, ikke inde i grisen."],
          ["Kabinet", "Beskytter delene og får den til at ligne en gris!", "Kabinettet er grisens krop. Du kan endda designe dit eget!"],
          ["Lightning-adresse eller QR-kode", "Lader familie og venner sende dig sats", "Scan QR-koden, eller brug adressen, for at sende sats til grisens tegnebog."]],
        flow: ["En ven scanner din gris' QR-kode", "Sats suser hen over Lightning-netværket",
          "Dine sats lander i din tegnebog", "Din gris' skærm viser det nye beløb"]
      },
      de: {
        title: "So funktioniert ein Lightning Piggy", sub: "Ordne die Teile zu und folge den Sats",
        side: "Ich bin ein winziger Computer, der eine Wallet beobachtet. Schau mal, was in mir steckt!",
        lead: "Ein Lightning Piggy ist ein winziger Computer, der eine Wallet beobachtet und die Sats darin anzeigt. In einem Bau-Workshop baut man eins in etwa einer Stunde zusammen!",
        h1: "1. Welches Teil macht was?", lead1: "Tippe auf ein Teil und dann auf die Aufgabe, die es hat.",
        partsLab: "Teile", jobsLab: "Aufgaben",
        pickPart: "Tippe zuerst auf ein Teil.", pickJob: p => `Tippe jetzt auf die Aufgabe von „${p}“.`,
        wrong: (p, j) => `„${j}“ ist nicht die Aufgabe von „${p}“. Probier eine andere Aufgabe!`,
        matchedAll: "Du hast für jedes Teil die richtige Aufgabe gefunden!",
        h2: "2. Folge den Sats!", lead2: "Tippe die Kästchen der Reihe nach an, von 1 bis 4, und zeig so, wie die Sats zu deinem Piggy reisen. Tippe auf ein Kästchen mit einer Zahl, um die Zahl zurückzunehmen.",
        need: n => `Gib zuerst noch ${n === 1 ? "einem Kästchen" : `${n} Kästchen`} eine Zahl.`,
        flowWrong: n => n === 1 ? "1 Kästchen hat die falsche Zahl. Tippe darauf, um die Zahl zurückzunehmen, und versuch es dann noch mal." : `${n} Kästchen haben die falsche Zahl. Tippe darauf, um die Zahlen zurückzunehmen, und versuch es dann noch mal.`,
        flowWhy: "Zuerst scannt ein Freund den QR-Code, dann sausen die Sats durchs Lightning-Netzwerk und landen in deiner Wallet, und zum Schluss zeigt dein Piggy den neuen Stand.",
        flowRight: "So reisen die Sats zu deinem Piggy!",
        win: "Du weißt jetzt, wie ein Lightning Piggy funktioniert!",
        winWhy: "Deine Sats sind nie im Piggy selbst. Sie wohnen in deiner Wallet. Das Piggy schaut nur zu und zeigt dir, wie viele es sind.",
        book1: "Im Buch, Teil 1:", book2: a => `Im Buch, Teil 2, schreibst du ${a} von links nach rechts in die Kästchen.`,
        tip: "Lightning Piggy ist Open Source: Alle können den Code lesen, eins bauen und helfen, es besser zu machen. Frag einen Erwachsenen, ob es einen Bau-Workshop oder Makerspace in deiner Nähe gibt!",
        parts: [
          ["ESP32-Platine", "Der winzige Computer: Piggys Gehirn", "Der ESP32 ist ein kleiner Computerchip. Auf ihm läuft Piggys Programm."],
          ["Bildschirm", "Zeigt, wie viele Sats du gespart hast", "Auf dem Bildschirm siehst du, wie deine Ersparnisse wachsen."],
          ["USB-C-Kabel", "Gibt dem Schweinchen Strom", "Wie ein Handy-Ladegerät bringt das Kabel den Strom."],
          ["WLAN", "Verbindet es mit dem Internet", "Über das WLAN kann Piggy im Internet nach deiner Wallet schauen."],
          ["Wallet", "Hier wohnen die Sats (Piggy schaut nur zu)", "Deine Sats sind sicher in der Wallet, nicht im Piggy."],
          ["Gehäuse", "Schützt alles und sieht aus wie ein Schwein!", "Das Gehäuse ist Piggys Körper. Du kannst sogar dein eigenes entwerfen!"],
          ["Lightning-Adresse oder QR-Code", "Familie und Freunde können dir Sats senden", "Scanne den QR-Code oder nimm die Adresse, um Sats an Piggys Wallet zu senden."]],
        flow: ["Ein Freund scannt den QR-Code", "Sats sausen durchs Lightning-Netzwerk",
          "Die Sats landen in deiner Wallet", "Dein Piggy zeigt den neuen Stand"]
      },
      es: {
        title: "Cómo funciona un Lightning Piggy", sub: "Une las piezas y sigue a los sats",
        side: "Soy una computadora diminuta que vigila un monedero. ¡Ven a ver qué tengo dentro!",
        lead: "Un Lightning Piggy es una computadora diminuta que vigila un monedero y muestra los sats que hay dentro. ¡En un taller de montaje en grupo se arma uno en más o menos una hora!",
        h1: "1. Une cada pieza con su función", lead1: "Toca una pieza y luego toca lo que hace.",
        partsLab: "Piezas", jobsLab: "Funciones",
        pickPart: "Primero toca una pieza.", pickJob: p => `Ahora toca la función de «${p}».`,
        wrong: (p, j) => `«${j}» no es la función de «${p}». ¡Prueba con otra!`,
        matchedAll: "¡Uniste cada pieza con su función!",
        h2: "2. ¡Sigue a los sats!", lead2: "Toca las casillas en orden, del 1 al 4, para mostrar cómo viajan los sats hasta tu cerdito. Toca una casilla con número para quitarle el número.",
        need: n => `Primero ponle número a ${n === 1 ? "1 casilla más" : `${n} casillas más`}.`,
        flowWrong: n => n === 1 ? "1 casilla tiene el número equivocado. Tócala para quitarle el número y vuelve a intentarlo." : `${n} casillas tienen el número equivocado. Tócalas para quitarles el número y vuelve a intentarlo.`,
        flowWhy: "Primero un amigo escanea el código QR, luego los sats vuelan por la red Lightning y llegan a tu monedero, y al final tu cerdito muestra el nuevo total.",
        flowRight: "¡Así viajan los sats hasta tu cerdito!",
        win: "¡Ya sabes cómo funciona un Lightning Piggy!",
        winWhy: "El cerdito nunca guarda tus sats. Viven en tu monedero, y el cerdito solo lo mira y te muestra el total.",
        book1: "En el libro, parte 1:", book2: a => `En el libro, parte 2, escribe ${a} en las casillas de izquierda a derecha.`,
        tip: "Lightning Piggy es de código abierto: cualquiera puede leer su código, construir uno y ayudar a mejorarlo. ¡Pregunta a un adulto si hay un taller o un espacio maker cerca de ti!",
        parts: [
          ["Placa ESP32", "La computadora: el cerebro del cerdito", "El ESP32 es un pequeño chip de computadora. Es el que hace funcionar el programa del cerdito."],
          ["Pantalla", "Muestra cuántos sats has ahorrado", "En la pantalla ves cómo crecen tus ahorros."],
          ["Cable USB-C", "Le da energía al cerdito", "Como el cargador de un teléfono, el cable trae la electricidad."],
          ["WiFi", "Conecta el cerdito a internet", "Con el WiFi, el cerdito puede mirar tu monedero por internet."],
          ["Monedero", "Donde viven los sats (el cerdito solo mira)", "Tus sats están seguros en el monedero, no dentro del cerdito."],
          ["Carcasa", "¡Protege las piezas y parece un cerdito!", "La carcasa es el cuerpo del cerdito. ¡Hasta puedes diseñar la tuya!"],
          ["Dirección Lightning o QR", "Permite que familia y amigos te envíen sats", "Escanea el código QR o usa la dirección para enviar sats al monedero del cerdito."]],
        flow: ["Un amigo escanea el código QR de tu cerdito", "Los sats vuelan por la red Lightning",
          "Los sats llegan a tu monedero", "La pantalla de tu cerdito muestra el nuevo total"]
      }
    },
    // matched[i]: part i (book PARTS order) is matched; sel: {k: "p"|"j", i}; miss: last wrong pair [part, row]
    // nums[k]: the number (1-4) the child gave the box with FLOW step k, 0 = none yet.
    // A tap gives the lowest free number; taking one back never changes the other boxes' numbers.
    init: () => ({matched: [false, false, false, false, false, false, false], sel: null, miss: null, last: null,
      nums: [0, 0, 0, 0], bad: [], checked: false, flowOk: false, needMsg: false}),
    render(ctx) {
      const {L, G, s, esc} = ctx;
      const all1 = s.matched.every(Boolean);
      // --- part 1
      const selP = s.sel && s.sel.k === "p" ? s.sel.i : -1, selJ = s.sel && s.sel.k === "j" ? s.sel.i : -1;
      const parts = L.parts.map((p, i) => {
        const ok = s.matched[i], no = s.miss && s.miss[0] === i;
        return `<button class="wk-b wk-part${ok ? " ok" : ""}${selP === i ? " sel" : ""}${no ? " no" : ""}" data-act="part" data-i="${i}"${ok ? " aria-disabled=\"true\"" : ""} aria-pressed="${selP === i}">
          <span class="wk-txt">${esc(p[0])}</span>${ok ? `<span class="wk-tag">${letterOf(i)}</span>` : ""}</button>`;
      }).join("");
      const jobs = PARTS_SHOWN.map((pi, j) => {
        const ok = s.matched[pi], no = s.miss && s.miss[1] === j;
        return `<button class="wk-b wk-job${ok ? " ok" : ""}${selJ === j ? " sel" : ""}${no ? " no" : ""}" data-act="job" data-j="${j}"${ok ? " aria-disabled=\"true\"" : ""} aria-pressed="${selJ === j}">
          <span class="wk-let">${LETTERS[j]}</span><span class="wk-txt">${esc(L.parts[pi][1])}</span></button>`;
      }).join("");
      let fb1 = "";
      if (s.miss) fb1 = ctx.fb(false, G.tryAgain, L.wrong(L.parts[s.miss[0]][0], L.parts[PARTS_SHOWN[s.miss[1]]][1]));
      else if (s.last != null) fb1 = ctx.fb(true, `${G.right} ${L.parts[s.last][0]} = ${letterOf(s.last)}`, L.parts[s.last][2]);
      if (all1) fb1 += ctx.fb(true, L.matchedAll, "");
      const hint1 = all1 ? "" : `<p class="muted" role="status">${esc(selP >= 0 ? L.pickJob(L.parts[selP][0]) : L.pickPart)}</p>`;
      // --- part 2
      const nums = s.nums.filter(Boolean).length;
      const steps = FLOW_SHOWN.map(k => {
        const n = s.nums[k], placed = n > 0;
        // bad: boxes found wrong at the last check that the child has not changed yet (they stay red)
        const cls = s.checked && placed ? (n === k + 1 ? " ok" : " no") : s.bad.includes(k) ? " no" : "";
        return `<button class="wk-b wk-step${placed ? " on" : ""}${cls}" data-act="step" data-k="${k}"${s.flowOk ? " aria-disabled=\"true\"" : ""}>
          <span class="wk-num">${placed ? n : ""}</span><span class="wk-txt">${esc(L.flow[k])}</span></button>`;
      }).join("");
      let fb2 = "";
      if (s.flowOk) fb2 = ctx.fb(true, L.flowRight, L.flowWhy);
      else if (s.checked) fb2 = ctx.fb(false, G.tryAgain, L.flowWrong(s.nums.filter((n, k) => n !== k + 1).length));
      const checkBtn = s.flowOk ? "" : `<div class="row"><button class="btn go" data-act="check">${esc(G.check)}</button>${nums ? `<button class="btn" data-act="clear">${esc(G.reset)}</button>` : ""}</div>${s.needMsg ? `<p class="muted" role="status">${esc(L.need(4 - nums))}</p>` : ""}`;
      // --- finished
      let win = "";
      if (all1 && s.flowOk) {
        ctx.award();
        win = `<div class="wk-sec"><div class="wk-done">${BOLT}<p class="score">${esc(L.win)}</p></div><p>${esc(L.winWhy)}</p>
          <p class="wk-ans"><b>${esc(L.book1)}</b> ${esc(bookAnswer1(L).map(([p, l]) => `${p} = ${l}`).join(", "))}.<br>${esc(L.book2(bookAnswer2().join(", ")))}</p>
          <button class="btn go" data-act="again">${esc(G.again)}</button></div>`;
      }
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>
        <h3 class="sub">${esc(L.h1)}</h3><p>${esc(L.lead1)}</p>${hint1}
        <div class="wk-grid"><div class="wk-col"><p class="wk-lab">${esc(L.partsLab)}</p>${parts}</div><div class="wk-col"><p class="wk-lab">${esc(L.jobsLab)}</p>${jobs}</div></div>${fb1}
        <div class="wk-sec"><h3 class="sub">${esc(L.h2)}</h3><p>${esc(L.lead2)}</p><div class="wk-flow">${steps}</div>${fb2}${checkBtn}</div>
        ${win}<div class="tip">${esc(L.tip)}</div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset;
      const tryMatch = (pi, j) => {
        s.sel = null;
        if (PARTS_SHOWN[j] === pi) { s.matched[pi] = true; s.miss = null; s.last = pi; }
        else { s.miss = [pi, j]; s.last = null; }
      };
      if (act === "part" || act === "job") {
        const k = act === "part" ? "p" : "j", i = +(act === "part" ? d.i : d.j);
        if (!(i >= 0 && i < 7)) return false;
        if (s.matched[k === "p" ? i : PARTS_SHOWN[i]]) return false;
        if (s.sel && s.sel.k !== k) { if (k === "p") tryMatch(i, s.sel.i); else tryMatch(s.sel.i, i); }
        else { s.sel = s.sel && s.sel.i === i ? null : {k, i}; s.miss = null; s.last = null; }
      } else if (act === "step") {
        if (s.flowOk) return false;
        const k = +d.k;
        if (!(k >= 0 && k < 4)) return false;
        s.bad = s.bad.filter(b => b !== k);
        if (s.nums[k]) s.nums[k] = 0;
        else s.nums[k] = [1, 2, 3, 4].find(n => !s.nums.includes(n));
        s.checked = false; s.needMsg = false;
      } else if (act === "check") {
        if (s.nums.filter(Boolean).length < 4) { s.needMsg = true; s.checked = false; return; }
        s.needMsg = false; s.checked = true;
        s.bad = [0, 1, 2, 3].filter(k => s.nums[k] !== k + 1);
        s.flowOk = !s.bad.length;
      } else if (act === "clear") { s.nums = [0, 0, 0, 0]; s.bad = []; s.checked = false; s.needMsg = false; }
      else if (act === "again") ctx.reset();
      else return false;
    },
    PARTS_SHOWN, FLOW_SHOWN, bookAnswer1, bookAnswer2, letterOf
  });
})();
