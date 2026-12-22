// Lines and highlighting of the research map (_partials/research-map.html)
(() => {
  const map = document.querySelector("#map .web");
  if (!map) return;
  const svg = map.querySelector("svg");
  const themes = [...map.querySelectorAll("[data-theme]")];
  const papers = [...map.querySelectorAll("[data-main]")];
  let pinned = null, pointed = null;

  const lines = papers.flatMap((paper) => {
    const other = paper.dataset.other.split(" ").filter(Boolean);
    return [paper.dataset.main, ...other].map((t, k) => {
      const path = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
      const theme = themes[t];
      path.style.setProperty("--c", theme.parentElement.style.getPropertyValue("--c"));
      if (k) path.classList.add("second");
      return { path, theme, paper };
    });
  });

  function draw() {
    const box = map.getBoundingClientRect();
    if (!box.width) return;
    for (const { path, theme, paper } of lines) {
      const a = theme.getBoundingClientRect(), b = paper.parentElement.getBoundingClientRect();
      const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top;
      const x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
      const m = (x1 + x2) / 2;
      path.setAttribute("d", `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`);
    }
  }

  function show() {
    const node = pointed || pinned;
    const on = lines.filter((l) => !node || l.theme === node || l.paper === node);
    lines.forEach((l) => l.path.classList.toggle("off", !on.includes(l)));
    [...themes, ...papers].forEach((n) =>
      n.parentElement.classList.toggle("off", !!node && n !== node && !on.some((l) => l.theme === n || l.paper === n)));
    themes.forEach((t) => t.setAttribute("aria-pressed", t === pinned));
  }

  for (const n of [...themes, ...papers]) {
    const area = n.parentElement;
    area.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { pointed = n; show(); } });
    area.addEventListener("pointerleave", () => { pointed = null; show(); });
    n.addEventListener("focus", () => { if (n.matches(":focus-visible")) { pointed = n; show(); } });
    n.addEventListener("blur", () => { pointed = null; show(); });
  }
  themes.forEach((t) => t.addEventListener("click", () => { pinned = pinned === t ? null : t; show(); }));
  new ResizeObserver(draw).observe(map);
})();
