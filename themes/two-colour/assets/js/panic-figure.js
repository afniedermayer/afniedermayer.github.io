// Two-period model of "Rational panic purchases" (Figure 2), solved numerically.
// Mass 1 of consumers; willingness to pay w = V- has cdf (w/m)^2 on [0, m]; V+ = 0; CARA utility.
// Capacity is k1 today; tomorrow adds kL with probability pi (short) or enough for everyone (ample).
// These parameters give demand minus supply that falls in q at every tax on the slider,
// so the equilibrium is unique. Re-check that if you change them.
(() => {
  const c = 1, m = 7, lam = 0.9, pi = 0.75, k1 = 0.4, kL = 0.1, before = 1.2, N = 400;
  const w = Array.from({ length: N }, (_, i) => m * Math.sqrt((i + 0.5) / N));
  const loss = p => w.reduce((s, x) => s + Math.exp(lam * (Math.min(x, p) - m)), 0) / N;
  // Gross price tomorrow if supply is short, given q bought today and gross cost g = c + tax
  const short = (q, g) => Math.max(g, m * Math.sqrt(1 - (kL + k1 - q) / (1 - q)));
  const demand = (q, g) => m + Math.log(pi * loss(short(q, g)) + (1 - pi) * loss(g)) / lam;
  const supply = (q, g) => pi * short(q, g) + (1 - pi) * g; // expected price tomorrow
  const gap = (q, g) => demand(q, g) - supply(q, g);
  function solve(tax) {
    const g = c + tax;
    let q = 0;
    if (gap(k1, g) >= 0) q = k1;
    else if (gap(0, g) > 0) {
      let lo = 0, hi = k1;
      for (let i = 0; i < 30; i++) { const x = (lo + hi) / 2; gap(x, g) > 0 ? lo = x : hi = x; }
      q = lo;
    }
    return { tax, g, q, today: q >= k1 ? demand(q, g) : supply(q, g), mean: supply(q, g), high: short(q, g) };
  }

  const el = id => document.getElementById(id);
  const line = (n, x, y) => Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"}${x(i / n).toFixed(2)} ${y(i / n).toFixed(2)}`).join("");
  const path = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  const dot = (cls, x, y) => path("dot " + cls, `M${x} ${y}h0`);
  const y1 = p => 100 * (5.6 - p) / 1.8, x1 = q => 100 * q / k1;
  const y2 = p => 100 * (7.2 - p) / 7.2, x2 = q => 100 * q;

  function today(e, old) {
    const s = old ? " old" : "";
    return path("value" + s, line(40, t => 100 * t, t => y1(demand(k1 * t, e.g))))
      + path("cost" + s, line(40, t => 100 * t, t => y1(supply(k1 * t, e.g))));
  }
  function tomorrow(e, old) {
    const s = old ? " old" : "", left = kL + k1 - e.q;
    return path("value" + s, line(60, t => x2((1 - e.q) * (1 - t * t)), t => y2(m * t)))
      + path("cost" + s, `M0 ${y2(e.g)}H100M${x2(left)} ${y2(e.g)}V0`);
  }
  const ample = e => (1 - e.q) * (1 - (e.g / m) ** 2);
  const dots1 = (e, s) => dot(s, x1(e.q), y1(e.today));
  const dots2 = (e, s) => dot(s, x2(kL + k1 - e.q), y2(e.high)) + dot(s, x2(ample(e)), y2(e.g));

  const base = solve(before);
  const grid = Array.from({ length: 33 }, (_, i) => solve(i * 0.05));
  const yc = p => 100 * (5.15 - p) / 0.95, yq = q => 100 * (1 - q / k1);
  const curve = y => grid.map((e, i) => `${i ? "L" : "M"}${i * 5} ${y(e).toFixed(2)}`).join("");
  el("price-curve").setAttribute("d", curve(e => yc(e.today)));
  el("stock-curve").setAttribute("d", curve(e => yq(e.q)));
  el("stock-area").setAttribute("d", curve(e => yq(e.q)) + "V100H0Z");

  const num = x => x.toFixed(2), pct = x => Math.round(100 * x) + "%";
  const old1 = today(base, true), old2 = tomorrow(base, true);
  function figure(tax) {
    const e = solve(tax / 100);
    const at = (id, y) => el(id).style.cssText = `left:${e.tax / 1.6 * 100}%;top:${y}%`;
    at("price-dot", yc(e.today));
    at("stock-dot", yq(e.q));
    el("p1").innerHTML = old1 + today(e) + dots1(base, "old") + dots1(e, "");
    el("p2").innerHTML = old2 + tomorrow(e) + dots2(base, "old") + dots2(e, "");
  }
  function text(tax) {
    const e = solve(tax / 100);
    el("tax-value").textContent = num(e.tax);
    el("tax-key").textContent = num(e.tax);
    el("tax-head").textContent = "Tax " + num(e.tax);
    el("price-now").textContent = num(e.today);
    el("stock-now").textContent = pct(e.q);
    el("rows").innerHTML = [
      ["Quantity stockpiled today", pct(base.q), pct(e.q)],
      ["Price today", num(base.today), num(e.today)],
      ["Average price tomorrow", num(base.mean), num(e.mean)],
      ["If supply is short", num(base.high), num(e.high), 1],
      ["If supply is ample", num(base.g), num(e.g), 1],
    ].map(([t, a, b, sub]) => `<tr${sub ? ' class="sub"' : ""}><th scope="row">${t}</th><td>${a}</td><td>${b}</td></tr>`).join("");
  }
  ease([el("tax")], figure, text);
})();
