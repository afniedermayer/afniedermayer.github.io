// Simulation of "A Search Model of Rental Markets: Who Should Pay the Commission?" (Propositions 1 and 2).
// short is the paper's lambda_f, high its mu_2. A free flat always meets a tenant, because landlords are on the short side.
// Tenants pay: low-cost landlords accept anyone, high-cost landlords only tenants who stay. Landlords pay: high-cost landlords do not offer.
(() => {
  const N = 80, el = id => document.getElementById("rm-" + id);
  const share = id => el(id).value / 100;
  const averages = (short, high) => {
    const free = [short, short / (short + (1 - high) * (1 - short))];
    return { free, offered: [free[0], (1 - high) * free[1]], empty: [high * short * free[0], high * free[1]],
      leaving: [(1 - high) * short * free[0], (1 - high) * short * free[1]] };
  };

  // A flat is "stays", "leaves" or "" (empty). One period: tenants who leave are gone, free flats look for a tenant, tenants learn whether they stay.
  // a and b are random numbers: a decides whether the tenant leaves, b whether the landlord has high costs.
  const draw = () => [Math.random(), Math.random()];
  function next(flat, landlordPays, short, high, [a, b]) {
    const leaves = a < short;
    if (flat !== "stays" && b < high && (landlordPays || leaves)) return "";
    return leaves ? "leaves" : "stays";
  }

  const cities = ["tenant", "landlord"].map((name, i) => {
    const box = el(name);
    box.innerHTML = "<i><b></b></i>".repeat(N);
    return { name, landlordPays: i === 1, dots: [...box.querySelectorAll("b")], flats: [] };
  });
  const paint = c => {
    c.dots.forEach(d => { if (d.className === "gone") d.className = ""; });
    void el(c.name).offsetWidth; // newcomers start on the left
    c.dots.forEach((d, i) => { d.className = c.flats[i]; });
    el(c.name + "-now").textContent = c.flats.filter(f => !f).length;
  };
  // The state after 60 periods. The random numbers are always the same, so a small move of a slider changes only a few flats.
  const luck = Array.from({ length: N }, () => Array.from({ length: 60 }, draw));
  let settling;
  function settle() {
    for (const c of cities) {
      c.flats = luck.map(l => l.reduce((f, ab) => next(f, c.landlordPays, share("short"), share("high"), ab), "stays"));
      c.dots.forEach((d, i) => { if (c.flats[i] ? d.className === "gone" : !d.className) d.className = ""; });
      void el(c.name).offsetWidth;
      c.dots.forEach((d, i) => { d.className = c.flats[i] || (d.className && "gone"); });
      el(c.name + "-now").textContent = c.flats.filter(f => !f).length;
    }
    clearTimeout(settling);
    settling = setTimeout(() => cities.forEach(paint), 700); // tenants who left are out of sight
  }
  function step() {
    for (const c of cities) {
      c.dots.forEach((d, i) => { if (c.flats[i] === "leaves") d.className = "gone"; });
      c.flats = c.flats.map(f => next(f, c.landlordPays, share("short"), share("high"), draw()));
    }
    setTimeout(() => cities.forEach(paint), 700);
  }

  let timer = null, wanted = !matchMedia("(prefers-reduced-motion: reduce)").matches, visible = false;
  function run() {
    clearInterval(timer);
    timer = wanted && visible ? setInterval(step, 2000) : null;
    el("play").textContent = wanted ? "Pause" : "Play";
  }
  el("play").addEventListener("click", () => { wanted = !wanted; run(); if (wanted) step(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(el("tenant"));

  function table() {
    const a = averages(share("short"), share("high")), pct = x => (100 * x).toFixed(1) + "%";
    el("short-value").textContent = el("short").value + "%";
    el("high-value").textContent = el("high").value + "%";
    el("rows").innerHTML = [["Free at the start of a period", a.free], ["Offered to tenants", a.offered], ["Rented to a tenant who leaves after one period", a.leaving], ["Empty during the period", a.empty]]
      .map(([t, [x, y]]) => `<tr><th scope="row">${t}</th><td>${pct(x)}</td><td>${pct(y)}</td></tr>`).join("");
  }
  document.getElementById("rental").addEventListener("input", () => { table(); settle(); });
  table();
  settle();
})();
