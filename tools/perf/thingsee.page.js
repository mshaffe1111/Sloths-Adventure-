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
      const waits = c.held ? 'held by a piece' : c.hidden && (c.type === 'flower' || c.plain) ? 'buried' : g.w5?.shut?.(c) ? 'in a shut flower' : '';
      // (a petal a stone bird sleeps on is drawn by the bird: its run says whether it still has it)
      let run; for (const q of g.pieces) if (Array.isArray(q.runs) && Array.isArray(q.rows)) { const k = q.rows.findIndex((r) => r?.petal === c.id && c.id !== undefined); if (k >= 0 && 'took' in (q.runs[k] ?? {})) run = q.runs[k]; }
      things.push({ run, own: !!c.own && !run, what: c.findId ? 'find' : c.type === 'flower' ? 'petal' : c.type, of: c, from: g.collectibles, x: c.x, y: c.y, waits, say: `${c.findId ?? c.type} #${c.id}` });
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
  function without(t, fn) { if (t.run) { const had = t.run.took; t.run.took = true; try { return fn(); } finally { t.run.took = had; } } const i = t.from.indexOf(t.of), had = t.of.collected; if (i >= 0) t.from.splice(i, 1); t.of.collected = true; try { return fn(); } finally { if (had === undefined) delete t.of.collected; else t.of.collected = had; if (i >= 0) t.from.splice(i, 0, t.of); } }
  /** how much of it is seen from this place: px of the world that change by more than a shade (`area`), and how strongly they do, 0 to 255 (`strong`) */
  function look(i, nth = 0) {
    const t = things[i], spots = places(t), at = spots[nth ? Math.min(spots.length - 1, Math.max(1, Math.floor(spots.length / 3))) : 0]; if (!at) return { none: true };
    const moved = frame(t, at), b = boxOf(t); if (b.w < 8 || b.h < 8) return { none: true };
    // (drawn once before: what is made the first time it is seen is made then)
    shot(b); without(t, () => shot(b)); const A = shot(b), B = without(t, () => shot(b)); let n = 0, sum = 0;
    for (let q = 0; q < A.length; q += 4) { const d = Math.max(Math.abs(A[q] - B[q]), Math.abs(A[q + 1] - B[q + 1]), Math.abs(A[q + 2] - B[q + 2])); if (d > 26) { n++; sum += d; } }
    e().render(); return { area: Math.round(n / (b.k * b.k)), strong: n ? Math.round(sum / n) : 0, at: [Math.round(at.x), at.y], moved };
  }
  /** AS HE PLAYS (--played): the page's picture handed to the bots' harness (realPlay.ts), whose recorded buttons are pressed again, frame by frame; every thing is looked at while it is there, by the game's own
   *  camera: what the stage lays, once it is free, and what a piece makes as it goes (a hall's petals: `petals` with `got`; a fight's own flag: `rest`) */
  async function begin(id, road) {
    const mine = e(), { RealPlay } = await import('/src/game/realPlay.ts'); mine.stop?.(); globalThis.__headlessCtx = mine.ctx;
    const sim = new RealPlay(id, 1), g = sim.e; sim.safe = false; for (const k of Object.getOwnPropertyNames(g)) if (typeof Object.getPrototypeOf(g)[k] === 'function' && !['guide', 'loseLife', 'helpAsk'].includes(k)) delete g[k];
    g.canvas = mine.ctx.canvas; g.ctx = mine.ctx; g.loseLife = () => {}; window.__engine = () => g; g.resizeCanvas(); sim.useRealInput(undefined, true); play = { sim, road, i: 0, set: 0, seen: new Map() }; g.render(); return road.length;
  }
  let play = null;
  const KEYS = ['left', 'right', 'up', 'down', 'jump', 'press', 'punch', 'hold'], padOf = (n) => ({ ...Object.fromEntries(KEYS.filter((_, i) => n & (1 << i)).map((k) => [k, true])), ...(n >> 8 ? { kick: (n >> 8) - 2 } : {}) });
  /** what is there now: { key, what, x, y, take(fn): draws without it } */
  function present() {
    const g = e(), out = [], s = g.currentStage;
    for (const c of g.collectibles) if (!c.collected && !c.held && !(c.hidden && (c.type === 'flower' || c.plain)) && c.type !== 'exit_totem' && !g.w5?.shut?.(c)) out.push({ key: `${c.findId ?? c.type} #${c.id}`, what: c.findId ? 'find' : c.type === 'flower' ? 'petal' : c.type, x: c.x, y: c.y, own: !!c.own, take: (fn) => without({ of: c, from: g.collectibles }, fn) });
    (s.checkpoints ?? []).forEach((c, i) => { if (!c.post && !c.own && !c.reached) out.push({ key: `flag ${i}`, what: 'flag', x: c.x, y: c.y, take: (fn) => without({ of: c, from: s.checkpoints }, fn) }); });
    for (const q of g.pieces) {
      if (Array.isArray(q.petals) && q.petals.some((z) => 'got' in z)) for (const z of q.petals) if (!z.got && z.t > 0.3) { z.__n ??= (play.n = (play.n ?? 0) + 1); out.push({ key: `${q.kind}'s petal ${z.__n}`, what: 'petal', x: z.x, y: z.y, made: true, take: (fn) => { const had = q.petals; q.petals = had.filter((w) => w !== z); try { return fn(); } finally { q.petals = had; } } }); }
      if (q.rest && typeof q.rest.x === 'number' && q.room && !(q.inside >= 0.5)) out.push({ key: `${q.kind}'s flag`, what: 'flag', x: q.rest.x, y: q.room.floor, made: true, take: (fn) => { const had = q.rest; q.rest = undefined; try { return fn(); } finally { q.rest = had; } } });
    }
    return out;
  }
  /** `n` frames on; whatever is whole in the picture and has not been well seen yet is looked at, every sixth frame, six times at the most; what is still hidden, till he has come to it */
  function on(n) {
    const g = e(), p = g.player;
    for (let k = 0; k < n && play.i < play.road.length; k++, play.i++) {
      const [x, y, pad] = play.road[play.i]; if (g.lives < 9) g.lives = 9; p.invincibleTimer = 0; if (p.maxHp) p.hp = p.maxHp; play.sim.frame(padOf(pad)); if (Math.abs(p.x - x) > 4 || Math.abs(p.y - y) > 4) { p.x = x; p.y = y; play.set++; }
      if (play.i % 6) continue;
      const v = g.camera;
      for (const t of present()) {
        const had = play.seen.get(t.key) ?? { key: t.key, what: t.what, own: t.own, made: t.made, looks: 0, area: 0, strong: 0 }; if (had.looks >= (had.area > 300 ? 6 : 80) || had.area > 1500 || t.x < v.x + 30 || t.x > v.x + v.viewportWidth - 30 || t.y < v.y + (t.what === 'flag' ? 110 : 30) || t.y > v.y + v.viewportHeight - 20 || (Math.abs(t.x - p.x) < 50 && Math.abs(t.y - p.y + 40) < 90)) continue;
        const b = boxOf(t), A = shot(b), B = t.take(() => shot(b)), C = shot(b); let m = 0, sum = 0; for (let q = 0; q < A.length; q += 4) { const d = Math.max(Math.abs(A[q] - B[q]), Math.abs(A[q + 1] - B[q + 1]), Math.abs(A[q + 2] - B[q + 2])); if (d > 26 && A[q] === C[q] && A[q + 1] === C[q + 1]) { m++; sum += d; } }
        had.looks++; const area = Math.round(m / (b.k * b.k)); if (area >= had.area) Object.assign(had, { area, strong: m ? Math.round(sum / m) : 0, x: Math.round(t.x), y: Math.round(t.y), at: [Math.round(p.x), Math.round(p.y)], frame: play.i }); play.seen.set(t.key, had);
      }
    }
    return { i: play.i, set: play.set, things: play.i >= play.road.length ? [...play.seen.values()] : null };
  }
  const still = () => e().canvas.toDataURL('image/jpeg', 0.85);
  /** THE PLANTED FAULTS: a piece that paints the whole view after them, as the gray look does and 7-8's tower did ('wall'); a veil over all ('veil') */
  function plant(how) { const g = e(); g.pieces = [...g.pieces, { kind: 'plant', layers: ['world'], step() {}, draw(c, _l, host) { const v = host.view; c.save(); c.globalAlpha = how === 'veil' ? 0.93 : 1; c.fillStyle = '#6a6470'; c.fillRect(v.x - 80, v.y - 80, v.w * 2 + 200, v.h * 2 + 200); c.restore(); } }]; }
  window.__thingsee = { begin, on, list, look, still, plant, gray: () => !!e().currentStage.gray };
})();
