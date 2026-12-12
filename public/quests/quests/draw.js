/* Invent Your Own Lightning Hero (book page "draw hero": page_draw_hero in generator/book.py).
   The four prompts from the book page are text boxes kept on this device with ctx.save, and the hero is
   drawn on a pad whose background is the book's template: a bolt at the top and a "21,000 sats" sign. */
(function () {
  const FIELDS = ["nym", "animal", "power", "goal"];
  const MAXLEN = 60;
  /* the book's bolt outline (BOLT in generator/book.py: x 0..1 across, y 0..1 upwards) */
  const BOLT = [[0.62, 1.0], [0.12, 0.42], [0.46, 0.42], [0.32, 0.0], [0.9, 0.6], [0.55, 0.6], [0.78, 1.0]];
  /* drawn like book.py's bolt(): width = 0.7 x height, centred on cx, top edge at top (svg y grows down) */
  const boltPath = (cx, top, h) => {
    const w = h * 0.7;
    return BOLT.map(([x, y], i) => `${i ? "L" : "M"}${Math.round(cx + x * w - w / 2)} ${Math.round(top + (1 - y) * h)}`).join(" ") + " Z";
  };
  /* cut to MAXLEN without leaving half an emoji behind */
  const cut = t => { let v = String(t || "").slice(0, MAXLEN); if (/[\uD800-\uDBFF]$/.test(v)) v = v.slice(0, -1); return v; };

  /* the pad's background: the book's bolt outline and the sats sign, as an SVG data URL */
  function template(ctx) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="700" viewBox="0 0 900 700">
<rect width="900" height="700" fill="#ffffff"/>
<path d="${boltPath(450, 48, 104)}" fill="none" stroke="#1E1630" stroke-width="5" stroke-linejoin="round"/>
<rect x="370" y="560" width="160" height="90" rx="14" fill="#ffffff" stroke="#1E1630" stroke-width="5"/>
<text x="450" y="606" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="32" fill="#1E1630">${ctx.num(21000)}</text>
<text x="450" y="636" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="22" fill="#1E1630">sats</text>
</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const vals = ctx => { const v = ctx.load("fields", {}); return v && typeof v === "object" ? v : {}; };

  function card(ctx) {
    const {L, esc} = ctx, v = vals(ctx);
    const rows = FIELDS.map((f, i) => {
      const t = String(v[f] || "").trim();
      return `<div class="dh-row"><span class="dh-k">${esc(L.labels[i])}</span><span class="dh-v${t ? "" : " muted"}">${esc(t || L.empty)}</span></div>`;
    }).join("");
    return `<div class="dh-card" aria-live="polite"><div class="dh-cardh">${esc(L.cardH)}</div>${rows}</div>`;
  }

  LPQ.register({
    id: "draw", group: "create", hero: "love", bolt: false,
    css: `.dh-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;margin:10px 0 14px}
.dh-field{min-width:0}
.dh-field label{display:block;font-weight:700;margin:0 0 4px}
.dh-line{display:flex;gap:8px;align-items:stretch}
.dh-line .txt{flex:1 1 auto;min-width:0;min-height:48px;box-sizing:border-box}
.dh-line .btn{flex:0 0 auto;min-width:48px;min-height:48px;padding:6px 10px}
.dh-card{border:3px solid var(--gold);background:var(--gold-soft);border-radius:16px;padding:10px 14px;margin:12px 0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
.dh-cardh{font-family:"Luckiest Guy",cursive;color:var(--purple);font-size:20px;margin-bottom:4px}
.dh-row{display:flex;flex-wrap:wrap;gap:4px 8px;padding:3px 0;border-top:1px dashed var(--line)}
.dh-cardh+.dh-row{border-top:0}
.dh-k{font-weight:700;min-width:0}
.dh-v{min-width:0}
.dh-list{margin:6px 0 10px;padding-left:22px}
.dh-clear{min-height:48px}`,
    text: {
      en: {
        title: "Invent Your Own Hero", sub: "Draw a brand-new Lightning hero",
        side: "Every hero in the story started as an idea. What will yours look like? I can't wait to meet them!",
        kind: "Character Design Challenge", h: "Invent Your Own Lightning Hero",
        lead: "Lightning Piggy escaped down a rabbit hole and found freedom. Invent a new hero for his story! Give it a lightning bolt, big friendly eyes and a sign that shows its sats.",
        warn: "Give your hero a made-up nym. Never write your own real name, school or address here. Everything stays on this device.",
        s1: "1. Think up your hero", s2: "2. Draw your hero", s3: "Your hero card",
        labels: ["My hero's nym", "What animal is it?", "Its superpower", "What is it saving sats for?"],
        ph: ["ZapTail21", "a fox", "super patience", "a new bike"],
        idea: "Give me an idea", ideaShort: "Idea",
        drawLead: "Draw your hero holding this sign! Try to give it:",
        checklist: ["a lightning bolt", "big friendly eyes", "the sign that shows its sats"],
        padLabel: "Drawing area for your hero",
        cardH: "My Lightning hero", empty: "(not yet)",
        tip: "Your words and drawing are saved only in this browser. Show them to a grown-up or a friend!",
        clear: "Clear my words",
        ideas: {
          nym: ["ZapTail21", "SparkHoof", "BoltBeak7", "GoldenZap", "ThunderPaws", "SatsStar42", "FlashWhisker", "NeonNibbles"],
          animal: ["a fox", "an owl", "a turtle", "a hedgehog", "an octopus", "a bee", "a dragon", "a koala"],
          power: ["super patience: it waits for the best things", "it never gives up", "it spots fake coins from far away",
                  "it runs as fast as lightning", "it glows in the dark to find the way", "it keeps secrets safe",
                  "it can count sats super fast", "it turns grumpy days into happy ones"],
          goal: ["a new bike", "a trip to the seaside", "a present for Grandma", "a football", "helping animals at the shelter",
                 "a telescope", "a tent for camping", "a big box of paints"]
        }
      },
      da: {
        title: "Opfind din egen helt", sub: "Tegn en helt ny Lightning-helt",
        side: "Alle helte i historien startede som en idé. Hvordan ser din ud? Jeg glæder mig til at møde den!",
        kind: "Karakterdesign-udfordringen", h: "Opfind din egen Lightning-helt",
        lead: "Lightning Piggy flygtede ned i et kaninhul og fandt friheden. Opfind en ny helt til hans historie! Giv den et lyn, store venlige øjne og et skilt, der viser dens sats.",
        warn: "Giv din helt et opdigtet nym. Skriv aldrig dit eget rigtige navn, din skole eller adresse her. Alt bliver på denne enhed.",
        s1: "1. Find på din helt", s2: "2. Tegn din helt", s3: "Dit heltekort",
        labels: ["Min helts nym", "Hvilket dyr er det?", "Dens superkraft", "Hvad sparer den sats op til?"],
        ph: ["ZapHale21", "en ræv", "supertålmodighed", "en ny cykel"],
        idea: "Giv mig en idé", ideaShort: "Idé",
        drawLead: "Tegn din helt, mens den holder skiltet! Prøv at give den:",
        checklist: ["et lyn", "store venlige øjne", "skiltet, der viser dens sats"],
        padLabel: "Tegneflade til din helt",
        cardH: "Min Lightning-helt", empty: "(ikke endnu)",
        tip: "Dine ord og din tegning gemmes kun i denne browser. Vis dem til en voksen eller en ven!",
        clear: "Ryd mine ord",
        ideas: {
          nym: ["ZapHale21", "GnistHov", "LynNæb7", "GuldZap", "TordenPote", "SatsStjerne42", "BlinkKnurhår", "NeonNips"],
          animal: ["en ræv", "en ugle", "en skildpadde", "et pindsvin", "en blæksprutte", "en bi", "en drage", "en koala"],
          power: ["supertålmodighed: den venter på de bedste ting", "den giver aldrig op", "den kan se falske mønter langt væk",
                  "den løber lige så hurtigt som lynet", "den lyser i mørket, så den kan finde vej", "den passer godt på hemmeligheder",
                  "den kan tælle sats lynhurtigt", "den gør sure dage til glade dage"],
          goal: ["en ny cykel", "en tur til stranden", "en gave til mormor", "en fodbold", "at hjælpe dyrene på internatet",
                 "en stjernekikkert", "et telt til camping", "en stor æske maling"]
        }
      },
      de: {
        title: "Erfinde deinen eigenen Helden", sub: "Mal einen ganz neuen Lightning-Helden",
        side: "Jeder Held in der Geschichte hat als Idee angefangen. Wie sieht deiner aus? Ich freue mich schon darauf, ihn kennenzulernen!",
        kind: "Figuren-Design-Challenge", h: "Erfinde deinen eigenen Helden",
        lead: "Lightning Piggy floh in einen Kaninchenbau und fand die Freiheit. Erfinde einen neuen Helden für seine Geschichte! Gib ihm einen Blitz, große freundliche Augen und ein Schild mit seinen Sats.",
        warn: "Gib deinem Helden einen ausgedachten Nym. Schreib hier nie deinen echten Namen, deine Schule oder deine Adresse hin. Alles bleibt auf diesem Gerät.",
        s1: "1. Denk dir deinen Helden aus", s2: "2. Mal deinen Helden", s3: "Deine Heldenkarte",
        labels: ["Nym meines Helden", "Welches Tier ist es?", "Seine Superkraft", "Wofür spart er Sats?"],
        ph: ["ZapSchwanz21", "ein Fuchs", "Supergeduld", "ein neues Fahrrad"],
        idea: "Gib mir eine Idee", ideaShort: "Idee",
        drawLead: "Mal deinen Helden mit diesem Schild! Vergiss dabei nicht:",
        checklist: ["einen Blitz", "große freundliche Augen", "das Schild mit seinen Sats"],
        padLabel: "Malfläche für deinen Helden",
        cardH: "Mein Lightning-Held", empty: "(noch nicht)",
        tip: "Deine Antworten und dein Bild werden nur in diesem Browser gespeichert. Zeig sie einem Erwachsenen oder deinen Freunden!",
        clear: "Meine Antworten löschen",
        ideas: {
          nym: ["ZapSchwanz21", "FunkenHuf", "BlitzSchnabel7", "GoldZap", "DonnerPfote", "SatsStern42", "SchnurrBlitz", "NeonNascher"],
          animal: ["ein Fuchs", "eine Eule", "eine Schildkröte", "ein Igel", "ein Krake", "eine Biene", "ein Drache", "ein Koala"],
          power: ["Supergeduld: er wartet in Ruhe auf das Beste", "er gibt niemals auf", "er erkennt falsche Münzen von Weitem",
                  "er rennt so schnell wie der Blitz", "er leuchtet im Dunkeln und findet so den Weg", "er hütet Geheimnisse gut",
                  "er kann blitzschnell Sats zählen", "er macht aus schlechter Laune gute Laune"],
          goal: ["ein neues Fahrrad", "ein Ausflug ans Meer", "ein Geschenk für Oma", "ein Fußball", "Futter für die Tiere im Tierheim",
                 "ein Teleskop", "ein Zelt zum Campen", "ein großer Malkasten"]
        }
      },
      es: {
        title: "Inventa tu propio héroe", sub: "Dibuja un héroe Lightning totalmente nuevo",
        side: "Todos los héroes de la historia empezaron siendo una idea. ¿Cómo será el tuyo? ¡Tengo muchas ganas de conocerlo!",
        kind: "Reto de diseño de personajes", h: "Inventa tu propio héroe Lightning",
        lead: "Lightning Piggy escapó por una madriguera y encontró la libertad. ¡Inventa un nuevo héroe para su historia! Ponle un rayo, unos ojos grandes y simpáticos y un cartel con sus sats.",
        warn: "Ponle a tu héroe un nym inventado. Nunca escribas aquí tu nombre real, tu escuela ni tu dirección. Todo se queda en este dispositivo.",
        s1: "1. Imagina a tu héroe", s2: "2. Dibuja a tu héroe", s3: "Tu tarjeta de héroe",
        labels: ["El nym de mi héroe", "¿Qué animal es?", "Su superpoder", "¿Para qué ahorra sats?"],
        ph: ["ZapCola21", "un zorro", "superpaciencia", "una bici nueva"],
        idea: "Dame una idea", ideaShort: "Idea",
        drawLead: "¡Dibuja a tu héroe con este cartel! Intenta que tenga:",
        checklist: ["un rayo", "unos ojos grandes y simpáticos", "el cartel con sus sats"],
        padLabel: "Zona de dibujo para tu héroe",
        cardH: "Mi héroe Lightning", empty: "(todavía no)",
        tip: "Tus respuestas y tu dibujo solo se guardan en este navegador. ¡Enséñaselos a un adulto o a tus amigos!",
        clear: "Borrar mis respuestas",
        ideas: {
          nym: ["ZapCola21", "CascoChispa", "RayoPico7", "ZapDorado", "PataTrueno", "EstrellaSats42", "BigoteVeloz", "NeonMordisco"],
          animal: ["un zorro", "un búho", "una tortuga", "un erizo", "un pulpo", "una abeja", "un dragón", "un koala"],
          power: ["superpaciencia: espera con calma lo mejor", "nunca se rinde", "descubre monedas falsas desde muy lejos",
                  "corre tan rápido como un rayo", "brilla en la oscuridad para encontrar el camino", "guarda bien los secretos",
                  "cuenta sats rapidísimo", "convierte el mal humor en alegría"],
          goal: ["una bici nueva", "un viaje a la playa", "un regalo para la abuela", "un balón de fútbol", "comida para los animales del refugio",
                 "un telescopio", "una tienda de campaña", "una caja grande de pinturas"]
        }
      }
    },
    FIELDS, MAXLEN, BOLT, boltPath, template,
    init: () => ({start: Math.floor(Math.random() * 8), n: {nym: 0, animal: 0, power: 0, goal: 0}}),
    /* the next idea for a field, never the same as what is already in the box */
    nextIdea(f, ctx) {
      const s = ctx.s, list = ctx.L.ideas[f], cur = String(vals(ctx)[f] || "");
      if (!s.n || typeof s.n !== "object") s.n = {};
      let pick = cur;
      for (let tries = 0; tries < list.length && pick === cur; tries++) {
        s.n[f] = (s.n[f] || 0) + 1;
        pick = list[((s.start || 0) + s.n[f]) % list.length];
      }
      return pick;
    },
    render(ctx) {
      const {L, esc} = ctx, v = vals(ctx);
      const fields = FIELDS.map((f, i) => `<div class="dh-field">
        <label for="dh-${f}">${esc(L.labels[i])}</label>
        <div class="dh-line"><input class="txt" id="dh-${f}" data-f="${f}" type="text" maxlength="${MAXLEN}" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="${esc(L.ph[i])}" value="${esc(v[f] || "")}">
        <button type="button" class="btn small" id="dh-idea-${f}" data-act="idea" data-f="${f}" data-focus="#dh-idea-${f}" aria-label="${esc(L.idea)}: ${esc(L.labels[i])}" title="${esc(L.idea)}">${esc(L.ideaShort)}</button></div></div>`).join("");
      return `<h2>${esc(L.h)}</h2><p class="muted">${esc(L.kind)}</p><p class="lead">${esc(L.lead)}</p>
        <p class="warn">${esc(L.warn)}</p>
        <h3 class="sub">${esc(L.s1)}</h3><div class="dh-fields">${fields}</div>
        <h3 class="sub">${esc(L.s2)}</h3><p>${esc(L.drawLead)}</p>
        <ul class="dh-list">${L.checklist.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
        ${ctx.pad("hero", {w: 900, h: 700, bg: template(ctx), label: L.padLabel})}
        <h3 class="sub">${esc(L.s3)}</h3>${card(ctx)}
        <div class="row"><button type="button" class="btn small dh-clear" data-act="clear">${esc(L.clear)}</button></div>
        <p class="tip">${esc(L.tip)}</p>`;
    },
    click(act, el, ctx) {
      if (act === "clear") { ctx.save("fields", {}); ctx.reset(); return; }
      if (act !== "idea") return false;
      const f = el.dataset.f;
      if (!FIELDS.includes(f)) return false;
      const v = vals(ctx);
      v[f] = this.nextIdea(f, ctx);
      ctx.save("fields", v);
    },
    input(el, ctx) {
      const f = el.dataset && el.dataset.f;
      if (!FIELDS.includes(f)) return;
      const val = cut(el.value);
      if (el.value !== val) el.value = val;
      const v = vals(ctx);
      v[f] = val;
      ctx.save("fields", v);
      const root = el.closest && el.closest(".panel");
      const c = root && root.querySelector(".dh-card");
      if (c) c.outerHTML = card(ctx);
    }
  });
})();
