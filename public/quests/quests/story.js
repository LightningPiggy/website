/* Story time: Lightning Piggy's Origin Story (book pages page_story(c,1) and page_story(c,2), STORY data).
   A picture-book: one scene per screen, Next/Back, progress dots. Bolt on the last scene. */
(function () {
  // Scene keys in the book's order (book.py STORY). The first 5 are part 1, the rest part 2.
  const KEYS = ["piggy", "storm", "rabbithole", "hodlnaut", "schifty", "craig", "rabbit", "satoshi+hal", "torogoz"];
  const PART1 = 5;

  // Simple inline scenes for the two pictures that are not a single hero (as story_pic() draws them in the book).
  function scene(key, alt, esc, img) {
    const pig = `<image href="img/hero/piggy.webp" x="14" y="92" width="94" height="94"/>`;
    if (key === "storm") return `<svg class="sty-svg" viewBox="0 0 200 200" role="img" aria-label="${esc(alt)}">
      <rect x="2" y="2" width="196" height="196" rx="18" fill="#3B2E5A" stroke="#1e1630" stroke-width="4"/>
      <g fill="#B9B3C9"><circle cx="58" cy="50" r="20"/><circle cx="80" cy="40" r="24"/><circle cx="102" cy="52" r="18"/><rect x="40" y="50" width="78" height="18" rx="9"/>
      <circle cx="132" cy="44" r="16"/><circle cx="150" cy="36" r="19"/><circle cx="168" cy="46" r="14"/><rect x="120" y="44" width="58" height="16" rx="8"/></g>
      <path d="M112 62 92 112h16l-10 40 34-56h-17l11-34z" fill="#ffd700" stroke="#1e1630" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#9fb6ff" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M40 86l-5 12M150 84l-5 12M170 110l-5 12M130 130l-5 12"/></g>
      ${pig}</svg>`;
    if (key === "rabbithole") return `<svg class="sty-svg" viewBox="0 0 200 200" role="img" aria-label="${esc(alt)}">
      <rect x="2" y="2" width="196" height="196" rx="18" fill="#7DC95E" stroke="#1e1630" stroke-width="4"/>
      <rect x="2" y="2" width="196" height="70" rx="18" fill="#bfe6ff"/><rect x="2" y="56" width="196" height="16" fill="#7DC95E"/>
      <g fill="#4f9a3a"><path d="M20 70l10-22 10 22zM160 70l12-28 12 28z"/></g>
      <ellipse cx="100" cy="150" rx="62" ry="30" fill="#2A1D12" stroke="#1e1630" stroke-width="3"/>
      <image href="img/hero/piggy.webp" x="58" y="62" width="84" height="94"/></svg>`;
    if (key === "satoshi+hal") return `<div class="sty-two" role="img" aria-label="${esc(alt)}">${img("img/hero/satoshi.webp", "Satoshi", "sty-img")}${img("img/hero/hal.webp", "Hal", "sty-img")}</div>`;
    return img(`img/hero/${key}.webp`, alt, "sty-img");
  }

  LPQ.register({
    id: "story", group: "story", hero: "piggy", bolt: true,
    css: `.sty-book{background:var(--soft);border:3px solid var(--line);border-radius:22px;padding:14px;display:grid;gap:12px;max-width:640px;margin:0 auto}
.sty-book.p2{background:var(--gold-soft)}
.sty-pic{display:flex;justify-content:center;align-items:center;min-height:180px}
.sty-pic .sty-img{max-width:100%;width:220px;height:auto;max-height:240px;object-fit:contain}
.sty-two{display:flex;gap:6px;justify-content:center;max-width:100%}
.sty-two .sty-img{width:46%;max-width:170px}
.sty-svg{width:220px;max-width:100%;height:auto;display:block}
.sty-txt{font-size:clamp(17px,4.6vw,21px);line-height:1.5;margin:0;overflow-wrap:anywhere}
.sty-part{font-family:"Luckiest Guy",cursive;color:var(--purple);letter-spacing:.5px;margin:0}
.sty-count{color:var(--muted);font-weight:700;text-align:center;margin:0}
.sty-nav{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;max-width:640px;margin:12px auto 0}
.sty-nav .btn{min-height:48px;width:100%}
.sty-end{font-family:"Luckiest Guy",cursive;color:var(--pink);font-size:clamp(24px,7vw,32px);text-align:center;margin:4px 0 0}
.sty-book + .dots,.sty-dots{justify-content:center}`,
    text: {
      en: {
        title: "Story Time", sub: "Lightning Piggy's Origin Story", side: "Snuggle up! This is how I escaped from the farm and found a new world.",
        h: "Lightning Piggy's Origin Story", kind: "Once upon a time...", part1: "Part 1", part2: "Part 2",
        back: "Back", next: "Next", again: "Read it again", count: (i, n) => `Page ${i} of ${n}`,
        end: "The Beginning :)", endHead: "Well done!", endWhy: "You read the whole story! Lightning Piggy is free, and now he helps you save too.",
        more: "Read the original story at lightningpiggy.com/about/origin-story",
        scenes: [
          ["Lightning Piggy was born on a huge, crowded farm. He and his family were packed in tight, with no room to run and play, and they were never free.", "Lightning Piggy"],
          ["One night, as a truck carried him away, a massive thunderstorm rolled in. CRACK! Lightning struck the truck! The little pig ran free, and the farmer chased him into a dark forest.", "A thunderstorm with a lightning bolt, and the little pig running free"],
          ["To escape, he dived down a rabbit hole. He heard voices outside, so he kept on running, deeper and deeper. It turned out the hole was very deep indeed!", "The little pig jumping down a rabbit hole"],
          ["Down in the dark he saw a floating figure: a space cat called Hodlnaut! Hodlnaut gave him a headlight in the shape of a lightning bolt, so that he could find the way.", "Hodlnaut the space cat"],
          ["Next he met a golden monkey called Schifty, who tried to swap the light for a dumb lump of rock. The piggy politely said \"No, thank you!\" and Schifty swung away on the tree roots.", "Schifty the golden monkey"],
          ["Lost, hungry and scared, the piggy met a rat called Craig. Craig sent him the wrong way: straight towards a nest of killer ants! Uh-oh!", "Craig the rat"],
          ["Luckily, an orange-eyed white rabbit who knew the hole well jumped to the rescue. She gave the piggy a map with a route to the secret Chamber of Answers.", "The White Rabbit"],
          ["Following the map, he found the Chamber of Answers, where two cypherpunks, Satoshi the owl and Hal the panther, were busy writing code.", "Satoshi the owl and Hal the panther"],
          ["They gave Lightning Piggy a brightly coloured songbird called Torogoz, to lead him out to a new world, where everyone is free to live their lives and save for their family's future.", "Torogoz the songbird"]]
      },
      da: {
        title: "Historietid", sub: "Lightning Piggys oprindelseshistorie", side: "Find en hyggelig plads! Sådan slap jeg væk fra gården og fandt en ny verden.",
        h: "Lightning Piggys oprindelseshistorie", kind: "Der var engang...", part1: "Del 1", part2: "Del 2",
        back: "Tilbage", next: "Næste", again: "Læs den igen", count: (i, n) => `Side ${i} af ${n}`,
        end: "Begyndelsen :)", endHead: "Godt gået!", endWhy: "Du har læst hele historien! Lightning Piggy er fri, og nu hjælper han også dig med at spare op.",
        more: "Læs den originale historie på lightningpiggy.com/about/origin-story",
        scenes: [
          ["Lightning Piggy blev født på en kæmpestor, overfyldt gård. Han og hans familie stod tæt pakket, uden plads til at løbe og lege, og de var aldrig frie.", "Lightning Piggy"],
          ["En nat, mens en lastbil kørte ham væk, kom et voldsomt tordenvejr. KRAK! Lynet slog ned i lastbilen! Den lille gris slap fri, og bonden jagtede ham ind i en mørk skov.", "Et tordenvejr med et lyn, og den lille gris, der løber fri"],
          ["For at slippe væk dykkede han ned i et kaninhul. Han hørte stemmer udenfor, så han blev ved med at løbe, dybere og dybere. Det viste sig, at hullet var meget, meget dybt!", "Den lille gris, der hopper ned i et kaninhul"],
          ["Nede i mørket så han en svævende skikkelse: en rumkat ved navn Hodlnaut! Hodlnaut gav ham en pandelampe formet som et lyn, så han kunne finde vej.", "Rumkatten Hodlnaut"],
          ["Derefter mødte han en gylden abe ved navn Schifty, som ville bytte lyset for en dum klump sten. Grisen sagde høfligt \"Nej tak!\", og Schifty svingede sig væk i trærødderne.", "Den gyldne abe Schifty"],
          ["Fortabt, sulten og bange mødte grisen en rotte ved navn Craig. Craig sendte ham den forkerte vej: lige mod en rede af dræbermyrer! Åh nej!", "Rotten Craig"],
          ["Heldigvis sprang en hvid kanin med orange øjne, som kendte hullet godt, til undsætning. Hun gav grisen et kort med vejen til det hemmelige Svarenes Kammer.", "Den Hvide Kanin"],
          ["Han fulgte kortet og fandt Svarenes Kammer, hvor to cypherpunks, uglen Satoshi og panteren Hal, havde travlt med at skrive kode.", "Uglen Satoshi og panteren Hal"],
          ["De gav Lightning Piggy en farverig sangfugl ved navn Torogoz, som skulle føre ham ud til en ny verden, hvor alle er frie til at leve deres liv og spare op til familiens fremtid.", "Sangfuglen Torogoz"]]
      },
      de: {
        title: "Geschichte", sub: "Wie für Lightning Piggy alles begann", side: "Mach es dir gemütlich! So bin ich vom Bauernhof entkommen und habe eine neue Welt gefunden.",
        h: "Wie alles begann", kind: "Es war einmal...", part1: "Teil 1", part2: "Teil 2",
        back: "Zurück", next: "Weiter", again: "Noch mal lesen", count: (i, n) => `Seite ${i} von ${n}`,
        end: "Der Anfang :)", endHead: "Super gemacht!", endWhy: "Du hast die ganze Geschichte gelesen! Lightning Piggy ist frei, und jetzt hilft er auch dir beim Sparen.",
        more: "Die Originalgeschichte (Englisch) findest du auf lightningpiggy.com/about/origin-story",
        scenes: [
          ["Lightning Piggy kam auf einem riesigen, überfüllten Bauernhof zur Welt. Er und seine Familie lebten dicht zusammengepfercht, ohne Platz zum Rennen und Spielen, und sie waren nie frei.", "Lightning Piggy"],
          ["Eines Nachts, als ihn ein Lastwagen wegbrachte, zog ein heftiges Gewitter auf. KRACH! Der Blitz schlug in den Lastwagen ein! Das kleine Schwein kam frei, und der Bauer jagte ihn in einen dunklen Wald.", "Ein Gewitter mit einem Blitz und das kleine Schwein, das in die Freiheit rennt"],
          ["Um zu entkommen, sprang er in einen Kaninchenbau. Draußen hörte er Stimmen, also rannte er weiter, tiefer und tiefer. Der Bau war wirklich sehr, sehr tief!", "Das kleine Schwein springt in einen Kaninchenbau"],
          ["Unten im Dunkeln sah er eine schwebende Gestalt: eine Weltraumkatze namens Hodlnaut! Hodlnaut schenkte ihm eine Stirnlampe in Form eines Blitzes, damit er den Weg finden konnte.", "Die Weltraumkatze Hodlnaut"],
          ["Dann traf er einen goldenen Affen namens Schifty, der die Lampe gegen einen dummen Steinklumpen tauschen wollte. Das Schweinchen sagte höflich „Nein, danke!“, und Schifty schwang sich an den Baumwurzeln davon.", "Der goldene Affe Schifty"],
          ["Verirrt, hungrig und ängstlich traf das Schweinchen eine Ratte namens Craig. Craig schickte ihn in die falsche Richtung: direkt zu einem Nest voller Killerameisen! Oh nein!", "Die Ratte Craig"],
          ["Zum Glück eilte ein weißes Kaninchen mit orangen Augen zu Hilfe, das den Bau gut kannte. Es gab dem Schweinchen eine Karte mit dem Weg zur geheimen Kammer der Antworten.", "Das Weiße Kaninchen"],
          ["Mit der Karte fand er die Kammer der Antworten. Dort schrieben zwei Cypherpunks fleißig Code: die Eule Satoshi und der Panther Hal.", "Die Eule Satoshi und der Panther Hal"],
          ["Sie gaben Lightning Piggy einen bunten Singvogel namens Torogoz. Er führte ihn hinaus in eine neue Welt, in der alle frei leben und für die Zukunft ihrer Familie sparen können.", "Der Singvogel Torogoz"]]
      },
      es: {
        title: "Hora del cuento", sub: "La historia de cómo empezó todo", side: "¡Acomódate! Así escapé de la granja y encontré un mundo nuevo.",
        h: "La historia de Lightning Piggy", kind: "Había una vez...", part1: "Parte 1", part2: "Parte 2",
        back: "Atrás", next: "Siguiente", again: "Leer otra vez", count: (i, n) => `Página ${i} de ${n}`,
        end: "El principio :)", endHead: "¡Muy bien!", endWhy: "¡Has leído toda la historia! Lightning Piggy es libre, y ahora también te ayuda a ti a ahorrar.",
        more: "Lee la historia original en lightningpiggy.com/about/origin-story",
        scenes: [
          ["Lightning Piggy nació en una granja enorme y abarrotada. Él y su familia vivían muy apretados, sin espacio para correr y jugar, y nunca eran libres.", "Lightning Piggy"],
          ["Una noche, mientras un camión se lo llevaba, llegó una tormenta enorme. ¡CRAC! ¡Un rayo cayó sobre el camión! El cerdito escapó, y el granjero lo persiguió hasta un bosque oscuro.", "Una tormenta con un rayo y el cerdito que escapa corriendo"],
          ["Para escapar, se metió en una madriguera de conejo. Oyó voces fuera, así que siguió corriendo, cada vez más hondo. ¡La madriguera era profundísima!", "El cerdito saltando a una madriguera de conejo"],
          ["Abajo, en la oscuridad, vio una figura flotando: ¡un gato espacial llamado Hodlnaut! Hodlnaut le dio una linterna frontal con forma de rayo para que pudiera encontrar el camino.", "Hodlnaut, el gato espacial"],
          ["Luego conoció a un mono dorado llamado Schifty, que quiso cambiarle la luz por una tonta piedra. El cerdito dijo con educación: «¡No, gracias!», y Schifty se fue columpiándose por las raíces.", "Schifty, el mono dorado"],
          ["Perdido, hambriento y asustado, el cerdito conoció a una rata llamada Craig. Craig lo mandó por el camino equivocado: ¡directo a un nido de hormigas asesinas! ¡Oh, no!", "Craig, la rata"],
          ["Por suerte, un conejo blanco de ojos naranjas, que conocía muy bien la madriguera, saltó al rescate. Le dio al cerdito un mapa con el camino a la secreta Cámara de las Respuestas.", "El Conejo Blanco"],
          ["Siguiendo el mapa, encontró la Cámara de las Respuestas, donde dos cypherpunks, el búho Satoshi y la pantera Hal, estaban muy ocupados escribiendo código.", "El búho Satoshi y la pantera Hal"],
          ["Le dieron a Lightning Piggy un pájaro cantor de colores vivos llamado Torogoz, para guiarlo hacia un mundo nuevo, donde todos son libres de vivir su vida y ahorrar para el futuro de su familia.", "Torogoz, el pájaro cantor"]]
      }
    },
    init: () => ({i: 0, seen: 1}),
    render(ctx) {
      const {L, s, esc} = ctx, n = L.scenes.length, i = Math.max(0, Math.min(n - 1, s.i)), last = i === n - 1;
      const [txt, alt] = L.scenes[i];
      if (last) ctx.award();
      const results = Array.from({length: Math.min(s.seen, n)}, () => true).slice(0, i);
      return `<h2>${esc(L.h)}</h2><p class="lead">${esc(L.kind)}</p>
        <div class="sty-dots">${ctx.dots(n, results, i)}</div>
        <div class="sty-book${i >= PART1 ? " p2" : ""}">
          <p class="sty-part">${esc(i < PART1 ? L.part1 : L.part2)}</p>
          <div class="sty-pic">${scene(KEYS[i], alt, esc, ctx.img)}</div>
          <p class="sty-txt">${esc(txt)}</p>
          ${last ? `<p class="sty-end">${esc(L.end)}</p>${ctx.fb(true, L.endHead, L.endWhy)}<p class="muted">${esc(L.more)}</p>` : ""}
          <p class="sty-count" aria-live="polite">${esc(L.count(i + 1, n))}</p>
        </div>
        <div class="sty-nav">
          <button class="btn" data-act="back"${i === 0 ? " disabled" : ""}>&larr; ${esc(L.back)}</button>
          ${last ? `<button class="btn go" data-act="again" data-autofocus>${esc(L.again)}</button>`
                 : `<button class="btn go" data-act="next" data-autofocus>${esc(L.next)} &rarr;</button>`}
        </div>`;
    },
    click(act, el, ctx) {
      const s = ctx.s, n = ctx.L.scenes.length;
      if (act === "next") { s.i = Math.min(n - 1, s.i + 1); s.seen = Math.max(s.seen, s.i + 1); }
      else if (act === "back") s.i = Math.max(0, s.i - 1);
      else if (act === "again") s.i = 0;
      else return false;
    },
    key(e, ctx) {
      // Only plain arrows, and never while typing (e.g. in the nym box): those keys move the text cursor.
      const t = e.target, tag = t && t.tagName ? t.tagName.toLowerCase() : "";
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
      const s = ctx.s, n = ctx.L.scenes.length;
      if (e.key === "ArrowRight") { s.i = Math.min(n - 1, s.i + 1); s.seen = Math.max(s.seen, s.i + 1); return true; }
      if (e.key === "ArrowLeft") { s.i = Math.max(0, s.i - 1); return true; }
    },
    KEYS, PART1
  });
})();
