/* Privacy Quest: share it or keep it secret? (book page "Cypherpunk Privacy Quest") */
LPQ.register({
  id: "privacy", group: "bitcoin", hero: "hal",
  text: {
    en: {
      title: "Privacy Quest", sub: "Share it or keep it secret?", side: "Hal the panther is a cypherpunk: he writes code that keeps people private and free.",
      h: "Share it or keep it secret?", lead: "Cypherpunks like Satoshi and Hal choose what they share online. For each thing, decide: is it OK to share, or should you keep it secret?",
      share: "OK to share", keep: "Keep secret!", next: "Next", wrongShare: "Hmm, keep that one secret.", wrongKeep: "Actually, that one is OK to share.",
      done: (s, n) => `You sorted ${s} of ${n} correctly!`, tip: "When you're not sure, keep it secret and ask a grown-up.",
      items: [
        ["Your nym", "a made-up name for the internet", 1, "That's what a nym is for: a name you can share without giving away who you are."],
        ["Your private key (nsec)", "the key to your Nostr account", 0, "Your nsec opens your account. Whoever has it can pretend to be you, so never share it."],
        ["Your home address", "", 0, "Strangers online should never know where you live."],
        ["Your favourite hero", "", 1, "Fun to share, and it doesn't tell anyone who or where you are."],
        ["Your password", "", 0, "Passwords are only for you, and the grown-up who helps you."],
        ["Your npub", "your public Nostr key", 1, "Your npub is public on purpose. It's like your letterbox address, so friends can find you."],
        ["Your seed phrase", "a wallet's 12 or 24 secret words", 0, "Those words ARE your wallet. Anyone who sees them can take your sats."],
        ["A Lightning invoice QR code", "so a friend can pay you", 1, "An invoice only lets people pay you. Nobody can use it to take sats out."],
        ["Your real name and your school", "", 0, "Together they tell a stranger exactly where to find you."],
        ["A photo of your face", "", 0, "Use your avatar instead. A photo can be copied and shared forever."]]
    },
    da: {
      title: "Privatliv", sub: "Del eller hold hemmeligt?", side: "Panteren Hal er en cypherpunk: han skriver kode, der holder folk private og frie.",
      h: "Del det eller hold det hemmeligt?", lead: "Cypherpunks som Satoshi og Hal vælger selv, hvad de deler på nettet. Bestem for hver ting: er det OK at dele, eller skal det holdes hemmeligt?",
      share: "OK at dele", keep: "Hemmeligt!", next: "Næste", wrongShare: "Hmm, den skal holdes hemmelig.", wrongKeep: "Faktisk er den OK at dele.",
      done: (s, n) => `Du sorterede ${s} af ${n} rigtigt!`, tip: "Er du i tvivl, så hold det hemmeligt og spørg en voksen.",
      items: [
        ["Dit nym", "et opdigtet navn til nettet", 1, "Det er det, et nym er til: et navn, du kan dele uden at afsløre, hvem du er."],
        ["Din private nøgle (nsec)", "nøglen til din Nostr-konto", 0, "Din nsec åbner din konto. Den, der har den, kan udgive sig for at være dig, så del den aldrig."],
        ["Din hjemmeadresse", "", 0, "Fremmede på nettet skal aldrig vide, hvor du bor."],
        ["Din yndlingshelt", "", 1, "Sjovt at dele, og det fortæller ingen, hvem eller hvor du er."],
        ["Din adgangskode", "", 0, "Adgangskoder er kun til dig og den voksne, der hjælper dig."],
        ["Din npub", "din offentlige Nostr-nøgle", 1, "Din npub er offentlig med vilje. Den er som adressen på din postkasse, så venner kan finde dig."],
        ["Din seed-frase", "en tegnebogs 12 eller 24 hemmelige ord", 0, "De ord ER din tegnebog. Alle, der ser dem, kan tage dine sats."],
        ["En Lightning-faktura som QR-kode", "så en ven kan betale dig", 1, "En faktura lader kun folk betale dig. Ingen kan bruge den til at tage sats."],
        ["Dit rigtige navn og din skole", "", 0, "Sammen fortæller de en fremmed præcis, hvor du kan findes."],
        ["Et billede af dit ansigt", "", 0, "Brug din avatar i stedet. Et billede kan kopieres og deles for altid."]]
    },
    de: {
      title: "Privatsphäre", sub: "Teilen oder geheim halten?", side: "Der Panther Hal ist ein Cypherpunk: jemand, der Code schreibt, damit Menschen privat und frei bleiben.",
      h: "Teilen oder geheim halten?", lead: "Cypherpunks wie Satoshi und Hal entscheiden selbst, was sie im Internet teilen. Entscheide bei jeder Sache: Darfst du sie teilen, oder hältst du sie lieber geheim?",
      share: "Darf ich teilen", keep: "Geheim!", next: "Weiter", wrongShare: "Hmm, das hältst du besser geheim.", wrongKeep: "Das darfst du ruhig teilen.",
      done: (s, n) => `Du hast ${s} von ${n} richtig sortiert!`, tip: "Im Zweifel: geheim halten und einen Erwachsenen fragen.",
      items: [
        ["Dein Nym", "ein erfundener Name fürs Internet", 1, "Genau dafür ist ein Nym da: ein Name, den du teilen kannst, ohne zu verraten, wer du bist."],
        ["Dein privater Schlüssel (nsec)", "der Schlüssel zu deinem Nostr-Konto", 0, "Deine nsec öffnet dein Konto. Wer sie hat, kann so tun, als wäre er du. Gib sie also niemals weiter."],
        ["Deine Adresse", "", 0, "Fremde im Internet sollen nie wissen, wo du wohnst."],
        ["Dein Lieblingsheld", "", 1, "Das kannst du gern teilen. Es verrät niemandem, wer du bist oder wo du wohnst."],
        ["Dein Passwort", "", 0, "Passwörter sind nur für dich und den Erwachsenen, der dir hilft."],
        ["Deine npub", "dein öffentlicher Nostr-Schlüssel", 1, "Deine npub ist absichtlich öffentlich. Sie ist wie dein Briefkasten: So können Freunde dich finden."],
        ["Deine Seed-Phrase", "12 oder 24 Geheimwörter", 0, "Diese Wörter SIND deine Wallet. Wer sie sieht, kann deine Sats nehmen."],
        ["Ein Lightning-QR-Code", "um Sats zu bekommen", 1, "Mit diesem QR-Code können andere dir nur Sats schicken. Niemand kann damit Sats von dir wegnehmen."],
        ["Dein echter Name und deine Schule", "", 0, "Zusammen verraten sie einem Fremden genau, wo er dich findet."],
        ["Ein Foto von deinem Gesicht", "", 0, "Nimm lieber deinen Avatar. Ein Foto kann kopiert und für immer weitergegeben werden."]]
    },
    es: {
      title: "Privacidad", sub: "¿Lo compartes o lo guardas en secreto?", side: "La pantera Hal es cypherpunk: alguien que escribe código para que la gente tenga privacidad y libertad.",
      h: "¿Lo compartes o lo guardas en secreto?", lead: "Los cypherpunks como Satoshi y Hal eligen qué comparten en internet. Decide para cada cosa: ¿se puede compartir o es mejor guardarla en secreto?",
      share: "Compartir", keep: "¡Secreto!", next: "Siguiente", wrongShare: "Mmm, eso mejor guárdalo en secreto.", wrongKeep: "En realidad, eso sí se puede compartir.",
      done: (s, n) => `¡Has clasificado bien ${s} de ${n}!`, tip: "Si dudas, guárdalo en secreto y pregunta a un adulto.",
      items: [
        ["Tu nym", "un nombre inventado para internet", 1, "Para eso sirve un nym: es un nombre que puedes compartir sin decir quién eres."],
        ["Tu clave privada (nsec)", "la clave de tu cuenta de Nostr", 0, "Tu nsec abre tu cuenta. Quien la tenga puede hacerse pasar por ti, así que no la compartas nunca."],
        ["La dirección de tu casa", "", 0, "Los desconocidos de internet nunca deben saber dónde vives."],
        ["Tu héroe favorito", "", 1, "Es divertido compartirlo y no le dice a nadie quién eres ni dónde estás."],
        ["Tu contraseña", "", 0, "Las contraseñas son solo para ti y para el adulto que te ayuda."],
        ["Tu npub", "tu clave pública de Nostr", 1, "Tu npub es pública a propósito. Es como tu buzón: así tus amigos pueden encontrarte."],
        ["Tu frase semilla", "12 o 24 palabras secretas", 0, "Esas palabras SON tu monedero. Quien las vea puede llevarse tus sats."],
        ["Un QR de factura Lightning", "para que te paguen", 1, "Una factura solo sirve para que te paguen. Nadie puede usarla para quitarte sats."],
        ["Tu nombre real y tu escuela", "", 0, "Juntos le dicen a un desconocido exactamente dónde encontrarte."],
        ["Una foto de tu cara", "", 0, "Mejor usa tu avatar. Una foto se puede copiar y compartir para siempre."]]
    }
  },
  init: () => ({i: 0, answers: [], picked: null}),
  render(ctx) {
    const {L, G, s, esc} = ctx, n = L.items.length;
    let body;
    if (s.i >= n) {
      ctx.award();
      body = `<p class="score">${esc(L.done(s.answers.filter(Boolean).length, n))}</p><p>${esc(L.tip)}</p><button class="btn go" data-act="again">${esc(G.again)}</button>`;
    } else {
      const [name, hint, ok, why] = L.items[s.i];
      body = `<div class="card">${esc(name)}${hint ? `<small>${esc(hint)}</small>` : ""}</div>`;
      if (s.picked === null) body += `<div class="row"><button class="btn" style="background:#d8f5df" data-act="pick" data-v="1">${esc(L.share)}</button><button class="btn" style="background:#ffd9e8" data-act="pick" data-v="0">${esc(L.keep)}</button></div>`;
      else { const good = s.picked === ok; body += ctx.fb(good, good ? G.right : (ok ? L.wrongKeep : L.wrongShare), why) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`; }
    }
    return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>${ctx.dots(n, s.answers, s.i)}${body}`;
  },
  click(act, el, ctx) {
    const s = ctx.s;
    if (act === "pick") { s.picked = +el.dataset.v; s.answers.push(s.picked === ctx.L.items[s.i][2]); }
    else if (act === "next") { s.i++; s.picked = null; }
    else if (act === "again") ctx.reset();
  }
});
