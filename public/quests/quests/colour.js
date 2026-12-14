/* Colouring Studio (the book's "Colour <hero>!" colouring pages): pick any hero and colour its line art.
   Tap a space to fill it (flood fill), or switch to the brush. Lines always stay black.
   Each hero's colouring is kept in this browser only (ctx.save as a PNG data URL). */
(function () {
  const KEYS = ["piggy", "hodlnaut", "schifty", "craig", "rabbit", "satoshi", "hal", "torogoz", "chicken", "dino", "dog", "badger",
    "lion", "llama", "penguin", "squirrel", "kiki", "rufus", "toby", "ubel", "mcpiggy", "love"];
  const SIZES = [8, 18, 34];
  const UNDO_MAX = 20;

  /* ---------- pure helpers (exported for the test) */
  const hexToRgba = hex => {
    const h = String(hex).replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
  };
  // 1 where a pixel is a dark line (or transparent-dark ink), 0 elsewhere.
  const isDark = (d, p) => d[p + 3] > 127 && d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114 < 64;
  function makeMask(data, w, h) {
    const m = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = isDark(data, i * 4) ? 1 : 0;
    return m;
  }
  // Paint every line pixel black again.
  function stampLines(data, mask) {
    for (let i = 0; i < mask.length; i++) if (mask[i]) { const p = i * 4; data[p] = data[p + 1] = data[p + 2] = 0; data[p + 3] = 255; }
  }
  /* Flood fill on an RGBA array (w x h) from (x, y) with colour rgba [r, g, b, a].
     Spreads to the 4 neighbours whose colour is close to the starting colour (tol per channel)
     and never into a wall: mask[i] = 1 if a mask is given, otherwise any dark pixel.
     Returns the number of pixels filled. */
  function floodFill(data, w, h, x, y, rgba, mask, tol) {
    x = Math.floor(x); y = Math.floor(y); tol = tol == null ? 40 : tol;
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;
    const wall = mask ? i => mask[i] === 1 : i => isDark(data, i * 4);
    const start = y * w + x;
    if (wall(start)) return 0;
    const sp = start * 4, s0 = data[sp], s1 = data[sp + 1], s2 = data[sp + 2], s3 = data[sp + 3];
    if (s0 === rgba[0] && s1 === rgba[1] && s2 === rgba[2] && s3 === rgba[3]) return 0;
    const seen = new Uint8Array(w * h);
    const like = i => {
      if (seen[i] || wall(i)) return false;
      const p = i * 4;
      return Math.abs(data[p] - s0) <= tol && Math.abs(data[p + 1] - s1) <= tol && Math.abs(data[p + 2] - s2) <= tol && Math.abs(data[p + 3] - s3) <= tol;
    };
    const stack = [start];
    let n = 0;
    while (stack.length) {
      const i = stack.pop();
      if (!like(i)) continue;
      // scanline: walk left and right along the row, then queue the rows above and below
      let l = i, r = i;
      const row = i - (i % w), rowEnd = row + w - 1;
      while (l > row && like(l - 1)) l--;
      while (r < rowEnd && like(r + 1)) r++;
      for (let k = l; k <= r; k++) {
        seen[k] = 1; const p = k * 4;
        data[p] = rgba[0]; data[p + 1] = rgba[1]; data[p + 2] = rgba[2]; data[p + 3] = rgba[3]; n++;
        if (k - w >= 0 && like(k - w)) stack.push(k - w);
        if (k + w < w * h && like(k + w)) stack.push(k + w);
      }
    }
    return n;
  }

  /* ---------- per-hero layers kept while the page is open (not JSON, so not in ctx.s).
     layers[key] = {w, h, mask, data (RGBA of the colour layer), undo: [RGBA copies], dirty} */
  const layers = {}, loading = {};
  let saveFailed = false;
  // the picture is as wide as the column, but never so tall that it does not fit on the screen
  const stageWidth = (w, h) => `min(100%, calc(70vh * ${(w / h).toFixed(4)} + 6px))`;
  // Undo copies are big (about 1.6 MB each), so only the hero being coloured keeps them.
  const dropOtherUndo = key => { for (const k in layers) if (k !== key) { layers[k].undo = []; delete layers[k].lines; } };
  const blank = (L) => { const d = new Uint8ClampedArray(L.w * L.h * 4).fill(255); stampLines(d, L.mask); return d; };
  const pushUndo = L => { L.undo.push(L.data.slice()); if (L.undo.length > UNDO_MAX) L.undo.shift(); };
  function tapFill(key, x, y, hex) {
    const L = layers[key]; if (!L) return 0;
    const before = L.data.slice();
    const n = floodFill(L.data, L.w, L.h, x, y, hexToRgba(hex), L.mask, 40);
    if (n) { L.undo.push(before); if (L.undo.length > UNDO_MAX) L.undo.shift(); L.dirty = true; }
    return n;
  }
  function undo(key) { const L = layers[key]; if (!L || !L.undo.length) return false; L.data = L.undo.pop(); L.dirty = true; return true; }
  function clear(key) { const L = layers[key]; if (!L) return false; pushUndo(L); L.data = blank(L); L.dirty = true; return true; }

  const FACTS_EN = {
    piggy: "Lightning Piggy is a Bitcoin piggy bank. His screen shows how many sats you have saved!",
    hodlnaut: "Hodlnaut the space cat floats deep in the rabbit hole and gave Piggy a lightning-bolt headlight to find the way.",
    schifty: "Schifty the golden monkey wanted to swap Piggy's light for a lump of rock. Piggy politely said: \"No, thank you!\"",
    craig: "Craig the rat sent Piggy the wrong way, towards the killer ants. You can still give him friendly colours!",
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
  };
  const FACTS_DA = {
    piggy: "Lightning Piggy er en Bitcoin-sparegris. Hans skærm viser, hvor mange sats du har sparet!",
    hodlnaut: "Rumkatten Hodlnaut svæver dybt nede i kaninhullet og gav Piggy en pandelampe formet som et lyn, så han kunne finde vej.",
    schifty: "Den gyldne abe Schifty ville bytte Piggys lys for en klump sten. Piggy sagde høfligt: \"Nej tak!\"",
    craig: "Rotten Craig sendte Piggy den forkerte vej, mod dræbermyrerne. Du kan stadig give ham venlige farver!",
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
  };

  const FACTS_DE = {
    piggy: "Lightning Piggy ist ein Bitcoin-Sparschwein. Sein Bildschirm zeigt, wie viele Sats du gespart hast!",
    hodlnaut: "Die Weltraumkatze Hodlnaut schwebt tief im Kaninchenbau und schenkte Piggy eine Blitz-Stirnlampe, damit er den Weg findet.",
    schifty: "Der goldene Affe Schifty wollte Piggys Lampe gegen einen Steinklumpen tauschen. Piggy sagte höflich: „Nein, danke!“",
    craig: "Die Ratte Craig schickte Piggy in die falsche Richtung: zu den Killerameisen. Du kannst ihm trotzdem freundliche Farben geben!",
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
  };
  const FACTS_ES = {
    piggy: "Lightning Piggy es una alcancía de Bitcoin. ¡Su pantalla muestra cuántos sats has ahorrado!",
    hodlnaut: "El gato espacial Hodlnaut flota en lo más hondo de la madriguera y le dio a Piggy una linterna con forma de rayo para encontrar el camino.",
    schifty: "El mono dorado Schifty quería cambiarle la luz a Piggy por una piedra. Piggy dijo con educación: «¡No, gracias!»",
    craig: "La rata Craig mandó a Piggy por el camino equivocado, hacia las hormigas asesinas. ¡Aun así puedes darle colores bonitos!",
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
  };

  const picKey = key => "pic-" + key;

  LPQ.register({
    id: "colour", group: "create", hero: "piggy", bolt: false,
    css: `.colpick{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:10px;margin:12px 0}
.colpick button{position:relative;overflow-wrap:anywhere;hyphens:auto;display:flex;flex-direction:column;align-items:center;gap:4px;border:3px solid var(--line);border-radius:16px;background:var(--panel);color:var(--ink);padding:8px 4px;min-height:96px;font-size:13px;font-weight:700;line-height:1.2;text-align:center}
.colpick button img{width:60px;height:60px;object-fit:contain;display:block}
.colpick button i{position:absolute;top:4px;right:6px;font-style:normal;font-size:16px;color:var(--pink)}
.colbar{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:10px 0}
.colsw{display:grid;grid-template-columns:repeat(6,minmax(0,44px));gap:6px;max-width:100%}
.colsw button{width:44px;height:44px;border-radius:50%;border:3px solid var(--line);padding:0;box-shadow:0 2px 0 var(--line)}
.colsw button[aria-pressed=true]{outline:4px solid var(--purple);outline-offset:2px;transform:scale(1.08)}
.colstage{position:relative;box-sizing:border-box;margin:0 auto;max-width:100%;line-height:0;border:3px solid var(--line);border-radius:16px;overflow:hidden;background:#fff}
.colstage canvas{display:block;width:100%;height:auto}
.colstage canvas.colfill{touch-action:manipulation;cursor:crosshair}
.colstage canvas.colbrush{touch-action:none;cursor:crosshair}
.colstage canvas.collines{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.colwrap{max-width:100%}
.colfact{display:flex;gap:12px;align-items:center}
.colfact p{margin:0;flex:1}
.colguide{margin:0;flex:0 0 72px;text-align:center;background:var(--panel);border-radius:10px;padding:4px}
.colguide img{width:64px;height:64px;object-fit:contain;display:block;margin:0 auto}
.colguide figcaption{font-size:11px;color:var(--muted);line-height:1.2;overflow-wrap:anywhere;hyphens:auto}
.colnow{display:inline-block;width:22px;height:22px;border-radius:50%;border:2px solid var(--line);vertical-align:middle;margin-right:4px}
@media(max-width:420px){.colsw{gap:4px}.colsw button{width:100%;height:auto;aspect-ratio:1;min-height:40px}}`,
    text: {
      en: {
        title: "Colouring Studio", sub: "Colour any hero you like", side: "Pick a hero and make them as colourful as you like. There is no wrong colour!",
        h: "Colouring Studio", lead: "Pick a hero to colour. Your pictures are saved on this device only.",
        pick: "Choose a hero", hasPic: "coloured", colourX: n => `Colour ${n.replace(/^The /, "the ")}!`,
        how: "Tap a space in the picture to fill it with colour. The black lines always stay black.",
        howBrush: "Draw with your finger or the mouse. The black lines always stay black.",
        fill: "Fill", brush: "Brush", size: "Brush size", sizes: ["Thin", "Medium", "Fat"], colours: "Colours", now: "Your colour",
        undo: "Undo", clear: "Clear", back: "Other heroes", guide: "colour guide", saved: "Saved on this device",
        full: "This browser has no room left, so this picture could not be saved. It stays here until you close the page.",
        loading: "Getting the picture ready...", fail: "Oops, the picture would not load. Tap \"Other heroes\" and try again.",
        names: ["Pink", "Purple", "Gold", "Orange", "Blue", "Green", "Peach", "Brown", "White", "Grey", "Night", "Sky blue"],
        facts: FACTS_EN, tip: "Tip: tap the same space again with another colour to change it. Undo takes back your last step."
      },
      da: {
        title: "Malestue", sub: "Farvelæg den helt, du vil", side: "Vælg en helt, og giv den alle de farver, du har lyst til. Der findes ingen forkerte farver!",
        h: "Malestue", lead: "Vælg en helt, du vil farvelægge. Dine billeder gemmes kun på denne enhed.",
        pick: "Vælg en helt", hasPic: "farvelagt", colourX: n => `Farvelæg ${n}!`,
        how: "Tryk på et felt i billedet for at fylde det med farve. De sorte streger bliver altid sorte.",
        howBrush: "Tegn med fingeren eller musen. De sorte streger bliver altid sorte.",
        fill: "Fyld", brush: "Pensel", size: "Penselstørrelse", sizes: ["Tynd", "Mellem", "Tyk"], colours: "Farver", now: "Din farve",
        undo: "Fortryd", clear: "Ryd", back: "Andre helte", guide: "farveguide", saved: "Gemt på denne enhed",
        full: "Der er ikke mere plads i browseren, så billedet kunne ikke gemmes. Det bliver her, til du lukker siden.",
        loading: "Gør billedet klar...", fail: "Ups, billedet kunne ikke hentes. Tryk på \"Andre helte\", og prøv igen.",
        names: ["Lyserød", "Lilla", "Guld", "Orange", "Blå", "Grøn", "Fersken", "Brun", "Hvid", "Grå", "Nattemørk", "Himmelblå"],
        facts: FACTS_DA, tip: "Tip: tryk på det samme felt igen med en anden farve for at skifte den. Fortryd tager dit sidste skridt tilbage."
      },
      de: {
        title: "Malstudio", sub: "Mal jeden Helden aus, den du magst", side: "Such dir einen Helden aus und mach ihn so bunt, wie du willst. Es gibt keine falschen Farben!",
        h: "Malstudio", lead: "Such dir einen Helden zum Ausmalen aus. Deine Bilder werden nur auf diesem Gerät gespeichert.",
        pick: "Wähle einen Helden", hasPic: "ausgemalt", colourX: n => `Mal ${n.replace(/^Das /, "das ")} aus!`,
        how: "Tippe auf eine Fläche im Bild, um sie mit Farbe zu füllen. Die schwarzen Linien bleiben immer schwarz.",
        howBrush: "Mal mit dem Finger oder der Maus. Die schwarzen Linien bleiben immer schwarz.",
        fill: "Füllen", brush: "Pinsel", size: "Pinselgröße", sizes: ["Dünn", "Mittel", "Dick"], colours: "Farben", now: "Deine Farbe",
        undo: "Rückgängig", clear: "Alles löschen", back: "Andere Helden", guide: "Farbvorlage", saved: "Auf diesem Gerät gespeichert",
        full: "In diesem Browser ist kein Platz mehr, deshalb konnte das Bild nicht gespeichert werden. Es bleibt hier, bis du die Seite schließt.",
        loading: "Das Bild wird vorbereitet...", fail: "Hoppla, das Bild ließ sich nicht laden. Tippe auf „Andere Helden“ und versuch es noch mal.",
        names: ["Pink", "Lila", "Gold", "Orange", "Blau", "Grün", "Pfirsich", "Braun", "Weiß", "Grau", "Nachtblau", "Himmelblau"],
        facts: FACTS_DE, tip: "Tipp: Tippe mit einer anderen Farbe noch mal auf dieselbe Fläche, um die Farbe zu ändern. „Rückgängig“ nimmt deinen letzten Schritt zurück."
      },
      es: {
        title: "Estudio de colorear", sub: "Colorea al héroe que quieras", side: "Elige un héroe y ponle todos los colores que quieras. ¡Ningún color está mal!",
        h: "Estudio de colorear", lead: "Elige un héroe para colorear. Tus dibujos se guardan solo en este dispositivo.",
        pick: "Elige un héroe", hasPic: "coloreado", colourX: n => `¡Colorea ${/^El /.test(n) ? "al " + n.slice(3) : "a " + n}!`,
        how: "Toca un espacio del dibujo para rellenarlo de color. Las líneas negras siempre se quedan negras.",
        howBrush: "Pinta con el dedo o con el ratón. Las líneas negras siempre se quedan negras.",
        fill: "Rellenar", brush: "Pincel", size: "Tamaño del pincel", sizes: ["Fino", "Mediano", "Grueso"], colours: "Colores", now: "Tu color",
        undo: "Deshacer", clear: "Borrar todo", back: "Otros héroes", guide: "guía de color", saved: "Guardado en este dispositivo",
        full: "Este navegador ya no tiene espacio, así que no se pudo guardar el dibujo. Se queda aquí hasta que cierres la página.",
        loading: "Preparando el dibujo...", fail: "¡Uy! El dibujo no se pudo cargar. Toca «Otros héroes» e inténtalo otra vez.",
        names: ["Rosa", "Morado", "Dorado", "Naranja", "Azul", "Verde", "Salmón", "Marrón", "Blanco", "Gris", "Azul noche", "Celeste"],
        facts: FACTS_ES, tip: "Consejo: toca el mismo espacio otra vez con otro color para cambiarlo. «Deshacer» quita tu último paso."
      }
    },
    init: () => ({hero: null, colour: 0, tool: "fill", size: 1}),
    render(ctx) {
      const {L, s, esc} = ctx;
      if (!s.hero || !KEYS.includes(s.hero)) {
        s.hero = null;
        const grid = KEYS.map(k => {
          const has = !!ctx.load(picKey(k), null);
          return `<button type="button" data-act="pick" data-v="${k}" aria-label="${esc(ctx.names[k])}${has ? ", " + esc(L.hasPic) : ""}">${ctx.hero(k, "hero")}<span>${esc(ctx.names[k])}</span>${has ? `<i aria-hidden="true">&#9733;</i>` : ""}</button>`;
        }).join("");
        return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p><h3 class="sub">${esc(L.pick)}</h3><div class="colpick">${grid}</div>`;
      }
      const k = s.hero, pal = LPQ.PALETTE, c = Math.max(0, Math.min(pal.length - 1, s.colour | 0));
      const sw = pal.map((hex, i) => `<button type="button" data-act="colour" data-v="${i}" style="background:${hex}" aria-pressed="${i === c}" aria-label="${esc(L.names[i])}" title="${esc(L.names[i])}"></button>`).join("");
      const tools = `<div class="seg" role="group"><button type="button" data-act="tool" data-v="fill" aria-pressed="${s.tool === "fill"}">${esc(L.fill)}</button><button type="button" data-act="tool" data-v="brush" aria-pressed="${s.tool === "brush"}">${esc(L.brush)}</button></div>`;
      const sizes = s.tool === "brush" ? `<div class="seg" role="group" aria-label="${esc(L.size)}">${L.sizes.map((n, i) => `<button type="button" data-act="size" data-v="${i}" aria-pressed="${s.size === i}">${esc(n)}</button>`).join("")}</div>` : "";
      return `<h2>${esc(L.colourX(ctx.names[k]))}</h2>
        <p class="lead">${esc(s.tool === "brush" ? L.howBrush : L.how)}</p>
        <div class="colbar">${tools}${sizes}</div>
        <div class="colbar"><div class="colsw" role="group" aria-label="${esc(L.colours)}">${sw}</div></div>
        <p class="muted"><span class="colnow" style="background:${pal[c]}"></span>${esc(L.now)}: ${esc(L.names[c])}</p>
        <div class="colwrap"><div class="colstage" data-hero="${k}" style="width:${layers[k] ? stageWidth(layers[k].w, layers[k].h) : stageWidth(552, 720)}"><canvas class="colpaint ${s.tool === "brush" ? "colbrush" : "colfill"}" width="552" height="720" aria-label="${esc(L.colourX(ctx.names[k]))}"></canvas><canvas class="collines" width="552" height="720" aria-hidden="true"></canvas></div></div>
        <p class="muted" data-colmsg aria-live="polite">${esc(saveFailed ? L.full : (layers[k] ? "" : L.loading))}</p>
        <div class="row"><button type="button" class="btn small" data-act="undo">${esc(L.undo)}</button><button type="button" class="btn small" data-act="clear">${esc(L.clear)}</button><button type="button" class="btn small go" data-act="back">${esc(L.back)}</button></div>
        <div class="tip colfact"><figure class="colguide">${ctx.hero(k, "hero")}<figcaption>${esc(L.guide)}</figcaption></figure><p><b>${esc(ctx.names[k])}:</b> ${esc(L.facts[k])}</p></div>
        <p class="muted">${esc(L.tip)}</p>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, v = el.dataset.v;
      if (act === "pick" && KEYS.includes(v)) { s.hero = v; saveFailed = false; dropOtherUndo(v); }
      else if (act === "back") s.hero = null;
      else if (act === "colour") { const i = +v; if (i >= 0 && i < LPQ.PALETTE.length) s.colour = i; }
      else if (act === "tool" && (v === "fill" || v === "brush")) s.tool = v;
      else if (act === "size") { const i = +v; if (i >= 0 && i < SIZES.length) s.size = i; }
      else if (act === "undo") { if (!undo(s.hero)) return false; }
      else if (act === "clear") { if (!clear(s.hero)) return false; }
      else return false;
    },
    mount(root, ctx) {
      const s = ctx.s, key = s.hero, stage = root.querySelector(".colstage");
      if (!stage || !key || !KEYS.includes(key)) return;
      // the browser objects come from the panel's own window, so the test can run this with a fake page
      const doc = root.ownerDocument || document, win = doc.defaultView || window;
      const cv = stage.querySelector(".colpaint"), lv = stage.querySelector(".collines"), g = cv.getContext("2d"), msg = root.querySelector("[data-colmsg]");
      const say = t => { if (msg) msg.textContent = t; };
      const alive = () => ctx.s.hero === key && root.isConnected !== false;
      const persist = () => {
        const Ly = layers[key]; if (!Ly) return;
        Ly.dirty = false;
        let url = "";
        try { url = cv.toDataURL("image/png"); } catch (e) { url = ""; }
        let ok = false;
        try { ctx.save(picKey(key), url); ok = !!url && ctx.load(picKey(key), null) === url; } catch (e) { ok = false; }
        saveFailed = !ok;
        say(ok ? ctx.L.saved : ctx.L.full);
      };
      const show = () => {
        const Ly = layers[key];
        if (cv.width !== Ly.w || cv.height !== Ly.h) { cv.width = lv.width = Ly.w; cv.height = lv.height = Ly.h; }
        if (stage.style) stage.style.width = stageWidth(Ly.w, Ly.h);
        g.putImageData(new win.ImageData(Ly.data, Ly.w, Ly.h), 0, 0);
        if (!Ly.lines) {
          const d = new Uint8ClampedArray(Ly.w * Ly.h * 4);
          for (let i = 0; i < Ly.mask.length; i++) if (Ly.mask[i]) d[i * 4 + 3] = 255;
          Ly.lines = d;
        }
        lv.getContext("2d").putImageData(new win.ImageData(Ly.lines, Ly.w, Ly.h), 0, 0);
      };
      const pos = e => {
        const r = cv.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height];
      };
      function bind() {
        const hex = LPQ.PALETTE[s.colour | 0] || LPQ.PALETTE[0];
        if (s.tool !== "brush") {
          cv.addEventListener("click", e => {
            const p = pos(e), Ly = layers[key];
            if (p && Ly && tapFill(key, p[0], p[1], hex)) { g.putImageData(new win.ImageData(Ly.data, Ly.w, Ly.h), 0, 0); persist(); }
          });
          return;
        }
        let drawing = false, last = null;
        const size = SIZES[s.size] || SIZES[1];
        const dab = (a, b) => {
          g.strokeStyle = g.fillStyle = hex; g.lineWidth = size; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
          if (a === b) { g.arc(a[0], a[1], size / 2, 0, Math.PI * 2); g.fill(); } else { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
        };
        cv.addEventListener("pointerdown", e => {
          if (e.isPrimary === false || drawing || !layers[key]) return;
          const p = pos(e); if (!p) return;
          if (e.preventDefault) e.preventDefault();
          drawing = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
          pushUndo(layers[key]); last = p; dab(last, last);
        });
        cv.addEventListener("pointermove", e => { if (!drawing || e.isPrimary === false) return; const p = pos(e); if (!p) return; dab(last, p); last = p; });
        const end = () => {
          if (!drawing) return; drawing = false;
          const Ly = layers[key]; if (!Ly) return;
          const im = g.getImageData(0, 0, Ly.w, Ly.h);
          stampLines(im.data, Ly.mask);
          Ly.data = new Uint8ClampedArray(im.data); g.putImageData(im, 0, 0); persist();
        };
        cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
      }
      const ready = () => {
        if (!alive() || !layers[key]) return;
        show();
        if (layers[key].dirty) persist();
        else say(saveFailed ? ctx.L.full : "");
        bind();
      };
      if (layers[key]) { ready(); return; }
      // load the line art once, even if the page re-renders (a colour tap) while it is still loading
      if (loading[key]) { loading[key].push(ready); return; }
      const waiting = loading[key] = [ready];
      const finish = Ly => {
        if (loading[key] !== waiting) return;
        delete loading[key];
        if (Ly) layers[key] = Ly;
        waiting.forEach(f => f());
      };
      const failed = () => {
        if (loading[key] === waiting) delete loading[key];
        if (alive()) say(ctx.L.fail);
      };
      const im = new win.Image();
      im.onload = () => {
        let Ly, og, w, h;
        try {
          w = im.naturalWidth; h = im.naturalHeight;
          const oc = doc.createElement("canvas");
          oc.width = w; oc.height = h;
          og = oc.getContext("2d");
          og.fillStyle = "#fff"; og.fillRect(0, 0, w, h); og.drawImage(im, 0, 0);
          const mask = makeMask(og.getImageData(0, 0, w, h).data, w, h);
          Ly = {w, h, mask, data: null, undo: [], dirty: false};
          Ly.data = blank(Ly);
        } catch (e) { failed(); return; }  // e.g. the page was opened as a file, so the browser will not let us read the picture
        const saved = ctx.load(picKey(key), null);
        if (typeof saved !== "string" || !saved.startsWith("data:image/")) { finish(Ly); return; }
        const sv = new win.Image();
        sv.onload = () => {
          try {
            og.fillStyle = "#fff"; og.fillRect(0, 0, w, h); og.drawImage(sv, 0, 0, w, h);
            const d = new Uint8ClampedArray(og.getImageData(0, 0, w, h).data); stampLines(d, Ly.mask); Ly.data = d;
          } catch (e) { /* keep the blank picture */ }
          finish(Ly);
        };
        sv.onerror = () => finish(Ly);
        sv.src = saved;
      };
      im.onerror = failed;
      im.src = `img/line/${key}.png`;
    },
    KEYS, floodFill, makeMask, stampLines, hexToRgba, tapFill, undo, clear, layers, loading
  });
})();
