/**
 * The page's half of tools/perf/thingsee.mjs (that file's head says what is judged and why). window.__thingsee.list() names every flag, heart, petal and find that is laid;
 * .look(i) stands him near it, frames the camera as play does and draws the same moment twice, with it and without it.
 */
(() => {
  const e = () => window.__engine(), get = CanvasRenderingContext2D.prototype.getImageData;
  /** round a thing: how far over, under and to its sides it is looked for, px of the world */
  const BOX = { w: 64, up: 124, down: 34 };
  const things = [];
  function list() {
    const g = e(), s = g.currentStage; things.length = 0;
    (s.checkpoints ?? []).forEach((c, i) => { if (!c.post) things.push({ what: 'flag', of: c, from: s.checkpoints, x: c.x, y: c.y, waits: s.hush?.lanterns.some((l) => l.x === c.x && l.y === c.y) ? 'a lantern is its picture' : '', own: !!c.own, say: `flag ${i}` }); });
    for (const c of g.collectibles) {
      if (c.collected || (c.type === 'exit_totem' && s.endsSelf)) continue;
      // (kept back till something happens: buried in rock, held by a piece)
      const waits = c.held ? 'held by a piece' : c.hidden && c.type === 'flower' ? 'buried' : g.w5?.shut?.(c) ? 'in a shut flower' : '';
      things.push({ own: !!c.own, what: c.findId ? 'find' : c.type === 'flower' ? 'petal' : c.type, of: c, from: g.collectibles, x: c.x, y: c.y, waits, say: `${c.findId ?? c.type} #${c.id}` });
    }
    (s.searchFerns ?? []).forEach((f, i) => things.push({ what: 'fern', of: f, from: s.searchFerns, x: f.x, y: f.y, say: `search fern ${i}` }));
    return things.map(({ what, x, y, waits, own, say }, i) => ({ i, what, own: !!own, x: Math.round(x), y: Math.round(y), waits, say }));
  }
  /** a floor near it to stand on, never so near that he stands before it or takes it; the nearest first */
  function places(t) {
    const g = e(), out = [];
    for (const q of g.platforms) {
      if (q.broken || q.type === 'fragile' || q.y < t.y - 330 || q.y > t.y + 420) continue;
      for (let x = q.x + 12; x <= q.x + q.width - 12; x += 24) {
        const dx = Math.abs(x - t.x); if (dx < 74 || dx > 420) continue;
        if (g.platforms.some((o) => o !== q && !o.broken && x > o.x - 14 && x < o.x + o.width + 14 && o.y < q.y - 4 && o.y + o.height > q.y - 70)) continue;
        out.push({ x, y: q.y, far: dx + 1.4 * Math.abs(q.y - t.y) });
      }
    }
    return out.sort((a, b) => a.far - b.far);
  }
  function frame(t, at) {
    const g = e(), p = g.player; Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false });
    g.camera.x = g.camera.targetX = Math.max(0, at.x - g.camera.viewportWidth * 0.36); g.camera.y = at.y - g.camera.viewportHeight * 0.62; g.camera.trauma = 0;
    Object.assign(g, { camLand: null, camLandX: 0, camLandY: 0, camStill: 0, camLandRest: false });
    for (let k = 0, still = 0; k < 900 && still < 10; k++) { const cx = g.camera.x, cy = g.camera.y; p.x = at.x; p.y = at.y; g.updateCamera(1 / 30); still = Math.abs(g.camera.x - cx) + Math.abs(g.camera.y - cy) < 0.01 ? still + 1 : 0; }
    // (it must be in the picture, whole)
    const v = g.camera, was = [v.x, v.y], m = 40;
    if (t.y - BOX.up < v.y) v.y = t.y - BOX.up; if (t.y + BOX.down > v.y + v.viewportHeight) v.y = t.y + BOX.down - v.viewportHeight;
    if (t.x - m < v.x) v.x = Math.max(0, t.x - m); if (t.x + m > v.x + v.viewportWidth) v.x = t.x + m - v.viewportWidth;
    return Math.abs(v.x - was[0]) + Math.abs(v.y - was[1]) > 1;
  }
  function shot(b) { const g = e(); g.render(); return get.call(g.ctx, b.x, b.y, b.w, b.h).data; }
  function boxOf(t) {
    const g = e(), v = g.camera, k = g.canvas.width / v.viewportWidth, x0 = Math.max(0, Math.round((t.x - BOX.w - v.x) * k)), x1 = Math.min(g.canvas.width, Math.round((t.x + BOX.w - v.x) * k)), y0 = Math.max(0, Math.round((t.y - BOX.up - v.y) * k)), y1 = Math.min(g.canvas.height, Math.round((t.y + BOX.down - v.y) * k));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, k };
  }
  /** (its pieces hold the thing itself, or the list it is in: it is taken out of the list, and marked as taken) */
  function without(t, fn) { const i = t.from.indexOf(t.of), had = t.of.collected; if (i >= 0) t.from.splice(i, 1); t.of.collected = true; try { return fn(); } finally { if (had === undefined) delete t.of.collected; else t.of.collected = had; if (i >= 0) t.from.splice(i, 0, t.of); } }
  /** how much of it is seen from this place: px of the world that change by more than a shade (`area`), and how strongly they do, 0 to 255 (`strong`) */
  function look(i, nth = 0) {
    const t = things[i], spots = places(t), at = spots[nth ? Math.min(spots.length - 1, Math.max(1, Math.floor(spots.length / 3))) : 0]; if (!at) return { none: true };
    const moved = frame(t, at), b = boxOf(t); if (b.w < 8 || b.h < 8) return { none: true };
    // (drawn once before: what is made the first time it is seen is made then)
    shot(b); without(t, () => shot(b)); const A = shot(b), B = without(t, () => shot(b)); let n = 0, sum = 0;
    for (let q = 0; q < A.length; q += 4) { const d = Math.max(Math.abs(A[q] - B[q]), Math.abs(A[q + 1] - B[q + 1]), Math.abs(A[q + 2] - B[q + 2])); if (d > 26) { n++; sum += d; } }
    e().render(); return { area: Math.round(n / (b.k * b.k)), strong: n ? Math.round(sum / n) : 0, at: [Math.round(at.x), at.y], moved };
  }
  const still = () => e().canvas.toDataURL('image/jpeg', 0.85);
  /** THE PLANTED FAULTS: a piece that paints the whole view after them, as the gray look does and 7-8's tower did ('wall'); a veil over all ('veil') */
  function plant(how) { const g = e(); g.pieces = [...g.pieces, { kind: 'plant', layers: ['world'], step() {}, draw(c, _l, host) { const v = host.view; c.save(); c.globalAlpha = how === 'veil' ? 0.93 : 1; c.fillStyle = '#6a6470'; c.fillRect(v.x - 80, v.y - 80, v.w * 2 + 200, v.h * 2 + 200); c.restore(); } }]; }
  window.__thingsee = { list, look, still, plant, gray: () => !!e().currentStage.gray };
})();
