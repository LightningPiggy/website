/* Sats Maths (book pages "Sats Maths: Count & Add", "Chores for Sats" and "Big Numbers"):
   three levels with the book's questions, plus "practice more" with fresh seeded questions of the same kinds. */
(function () {
  const LEVELS = ["easy", "mid", "hard"];
  // the book's chores: Tidy your room 50, Feed the cat 20, Do your homework 100, Wash the dishes 30
  const CHORE_SATS = [50, 20, 100, 30];
  const SAT_PER_BTC = 100000000;
  // The book's questions. t = index into text.bookQ[level]; sec = section heading key shown before it.
  const BOOK = {
    easy: [
      {k: "count", hero: "piggy", n: 3, sec: "s1"}, {k: "count", hero: "penguin", n: 6}, {k: "count", hero: "lion", n: 8},
      {k: "add", hero: "piggy", a: 5, b: 3, t: 0, sec: "s2"}, {k: "sub", hero: "rabbit", a: 9, b: 4, t: 1},
      {k: "mul", hero: "torogoz", a: 2, b: 5, t: 2}, {k: "share", hero: "dino", n: 10, t: 3}],
    mid: [
      {k: "two", hero: "piggy", c1: 0, c2: 1, t: 0}, {k: "times", hero: "penguin", c: 2, n: 3, t: 1},
      {k: "need", hero: "lion", cost: 400, have: 150, t: 2}, {k: "week", hero: "rabbit", c: 3, t: 3},
      {k: "compare", c1: 0, n1: 2, c2: 1, n2: 5, t: 4}, {k: "half", hero: "hodlnaut", n: 240, t: 5}],
    hard: [
      {k: "btc2sats", btc: 0.5, t: 0}, {k: "btc2sats", btc: 0.001, t: 1}, {k: "pool", each: 21000, n: 10, t: 2},
      {k: "weeks", hero: "llama", per: 1500, target: 21000, t: 3}, {k: "percent", hero: "piggy", amt: 2500, pct: 20, t: 4},
      {k: "fee", amt: 21000, t: 5}, {k: "share21", people: 8000000000, t: 6}]
  };
  // Spanish "1 vez", "3 veces"
  const esTimes = n => n === 1 ? "1 vez" : `${n} veces`;
  const PRACTICE_HEROES = ["piggy", "penguin", "lion", "llama", "dino", "torogoz", "hodlnaut", "chicken", "dog", "badger", "squirrel", "satoshi", "kiki"];

  // the right answers: numbers for typed questions, {choice} for the compare question
  function solve(q) {
    const V = CHORE_SATS;
    switch (q.k) {
      case "count": return [q.n];
      case "add": return [q.a + q.b];
      case "sub": return [q.a - q.b];
      case "mul": return [q.a * q.b];
      case "share": return [q.n / 2];
      case "two": return [V[q.c1] + V[q.c2]];
      case "times": return [V[q.c] * q.n];
      case "need": return [q.cost - q.have];
      case "week": return [7 * V[q.c]];
      case "half": return [q.n / 2];
      case "compare": { const p1 = q.n1 * V[q.c1], p2 = q.n2 * V[q.c2]; return {choice: p1 > p2 ? 0 : p1 < p2 ? 1 : 2, p1, p2}; }
      case "btc2sats": return [Math.round(q.btc * SAT_PER_BTC)];
      case "pool": return [q.each * q.n, q.each * q.n / SAT_PER_BTC];
      case "weeks": return [q.target / q.per];
      case "percent": return [q.amt * q.pct / 100];
      case "fee": return [q.amt / 1000];
      case "share21": return [21000000 * SAT_PER_BTC / q.people];
    }
    return [];
  }

  // Typed numbers: "21000", "21,000", "21.000", "21 000", "0.0021", "0,0021", with or without "sats"/"BTC".
  // Returns the value(s) the text can mean, or null.
  function parse(v) {
    let t = String(v == null ? "" : v).toLowerCase().replace(/satoshis?|sats?|btc|weeks?|uger?|wochen?|semanas?|procent|prozent|%/g, "").replace(/[\s ']/g, "");
    if (!t) return null;
    if (/^\d+$/.test(t)) return [+t];
    const out = [];
    // "21,000" / "21.000" / "1.500" are thousands in both languages (never 21 or 1.5); "0.001" is a decimal
    if ((/^\d{1,3}(,\d{3})+$/.test(t) || /^\d{1,3}(\.\d{3})+$/.test(t)) && t[0] !== "0") return [+t.replace(/[.,]/g, "")];
    const i = Math.max(t.lastIndexOf("."), t.lastIndexOf(","));
    if (i >= 0) {
      const ip = t.slice(0, i), dec = t.slice(i + 1), other = t[i] === "." ? "," : ".";
      const okInt = ip === "" || /^\d+$/.test(ip) || new RegExp(`^\\d{1,3}(\\${other}\\d{3})+$`).test(ip);
      if (okInt && /^\d+$/.test(dec)) out.push(parseFloat((ip.split(other).join("") || "0") + "." + dec));
    }
    return out.length ? out : null;
  }
  const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const matches = (typed, want) => { const c = parse(typed); return !!c && c.some(x => close(x, want)); };

  // practice questions of the same kinds, from a seed
  function makePractice(level, seed) {
    const r = LPQ.rng(seed * 7919 + LEVELS.indexOf(level) * 104729 + 13);
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const pick = arr => arr[Math.floor(r() * arr.length)];
    const heroes = () => { const h = LPQ.shuffle(PRACTICE_HEROES, r); return [h[0], h[1]]; };
    const out = [];
    if (level === "easy") {
      let [h, h2] = heroes();
      out.push({k: "count", hero: h, n: int(2, 12)});
      [h, h2] = heroes(); { const a = int(2, 10); out.push({k: "add", hero: h, hero2: h2, a, b: int(1, Math.min(9, 20 - a))}); }
      [h] = heroes(); { const a = int(5, 15); out.push({k: "sub", hero: h, a, b: int(1, a - 1), item: int(0, 3)}); }
      [h] = heroes(); out.push({k: "mul", hero: h, a: int(2, 5), b: int(2, 6)});
      [h, h2] = heroes(); out.push({k: "share", hero: h, hero2: h2, n: 2 * int(2, 10)});
    } else if (level === "mid") {
      let [h] = heroes();
      { const c = LPQ.shuffle([0, 1, 2, 3], r); out.push({k: "two", hero: h, c1: c[0], c2: c[1]}); }
      [h] = heroes(); out.push({k: "times", hero: h, c: int(0, 3), n: int(2, 5)});
      [h] = heroes(); { const cost = 50 * int(4, 18); out.push({k: "need", hero: h, cost, have: 50 * int(1, cost / 50 - 1), item: int(0, 3)}); }
      [h] = heroes(); out.push({k: "week", hero: h, c: int(0, 3)});
      {
        const c = LPQ.shuffle([0, 1, 2, 3], r), c1 = c[0], c2 = c[1], n1 = int(1, 6);
        let n2 = n1 * CHORE_SATS[c1] / CHORE_SATS[c2];
        if (r() < 0.5 || n2 !== Math.floor(n2) || n2 < 1 || n2 > 10) {
          do { n2 = int(1, 8); } while (n2 * CHORE_SATS[c2] === n1 * CHORE_SATS[c1]);
        }
        out.push({k: "compare", c1, n1, c2, n2});
      }
      [h] = heroes(); out.push({k: "half", hero: h, n: 20 * int(2, 25)});
    } else {
      let [h] = heroes();
      out.push({k: "btc2sats", btc: pick([0.5, 0.25, 0.2, 0.1, 0.05, 0.01, 0.002, 0.001, 0.0001])});
      out.push({k: "pool", each: pick([1000, 2000, 5000, 10000, 21000, 50000]), n: int(2, 12)});
      { const per = pick([500, 1000, 1500, 2000, 2500, 3000]); out.push({k: "weeks", hero: h, per, target: per * int(2, 20)}); }
      [h] = heroes(); out.push({k: "percent", hero: h, amt: 500 * int(2, 20), pct: pick([10, 20, 25, 50])});
      out.push({k: "fee", amt: 1000 * int(2, 99)});
      out.push({k: "share21", people: pick([2, 3, 4, 5, 6, 7, 10]) * 1000000000});
    }
    return out;
  }

  const COIN = `<svg viewBox="0 0 32 32" class="mq-coin" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#FFD700" stroke="#1e1630" stroke-width="2"/><circle cx="16" cy="16" r="10" fill="none" stroke="#c99a00" stroke-width="1.5"/><path d="M18 6 10 18h5l-2 8 8-12h-5z" fill="#1e1630"/></svg>`;
  const SPENT = `<svg viewBox="0 0 32 32" class="mq-coin mq-spent" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#FFD700" stroke="#1e1630" stroke-width="2"/><path d="M18 6 10 18h5l-2 8 8-12h-5z" fill="#1e1630"/><path d="M6 6 26 26M26 6 6 26" stroke="#d62d50" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  // coins in rows of five, so they are easy to count
  const coins = (n, spent) => {
    let h = "";
    for (let g = 0; g < n; g += 5) {
      let row = "";
      for (let i = g; i < Math.min(n, g + 5); i++) row += i >= n - (spent || 0) ? SPENT : COIN;
      h += `<span class="mq-five">${row}</span>`;
    }
    return `<span class="mq-coins">${h}</span>`;
  };

  LPQ.register({
    id: "maths", group: "maths", hero: "lion", bolt: true,
    css: `.mq-seg{flex-wrap:wrap;width:auto}
.mq-seg button{padding:8px 12px;flex:1 1 auto}
.mq-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px}
.mq-big{background:var(--gold-soft);border:3px solid var(--line);border-radius:16px;padding:10px 14px;font-weight:700;font-size:clamp(17px,4.6vw,24px);text-align:center;margin:10px 0 16px;overflow-wrap:anywhere}
.mq-chores{width:100%;max-width:460px;border-collapse:collapse;background:var(--gold-soft);border-radius:14px;overflow:hidden;margin:6px 0 16px;font-size:16px}
.mq-chores th,.mq-chores td{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line)}
.mq-chores td:last-child,.mq-chores th:last-child{text-align:right;white-space:nowrap;font-weight:700}
.mq-chores .mq-coin{width:20px;height:20px;vertical-align:-4px;margin-left:4px}
.mq-list{display:grid;gap:14px}
.mq-q{border:2px solid var(--line);border-radius:16px;padding:14px;background:var(--panel);min-width:0}
.mq-q.solved{border-color:var(--good);background:var(--good-bg)}
.mq-head{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:start}
.mq-head img{width:56px;height:56px;object-fit:contain}
.mq-head .mq-txt{font-size:17px;font-weight:700;margin:0;overflow-wrap:anywhere}
.mq-lab{color:var(--purple);margin-right:4px}
.mq-vis{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0;max-width:100%}
.mq-coins{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;max-width:100%}
.mq-five{display:flex;gap:3px;flex:none}
.mq-coin{width:28px;height:28px;display:block;flex:none}
.mq-spent{opacity:.45}
.mq-op{font-size:26px;font-weight:700;color:var(--purple)}
.mq-day{border:2px dashed var(--line);border-radius:10px;padding:4px 6px;max-width:100%;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:13px;font-weight:700}
.mq-ansrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
.mq-a{display:inline-flex;align-items:center;gap:6px;font-weight:700;max-width:100%}
.mq-a .ans{width:9.5em;max-width:calc(100vw - 150px);min-height:48px}
.mq-q .opts{margin:10px 0 0}
.mq-sec{margin:18px 0 6px}
.mq-q .feedback{margin-top:10px}`,
    text: {
      en: {
        title: "Sats Maths", sub: "Count, add and go big", side: "Lightning Lion loves sums. Count the coins, earn sats for chores and try some really big numbers!",
        lead: "Pick a level. Type your answer in the box and press Check. You can write big numbers with or without commas.",
        lv: {easy: "Easy 6+", mid: "Medium 8+", hard: "Hard 11+"},
        lvTitle: {easy: "Sats Maths: Count & Add", mid: "Sats Maths: Chores for Sats", hard: "Sats Maths: Big Numbers"},
        lvSub: {
          easy: "A sat is a tiny piece of a bitcoin. On this page, each coin is worth 1 sat.",
          mid: "Lots of families use Lightning Piggy to pay sats for helping at home. Here is the Lightning Piggy family's chore list:",
          hard: "Bitcoin can be split into 100,000,000 tiny pieces called sats (short for satoshis, named after Bitcoin's mysterious creator, who used the nym Satoshi Nakamoto)."
        },
        oneBtc: "1 bitcoin = 100,000,000 sats",
        sec: {s1: "1. How many sats in each piggy bank?", s2: "2. Story sums"},
        bookQ: {
          easy: ["Lightning Piggy has 5 sats. Hodlnaut gives him 3 more. How many sats does he have now?",
            "The White Rabbit had 9 sats. She spent 4 sats on a carrot. How many sats are left?",
            "Torogoz saves 2 sats every day. How many sats has she saved after 5 days?",
            "Lightning Dino found 10 sats and shared them equally with Lightning Lion. How many sats did each one get?"],
          mid: ["Lightning Piggy tidied his room and fed the cat. How many sats did he earn?",
            "Lightning Penguin did her homework 3 times this week. How many sats is that?",
            "Lightning Lion wants a book that costs 400 sats. He has 150 sats. How many more does he need?",
            "The White Rabbit washed the dishes every day for a whole week. How many sats did she earn?",
            "Which earns more: tidying your room 2 times, or feeding the cat 5 times?",
            "Hodlnaut earned 240 sats and saved half of them. How many sats did Hodlnaut save?"],
          hard: ["How many sats are in half a bitcoin (0.5 BTC)?",
            "How many sats are in 0.001 BTC?",
            "Every hero's sign says 21,000 sats. If 10 heroes put their sats together, how many sats is that? How much is it in BTC?",
            "Lightning Llama saves 1,500 sats every week. How many weeks until she has 21,000 sats?",
            "Lightning Piggy gets 2,500 sats of pocket money and saves 20% of it. How many sats does he save?",
            "Imagine sending sats costs 1 sat for every 1,000 sats you send. What would it cost to send 21,000 sats?",
            "Only 21,000,000 bitcoin will ever exist. If they were shared equally between 8,000,000,000 people, how many sats would each person get?"]
        },
        chore: "Chore", reward: "Reward", chores: ["Tidy your room", "Feed the cat", "Do your homework", "Wash the dishes"],
        choreDid: ["tidied the room", "fed the cat", "did the homework", "washed the dishes"],
        choreIng: ["tidying your room", "feeding the cat", "doing your homework", "washing the dishes"],
        spendOn: ["a carrot", "a sticker", "an apple", "a pencil"], wants: ["a book", "a kite", "a ball", "a puzzle"],
        q: {
          count: (A) => `How many sats are in ${A}'s piggy bank?`,
          add: (A, B, a, b) => `${A} has ${a} sats. ${B} gives ${A} ${b} more. How many sats does ${A} have now?`,
          sub: (A, a, b, item) => `${A} had ${a} sats and spent ${b} ${b === 1 ? "sat" : "sats"} on ${item}. How many sats are left?`,
          mul: (A, a, b) => `${A} saves ${a} sats every day. How many sats has ${A} saved after ${b} days?`,
          share: (A, B, n) => `${A} found ${n} sats and shared them equally with ${B}. How many sats did each one get?`,
          two: (A, d1, d2) => `${A} ${d1} and ${d2}. How many sats did ${A} earn?`,
          times: (A, d, n) => `${A} ${d} ${n} times this week. How many sats is that?`,
          need: (A, thing, cost, have) => `${A} wants ${thing} that costs ${cost} sats. ${A} has ${have} sats. How many more sats does ${A} need?`,
          week: (A, d) => `${A} ${d} every day for a whole week. How many sats did ${A} earn?`,
          compare: (i1, n1, i2, n2) => `Which earns more: ${i1} ${n1} times, or ${i2} ${n2} times?`,
          half: (A, n) => `${A} earned ${n} sats and saved half of them. How many sats did ${A} save?`,
          btc2sats: (b) => `How many sats are in ${b} BTC?`,
          pool: (n, each) => `${n} friends each have ${each} sats. If they put their sats together, how many sats is that? How much is it in BTC?`,
          weeks: (A, per, target) => `${A} saves ${per} sats every week. How many weeks until ${A} has ${target} sats?`,
          percent: (A, amt, pct) => `${A} gets ${amt} sats of pocket money and saves ${pct}% of it. How many sats does ${A} save?`,
          fee: (amt) => `Imagine sending sats costs 1 sat for every 1,000 sats you send. What would it cost to send ${amt} sats?`,
          share21: (p) => `Only 21,000,000 bitcoin will ever exist. If they were shared equally between ${p} people, how many sats would each person get?`
        },
        times: n => `${n} times`, same: "Both earn the same",
        hint: {
          count: "Count the coins slowly, one by one. They are in groups of 5 to help you.",
          add: "Put the two groups together. That is adding (+).",
          sub: "Some sats were spent, so take them away (−). Count the coins that are not crossed out.",
          mul: "The same number of sats every day: add it again and again, or multiply (×).",
          share: "Sharing equally between 2 means making 2 piles that are the same size (÷ 2).",
          two: "Find both chores in the list and add their rewards together.",
          times: "The same reward again and again: multiply (×).",
          need: "Take what they already have away from the price (−).",
          week: "A week has 7 days. Multiply the reward by 7.",
          compare: "Work out both totals first, then compare them.",
          half: "Half means splitting into 2 equal parts (÷ 2).",
          btc2sats: "1 BTC = 100,000,000 sats, so multiply by 100,000,000.",
          pool: "First multiply to find all the sats. Then divide by 100,000,000 to turn sats into BTC.",
          weeks: "How many times does the weekly amount fit into the goal? Divide (÷).",
          percent: "Percent means \"out of 100\". Divide by 100 to find 1%, then multiply.",
          fee: "How many thousands are there in the amount? Divide by 1,000.",
          share21: "First turn 21,000,000 bitcoin into sats (× 100,000,000). Then divide by the number of people."
        },
        satsEach: "sats each", satsPerson: "sats each", weeksU: "weeks", coinsWord: "coins", coinsAria: n => `${n} coins, each worth 1 sat`,
        spentAria: (a, b) => `${a} coins, ${b} of them crossed out`, day: d => `Day ${d}`,
        cmpSame: (p, n1, v1, n2, v2) => `Neither! Both earn ${p} sats (${n1} × ${v1} = ${n2} × ${v2}).`,
        cmpDiff: (n1, v1, p1, n2, v2, p2, win) => `${n1} × ${v1} = ${p1} sats, and ${n2} × ${v2} = ${p2} sats. So ${win} earns more.`,
        empty: "Type a number in the box first.", notYet: "Not quite yet. Have another go!", howTo: "Here is how:",
        rightHead: "Yes, that's right!", sats: "sats", btc: "BTC",
        book: "Book questions", practice: "Practice more", newQs: "New questions", backBook: "Back to the book questions",
        practiceLead: "Brand new questions, just like the book's. Practise as much as you like!",
        progress: (n, t) => `${n} of ${t} solved`,
        levelDone: "You solved every question on this page!", levelWhy: "That is real Sats Maths. You earned the lightning bolt!",
        pracDone: "All solved! Great maths.", pracWhy: "Want even more? Press New questions.",
        tryLevel: "Try another level too, or practise more."
      },
      da: {
        title: "Sats-matematik", sub: "Tæl, læg sammen og regn stort", side: "Lightning Lion elsker regnestykker. Tæl mønterne, tjen sats for pligter, og prøv nogle helt vildt store tal!",
        lead: "Vælg et niveau. Skriv dit svar i feltet, og tryk på Tjek. Du kan skrive store tal med eller uden punktummer.",
        lv: {easy: "Let 6+", mid: "Mellem 8+", hard: "Svær 11+"},
        lvTitle: {easy: "Sats-matematik: Tæl og læg sammen", mid: "Sats-matematik: Pligter for sats", hard: "Sats-matematik: Store tal"},
        lvSub: {
          easy: "En sat er et bittelille stykke af en bitcoin. På denne side er hver mønt 1 sat værd.",
          mid: "Mange familier bruger Lightning Piggy til at betale sats for at hjælpe derhjemme. Her er Lightning Piggy-familiens pligtliste:",
          hard: "En bitcoin kan deles i 100.000.000 bittesmå stykker, der hedder sats (kort for satoshis, opkaldt efter Bitcoins mystiske skaber, som brugte nymmet Satoshi Nakamoto)."
        },
        oneBtc: "1 bitcoin = 100.000.000 sats",
        sec: {s1: "1. Hvor mange sats er der i hver sparegris?", s2: "2. Regnehistorier"},
        bookQ: {
          easy: ["Lightning Piggy har 5 sats. Hodlnaut giver ham 3 mere. Hvor mange sats har han nu?",
            "Den Hvide Kanin havde 9 sats. Hun brugte 4 sats på en gulerod. Hvor mange sats er der tilbage?",
            "Torogoz sparer 2 sats hver dag. Hvor mange sats har hun sparet efter 5 dage?",
            "Lightning Dino fandt 10 sats og delte dem ligeligt med Lightning Lion. Hvor mange sats fik de hver?"],
          mid: ["Lightning Piggy ryddede op på værelset og gav katten mad. Hvor mange sats tjente han?",
            "Lightning Penguin lavede lektier 3 gange i denne uge. Hvor mange sats bliver det?",
            "Lightning Lion vil have en bog, der koster 400 sats. Han har 150 sats. Hvor mange mangler han?",
            "Den Hvide Kanin tog opvasken hver dag i en hel uge. Hvor mange sats tjente hun?",
            "Hvad giver mest: at rydde op på værelset 2 gange eller at give katten mad 5 gange?",
            "Hodlnaut tjente 240 sats og sparede halvdelen. Hvor mange sats sparede Hodlnaut?"],
          hard: ["Hvor mange sats er der i en halv bitcoin (0,5 BTC)?",
            "Hvor mange sats er der i 0,001 BTC?",
            "Alle heltenes skilte siger 21.000 sats. Hvis 10 helte lægger deres sats sammen, hvor mange sats er det så? Hvor meget er det i BTC?",
            "Lightning Llama sparer 1.500 sats hver uge. Hvor mange uger går der, før hun har 21.000 sats?",
            "Lightning Piggy får 2.500 sats i lommepenge og sparer 20 procent af dem. Hvor mange sats sparer han?",
            "Forestil dig, at det koster 1 sat for hver 1.000 sats, du sender. Hvad koster det at sende 21.000 sats?",
            "Der vil kun nogensinde findes 21.000.000 bitcoin. Hvis de blev delt ligeligt mellem 8.000.000.000 mennesker, hvor mange sats ville hver person så få?"]
        },
        chore: "Pligt", reward: "Belønning", chores: ["Ryd op på værelset", "Giv katten mad", "Lav lektier", "Tag opvasken"],
        choreDid: ["ryddede op på værelset", "gav katten mad", "lavede lektier", "tog opvasken"],
        choreIng: ["at rydde op på værelset", "at give katten mad", "at lave lektier", "at tage opvasken"],
        spendOn: ["en gulerod", "et klistermærke", "et æble", "en blyant"], wants: ["en bog", "en drage", "en bold", "et puslespil"],
        q: {
          count: (A) => `Hvor mange sats er der i ${A}s sparegris?`,
          add: (A, B, a, b) => `${A} har ${a} sats. ${B} giver ${A} ${b} mere. Hvor mange sats har ${A} nu?`,
          sub: (A, a, b, item) => `${A} havde ${a} sats og brugte ${b} ${b === 1 ? "sat" : "sats"} på ${item}. Hvor mange sats er der tilbage?`,
          mul: (A, a, b) => `${A} sparer ${a} sats hver dag. Hvor mange sats har ${A} sparet efter ${b} dage?`,
          share: (A, B, n) => `${A} fandt ${n} sats og delte dem ligeligt med ${B}. Hvor mange sats fik de hver?`,
          two: (A, d1, d2) => `${A} ${d1} og ${d2}. Hvor mange sats tjente ${A}?`,
          times: (A, d, n) => `${A} ${d} ${n} gange i denne uge. Hvor mange sats bliver det?`,
          need: (A, thing, cost, have) => `${A} vil have ${thing}, der koster ${cost} sats. ${A} har ${have} sats. Hvor mange sats mangler ${A}?`,
          week: (A, d) => `${A} ${d} hver dag i en hel uge. Hvor mange sats tjente ${A}?`,
          compare: (i1, n1, i2, n2) => `Hvad giver mest: ${i1} ${n1} gange eller ${i2} ${n2} gange?`,
          half: (A, n) => `${A} tjente ${n} sats og sparede halvdelen. Hvor mange sats sparede ${A}?`,
          btc2sats: (b) => `Hvor mange sats er der i ${b} BTC?`,
          pool: (n, each) => `${n} venner har hver ${each} sats. Hvis de lægger deres sats sammen, hvor mange sats er det så? Hvor meget er det i BTC?`,
          weeks: (A, per, target) => `${A} sparer ${per} sats hver uge. Hvor mange uger går der, før ${A} har ${target} sats?`,
          percent: (A, amt, pct) => `${A} får ${amt} sats i lommepenge og sparer ${pct} procent af dem. Hvor mange sats sparer ${A}?`,
          fee: (amt) => `Forestil dig, at det koster 1 sat for hver 1.000 sats, du sender. Hvad koster det at sende ${amt} sats?`,
          share21: (p) => `Der vil kun nogensinde findes 21.000.000 bitcoin. Hvis de blev delt ligeligt mellem ${p} mennesker, hvor mange sats ville hver person så få?`
        },
        times: n => `${n} gange`, same: "De giver lige meget",
        hint: {
          count: "Tæl mønterne langsomt, én ad gangen. De ligger i grupper med 5 for at hjælpe dig.",
          add: "Læg de to bunker sammen. Det er plus (+).",
          sub: "Nogle sats blev brugt, så de skal trækkes fra (−). Tæl de mønter, der ikke er streget over.",
          mul: "Det samme antal sats hver dag: læg det til igen og igen, eller gang (×).",
          share: "At dele ligeligt mellem 2 betyder at lave 2 bunker, der er lige store (÷ 2).",
          two: "Find begge pligter på listen, og læg belønningerne sammen.",
          times: "Den samme belønning igen og igen: gang (×).",
          need: "Træk det, der allerede er sparet op, fra prisen (−).",
          week: "En uge har 7 dage. Gang belønningen med 7.",
          compare: "Regn begge dele ud først, og sammenlign så.",
          half: "Halvdelen betyder at dele i 2 lige store dele (÷ 2).",
          btc2sats: "1 BTC = 100.000.000 sats, så gang med 100.000.000.",
          pool: "Gang først for at finde alle sats. Del så med 100.000.000 for at lave sats om til BTC.",
          weeks: "Hvor mange gange går det ugentlige beløb op i målet? Divider (÷).",
          percent: "Procent betyder \"ud af 100\". Del med 100 for at finde 1 procent, og gang så.",
          fee: "Hvor mange tusinder er der i beløbet? Del med 1.000.",
          share21: "Lav først 21.000.000 bitcoin om til sats (× 100.000.000). Del så med antallet af mennesker."
        },
        satsEach: "sats hver", satsPerson: "sats hver", weeksU: "uger", coinsWord: "mønter", coinsAria: n => `${n} mønter, der hver er 1 sat værd`,
        spentAria: (a, b) => `${a} mønter, og ${b} af dem er streget over`, day: d => `Dag ${d}`,
        cmpSame: (p, n1, v1, n2, v2) => `Ingen af dem! Begge giver ${p} sats (${n1} × ${v1} = ${n2} × ${v2}).`,
        cmpDiff: (n1, v1, p1, n2, v2, p2, win) => `${n1} × ${v1} = ${p1} sats, og ${n2} × ${v2} = ${p2} sats. Så giver ${win} mest.`,
        empty: "Skriv først et tal i feltet.", notYet: "Ikke helt endnu. Prøv igen!", howTo: "Sådan gør du:",
        rightHead: "Ja, det er rigtigt!", sats: "sats", btc: "BTC",
        book: "Bogens opgaver", practice: "Øv dig mere", newQs: "Nye opgaver", backBook: "Tilbage til bogens opgaver",
        practiceLead: "Helt nye opgaver, ligesom dem i bogen. Øv dig så meget, du vil!",
        progress: (n, t) => `${n} af ${t} løst`,
        levelDone: "Du har løst alle opgaverne på siden!", levelWhy: "Det er ægte sats-matematik. Du har fået lynet!",
        pracDone: "Alle løst! Flot regnet.", pracWhy: "Vil du have endnu flere? Tryk på Nye opgaver.",
        tryLevel: "Prøv også et andet niveau, eller øv dig mere."
      },
      de: {
        title: "Sats-Rechnen", sub: "Zählen, addieren und groß rechnen", side: "Lightning Lion liebt Rechenaufgaben. Zähl die Münzen, verdiene Sats fürs Helfen und probier ein paar richtig große Zahlen aus!",
        lead: "Wähl eine Stufe. Schreib deine Antwort ins Feld und drück auf Prüfen. Große Zahlen kannst du mit oder ohne Punkte schreiben.",
        lv: {easy: "Leicht 6+", mid: "Mittel 8+", hard: "Schwer 11+"},
        lvTitle: {easy: "Sats-Rechnen: Zählen & Addieren", mid: "Sats-Rechnen: Helfen für Sats", hard: "Sats-Rechnen: Große Zahlen"},
        lvSub: {
          easy: "Ein Sat ist ein winziges Stück eines Bitcoins. Auf dieser Seite ist jede Münze 1 Sat wert.",
          mid: "Viele Familien zahlen mit Lightning Piggy Sats fürs Helfen zu Hause. Hier ist die Aufgabenliste der Familie Lightning Piggy:",
          hard: "Ein Bitcoin lässt sich in 100.000.000 winzige Stücke teilen, die Sats heißen (kurz für Satoshis, benannt nach dem geheimnisvollen Erfinder von Bitcoin, der den Nym Satoshi Nakamoto benutzte)."
        },
        oneBtc: "1 Bitcoin = 100.000.000 Sats",
        sec: {s1: "1. Wie viele Sats sind in jedem Sparschwein?", s2: "2. Rechengeschichten"},
        bookQ: {
          easy: ["Lightning Piggy hat 5 Sats. Hodlnaut schenkt ihm 3 dazu. Wie viele Sats hat er jetzt?",
            "Das Weiße Kaninchen hatte 9 Sats. Es gab 4 Sats für eine Möhre aus. Wie viele Sats sind übrig?",
            "Torogoz spart jeden Tag 2 Sats. Wie viele Sats hat er nach 5 Tagen gespart?",
            "Lightning Dino fand 10 Sats und teilte sie gerecht mit Lightning Lion. Wie viele Sats bekam jeder?"],
          mid: ["Lightning Piggy hat sein Zimmer aufgeräumt und die Katze gefüttert. Wie viele Sats hat er verdient?",
            "Lightning Penguin hat diese Woche 3-mal Hausaufgaben gemacht. Wie viele Sats sind das?",
            "Lightning Lion möchte ein Buch für 400 Sats. Er hat 150 Sats. Wie viele fehlen ihm noch?",
            "Das Weiße Kaninchen hat eine ganze Woche lang jeden Tag abgewaschen. Wie viele Sats hat es verdient?",
            "Was bringt mehr: 2-mal Zimmer aufräumen oder 5-mal die Katze füttern?",
            "Hodlnaut hat 240 Sats verdient und die Hälfte gespart. Wie viele Sats hat Hodlnaut gespart?"],
          hard: ["Wie viele Sats sind in einem halben Bitcoin (0,5 BTC)?",
            "Wie viele Sats sind in 0,001 BTC?",
            "Auf dem Schild jedes Helden stehen 21.000 Sats. Wenn 10 Helden ihre Sats zusammenlegen, wie viele Sats sind das? Wie viel ist das in BTC?",
            "Lightning Llama spart jede Woche 1.500 Sats. Nach wie vielen Wochen hat es 21.000 Sats?",
            "Lightning Piggy bekommt 2.500 Sats Taschengeld und spart 20 % davon. Wie viele Sats spart er?",
            "Stell dir vor, Senden kostet 1 Sat für je 1.000 Sats. Was kostet es, 21.000 Sats zu senden?",
            "Es wird nur 21.000.000 Bitcoin geben. Wenn man sie gerecht auf 8.000.000.000 Menschen verteilt, wie viele Sats bekommt jeder?"]
        },
        chore: "Aufgabe", reward: "Belohnung", chores: ["Zimmer aufräumen", "Katze füttern", "Hausaufgaben machen", "Abwaschen"],
        choreDid: ["das Zimmer aufgeräumt", "die Katze gefüttert", "Hausaufgaben gemacht", "abgewaschen"],
        choreIng: ["das Zimmer aufräumen", "die Katze füttern", "Hausaufgaben machen", "abwaschen"],
        spendOn: ["eine Möhre", "einen Sticker", "einen Apfel", "einen Bleistift"], wants: ["ein Buch", "einen Drachen", "einen Ball", "ein Puzzle"],
        q: {
          count: (A) => `Wie viele Sats sind im Sparschwein von ${A}?`,
          add: (A, B, a, b) => `${A} hat ${a} Sats. ${B} schenkt ${A} ${b} dazu. Wie viele Sats hat ${A} jetzt?`,
          sub: (A, a, b, item) => `${A} hatte ${a} Sats und gab ${b} ${b === 1 ? "Sat" : "Sats"} für ${item} aus. Wie viele Sats sind übrig?`,
          mul: (A, a, b) => `${A} spart jeden Tag ${a} Sats. Wie viele Sats hat ${A} nach ${b} Tagen gespart?`,
          share: (A, B, n) => `${A} fand ${n} Sats und teilte sie gerecht mit ${B}. Wie viele Sats bekam jeder?`,
          two: (A, d1, d2) => `${A} hat ${d1} und ${d2}. Wie viele Sats hat ${A} verdient?`,
          times: (A, d, n) => `${A} hat diese Woche ${n}-mal ${d}. Wie viele Sats sind das?`,
          need: (A, thing, cost, have) => `${A} möchte ${thing} für ${cost} Sats. ${A} hat ${have} Sats. Wie viele Sats fehlen noch?`,
          week: (A, d) => `${A} hat eine ganze Woche lang jeden Tag ${d}. Wie viele Sats hat ${A} verdient?`,
          compare: (i1, n1, i2, n2) => `Was bringt mehr: ${n1}-mal ${i1} oder ${n2}-mal ${i2}?`,
          half: (A, n) => `${A} hat ${n} Sats verdient und die Hälfte gespart. Wie viele Sats hat ${A} gespart?`,
          btc2sats: (b) => `Wie viele Sats sind in ${b} BTC?`,
          pool: (n, each) => `${n} Freunde haben jeweils ${each} Sats. Wenn sie ihre Sats zusammenlegen, wie viele Sats sind das? Wie viel ist das in BTC?`,
          weeks: (A, per, target) => `${A} spart jede Woche ${per} Sats. Nach wie vielen Wochen hat ${A} ${target} Sats?`,
          percent: (A, amt, pct) => `${A} bekommt ${amt} Sats Taschengeld und spart ${pct} % davon. Wie viele Sats spart ${A}?`,
          fee: (amt) => `Stell dir vor, Senden kostet 1 Sat für je 1.000 Sats. Was kostet es, ${amt} Sats zu senden?`,
          share21: (p) => `Es wird nur 21.000.000 Bitcoin geben. Wenn man sie gerecht auf ${p} Menschen verteilt, wie viele Sats bekommt jeder?`
        },
        times: n => `(${n}-mal)`, same: "Beides bringt gleich viel",
        hint: {
          count: "Zähl die Münzen langsam, eine nach der anderen. Sie liegen in Fünfergruppen, damit es leichter geht.",
          add: "Leg die beiden Gruppen zusammen. Das ist Plus (+).",
          sub: "Ein paar Sats wurden ausgegeben, also zieh sie ab (−). Zähl die Münzen, die nicht durchgestrichen sind.",
          mul: "Jeden Tag gleich viele Sats: Zähl sie immer wieder dazu oder rechne „mal“ (×).",
          share: "Gerecht durch 2 teilen heißt: 2 gleich große Häufchen machen (÷ 2).",
          two: "Such beide Aufgaben in der Liste und zähl ihre Belohnungen zusammen.",
          times: "Immer wieder die gleiche Belohnung: Rechne „mal“ (×).",
          need: "Zieh das, was schon da ist, vom Preis ab (−).",
          week: "Eine Woche hat 7 Tage. Nimm die Belohnung mal 7.",
          compare: "Rechne zuerst beide Summen aus und vergleiche sie dann.",
          half: "Die Hälfte heißt: in 2 gleich große Teile teilen (÷ 2).",
          btc2sats: "1 BTC = 100.000.000 Sats, also nimm die Zahl mal 100.000.000.",
          pool: "Rechne zuerst mal, um alle Sats zu finden. Dann teile durch 100.000.000, um aus Sats BTC zu machen.",
          weeks: "Wie oft passt der Betrag pro Woche in das Ziel? Teile (÷).",
          percent: "Prozent heißt „von 100“. Teile durch 100, dann hast du 1 %. Nimm das dann mal die Prozentzahl.",
          fee: "Wie viele Tausender stecken in dem Betrag? Teile durch 1.000.",
          share21: "Mach zuerst aus 21.000.000 Bitcoin Sats (× 100.000.000). Teile dann durch die Zahl der Menschen."
        },
        satsEach: "Sats für jeden", satsPerson: "Sats für jeden", weeksU: "Wochen", coinsWord: "Münzen", coinsAria: n => `${n} Münzen, jede 1 Sat wert`,
        spentAria: (a, b) => `${a} Münzen, ${b} davon durchgestrichen`, day: d => `Tag ${d}`,
        cmpSame: (p, n1, v1, n2, v2) => `Keins! Beides bringt ${p} Sats (${n1} × ${v1} = ${n2} × ${v2}).`,
        cmpDiff: (n1, v1, p1, n2, v2, p2, win) => `${n1} × ${v1} = ${p1} Sats und ${n2} × ${v2} = ${p2} Sats. Also bringt „${win}“ mehr.`,
        empty: "Schreib zuerst eine Zahl ins Feld.", notYet: "Noch nicht ganz. Probier es noch mal!", howTo: "So geht es:",
        rightHead: "Ja, das stimmt!", sats: "Sats", btc: "BTC",
        book: "Aufgaben aus dem Buch", practice: "Mehr üben", newQs: "Neue Aufgaben", backBook: "Zurück zu den Buchaufgaben",
        practiceLead: "Ganz neue Aufgaben, genau wie die im Buch. Üb, so viel du willst!",
        progress: (n, t) => `${n} von ${t} gelöst`,
        levelDone: "Du hast alle Aufgaben auf dieser Seite gelöst!", levelWhy: "Das ist echtes Sats-Rechnen. Du hast dir den Blitz verdient!",
        pracDone: "Alles gelöst! Super gerechnet.", pracWhy: "Willst du noch mehr? Drück auf Neue Aufgaben.",
        tryLevel: "Probier auch eine andere Stufe aus oder üb noch mehr."
      },
      es: {
        title: "Matemáticas con sats", sub: "Cuenta, suma y piensa en grande", side: "A Lightning Lion le encantan las cuentas. Cuenta las monedas, gana sats con tus tareas ¡y prueba con números enormes!",
        lead: "Elige un nivel. Escribe tu respuesta en la casilla y toca Comprobar. Puedes escribir los números grandes con o sin puntos.",
        lv: {easy: "Fácil 6+", mid: "Medio 8+", hard: "Difícil 11+"},
        lvTitle: {easy: "Matemáticas con sats: cuenta y suma", mid: "Matemáticas con sats: tareas por sats", hard: "Matemáticas con sats: números grandes"},
        lvSub: {
          easy: "Un sat es un trocito diminuto de un bitcoin. En esta página, cada moneda vale 1 sat.",
          mid: "Muchas familias usan Lightning Piggy para pagar sats por ayudar en casa. Esta es la lista de tareas de la familia Lightning Piggy:",
          hard: "Un bitcoin se puede dividir en 100.000.000 de trocitos llamados sats (abreviatura de satoshis, por el misterioso creador de Bitcoin, que usaba el nym Satoshi Nakamoto)."
        },
        oneBtc: "1 bitcoin = 100.000.000 sats",
        sec: {s1: "1. ¿Cuántos sats hay en cada alcancía?", s2: "2. Problemas"},
        bookQ: {
          easy: ["Lightning Piggy tiene 5 sats. Hodlnaut le da 3 más. ¿Cuántos sats tiene ahora?",
            "El Conejo Blanco tenía 9 sats. Gastó 4 sats en una zanahoria. ¿Cuántos sats le quedan?",
            "Torogoz ahorra 2 sats cada día. ¿Cuántos sats ha ahorrado después de 5 días?",
            "Lightning Dino encontró 10 sats y los repartió a partes iguales con Lightning Lion. ¿Cuántos sats recibió cada uno?"],
          mid: ["Lightning Piggy ordenó su cuarto y dio de comer al gato. ¿Cuántos sats ganó?",
            "Lightning Penguin hizo los deberes 3 veces esta semana. ¿Cuántos sats son?",
            "Lightning Lion quiere un libro que cuesta 400 sats. Tiene 150 sats. ¿Cuántos le faltan?",
            "El Conejo Blanco lavó los platos todos los días durante una semana entera. ¿Cuántos sats ganó?",
            "¿Qué da más: ordenar tu cuarto 2 veces o dar de comer al gato 5 veces?",
            "Hodlnaut ganó 240 sats y ahorró la mitad. ¿Cuántos sats ahorró Hodlnaut?"],
          hard: ["¿Cuántos sats hay en medio bitcoin (0,5 BTC)?",
            "¿Cuántos sats hay en 0,001 BTC?",
            "El cartel de cada héroe dice 21.000 sats. Si 10 héroes juntan sus sats, ¿cuántos sats son? ¿Y cuánto es en BTC?",
            "Lightning Llama ahorra 1.500 sats cada semana. ¿Cuántas semanas tarda en tener 21.000 sats?",
            "Lightning Piggy recibe 2.500 sats de dinero de bolsillo y ahorra el 20 %. ¿Cuántos sats ahorra?",
            "Imagina que enviar sats cuesta 1 sat por cada 1.000 sats que envías. ¿Cuánto costaría enviar 21.000 sats?",
            "Solo existirán 21.000.000 de bitcoins. Si se repartieran a partes iguales entre 8.000.000.000 de personas, ¿cuántos sats recibiría cada una?"]
        },
        chore: "Tarea", reward: "Premio", chores: ["Ordenar tu cuarto", "Dar de comer al gato", "Hacer los deberes", "Lavar los platos"],
        choreDid: ["ordenó su cuarto", "dio de comer al gato", "hizo los deberes", "lavó los platos"],
        choreIng: ["ordenar tu cuarto", "dar de comer al gato", "hacer los deberes", "lavar los platos"],
        spendOn: ["una zanahoria", "una pegatina", "una manzana", "un lápiz"], wants: ["un libro", "una cometa", "una pelota", "un rompecabezas"],
        q: {
          count: (A) => `¿Cuántos sats hay en la alcancía de ${A}?`,
          add: (A, B, a, b) => `${A} tiene ${a} sats. ${B} le da ${b} más. ¿Cuántos sats tiene ${A} ahora?`,
          sub: (A, a, b, item) => `${A} tenía ${a} sats y gastó ${b} ${b === 1 ? "sat" : "sats"} en ${item}. ¿Cuántos sats le quedan?`,
          mul: (A, a, b) => `${A} ahorra ${a} sats cada día. ¿Cuántos sats ha ahorrado ${A} después de ${b} días?`,
          share: (A, B, n) => `${A} encontró ${n} sats y los repartió a partes iguales con ${B}. ¿Cuántos sats recibió cada uno?`,
          two: (A, d1, d2) => `${A} ${d1} y ${d2}. ¿Cuántos sats ganó ${A}?`,
          times: (A, d, n) => `${A} ${d} ${esTimes(n)} esta semana. ¿Cuántos sats son?`,
          need: (A, thing, cost, have) => `${A} quiere ${thing} que cuesta ${cost} sats. ${A} tiene ${have} sats. ¿Cuántos sats le faltan?`,
          week: (A, d) => `${A} ${d} todos los días durante una semana entera. ¿Cuántos sats ganó ${A}?`,
          compare: (i1, n1, i2, n2) => `¿Qué da más: ${i1} ${esTimes(n1)} o ${i2} ${esTimes(n2)}?`,
          half: (A, n) => `${A} ganó ${n} sats y ahorró la mitad. ¿Cuántos sats ahorró ${A}?`,
          btc2sats: (b) => `¿Cuántos sats hay en ${b} BTC?`,
          pool: (n, each) => `${n} amigos tienen ${each} sats cada uno. Si juntan sus sats, ¿cuántos sats son? ¿Y cuánto es en BTC?`,
          weeks: (A, per, target) => `${A} ahorra ${per} sats cada semana. ¿Cuántas semanas tarda ${A} en tener ${target} sats?`,
          percent: (A, amt, pct) => `${A} recibe ${amt} sats de dinero de bolsillo y ahorra el ${pct} %. ¿Cuántos sats ahorra ${A}?`,
          fee: (amt) => `Imagina que enviar sats cuesta 1 sat por cada 1.000 sats que envías. ¿Cuánto costaría enviar ${amt} sats?`,
          share21: (p) => `Solo existirán 21.000.000 de bitcoins. Si se repartieran a partes iguales entre ${p} de personas, ¿cuántos sats recibiría cada una?`
        },
        times: n => esTimes(n), same: "Las dos dan lo mismo",
        hint: {
          count: "Cuenta las monedas despacio, una a una. Están en grupos de 5 para ayudarte.",
          add: "Junta los dos grupos. Eso es sumar (+).",
          sub: "Se gastaron algunos sats, así que hay que restarlos (−). Cuenta las monedas que no están tachadas.",
          mul: "Los mismos sats cada día: súmalos una y otra vez, o multiplica (×).",
          share: "Repartir a partes iguales entre 2 es hacer 2 montones del mismo tamaño (÷ 2).",
          two: "Busca las dos tareas en la lista y suma sus premios.",
          times: "El mismo premio una y otra vez: multiplica (×).",
          need: "Al precio, réstale lo que ya tiene (−).",
          week: "Una semana tiene 7 días. Multiplica el premio por 7.",
          compare: "Primero calcula los dos totales y luego compáralos.",
          half: "La mitad es repartir en 2 partes iguales (÷ 2).",
          btc2sats: "1 BTC = 100.000.000 sats, así que multiplica por 100.000.000.",
          pool: "Primero multiplica para saber todos los sats. Luego divide entre 100.000.000 para pasar de sats a BTC.",
          weeks: "¿Cuántas veces cabe lo que se ahorra cada semana en la meta? Divide (÷).",
          percent: "Por ciento quiere decir «de cada 100». Divide entre 100 para hallar el 1 % y luego multiplica.",
          fee: "¿Cuántos miles hay en la cantidad? Divide entre 1.000.",
          share21: "Primero pasa 21.000.000 de bitcoins a sats (× 100.000.000). Luego divide entre el número de personas."
        },
        satsEach: "sats cada uno", satsPerson: "sats cada una", weeksU: "semanas", coinsWord: "monedas", coinsAria: n => `${n} monedas, cada una vale 1 sat`,
        spentAria: (a, b) => `${a} monedas, ${b} de ellas tachadas`, day: d => `Día ${d}`,
        cmpSame: (p, n1, v1, n2, v2) => `¡Ninguna! Las dos dan ${p} sats (${n1} × ${v1} = ${n2} × ${v2}).`,
        cmpDiff: (n1, v1, p1, n2, v2, p2, win) => `${n1} × ${v1} = ${p1} sats, y ${n2} × ${v2} = ${p2} sats. Así que ${win} da más.`,
        empty: "Primero escribe un número en la casilla.", notYet: "Todavía no. ¡Inténtalo otra vez!", howTo: "Así se hace:",
        rightHead: "¡Sí, correcto!", sats: "sats", btc: "BTC",
        book: "Preguntas del libro", practice: "Practicar más", newQs: "Preguntas nuevas", backBook: "Volver a las preguntas del libro",
        practiceLead: "Preguntas totalmente nuevas, como las del libro. ¡Practica todo lo que quieras!",
        progress: (n, t) => `${n} de ${t} resueltas`,
        levelDone: "¡Has resuelto todas las preguntas de esta página!", levelWhy: "¡Eso sí que son matemáticas con sats! Te has ganado el rayo.",
        pracDone: "¡Todo resuelto! ¡Muy bien calculado!", pracWhy: "¿Quieres más? Toca «Preguntas nuevas».",
        tryLevel: "Prueba también otro nivel o practica más."
      }
    },
    init: () => ({level: "easy", seed: {easy: 0, mid: 0, hard: 0}, next: 0, typed: {}, res: {}, tries: {}, solved: {easy: false, mid: false, hard: false}}),

    // the questions shown now (book when seed 0)
    questions(level, seed) { return seed ? makePractice(level, seed) : BOOK[level]; },
    key4(level, seed, i) { return `${level}-${seed}-${i}`; },

    // question text, visual and the "how to" working, in the current language
    view(q, ctx, level, seed, i) {
      const {L, num} = ctx, nm = k => ctx.names[k], V = CHORE_SATS, ans = solve(q);
      const book = !seed && q.t != null ? L.bookQ[level][q.t] : null;
      let text, vis = "", why;
      const s = n => `${num(n)} ${n === 1 ? L.sats.replace(/s$/, "") : L.sats}`; // "1 sat", "2 sats"
      switch (q.k) {
        case "count": text = L.q.count(nm(q.hero)); vis = `<div class="mq-vis" role="img" aria-label="${ctx.esc(L.coinsAria(q.n))}">${coins(q.n)}</div>`; why = `${q.n} ${L.coinsWord} = ${s(q.n)}`; break;
        case "add": text = L.q.add(nm(q.hero), nm(q.hero2 || "hodlnaut"), q.a, q.b);
          vis = `<div class="mq-vis" role="img" aria-label="${ctx.esc(L.coinsAria(q.a) + " + " + L.coinsAria(q.b))}">${coins(q.a)}<span class="mq-op">+</span>${coins(q.b)}</div>`;
          why = `${q.a} + ${q.b} = ${s(ans[0])}`; break;
        case "sub": text = L.q.sub(nm(q.hero), q.a, q.b, L.spendOn[q.item || 0]);
          vis = `<div class="mq-vis" role="img" aria-label="${ctx.esc(L.spentAria(q.a, q.b))}">${coins(q.a, q.b)}</div>`;
          why = `${q.a} − ${q.b} = ${s(ans[0])}`; break;
        case "mul": text = L.q.mul(nm(q.hero), q.a, q.b);
          vis = `<div class="mq-vis" role="img" aria-label="${ctx.esc(L.coinsAria(ans[0]))}">${Array.from({length: q.b}, (_, d) => `<span class="mq-day">${ctx.esc(L.day(d + 1))}${coins(q.a)}</span>`).join("")}</div>`;
          why = `${q.a} × ${q.b} = ${s(ans[0])}`; break;
        case "share": text = L.q.share(nm(q.hero), nm(q.hero2 || "lion"), q.n);
          vis = `<div class="mq-vis" role="img" aria-label="${ctx.esc(L.coinsAria(q.n))}">${coins(q.n)}</div>`;
          why = `${q.n} ÷ 2 = ${num(ans[0])} ${L.satsEach}`; break;
        case "two": text = L.q.two(nm(q.hero), L.choreDid[q.c1], L.choreDid[q.c2]); why = `${V[q.c1]} + ${V[q.c2]} = ${s(ans[0])}`; break;
        case "times": text = L.q.times(nm(q.hero), L.choreDid[q.c], q.n); why = `${q.n} × ${V[q.c]} = ${s(ans[0])}`; break;
        case "need": text = L.q.need(nm(q.hero), L.wants[q.item || 0], num(q.cost), num(q.have)); why = `${num(q.cost)} − ${num(q.have)} = ${s(ans[0])}`; break;
        case "week": text = L.q.week(nm(q.hero), L.choreDid[q.c]); why = `7 × ${V[q.c]} = ${s(ans[0])}`; break;
        case "compare": text = L.q.compare(L.choreIng[q.c1], q.n1, L.choreIng[q.c2], q.n2);
          why = ans.choice === 2 ? L.cmpSame(num(ans.p1), q.n1, V[q.c1], q.n2, V[q.c2]) : L.cmpDiff(q.n1, V[q.c1], num(ans.p1), q.n2, V[q.c2], num(ans.p2),
            ans.choice === 0 ? `${L.choreIng[q.c1]} ${L.times(q.n1)}` : `${L.choreIng[q.c2]} ${L.times(q.n2)}`); break;
        case "half": text = L.q.half(nm(q.hero), num(q.n)); why = `${num(q.n)} ÷ 2 = ${s(ans[0])}`; break;
        case "btc2sats": text = L.q.btc2sats(num(q.btc)); why = `${num(q.btc)} × ${num(SAT_PER_BTC)} = ${s(ans[0])}`; break;
        case "pool": text = L.q.pool(q.n, num(q.each)); why = `${q.n} × ${num(q.each)} = ${s(ans[0])} = ${num(ans[1])} ${L.btc}`; break;
        case "weeks": text = L.q.weeks(nm(q.hero), num(q.per), num(q.target)); why = `${num(q.target)} ÷ ${num(q.per)} = ${ans[0]} ${L.weeksU}`; break;
        case "percent": text = L.q.percent(nm(q.hero), num(q.amt), q.pct); why = `${num(q.amt)} × ${q.pct} ÷ 100 = ${s(ans[0])}`; break;
        case "fee": text = L.q.fee(num(q.amt)); why = `${num(q.amt)} ÷ ${num(1000)} = ${s(ans[0])}`; break;
        case "share21": text = L.q.share21(num(q.people)); why = `${num(21000000)} × ${num(SAT_PER_BTC)} ÷ ${num(q.people)} = ${num(ans[0])} ${L.satsPerson}`; break;
      }
      return {text: book || text, vis, why, ans};
    },
    units(q, L) { return q.k === "pool" ? [L.sats, L.btc] : q.k === "weeks" ? [L.weeksU] : [L.sats]; },

    render(ctx) {
      const {L, G, s, esc} = ctx, level = s.level, seed = s.seed[level], qs = this.questions(level, seed);
      const letters = "abcdefg";
      let solvedN = 0;
      const cards = qs.map((q, i) => {
        const key = this.key4(level, seed, i), v = this.view(q, ctx, level, seed, i), r = s.res[key], tries = s.tries[key] || 0;
        if (r === true) solvedN++;
        const lab = level === "easy" && !seed ? (i < 3 ? "" : `${i - 2})`) : `${letters[i]})`;
        const sec = !seed && q.sec ? `<h3 class="sub mq-sec">${esc(L.sec[q.sec])}</h3>` : "";
        let answer;
        if (q.k === "compare") {
          const opts = [`${L.choreIng[q.c1][0].toUpperCase()}${L.choreIng[q.c1].slice(1)} ${L.times(q.n1)}`, `${L.choreIng[q.c2][0].toUpperCase()}${L.choreIng[q.c2].slice(1)} ${L.times(q.n2)}`, L.same];
          const picked = s.typed[key + "-0"];
          answer = `<div class="opts">${opts.map((o, j) => `<button class="opt${picked === String(j) ? (r === true ? " right" : r === false ? " wrong" : "") : ""}" data-act="pick" data-q="${i}" data-v="${j}"${r === true ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
        } else {
          const units = this.units(q, L);
          answer = `<div class="mq-ansrow">${units.map((u, j) => {
            const k = key + "-" + j, val = s.typed[k] || "", st = s.res[k];
            return `<label class="mq-a"><input class="ans${st === true ? " ok" : st === false ? " no" : ""}" id="mq-${i}-${j}" data-q="${i}" data-j="${j}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="24" value="${esc(val)}"${r === true ? " readonly" : ""}><span>${esc(u)}</span></label>`;
          }).join("")}${r === true ? "" : `<button class="btn go small" id="mq-c${i}" data-act="check" data-q="${i}" data-focus="#mq-${i}-0">${esc(G.check)}</button>`}</div>`;
        }
        let fb = "";
        if (r === true) fb = ctx.fb(true, L.rightHead, v.why);
        else if (r === "empty") fb = ctx.fb(false, L.empty, "");
        else if (r === false) fb = ctx.fb(false, L.notYet, L.hint[q.k] + (tries >= 2 ? ` ${L.howTo} ${v.why}` : ""));
        const pic = q.hero ? ctx.hero(q.hero) : `<span style="width:56px;height:56px;display:block">${COIN.replace('class="mq-coin"', 'class="mq-coin" style="width:56px;height:56px"')}</span>`;
        return `${sec}<div class="mq-q${r === true ? " solved" : ""}"><div class="mq-head">${pic}<p class="mq-txt">${lab ? `<span class="mq-lab">${esc(lab)}</span>` : ""}${esc(v.text)}</p></div>${v.vis}${answer}${fb}</div>`;
      }).join("");
      const allDone = solvedN === qs.length;
      const seg = `<div class="seg mq-seg" role="group">${LEVELS.map(l => `<button data-act="level" data-v="${l}" aria-pressed="${l === level}">${esc(L.lv[l])}${s.solved[l] ? " ✓" : ""}</button>`).join("")}</div>`;
      const top = `<div class="mq-top">${seg}</div>`;
      let intro = `<h3 class="sub">${esc(L.lvTitle[level])}</h3><p>${esc(L.lvSub[level])}</p>`;
      if (level === "mid") intro += `<table class="mq-chores"><thead><tr><th>${esc(L.chore)}</th><th>${esc(L.reward)}</th></tr></thead><tbody>${CHORE_SATS.map((v, c) => `<tr><td>${esc(L.chores[c])}</td><td>${v} ${esc(L.sats)}${COIN}</td></tr>`).join("")}</tbody></table>`;
      if (level === "hard") intro += `<div class="mq-big">${esc(L.oneBtc)}</div>`;
      const dots = `<div class="dots" aria-label="${esc(L.progress(solvedN, qs.length))}">${qs.map((q, i) => `<i class="${s.res[this.key4(level, seed, i)] === true ? "g" : ""}"></i>`).join("")}</div>`;
      const modeBtns = seed ? `<div class="row"><button class="btn small" data-act="new">${esc(L.newQs)}</button><button class="btn small" data-act="book">${esc(L.backBook)}</button></div>`
        : `<div class="row"><button class="btn small" data-act="new">${esc(L.practice)}</button>${solvedN || Object.keys(s.typed).some(k => k.startsWith(level + "-0-")) ? `<button class="btn small" data-act="redo">${esc(G.reset)}</button>` : ""}</div>`;
      const end = allDone ? (seed ? ctx.fb(true, L.pracDone, L.pracWhy) + `<p><button class="btn go" data-act="new">${esc(L.newQs)}</button></p>`
        : ctx.fb(true, L.levelDone, L.levelWhy + " " + L.tryLevel) + `<p><button class="btn go" data-act="new">${esc(L.practice)}</button></p>`) : "";
      return `<h2>${esc(L.title)}</h2><p class="lead">${esc(L.lead)}</p>${top}${intro}
        ${seed ? `<p class="muted">${esc(L.practiceLead)}</p>` : ""}${modeBtns}<div style="margin-top:12px">${dots}</div>
        <div class="mq-list">${cards}</div>${end}`;
    },

    check(ctx, i) {
      const s = ctx.s, level = s.level, seed = s.seed[level], q = this.questions(level, seed)[i];
      if (!q) return;
      const key = this.key4(level, seed, i), ans = solve(q);
      if (s.res[key] === true) return;
      if (q.k === "compare") {
        const ok = s.typed[key + "-0"] === String(ans.choice);
        s.res[key] = ok;
        if (!ok) s.tries[key] = (s.tries[key] || 0) + 1;
        this.levelCheck(ctx);
        return;
      }
      if (ans.some((_, j) => !String(s.typed[key + "-" + j] || "").trim())) { s.res[key] = "empty"; return; }
      let all = true;
      ans.forEach((want, j) => { const ok = matches(s.typed[key + "-" + j], want); s.res[key + "-" + j] = ok; all = all && ok; });
      s.res[key] = all;
      if (!all) s.tries[key] = (s.tries[key] || 0) + 1;
      this.levelCheck(ctx);
    },
    // the bolt: every book question of one level answered correctly
    levelCheck(ctx) {
      const s = ctx.s, level = s.level, seed = s.seed[level];
      if (seed) return;
      if (BOOK[level].every((_, i) => s.res[this.key4(level, 0, i)] === true)) { s.solved[level] = true; ctx.award(); }
    },

    // drop typed answers and results whose key starts with prefix (old practice rounds, or "start over")
    forget(s, prefix) {
      for (const o of [s.typed, s.res, s.tries]) for (const k of Object.keys(o)) if (k.startsWith(prefix)) delete o[k];
    },
    click(act, el, ctx) {
      const s = ctx.s, d = el.dataset;
      if (act === "level" && LEVELS.includes(d.v)) s.level = d.v;
      else if (act === "check") this.check(ctx, +d.q);
      else if (act === "pick") {
        const key = this.key4(s.level, s.seed[s.level], +d.q);
        if (s.res[key] === true) return false;
        s.typed[key + "-0"] = String(d.v);
        this.check(ctx, +d.q);
      } else if (act === "new") {
        const old = s.seed[s.level];
        if (old) this.forget(s, `${s.level}-${old}-`);
        s.next++; s.seed[s.level] = s.next;
      } else if (act === "redo") { s.seed[s.level] = 0; this.forget(s, `${s.level}-0-`); }
      else if (act === "book") s.seed[s.level] = 0;
      else return false;
    },
    input(el, ctx) {
      const s = ctx.s, d = el.dataset || {};
      if (d.q == null || d.j == null) return;
      const key = this.key4(s.level, s.seed[s.level], +d.q);
      if (s.res[key] === true) return;
      el.value = String(el.value).replace(/[^\d.,\s]/g, "").slice(0, 24);
      s.typed[key + "-" + d.j] = el.value;
      delete s.res[key + "-" + d.j];
      if (s.res[key] === "empty") delete s.res[key];
      if (el.classList) el.classList.remove("ok", "no");
    },
    key(e, ctx) {
      const t = e.target;
      if (e.key === "Enter" && t && t.dataset && t.dataset.q != null && t.dataset.j != null && t.tagName === "INPUT") {
        e.preventDefault();
        this.check(ctx, +t.dataset.q);
        ctx.s.focus = t.id;
        return true;
      }
    },
    mount(root, ctx) {
      const s = ctx.s;
      if (s.focus) { const el = root.querySelector("#" + s.focus); s.focus = null; if (el && el.focus) el.focus({preventScroll: true}); }
    },
    LEVELS, BOOK, CHORE_SATS, solve, parse, matches, makePractice
  });
})();
