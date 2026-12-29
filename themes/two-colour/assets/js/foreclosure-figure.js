// The equilibrium of "Foreclosure Auctions" (Propositions 3 to 5), solved numerically.
// Broker's value: x + b * (a * s + (1 - a) * mu); lender's value: s. Broker signals x are exponential
// with mean h, lender signals s uniform on [0, 2 * mu]. a is the paper's alpha: 0 = uninformed lender.
// Keep b * mu < h (interior reserve at s = 0) and the judgment amount below mu (Assumption 4).
(() => {
  const n = 3, h = 60, b = 0.25, mu = 200;
  const F = x => 1 - Math.exp(-x / h);
  const F1 = x => F(x) ** n, F2 = x => F1(x) + n * F(x) ** (n - 1) * (1 - F(x)); // highest, second-highest signal
  const f1 = x => n * F(x) ** (n - 1) * (1 - F(x)) / h, f2 = x => n * (n - 1) * F(x) ** (n - 2) * (1 - F(x)) ** 2 / h;

  function solve(vJ, a) {
    const d = b * a, k = b * (1 - a) * mu, uB = (x, s) => x + d * s + k;
    // Lender as seller: equation (4), solved for s as a function of the marginal broker m (implicit Euler)
    const step = 0.05, path = [[h - k, 0]];
    for (;;) {
      const [m0, s0] = path[path.length - 1], m = m0 + step, cap = vJ - d * s0 - k;
      const K = d * (h + Math.max(0, F2(cap) - F2(m)) / f1(m)) + 1e-9;
      const s = (s0 + step / K * (m + k - h)) / (1 + step / K * (1 - d));
      if (uB(m, s) >= vJ) break;
      path.push([m, s]);
    }
    // Profit of a seller of type s who is believed to be type t and has marginal broker m
    const sell = (m, s, t) => {
      const top = vJ - d * t - k, N = 60, w = (top - m) / N;
      let sum = 0;
      for (let i = 0; i < N; i++) { const y = m + (i + 0.5) * w; sum += uB(y, t) * f2(y) * w; }
      return uB(m, t) * (F2(m) - F1(m)) + sum + vJ * (1 - F2(top)) + s * F1(m);
    };
    // Bunching at vJ: condition (9) gives the marginal broker, condition (10) the lowest lender type
    const q = d / (2 * (1 - d)), marginal = low => (vJ - k - d * low / 2 - q * k) / (1 + q);
    const atJ = (s, x) => vJ * (1 - F1(x)) + s * F1(x);
    const gain = ([m, s]) => atJ(s, marginal(s)) - sell(m, s, s);
    let lo = 0, hi = path.length - 1;
    if (a === 0) lo = hi;
    else if (gain(path[0]) >= 0) hi = 0;
    else while (hi - lo > 1) { const i = (lo + hi) >> 1; if (gain(path[i]) > 0) hi = i; else lo = i; }
    const low = path[hi][1], xJ = marginal(low), high = (xJ + k) / (1 - d);
    return { vJ, d, k, path: path.slice(0, hi + 1), low, high, xJ, below: uB(...path[hi]), uB, sell, atJ,
      buyer: p => p - d * p - k, share: (high - low) / (2 * mu), sale: x => 1 - F1(x) };
  }

  const el = id => document.getElementById("fc-" + id);
  const top = 300, floor = 40;
  const X = s => 100 * s / top, P = p => 100 * (p - floor) / (top - floor), Y = p => 100 - P(p), R = r => 100 * (1 - r);
  const line = pts => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
  const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  const range = (from, to) => Array.from({ length: 41 }, (_, i) => from + (to - from) * i / 40);
  const thin = pts => pts.filter((_, i) => i % 20 === 0 || i === pts.length - 1);

  function bids(e, old) {
    const c = old ? " old" : "";
    return path("cost" + c, line(thin(e.path).map(([m, s]) => [X(s), Y(e.uB(m, s))])))
      + path("bunch" + c, line([[X(e.low), Y(e.vJ)], [X(e.high), Y(e.vJ)]]))
      + path("value" + c, line([[X(e.high), Y(e.high)], [100, 0]]));
  }
  function sales(e, old) {
    const c = old ? " old" : "";
    return path("cost" + c, line(thin(e.path).map(([m, s]) => [P(e.uB(m, s)), R(e.sale(m))])))
      + path("value" + c, line(range(e.high, top).map(p => [P(p), R(e.sale(e.buyer(p)))])))
      + path("dot bunch" + c, `M${P(e.vJ)} ${R(e.sale(e.xJ))}h0`);
  }
  const pct = x => Math.round(100 * x) + "%";
  function figure(info, vJ) {
    const e = solve(vJ, info / 100), u = solve(vJ, 0);
    el("bids").innerHTML = path("level", `M0 ${Y(vJ)}H100`) + bids(u, true) + bids(e);
    el("sales").innerHTML = path("level", `M${P(vJ)} 0V100`) + sales(u, true) + sales(e);
  }
  function text(info, vJ) {
    const a = info / 100, e = solve(vJ, a), u = solve(vJ, 0);
    el("debt-value").textContent = vJ;
    el("info-value").textContent = a.toFixed(1);
    const gap = x => x.high - x.below > 1 ? `${Math.round(x.below)} to ${Math.round(x.high)}` : "None";
    el("rows").innerHTML = [
      ["Lenders who bid exactly the judgment amount", pct(u.share), pct(e.share)],
      ["Probability that a broker buys at that bid", pct(u.sale(u.xJ)), pct(e.sale(e.xJ))],
      ["Range with no other bids", gap(u), gap(e)],
    ].map(([t, x, y]) => `<tr><th scope="row">${t}</th><td>${x}</td><td>${y}</td></tr>`).join("");
  }
  ease([el("info"), el("debt")], figure, text);
})();
