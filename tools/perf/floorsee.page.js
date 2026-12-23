/**
 * The page's half of tools/perf/floorsee.mjs (that file's head says what is judged and why). Runs inside the game's page, against the
 * running engine: window.__floorsee.list() names every top he can stand on, cut into stretches; .look(i) stands him there, frames the
 * camera as play does, draws the frame and reads which drawing each pixel by the top belongs to.
 */
(() => {
  const STRETCH = 240, UP = 64, DOWN = 16; // px of the world: a stretch's length; how far over and under the top is read
  const e = () => window.__engine();
  const P = CanvasRenderingContext2D.prototype;
  const orig = {};
  for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) orig[k] = P[k];
  let rec = null;

  const gone = (p) => p.broken;
  /** can he stand at x on p's top: nothing solid fills the 40 px over it */
  const open = (all, p, x) => !all.some((q) => q !== p && !gone(q) && q.type !== 'fragile' && x >= q.x && x <= q.x + q.width && q.y < p.y - 3 && q.y + q.height > p.y - 40);

  function list() {
    const g = e(), all = g.platforms, out = [];
    const own = new Set([...(g.paintedPlats ?? []), ...(g.drawPlats ?? [])].map((p) => p.id));
    all.forEach((p, i) => {
      const xs = [];
      for (let x = p.x + 4; x <= p.x + p.width - 4; x += 8) xs.push([x, open(all, p, x)]);
      // (runs he can stand on, each cut into stretches)
      let run = [];
      const cut = () => {
        if (run.length * 8 >= 24) {
          const a = run[0] - 4, b = run[run.length - 1] + 4, n = Math.max(1, Math.round((b - a) / STRETCH));
          for (let k = 0; k < n; k++) out.push({ i, id: p.id, x0: a + ((b - a) * k) / n, x1: a + ((b - a) * (k + 1)) / n, y: p.y, px: p.x, w: p.width, h: p.height, type: p.type, style: p.style, art: p.art, tag: p.tag, soft: !!p.soft, listed: own.has(p.id), shut: !!p.broken });
        }
        run = [];
      };
      for (const [x, ok] of xs) if (ok) run.push(x); else cut();
      cut();
    });
    return out;
  }

  /** stand him in the middle of the stretch and frame the view as play does (updateCamera alone: the stage's clock does not move) */
  function frame(s) {
    const g = e(), p = g.player, x = (s.x0 + s.x1) / 2;
    Object.assign(p, { x, y: s.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false });
    g.camera.x = g.camera.targetX = Math.max(0, x - g.camera.viewportWidth * 0.36);
    g.camera.y = s.y - g.camera.viewportHeight * 0.62;
    g.camera.trauma = 0;
    // (nothing kept of the last spot: the landing it was showing stayed in the camera, for only play's own time lets it go, and he was judged at the
    //  picture's edge: 5-2's first 3,400 px in a whole run, and any place looked at alone)
    Object.assign(g, { camLand: null, camLandX: 0, camLandY: 0, camStill: 0, camLandRest: false });
    // (till it has come to rest: 60 steps were too few where it had far to go, and the reading was of a view on its way there)
    for (let k = 0, still = 0; k < 900 && still < 10; k++) {
      const cx = g.camera.x, cy = g.camera.y;
      p.x = x; p.y = s.y; g.updateCamera(1 / 30);
      still = Math.abs(g.camera.x - cx) + Math.abs(g.camera.y - cy) < 0.01 ? still + 1 : 0;
    }
    // (the top must be in the picture: a room's or a lane's own frame may look elsewhere from a spot he is put on by hand)
    const v = g.camera, lo = v.y + UP + 4, hi = v.y + v.viewportHeight - DOWN - 4;
    const moved = s.y < lo || s.y > hi || x < v.x + 20 || x > v.x + v.viewportWidth - 20;
    if (s.y < lo) v.y -= lo - s.y; else if (s.y > hi) v.y += s.y - hi;
    if (x < v.x + 20 || x > v.x + v.viewportWidth - 20) v.x = Math.max(0, x - v.viewportWidth / 2);
    return moved;
  }

  /** the stretch's box on the canvas, device px */
  function boxOf(s) {
    const g = e(), v = g.camera, k = g.canvas.width / v.viewportWidth;
    const x0 = Math.max(0, Math.round((s.x0 - v.x) * k)), x1 = Math.min(g.canvas.width, Math.round((s.x1 - v.x) * k));
    const y0 = Math.max(0, Math.round((s.y - UP - v.y) * k)), y1 = Math.min(g.canvas.height, Math.round((s.y + DOWN - v.y) * k));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, k };
  }
  orig.get = P.getImageData;
  const read = (b) => orig.get.call(e().ctx, b.x, b.y, b.w, b.h).data;

  function site() {
    for (const l of (new Error().stack || '').split('\n').slice(1)) {
      if (!l.includes('/src/')) continue;
      const m = /at (?:new )?(?:Object\.|_?[A-Za-z0-9]+\.)?([\w$<>]+)?.*\/src\/([^?:)]+)/.exec(l);
      if (m) return `${m[2].split('/').pop()} ${m[1] ?? ''}`;
    }
    return '?';
  }

  /** draw a frame, noting for every pixel of `b` the last drawing that laid it down (more than half solid there) */
  function owners(b) {
    const g = e(), n = b.w * b.h, own = new Int16Array(n).fill(-1), ops = [];
    const pad = document.createElement('canvas');
    pad.width = b.w; pad.height = b.h;
    const pc = pad.getContext('2d', { willReadFrequently: true });
    rec = { b, main: g.canvas };
    const wrap = (k) => function (...a) {
      if (!rec || this.canvas !== rec.main) return orig[k].apply(this, a);
      const m = this.getTransform();
      if (k === 'drawImage' || k === 'fillRect') {
        const r = k === 'fillRect' ? a : a.length >= 9 ? a.slice(5, 9) : [a[1], a[2], a[3] ?? a[0].width, a[4] ?? a[0].height];
        const xs = [], ys = [];
        for (const [x, y] of [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]]) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
        if (Math.max(...xs) <= b.x || Math.min(...xs) >= b.x + b.w || Math.max(...ys) <= b.y || Math.min(...ys) >= b.y + b.h) return orig[k].apply(this, a);
        orig[k].apply(this, a);
        if (this.globalCompositeOperation !== 'source-over') return;
        // (soft light laid over a floor is no cover: softStamp.ts)
        const who = site();
        if (who.startsWith('softStamp.ts')) return;
        const now = read(b);
        pc.setTransform(1, 0, 0, 1, 0, 0);
        pc.clearRect(0, 0, b.w, b.h);
        pc.setTransform(m.a, m.b, m.c, m.d, m.e - b.x, m.f - b.y);
        pc.globalAlpha = this.globalAlpha;
        if (k === 'fillRect') pc.fillStyle = this.fillStyle;
        orig[k].apply(pc, a);
        const it = orig.get.call(pc, 0, 0, b.w, b.h).data;
        let hit = 0;
        const id = ops.length;
        for (let q = 0; q < n; q++) {
          const o = q * 4, al = it[o + 3];
          if (al < 140) continue;
          // (laid down there, and not clipped away: the picture now holds its colour, as far as it is solid)
          const off = Math.abs(now[o] - it[o]) + Math.abs(now[o + 1] - it[o + 1]) + Math.abs(now[o + 2] - it[o + 2]);
          if (off > 12 + (255 - al) * 3) continue;
          own[q] = id; hit++;
        }
        if (hit) ops.push(who);
        return;
      }
      const was = read(b);
      const out = orig[k].apply(this, a);
      if (this.globalCompositeOperation !== 'source-over' || this.globalAlpha < 0.55) return out;
      const st = k === 'fill' ? this.fillStyle : this.strokeStyle, ma = typeof st === 'string' ? /rgba\(.*,\s*([\d.]+)\)/.exec(st) : null;
      if ((ma ? Number(ma[1]) : 1) * this.globalAlpha < 0.55) return out;
      const now = read(b);
      let hit = 0;
      const id = ops.length;
      for (let q = 0; q < n; q++) { const o = q * 4; if (was[o] !== now[o] || was[o + 1] !== now[o + 1] || was[o + 2] !== now[o + 2]) { own[q] = id; hit++; } }
      if (hit) ops.push(site());
      return out;
    };
    for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) P[k] = wrap(k);
    try { g.render(); } finally { for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) P[k] = orig[k]; rec = null; }
    return { own, ops };
  }

  /** draw with the drops' mist left out (w5GapMist.ts): what its own calls lay on the picture is skipped, nothing else */
  function clear(draw) {
    const main = e().canvas;
    for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) P[k] = function (...a) { return this.canvas === main && MIST.test(new Error().stack || '') ? undefined : orig[k].apply(this, a); };
    try { return draw(); } finally { for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) P[k] = orig[k]; }
  }
  const MIST = /\/src\/game\/w5GapMist\.ts/;
  /** PLANTED (--plant <x>,<how>): a fault at the stretch x is in, which must be RED: 'wall' a painted wall stands before the floor, 'none' the floor is never
   *  drawn, 'mist' the drop's mist lies over it. Laid into the game's own render, so every picture taken here has it */
  function plant(s, how) {
    const g = e(), was = g.render.bind(g);
    if (how === 'none') {
      g.render = () => without(s, was);
      return;
    }
    const lay = new Function('ctx', 'x', 'y', 'w', 'h', "ctx.fillStyle = 'rgb(74, 50, 60)'; ctx.fillRect(x, y, w, h);" + (how === 'mist' ? '\n//# sourceURL=/src/game/w5GapMist.ts' : ''));
    g.render = () => { was(); const v = g.camera, k = g.canvas.width / v.viewportWidth, c = g.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; lay(c, (s.x0 - 60 - v.x) * k, (s.y - 90 - v.y) * k, (s.x1 - s.x0 + 120) * k, 200 * k); c.restore(); };
  }

  /**
   * The picture with the FLOOR ON THIS LINE gone, not the one block: every solid whose top is at the same height over the stretch (4-9's pillars end level with
   * the ledge they carry: a pillar alone taken away changed nothing, and 17 plain floors were RED), and her ledge on the tower, which is painted from the
   * tower's own data (spire.ts herLedge) and not from the platforms
   */
  function without(s, draw) {
    const g = e(), keep = [g.platforms, g.drawPlats, g.paintedPlats, g.spire], over = (a, b, y) => Math.abs(y - s.y) <= 1 && Math.min(b, s.x1) - Math.max(a, s.x0) > 4;
    const ids = new Set(g.platforms.filter((q) => q.id === s.id || (!gone(q) && over(q.x, q.x + q.width, q.y))).map((q) => q.id)), not = (q) => !ids.has(q.id);
    g.platforms = keep[0].filter(not); g.drawPlats = keep[1].filter(not); g.paintedPlats = keep[2].filter(not);
    const her = g.spire?.herLedge;
    if (her && over(her.x0, her.x1, her.y)) g.spire = { ...g.spire, herLedge: undefined };
    try { return draw(); } finally { [g.platforms, g.drawPlats, g.paintedPlats, g.spire] = keep; }
  }

  const settle = (n) => { for (let k = 0; k < n; k++) e().render(); };

  /**
   * Is the picture he will be judged in all there: the same, to the pixel, as the last time this was asked? The backdrop's pictures of a new place come in
   * and are made ready over many frames. (A guard: no reading was seen to move by it)
   */
  let last = null;
  function steady(s) {
    const g = e(), p = g.player, at = g.gameTime;
    frame(s);
    const y = p.y;
    p.y = s.y - 4000; g.gameTime = 100;
    settle(4);
    const now = orig.get.call(g.ctx, 0, 0, g.canvas.width, g.canvas.height).data, was = last;
    p.y = y; g.gameTime = at; last = now;
    if (!was || was.length !== now.length) return false;
    for (let i = 0; i < now.length; i += 4) if (was[i] !== now[i] || was[i + 1] !== now[i + 1] || was[i + 2] !== now[i + 2]) return false;
    return true;
  }

  /**
   * A floor that is SHUT as the stage starts (a singing leaf, a moon's step, a drawer Dot pulls): where he waits for it, the nearest place he can stand now
   * (up and down counts double), and who of these is open by now. The stage's own clock runs in between (floorsee.mjs), so each opens as it does in play
   */
  /** set down as far back on its own line as 700 px, on the side the stage comes from, to walk there; which way he goes then (0: no room to) */
  function back(s) {
    const g = e(), mid = (s.x0 + s.x1) / 2, on = list().filter((q) => !q.shut && Math.abs(q.y - s.y) <= 1).sort((a, b) => a.x0 - b.x0);
    let a = s.x0, b = s.x1;
    for (let more = true; more; ) { more = false; for (const q of on) if (q.x0 <= b + 2 && q.x1 >= a - 2 && (q.x0 < a || q.x1 > b)) { a = Math.min(a, q.x0); b = Math.max(b, q.x1); more = true; } }
    const from = g.currentStage.exitTotemX >= mid ? Math.max(a + 16, mid - 700) : Math.min(b - 16, mid + 700);
    if (Math.abs(from - mid) < 60) return 0;
    Object.assign(g.player, { x: from, y: s.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, hp: g.player.maxHp });
    return Math.sign(mid - from);
  }

  let drawn = null;
  function blind(on) { const g = e(); if (on) { drawn = g.render; g.render = () => {}; } else g.render = drawn; }
  function wait(s, all, walk = false) {
    // (leaves that sing only once a silk line rings them, w5Pads.ts `ring`: rung here, as his letting go of the line rings them; they open on their own clock)
    const web = e().w5?.web;
    web?.plats.forEach((ps, i) => { if (web.groups[i].ring && !web.st[i].on && ps.some((q) => q.id === s.id)) Object.assign(web.st[i], { on: true, t: 0, left: web.groups[i].ring.rounds ?? 1 }); });
    const g = e(), x = (s.x0 + s.x1) / 2, far = (q) => Math.hypot(Math.max(q.x0 + 12 - x, 0, x - q.x1 + 12), 2 * (q.y - s.y));
    const at = list().filter((q) => !q.shut && !all.some((z) => z.id === q.id)).sort((a, b) => far(a) - far(b))[0];
    if (walk) g.player.hp = g.player.maxHp;
    else if (at) Object.assign(g.player, { x: Math.max(at.x0 + 12, Math.min(at.x1 - 12, x)), y: at.y, vx: 0, vy: 0, facing: x >= g.player.x ? 1 : -1, grounded: true, climbing: false, hanging: false, hp: g.player.maxHp });
    const now = new Map(g.platforms.map((q) => [q.id, q]));
    // (where it stands now: a moon's petal rises to him, a polite chair has hopped on)
    const x1 = (q) => now.get(q.id).x - q.px;
    return all.filter((q) => { const z = now.get(q.id); return z && !gone(z) && Math.abs((q.x0 + q.x1) / 2 + x1(q) - x) < 700 && Math.abs(q.y - s.y) < 500; }).map((q) => ({ ...q, shut: false, was: q.x0, x0: q.x0 + x1(q), x1: q.x1 + x1(q), px: now.get(q.id).x, y: now.get(q.id).y }));
  }

  /** `opened`: it has just opened, and is judged at the stage's own moment, not at the one all the others are */
  function look(s, opened = false) {
    const g = e(), p = g.player, at = g.gameTime, him = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, climbing: p.climbing, hanging: p.hanging };
    const moved = frame(s);
    // (one moment for every reading: what sways and drifts behind a floor goes by the game's clock, and where that stood when a run came here moved a
    //  reading a little from run to run: 5-4, 0.55 or 0.56)
    if (!opened) g.gameTime = 100;
    // (he is lifted out of the picture: his own body is not the floor)
    const y = p.y;
    p.y = s.y - 4000;
    settle(4);
    const b = boxOf(s);
    if (b.w < 8 || b.h < 20) { p.y = y; return { ...s, bad: 'off the picture' }; }
    const { own, ops } = owners(b);
    // column by column: whose is the ground just under the top, and does it begin here
    const row = (wy) => Math.max(0, Math.min(b.h - 1, Math.round((UP + wy) * b.k)));
    let near = 0, loose = 0, cols = 0;
    const under = new Map();
    for (let x = 0; x < b.w; x++) {
      const tally = new Map();
      for (let r = row(4); r <= row(13); r++) { const o = own[r * b.w + x]; tally.set(o, (tally.get(o) ?? 0) + 1); }
      const it = [...tally].sort((q, w) => w[1] - q[1])[0][0];
      cols++;
      let up = 0;
      for (let r = row(4); r >= 0 && own[r * b.w + x] === it; r--) up++;
      const rise = up / b.k; // how far the same drawing goes on up from just under the top
      if (rise < 30) near++; else if (rise < UP - 2) loose++;
      const name = it < 0 ? 'nothing' : ops[it];
      const u = under.get(name) ?? [0, 0];
      u[0]++; if (rise >= 30) u[1]++;
      under.set(name, u);
    }
    const res = { ...s, cam: [Math.round(g.camera.x), Math.round(g.camera.y)], moved, seen: near / cols, loose: loose / cols, under: [...under].sort((q, w) => w[1][0] - q[1][0]).slice(0, 3).map(([k, v]) => `${k} ${Math.round((100 * v[0]) / cols)}%`) };
    if (s.listed && !s.shut) {
      const A = read(b).slice();
      g.render(); // the control: the same frame again
      const A2 = read(b).slice();
      // (the block taken away, World 5 fills the hole it leaves with a drop's dark mist: nothing he ever sees, and as dark as a floor's own lip. 5-2's ladder
      //  floor, 12-22: its edge as it was, the number down from 0.10 to 0.02 because the mist's colour had changed. So where no mist lies on
      //  this floor in play, the two pictures are compared without any)
      const C = clear(() => { settle(5); return read(b).slice(); });
      const [B, D] = without(s, () => { settle(5); return [read(b).slice(), clear(() => { settle(5); return read(b).slice(); })]; });
      settle(5);
      let c = 0;
      for (let x = 0; x < b.w; x++) {
        let hit = 0, tot = 0, bare = true;
        const off = (p, q, o) => Math.abs(p[o] - q[o]) + Math.abs(p[o + 1] - q[o + 1]) + Math.abs(p[o + 2] - q[o + 2]);
        for (let r = row(-4); r <= row(12); r++) { const o = (r * b.w + x) * 4; if (off(A, C, o) > 6 + off(A, A2, o)) bare = false; }
        const [w, n] = bare ? [C, D] : [A, B];
        for (let r = row(-4); r <= row(12); r++) { const o = (r * b.w + x) * 4, d = off(w, n, o); tot++; if (d > 36 && d > 2 * off(A, A2, o)) hit++; }
        if (hit >= 0.35 * tot) c++;
      }
      res.with = c / cols;
    }
    p.y = y; g.gameTime = at;
    // (one judged on his way walks on from where he was)
    if (opened) Object.assign(p, him);
    return res;
  }
  window.__floorsee = { list, plant, blind, back, steady, wait, look, frame, still(s) { const p = e().player; frame(s); settle(5); const u = e().canvas.toDataURL('image/jpeg', 0.85); void p; return { u, b: boxOf(s), W: e().canvas.width, H: e().canvas.height }; } };
})();
