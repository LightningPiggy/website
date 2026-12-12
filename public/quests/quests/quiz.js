/* Smart Saver Quiz (book page "Smart Saver Quiz") */
LPQ.register({
  id: "quiz", group: "bitcoin", hero: "piggy",
  text: {
    en: {
      title: "Smart Saver Quiz", sub: "9 questions", side: "Lightning Piggy wants to know: are you a smart saver?",
      of: (i, n) => `Question ${i} of ${n}`, done: (s, n) => `${s} out of ${n}!`, next: "Next",
      quiz: [
        ["How many sats are in 1 bitcoin?", ["100", "1,000,000", "100,000,000"], 2, "A bitcoin splits into 100 million tiny pieces called sats."],
        ["How many bitcoin will there ever be?", ["21 million", "As many as people want", "1 billion"], 0, "Only 21 million, and nobody can make more: not a king, a bank or a president."],
        ["Who created Bitcoin?", ["Someone using the nym Satoshi Nakamoto", "A big bank", "Schifty the monkey"], 0, "Nobody knows who Satoshi Nakamoto really is. A nym kept them private!"],
        ["Where are the bitcoin of a Lightning Piggy really kept?", ["Inside the piggy's tummy", "In the wallet it is connected to", "Under the bed"], 1, "The piggy only watches a wallet and shows what's inside. It never holds the sats itself."],
        ["\"Not your keys, not your coins\" means...", ["If someone else holds your keys, they really control your coins", "Keys are made of coins", "Never lose your house keys"], 0, "Keys control bitcoin. Holding your own keys means nobody can freeze or take your coins."],
        ["What is a nym?", ["A made-up name you use online, so you don't have to share your real name", "A kind of sandwich", "Your password"], 0, "Lots of bitcoiners and cypherpunks use nyms, just like Satoshi."],
        ["Who should you share your private key (nsec) or seed phrase with?", ["Nobody, not even your best friend", "Your best friend", "Anyone who asks nicely"], 0, "Nobody. Not even someone who says they're from the app. A grown-up can help you keep a backup safe."],
        ["On Nostr, who is in charge of your account?", ["You are, because you hold the keys", "The company that made the app", "Whoever has the most followers"], 0, "There's no company in charge on Nostr: your keys are your account."],
        ["Lightning Piggy is \"open source\". That means...", ["Anyone can see, learn from and improve its code", "Its lid is always open", "It's only open on Sundays"], 0, "Friendly volunteers build it in the open, and families can build their own."]]
    },
    da: {
      title: "Klog Sparer-quiz", sub: "9 spørgsmål", side: "Lightning Piggy vil gerne vide: er du en klog sparer?",
      of: (i, n) => `Spørgsmål ${i} af ${n}`, done: (s, n) => `${s} ud af ${n}!`, next: "Næste",
      quiz: [
        ["Hvor mange sats er der i 1 bitcoin?", ["100", "1.000.000", "100.000.000"], 2, "En bitcoin kan deles i 100 millioner bittesmå stykker, der hedder sats."],
        ["Hvor mange bitcoin vil der nogensinde være?", ["21 millioner", "Så mange, som folk vil have", "1 milliard"], 0, "Kun 21 millioner, og ingen kan lave flere: ikke en konge, en bank eller en præsident."],
        ["Hvem skabte Bitcoin?", ["En person, der brugte nymmet Satoshi Nakamoto", "En stor bank", "Aben Schifty"], 0, "Ingen ved, hvem Satoshi Nakamoto i virkeligheden er. Et nym holdt personen privat!"],
        ["Hvor er en Lightning Piggys bitcoin i virkeligheden?", ["Inde i grisens mave", "I den tegnebog, den er forbundet til", "Under sengen"], 1, "Grisen kigger bare på en tegnebog og viser, hvad der er i den. Den har aldrig selv dine sats."],
        ["\"Ikke dine nøgler, ikke dine mønter\" betyder...", ["Hvis en anden har dine nøgler, er det i virkeligheden dem, der styrer dine mønter", "Nøgler er lavet af mønter", "Mist aldrig dine husnøgler"], 0, "Nøglerne styrer bitcoin. Har du selv nøglerne, kan ingen fryse eller tage dine mønter."],
        ["Hvad er et nym?", ["Et opdigtet navn, du bruger på nettet, så du ikke behøver at dele dit rigtige navn", "En slags sandwich", "Din adgangskode"], 0, "Mange bitcoinere og cypherpunks bruger nym, ligesom Satoshi."],
        ["Hvem må du dele din private nøgle (nsec) eller seed-frase med?", ["Ingen, ikke engang din bedste ven", "Din bedste ven", "Alle, der spørger pænt"], 0, "Ingen. Heller ikke en, der siger, at de er fra appen. En voksen kan hjælpe dig med at gemme en backup sikkert."],
        ["Hvem bestemmer over din konto på Nostr?", ["Det gør du, fordi du har nøglerne", "Firmaet, der lavede appen", "Den med flest følgere"], 0, "Der er intet firma, der bestemmer på Nostr: dine nøgler er din konto."],
        ["Lightning Piggy er \"open source\". Det betyder...", ["Alle kan se, lære af og forbedre koden", "Låget står altid åbent", "Den har kun åbent om søndagen"], 0, "Venlige frivillige bygger den åbent, og familier kan bygge deres egen."]]
    },
    de: {
      title: "Kluger-Sparer-Quiz", sub: "9 Fragen", side: "Lightning Piggy möchte wissen: Bist du ein kluger Sparer?",
      of: (i, n) => `Frage ${i} von ${n}`, done: (s, n) => `${s} von ${n}!`, next: "Weiter",
      quiz: [
        ["Wie viele Sats sind in 1 Bitcoin?", ["100", "1.000.000", "100.000.000"], 2, "Ein Bitcoin lässt sich in 100 Millionen winzige Stücke teilen. Sie heißen Sats."],
        ["Wie viele Bitcoin wird es je geben?", ["21 Millionen", "So viele, wie man will", "1 Milliarde"], 0, "Nur 21 Millionen, und niemand kann mehr davon machen: kein König, keine Bank und kein Präsident."],
        ["Wer hat Bitcoin erfunden?", ["Jemand mit dem Nym Satoshi Nakamoto", "Eine große Bank", "Der Affe Schifty"], 0, "Niemand weiß, wer Satoshi Nakamoto wirklich ist. Der Nym hat die Person geheim gehalten!"],
        ["Wo sind die Bitcoin eines Lightning Piggy wirklich gespeichert?", ["Im Bauch des Schweinchens", "In der Wallet, mit der es verbunden ist", "Unter dem Bett"], 1, "Das Schweinchen schaut nur in eine Wallet und zeigt, was drin ist. Die Sats hat es nie selbst."],
        ["„Not your keys, not your coins“ heißt...", ["Wer deine Schlüssel hat, bestimmt in Wahrheit über deine Coins", "Schlüssel sind aus Münzen gemacht", "Verlier nie deinen Haustürschlüssel"], 0, "Auf Deutsch: Nicht deine Schlüssel, nicht deine Coins. Die Schlüssel bestimmen über Bitcoin. Hast du sie selbst, kann niemand deine Coins einfrieren oder wegnehmen."],
        ["Was ist ein Nym?", ["Ein erfundener Name fürs Internet, damit du deinen echten Namen nicht verraten musst", "Eine Art Sandwich", "Dein Passwort"], 0, "Viele Bitcoiner und Cypherpunks benutzen Nyms, genau wie Satoshi."],
        ["Wem darfst du deine nsec oder Seed-Phrase verraten?", ["Niemandem, nicht mal deinem besten Freund", "Deinem besten Freund", "Allen, die nett fragen"], 0, "Niemandem. Auch nicht, wenn jemand sagt, er sei von der App. Deine nsec ist dein privater Schlüssel. Ein Erwachsener kann dir helfen, eine Sicherheitskopie gut aufzubewahren."],
        ["Wer bestimmt auf Nostr über dein Konto?", ["Du, denn du hast die Schlüssel", "Die Firma, die die App gemacht hat", "Wer die meisten Follower hat"], 0, "Auf Nostr bestimmt keine Firma: Deine Schlüssel sind dein Konto."],
        ["Lightning Piggy ist „Open Source“. Das heißt...", ["Alle können den Code ansehen, daraus lernen und ihn verbessern", "Sein Deckel ist immer offen", "Es hat nur sonntags geöffnet"], 0, "Freundliche Freiwillige bauen es ganz offen, und Familien können sich ihr eigenes bauen."]]
    },
    es: {
      title: "Test del ahorrador listo", sub: "9 preguntas", side: "Lightning Piggy quiere saber: ¿eres un ahorrador listo?",
      of: (i, n) => `Pregunta ${i} de ${n}`, done: (s, n) => `¡${s} de ${n}!`, next: "Siguiente",
      quiz: [
        ["¿Cuántos sats hay en 1 bitcoin?", ["100", "1.000.000", "100.000.000"], 2, "Un bitcoin se puede partir en 100 millones de trocitos que se llaman sats."],
        ["¿Cuántos bitcoins habrá en total?", ["21 millones", "Los que la gente quiera", "1.000 millones"], 0, "Solo 21 millones, y nadie puede hacer más: ni un rey, ni un banco, ni un presidente."],
        ["¿Quién creó Bitcoin?", ["Alguien con el nym Satoshi Nakamoto", "Un gran banco", "El mono Schifty"], 0, "Nadie sabe quién es de verdad Satoshi Nakamoto. ¡Su nym protegió su privacidad!"],
        ["¿Dónde se guardan de verdad los bitcoins de un Lightning Piggy?", ["En la barriga del cerdito", "En el monedero al que está conectado", "Debajo de la cama"], 1, "El cerdito solo mira un monedero y te muestra lo que hay dentro. Nunca guarda los sats él mismo."],
        ["«Si no son tus claves, no son tus monedas» significa...", ["Si otro tiene tus claves, en realidad controla tus monedas", "Las claves están hechas de monedas", "No pierdas nunca las llaves de casa"], 0, "Las claves controlan los bitcoins. Si tienes tus propias claves, nadie puede congelar tus monedas ni quitártelas."],
        ["¿Qué es un nym?", ["Un nombre inventado para internet, así no tienes que dar tu nombre real", "Un tipo de sándwich", "Tu contraseña"], 0, "Muchos bitcoiners y cypherpunks usan nyms, igual que Satoshi."],
        ["¿Con quién debes compartir tu clave privada (nsec) o tu frase semilla?", ["Con nadie, ni con tu mejor amigo", "Con tu mejor amigo", "Con quien lo pida con amabilidad"], 0, "Con nadie. Tampoco con alguien que diga que es de la app. Un adulto puede ayudarte a guardar una copia en un lugar seguro."],
        ["En Nostr, ¿quién controla tu cuenta?", ["Tú, porque tienes las claves", "La empresa que hizo la app", "Quien tenga más seguidores"], 0, "En Nostr no manda ninguna empresa: tus claves son tu cuenta."],
        ["Lightning Piggy es «de código abierto». Eso significa...", ["Cualquiera puede ver, aprender y mejorar su código", "Su tapa siempre está abierta", "Solo abre los domingos"], 0, "Voluntarios muy amables lo construyen a la vista de todos, y las familias pueden construir el suyo."]]
    }
  },
  init: () => ({i: 0, answers: [], picked: null}),
  render(ctx) {
    const {L, G, s, esc} = ctx, n = L.quiz.length;
    let body;
    if (s.i >= n) { ctx.award(); body = `<p class="score">${esc(L.done(s.answers.filter(Boolean).length, n))}</p><button class="btn go" data-act="again">${esc(G.again)}</button>`; }
    else {
      const [q, opts, right, why] = L.quiz[s.i];
      body = `<p class="muted">${esc(L.of(s.i + 1, n))}</p><p class="q">${esc(q)}</p><div class="opts">${opts.map((o, j) =>
        `<button class="opt ${s.picked === null ? "" : j === right ? "right" : j === s.picked ? "wrong" : ""}" data-act="pick" data-v="${j}" ${s.picked === null ? "" : "disabled"}>${"abc"[j]}) ${esc(o)}</button>`).join("")}</div>`;
      if (s.picked !== null) body += ctx.fb(s.picked === right, s.picked === right ? G.right : opts[right], why) + `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)}</button>`;
    }
    return `<h2>${esc(L.title)}</h2>${ctx.dots(n, s.answers, s.i)}${body}`;
  },
  click(act, el, ctx) {
    const s = ctx.s;
    if (act === "pick" && s.picked === null) { s.picked = +el.dataset.v; s.answers.push(s.picked === ctx.L.quiz[s.i][2]); }
    else if (act === "next") { s.i++; s.picked = null; }
    else if (act === "again") ctx.reset();
    else return false;
  }
});
