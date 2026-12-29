// Shared by the interactive figures. After a slider moves, the figure follows with an ease-in-out transition: it is drawn for
// slider values between the old and the new one, so every frame is a solution of the model. The text shows the new values at once.
// If the slider moves again in between, the transition starts anew from the current value and speed. Nothing is ever drawn outside the slider's range.
const ease = (inputs, figure, text) => {
  const T = 400, still = matchMedia("(prefers-reduced-motion: reduce)");
  const goal = () => inputs.map(i => +i.value);
  let x = goal(), v = x.map(() => 0), from, speed, to, start, frame = 0;

  function step(now) {
    const s = Math.min(1, Math.max(0, now - start) / T), left = 1 - s;
    // Cubic from (from, speed) to (to, 0). Without initial speed this is 3s^2 - 2s^3.
    x = to.map((b, i) => Math.min(+inputs[i].max, Math.max(+inputs[i].min, b + left * left * ((1 + 2 * s) * (from[i] - b) + s * T * speed[i]))));
    v = to.map((b, i) => left * (6 * s * (b - from[i]) / T + (1 - 3 * s) * speed[i]));
    if (s === 1) x = to;
    frame = s < 1 ? requestAnimationFrame(step) : 0;
    figure(...x);
  }
  function change() {
    to = goal();
    text(...to);
    if (still.matches) { x = to; figure(...x); return; }
    from = x; speed = v; start = performance.now();
    if (!frame) frame = requestAnimationFrame(step);
  }
  inputs.forEach(i => i.addEventListener("input", change));
  text(...x);
  figure(...x);
};
