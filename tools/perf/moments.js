/**
 * WHAT IS DRAWN WHILE SOMEBODY ELSE PLAYS (W8-PITCH-2, 12-30): put into a page before the game (addInitScript), it counts every frame of the game's canvas, whoever's hand it is, and keeps the dearest moment of each
 * thing the draw check limits (limits.json): the highest mean over eight frames on end, as the check's spots are read. `window.__moments.dearest()` gives them, with when it was (s). `one` is the dearest single frame of those eight:
 * far above `v`, the cost was paid once and kept (10-10's round 3 makes its light in one frame, 17 to 24 gradients, and none after), and it is no steady cost. It names no level and plays nothing.
 * Only the live level's frames count, each with the level and its clock (`in`). To use it: `await page.addInitScript({ path: 'tools/perf/moments.js' })` before the page is opened, on a running `npx vite`.
 * It judges nothing and is no gate: the draw check (drawcheck.mjs) stands on its spots; this is for a fight or a chase that only a hand can reach. 7-10 has its own: golemdraw.mjs.
 */
(() => {
  const P = CanvasRenderingContext2D.prototype, KEYS = ['gradients', 'shadowOrFilter', 'readbacks', 'drawImageScreens', 'drawImageCalls', 'fillStrokeCalls', 'clips'], N = 8, t0 = performance.now();
  let now = null, main = null; const last = [], best = {}, seen = { frames: 0 };
  /** the level that is live, and how long (the development page alone hands the engine out: main.tsx, App.tsx `__engine`); a menu, a story and a card are none of the check's, and end a run of eight */
  const where = () => { const g = window.__engine, e = typeof g === 'function' ? g() : g, st = e?.currentStage; return st && e.canvas === main && e.isRunning && !e.isPaused ? `${st.config.id} ${(+e.gameTime).toFixed(1)} s` : null; };
  const zero = () => Object.fromEntries(KEYS.map((k) => [k, 0]));
  /** the game's canvas: the widest that stands in the page */
  const isMain = (cv) => cv === main || (cv.isConnected && (!main || !main.isConnected || cv.width * cv.height > main.width * main.height) && ((main = cv), true));
  const add = (cv, k, n = 1) => { if (now && isMain(cv)) now[k] += n; };
  const wrap = (name, f) => { const was = P[name]; P[name] = function (...a) { f(this, a); return was.apply(this, a); }; };
  for (const g of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) wrap(g, (c) => add(c.canvas, 'gradients'));
  for (const g of ['getImageData', 'putImageData']) wrap(g, (c) => add(c.canvas, 'readbacks'));
  for (const g of ['fill', 'stroke', 'fillRect', 'strokeRect']) wrap(g, (c) => add(c.canvas, 'fillStrokeCalls'));
  wrap('clip', (c) => add(c.canvas, 'clips'));
  wrap('drawImage', (c, a) => {
    if (!now || !isMain(c.canvas)) return; now.drawImageCalls++;
    const [x, y, w, h] = a.length >= 9 ? a.slice(5) : a.length >= 5 ? a.slice(1) : [a[1], a[2], a[0].width || 0, a[0].height || 0], m = c.getTransform(), X = [], Y = [];
    for (const [u, v] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { X.push(m.a * u + m.c * v + m.e); Y.push(m.b * u + m.d * v + m.f); }
    const W = main.width, H = main.height, cut = (v, e) => Math.max(0, Math.min(e, v)); now.drawImageScreens += Math.max(0, cut(Math.max(...X), W) - cut(Math.min(...X), W)) * Math.max(0, cut(Math.max(...Y), H) - cut(Math.min(...Y), H)) / (W * H);
  });
  for (const k of ['shadowBlur', 'filter']) { const o = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { get: o.get, set(v) { if (v && v !== 'none') add(this.canvas, 'shadowOrFilter'); o.set.call(this, v); } }); }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => raf((t) => {
    if (now) return f(t); // (one frame, more than one asker)
    now = zero(); try { f(t); } finally { const q = now, at = where(); now = null; if (!at) last.length = 0; else if (q.drawImageCalls > 3) { seen.frames++; last.push(q); if (last.length > N) last.shift(); if (last.length === N) for (const k of KEYS) { const v = last.reduce((s, z) => s + z[k], 0) / N; if (!(best[k]?.v >= v)) best[k] = { v: +v.toFixed(2), one: +Math.max(...last.map((z) => z[k])).toFixed(2), at: +((performance.now() - t0) / 1000).toFixed(1), in: at }; } } }
  });
  window.__moments = { dearest: () => ({ frames: seen.frames, ...best }), forget: () => { last.length = 0; for (const k of KEYS) delete best[k]; seen.frames = 0; } };
})();
