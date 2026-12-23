// The critical line algorithm of "Applying Markowitz's Critical Line Algorithm" (Section 3 and Appendix B), with lower bounds of 0 and no upper bounds.
// The slider is x in x * return - (1 - |x|) * variance, so the paper's lambda is x / (2 (1 - |x|)). It is negative below the minimum variance portfolio.
// The numbers were chosen so that the eight turning points are well apart on both parts of the frontier. The covariance matrix must stay positive definite.
(() => {
  const MEAN = [14, 12.5, 9.5, 7, 3.5], SD = [23, 20, 13, 18, 23], NAMES = "ABCDE"; // percent
  const CORR = [[1, .1, .3, .05, .2], [.1, 1, .1, 0, .05], [.3, .1, 1, .05, .15], [.05, 0, .05, 1, .05], [.2, .05, .15, .05, 1]];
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
  const lambda = x => x / (2 * (1 - Math.abs(x))), xOf = l => 2 * l / (1 + 2 * Math.abs(l));
  function portfolio(x) {
    const l = lambda(x), part = parts.find(s => l >= s.to), w = part.p.map((p, i) => part.q[i] ? p + l * part.q[i] : p);
    return { x, w, F: part.F, ret: sum(w, mean), sd: Math.sqrt(sum(w, cov.map(r => sum(r, w)))) };
  }

  const el = id => document.getElementById("cl-" + id);
  const draw = pts => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(2)} ${b.toFixed(2)}`).join("");
  const colour = i => `--c:var(--map-${i + 1})`;
  const path = (cls, pts, i) => `<path class="${cls}"${i === undefined ? "" : ` style="${colour(i)}"`} d="${draw(pts)}"/>`;
  const dot = (cls, p, i) => path("dot " + cls, [p, p], i);
  const turn = (p, c) => dot("asset", p, c.asset) + (c.enters ? "" : dot("hole", p));
  const R = p => [100 * p.sd / 0.25, 100 - 100 * (p.ret - 0.02) / 0.14], W = (x, w) => [50 + 50 * x, 100 - 100 * w];
  const pct = x => (100 * x).toFixed(1) + "%";

  const stops = turns.map(t => ({ ...t.change, x: xOf(t.from) })), at = stops.map(s => portfolio(s.x));
  const all = [...Array.from({ length: 401 }, (_, i) => (i - 200) / 200), ...stops.map(s => s.x)].sort((a, b) => a - b).map(portfolio);
  const single = MEAN.map((_, i) => R({ sd: SD[i] / 100, ret: mean[i] }));
  const frontier = path("ink", all.filter(p => p.x >= 0).map(R)) + path("ink old", all.filter(p => p.x <= 0).map(R)) + single.map((p, i) => dot("asset small", p, i)).join("");
  const frontierTurns = at.map((p, k) => turn(R(p), stops[k])).join("");
  const weights = stops.map(s => path("level", [W(s.x, 0), W(s.x, 1)])).join("")
    + MEAN.map((_, i) => {
      const held = all.filter((p, k) => [all[k - 1], p, all[k + 1]].some(o => o && o.w[i] > 1e-9)), part = (cls, on) => path(cls, held.filter(on).map(p => W(p.x, Math.max(0, p.w[i]))), i);
      return part("asset", p => p.x >= 0) + part("asset old", p => p.x <= 0);
    }).join("");
  const weightTurns = stops.map(s => turn(W(s.x, 0), s)).join("");
  el("assets").insertAdjacentHTML("beforeend", single.map(([a, b], i) => `<span style="left:${a}%;top:${b}%">${NAMES[i]}</span>`).join(""));

  function update() {
    const now = portfolio(el("weight").value / 100);
    el("value").textContent = now.x.toFixed(2).replace("-", "−");
    el("frontier").innerHTML = frontier + dot("", R(now)) + frontierTurns;
    el("weights").innerHTML = weights + path("ink", [W(now.x, 0), W(now.x, 1)]) + now.F.map(i => dot("", W(now.x, now.w[i]))).join("") + weightTurns;
    el("rows").innerHTML = MEAN.map((m, i) => `<tr${now.F.includes(i) ? "" : ' class="out"'}><th scope="row"><i style="${colour(i)}"></i>${NAMES[i]}</th><td>${pct(m / 100)}</td><td>${pct(SD[i] / 100)}</td><td>${pct(Math.max(0, now.w[i]))}</td></tr>`).join("")
      + `<tr><th scope="row">Portfolio</th><td>${pct(now.ret)}</td><td>${pct(now.sd)}</td><td>100.0%</td></tr>`;
  }
  el("weight").addEventListener("input", update);
  update();
})();
