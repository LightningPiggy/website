/* My Sats Savings Tracker (book pages "My Sats Savings Tracker": page_tracker, and the chore list CHORES
   from "Sats Maths: Chores for Sats" in generator/book.py).
   The child picks a goal, colours in a jar of 20 coins as they save, and ticks chores that add sats.
   Pretend sats only: no wallet, no money. Everything is kept in this browser with ctx.save. */
(function () {
  const STEPS = 20;
  const MAXGOAL = 100000000;          /* 1 bitcoin is plenty for a piggy bank */
  const MINGOAL = 20;                 /* at least 1 sat per coin */
  const MAXWHAT = 40;
  const MAXLOG = 400;
  const PRESETS = [200, 1000, 2100, 21000];
  /* the book's chore list (CHORES in book.py): sats per chore; names are in text.<lang>.chores */
  const CHORE_SATS = [50, 20, 100, 30];

  /* "21000", "21,000", "21.000", "21 000" -> 21000; anything else (decimals, letters) -> null */
  function parseSats(v) {
    const t = String(v == null ? "" : v).trim().replace(/\s*sats?$/i, "");
    if (!/^\d+$/.test(t) && !/^\d{1,3}([.,\s]\d{3})+$/.test(t)) return null;
    const n = parseInt(t.replace(/[.,\s]/g, ""), 10);
    return Number.isFinite(n) ? n : null;
  }

  /* the sats needed to colour in coin i (0-based): coin 20 is exactly the goal */
  const threshold = (goal, i) => Math.ceil(goal * (i + 1) / STEPS);

  /* total, coins coloured, percent (whole number, 0-100) and how many sats are still missing */
  function progress(total, goal) {
    if (!(goal > 0)) return {total, steps: 0, pct: 0, left: 0, reached: false};
    let steps = 0;
    while (steps < STEPS && total >= threshold(goal, steps)) steps++;
    const pct = Math.min(100, Math.floor(total * 100 / goal));
    return {total, steps, pct, left: Math.max(0, goal - total), reached: total >= goal};
  }

  /* a log entry is {c: chore index} or {a: sats from colouring in coins} */
  const entrySats = e => e && Number.isInteger(e.c) && CHORE_SATS[e.c] ? CHORE_SATS[e.c] : (e && Number.isInteger(e.a) && e.a > 0 && e.a <= MAXGOAL ? e.a : 0);
  /* keep only {c} or {a}, so a broken saved entry can never show "undefined" */
  const clean = e => Number.isInteger(e.c) && CHORE_SATS[e.c] ? {c: e.c} : {a: e.a};
  const totalOf = log => log.reduce((s, e) => s + entrySats(e), 0);

  function data(ctx) {
    const d = ctx.load("data", null);
    const out = {what: "", goal: 0, log: []};
    if (d && typeof d === "object") {
      if (typeof d.what === "string") out.what = d.what.slice(0, MAXWHAT);
      if (Number.isInteger(d.goal) && d.goal >= MINGOAL && d.goal <= MAXGOAL) out.goal = d.goal;
      if (Array.isArray(d.log)) out.log = d.log.filter(e => entrySats(e) > 0).map(clean).slice(-MAXLOG);
    }
    return out;
  }
  const put = (ctx, d) => ctx.save("data", {what: d.what, goal: d.goal, log: d.log.slice(-MAXLOG)});

  const coinSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true" class="tk-coin"><circle cx="20" cy="20" r="17" fill="${on ? "#FFD700" : "none"}" stroke="currentColor" stroke-width="3"/>${on ? `<path d="M23 8 13 22h6l-3 10 11-15h-6l3-9z" fill="#1E1630"/>` : ""}</svg>`;

  LPQ.register({
    id: "tracker", group: "create", hero: "mcpiggy", bolt: false,
    css: `.tk-goal{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;margin:8px 0 10px}
.tk-goal label{display:block;font-weight:700;margin:0 0 4px}
.tk-goal .txt{width:100%;min-height:48px;box-sizing:border-box;max-width:100%}
.tk-presets{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px}
.tk-presets .btn{min-height:44px}
.tk-big{font-family:"Luckiest Guy",cursive;color:var(--purple);font-size:clamp(22px,6vw,30px);margin:6px 0;overflow-wrap:anywhere}
.tk-bar{height:22px;border-radius:12px;border:3px solid var(--ink);background:var(--panel);overflow:hidden;max-width:100%}
.tk-bar i{display:block;height:100%;background:var(--gold)}
.tk-jarwrap{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:14px;align-items:end;margin:10px 0}
.tk-lid{height:16px;margin:0 18%;border:3px solid var(--ink);border-bottom:0;border-radius:10px 10px 0 0;background:var(--pink)}
.tk-jar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:8px;border:3px solid var(--ink);border-radius:18px 18px 28px 28px;background:var(--soft);max-width:420px}
.tk-jar button{min-height:48px;aspect-ratio:1;border:2px solid var(--line);border-radius:50%;background:var(--panel);color:var(--muted);padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;font-size:12px;line-height:1;cursor:pointer}
.tk-jar button.on{background:var(--gold-soft);border-color:var(--gold);color:var(--ink)}
.tk-jar button:focus-visible{outline:3px solid var(--purple);outline-offset:2px}
.tk-coin{width:60%;height:auto;max-width:34px}
.tk-side img{max-width:100%;height:auto}
.tk-side p{font-weight:700;text-align:center;margin:4px 0 0}
.tk-chores{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}
.tk-chores li{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 10px;border:2px dashed var(--gold);border-radius:14px;background:var(--gold-soft)}
.tk-chores .tk-n{flex:1 1 140px;min-width:0;font-weight:700;overflow-wrap:anywhere}
.tk-chores .tk-x{color:var(--muted);font-weight:700}
.tk-chores .btn{min-height:44px}
.tk-log{margin:6px 0;padding-left:20px}
@media(max-width:600px){.tk-jarwrap{grid-template-columns:minmax(0,1fr)}.tk-side{display:none}}`,
    text: {
      en: {
        title: "My Sats Savings Tracker", sub: "Set a goal and colour in your coins",
        side: "McPiggy saves a little every week. Pick a goal, do your chores and watch your jar fill up!",
        kind: "Saving", h: "My Sats Savings Tracker",
        lead: "Saving is a superpower! Pick a goal, then colour in one coin each time you save.",
        pretend: "These are pretend sats for practice. Nothing here is real money, and nothing leaves this browser.",
        s1: "1. My goal", what: "I'm saving for:", whatPh: "a new bike", goalL: "My goal:", goalPh: "1000",
        sats: "sats", setGoal: "Save my goal", quick: "Or pick a goal:",
        badGoal: "Hmm, type a whole number of sats, like 1000 or 21,000.",
        tooBig: n => `That's a huge goal! Try ${n} sats or less.`,
        tooSmall: n => `Aim a bit higher! A goal needs at least ${n} sats, so every coin is worth at least 1 sat.`,
        noGoal: "Set a goal first, then you can start colouring in coins.",
        goalSet: "Goal saved!",
        s2: "2. My savings jar",
        jarLead: "Each coin is one step towards your goal. Tap the next empty coin each time you save.",
        perCoin: (n, exact) => `Each coin = ${exact ? "" : "about "}${n} sats`,
        coinLabel: (i, n, on) => `Coin ${i}: ${n} sats${on ? ", coloured in" : ""}`,
        already: "That coin is already coloured in. Well done!",
        saved: (t, g) => `${t} of ${g} sats`,
        forWhat: w => `Saving for: ${w}`,
        left: n => `${n} sats to go`,
        coins: (c, n) => `${c} of ${n} coins coloured in`,
        sideTxt: "Every coin brings you closer to your goal!",
        cheer: [
          "Every big goal starts with one coin. You can do it!",
          "You've started! The first coin is the hardest.",
          "A quarter of the way there. Keep going!",
          "Halfway! McPiggy is doing a happy dance.",
          "Three quarters done. You're nearly there!",
          "Almost there! Just a few more sats.",
          "You did it! You reached your goal. Saving really is a superpower!"],
        s3: "3. My chore chart",
        choreLead: "Lots of families use Lightning Piggy to pay sats for helping at home. Tap a chore when you've done it to add its sats.",
        chores: ["Tidy your room", "Feed the cat", "Do your homework", "Wash the dishes"],
        did: n => `Done! +${n} sats`,
        times: n => `×${n}`,
        recent: "Latest savings",
        logChore: (name, n) => `${name}: +${n} sats`,
        logCoin: n => `Coloured in coins: +${n} sats`,
        undo: "Undo the last one", clear: "Start again", clearSure: "Yes, empty my jar", keep: "No, keep it",
        clearQ: "Empty the jar and start again? Your goal stays.",
        cleared: "Your jar is empty again. Ready for a new start!",
        undone: "Taken back.",
        tip: "Your goal and jar are saved only in this browser. Ask a grown-up to help you save real sats in your Lightning Piggy!"
      },
      da: {
        title: "Min sats-sparetracker", sub: "Sæt et mål og farvelæg dine mønter",
        side: "McPiggy sparer lidt op hver uge. Vælg et mål, lav dine pligter og se din krukke blive fyldt!",
        kind: "Opsparing", h: "Min sats-sparetracker",
        lead: "At spare op er en superkraft! Vælg et mål, og farvelæg én mønt, hver gang du sparer.",
        pretend: "Det her er bare øve-sats. Det er ikke rigtige penge, og intet forlader denne browser.",
        s1: "1. Mit mål", what: "Jeg sparer op til:", whatPh: "en ny cykel", goalL: "Mit mål:", goalPh: "1000",
        sats: "sats", setGoal: "Gem mit mål", quick: "Eller vælg et mål:",
        badGoal: "Hmm, skriv et helt antal sats, fx 1000 eller 21.000.",
        tooBig: n => `Det er et kæmpe mål! Prøv ${n} sats eller mindre.`,
        tooSmall: n => `Sigt lidt højere! Et mål skal være mindst ${n} sats, så hver mønt er mindst 1 sat værd.`,
        noGoal: "Sæt et mål først, så kan du begynde at farvelægge mønter.",
        goalSet: "Målet er gemt!",
        s2: "2. Min sparekrukke",
        jarLead: "Hver mønt er et skridt mod dit mål. Tryk på den næste tomme mønt, hver gang du sparer.",
        perCoin: (n, exact) => `Hver mønt = ${exact ? "" : "cirka "}${n} sats`,
        coinLabel: (i, n, on) => `Mønt ${i}: ${n} sats${on ? ", farvelagt" : ""}`,
        already: "Den mønt er allerede farvelagt. Godt gået!",
        saved: (t, g) => `${t} af ${g} sats`,
        forWhat: w => `Sparer op til: ${w}`,
        left: n => `${n} sats tilbage`,
        coins: (c, n) => `${c} af ${n} mønter farvelagt`,
        sideTxt: "Hver mønt bringer dig tættere på dit mål!",
        cheer: [
          "Alle store mål starter med én mønt. Du kan klare det!",
          "Du er i gang! Den første mønt er den sværeste.",
          "En fjerdedel af vejen er klaret. Bliv ved!",
          "Halvvejs! McPiggy laver en glædesdans.",
          "Tre fjerdedele klaret. Du er næsten der!",
          "Næsten i mål! Kun nogle få sats mere.",
          "Du klarede det! Du nåede dit mål. At spare op er virkelig en superkraft!"],
        s3: "3. Mit pligtskema",
        choreLead: "Mange familier bruger Lightning Piggy til at betale sats for at hjælpe derhjemme. Tryk på en pligt, når du har lavet den, for at lægge dens sats til.",
        chores: ["Ryd op på værelset", "Giv katten mad", "Lav lektier", "Tag opvasken"],
        did: n => `Klaret! +${n} sats`,
        times: n => `×${n}`,
        recent: "Det har du sparet senest",
        logChore: (name, n) => `${name}: +${n} sats`,
        logCoin: n => `Farvelagte mønter: +${n} sats`,
        undo: "Fortryd den sidste", clear: "Start forfra", clearSure: "Ja, tøm min krukke", keep: "Nej, behold den",
        clearQ: "Tøm krukken og start forfra? Dit mål bliver gemt.",
        cleared: "Din krukke er tom igen. Klar til en ny start!",
        undone: "Fortrudt.",
        tip: "Dit mål og din krukke gemmes kun i denne browser. Spørg en voksen, om I sammen kan spare rigtige sats op i din Lightning Piggy!"
      },
      de: {
        title: "Mein Sats-Sparplan", sub: "Setz dir ein Ziel und mal deine Münzen aus",
        side: "McPiggy spart jede Woche ein bisschen. Such dir ein Ziel aus, hilf zu Hause mit und schau zu, wie dein Glas voll wird!",
        kind: "Sparen", h: "Mein Sats-Sparplan",
        lead: "Sparen ist eine Superkraft! Such dir ein Ziel aus und mal jedes Mal eine Münze aus, wenn du sparst.",
        pretend: "Das hier sind nur Übungs-Sats. Es ist kein echtes Geld, und nichts verlässt diesen Browser.",
        s1: "1. Mein Ziel", what: "Ich spare für:", whatPh: "ein neues Fahrrad", goalL: "Mein Ziel:", goalPh: "1000",
        sats: "Sats", setGoal: "Mein Ziel speichern", quick: "Oder such dir ein Ziel aus:",
        badGoal: "Hmm, schreib eine ganze Zahl, zum Beispiel 1.000 oder 21.000.",
        tooBig: n => `Das ist ja ein riesiges Ziel! Versuch es mit ${n} Sats oder weniger.`,
        tooSmall: n => `Nimm dir ruhig ein bisschen mehr vor! Dein Ziel braucht mindestens ${n} Sats, damit jede Münze mindestens 1 Sat wert ist.`,
        noGoal: "Setz dir zuerst ein Ziel, dann kannst du Münzen ausmalen.",
        goalSet: "Dein Ziel ist gespeichert!",
        s2: "2. Mein Sparglas",
        jarLead: "Jede Münze ist ein Schritt zu deinem Ziel. Tippe jedes Mal, wenn du sparst, auf die nächste leere Münze.",
        perCoin: (n, exact) => `Jede Münze = ${exact ? "" : "etwa "}${n} Sats`,
        coinLabel: (i, n, on) => `Münze ${i}: ${n} Sats${on ? ", ausgemalt" : ""}`,
        already: "Diese Münze ist schon ausgemalt. Super gemacht!",
        saved: (t, g) => `${t} von ${g} Sats`,
        forWhat: w => `Ich spare für: ${w}`,
        left: n => `Noch ${n} Sats bis zum Ziel`,
        coins: (c, n) => `${c} von ${n} Münzen ausgemalt`,
        sideTxt: "Jede Münze bringt dich deinem Ziel näher!",
        cheer: [
          "Jedes große Ziel fängt mit einer Münze an. Du schaffst das!",
          "Du hast angefangen! Die erste Münze ist die schwerste.",
          "Ein Viertel ist geschafft. Weiter so!",
          "Halbzeit! McPiggy macht einen Freudentanz.",
          "Drei Viertel geschafft. Du bist bald am Ziel!",
          "Fast geschafft! Nur noch ein paar Sats.",
          "Du hast es geschafft! Du hast dein Ziel erreicht. Sparen ist wirklich eine Superkraft!"],
        s3: "3. Mein Helfer-Plan",
        choreLead: "Viele Familien zahlen mit Lightning Piggy Sats fürs Helfen zu Hause. Hast du eine Aufgabe erledigt? Dann tippe auf „Erledigt!“, und ihre Sats kommen in dein Glas.",
        chores: ["Zimmer aufräumen", "Katze füttern", "Hausaufgaben machen", "Abwaschen"],
        did: n => `Erledigt! +${n} Sats`,
        times: n => `×${n}`,
        recent: "Zuletzt gespart",
        logChore: (name, n) => `${name}: +${n} Sats`,
        logCoin: n => `Münzen ausgemalt: +${n} Sats`,
        undo: "Letzten Eintrag zurücknehmen", clear: "Neu anfangen", clearSure: "Ja, mein Glas leeren", keep: "Nein, lieber nicht",
        clearQ: "Das Glas leeren und neu anfangen? Dein Ziel bleibt gespeichert.",
        cleared: "Dein Glas ist wieder leer. Bereit für einen neuen Start!",
        undone: "Zurückgenommen.",
        tip: "Dein Ziel und dein Glas werden nur in diesem Browser gespeichert. Frag einen Erwachsenen, ob ihr zusammen echte Sats in deinem Lightning Piggy sparen könnt!"
      },
      es: {
        title: "Mi registro de ahorro en sats", sub: "Ponte una meta y colorea tus monedas",
        side: "McPiggy ahorra un poquito cada semana. ¡Elige una meta, haz tus tareas y mira cómo se llena tu frasco!",
        kind: "Ahorro", h: "Mi registro de ahorro en sats",
        lead: "¡Ahorrar es un superpoder! Elige una meta y colorea una moneda cada vez que ahorres.",
        pretend: "Estos son sats de práctica. Nada de esto es dinero de verdad y nada sale de este navegador.",
        s1: "1. Mi meta", what: "Ahorro para:", whatPh: "una bici nueva", goalL: "Mi meta:", goalPh: "1.000",
        sats: "sats", setGoal: "Guardar mi meta", quick: "O elige una meta:",
        badGoal: "Mmm, escribe un número entero de sats, por ejemplo 1.000 o 21.000.",
        tooBig: n => `¡Esa meta es enorme! Prueba con ${n} sats o menos.`,
        tooSmall: n => `¡Apunta un poco más alto! Tu meta tiene que ser de al menos ${n} sats, para que cada moneda valga al menos 1 sat.`,
        noGoal: "Primero ponte una meta y luego podrás colorear monedas.",
        goalSet: "¡Meta guardada!",
        s2: "2. Mi frasco de ahorro",
        jarLead: "Cada moneda es un paso hacia tu meta. Toca la siguiente moneda vacía cada vez que ahorres.",
        perCoin: (n, exact) => `Cada moneda = ${exact ? "" : "unos "}${n} sats`,
        coinLabel: (i, n, on) => `Moneda ${i}: ${n} sats${on ? ", coloreada" : ""}`,
        already: "Esa moneda ya está coloreada. ¡Muy bien!",
        saved: (t, g) => `${t} de ${g} sats`,
        forWhat: w => `Ahorro para: ${w}`,
        left: n => `Faltan ${n} sats`,
        coins: (c, n) => `${c} de ${n} monedas coloreadas`,
        sideTxt: "¡Cada moneda te acerca a tu meta!",
        cheer: [
          "Toda gran meta empieza con una moneda. ¡Tú puedes!",
          "¡Ya empezaste! La primera moneda es la más difícil.",
          "Ya llevas una cuarta parte. ¡Sigue así!",
          "¡A mitad de camino! McPiggy está bailando de alegría.",
          "Ya llevas tres cuartas partes. ¡Casi lo tienes!",
          "¡Casi llegas! Solo faltan unos pocos sats.",
          "¡Lo lograste! Alcanzaste tu meta. ¡Ahorrar de verdad es un superpoder!"],
        s3: "3. Mi tabla de tareas",
        choreLead: "Muchas familias usan Lightning Piggy para pagar sats por ayudar en casa. ¿Ya hiciste una tarea? Toca «¡Hecho!» y sus sats irán a tu frasco.",
        chores: ["Ordenar tu cuarto", "Dar de comer al gato", "Hacer los deberes", "Lavar los platos"],
        did: n => `¡Hecho! +${n} sats`,
        times: n => `×${n}`,
        recent: "Lo último que ahorraste",
        logChore: (name, n) => `${name}: +${n} sats`,
        logCoin: n => `Monedas coloreadas: +${n} sats`,
        undo: "Deshacer lo último", clear: "Empezar de nuevo", clearSure: "Sí, vaciar mi frasco", keep: "No, déjalo así",
        clearQ: "¿Vaciar el frasco y empezar de nuevo? Tu meta no cambia.",
        cleared: "Tu frasco está vacío otra vez. ¡A empezar de nuevo!",
        undone: "Deshecho.",
        tip: "Tu meta y tu frasco solo se guardan en este navegador. ¡Pídele a un adulto que te ayude a ahorrar sats de verdad en tu Lightning Piggy!"
      }
    },
    STEPS, CHORE_SATS, PRESETS, MAXGOAL, MINGOAL, parseSats, threshold, progress, totalOf, data,
    init: () => ({draftGoal: null, msg: null, sure: false}),
    cheerIndex(p) {
      if (p.reached) return 6;
      if (p.total <= 0) return 0;
      if (p.pct >= 90) return 5;
      if (p.pct >= 75) return 4;
      if (p.pct >= 50) return 3;
      if (p.pct >= 25) return 2;
      return 1;
    },
    render(ctx) {
      const {L, esc, s} = ctx, d = data(ctx), N = n => ctx.num(n);
      const total = totalOf(d.log), p = progress(total, d.goal);
      const what = d.what;
      const goalTxt = s.draftGoal != null ? s.draftGoal : (d.goal ? String(d.goal) : "");
      const mt = s.msg && L[s.msg.k], msg = mt ? ctx.fb(!!s.msg.ok, typeof mt === "function" ? mt(N(s.msg.n)) : mt, "") : "";

      const goalPart = `<h3 class="sub">${esc(L.s1)}</h3>
        <div class="tk-goal">
          <div><label for="tk-what">${esc(L.what)}</label><input class="txt" id="tk-what" data-f="what" type="text" maxlength="${MAXWHAT}" autocomplete="off" spellcheck="false" placeholder="${esc(L.whatPh)}" value="${esc(what)}"></div>
          <div><label for="tk-goal">${esc(L.goalL)} (${esc(L.sats)})</label><input class="txt" id="tk-goal" data-f="goal" type="text" inputmode="numeric" maxlength="14" autocomplete="off" placeholder="${esc(L.goalPh)}" value="${esc(goalTxt)}"></div>
        </div>
        <div class="row"><button class="btn go" data-act="setgoal">${esc(L.setGoal)}</button></div>
        <p class="muted" style="margin:10px 0 4px">${esc(L.quick)}</p>
        <div class="tk-presets">${PRESETS.map(g => `<button class="btn small${d.goal === g ? " on" : ""}" data-act="preset" data-v="${g}" aria-pressed="${d.goal === g}">${esc(N(g))} ${esc(L.sats)}</button>`).join("")}</div>`;

      let jarPart = `<h3 class="sub">${esc(L.s2)}</h3>`;
      if (!d.goal) jarPart += `<p class="tip">${esc(L.noGoal)}</p>`;
      else {
        const per = d.goal / STEPS, exact = Number.isInteger(per);
        const coins = Array.from({length: STEPS}, (_, i) => i);
        /* fill the jar from the bottom: coin 1 bottom-left, coin 20 top-right */
        const rows = [];
        for (let r = STEPS / 5 - 1; r >= 0; r--) rows.push(...coins.slice(r * 5, r * 5 + 5));
        const jar = rows.map(i => { const on = i < p.steps, th = threshold(d.goal, i);
          return `<button data-act="coin" data-i="${i}" class="${on ? "on" : ""}" aria-pressed="${on}" aria-label="${esc(L.coinLabel(i + 1, N(th), on))}">${coinSvg(on)}<span>${i + 1}</span></button>`; }).join("");
        jarPart += `<p>${esc(L.jarLead)}</p><p class="muted">${esc(L.perCoin(N(exact ? per : Math.round(per)), exact))}</p>
          ${d.what.trim() ? `<p class="tk-big" style="font-size:20px">${esc(L.forWhat(d.what.trim()))}</p>` : ""}
          <p class="tk-big" aria-live="polite">${esc(N(p.pct))}% · ${esc(L.saved(N(total), N(d.goal)))}</p>
          <div class="tk-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}"><i style="width:${p.pct}%"></i></div>
          <p class="muted">${esc(L.coins(p.steps, STEPS))}${p.reached ? "" : " · " + esc(L.left(N(p.left)))}</p>
          ${ctx.fb(true, L.cheer[this.cheerIndex(p)], "")}
          <div class="tk-jarwrap"><div><div class="tk-lid"></div><div class="tk-jar">${jar}</div></div>
          <div class="tk-side">${ctx.hero("mcpiggy", "hero")}<p>${esc(L.sideTxt)}</p></div></div>`;
      }

      const counts = CHORE_SATS.map((_, i) => d.log.filter(e => e.c === i).length);
      const chores = `<h3 class="sub">${esc(L.s3)}</h3><p>${esc(L.choreLead)}</p>
        <ul class="tk-chores">${L.chores.map((name, i) => `<li><span class="tk-n">${esc(name)} · ${esc(N(CHORE_SATS[i]))} ${esc(L.sats)}</span>${counts[i] ? `<span class="tk-x">${esc(L.times(counts[i]))}</span>` : ""}<button class="btn small go" data-act="chore" data-i="${i}" aria-label="${esc(name)}: ${esc(L.did(N(CHORE_SATS[i])))}">${esc(L.did(N(CHORE_SATS[i])))}</button></li>`).join("")}</ul>`;

      const recent = d.log.slice(-5).reverse().map(e => `<li>${esc(Number.isInteger(e.c) ? L.logChore(L.chores[e.c], N(CHORE_SATS[e.c])) : L.logCoin(N(e.a)))}</li>`).join("");
      const tools = d.log.length ? `<h3 class="sub">${esc(L.recent)}</h3><ul class="tk-log">${recent}</ul>
        ${s.sure ? `<p><b>${esc(L.clearQ)}</b></p><div class="row"><button class="btn" data-act="clearyes">${esc(L.clearSure)}</button><button class="btn go" data-act="clearno">${esc(L.keep)}</button></div>`
          : `<div class="row"><button class="btn small" data-act="undo">${esc(L.undo)}</button><button class="btn small" data-act="clear">${esc(L.clear)}</button></div>`}` : "";

      return `<h2>${esc(L.h)}</h2><p class="muted">${esc(L.kind)}</p><p class="lead">${esc(L.lead)}</p>
        <p class="warn">${esc(L.pretend)}</p>${msg}${goalPart}${jarPart}${chores}${tools}<p class="tip">${esc(L.tip)}</p>`;
    },
    setGoal(ctx, raw) {
      const s = ctx.s, d = data(ctx);
      const g = parseSats(raw);
      if (g === null || g <= 0) { s.msg = {ok: false, k: "badGoal"}; return false; }
      if (g < MINGOAL) { s.msg = {ok: false, k: "tooSmall", n: MINGOAL}; return false; }
      if (g > MAXGOAL) { s.msg = {ok: false, k: "tooBig", n: MAXGOAL}; return false; }
      d.goal = g;
      put(ctx, d); s.draftGoal = null; s.msg = {ok: true, k: "goalSet"};
      return true;
    },
    click(act, el, ctx) {
      const s = ctx.s, d = data(ctx);
      s.msg = null;
      if (act !== "clear") s.sure = false;
      if (act === "setgoal") this.setGoal(ctx, s.draftGoal != null ? s.draftGoal : String(d.goal || ""));
      else if (act === "preset") { const g = +el.dataset.v; if (PRESETS.includes(g)) this.setGoal(ctx, String(g)); }
      else if (act === "chore") {
        const i = +el.dataset.i;
        if (!Number.isInteger(i) || !CHORE_SATS[i]) return false;
        d.log.push({c: i}); put(ctx, d);
      } else if (act === "coin") {
        const i = +el.dataset.i;
        if (!d.goal) { s.msg = {ok: false, k: "noGoal"}; return; }
        if (!Number.isInteger(i) || i < 0 || i >= STEPS) return false;
        const need = threshold(d.goal, i) - totalOf(d.log);
        if (need <= 0) { s.msg = {ok: true, k: "already"}; return; }
        d.log.push({a: need}); put(ctx, d);
      } else if (act === "undo") { if (d.log.length) { d.log.pop(); put(ctx, d); s.msg = {ok: true, k: "undone"}; } }
      else if (act === "clear") s.sure = true;
      else if (act === "clearyes") { d.log = []; put(ctx, d); s.msg = {ok: true, k: "cleared"}; }
      else if (act === "clearno") s.sure = false;
      else return false;
    },
    input(el, ctx) {
      const f = el.dataset && el.dataset.f;
      if (f === "what") { const v = String(el.value || "").slice(0, MAXWHAT); if (el.value !== v) el.value = v; const d = data(ctx); d.what = v; put(ctx, d); }
      else if (f === "goal") { const v = String(el.value || "").slice(0, 14); if (el.value !== v) el.value = v; ctx.s.draftGoal = v; }
    },
    key(e, ctx) {
      const f = e && e.target && e.target.dataset && e.target.dataset.f;
      if (e.key === "Enter" && f === "goal") {
        ctx.s.msg = null;
        this.setGoal(ctx, ctx.s.draftGoal != null ? ctx.s.draftGoal : String(data(ctx).goal || ""));
        return true;
      }
    }
  });
})();
