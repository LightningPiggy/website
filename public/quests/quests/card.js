/* Design a Wallet Card (book page "Design a Wallet Card"): pick one of the app's card designs or draw your own,
   then give it a nym. The finished card is kept on this device only (ctx.save). No bolt: this is a create quest. */
(function () {
  // Same order and colours as CARD_ART / CARD_GRAD in generator/book.py
  const DESIGNS = [
    {k: "bee", img: "img/card/lightning-bee.webp", grad: ["#FFB300", "#FF6F00"]},
    {k: "whale", img: "img/card/lightning-whale.webp", grad: ["#00B4DB", "#0083B0"]},
    {k: "owl", img: "img/card/wise-owl.webp", grad: ["#3A2D8F", "#1B1446"]},
    {k: "cat", img: "img/card/lightning-cat.webp", grad: ["#FF2D95", "#9B40FF"]}
  ];
  // backgrounds for a card you draw yourself: the four card colours, plus plain white
  const GRADS = DESIGNS.map(d => d.grad).concat([["#FFFFFF", "#FFFFFF"]]);
  const MAXLEN = 20;
  const looksPersonal = name => /@/.test(name) || /\d{5,}/.test(name.replace(/[\s.\-]/g, "")) || /https?:|www\./i.test(name);
  // colour + animal + lucky number, as in the book; Spanish puts the colour after the animal (PanteraRosa21)
  const ANIMAL_FIRST = ["es"];
  const makeNym = (L, seed, lang) => {
    const r = LPQ.rng(seed * 7919 + 13);
    const c = L.colours[Math.floor(r() * L.colours.length)], a = L.animals[Math.floor(r() * L.animals.length)];
    return (ANIMAL_FIRST.includes(lang) ? a + c : c + a) + (1 + Math.floor(r() * 99));
  };
  const bgUrl = gi => {
    const [a, b] = GRADS[gi];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="400" viewBox="0 0 720 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="720" height="400" fill="url(#g)"/></svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
  };
  const gradCss = g => `background:linear-gradient(135deg,${g[0]},${g[1]})`;

  LPQ.register({
    id: "card", group: "create", hero: "toby", bolt: false,
    css: `.cwpick{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:10px;margin:8px 0 6px}
.cwpick button{display:flex;flex-direction:column;align-items:stretch;gap:6px;border:3px solid var(--line);border-radius:16px;background:var(--panel);color:var(--ink);padding:6px;min-height:44px;font-weight:700;font-size:15px;line-height:1.2;text-align:center}
.cwpick button[aria-pressed="true"]{border-color:var(--pink);outline:3px solid var(--pink);background:var(--pink-soft)}
.cardw{display:block;position:relative;aspect-ratio:360/200;border-radius:16px;overflow:hidden;container-type:inline-size;color:#fff;width:100%;max-width:520px;box-shadow:0 4px 0 var(--line)}
.cardw img{position:absolute;right:-4%;bottom:0;height:100%;width:auto;max-width:72%;object-fit:contain;object-position:right bottom}
.cardw.own{background:var(--panel);border:3px dashed var(--line);box-shadow:none;color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700}
.cwtx{position:absolute;left:5cqw;top:5cqw;max-width:58cqw;text-shadow:0 2px 3px rgba(0,0,0,.45);pointer-events:none;color:#fff}
.cwtx.dark{color:#1e1630;text-shadow:none}
.cwn{font-weight:700;font-size:16px;font-size:6cqw;line-height:1.1;overflow-wrap:anywhere}
.cwb{font-family:"Luckiest Guy",cursive;font-size:24px;font-size:9cqw;line-height:1.1;margin-top:1cqw}
.cwpick .cwtx{display:none}
.cwpad{position:relative;container-type:inline-size;max-width:720px}
.cwpad .cwtx{top:calc(13px + 5cqw)}
.cwbg{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}
.cwbg button{width:48px;height:48px;border-radius:12px;border:3px solid var(--line);padding:0}
.cwbg button[aria-pressed="true"]{outline:4px solid var(--pink);outline-offset:2px}
.cwname{max-width:420px}`,
    text: {
      en: {
        title: "Wallet Card", sub: "Design your own wallet card", side: "Toby is ready for an adventure! He thinks every wallet deserves a card as bold as its owner.",
        h: "Design a Wallet Card",
        lead: "In the Lightning Piggy phone app, every wallet gets its own card design, like the Bee, the Whale and the Wise Owl. Now it's your turn to be the designer!",
        s1: "1. Pick a card", s2: "2. Give your card a name", s3: "3. Your card",
        names: ["The Bee", "The Whale", "The Wise Owl", "The Cat"], own: "Draw my own",
        nameLabel: "Card name", namePh: "My Wallet",
        nymTip: "A nym is a made-up name for the internet: no real name needed! Nym idea: colour + animal + lucky number, like PinkPanther21.",
        idea: "Give me a nym idea", useNym: "Use my nym",
        colours: ["Pink", "Gold", "Purple", "Blue", "Green", "Orange", "Silver", "Red"],
        animals: ["Panther", "Piggy", "Owl", "Whale", "Bee", "Cat", "Llama", "Lion", "Penguin", "Squirrel"],
        bgHead: "Card colour", bgNames: ["Sunny", "Ocean", "Night", "Candy", "White"],
        rules: "Designer rules: put your character on the RIGHT, so the balance on the left is easy to read. Use bold black outlines, big eyes and lots of colourful paint splatters!",
        padLabel: "Draw your wallet card here",
        padNote: "Each card colour has its own drawing. Clear starts again on a clean card.",
        balance: "sats",
        finish: "My card is ready!",
        noName: "Your card needs a name first.", noNameWhy: "Type a nym in the box, or tap the nym idea button.",
        personal: "That looks a bit too personal.", personalWhy: "It looks like an email, a phone number or a web address. Cards only need a nym, so pick a made-up name instead.",
        ready: "What a great card!", readyWhy: "Your card is saved on this device only. Nobody else can see it.",
        edit: "Change my card", again: "Start a new card",
        aboutH: "What does a wallet card do?",
        about: "In the app, the card is the picture on the front of a wallet. It shows the wallet's name and how many sats are inside, so you can tell your wallets apart at a glance.",
        safe: "Showing your card design to friends is fine. But the card is not the key to your sats! A wallet's secret words (the seed phrase) never go on a card, in a drawing, or anywhere online. Keep them safe with a grown-up you trust."
      },
      da: {
        title: "Tegnebogskort", sub: "Design dit eget tegnebogskort", side: "Toby er klar til eventyr! Han synes, at hver tegnebog fortjener et kort, der er lige så sejt som ejeren.",
        h: "Design et tegnebogskort",
        lead: "I Lightning Piggy-appen får hver tegnebog sit eget kortdesign, fx Bien, Hvalen og Den Kloge Ugle. Nu er det din tur til at være designer!",
        s1: "1. Vælg et kort", s2: "2. Giv dit kort et navn", s3: "3. Dit kort",
        names: ["Bien", "Hvalen", "Den Kloge Ugle", "Katten"], own: "Tegn mit eget",
        nameLabel: "Kortets navn", namePh: "Min tegnebog",
        nymTip: "Et nym er et opdigtet navn til internettet: intet rigtigt navn nødvendigt! Nym-idé: farve + dyr + lykketal, fx LyserødPanter21.",
        idea: "Giv mig en nym-idé", useNym: "Brug mit nym",
        colours: ["Lyserød", "Guld", "Lilla", "Blå", "Grøn", "Orange", "Sølv", "Rød"],
        animals: ["Panter", "Gris", "Ugle", "Hval", "Bi", "Kat", "Lama", "Løve", "Pingvin", "Egern"],
        bgHead: "Kortets farve", bgNames: ["Sol", "Hav", "Nat", "Slik", "Hvid"],
        rules: "Designerregler: sæt din figur til HØJRE, så beløbet til venstre er let at læse. Brug tykke sorte konturer, store øjne og masser af farverige malingsklatter!",
        padLabel: "Tegn dit tegnebogskort her",
        padNote: "Hver kortfarve har sin egen tegning. Ryd starter forfra på et rent kort.",
        balance: "sats",
        finish: "Mit kort er færdigt!",
        noName: "Dit kort skal have et navn først.", noNameWhy: "Skriv et nym i feltet, eller tryk på knappen med nym-idéer.",
        personal: "Det ser lidt for personligt ud.", personalWhy: "Det ligner en e-mail, et telefonnummer eller en hjemmeside. Et kort skal kun have et nym, så vælg et opdigtet navn i stedet.",
        ready: "Sikke et flot kort!", readyWhy: "Dit kort er kun gemt på denne enhed. Ingen andre kan se det.",
        edit: "Ret mit kort", again: "Lav et nyt kort",
        aboutH: "Hvad gør et tegnebogskort?",
        about: "I appen er kortet billedet på forsiden af en tegnebog. Det viser tegnebogens navn, og hvor mange sats der er i den, så du hurtigt kan kende dine tegnebøger fra hinanden.",
        safe: "Det er helt fint at vise dine venner dit kortdesign. Men kortet er ikke nøglen til dine sats! En tegnebogs hemmelige ord (seed-frasen) kommer aldrig på et kort, på en tegning eller på nettet. Pas godt på dem sammen med en voksen, du stoler på."
      },
      de: {
        title: "Wallet-Karte", sub: "Gestalte deine eigene Wallet-Karte", side: "Toby ist bereit für ein Abenteuer! Er findet, jede Wallet verdient eine Karte, die so mutig ist wie ihr Besitzer.",
        h: "Gestalte eine Wallet-Karte",
        lead: "In der Lightning Piggy-App hat jede Wallet ihr eigenes Kartendesign, zum Beispiel die Biene, den Wal und die Weise Eule. Jetzt bist du der Designer!",
        s1: "1. Wähle eine Karte", s2: "2. Gib deiner Karte einen Namen", s3: "3. Deine Karte",
        names: ["Die Biene", "Der Wal", "Die Weise Eule", "Die Katze"], own: "Selbst malen",
        nameLabel: "Name der Karte", namePh: "Meine Wallet",
        nymTip: "Ein Nym ist ein erfundener Name fürs Internet, kein echter Name! Nym-Idee: Farbe + Tier + Glückszahl, z. B. PinkPanther21.",
        idea: "Gib mir eine Nym-Idee", useNym: "Meinen Nym verwenden",
        colours: ["Pink", "Gold", "Lila", "Blau", "Grün", "Orange", "Silber", "Rot"],
        animals: ["Panther", "Schweinchen", "Eule", "Wal", "Biene", "Katze", "Lama", "Löwe", "Pinguin", "Eichhörnchen"],
        bgHead: "Kartenfarbe", bgNames: ["Sonne", "Ozean", "Nacht", "Bonbon", "Weiß"],
        rules: "Designer-Regeln: Setz deine Figur nach RECHTS, damit man den Betrag links gut lesen kann. Nimm dicke schwarze Umrisse, große Augen und viele bunte Farbkleckse!",
        padLabel: "Mal hier deine Wallet-Karte",
        padNote: "Jede Kartenfarbe hat ihre eigene Zeichnung. Mit Löschen fängst du auf einer leeren Karte neu an.",
        balance: "Sats",
        finish: "Meine Karte ist fertig!",
        noName: "Deine Karte braucht zuerst einen Namen.", noNameWhy: "Schreib einen Nym in das Feld oder tippe auf den Knopf für eine Nym-Idee.",
        personal: "Das sieht ein bisschen zu persönlich aus.", personalWhy: "Es sieht aus wie eine E-Mail-Adresse, eine Telefonnummer oder eine Internetadresse. Eine Karte braucht nur einen Nym, also nimm lieber einen erfundenen Namen.",
        ready: "Was für eine tolle Karte!", readyWhy: "Deine Karte ist nur auf diesem Gerät gespeichert. Niemand sonst kann sie sehen.",
        edit: "Meine Karte ändern", again: "Neue Karte gestalten",
        aboutH: "Wofür ist eine Wallet-Karte da?",
        about: "In der App ist die Karte das Bild vorne auf einer Wallet. Sie zeigt den Namen der Wallet und wie viele Sats darin sind. So kannst du deine Wallets auf einen Blick auseinanderhalten.",
        safe: "Du darfst deinen Freunden dein Kartendesign gern zeigen. Aber die Karte ist nicht der Schlüssel zu deinen Sats! Die geheimen Wörter einer Wallet (die Seed-Phrase) kommen nie auf eine Karte, auf eine Zeichnung oder ins Internet. Bewahre sie zusammen mit einem Erwachsenen, dem du vertraust, sicher auf."
      },
      es: {
        title: "Tarjeta de monedero", sub: "Diseña tu propia tarjeta de monedero", side: "¡Toby está listo para la aventura! Cree que cada monedero merece una tarjeta tan atrevida como su dueño.",
        h: "Diseña una tarjeta de monedero",
        lead: "En la app de Lightning Piggy, cada monedero tiene su propia tarjeta, como la Abeja, la Ballena y el Búho Sabio. ¡Ahora te toca a ti ser el diseñador!",
        s1: "1. Elige una tarjeta", s2: "2. Ponle un nombre a tu tarjeta", s3: "3. Tu tarjeta",
        names: ["La Abeja", "La Ballena", "El Búho Sabio", "El Gato"], own: "Dibujar la mía",
        nameLabel: "Nombre de la tarjeta", namePh: "Mi monedero",
        nymTip: "Un nym es un nombre inventado para internet, ¡no tu nombre real! Idea de nym: color + animal + número de la suerte, como PanteraRosa21.",
        idea: "Dame una idea de nym", useNym: "Usar mi nym",
        // in Spanish the colour comes after the animal (PanteraRosa21); these colour words never change with gender
        colours: ["Rosa", "Oro", "Lila", "Azul", "Verde", "Naranja", "Plata", "Rubí"],
        animals: ["Pantera", "Cerdito", "Búho", "Ballena", "Abeja", "Gato", "Llama", "León", "Pingüino", "Ardilla"],
        bgHead: "Color de la tarjeta", bgNames: ["Sol", "Océano", "Noche", "Caramelo", "Blanco"],
        rules: "Reglas de diseño: pon tu personaje a la DERECHA, para que el saldo de la izquierda se lea bien. ¡Usa contornos negros gruesos, ojos grandes y muchas manchas de pintura de colores!",
        padLabel: "Dibuja aquí tu tarjeta de monedero",
        padNote: "Cada color de tarjeta tiene su propio dibujo. Con Borrar empiezas de nuevo en una tarjeta limpia.",
        balance: "sats",
        finish: "¡Mi tarjeta está lista!",
        noName: "Primero, tu tarjeta necesita un nombre.", noNameWhy: "Escribe un nym en el recuadro o toca el botón de ideas de nym.",
        personal: "Eso parece demasiado personal.", personalWhy: "Parece un correo electrónico, un número de teléfono o una dirección web. Una tarjeta solo necesita un nym, así que elige un nombre inventado.",
        ready: "¡Qué tarjeta tan genial!", readyWhy: "Tu tarjeta solo está guardada en este dispositivo. Nadie más puede verla.",
        edit: "Cambiar mi tarjeta", again: "Hacer una tarjeta nueva",
        aboutH: "¿Para qué sirve una tarjeta de monedero?",
        about: "En la app, la tarjeta es la imagen que se ve en la parte de delante de un monedero. Muestra el nombre del monedero y cuántos sats tiene dentro, para que distingas tus monederos de un vistazo.",
        safe: "Puedes mostrarles el diseño de tu tarjeta a tus amigos sin problema. ¡Pero la tarjeta no es la clave de tus sats! Las palabras secretas de un monedero (la frase semilla) nunca van en una tarjeta, en un dibujo ni en internet. Guárdalas bien con un adulto de confianza."
      }
    },
    init(ctx) {
      const saved = ctx.load("card", null);
      const s = {pick: null, grad: 0, name: "", seed: 1, warn: "", finished: false};
      if (saved && (saved.pick === "own" || DESIGNS.some(d => d.k === saved.pick))) {
        s.pick = saved.pick; s.grad = Math.min(Math.max(+saved.grad || 0, 0), GRADS.length - 1);
        s.name = String(saved.name || "").slice(0, MAXLEN); s.finished = !!s.name.trim();
      }
      return s;
    },
    // the card face text (name + balance) laid over the card art or the drawing pad
    face(ctx, dark) {
      const {s, L, esc} = ctx;
      return `<div class="cwtx${dark ? " dark" : ""}"><div class="cwn">${esc(s.name.trim() || L.namePh)}</div><div class="cwb">${esc(ctx.num(21000))} ${esc(L.balance)}</div></div>`;
    },
    preview(ctx) {
      const s = ctx.s, d = DESIGNS.find(x => x.k === s.pick);
      if (d) return `<div class="cardw" style="${gradCss(d.grad)}">${ctx.img(d.img, ctx.L.names[DESIGNS.indexOf(d)])}${this.face(ctx)}</div>`;
      return `<div class="cwpad">${ctx.pad("own-" + s.grad, {w: 720, h: 400, bg: bgUrl(s.grad), label: ctx.L.padLabel})}${this.face(ctx, s.grad === GRADS.length - 1)}</div>`;
    },
    render(ctx) {
      const {L, G, s, esc} = ctx;
      let h = `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>`;
      if (s.finished) {
        h += this.preview(ctx) + ctx.fb(true, L.ready, L.readyWhy)
          + `<div class="row"><button class="btn" data-act="edit">${esc(L.edit)}</button><button class="btn" data-act="again">${esc(L.again)}</button></div>`;
      } else {
        h += `<h3 class="sub">${esc(L.s1)}</h3><div class="cwpick">`
          + DESIGNS.map((d, i) => `<button type="button" data-act="pick" data-v="${d.k}" aria-pressed="${s.pick === d.k}"><span class="cardw" style="${gradCss(d.grad)}">${ctx.img(d.img, "")}</span>${esc(L.names[i])}</button>`).join("")
          + `<button type="button" data-act="pick" data-v="own" aria-pressed="${s.pick === "own"}"><span class="cardw own" aria-hidden="true">+</span>${esc(L.own)}</button></div>`;
        if (s.pick) {
          const nym = (ctx.nym() || "").trim();
          h += `<h3 class="sub">${esc(L.s2)}</h3><label class="muted" for="cw-name">${esc(L.nameLabel)}</label>
            <input id="cw-name" class="txt cwname" data-in="name" maxlength="${MAXLEN}" autocomplete="off" spellcheck="false" placeholder="${esc(L.namePh)}" value="${esc(s.name)}">
            <p class="muted">${esc(L.nymTip)}</p>
            <div class="row"><button class="btn small" data-act="idea">${esc(L.idea)}</button>${nym ? `<button class="btn small" data-act="nym">${esc(L.useNym)}</button>` : ""}</div>
            <h3 class="sub">${esc(L.s3)}</h3>`;
          if (s.pick === "own") {
            h += `<p class="tip">${esc(L.rules)}</p><p class="muted">${esc(L.bgHead)}</p><div class="cwbg">`
              + GRADS.map((g, i) => `<button type="button" data-act="grad" data-v="${i}" style="${gradCss(g)}" aria-pressed="${s.grad === i}" aria-label="${esc(L.bgNames[i])}" title="${esc(L.bgNames[i])}"></button>`).join("")
              + `</div>${this.preview(ctx)}<p class="muted">${esc(L.padNote)}</p>`;
          } else h += this.preview(ctx);
          if (s.warn === "empty") h += ctx.fb(false, L.noName, L.noNameWhy);
          if (s.warn === "personal") h += ctx.fb(false, L.personal, L.personalWhy);
          h += `<div class="row" style="margin-top:12px"><button class="btn go" data-act="finish">${esc(L.finish)}</button></div>`;
        }
      }
      h += `<h3 class="sub">${esc(L.aboutH)}</h3><p>${esc(L.about)}</p><p class="warn">${esc(L.safe)}</p>`;
      return h;
    },
    click(act, el, ctx) {
      const s = ctx.s, L = ctx.L, v = el.dataset.v;
      if (act === "pick") { if (v === "own" || DESIGNS.some(d => d.k === v)) { s.pick = v; s.warn = ""; } }
      else if (act === "grad") { const g = +v; if (g >= 0 && g < GRADS.length) s.grad = g; }
      else if (act === "idea") { s.name = makeNym(L, s.seed++, ctx.lang); s.warn = ""; }
      else if (act === "nym") { s.name = (ctx.nym() || "").trim().slice(0, MAXLEN); s.warn = ""; }
      else if (act === "finish") {
        const n = s.name.trim();
        if (!s.pick) return false;
        if (!n) s.warn = "empty";
        else if (looksPersonal(n)) s.warn = "personal";
        else { s.warn = ""; s.finished = true; ctx.save("card", {pick: s.pick, grad: s.grad, name: n}); }
      }
      else if (act === "edit") s.finished = false;
      else if (act === "again") { s.finished = false; s.pick = null; s.name = ""; s.grad = 0; s.warn = ""; }
      else return false;
    },
    input(el, ctx) {
      if (el.dataset.in !== "name") return;
      const s = ctx.s;
      s.name = String(el.value || "").slice(0, MAXLEN);
      const panel = el.closest && el.closest(".panel");
      if (panel) panel.querySelectorAll(".cwn").forEach(n => { n.textContent = s.name.trim() || ctx.L.namePh; });
      if (s.warn) { s.warn = ""; if (panel) panel.querySelectorAll(".feedback.bad").forEach(f => f.remove()); }
    },
    DESIGNS, GRADS, looksPersonal, makeNym, bgUrl, MAXLEN, ANIMAL_FIRST
  });
})();
