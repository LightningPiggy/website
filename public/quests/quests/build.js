/* Piggy Build Challenge (book page "Piggy Build Challenge": page_build_challenge in generator/book.py, plus the
   parts list and the open-source tip from page_how_it_works and the open-source quiz question).
   A checklist kept on this device with ctx.save: build steps, the book's materials and designer checklist,
   the parts that go inside, a case name, safety notes for grown-ups and a link to lightningpiggy.com.
   Creative quest: no bolt. */
(function () {
  const MAXLEN = 40;
  const FIELDS = ["name", "other"];
  const LISTS = ["steps", "materials", "design"];   // the tickable lists; keys are list letter + index
  const PREFIX = {steps: "s", materials: "m", design: "d", parts: "p"};
  const QUIZ_ORDER = [1, 0, 2];                      // the book's answer (index 0) is shown second

  const ticks = ctx => { const v = ctx.load("ticks", {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
  const fields = ctx => { const v = ctx.load("fields", {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
  const listLen = (L, list) => list === "materials" ? L.materials.length + 1 : L[list].length;
  const validKey = (L, k) => {
    const m = /^([smdp])(\d+)$/.exec(String(k || ""));
    if (!m) return false;
    const list = Object.keys(PREFIX).find(x => PREFIX[x] === m[1]);
    return +m[2] < listLen(L, list);
  };
  function progress(ctx) {
    const L = ctx.L, tk = ticks(ctx);
    let n = 0, total = 0;
    for (const list of LISTS) for (let i = 0; i < listLen(L, list); i++) { total++; if (tk[PREFIX[list] + i]) n++; }
    const ready = ["steps", "design"].every(list => Array.from({length: listLen(L, list)}, (_, i) => tk[PREFIX[list] + i]).every(Boolean));
    return {n, total, ready};
  }

  function item(ctx, key, label, extra) {
    const on = !!ticks(ctx)[key];
    return `<button type="button" class="bc-item${on ? " on" : ""}" data-act="tick" data-k="${key}" aria-pressed="${on}">
      <span class="bc-box" aria-hidden="true">${on ? "&#10003;" : ""}</span><span class="bc-lab">${ctx.esc(label)}${extra || ""}</span></button>`;
  }

  function progressHtml(ctx) {
    const {L, esc} = ctx, p = progress(ctx);
    return `<p class="bc-prog">${esc(L.progress(p.n, p.total))}</p>` + (p.ready ? ctx.fb(true, L.readyH, L.ready) : "");
  }

  LPQ.register({
    id: "build", group: "create", hero: "squirrel", bolt: false,
    css: `.bc-kind{display:inline-block;background:var(--purple);color:#fff;border-radius:999px;padding:2px 12px;font-size:14px;font-weight:700;margin-bottom:6px}
.bc-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:8px;margin:8px 0 12px}
.bc-item{display:flex;align-items:center;gap:12px;width:100%;max-width:100%;min-height:52px;text-align:left;border:2px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);padding:8px 12px;font:inherit;font-size:17px;cursor:pointer}
.bc-item.on{background:var(--good-bg);border-color:var(--good)}
.bc-item:focus-visible,.bc-field input:focus-visible,.bc-link:focus-visible{outline:3px solid var(--pink);outline-offset:2px}
.bc-box{flex:0 0 30px;width:30px;height:30px;border:2px solid var(--ink);border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:20px;background:var(--panel);color:var(--good)}
.bc-lab{min-width:0;overflow-wrap:anywhere}
.bc-lab small{display:block;font-size:15px;color:var(--muted);margin-top:2px}
.bc-num{font-weight:700;color:var(--purple);margin-right:4px}
.bc-field{margin:8px 0 12px}
.bc-field label{display:block;font-weight:700;margin-bottom:4px}
.bc-field input{max-width:100%}
.bc-prog{font-weight:700;font-size:18px;color:var(--purple);margin:8px 0}
.bc-warn ul{margin:6px 0 0;padding-left:20px;font-weight:400;color:var(--ink)}
.bc-warn li{margin:4px 0}
.bc-q{font-weight:700;margin:6px 0}
.bc-link{margin:6px 0 10px;max-width:100%;overflow-wrap:anywhere;text-align:center}
.bc-hr{border-top:2px dashed var(--line);margin-top:22px;padding-top:4px}`,
    text: {
      en: {
        title: "Build Challenge", sub: "Design a case for your piggy", side: "Lightning Squirrel loves building things. Plan your piggy case here, then build it together with a grown-up!",
        kind: "Design & build", h: "Piggy Build Challenge",
        lead: "Design a piggy bank case for a Lightning Piggy device. You can build it from cardboard, clay or recycled things. Plan it here first!",
        saved: "Tap a box to tick it. Your ticks and words are saved only on this device.",
        stepsH: "Build steps", steps: [
          "Find a grown-up to build with",
          "Draw your case from the front and from the side",
          "Give your case a name",
          "Collect your materials",
          "Build the case together: the grown-up does the cutting and the hot glue",
          "Put the Lightning Piggy inside, with the grown-up",
          "Tick everything on the designer checklist",
          "Show your piggy to your family!"],
        nameL: "My case is called:", namePh: "for example: Sir Oinksalot",
        materialsH: "My materials", materials: ["Cardboard", "Clay", "Recycled boxes or bottles", "Tape and glue", "Paint"],
        other: "Something else:", otherPh: "for example: an egg box",
        designH: "Designer checklist", design: ["A window, so you can see the screen", "A hole for the USB-C cable",
          "A way to open it, to fix things", "Strong enough to carry", "A lightning bolt somewhere!", "It looks like a hero"],
        partsH: "What goes inside?", partsLead: "A Lightning Piggy is a tiny computer that watches a wallet and shows the sats inside. Tap each part to find out its job.",
        parts: [
          ["ESP32 board", "The tiny computer: the piggy's brain"],
          ["Screen", "Shows how many sats you have saved"],
          ["USB-C cable", "Gives the piggy power"],
          ["WiFi", "Connects the piggy to the internet"],
          ["Wallet", "Where the sats really live (the piggy only watches it)"],
          ["Case", "Keeps the parts safe, and makes it look like a pig!"],
          ["Lightning Address or QR code", "Lets family and friends send you sats"]],
        tapMe: "Tap to see its job",
        progress: (n, t) => `You have ticked ${n} of ${t} boxes.`,
        readyH: "Your piggy case is ready!", ready: "You followed every step and ticked the whole designer checklist. Great building!",
        tip: "Ask a grown-up to help with scissors and glue. If you share a photo of your build online, show the piggy, not your face or your home!",
        safeH: "For grown-ups: keep the build safe",
        safe: [
          "Do the cutting yourself with a craft knife or sharp scissors. Children can use child-safe scissors.",
          "Hot glue guns get very hot. Use one yourself, or pick a low-temperature glue gun, tape or white glue.",
          "Unplug the USB-C cable before the board goes into or comes out of the case.",
          "Keep paint, glue and water away from the board and the screen, and leave a little air around them.",
          "Use a normal USB charger and cable, and stop using a cable that is damaged.",
          "Small parts and screws are a choking risk: keep them away from younger children.",
          "Photos: show the piggy, never faces, names, the home or the wallet's secret recovery words."],
        osH: "Open source", os: "Lightning Piggy is open source: anyone can read its code, build one and help make it better. Ask a grown-up if there is a build workshop or maker space near you!",
        q: "Lightning Piggy is \"open source\". That means...",
        opts: ["Anyone can see, learn from and improve its code", "Its lid is always open", "It's only open on Sundays"],
        qWhy: "Open source means the code is shared with everyone. Friendly volunteers build Lightning Piggy, and you could help one day too!",
        qNo: "Not quite. Try another answer!",
        link: "Visit lightningpiggy.com with a grown-up", linkNote: "The link opens the Lightning Piggy website in a new tab.",
        clear: "Clear my checklist", sure: "Clear all your ticks and words on this device?", yes: "Yes, clear it", no: "No, keep it"
      },
      da: {
        title: "Byggeudfordring", sub: "Design et kabinet til din gris", side: "Lightning Squirrel elsker at bygge ting. Planlæg dit grisekabinet her, og byg det så sammen med en voksen!",
        kind: "Design og byg", h: "Piggy-byggeudfordringen",
        lead: "Design et sparegrise-kabinet til en Lightning Piggy. Du kan bygge det af pap, ler eller genbrugsting. Planlæg det her først!",
        saved: "Tryk på et felt for at sætte flueben. Dine flueben og ord gemmes kun på denne enhed.",
        stepsH: "Byggetrin", steps: [
          "Find en voksen at bygge sammen med",
          "Tegn dit kabinet set forfra og set fra siden",
          "Giv dit kabinet et navn",
          "Saml dine materialer",
          "Byg kabinettet sammen: den voksne skærer og bruger limpistolen",
          "Sæt Lightning Piggy ind i kabinettet sammen med den voksne",
          "Sæt flueben ved alt på designerens tjekliste",
          "Vis din gris til din familie!"],
        nameL: "Mit kabinet hedder:", namePh: "for eksempel: Grisen Gulddreng",
        materialsH: "Mine materialer", materials: ["Pap", "Ler", "Genbrugsæsker eller -flasker", "Tape og lim", "Maling"],
        other: "Noget andet:", otherPh: "for eksempel: en æggebakke",
        designH: "Designerens tjekliste", design: ["Et vindue, så man kan se skærmen", "Et hul til USB-C-kablet",
          "En måde at åbne det på, så man kan reparere", "Stærkt nok til at blive båret", "Et lyn et eller andet sted!", "Det ligner en helt"],
        partsH: "Hvad skal der ind i den?", partsLead: "En Lightning Piggy er en lille computer, der holder øje med en tegnebog og viser de sats, der er i den. Tryk på hver del, og se hvilken opgave den har.",
        parts: [
          ["ESP32-board", "Den lille computer: grisens hjerne"],
          ["Skærm", "Viser, hvor mange sats du har sparet"],
          ["USB-C-kabel", "Giver grisen strøm"],
          ["WiFi", "Forbinder grisen til internettet"],
          ["Tegnebog", "Hvor dine sats i virkeligheden bor (grisen kigger bare på den)"],
          ["Kabinet", "Beskytter delene og får den til at ligne en gris!"],
          ["Lightning-adresse eller QR-kode", "Lader familie og venner sende dig sats"]],
        tapMe: "Tryk for at se opgaven",
        progress: (n, t) => `Du har sat flueben ved ${n} af ${t} felter.`,
        readyH: "Dit grisekabinet er klar!", ready: "Du har fulgt alle trin og sat flueben ved hele designerens tjekliste. Flot bygget!",
        tip: "Få en voksen til at hjælpe med saks og lim. Deler du et billede af dit byggeri på nettet, så vis grisen, ikke dit ansigt eller dit hjem!",
        safeH: "Til de voksne: byg sikkert",
        safe: [
          "Stå selv for at skære med hobbykniv eller skarp saks. Børn kan bruge en børnesaks.",
          "Limpistoler bliver meget varme. Brug den selv, eller vælg en limpistol med lav temperatur, tape eller hobbylim.",
          "Tag USB-C-kablet ud, før boardet kommer ind i eller ud af kabinettet.",
          "Hold maling, lim og vand væk fra boardet og skærmen, og lad der være lidt luft omkring dem.",
          "Brug en almindelig USB-oplader og et almindeligt kabel, og stop med at bruge et kabel, der er i stykker.",
          "Små dele og skruer kan sluges: hold dem væk fra mindre børn.",
          "Billeder: vis grisen, aldrig ansigter, navne, hjemmet eller tegnebogens hemmelige gendannelsesord."],
        osH: "Open source", os: "Lightning Piggy er open source: alle kan læse koden, bygge en og hjælpe med at gøre den bedre. Spørg en voksen, om der er en byggeworkshop eller et makerspace i nærheden!",
        q: "Lightning Piggy er \"open source\". Det betyder...",
        opts: ["Alle kan se, lære af og forbedre koden", "Låget står altid åbent", "Den har kun åbent om søndagen"],
        qWhy: "Open source betyder, at koden er delt med alle. Venlige frivillige bygger Lightning Piggy, og måske kan du også hjælpe en dag!",
        qNo: "Ikke helt. Prøv et andet svar!",
        link: "Besøg lightningpiggy.com sammen med en voksen", linkNote: "Linket åbner Lightning Piggys hjemmeside i en ny fane.",
        clear: "Ryd min tjekliste", sure: "Vil du rydde alle dine flueben og ord på denne enhed?", yes: "Ja, ryd den", no: "Nej, behold den"
      },
      de: {
        title: "Bau-Challenge", sub: "Entwirf ein Gehäuse für dein Piggy", side: "Lightning Squirrel baut für sein Leben gern. Plane hier dein Piggy-Gehäuse und bau es dann zusammen mit einem Erwachsenen!",
        kind: "Entwerfen & bauen", h: "Piggy-Bau-Challenge",
        lead: "Entwirf ein Sparschwein-Gehäuse für ein Lightning Piggy. Du kannst es aus Pappe, Ton oder Recycling-Sachen bauen. Plane es zuerst hier!",
        saved: "Tippe auf ein Kästchen, um es abzuhaken. Deine Haken und Texte werden nur auf diesem Gerät gespeichert.",
        stepsH: "Bauschritte", steps: [
          "Such dir einen Erwachsenen, der mit dir baut",
          "Zeichne dein Gehäuse von vorne und von der Seite",
          "Gib deinem Gehäuse einen Namen",
          "Sammle deine Materialien",
          "Bau das Gehäuse gemeinsam: Schneiden und Heißkleben macht der Erwachsene",
          "Setz das Lightning Piggy zusammen mit dem Erwachsenen ins Gehäuse",
          "Hake alles auf der Checkliste für Designer ab",
          "Zeig dein Piggy deiner Familie!"],
        nameL: "Mein Gehäuse heißt:", namePh: "zum Beispiel: Ritter Grunzelot",
        materialsH: "Meine Materialien", materials: ["Pappe", "Ton", "Alte Schachteln oder Flaschen", "Klebeband und Kleber", "Farbe"],
        other: "Etwas anderes:", otherPh: "zum Beispiel: ein Eierkarton",
        designH: "Checkliste für Designer", design: ["Ein Fenster für den Bildschirm", "Ein Loch für das USB-C-Kabel",
          "Man kann es zum Reparieren öffnen", "Stabil genug zum Tragen", "Irgendwo ein Blitz!", "Es sieht aus wie ein Held"],
        partsH: "Was kommt hinein?", partsLead: "Ein Lightning Piggy ist ein winziger Computer, der eine Wallet beobachtet und die Sats darin anzeigt. Tippe auf jedes Teil und finde heraus, welche Aufgabe es hat.",
        parts: [
          ["ESP32-Platine", "Der winzige Computer: Piggys Gehirn"],
          ["Bildschirm", "Zeigt, wie viele Sats du gespart hast"],
          ["USB-C-Kabel", "Gibt dem Schweinchen Strom"],
          ["WLAN", "Verbindet es mit dem Internet"],
          ["Wallet", "Hier wohnen die Sats (Piggy schaut nur zu)"],
          ["Gehäuse", "Schützt alles und sieht aus wie ein Schwein!"],
          ["Lightning-Adresse oder QR-Code", "Familie und Freunde können dir Sats senden"]],
        tapMe: "Tippe, um die Aufgabe zu sehen",
        progress: (n, t) => `Du hast ${n} von ${t} Kästchen abgehakt.`,
        readyH: "Dein Piggy-Gehäuse ist fertig!", ready: "Du hast alle Schritte geschafft und die ganze Checkliste für Designer abgehakt. Super gebaut!",
        tip: "Lass dir von einem Erwachsenen mit Schere und Kleber helfen. Wenn du ein Foto online teilst, zeig das Piggy, nicht dein Gesicht oder dein Zuhause!",
        safeH: "Für Erwachsene: sicher bauen",
        safe: [
          "Übernehmen Sie das Schneiden selbst, mit Cutter oder scharfer Schere. Kinder können eine Kinderschere benutzen.",
          "Heißklebepistolen werden sehr heiß. Benutzen Sie sie selbst, oder nehmen Sie eine Niedertemperatur-Klebepistole, Klebeband oder Bastelkleber.",
          "Ziehen Sie das USB-C-Kabel ab, bevor die Platine ins Gehäuse kommt oder herausgenommen wird.",
          "Halten Sie Farbe, Kleber und Wasser von Platine und Bildschirm fern, und lassen Sie rundherum etwas Luft.",
          "Verwenden Sie ein normales USB-Ladegerät und -Kabel, und benutzen Sie ein beschädigtes Kabel nicht mehr.",
          "Kleine Teile und Schrauben können verschluckt werden: Halten Sie sie von jüngeren Kindern fern.",
          "Fotos: Zeigen Sie das Piggy, nie Gesichter, Namen, das Zuhause oder die geheimen Wiederherstellungswörter der Wallet."],
        osH: "Open Source", os: "Lightning Piggy ist Open Source: Alle können den Code lesen, eins bauen und helfen, es besser zu machen. Frag einen Erwachsenen, ob es einen Bau-Workshop oder Makerspace in deiner Nähe gibt!",
        q: "Lightning Piggy ist „Open Source“. Das heißt...",
        opts: ["Alle können den Code ansehen, daraus lernen und ihn verbessern", "Sein Deckel ist immer offen", "Es hat nur sonntags geöffnet"],
        qWhy: "Open Source heißt, dass der Code mit allen geteilt wird. Freundliche Freiwillige bauen Lightning Piggy, und vielleicht hilfst du eines Tages auch mit!",
        qNo: "Nicht ganz. Probier eine andere Antwort!",
        link: "Besuche lightningpiggy.com mit einem Erwachsenen", linkNote: "Der Link öffnet die Lightning Piggy-Webseite in einem neuen Tab.",
        clear: "Meine Checkliste leeren", sure: "Alle deine Haken und Texte auf diesem Gerät löschen?", yes: "Ja, löschen", no: "Nein, behalten"
      },
      es: {
        title: "Reto de construcción", sub: "Diseña una carcasa para tu cerdito", side: "A Lightning Squirrel le encanta construir cosas. ¡Planea aquí la carcasa de tu cerdito y luego constrúyela con un adulto!",
        kind: "Diseña y construye", h: "Reto: construye tu Piggy",
        lead: "Diseña una carcasa de alcancía para un Lightning Piggy. Puedes hacerla con cartón, plastilina o cosas recicladas. ¡Planéala aquí primero!",
        saved: "Toca una casilla para marcarla. Tus marcas y lo que escribas solo se guardan en este dispositivo.",
        stepsH: "Pasos para construir", steps: [
          "Busca a un adulto para construir juntos",
          "Dibuja tu carcasa de frente y de lado",
          "Ponle un nombre a tu carcasa",
          "Reúne tus materiales",
          "Construye la carcasa en equipo: el adulto corta y usa la pistola de silicona",
          "Mete el Lightning Piggy en la carcasa, junto con el adulto",
          "Marca todo en la lista del diseñador",
          "¡Muéstrale tu cerdito a tu familia!"],
        nameL: "Mi carcasa se llama:", namePh: "por ejemplo: Don Oinkote",
        materialsH: "Mis materiales", materials: ["Cartón", "Plastilina", "Cajas o botellas recicladas", "Cinta y pegamento", "Pintura"],
        other: "Otra cosa:", otherPh: "por ejemplo: un cartón de huevos",
        designH: "Lista del diseñador", design: ["Una ventana para ver la pantalla", "Un agujero para el cable USB-C",
          "Se puede abrir para arreglarlo", "Bastante fuerte para llevarlo", "¡Un rayo en algún sitio!", "Parece un héroe"],
        partsH: "¿Qué va dentro?", partsLead: "Un Lightning Piggy es una computadora diminuta que vigila un monedero y muestra los sats que hay dentro. Toca cada pieza para descubrir qué hace.",
        parts: [
          ["Placa ESP32", "La computadora: el cerebro del cerdito"],
          ["Pantalla", "Muestra cuántos sats has ahorrado"],
          ["Cable USB-C", "Le da energía al cerdito"],
          ["WiFi", "Conecta el cerdito a internet"],
          ["Monedero", "Donde viven los sats (el cerdito solo mira)"],
          ["Carcasa", "¡Protege las piezas y parece un cerdito!"],
          ["Dirección Lightning o QR", "Permite que familia y amigos te envíen sats"]],
        tapMe: "Toca para ver qué hace",
        progress: (n, t) => `Has marcado ${n} de ${t} casillas.`,
        readyH: "¡La carcasa de tu cerdito está lista!", ready: "Seguiste todos los pasos y marcaste toda la lista del diseñador. ¡Qué gran construcción!",
        tip: "Pide ayuda a un adulto con las tijeras y el pegamento. Si compartes una foto en internet, ¡enseña el cerdito, no tu cara ni tu casa!",
        safeH: "Para los adultos: construir con seguridad",
        safe: [
          "Encárguese usted de cortar con un cúter o unas tijeras afiladas. Los niños pueden usar tijeras infantiles.",
          "Las pistolas de silicona se calientan mucho. Úsela usted, o elija una pistola de baja temperatura, cinta adhesiva o pegamento blanco.",
          "Desconecte el cable USB-C antes de meter la placa en la carcasa o de sacarla.",
          "Mantenga la pintura, el pegamento y el agua lejos de la placa y la pantalla, y deje algo de espacio para que circule el aire.",
          "Use un cargador y un cable USB normales, y deje de usar un cable dañado.",
          "Las piezas pequeñas y los tornillos se pueden tragar: manténgalos lejos de los niños más pequeños.",
          "Fotos: muestre el cerdito, nunca caras, nombres, la casa ni las palabras secretas de recuperación del monedero."],
        osH: "Código abierto", os: "Lightning Piggy es de código abierto: cualquiera puede leer su código, construir uno y ayudar a mejorarlo. ¡Pregunta a un adulto si hay un taller o un espacio maker cerca de ti!",
        q: "Lightning Piggy es «de código abierto». Eso significa...",
        opts: ["Cualquiera puede ver, aprender y mejorar su código", "Su tapa siempre está abierta", "Solo abre los domingos"],
        qWhy: "Código abierto significa que el código se comparte con todos. Lightning Piggy lo hacen voluntarios amables, ¡y quizá algún día tú también ayudes!",
        qNo: "No exactamente. ¡Prueba otra respuesta!",
        link: "Visita lightningpiggy.com con un adulto", linkNote: "El enlace abre el sitio web de Lightning Piggy en una pestaña nueva.",
        clear: "Borrar mi lista", sure: "¿Borrar todas tus marcas y palabras de este dispositivo?", yes: "Sí, borrarla", no: "No, conservarla"
      }
    },
    init: () => ({quiz: null, confirm: false}),
    progress, ticks, fields, QUIZ_ORDER,
    render(ctx) {
      const {L, G, s, esc} = ctx, f = fields(ctx), tk = ticks(ctx);
      const field = (k, label, ph) => `<div class="bc-field"><label for="bc-${k}">${esc(label)}</label>
        <input class="txt" id="bc-${k}" data-f="${k}" type="text" maxlength="${MAXLEN}" autocomplete="off" spellcheck="false" placeholder="${esc(ph)}" value="${esc(f[k] || "")}"></div>`;
      const steps = L.steps.map((t, i) => item(ctx, "s" + i, t, "").replace(`<span class="bc-lab">`, `<span class="bc-lab"><span class="bc-num">${i + 1}.</span>`)).join("");
      const mats = L.materials.map((t, i) => item(ctx, "m" + i, t)).join("") + item(ctx, "m" + L.materials.length, L.other);
      const design = L.design.map((t, i) => item(ctx, "d" + i, t)).join("");
      const parts = L.parts.map(([p, job], i) => item(ctx, "p" + i, p, `<small>${esc(tk["p" + i] ? job : L.tapMe)}</small>`)).join("");
      let quiz = `<p class="bc-q">${esc(L.q)}</p><div class="opts">${QUIZ_ORDER.map(i => {
        const cls = s.quiz === i ? (i === 0 ? " right" : " wrong") : "";
        return `<button type="button" class="opt${cls}" data-act="quiz" data-v="${i}">${esc(L.opts[i])}</button>`;
      }).join("")}</div>`;
      if (s.quiz !== null) quiz += s.quiz === 0 ? ctx.fb(true, G.right, L.qWhy) : ctx.fb(false, G.tryAgain, L.qNo);
      const clear = s.confirm
        ? `<p class="bc-q">${esc(L.sure)}</p><div class="row"><button type="button" class="btn small" data-act="clearYes">${esc(L.yes)}</button><button type="button" class="btn small go" data-act="clearNo">${esc(L.no)}</button></div>`
        : `<button type="button" class="btn small" data-act="clear">${esc(L.clear)}</button>`;
      return `<span class="bc-kind">${esc(L.kind)}</span><h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>
        <p class="muted">${esc(L.saved)}</p><div id="bc-progress" aria-live="polite">${progressHtml(ctx)}</div>
        <h3 class="sub">${esc(L.stepsH)}</h3><div class="bc-list">${steps}</div>
        ${field("name", L.nameL, L.namePh)}
        <h3 class="sub">${esc(L.materialsH)}</h3><div class="bc-list">${mats}</div>${field("other", L.other, L.otherPh)}
        <h3 class="sub">${esc(L.designH)}</h3><div class="bc-list">${design}</div>
        <p class="tip">${esc(L.tip)}</p>
        <div class="bc-hr"><h3 class="sub">${esc(L.partsH)}</h3><p>${esc(L.partsLead)}</p><div class="bc-list">${parts}</div></div>
        <div class="warn bc-warn"><div>${esc(L.safeH)}</div><ul>${L.safe.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="bc-hr"><h3 class="sub">${esc(L.osH)}</h3><p>${esc(L.os)}</p>${quiz}
        <p><a class="btn go bc-link" href="https://lightningpiggy.com" target="_blank" rel="noopener noreferrer">${esc(L.link)}</a></p>
        <p class="muted">${esc(L.linkNote)}</p></div>
        <div class="bc-hr">${clear}</div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset || {};
      if (act === "tick") {
        if (!validKey(ctx.L, d.k)) return false;
        const tk = ticks(ctx);
        if (tk[d.k]) delete tk[d.k]; else tk[d.k] = 1;
        ctx.save("ticks", tk);
      } else if (act === "quiz") {
        const v = +d.v;
        if (!QUIZ_ORDER.includes(v)) return false;
        s.quiz = v;
      } else if (act === "clear") s.confirm = true;
      else if (act === "clearNo") s.confirm = false;
      else if (act === "clearYes") { ctx.save("ticks", {}); ctx.save("fields", {}); s.confirm = false; }
      else return false;
    },
    input(el, ctx) {
      const k = el.dataset && el.dataset.f;
      if (!FIELDS.includes(k)) return;
      const val = String(el.value || "").slice(0, MAXLEN);
      if (el.value !== val) el.value = val;
      const f = fields(ctx);
      f[k] = val;
      ctx.save("fields", f);
    }
  });
})();
