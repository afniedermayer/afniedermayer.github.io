// Proposition 3 of "On the Effect of Aggregate Uncertainty on Certification Intermediaries' Incentives to Distort Ratings":
// the cutoff is too strict if S = 1 - 1 / (1 + m1 + m2 + m3) - m2 / m1 > 0 and too lenient if S < 0, where m1 and m2 are the
// first two moments of the scaled quality e and m3 is the sum of all higher ones, so 1 + m1 + m2 + m3 = E[1 / (1 - e)].
// With four states, m1, m2 and m3 determine the probabilities. m3 is fixed so that S = 0 at the starting point.
// Three conditions must hold on the whole range of the sliders. Check them again if you change a number:
// - All probabilities are positive.
// - S rises in the mean and falls in the variance: (1 + 2 m1) / (1 + m1 + m2 + m3)^2 + variance / m1^2 > 1.
// - The agency does not prefer to rate only the best bonds (the paper's Assumption 1): 1 - 1 / ((1 + m1 + m2 + m3) (1 - m1)) is below
//   the lowest state. Checked by maximizing profit over all cutoffs for an exponential density of quality.
(() => {
  const states = [0.15, 0.25, 0.6, 0.9], start = [0.22, 0.15];
  const second = (m, s) => m * m + s * s;
  const m3 = 1 / (1 - second(...start) / start[0]) - 1 - start[0] - second(...start);
  const S = (m, s) => 1 - 1 / (1 + m + second(m, s) + m3) - second(m, s) / m;

  function probabilities(m, s) {
    const M = [states.map(() => 1), states, states.map(e => e * e), states.map(e => 1 / (1 - e))]
      .map((row, i) => [...row, [1, m, second(m, s), 1 + m + second(m, s) + m3][i]]);
    for (let i = 0; i < 4; i++) {
      const k = [0, 1, 2, 3].slice(i).reduce((a, b) => Math.abs(M[b][i]) > Math.abs(M[a][i]) ? b : a);
      [M[i], M[k]] = [M[k], M[i]];
      for (let j = 0; j < 4; j++) if (j !== i) { const f = M[j][i] / M[i][i]; M[j] = M[j].map((x, c) => x - f * M[i][c]); }
    }
    return M.map((row, i) => row[4] / row[i]);
  }

  const el = id => document.getElementById("rt-" + id);
  const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  const X = m => (m - 0.205) / 0.0003, Y = s => 100 - (s - 0.14) / 0.0002;
  const bar = (p, i) => `M${4 + 25 * i} 100V${(100 - 120 * p).toFixed(2)}h17V100`;
  const border = Array.from({ length: 41 }, (_, i) => {
    const m = 0.205 + 0.03 * i / 40;
    let a = 0.05, b = 0.3;
    for (let k = 0; k < 40; k++) { const s = (a + b) / 2; if (S(m, s) > 0) a = s; else b = s; }
    return `${X(m).toFixed(2)} ${Math.min(100, Math.max(0, Y(a))).toFixed(2)}`;
  }).join("L");
  const first = probabilities(...start);

  function figure(mean, sd) {
    const m = mean / 1000, s = sd / 1000;
    el("states").innerHTML = probabilities(m, s).map((p, i) => path("bar", bar(p, i))).join("") + first.map((p, i) => path("ink old", bar(p, i))).join("");
    el("map").innerHTML = path("zone lenient", `M0 0L${border}L100 0Z`) + path("zone strict", `M0 100L${border}L100 100Z`) + path("ink", "M" + border)
      + path("dot old", `M${X(start[0])} ${Y(start[1])}h0`) + path("dot", `M${X(m)} ${Y(s)}h0`);
  }
  function text(mean, sd) {
    const m = mean / 1000, s = sd / 1000, x = S(m, s);
    el("mean-value").textContent = m.toFixed(3);
    el("sd-value").textContent = s.toFixed(3);
    el("verdict").textContent = Math.abs(x) < 1e-9 ? "the best one for society" : x > 0 ? "too strict" : "too lenient";
  }
  ease([el("mean"), el("sd")], figure, text);
})();
