// Figures 1 and 2 of "An Optimal Pricing Theory of Transaction Fees in Thin Markets" for any truncation point u.
// Costs and valuations are Beta(5, 5) on [0, 1]. The fee is equation (7) with one period and alpha = 1:
// w(p) = p - E[Gamma^-1(Phi(v)) | v >= p]. By symmetry F(v) = 1 - G(1 - v) and Phi(v) = 1 - Gamma(1 - v).
(() => {
  const g0 = c => 630 * (c * (1 - c)) ** 4;
  const G0 = c => [126, 84, 36, 9, 1].reduce((s, b, i) => s + b * c ** (5 + i) * (1 - c) ** (4 - i), 0);
  const inverse = (h, y) => { let a = 0, b = 1; for (let i = 0; i < 45; i++) { const m = (a + b) / 2; if (h(m) < y) a = m; else b = m; } return (a + b) / 2; };

  function solve(u) {
    const mass = G0(u), g = c => u * g0(u * c) / mass, G = c => G0(u * c) / mass;
    const Gamma = c => c < 1e-4 ? 1.2 * c : c >= 1 && u === 1 ? Infinity : c + G(c) / g(c);
    const Phi = v => 1 - Gamma(1 - v), f = v => g(1 - v);
    const low = inverse(Phi, 0), N = 400, w = (1 - low) / N, fee = [];
    let above = 0, net = 0;
    for (let i = N - 1; i >= 0; i--) {
      const v = low + (i + 0.5) * w;
      above += f(v) * w;
      net += inverse(Gamma, Phi(v)) * f(v) * w;
      if (i % 10 === 0) fee.unshift([low + i * w, low + i * w - net / above]);
    }
    fee.push([1, 1 - inverse(Gamma, 1)]);
    let logs = 0;
    for (let i = 0; i < 1000; i++) { const c = (i + 0.5) / 1000; logs += Math.log(c) * g(c) / 1000; }
    const [p0, w0] = fee[0], [, w1] = fee[fee.length - 1], linear = p => w0 + (w1 - w0) * (p - p0) / (1 - p0);
    return { u, mass, g, sigma: -1 / logs, fee, linear, gap: Math.max(...fee.map(([p, x]) => Math.abs(linear(p) - x))) };
  }

  const el = id => document.getElementById("fee-" + id);
  const line = pts => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
  const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  const grid = to => Array.from({ length: 81 }, (_, i) => to * i / 80);
  const D = y => 100 - 100 * y / 5.2, W = y => 100 - 100 * y / 0.42, A = c => [100 * c, 100 - 38 * g0(c)];
  const pct = (x, d = 0) => (100 * x).toFixed(d) + "%";
  const all = solve(1);

  function figure(cut) {
    const e = solve(Math.max(10, cut) / 100);
    el("all").innerHTML = path("area", line(grid(e.u).map(A)) + `L${100 * e.u} 100L0 100Z`) + path("", line(grid(1).map(A)));
    el("density").innerHTML = path("cost", line(grid(1).map(c => [100 * c, D(e.g(c))])))
      + path("cost old", line(grid(1).slice(1).map(c => [100 * c, D(e.sigma * c ** (e.sigma - 1))])));
    el("fee").innerHTML = path("level", line([[0, 100], [100, W(1 / 6)]])) + path("bunch", line(e.fee.map(([p, x]) => [100 * p, W(x)])))
      + path("bunch old", line([e.fee[0][0], 1].map(p => [100 * p, W(e.linear(p))])));
  }
  function text(cut) {
    const e = solve(Math.max(10, cut) / 100);
    el("cut-value").textContent = e.u.toFixed(2);
    el("mass").textContent = pct(e.mass, e.mass < 0.1 ? 1 : 0);
    el("rows").innerHTML = [
      ["Sellers who can still trade", x => pct(x.mass, x.mass < 0.1 ? 1 : 0)],
      ["Fee at the highest price", x => pct(x.fee[x.fee.length - 1][1], 1)],
      ["Largest gap between the optimal and the linear fee", x => x.gap.toFixed(3)],
    ].map(([t, h]) => `<tr><th scope="row">${t}</th><td>${h(all)}</td><td>${h(e)}</td></tr>`).join("");
  }
  el("cut").addEventListener("input", () => { if (el("cut").value < 10) el("cut").value = 10; });
  ease([el("cut")], figure, text);
})();
