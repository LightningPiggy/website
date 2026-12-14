/* Satoshi's Secret Codes (book page "Satoshi's Secret Codes"): number code, shift code, make your own */
(function () {
  const shift = (s, k) => s.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 + k + 26) % 26 + 65));
  LPQ.register({
    id: "codes", group: "bitcoin", hero: "satoshi",
    css: `.key{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:4px;margin:10px 0 16px}
.key div{background:var(--soft);border-radius:6px;text-align:center;font-weight:700;font-size:15px;padding:3px 0;line-height:1.2}
.key div small{display:block;font-weight:400;font-size:13px;color:var(--purple)}
.shiftkey{display:grid;grid-template-columns:repeat(26,minmax(0,1fr));gap:2px;margin:10px 0 16px;font-size:13px;font-weight:700;text-align:center}
.shiftkey div{background:var(--gold-soft);border-radius:4px;padding:2px 0;line-height:1.3}
.shiftkey div span{display:block;color:var(--purple)}
.codeline{display:flex;flex-wrap:wrap;gap:6px 16px;margin:8px 0 6px}
.cword{display:flex;gap:4px}
.ccell{display:flex;flex-direction:column;align-items:center;gap:2px}
.ccell small{font-weight:700;color:var(--purple);font-size:14px;line-height:1}
.ccell input{width:36px;height:44px;text-align:center;font-weight:700;font-size:20px;text-transform:uppercase;border:2px solid var(--line);border-radius:8px;background:var(--panel);padding:0}
.ccell input.ok{background:var(--good-bg);border-color:var(--good);color:var(--good)}
.comma{align-self:flex-end;font-weight:700;font-size:22px;margin-left:-12px}
.codebox{border-top:2px dashed var(--line);margin-top:22px;padding-top:6px}
.make{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end}
.make label{font-size:15px;font-weight:700;display:block;margin-bottom:4px}
.make input[type=range]{width:160px;accent-color:var(--pink)}
.out{font-weight:700;font-size:20px;letter-spacing:.06em;background:var(--gold-soft);border-radius:12px;padding:10px 14px;margin:10px 0;overflow-wrap:anywhere;min-height:48px}
@media(max-width:600px){.key{grid-template-columns:repeat(7,minmax(0,1fr))}.shiftkey{grid-template-columns:repeat(13,minmax(0,1fr))}.make{grid-template-columns:minmax(0,1fr)}}`,
    text: {
      en: {
        title: "Secret Codes", sub: "Crack Satoshi's codes", side: "Satoshi the owl loves codes. Crack them to read the secret messages!",
        h: "Satoshi's Secret Codes", lead: "Type a letter in each box. The boxes turn green when you get a letter right.",
        c1: "Code 1: number code", c1Lead: "Each number is a letter: A = 1, B = 2, C = 3...",
        c2: "Code 2: shift code", c2Lead: "Cypherpunks use secret codes (cryptography) to keep messages private. Satoshi moved every letter 3 steps forward (A became D). Find each code letter in the top row; the real letter is underneath.",
        msg1: "SAVE YOUR SATS", msg2: "NOT YOUR KEYS, NOT YOUR COINS",
        m1: "Saving sats now means more for later!", m2: "If someone else holds the keys to your bitcoin, they control it. Holding your own keys keeps your coins truly yours.",
        solved: "Cracked it!", make: "Make your own secret code", makeLead: "Write a message for a friend, pick how many steps to shift, and send them the code. Tell them the number of steps in person!",
        makeMsg: "Your message", steps: "Steps", copy: "Copy", copied: "Copied!", demo: "MEET ME AT THE RABBIT HOLE",
        fact: "Did you know? The very first bitcoin payment was sent by Satoshi Nakamoto to a cypherpunk called Hal Finney, in January 2009. Can you guess who Hal the panther is named after?"
      },
      da: {
        title: "Hemmelige koder", sub: "Knæk Satoshis koder", side: "Uglen Satoshi elsker koder. Knæk dem, og læs de hemmelige beskeder!",
        h: "Satoshis hemmelige koder", lead: "Skriv et bogstav i hvert felt. Felterne bliver grønne, når du rammer rigtigt.",
        c1: "Kode 1: talkode", c1Lead: "Hvert tal er et bogstav: A = 1, B = 2, C = 3...",
        c2: "Kode 2: skiftekode", c2Lead: "Cypherpunks bruger hemmelige koder (kryptografi) til at holde beskeder private. Satoshi har flyttet hvert bogstav 3 pladser frem (A blev til D). Find kodebogstavet i den øverste række; det rigtige bogstav står nedenunder.",
        msg1: "SPAR DINE SATS", msg2: "STOL IKKE, TJEK SELV",
        m1: "At spare sats nu betyder mere til senere!", m2: "Stol ikke bare på andre, men tjek selv efter. Bitcoinere kalder det \"Don't trust, verify\".",
        solved: "Knækket!", make: "Lav din egen hemmelige kode", makeLead: "Skriv en besked til en ven, vælg hvor mange pladser der skal skiftes, og send koden. Fortæl tallet ansigt til ansigt!",
        makeMsg: "Din besked", steps: "Pladser", copy: "Kopiér", copied: "Kopieret!", demo: "VI SES VED KANINHULLET",
        fact: "Vidste du det? Den allerførste bitcoin-betaling blev sendt af Satoshi Nakamoto til en cypherpunk ved navn Hal Finney i januar 2009. Kan du gætte, hvem panteren Hal er opkaldt efter?"
      },
      de: {
        title: "Geheimcodes", sub: "Knack Satoshis Codes", side: "Die Eule Satoshi liebt Codes. Knack sie und lies die geheimen Botschaften!",
        h: "Satoshis Geheimcodes", lead: "Schreib einen Buchstaben in jedes Kästchen. Die Kästchen werden grün, wenn ein Buchstabe stimmt.",
        c1: "Code 1: Zahlencode", c1Lead: "Jede Zahl ist ein Buchstabe: A = 1, B = 2, C = 3...",
        c2: "Code 2: Schiebecode", c2Lead: "Cypherpunks schützen Nachrichten mit Geheimcodes (Kryptografie). Satoshi hat jeden Buchstaben 3 Schritte nach vorn geschoben (aus A wurde D). Such jeden Code-Buchstaben in der oberen Reihe; der echte Buchstabe steht darunter.",
        msg1: "SPAR DEINE SATS", msg2: "TRAU NICHT, SIEH SELBST NACH",
        m1: "Wenn du jetzt Sats sparst, hast du später mehr!", m2: "Glaub nicht einfach anderen, prüf selbst nach. Bitcoiner sagen „Don't trust, verify“. Und wer deine Schlüssel hat, bestimmt über deine Coins.",
        solved: "Geknackt!", make: "Mach deinen eigenen Geheimcode", makeLead: "Schreib eine Botschaft für einen Freund, wähl aus, um wie viele Schritte die Buchstaben geschoben werden, und schick ihm den Code. Die Zahl der Schritte verrätst du ihm nur persönlich!",
        makeMsg: "Deine Botschaft", steps: "Schritte", copy: "Kopieren", copied: "Kopiert!", demo: "WIR SEHEN UNS AM KANINCHENBAU",
        fact: "Schon gewusst? Die allererste Bitcoin-Zahlung schickte Satoshi Nakamoto im Januar 2009 an einen Cypherpunk namens Hal Finney. Errätst du, nach wem der Panther Hal benannt ist?"
      },
      es: {
        title: "Códigos secretos", sub: "Descifra los códigos de Satoshi", side: "Al búho Satoshi le encantan los códigos. ¡Descífralos y lee los mensajes secretos!",
        h: "Los códigos secretos de Satoshi", lead: "Escribe una letra en cada casilla. Las casillas se ponen verdes cuando aciertas una letra.",
        c1: "Código 1: números", c1Lead: "Cada número es una letra: A = 1, B = 2, C = 3...",
        c2: "Código 2: el salto de Satoshi", c2Lead: "Los cypherpunks usan códigos secretos (criptografía) para que los mensajes sean privados. Satoshi movió cada letra 3 puestos hacia delante (la A pasó a ser D). Busca cada letra en la fila de arriba; la letra real está debajo.",
        msg1: "AHORRA TUS SATS", msg2: "TUS CLAVES, TUS MONEDAS",
        m1: "¡Ahorrar sats ahora significa tener más para después!", m2: "Si guardas tú tus claves, tus monedas son de verdad tuyas. Si otro guarda tus claves, él controla tus bitcoins.",
        solved: "¡Descifrado!", make: "Crea tu propio código secreto", makeLead: "Escribe un mensaje para un amigo, elige cuántos puestos saltan las letras y envíale el código. ¡Dile el número de puestos en persona!",
        makeMsg: "Tu mensaje", steps: "Puestos", copy: "Copiar", copied: "¡Copiado!", demo: "NOS VEMOS EN LA MADRIGUERA",
        fact: "¿Sabías que el primer pago en bitcoin de la historia lo envió Satoshi Nakamoto a un cypherpunk llamado Hal Finney, en enero de 2009? ¿Adivinas por quién se llama así la pantera Hal?"
      }
    },
    init: () => ({typed: {}, make: null, steps: 5}),
    render(ctx) {
      const {L, esc, s} = ctx, typed = s.typed[ctx.lang] || {};
      const line = (id, msg, label) => `<div class="codeline">${msg.split(" ").map((w, wi) => `<div class="cword">${[...w].map((ch, ci) => ch === "," ? `<span class="comma">,</span>` :
        `<label class="ccell"><small>${esc(label(ch))}</small><input data-code="${id}" data-ans="${ch}" data-k="${id}-${wi}-${ci}" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(label(ch))}" value="${esc(typed[`${id}-${wi}-${ci}`] || "")}"></label>`).join("")}</div>`).join("")}</div>`;
      const key1 = `<div class="key">${Array.from({length: 26}, (_, i) => `<div>${String.fromCharCode(65 + i)}<small>${i + 1}</small></div>`).join("")}</div>`;
      const key2 = `<div class="shiftkey">${Array.from({length: 26}, (_, i) => `<div><span>${String.fromCharCode(65 + (i + 3) % 26)}</span>${String.fromCharCode(65 + i)}</div>`).join("")}</div>`;
      const msg = s.make == null ? L.demo : s.make;
      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>
        <h3 class="sub">${esc(L.c1)}</h3><p>${esc(L.c1Lead)}</p>${key1}${line("c1", L.msg1, ch => ch.charCodeAt(0) - 64)}<div id="c1-done"></div>
        <div class="codebox"><h3 class="sub">${esc(L.c2)}</h3><p>${esc(L.c2Lead)}</p>${key2}${line("c2", L.msg2, ch => shift(ch, 3))}<div id="c2-done"></div></div>
        <div class="tip">${esc(L.fact)}</div>
        <div class="codebox"><h3 class="sub">${esc(L.make)}</h3><p>${esc(L.makeLead)}</p>
        <div class="make"><div><label for="mk">${esc(L.makeMsg)}</label><input class="txt" type="text" id="mk" maxlength="80" value="${esc(msg)}"></div>
        <div><label for="steps">${esc(L.steps)}: <span id="stepv">${s.steps}</span></label><input type="range" id="steps" min="1" max="25" value="${s.steps}"></div></div>
        <div class="out" id="mkout">${esc(shift(msg.toUpperCase(), s.steps))}</div><button class="btn" data-act="copy">${esc(L.copy)}</button></div>`;
    },
    mount(root, ctx) { this.check(root, ctx); },
    check(root, ctx) {
      const L = ctx.L;
      let all = true;
      ["c1", "c2"].forEach(id => {
        const boxes = [...root.querySelectorAll(`[data-code="${id}"]`)];
        boxes.forEach(b => b.classList.toggle("ok", b.value.toUpperCase() === b.dataset.ans));
        const ok = boxes.every(b => b.classList.contains("ok"));
        all = all && ok;
        const el = root.querySelector(`#${id}-done`);
        if (el) el.innerHTML = ok ? ctx.fb(true, `${L.solved} ${id === "c1" ? L.msg1 : L.msg2}`, id === "c1" ? L.m1 : L.m2) : "";
      });
      if (all && ctx.award()) ctx.rerender();
    },
    input(el, ctx) {
      const root = el.closest(".panel"), s = ctx.s;
      if (el.dataset.code) {
        el.value = el.value.slice(-1).toUpperCase();
        (s.typed[ctx.lang] = s.typed[ctx.lang] || {})[el.dataset.k] = el.value;
        if (el.value) { const all = [...root.querySelectorAll("[data-code]")]; const nx = all[all.indexOf(el) + 1]; if (nx) nx.focus(); }
        this.check(root, ctx);
      } else if (el.id === "mk" || el.id === "steps") {
        s.make = root.querySelector("#mk").value; s.steps = +root.querySelector("#steps").value;
        root.querySelector("#stepv").textContent = s.steps;
        root.querySelector("#mkout").textContent = shift(s.make.toUpperCase(), s.steps);
      }
    },
    key(e) {
      const t = e.target;
      if (t.dataset && t.dataset.code && e.key === "Backspace" && !t.value) { const all = [...document.querySelectorAll("[data-code]")]; const pv = all[all.indexOf(t) - 1]; if (pv) pv.focus(); }
    },
    click(act, el, ctx) {
      if (act === "copy") {
        const txt = el.closest(".panel").querySelector("#mkout").textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { el.textContent = ctx.L.copied; }).catch(() => {});
        return false;
      }
      return false;
    },
    shift
  });
})();
