// Master Mind, translated from the Java applet of 1997 (https://github.com/afniedermayer/MasterMind).
// The computer asks the question whose answer has the highest expected information (Shannon entropy).
// Unlike the applet, it always checks all 7^4 questions. It then needs 4.74 guesses on average and never more than 6.
(() => {
  const COLOURS = ["empty", "blue", "red", "black", "white", "green", "yellow"], PEGS = 4, N = COLOURS.length ** PEGS;
  const el = id => document.getElementById("mind-" + id), root = document.getElementById("mind");
  const all = Array.from({ length: N }, (_, i) => Array.from({ length: PEGS }, (_, p) => Math.floor(i / COLOURS.length ** p) % COLOURS.length));

  // Black and white pegs as one number: 5 * black + white
  const count = [new Int8Array(7), new Int8Array(7)];
  function compare(a, b) {
    let black = 0, common = 0;
    count[0].fill(0); count[1].fill(0);
    for (let i = 0; i < PEGS; i++) {
      if (a[i] === b[i]) black++;
      count[0][a[i]]++; count[1][b[i]]++;
    }
    for (let c = 0; c < COLOURS.length; c++) common += Math.min(count[0][c], count[1][c]);
    return (PEGS + 1) * black + common - black;
  }
  const SOLVED = (PEGS + 1) * PEGS;
  const fits = tries => all.filter(g => tries.every(t => compare(t.guess, g) === t.answer));

  // The number of possible combinations is the same for every question, so the smallest sum of v log v has the highest entropy.
  // Among equally good questions, one that may be the solution is better.
  function bestQuestion(possible) {
    if (possible.length === 1) return possible[0];
    let best = null, least = Infinity;
    const freq = new Int32Array(SOLVED + PEGS + 1);
    for (const g of all) {
      freq.fill(0);
      for (const p of possible) freq[compare(g, p)]++;
      let sum = 0;
      for (const v of freq) if (v > 1) sum += v * Math.log(v);
      if (sum < least - 1e-9 || (freq[SOLVED] && sum <= least + 1e-9)) { best = g; least = Math.min(sum, least); }
    }
    return best;
  }
  function firstQuestion() { // four different colours at random
    const c = COLOURS.map((_, i) => i);
    return Array.from({ length: PEGS }, () => c.splice(Math.floor(Math.random() * c.length), 1)[0]);
  }

  let mode = "computer", tries, question, solution, slots, slot, over;
  const peg = c => `<i class="peg c-${COLOURS[c]}" title="${COLOURS[c]}"></i>`;
  const names = g => g.map(c => COLOURS[c]).join(", ");
  const plural = (n, word) => `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
  const guesses = n => n === 1 ? "1 guess" : n + " guesses";
  const pegsOf = answer => [Math.floor(answer / (PEGS + 1)), answer % (PEGS + 1)];
  const say = text => { el("status").textContent = text; };
  const row = g => `<span class="pegs" role="img" aria-label="${names(g)}">${g.map(peg).join("")}</span>`;

  function drawTries() {
    el("tries").innerHTML = tries.map((t, i) => {
      const [b, w] = pegsOf(t.answer);
      return `<li class="try"><b>${i + 1}</b>${row(t.guess)}<span class="marks" role="img" aria-label="${b} black, ${w} white">${'<i class="black"></i>'.repeat(b)}${'<i class="white"></i>'.repeat(w)}${'<i></i>'.repeat(PEGS - b - w)}</span></li>`;
    }).join("");
  }
  const finish = done => {
    over = done;
    el("answer").hidden = done || mode !== "computer";
    el("guess").hidden = done || mode !== "you";
    el("undo").disabled = !tries.length;
    el("reveal").disabled = done;
  };

  // --- The computer guesses ---
  function ask() {
    const possible = tries.length ? fits(tries) : all;
    drawTries();
    el("answer").reset();
    if (!possible.length) {
      finish(true);
      return say("No combination fits these answers, so at least one of them must be wrong. You can take back the last one.");
    }
    question = tries.length ? bestQuestion(possible) : firstQuestion();
    finish(false);
    el("number").textContent = tries.length + 1;
    el("question").innerHTML = row(question);
    say(possible.length === 1 ? `It must be ${names(question)}.` : `${plural(possible.length, "combination")} still possible. How good is this guess?`);
  }
  el("answer").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), b = +f.get("black"), w = +f.get("white");
    if (b + w > PEGS || (b === PEGS - 1 && w === 1)) return say(`${b} black and ${w} white is not a possible answer.`);
    tries.push({ guess: question, answer: (PEGS + 1) * b + w });
    if (b < PEGS) return ask();
    drawTries();
    finish(true);
    say(`Found in ${guesses(tries.length)}.`);
  });
  el("undo").addEventListener("click", () => { tries.pop(); ask(); });

  // --- The visitor guesses ---
  function drawSlots() {
    el("your-number").textContent = tries.length + 1;
    [...el("slots").children].forEach((b, i) => {
      b.className = "peg " + (slots[i] === null ? "unset" : "c-" + COLOURS[slots[i]]);
      b.setAttribute("aria-label", `Place ${i + 1}: ${slots[i] === null ? "not chosen" : COLOURS[slots[i]]}`);
      b.setAttribute("aria-pressed", i === slot);
    });
  }
  el("slots").innerHTML = '<button type="button"></button>'.repeat(PEGS);
  el("palette").innerHTML = COLOURS.map((name, c) => `<button type="button" data-colour="${c}">${peg(c)}${name}</button>`).join("");
  el("slots").addEventListener("click", e => {
    const i = [...el("slots").children].indexOf(e.target);
    if (i >= 0) { slot = i; drawSlots(); }
  });
  el("palette").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    slots[slot] = +b.dataset.colour;
    const free = slots.indexOf(null);
    slot = free >= 0 ? free : (slot + 1) % PEGS;
    drawSlots();
  });
  el("guess").addEventListener("submit", e => {
    e.preventDefault();
    if (slots.includes(null)) return say("Choose a colour for all four places first.");
    const answer = compare(solution, slots), [b, w] = pegsOf(answer);
    tries.push({ guess: slots, answer });
    drawTries();
    if (answer === SOLVED) { finish(true); return say(`Right! You needed ${guesses(tries.length)}.`); }
    say(`${b} black, ${w} white. ${plural(fits(tries).length, "combination")} still possible.`);
    slots = Array(PEGS).fill(null); slot = 0;
    finish(false);
    drawSlots();
  });
  el("reveal").addEventListener("click", () => { finish(true); say(`The solution was ${names(solution)}.`); });

  function start() {
    tries = [];
    if (mode === "computer") return ask();
    solution = all[Math.floor(Math.random() * N)];
    slots = Array(PEGS).fill(null); slot = 0;
    drawTries(); drawSlots(); finish(false);
    say(`${plural(N, "combination")} possible.`);
  }
  for (const set of root.querySelectorAll("fieldset"))
    set.insertAdjacentHTML("beforeend", Array.from({ length: PEGS + 1 }, (_, i) => `<label><input type="radio" name="${set.dataset.peg}" value="${i}"${i ? "" : " checked"}><span>${i}</span></label>`).join(""));
  root.querySelector(".modes").addEventListener("click", e => {
    if (!e.target.dataset.mode) return;
    mode = e.target.dataset.mode;
    root.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    root.querySelectorAll("[data-for]").forEach(x => { x.hidden = x.dataset.for !== mode; });
    start();
  });
  el("new").addEventListener("click", start);
  start();
})();
