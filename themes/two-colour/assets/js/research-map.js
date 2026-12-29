// Lines, highlighting and title sizes of the research map (_partials/research-map.html).
// Pointing highlights. A click pins a theme or a paper, and the titles that belong to it grow.
(() => {
  const map = document.querySelector("#map .web");
  if (!map) return;
  const svg = map.querySelector("svg");
  const themes = [...map.querySelectorAll("[data-theme]")];
  const papers = [...map.querySelectorAll("[data-main]")];
  let pinned = null, pointed = null, width = 0, moving = 0;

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

  const grown = (paper, node) => !!node && lines.some((l) => l.paper === paper && (l.paper === node || l.theme === node));
  const resize = (node) => papers.forEach((p) => p.parentElement.classList.toggle("big", grown(p, node)));

  // With all titles small, both columns get the same height. The themes keep it, so that they stay in place when titles grow.
  function level() {
    const [left, right] = [themes, papers].map((n) => n[0].closest("ul"));
    map.classList.add("measuring");
    left.style.minHeight = right.style.minHeight = "";
    resize(null);
    left.style.minHeight = right.offsetHeight + "px";
    right.style.minHeight = left.offsetHeight + "px";
    resize(pinned);
    map.offsetHeight; // applies the sizes before the transition is switched on again
    map.classList.remove("measuring");
    draw();
  }

  function pin(node) {
    pinned = node;
    resize(node);
    show();
    // The lines follow the titles until the transition has ended.
    const end = performance.now() + 600;
    cancelAnimationFrame(moving);
    (function follow() { draw(); if (performance.now() < end) moving = requestAnimationFrame(follow); })();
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
  map.addEventListener("click", (e) => {
    const node = e.target.closest("[data-theme], [data-main]");
    if (papers.includes(node)) {
      // The first click makes the title grow, the next one follows the link. Opening in a new tab always works.
      if (grown(node, pinned) || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
    }
    pin(node === pinned ? null : node);
  });
  new ResizeObserver(() => {
    if (!map.offsetWidth || map.offsetWidth === width) return;
    width = map.offsetWidth;
    level();
  }).observe(map);
  document.fonts.ready.then(() => { if (width) level(); });
})();
