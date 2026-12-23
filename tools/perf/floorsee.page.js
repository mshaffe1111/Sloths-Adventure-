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
  // (HE is not the floor: not drawn while `hidden`, and left standing where he stands. Lifted out of the picture instead, as he was till 12-23, the drop's mist
  //  lay by where he had gone, and hid a painted meadow that he sees in play: 5-5's baskets)
  let hidden = false, unpainted = null; // (`unpainted`: --plant none, the painter whose strokes are left out)
  for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) {
    const real = P[k];
    P[k] = orig[k] = function (...a) { if (unpainted?.test(new Error().stack || '')) return undefined; return hidden && this.canvas === e().canvas && /\/src\/game\/heroSprite\.ts/.test(new Error().stack || '') ? undefined : real.apply(this, a); };
  }
  let rec = null;

  const gone = (p) => p.broken;
  /** can he stand at x on p's top: nothing solid fills the 40 px over it */
  const open = (all, p, x) => !all.some((q) => q !== p && !gone(q) && q.type !== 'fragile' && x >= q.x && x <= q.x + q.width && q.y < p.y - 3 && q.y + q.height > p.y - 40);

  /** no floor he has to find with his eyes (World 6, 12-23): `deep` the bottom of a water he swims in, over his head or not to be stood in at all; `trunk` the end of
   *  a claw's trunk, up out of the picture. Said and counted, not judged */
  const DEEP = 60;
  function notAsked(p) {
    if (p.art === 'claw' && p.y < 0) return 'trunk';
    const x = p.x + p.width / 2;
    return (e().openW?.rows ?? []).some((w) => p.x + p.width > w.x0 && p.x < w.x1 && x > w.x0 && x < w.x1 && p.y > w.y + DEEP) ? 'deep' : undefined;
  }
  /** its picture is not its block's own but a piece's, and stays when the block is taken away (plankPiece.ts, a water's sand): asked whose drawing begins there */
  const byPiece = (p) => !!(p.planks || p.hung === 'board' || p.bed);

  /** THE STONES THAT CLIMB WITH HIM (climbStones.ts, 7-2): a stone is judged at every place it comes out at, not only where it starts */
  const climb = () => e().pieces?.find((q) => q.kind === 'climbStones');
  const putStone = ([k, i, j]) => { const c = climb(), r = c.runs[k][i]; Object.assign(r, { phase: 'rest', t: 0, at: j, to: j, trod: false, on: false }); c.place(k, i); };

  function list() {
    const g = e(), all = g.platforms, out = [], C = climb(), stones = new Set((C?.rows ?? []).flatMap((c) => c.ids));
    if (C && !C.plats.length) C.find({ platforms: all });
    const own = new Set([...(g.paintedPlats ?? []), ...(g.drawPlats ?? [])].map((p) => p.id));
    for (const [k, c] of (C?.rows ?? []).entries()) c.stones.forEach((s, i) => s.places.forEach((q, j) => { const p = all.find((z) => z.id === c.ids[i]); out.push({ i: all.indexOf(p), id: p.id, x0: q.x - p.width / 2, x1: q.x + p.width / 2, y: q.y, px: q.x - p.width / 2, w: p.width, h: p.height, type: p.type, art: `stone ${j}`, soft: false, listed: false, shut: false, turns: false, stone: [k, i, j] }); }));
    all.forEach((p, i) => {
      if (stones.has(p.id)) return;
      const xs = [];
      for (let x = p.x + 4; x <= p.x + p.width - 4; x += 8) xs.push([x, open(all, p, x)]);
      // (runs he can stand on, each cut into stretches)
      let run = [];
      const cut = () => {
        if (run.length * 8 >= 24) {
          const a = run[0] - 4, b = run[run.length - 1] + 4, n = Math.max(1, Math.round((b - a) / STRETCH));
          for (let k = 0; k < n; k++) out.push({ i, id: p.id, x0: a + ((b - a) * k) / n, x1: a + ((b - a) * (k + 1)) / n, y: p.y, px: p.x, w: p.width, h: p.height, type: p.type, style: p.style, art: p.art, tag: p.tag, soft: !!p.soft, listed: own.has(p.id) && !byPiece(p), shut: !!p.broken, turns: !!(p.rises || p.moonflower), no: notAsked(p) });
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
    hidden = false;
    if (s.stone) putStone(s.stone);
    Object.assign(p, { x, y: s.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, isVineSwinging: false });
    g.nearSwingVine = null;
    // (and what he stands on: the view opens to the landing across from THAT floor)
    g.standingOnId = (s.id !== undefined && g.platforms.find((q) => q.id === s.id && !gone(q)) || g.platforms.find((q) => !gone(q) && Math.abs(q.y - s.y) < 4 && x >= q.x - 14 && x <= q.x + q.width + 14))?.id ?? -1;
    g.camera.x = g.camera.targetX = Math.max(0, x - g.camera.viewportWidth * 0.36);
    g.camera.y = s.y - g.camera.viewportHeight * 0.62;
    g.camera.trauma = 0;
    // (World 5's light goes by his place, and only as he walks: set down here, the place's own light, not the one he was set down out of)
    if (g.w5) g.w5.lightSt = null;
    // (nothing kept of the last spot: the landing it was showing stayed in the camera, for only play's own time lets it go, and he was judged at the
    //  picture's edge: 5-2's first 3,400 px in a whole run, and any place looked at alone)
    Object.assign(g, { camLand: null, camLandX: 0, camLandY: 0, camStill: 0, camLandRest: false, camFocus: null, camFrame: null });
    // (till it has come to rest: 60 steps were too few where it had far to go, and the reading was of a view on its way there; and at rest for two seconds and a half: upright the
    //  view opens to the landing across only when he has stood a moment)
    for (let k = 0, still = 0; k < 1200 && still < 75; k++) {
      const cx = g.camera.x, cy = g.camera.y;
      p.x = x; p.y = s.y;
      // (what the view is asked to hold is asked anew every step of play, engine.ts update, and that does not run here: what the level's first card asked for
      //  held all the way, and 5-4 upright was read from a view half as near as play's, 12-23. So: asked as play asks where he stands. A piece's own frame is not)
      g.camFrame = g.w5?.web?.frame(p) ?? null;
      if (g.camLandRest && g.camLand && !g.camFrame?.foot && g.viewCssH > g.viewCssW) {
        const r = window.__restFrame(x, s.y, p.facing, g.camLand), c = g.camFrame;
        g.camFrame = c ? { ...c, x0: Math.min(c.x0, r.x0), x1: Math.max(c.x1, r.x1), y0: Math.min(c.y0, r.y0), y1: Math.max(c.y1, r.y1) } : r;
      }
      g.updateCamera(1 / 30);
      still = Math.abs(g.camera.x - cx) + Math.abs(g.camera.y - cy) < 0.01 ? still + 1 : 0;
    }
    // (the top must be in the picture: a room's or a lane's own frame may look elsewhere from a spot he is put on by hand)
    const v = g.camera, lo = v.y + UP + 4, hi = v.y + v.viewportHeight - DOWN - 4;
    const moved = s.y < lo || s.y > hi || x < v.x + 20 || x > v.x + v.viewportWidth - 20;
    if (s.y < lo) v.y -= lo - s.y; else if (s.y > hi) v.y += s.y - hi;
    if (x < v.x + 20 || x > v.x + v.viewportWidth - 20) v.x = Math.max(0, x - v.viewportWidth / 2);
    lies();
    return moved;
  }
  /** what eases by the game's clock where he stands (the mist over a drop, to its level) has come to it: seen once a long while ago */
  function lies() { const g = e(), t = g.gameTime; g.gameTime = -50; g.render(); g.gameTime = t; }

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
        // (smoothed as it was: far out, at 0.55, a raft's own copy came out otherwise and was not known again, 6-5, 12-23)
        pc.imageSmoothingEnabled = this.imageSmoothingEnabled; pc.imageSmoothingQuality = this.imageSmoothingQuality; pc.filter = this.filter;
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
    // (a great tree and its limbs come as squares of one picture, stillTiles.ts, REL-51: whose is what is asked of the very drawing the squares are made by, or a
    //  limb before its trunk is one drawing with it, and 5-7's plain floors were RED, 12-23)
    const T = window.__StillTiles?.prototype, stamp = T?.draw;
    if (T) T.draw = function (c, v) { this.src.paint(c, v); };
    try { g.render(); } finally { if (T) T.draw = stamp; for (const k of ['drawImage', 'fill', 'stroke', 'fillRect']) P[k] = orig[k]; rec = null; }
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
    if (how === 'none' && !s.listed) { unpainted = /\/src\/game\/(pieces\/plankPiece|limbArt|openWaterArt)\.ts/; return; }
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
  // (but for a shade nobody sees, of 765: the view comes to rest a hair apart from one look to the next, and 5-8's last sky went to and fro by 6)
  const SHADE = 8;
  function steady(s) {
    const g = e(), p = g.player, at = g.gameTime;
    frame(s);
    const y = p.y;
    hidden = true; g.gameTime = 100;
    settle(4);
    const now = orig.get.call(g.ctx, 0, 0, g.canvas.width, g.canvas.height).data, was = last;
    p.y = y; g.gameTime = at; last = now;
    if (!was || was.length !== now.length) return false;
    for (let i = 0; i < now.length; i += 4) if (Math.abs(was[i] - now[i]) + Math.abs(was[i + 1] - now[i + 1]) + Math.abs(was[i + 2] - now[i + 2]) > SHADE) return false;
    return true;
  }

  /**
   * A floor that is SHUT as the stage starts (a singing leaf, a moon's step, a drawer Dot pulls): where he waits for it, the nearest place he can stand now
   * (up and down counts double), and who of these is open by now. The stage's own clock runs in between (floorsee.mjs), so each opens as it does in play
   */
  /** set down as far back on its own line as 700 px, on the side the stage comes from, to walk there; which way he goes then (0: no room to) */
  function back(s) {
    const g = e(), mid = (s.x0 + s.x1) / 2, on = list().filter((q) => !q.shut && !q.no && Math.abs(q.y - s.y) <= 1).sort((a, b) => a.x0 - b.x0);
    let a = s.x0, b = s.x1;
    for (let more = true; more; ) { more = false; for (const q of on) if (q.x0 <= b + 2 && q.x1 >= a - 2 && (q.x0 < a || q.x1 > b)) { a = Math.min(a, q.x0); b = Math.max(b, q.x1); more = true; } }
    const from = g.currentStage.exitTotemX >= mid ? Math.max(a + 16, mid - 700) : Math.min(b - 16, mid + 700);
    if (Math.abs(from - mid) < 60) return 0;
    Object.assign(g.player, { x: from, y: s.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, hp: g.player.maxHp });
    return Math.sign(mid - from);
  }

  /** the stage held still while the clock runs (its pictures may fade in) */
  let steps = null;
  function held(on) { const g = e(); if (on) { steps = g.update; g.update = () => {}; } else g.update = steps; }

  let drawn = null;
  function blind(on) { const g = e(); if (on) { drawn = g.render; g.render = () => {}; } else g.render = drawn; }
  function wait(s, all, walk = false) {
    // (leaves that sing only once a silk line rings them, w5Pads.ts `ring`: rung here, as his letting go of the line rings them; they open on their own clock)
    const web = e().w5?.web;
    web?.plats.forEach((ps, i) => { if (web.groups[i].ring && !web.st[i].on && ps.some((q) => q.id === s.id)) Object.assign(web.st[i], { on: true, t: 0, left: web.groups[i].ring.rounds ?? 1 }); });
    // (a page he finds on his walk, or Normal's offer of help, stops the stage until it is put away: put away here, as a child does, or he waits for ever)
    if (e().helpAsking) e().answerHelp(false);
    if (e().isPaused) e().resume();
    const g = e(), x = (s.x0 + s.x1) / 2, far = (q) => Math.hypot(Math.max(q.x0 + 12 - x, 0, x - q.x1 + 12), 2 * (q.y - s.y));
    const at = list().filter((q) => !q.shut && !q.no && !all.some((z) => z.id === q.id)).sort((a, b) => far(a) - far(b))[0];
    if (walk) g.player.hp = g.player.maxHp;
    else if (at) Object.assign(g.player, { x: Math.max(at.x0 + 12, Math.min(at.x1 - 12, x)), y: at.y, vx: 0, vy: 0, facing: x >= g.player.x ? 1 : -1, grounded: true, climbing: false, hanging: false, hp: g.player.maxHp });
    const now = new Map(g.platforms.map((q) => [q.id, q]));
    // (where it stands now: a moon's petal rises to him, a polite chair has hopped on)
    const x1 = (q) => now.get(q.id).x - q.px;
    return all.filter((q) => { const z = now.get(q.id); return z && !gone(z) && Math.abs((q.x0 + q.x1) / 2 + x1(q) - x) < 700 && Math.abs(q.y - s.y) < 500; }).map((q) => ({ ...q, shut: false, was: q.x0, x0: q.x0 + x1(q), x1: q.x1 + x1(q), px: now.get(q.id).x, y: now.get(q.id).y }));
  }

  /** who paints what lies BEHIND: the far pictures, the haze and the mist, the great tree */
  const FAR_ART = /^(scenery|highBackdrop|greatTreeArt|w5GapMist)\.ts/;
  /** `opened`: it has just opened, and is judged at the stage's own moment, not at the one all the others are */
  function look(s, opened = false) {
    const g = e(), p = g.player, at = g.gameTime, him = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, climbing: p.climbing, hanging: p.hanging };
    const moved = frame(s);
    // (one moment for every reading: what sways and drifts behind a floor goes by the game's clock, and where that stood when a run came here moved a
    //  reading a little from run to run: 5-4, 0.55 or 0.56)
    if (!opened) g.gameTime = 100;
    // (he is lifted out of the picture: his own body is not the floor)
    const y = p.y;
    hidden = true;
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
      const name = it < 0 ? 'nothing' : ops[it];
      // (a far painting whose own edge lies just over his feet is no floor: 6-1's bridge taken out of the picture read `ok` by the shore behind it, 12-23)
      if (it < 0 || FAR_ART.test(name)) { /* nothing of a floor's here */ } else if (rise < 30) near++; else if (rise < UP - 2) loose++;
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
  // ───────────── the other question: does something that is NO foothold look like one? (--false; the lead, 12-23: 5-5's crux) ─────────────

  /** every gap between two footholds that kills: nothing to land on under it, from the end of one to the start of the next along */
  function gaps() {
    const all = e().platforms.filter((p) => !gone(p) && p.width >= 24), out = [], seen = new Set();
    for (const a of all) {
      const xr = a.x + a.width;
      if (!open(all, a, xr - 6)) continue;
      const b = all.filter((q) => q !== a && q.x - xr >= 12 && q.x - xr <= 720 && q.y - a.y >= -180 && q.y - a.y <= 260 && open(all, q, q.x + 6)).sort((p, q) => p.x - q.x)[0];
      if (!b) continue;
      let kills = true;
      for (let x = xr + 20; x < b.x - 10 && kills; x += 20) if (all.some((q) => x >= q.x && x <= q.x + q.width && (q.y > Math.min(a.y, b.y) - 60 || q.y + q.height > Math.max(a.y, b.y) + 40) && q.y < Math.max(a.y, b.y) + 700)) kills = false;
      const key = `${Math.round(xr / 10)} ${Math.round(b.x / 10)}`;
      if (!kills || seen.has(key)) continue;
      seen.add(key);
      out.push({ a: a.id, b: b.id, x0: xr, x1: b.x, ya: a.y, yb: b.y, aw: a.width, bw: b.width });
    }
    // the whole CROSSING a hop is in: over the same pit from bank to bank, by however many narrow things he goes (NARROW px and under); what he sees is one bank
    // running behind them all (5-6's planks, 12-23: no hop of 100 px says so by itself, and a stranger fell for it twice)
    const NARROW = 300, FAR = 420, on = all.map((p) => ({ x0: p.x - 6, x1: p.x + p.width + 6, y0: p.y - 14, y1: p.y + p.height + 20 }));
    for (const q of out) {
      q.X0 = q.x0; q.X1 = q.x1;
      for (let z = q; z && z.aw <= NARROW && q.x0 - q.X0 < FAR;) { z = out.find((w) => w.b === z.a); if (z) q.X0 = z.x0; }
      for (let z = q; z && z.bw <= NARROW && q.X1 - q.x1 < FAR;) { z = out.find((w) => w.a === z.b); if (z) q.X1 = z.x1; }
      const was = q.aw <= NARROW && out.find((w) => w.b === q.a);
      if (was) q.from = { x: was.x0, y: was.ya };
      q.X0 = Math.max(q.X0, q.x0 - FAR); q.X1 = Math.min(q.X1, q.x1 + FAR);
      q.on = on.filter((p) => p.x1 > q.X0 && p.x0 < q.X1 && p.y1 > Math.min(q.ya, q.yb) - 170 && p.y0 < Math.max(q.ya, q.yb) + 90);
    }
    return out.filter((q) => q.x1 - q.x0 >= 60).sort((p, q) => p.x0 - q.x0);
  }

  /**
   * The strongest GROUND-LIKE edge that runs on from x0 to x1, its height between y0 and y1 (world px): a line, bending no more than one in four, with ONE material
   * under it all the way (moss, earth, bark: UNDER px of it, its colour within SAME of the line's own) and something else over it. Leaves and flowers have edges
   * everywhere, and never the same thing under them; mist has the same thing under it, and no edge. `part`: how much of the way it is there; `force`: how much
   * changes across it (0..765, the middle of where it is there). `like`: only what is near one of these colours counts (what he stands on there). null where too little is in the picture
   */
  function edge(x0, x1, y0, y1, misted = false, like = null, on = []) {
    const OVER = 7, UNDER = 16, SAME = 60, LEAST = 45, STEP = 4, MISTED = 36, BLUER = 12, BREAK = 40;
    const g = e(), v = g.camera, k = g.canvas.width / v.viewportWidth, n = Math.round(OVER * k), m = Math.round(UNDER * k);
    const cx0 = Math.max(0, Math.round((x0 - v.x) * k)), cx1 = Math.min(g.canvas.width, Math.round((x1 - v.x) * k));
    const cy0 = Math.max(0, Math.round((y0 - v.y) * k) - n), cy1 = Math.min(g.canvas.height, Math.round((y1 - v.y) * k) + m), w = cx1 - cx0, h = cy1 - cy0;
    if (w < 90 * k || h < 2 * (n + m)) return null;
    const d = orig.get.call(g.ctx, cx0, cy0, w, h).data;
    // (where a drop's mist lies, what is behind it is veiled already, and the mist's own edge is no ground)
    const f = misted ? clear(() => { settle(3); return orig.get.call(g.ctx, cx0, cy0, w, h).data; }) : null;
    if (f) settle(3);
    const cols = Math.floor(w / STEP), rows = h - n - m, held = Array.from({ length: cols }, (_, c) => { const x = (cx0 + (c + 0.5) * STEP) / k + v.x; return on.some((p) => x >= p.x0 && x <= p.x1); }), free = held.filter((q) => !q).length;
    if (free * STEP < 60 * k) return null;
    const D = new Float32Array(cols * rows), U = new Float32Array(cols * rows * 3), bins = new Map();
    for (let c = 0; c < cols; c++) {
      // (each column's own sums down the picture, over STEP px of width)
      if (held[c]) continue;
      const sums = (px) => { const S = [new Float64Array(h + 1), new Float64Array(h + 1), new Float64Array(h + 1)]; for (let r = 0; r < h; r++) for (let q = 0; q < 3; q++) { let s = 0; for (let i = 0; i < STEP; i++) s += px[((r * w) + c * STEP + i) * 4 + q]; S[q][r + 1] = S[q][r] + s / STEP; } return S; };
      const change = (S, r) => { let t = 0; for (let q = 0; q < 3; q++) t += Math.abs((S[q][r + n] - S[q][r]) / n - (S[q][r + 2 * n] - S[q][r + n]) / n); return t; };
      const S = sums(d), F = f ? sums(f) : null;
      for (let r = 0; r < rows; r++) {
        const o = c * rows + r;
        // (an edge that is not there once the mist is lifted is the mist's own)
        let t = F ? Math.min(change(S, r), change(F, r)) : change(S, r);
        for (let q = 0; q < 3; q++) U[o * 3 + q] = (S[q][r + n + m] - S[q][r + n]) / m;
        if (F) { let v = 0; for (let q = 0; q < 3; q++) v += Math.abs(U[o * 3 + q] - (F[q][r + n + m] - F[q][r + n]) / m); if (v > MISTED) t = 0; }
        // (moss, earth and wood are never bluer than they are green, in any light a level has; what is far off is, and so is mist: 5-5's hills upright, 5-8's night)
        if (like && U[o * 3 + 2] - U[o * 3 + 1] > BLUER) t = 0;
        D[o] = t;
        if (t >= LEAST) { const b = `${Math.round(U[o * 3] / 40)} ${Math.round(U[o * 3 + 1] / 40)} ${Math.round(U[o * 3 + 2] / 40)}`; bins.set(b, (bins.get(b) ?? 0) + 1); }
      }
    }
    let top = null;
    for (const [b] of [...bins].filter(([b]) => !like?.length || like.some((l) => b.split(' ').reduce((t, q, i) => t + Math.abs(Number(q) * 40 - l[i]), 0) < 130)).sort((p, q) => q[1] - p[1]).slice(0, 14)) {
      const M = b.split(' ').map((q) => Number(q) * 40), worth = (o) => (D[o] >= LEAST && Math.abs(U[o * 3] - M[0]) + Math.abs(U[o * 3 + 1] - M[1]) + Math.abs(U[o * 3 + 2] - M[2]) < SAME ? 60 + Math.min(D[o], 200) * 0.4 : 0);
      // (the best line from side to side: a px up or down for each column of four)
      const best = new Float32Array(cols * rows), from = new Int8Array(cols * rows);
      for (let r = 0; r < rows; r++) best[r] = worth(r);
      for (let c = 1; c < cols; c++) for (let r = 0; r < rows; r++) {
        let a = -1, o = 0;
        for (const z of [0, -1, 1]) if (r + z >= 0 && r + z < rows && best[(c - 1) * rows + r + z] - (z ? 6 : 0) > a) { a = best[(c - 1) * rows + r + z] - (z ? 6 : 0); o = z; }
        best[c * rows + r] = a + worth(c * rows + r); from[c * rows + r] = o;
      }
      let r = 0;
      for (let q = 1; q < rows; q++) if (best[(cols - 1) * rows + q] > best[(cols - 1) * rows + r]) r = q;
      const total = best[(cols - 1) * rows + r];
      if (top && total <= top.total) continue;
      // (`run`: how much of it there is in the longest stretch with no break over BREAK px: a bank runs on, a row of flowers does not)
      const there = [], ys = [], mean = [0, 0, 0];
      let run = 0, a = 0, off = 0;
      for (let c = cols - 1; c >= 0; c--) { const o = c * rows + r; if (held[c]); else if (worth(o)) { there.push(D[o]); ys.push((r + n + cy0) / k + v.y); for (let q = 0; q < 3; q++) mean[q] += U[o * 3 + q]; a++; off = 0; run = Math.max(run, a); } else if (++off * STEP > BREAK * k) { a = 0; off = 0; } else if (!a) off = 0; r += from[o]; }
      there.sort((p, q) => p - q);
      top = { total, part: there.length / free, force: there.length ? there[there.length >> 1] : 0, y: ys.length ? Math.round(ys.reduce((p, q) => p + q, 0) / ys.length) : 0, run: Math.round((run * STEP) / k), under: M, mean: mean.map((q) => Math.round(q / Math.max(1, there.length))) };
    }
    return top ?? { part: 0, force: 0, y: 0, run: 0, under: null };
  }

  /** the EVENEST patch in the part x0..x1, y0..y1 of the view, WIDE by DEEP px with no foothold (`on`) in it: how much its colour moves over it (`even`, 0..: the spread of
   *  its CELL px squares), and how light it is. A sheet with nothing in it reads as a floor or as water, with no edge to find */
  function evenest(X0, X1, Y0, Y1, on, earth = []) {
    const WIDE = 260, DEEP = 90, CELL = 10, g = e(), v = g.camera, k = g.canvas.width / v.viewportWidth, c = CELL * k;
    const x0 = Math.max(X0, v.x), x1 = Math.min(X1, v.x + v.viewportWidth), y0 = Math.max(v.y, Y0), y1 = Math.min(v.y + v.viewportHeight, Y1);
    const n = Math.floor((x1 - x0) / CELL), m = Math.floor((y1 - y0) / CELL), W = WIDE / CELL, H = DEEP / CELL;
    if (n < W || m < H) return null;
    const w = Math.ceil(n * c), h = Math.ceil(m * c), d = orig.get.call(g.ctx, Math.round((x0 - v.x) * k), Math.round((y0 - v.y) * k), w, h).data, M = new Float32Array(n * m * 3), held = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const X = x0 + (i + 0.5) * CELL, Y = y0 + (j + 0.5) * CELL;
      held[j * n + i] = on.some((p) => X >= p.x0 && X <= p.x1 && Y >= p.y0 - 30 && Y <= p.y1) ? 1 : 0;
      let t = 0;
      for (let b = Math.floor(j * c); b < Math.min(h, (j + 1) * c); b += 2) for (let a = Math.floor(i * c); a < Math.min(w, (i + 1) * c); a += 2) { const z = (b * w + a) * 4; M[(j * n + i) * 3] += d[z]; M[(j * n + i) * 3 + 1] += d[z + 1]; M[(j * n + i) * 3 + 2] += d[z + 2]; t++; }
      for (let z = 0; z < 3; z++) M[(j * n + i) * 3 + z] /= t || 1;
    }
    const safe = Array.from({ length: n }, (_, i) => (earth.some((p) => x0 + (i + 0.5) * CELL >= p.x && x0 + (i + 0.5) * CELL <= p.x + p.width) ? 1 : 0));
    let top = null;
    for (let j = 0; j + H <= m; j++) for (let i = 0; i + W <= n; i++) {
      if (safe.slice(i, i + W).reduce((a, b) => a + b, 0) > W / 2) continue;
      const A = [0, 0, 0], B = [0, 0, 0];
      let bad = 0;
      for (let b = j; b < j + H; b++) for (let a = i; a < i + W; a++) { const o = b * n + a; bad += held[o]; for (let z = 0; z < 3; z++) { const u = M[o * 3 + z]; A[z] += u; B[z] += u * u; } }
      if (bad > W * H * 0.04) continue;
      const N = W * H, even = Math.sqrt(A.reduce((s, u, z) => s + Math.max(0, B[z] / N - (u / N) ** 2), 0));
      if (!top || even < top.even) top = { even, light: (A[0] + A[1] + A[2]) / N / 3, x: Math.round(x0 + i * CELL), y: Math.round(y0 + j * CELL) };
    }
    return top;
  }

  const sheet = (q) => evenest(q.X0, q.X1, Math.min(q.ya, q.yb) - 30, Math.max(q.ya, q.yb) + 150, q.on);
  /** ...and from every floor he stands on, anywhere under his feet in the picture (5-6's stair, x 9,133: the field lies over a bridged drop, 200 px below him) */
  function lookDown(s) {
    const g = e(), v = g.camera, on = g.platforms.filter((p) => !gone(p)).map((p) => ({ x0: p.x - 6, x1: p.x + p.width + 6, y0: p.y - 14, y1: p.y + p.height + 20 }));
    // (over real earth, down to the bed, a haze costs him nothing: 5-7's far forest under the great tree, 5-5 x 3,430. A bridge or a bough is no earth)
    const foot = g.currentStage.config.levelHeight - 2, earth = g.platforms.filter((p) => !gone(p) && p.type === 'solid' && p.y + p.height >= foot);
    // (both ways he may face: the view leads the way he looks, and one way showed a field the other did not)
    return [1, -1].map((facing) => { downAs(s, facing); const w = bare(() => evenest(v.x, v.x + v.viewportWidth, s.y - 10, v.y + v.viewportHeight, on, earth)); return w && { ...w, facing }; }).filter(Boolean).sort((a, b) => a.even - b.even)[0] ?? null;
  }
  function downAs(s, facing) { const g = e(); g.player.facing = facing; frame(s); hidden = true; g.gameTime = 100; }
  function stillDown(s, facing) { downAs(s, facing); hidden = false; settle(5); return e().canvas.toDataURL('image/jpeg', 0.88); }

  /** the pickups and the words laid by: nothing in the gap but what is painted there */
  function bare(draw) { const g = e(), keep = [g.collectibles, g.floatingTexts]; g.collectibles = []; g.floatingTexts = []; try { settle(4); return draw(); } finally { [g.collectibles, g.floatingTexts] = keep; } }
  /** the view he crosses gap `q` by: standing at its near end (0), at its far end, turned back (1), and between them on his way through the air, so far over; or
   *  (PAST) in the air still, past the narrow foothold it begins at, from the one before */
  const PAST = 2;
  function over(q, at) {
    const g = e(), p = g.player;
    p.facing = at === 1 ? -1 : 1;
    if (at === PAST) { frame({ x0: q.from.x - 20, x1: q.from.x - 8, y: q.from.y }); g.gameTime = 100; fly({ ...q, x0: q.from.x, ya: q.from.y }, 0.8); hidden = true; return; }
    if (at === 1) frame({ x0: q.x1 + 8, x1: q.x1 + 20, y: q.yb });
    else frame({ x0: q.x0 - 20, x1: q.x0 - 8, y: q.ya });
    g.gameTime = 100;
    if (at > 0 && at < 1) fly(q, at);
    hidden = true;
  }
  /** off the near end and through the air, `at` of the way, and a moment there, as on a vine or a leaf: the view rises with him and what lies low under a standing hero is
   *  open to him now (5-5's meadow under the baskets and the vines, the lead's play, 12-23: nothing seen from either end showed it) */
  function fly(q, at) {
    const RUN = 285, UP = 150, HOLD = 45, GRIP = 150, g = e(), p = g.player, wide = q.x1 - q.x0 + 28, n = Math.max(6, Math.round((wide * at) / RUN * 30));
    Object.assign(g, { camLand: null, camLandRest: false, camStill: 0 });
    p.grounded = false;
    // (on a vine that hangs there he holds on, and the view goes up to his hands, GRIP px over its end)
    const vine = at < 0.5 ? g.vines.find((z) => z.x > q.x0 && z.x < q.x1 && z.bottomY > Math.min(q.ya, q.yb) - 260 && z.bottomY < Math.max(q.ya, q.yb) + 200) : null;
    for (let k = 1; k <= n + HOLD; k++) {
      const u = at * Math.min(1, k / n);
      Object.assign(p, { x: q.x0 - 14 + wide * u, y: q.ya + (q.yb - q.ya) * u - UP * Math.sin(Math.PI * u), vx: k <= n ? RUN : 0, vy: 0, grounded: false });
      if (vine && k > n) { Object.assign(p, { x: vine.x, y: vine.bottomY - GRIP, isVineSwinging: true, swingAngle: 0, swingAngularVelocity: 0, swingLength: vine.bottomY - GRIP - vine.topY }); g.nearSwingVine = vine; }
      g.camFrame = g.w5?.web?.frame(p) ?? null;
      g.updateCamera(1 / 30);
      g.gameTime += 1 / 30;
      if (k % 4 === 0) g.render();
    }
  }
  function lookFalse(q) {
    const g = e(), out = [];
    for (const at of [0, 0.3, 0.65, 1, ...(q.from ? [PAST] : [])]) {
      over(q, at);
      out.push(bare(() => {
        // (what a real floor's top is here, and what is under it: the two he goes between)
        const A = edge(q.x0 - Math.min(q.aw, 260) + 8, q.x0 - 8, q.ya - 12, q.ya + 12), B = edge(q.x1 + 8, q.x1 + Math.min(q.bw, 260) - 8, q.yb - 12, q.yb + 12);
        const f = edge(q.X0 + 16, q.X1 - 16, Math.min(q.ya, q.yb) - 75, Math.max(q.ya, q.yb) + 90, true, [A?.under, B?.under].filter(Boolean), q.on);
        // (and higher, as far as he leaps: a ledge he might try for, 5-6 upright, or only a far tree's flat crown, 5-1: a person's eye says which)
        const hi = edge(q.X0 + 16, q.X1 - 16, Math.min(q.ya, q.yb) - 170, Math.min(q.ya, q.yb) - 75, true, [A?.under, B?.under].filter(Boolean), q.on);
        return { at, sheet: sheet(q), false: f, high: hi, a: A?.under, b: B?.under, real: Math.max(A?.force ?? 0, B?.force ?? 0) };
      }));
    }
    g.gameTime = 100;
    return { ...q, looks: out };
  }
  function stillFalse(q, at) { over(q, at); settle(5); const g = e(); return { u: g.canvas.toDataURL('image/jpeg', 0.88), b: boxOf({ x0: q.x0, x1: q.x1, y: Math.min(q.ya, q.yb) }) }; }

  /**
   * --ledges: where he CLIMBS (7-2, the lead, 12-23): from this floor, a painted line within his leap (to LEAP px at his side, to HIGH over his feet) that looks like something to
   * land on and is nothing: RUN px of it unbroken, the like of a real floor under it. `real`: how strongly the floor he stands on shows its own top
   */
  function ledges(s) {
    const LEAP = 300, HIGH = 200, WIDE = 200, g = e(), x = (s.x0 + s.x1) / 2, on = g.platforms.filter((p) => !gone(p)).map((p) => ({ x0: p.x - 6, x1: p.x + p.width + 6, y0: p.y - 14, y1: p.y + Math.max(p.height + 20, 75) })); // (a floor 20 deep is painted 55 deep, its underside a line of its own)
    frame(s); hidden = true; g.gameTime = 100;
    return bare(() => {
      const A = edge(Math.max(s.px, x - 100), Math.min(s.px + s.w, x + 100), s.y - 12, s.y + 12), out = [];
      for (let x0 = x - LEAP; x0 < x + LEAP; x0 += WIDE / 2) for (let y = s.y - HIGH; y < s.y - 20; y += 45) {
        const near = on.filter((p) => p.x1 > x0 && p.x0 < x0 + WIDE && p.y1 > y - 8 && p.y0 < y + 61), l = edge(x0, x0 + WIDE, y, y + 45, false, A?.under ? [A.under] : null, near);
        if (l && l.run >= 90 && l.part >= 0.45) out.push({ x: Math.round(x0 + WIDE / 2), y: l.y, run: l.run, force: Math.round(l.force) });
      }
      return { real: Math.round(A?.force ?? 0), out: out.sort((p, q) => q.force - p.force) };
    });
  }
  function stillHere(s) { frame(s); settle(5); return e().canvas.toDataURL('image/jpeg', 0.88); }

  window.__floorsee = { ledges, stillHere, lookDown, stillDown, held, gaps, lookFalse, stillFalse, list, plant, blind, back, steady, wait, look, frame, still(s) { const p = e().player; frame(s); settle(5); const u = e().canvas.toDataURL('image/jpeg', 0.85); void p; return { u, b: boxOf(s), W: e().canvas.width, H: e().canvas.height }; } };
})();
