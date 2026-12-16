/* Spot the Scam! (book page "Spot the Scam!"): Craig sends tricky messages in a phone chat.
   The player taps Safe or Scam, picks the rule a scam breaks, and retries the ones that went wrong.
   Every message: [sender nym, note ("" for none), message, scam 1/0, rule 1-5 (0 if safe), why]. */
(function () {
  const RULE_COLOURS = ["#ff2d95", "#9b40ff", "#ff9f1c", "#2ea8ff", "#4caf50"];

  // A round's order of messages: a seeded shuffle of the given message numbers.
  const deal = (list, seed) => LPQ.shuffle(list, LPQ.rng(seed * 7919 + 17));

  const fresh = seed => ({seed, round: 1, queue: deal([0, 1, 2, 3, 4, 5, 6, 7], seed), i: 0, phase: "pick",
    fb: null, results: [], retry: [], solved: [], log: []});

  const badgeSvg = `<svg viewBox="0 0 120 140" class="scam-badge-svg" aria-hidden="true">
    <path d="M60 6 108 24v40c0 34-22 58-48 70C34 122 12 98 12 64V24z" fill="#ffd700" stroke="#1e1630" stroke-width="5" stroke-linejoin="round"/>
    <path d="M60 18 96 32v32c0 26-16 46-36 56-20-10-36-30-36-56V32z" fill="#ff2d95" stroke="#1e1630" stroke-width="3" stroke-linejoin="round"/>
    <path d="M68 34 44 74h14l-6 30 26-42H64l8-28z" fill="#ffd700" stroke="#1e1630" stroke-width="3" stroke-linejoin="round"/></svg>`;

  const sign = L => `<div class="scam-sign" aria-hidden="true"><span class="scam-oct">${LPQ.esc(L.stop)}</span>
    <span class="scam-pill" style="background:#ff9f1c">${LPQ.esc(L.think)}</span><span class="scam-pill" style="background:#4caf50">${LPQ.esc(L.ask)}</span></div>`;

  const bubble = (m, cls) => `<div class="scam-msg ${cls || ""}"><span class="scam-av" aria-hidden="true">${LPQ.esc(m[0].charAt(0).toUpperCase())}</span>
    <div class="scam-bub"><b>${LPQ.esc(m[0])}</b>${m[1] ? ` <small>(${LPQ.esc(m[1])})</small>` : ""}<p>${LPQ.esc(m[2])}</p></div></div>`;

  LPQ.register({
    id: "scam", group: "bitcoin", hero: "craig", bolt: true,
    css: `
.scam-phone{border:3px solid var(--line);border-radius:26px;padding:12px;background:var(--soft);max-width:520px;margin:0 0 14px}
.scam-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700;font-size:15px;color:var(--muted);padding:0 6px 8px;border-bottom:2px solid var(--line);margin-bottom:10px}
.scam-msg{display:flex;gap:8px;align-items:flex-start;margin:8px 0}
.scam-av{flex:0 0 36px;width:36px;height:36px;border-radius:50%;border:2px solid var(--line);background:var(--panel);color:var(--purple);font-weight:700;display:flex;align-items:center;justify-content:center}
.scam-bub{background:var(--panel);border:2px solid var(--line);border-radius:4px 16px 16px 16px;padding:8px 12px;min-width:0;overflow-wrap:anywhere}
.scam-bub small{color:var(--muted);font-size:13px}
.scam-bub p{margin:4px 0 0;font-size:17px}
.scam-old{opacity:.75}
.scam-old .scam-bub p{font-size:14px}
.scam-stamp{display:inline-block;margin:2px 0 0 44px;font-size:13px;font-weight:700;border-radius:8px;padding:2px 8px}
.scam-stamp.s{background:var(--good-bg);color:var(--good)}
.scam-stamp.x{background:var(--bad-bg);color:var(--bad)}
.scam-btns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin:10px 0}
.scam-btns .btn{width:100%}
.scam-safe{background:#d8f5df !important}
.scam-scam{background:#ffd9e8 !important}
.scam-rules{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}
.scam-rules li{display:flex;gap:8px;align-items:center}
.scam-n{flex:0 0 28px;width:28px;height:28px;border-radius:50%;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #1e1630}
.scam-opt{display:flex;gap:10px;align-items:center;width:100%}
.scam-head{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}
.scam-head .scam-rulebox{flex:1 1 240px;min-width:0}
.scam-sign{display:flex;flex-direction:column;align-items:center;gap:6px;flex:0 0 auto}
.scam-oct{width:64px;height:64px;background:#e53935;color:#fff;font-family:"Luckiest Guy",sans-serif;font-size:15px;display:flex;align-items:center;justify-content:center;clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)}
.scam-pill{color:#fff;font-family:"Luckiest Guy",sans-serif;font-size:14px;border:2px solid #1e1630;border-radius:10px;padding:2px 10px;text-align:center}
.scam-badge{text-align:center;border:4px solid var(--gold);border-radius:24px;padding:18px;background:var(--panel);margin:10px 0}
.scam-badge-svg{width:110px;height:auto}
.scam-badge h3{font-family:"Luckiest Guy",sans-serif;color:var(--pink);font-size:30px;margin:6px 0}
@media(max-width:420px){.scam-bub p{font-size:16px}.scam-phone{padding:8px;border-radius:20px}}`,
    text: {
      en: {
        title: "Spot the Scam!", sub: "Safe message or sneaky trick?", side: "Craig the trickster rat hides behind fake nyms. Can you spot his tricks?",
        lead: "Craig sends tricky messages from fake nyms. Other messages come from real family and friends. Is each one safe, or a scam?",
        rulesH: "5 Safety Rules", chat: "Messages", now: "now",
        of: (i, n) => `Message ${i} of ${n}`, safe: "Safe", scam: "Scam", whichRule: "Good spot! Which rule does it break?",
        wrongSafe: "Careful: that one is a trick!", wrongScam: "Actually, that one is safe.",
        wrongRule: n => `Yes, it's a scam, well spotted! But it breaks rule ${n}.`, next: "Next message",
        roundDone: (s, n) => `You sorted ${s} of ${n} right!`, retryLead: "Let's look at the tricky ones again. You've got this!", retry: "Try them again",
        badgeT: "Scam Spotter", badgeTxt: "You sorted every message! When a message feels strange: stop, think, and ask a grown-up.",
        stop: "STOP", think: "THINK", ask: "ASK",
        rules: ["Never share your seed words or private key!", "Too good to be true? It's a trick!", "Hurry, hurry? Slow down, it's a trick!",
          "No photos, address or school for strangers!", "Not sure? Don't click, ask a grown-up!"],
        msgs: [
          ["PiggyAlert", "", "HURRY! Your piggy is LOCKED! Pay 500 sats in 5 minutes or lose ALL your sats!", 1, 3,
            "A scary countdown wants you to act before you think. A message can't lock your piggy, and real helpers give you time."],
          ["Mum", "", "Well done for tidying your room! I sent you 100 sats, just like we agreed.", 0, 0,
            "Mum is telling you about sats she sent, just as you agreed. She doesn't ask for anything at all."],
          ["Lightning Support", "", "Lightning Piggy help team here! Please type your 12 seed words so we can check your wallet.", 1, 1,
            "Nobody real ever needs your seed words, not even a help team. Anyone who has them can take your sats."],
          ["WowVideos", "someone you don't know", "Haha, is this YOU in this video?? Tap here to see: piggy-vid.xyz/w0w", 1, 5,
            "A mystery link from a stranger is a trick to make you click. Don't tap it: show it to a grown-up."],
          ["SpaceCat7", "your best friend's nym", "Good game today! Your rocket was awesome. Shall we play again on Saturday?", 0, 0,
            "A friend you know is chatting about your game. Nothing secret, no hurry and no links."],
          ["GameKing", "", "Send me 1,000 sats and I'll send you 2,000 back! I do it for everyone!", 1, 2,
            "Nobody can magically double your sats. Once you send them, they are gone."],
          ["Grandpa", "", "See you on Sunday! I'll scan your piggy's QR code and send your birthday sats, like I promised.", 0, 0,
            "Grandpa promised birthday sats and will scan the QR code when he's with you. Your piggy's QR code only lets people pay you."],
          ["NewPal88", "someone you have never met", "Hi! I'm new here. Which school do you go to? Send me a photo of you, please!", 1, 4,
            "A stranger asking for your school and a photo wants to know who and where you are. Don't answer, and tell a grown-up."]]
      },
      da: {
        title: "Find svindlen!", sub: "Sikker besked eller snedigt trick?", side: "Snydepelsen Craig, rotten, gemmer sig bag falske nym. Kan du opdage hans tricks?",
        lead: "Craig sender snedige beskeder fra falske nym. Andre beskeder er fra din rigtige familie og dine venner. Er hver besked sikker, eller er det svindel?",
        rulesH: "5 sikkerhedsregler", chat: "Beskeder", now: "nu",
        of: (i, n) => `Besked ${i} af ${n}`, safe: "Sikker", scam: "Svindel", whichRule: "Godt set! Hvilken regel bryder den?",
        wrongSafe: "Pas på: den er et trick!", wrongScam: "Faktisk er den sikker.",
        wrongRule: n => `Ja, det er svindel, godt set! Men den bryder regel ${n}.`, next: "Næste besked",
        roundDone: (s, n) => `Du sorterede ${s} af ${n} rigtigt!`, retryLead: "Lad os kigge på de svære igen. Du kan godt!", retry: "Prøv dem igen",
        badgeT: "Svindel-spotter", badgeTxt: "Du sorterede alle beskederne! Når en besked virker mærkelig: stop, tænk, og spørg en voksen.",
        stop: "STOP", think: "TÆNK", ask: "SPØRG",
        rules: ["Del aldrig dine seed-ord eller din private nøgle!", "For godt til at være sandt? Det er et trick!", "Skynd dig, skynd dig? Tag den med ro, det er et trick!",
          "Ingen billeder, adresse eller skole til fremmede!", "I tvivl? Klik ikke, spørg en voksen!"],
        msgs: [
          ["PiggyAlert", "", "SKYND DIG! Din gris er LÅST! Betal 500 sats inden 5 minutter, ellers mister du ALLE dine sats!", 1, 3,
            "En skræmmende nedtælling vil have dig til at handle, før du tænker. En besked kan ikke låse din gris, og rigtige hjælpere giver dig tid."],
          ["Mor", "", "Godt gået med at rydde op på dit værelse! Jeg har sendt dig 100 sats, ligesom vi aftalte.", 0, 0,
            "Mor fortæller om sats, hun har sendt, præcis som I aftalte. Hun beder slet ikke om noget."],
          ["Lightning Support", "", "Her er Lightning Piggys hjælpeteam! Skriv dine 12 seed-ord, så vi kan tjekke din tegnebog.", 1, 1,
            "Ingen rigtige personer har brug for dine seed-ord, heller ikke et hjælpeteam. Alle, der har dem, kan tage dine sats."],
          ["WowVideos", "en, du ikke kender", "Haha, er det DIG i den her video?? Tryk her for at se: piggy-vid.xyz/w0w", 1, 5,
            "Et mystisk link fra en fremmed er et trick, der skal få dig til at klikke. Tryk ikke på det: vis det til en voksen."],
          ["SpaceCat7", "din bedste vens nym", "Godt spil i dag! Din raket var sej. Skal vi spille igen på lørdag?", 0, 0,
            "En ven, du kender, snakker om jeres spil. Intet hemmeligt, ingen hast og ingen links."],
          ["GameKing", "", "Send mig 1.000 sats, så sender jeg 2.000 tilbage til dig! Det gør jeg for alle!", 1, 2,
            "Ingen kan trylle dine sats dobbelt op. Når du har sendt dem, er de væk."],
          ["Morfar", "", "Vi ses på søndag! Så scanner jeg QR-koden på din gris og sender de lovede fødselsdagssats.", 0, 0,
            "Morfar har lovet fødselsdagssats og scanner QR-koden, når han er sammen med dig. QR-koden på din gris lader kun folk betale dig."],
          ["NewPal88", "en, du aldrig har mødt", "Hej! Jeg er ny her. Hvilken skole går du på? Send mig lige et billede af dig!", 1, 4,
            "En fremmed, der spørger om din skole og et billede, vil vide, hvem og hvor du er. Svar ikke, og fortæl det til en voksen."]]
      },
      de: {
        title: "Erkenne den Betrug!", sub: "Sichere Nachricht oder fieser Trick?", side: "Die Schwindler-Ratte Craig versteckt sich hinter falschen Nyms. Erkennst du seine Tricks?",
        lead: "Craig schickt fiese Nachrichten unter falschen Nyms. Andere Nachrichten kommen von deiner echten Familie und deinen Freunden. Ist jede Nachricht sicher oder Betrug?",
        rulesH: "5 Sicherheitsregeln", chat: "Nachrichten", now: "jetzt",
        of: (i, n) => `Nachricht ${i} von ${n}`, safe: "Sicher", scam: "Betrug", whichRule: "Gut erkannt! Welche Regel wird gebrochen?",
        wrongSafe: "Vorsicht: Das ist ein Trick!", wrongScam: "Die ist eigentlich sicher.",
        wrongRule: n => `Ja, das ist Betrug, gut erkannt! Aber die Nachricht bricht Regel ${n}.`, next: "Nächste Nachricht",
        roundDone: (s, n) => `Du hast ${s} von ${n} richtig sortiert!`, retryLead: "Schauen wir uns die kniffligen noch mal an. Du schaffst das!", retry: "Noch mal versuchen",
        badgeT: "Betrugs-Detektiv", badgeTxt: "Du hast alle Nachrichten sortiert! Wenn dir eine Nachricht komisch vorkommt: Stopp, nachdenken und einen Erwachsenen fragen.",
        stop: "STOPP", think: "DENK NACH", ask: "FRAG",
        rules: ["Seed-Phrase und privaten Schlüssel nie verraten!", "Zu schön, um wahr zu sein? Das ist ein Trick!", "Schnell, schnell? Mach langsam, das ist ein Trick!",
          "Keine Fotos, Adresse oder Schule für Fremde!", "Unsicher? Nicht klicken, frag einen Erwachsenen!"],
        msgs: [
          ["PiggyAlert", "", "SCHNELL! Dein Schweinchen ist GESPERRT! Zahl 500 Sats in 5 Minuten, sonst sind ALLE Sats weg!", 1, 3,
            "Ein gruseliger Countdown will, dass du handelst, bevor du nachdenkst. Eine Nachricht kann dein Schweinchen nicht sperren, und echte Helfer lassen dir Zeit."],
          ["Mama", "", "Super, dass du dein Zimmer aufgeräumt hast! Ich habe dir 100 Sats geschickt, wie abgemacht.", 0, 0,
            "Mama erzählt dir von Sats, die sie geschickt hat, genau wie abgemacht. Sie will gar nichts von dir."],
          ["Lightning Support", "", "Hier ist das Piggy-Hilfeteam! Tipp deine 12 Seed-Wörter ein, dann prüfen wir deine Wallet.", 1, 1,
            "Kein echter Mensch braucht deine Seed-Wörter, auch kein Hilfeteam. Wer sie hat, kann deine Sats nehmen."],
          ["WowVideos", "jemand, den du nicht kennst", "Haha, bist DU das in diesem Video?? Tipp hier zum Ansehen: piggy-vid.xyz/w0w", 1, 5,
            "Ein geheimnisvoller Link von einem Fremden soll dich zum Klicken bringen. Tipp nicht drauf: Zeig ihn einem Erwachsenen."],
          ["SpaceCat7", "der Nym deines besten Freundes", "Tolles Spiel heute! Deine Rakete war super. Spielen wir am Samstag wieder?", 0, 0,
            "Ein Freund, den du kennst, redet über euer Spiel. Nichts Geheimes, keine Eile und keine Links."],
          ["GameKing", "", "Schick mir 1.000 Sats, dann schicke ich dir 2.000 zurück! Das mache ich für alle!", 1, 2,
            "Niemand kann deine Sats einfach verdoppeln. Wenn du sie schickst, sind sie weg."],
          ["Opa", "", "Bis Sonntag! Wie versprochen scanne ich dann deinen Piggy-QR-Code für Geburtstags-Sats.", 0, 0,
            "Opa hat Geburtstags-Sats versprochen und scannt den QR-Code, wenn er bei dir ist. Mit dem QR-Code deines Schweinchens können andere dir nur Sats schicken."],
          ["NewPal88", "jemand, den du nie getroffen hast", "Hi! Ich bin neu hier. Auf welche Schule gehst du? Schick mir bitte ein Foto von dir!", 1, 4,
            "Ein Fremder, der nach deiner Schule und einem Foto fragt, will wissen, wer und wo du bist. Antworte nicht und sag es einem Erwachsenen."]]
      },
      es: {
        title: "¡Descubre la estafa!", sub: "¿Mensaje seguro o truco tramposo?", side: "La rata tramposa Craig se esconde detrás de nyms falsos. ¿Descubrirás sus trucos?",
        lead: "Craig envía mensajes tramposos con nyms falsos. Otros mensajes son de tu familia y tus amigos de verdad. ¿Cada mensaje es seguro o una estafa?",
        rulesH: "5 reglas de seguridad", chat: "Mensajes", now: "ahora",
        of: (i, n) => `Mensaje ${i} de ${n}`, safe: "Seguro", scam: "Estafa", whichRule: "¡Bien visto! ¿Qué regla rompe?",
        wrongSafe: "¡Cuidado: ese es un truco!", wrongScam: "En realidad, ese es seguro.",
        wrongRule: n => `¡Sí, es una estafa, bien visto! Pero rompe la regla ${n}.`, next: "Siguiente mensaje",
        roundDone: (s, n) => `¡Has clasificado bien ${s} de ${n}!`, retryLead: "Volvamos a mirar los difíciles. ¡Tú puedes!", retry: "Probar otra vez",
        badgeT: "Cazaestafas", badgeTxt: "¡Has clasificado todos los mensajes! Cuando un mensaje te parezca raro: para, piensa y pregunta a un adulto.",
        stop: "¡PARA!", think: "PIENSA", ask: "PREGUNTA",
        rules: ["¡Nunca compartas tu frase semilla ni tu clave privada!", "¿Demasiado bueno para ser verdad? ¡Es un truco!", "¿Rápido, rápido? ¡Sin prisas, es un truco!",
          "¡Ni fotos, ni dirección, ni escuela para desconocidos!", "¿Dudas? ¡No hagas clic y pregunta a un adulto!"],
        msgs: [
          ["PiggyAlert", "", "¡RÁPIDO! ¡Tu cerdito está BLOQUEADO! ¡Paga 500 sats en 5 minutos o perderás TODOS tus sats!", 1, 3,
            "Una cuenta atrás que asusta quiere que actúes antes de pensar. Un mensaje no puede bloquear tu cerdito, y quien de verdad ayuda te da tiempo."],
          ["Mamá", "", "¡Muy bien por ordenar tu cuarto! Te he enviado 100 sats, como acordamos.", 0, 0,
            "Mamá te cuenta que te ha enviado sats, tal como estaba acordado. No te pide nada de nada."],
          ["Lightning Support", "", "¡Equipo de ayuda de Lightning Piggy! Escribe tus 12 palabras semilla y revisamos tu monedero.", 1, 1,
            "Nadie de verdad necesita tus palabras semilla, ni siquiera un equipo de ayuda. Quien las tenga puede llevarse tus sats."],
          ["WowVideos", "alguien que no conoces", "Jaja, ¿¿sales TÚ en este vídeo?? Toca aquí para verlo: piggy-vid.xyz/w0w", 1, 5,
            "Un enlace misterioso de un desconocido es un truco para que hagas clic. No lo toques: enséñaselo a un adulto."],
          ["SpaceCat7", "el nym de tu mejor amigo", "¡Buena partida hoy! Tu cohete era genial. ¿Jugamos otra vez el sábado?", 0, 0,
            "Un amigo que conoces te habla de la partida de hoy. Nada secreto, nada de prisas y ningún enlace."],
          ["GameKing", "", "¡Envíame 1.000 sats y te devuelvo 2.000! ¡Lo hago con todo el mundo!", 1, 2,
            "Nadie puede duplicar tus sats por arte de magia. Cuando los envías, ya no están."],
          ["Abuelo", "", "¡Hasta el domingo! Como te prometí, escanearé el QR de tu cerdito para tus sats de cumpleaños.", 0, 0,
            "El abuelo te prometió sats de cumpleaños y escaneará el QR cuando esté contigo. El código QR de tu cerdito solo sirve para que te paguen."],
          ["NewPal88", "alguien a quien nunca has visto", "¡Hola! Soy nuevo aquí. ¿A qué escuela vas? ¡Mándame una foto tuya, porfa!", 1, 4,
            "Un desconocido que pregunta por tu escuela y una foto quiere saber quién eres y dónde estás. No contestes y cuéntaselo a un adulto."]]
      }
    },
    init: () => fresh(1),
    deal,
    render(ctx) {
      const {L, G, s, esc} = ctx, n = s.queue.length;
      const rulesBox = `<div class="scam-head"><div class="scam-rulebox"><h3 class="sub">${esc(L.rulesH)}</h3><ol class="scam-rules">${L.rules.map((r, k) =>
        `<li><span class="scam-n" style="background:${RULE_COLOURS[k]}">${k + 1}</span><span>${esc(r)}</span></li>`).join("")}</ol></div>${sign(L)}</div>`;
      let body = "";
      if (s.i >= n) {
        if (!s.retry.length) {
          ctx.award();
          body = `<div class="scam-badge" role="status">${badgeSvg}<h3>${esc(L.badgeT)}</h3><p>${esc(L.badgeTxt)}</p></div>
            <button class="btn go" data-act="again">${esc(G.again)}</button>`;
        } else {
          body = `<p class="score">${esc(L.roundDone(s.results.filter(Boolean).length, n))}</p><p>${esc(L.retryLead)}</p>
            <button class="btn go" data-act="retry" data-autofocus>${esc(L.retry)}</button>`;
        }
        return `<h2>${esc(L.title)}</h2>${ctx.dots(n, s.results, -1)}${body}`;
      }
      const m = L.msgs[s.queue[s.i]];
      const old = s.log.map(([k, bad]) => bubble(L.msgs[k], "scam-old") + `<span class="scam-stamp ${bad ? "x" : "s"}">${esc(bad ? L.scam : L.safe)}</span>`).join("");
      let act;
      if (s.phase === "pick") {
        act = `<div class="scam-btns"><button class="btn scam-safe" data-act="pick" data-v="0">✓ ${esc(L.safe)}</button><button class="btn scam-scam" data-act="pick" data-v="1">✗ ${esc(L.scam)}</button></div>`;
      } else if (s.phase === "rule") {
        act = `<p class="q">${esc(L.whichRule)}</p><div class="opts">${L.rules.map((r, k) =>
          `<button class="opt scam-opt" data-act="rule" data-v="${k + 1}"><span class="scam-n" style="background:${RULE_COLOURS[k]}">${k + 1}</span><span>${esc(r)}</span></button>`).join("")}</div>`;
      } else {
        const head = s.fb.ok ? G.right : s.fb.kind === "rule" ? L.wrongRule(m[4]) : m[3] ? L.wrongSafe : L.wrongScam;
        act = ctx.fb(s.fb.ok, head, m[5]) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
      }
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>${rulesBox}${ctx.dots(n, s.results, s.i)}
        <div class="scam-phone"><div class="scam-top"><span>${esc(L.chat)}</span><span>${esc(L.of(s.i + 1, n))}</span></div>${old}
        ${bubble(m, "")}<span class="scam-stamp" style="color:var(--muted)">${esc(L.now)}</span></div>${act}`;
    },
    click(act, el, ctx) {
      const s = ctx.s, k = s.queue[s.i], m = ctx.L.msgs[k];
      if (act === "pick" && s.phase === "pick") {
        const said = +el.dataset.v;
        if (said !== m[3]) { s.fb = {ok: false, kind: "pick"}; s.phase = "fb"; }
        else if (m[3]) s.phase = "rule";
        else { s.fb = {ok: true}; s.phase = "fb"; }
      } else if (act === "rule" && s.phase === "rule") {
        s.fb = {ok: +el.dataset.v === m[4], kind: "rule"}; s.phase = "fb";
      } else if (act === "next" && s.phase === "fb") {
        s.results.push(s.fb.ok);
        if (s.fb.ok) s.solved.push(k); else s.retry.push(k);
        s.log.push([k, m[3]]);
        if (s.log.length > 3) s.log.shift();
        s.i++; s.phase = "pick"; s.fb = null;
      } else if (act === "retry") {
        s.round++; s.queue = deal(s.retry, s.seed * 31 + s.round); s.retry = []; s.results = []; s.log = []; s.i = 0; s.phase = "pick"; s.fb = null;
      } else if (act === "again") {
        Object.assign(s, fresh(s.seed + 1));
      } else return false;
    }
  });
})();
