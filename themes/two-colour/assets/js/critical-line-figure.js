// The critical line algorithm of "Applying Markowitz's Critical Line Algorithm" (Section 3 and Appendix B), with lower bounds of 0 and no upper bounds.
// The slider is the paper's lambda, the weight on expected return in 1/2 variance - lambda * return. It is negative below the minimum variance portfolio.
// It runs from the last turning point to the first; beyond them the portfolio is a single asset.
// The numbers were chosen so that the eight turning points are spread evenly in lambda, and well apart on the frontier. The covariance matrix must stay positive definite.
(() => {
  const MEAN = [12, 9, 8.5, 7.5, 3.5], SD = [30, 19, 21, 25, 32], NAMES = "ABCDE"; // percent
  const CORR = [[1, .3, .2, .1, .05], [.3, 1, .4, .25, .1], [.2, .4, 1, .15, .05], [.1, .25, .15, 1, .05], [.05, .1, .05, .05, 1]];
  const mean = MEAN.map(m => m / 100), cov = CORR.map((r, i) => r.map((c, j) => c * SD[i] * SD[j] / 1e4));

  const inv = A => {
    const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
    for (let c = 0; c < n; c++) {
      const d = M[c][c];
      M[c] = M[c].map(x => x / d);
      M.forEach((r, i) => { if (i !== c) { const f = r[c]; M[i] = r.map((x, j) => x - f * M[c][j]); } });
    }
    return M.map(r => r.slice(n));
  };
  const sum = (a, b) => a.reduce((s, x, i) => s + x * (b ? b[i] : 1), 0);

  // With the assets in F free, w = p + lambda q (equations 6 and 7 with w_B = 0)
  function line(F, mean, cov) {
    const S = inv(F.map(i => F.map(j => cov[i][j]))), one = S.map(r => sum(r)), mu = S.map(r => sum(r, F.map(i => mean[i])));
    const p = Array(mean.length).fill(0), q = Array(mean.length).fill(0), k = sum(mu) / sum(one);
    F.forEach((i, r) => { p[i] = one[r] / sum(one); q[i] = mu[r] - k * one[r]; });
    return { p, q };
  }
  function criticalLines(mean, cov) {
    let F = [mean.indexOf(Math.max(...mean))], at = Infinity, change = null;
    const parts = [];
    for (;;) {
      const now = line(F, mean, cov);
      let next = { at: -Infinity };
      const below = l => l > next.at && (at === Infinity || l < at - 1e-9 * Math.abs(at));
      if (F.length > 1) for (const i of F) { const l = -now.p[i] / now.q[i]; if (now.q[i] > 0 && below(l)) next = { at: l, asset: i, enters: false }; }
      mean.forEach((_, i) => {
        if (F.includes(i)) return;
        const { p, q } = line([...F, i], mean, cov), l = -p[i] / q[i];
        if (q[i] < 0 && below(l)) next = { at: l, asset: i, enters: true };
      });
      parts.push({ from: at, to: next.at, F, change, ...now });
      if (next.at === -Infinity) return parts;
      F = next.enters ? [...F, next.asset] : F.filter(i => i !== next.asset);
      at = next.at; change = next;
    }
  }

  const parts = criticalLines(mean, cov), turns = parts.slice(1);
  const HI = turns[0].from, LO = turns[turns.length - 1].from;
  function portfolio(l) {
    const part = parts.find(s => l >= s.to), w = part.p.map((p, i) => p + l * part.q[i]);
    return { l, w, F: part.F, ret: sum(w, mean), sd: Math.sqrt(sum(w, cov.map(r => sum(r, w)))) };
  }

  const el = id => document.getElementById("cl-" + id);
  const draw = pts => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(2)} ${b.toFixed(2)}`).join("");
  const colour = i => `--c:var(--${["supply", "demand", "stock", "price", "soft"][i]})`;
  const path = (cls, pts, i) => `<path class="${cls}"${i === undefined ? "" : ` style="${colour(i)}"`} d="${draw(pts)}"/>`;
  const dot = (cls, p, i) => path("dot " + cls, [p, p], i);
  const turn = (p, c) => dot("asset", p, c.asset) + (c.enters ? "" : dot("hole", p));
  const R = p => [100 * p.sd / 0.35, 100 - 100 * (p.ret - 0.02) / 0.12], W = (l, w) => [100 * (l - LO) / (HI - LO), 100 - 100 * w];
  const pct = x => (100 * x).toFixed(1) + "%";

  const stops = turns.map(t => ({ ...t.change, l: t.from })), at = stops.map(s => portfolio(s.l));
  const byLambda = ls => ls.sort((a, b) => a - b).map(portfolio), ends = [0, ...stops.map(s => s.l)];
  const all = byLambda([...Array.from({ length: 401 }, (_, i) => LO + i / 400 * (HI - LO)), ...ends]), knots = byLambda([...ends]); // the weights are linear between the knots
  const single = MEAN.map((_, i) => R({ sd: SD[i] / 100, ret: mean[i] }));
  const frontier = path("ink", all.filter(p => p.l >= 0).map(R)) + path("ink old", all.filter(p => p.l <= 0).map(R)) + single.map((p, i) => dot("asset small", p, i)).join("");
  const frontierTurns = at.map((p, k) => turn(R(p), stops[k])).join("");
  const weights = stops.map(s => path("level", [W(s.l, 0), W(s.l, 1)])).join("")
    + MEAN.map((_, i) => {
      const held = knots.filter((p, k) => [knots[k - 1], p, knots[k + 1]].some(o => o && o.w[i] > 1e-9)), part = (cls, on) => path(cls, held.filter(on).map(p => W(p.l, Math.max(0, p.w[i]))), i);
      return part("asset", p => p.l >= 0) + part("asset old", p => p.l <= 0);
    }).join("");
  const weightTurns = stops.map(s => turn(W(s.l, 0), s)).join("");
  el("assets").insertAdjacentHTML("beforeend", single.map(([a, b], i) => `<span style="left:${a}%;top:${b}%">${NAMES[i]}</span>`).join(""));

  const text = l => l.toFixed(2).replace("-", "−"), slider = el("weight");
  slider.min = Math.floor(100 * LO) / 100; slider.max = Math.ceil(100 * HI) / 100; slider.value = 1.3;
  el("low").textContent = text(LO); el("high").textContent = text(HI); el("zero").style.left = W(0, 0)[0] + "%";

  const shown = l => portfolio(Math.min(HI, Math.max(LO, l)));
  function figure(l) {
    const now = shown(l);
    el("frontier").innerHTML = frontier + dot("", R(now)) + frontierTurns;
    el("weights").innerHTML = weights + path("ink", [W(now.l, 0), W(now.l, 1)]) + now.F.map(i => dot("", W(now.l, now.w[i]))).join("") + weightTurns;
  }
  function table(l) {
    const now = shown(l);
    el("value").textContent = text(now.l);
    el("rows").innerHTML = MEAN.map((m, i) => `<tr${now.F.includes(i) ? "" : ' class="out"'}><th scope="row"><i style="${colour(i)}"></i>${NAMES[i]}</th><td>${pct(m / 100)}</td><td>${pct(SD[i] / 100)}</td><td>${pct(Math.max(0, now.w[i]))}</td></tr>`).join("")
      + `<tr><th scope="row">Portfolio</th><td>${pct(now.ret)}</td><td>${pct(now.sd)}</td><td>100.0%</td></tr>`;
  }
  ease([slider], figure, table);
})();
