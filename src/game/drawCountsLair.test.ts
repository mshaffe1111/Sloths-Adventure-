// ENG-LAIRDRAW: a boss's lair draws each frame from what it made once (PERFORMANCE-RULES §2.2, §2.3 and §8.1). The real fight is laid out by
// the real engine (bossPlay.ts), its lair is drawn on a recording context that counts what the draw check counts, and:
//  - once warm, no frame makes a gradient or sets a shadowBlur, whatever the camera, its zoom, the boss's phase or the time;
//  - the turn into the rage makes each of its looks once, never one a frame, and lays the rage over the calm at the lair's own share;
//  - what is kept is made again when what it shows changes (a new name, a new size, a context the phone took back).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BossPlay } from './bossPlay.ts';
import { drawLairBack, drawLairFront, drawLairObjects, drawLairWorld, lairOwnsScene } from './lairArt.ts';
import { drawEntrance, entranceBeat } from './bossEntrance.ts';
import { drawCrown, drawFrond, fillAlong, fillAt, tone } from './artKit.ts';
import { breath, fillTurn, fillTurnBox, glowLine, glowOf, unitLine, vignette } from './lairKit.ts';
import { drawBackCue, drawSkyPillar, setSovereignPillars } from './sovereignArt.ts';
import { renderWorldObjects } from './terrain.ts';
import { drawBossFighter, drawHazards } from './bossArt.ts';
import { getSceneSeed, setSceneSeed } from './sceneSeed.ts';

type M = [number, number, number, number, number, number];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
interface Grad { line: number[]; stops: Array<[number, string]> }
interface Paint { op: string; style: unknown; alpha: number; m: M; args: number[] }

/** a context that keeps its transform, alpha and styles as a canvas does, counts its calls and remembers its fills */
function recorder(canvas: object = { width: 1688, height: 780 }) {
  const n: Record<string, number> = {};
  const paints: Paint[] = [];
  let m: M = [1, 0, 0, 1, 0, 0];
  const stack: Array<[M, Record<string, unknown>]> = [];
  const st: Record<string, unknown> = { globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, shadowBlur: 0, font: '' };
  const count = (k: string) => (n[k] = (n[k] || 0) + 1);
  const grad = (...line: number[]): Grad & { addColorStop(o: number, c: string): void } => {
    count('gradients');
    const stops: Array<[number, string]> = [];
    return { line, stops, addColorStop: (o, c) => void stops.push([o, c]) };
  };
  const paint = (op: string) => (...args: number[]) => {
    count(op);
    paints.push({ op, style: op === 'stroke' ? st.strokeStyle : st.fillStyle, alpha: st.globalAlpha as number, m, args });
  };
  const own: Record<string, unknown> = {
    canvas,
    createLinearGradient: grad,
    createRadialGradient: grad,
    createPattern: () => ({ setTransform() {} }),
    save: () => void stack.push([m, { ...st }]),
    restore: () => { const s = stack.pop(); if (s) { m = s[0]; Object.assign(st, s[1]); } },
    translate: (x: number, y: number) => void (m = mul(m, [1, 0, 0, 1, x, y])),
    scale: (x: number, y: number) => void (m = mul(m, [x, 0, 0, y, 0, 0])),
    rotate: (a: number) => void (m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0])),
    transform: (...t: M) => void (m = mul(m, t)),
    setTransform: (...t: M) => void (m = t),
    getTransform: () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }),
    measureText: (t: string) => ({ width: t.length * 0.62 * Number(/([\d.]+)px/.exec(String(st.font))?.[1] ?? 10) }),
    fill: paint('fill'), fillRect: paint('fillRect'), stroke: paint('stroke'), drawImage: paint('drawImage'),
  };
  const ctx = new Proxy(own, {
    get: (t, k: string) => (k in t ? t[k] : k in st ? st[k] : () => count(k)),
    set: (_t, k: string, v) => {
      if (k === 'shadowBlur' && v > 0) count('shadows');
      st[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, n, paints, matrix: () => m, depth: () => stack.length };
}

/** a page for the pictures made off the screen: every canvas made is a recorder of its own */
function withPage<T>(run: (made: Array<{ width: number; height: number; rec: ReturnType<typeof recorder>; lost: boolean }>) => T): T {
  const was = Object.getOwnPropertyDescriptor(globalThis, 'document');
  // (the ground's patterns are laid by a DOMMatrix, which node has none of: only what it is asked is needed here)
  const dm = Object.getOwnPropertyDescriptor(globalThis, 'DOMMatrix');
  if (!dm) (globalThis as Record<string, unknown>).DOMMatrix = class { translate() { return this; } scale() { return this; } };
  const made: Array<{ width: number; height: number; rec: ReturnType<typeof recorder>; lost: boolean }> = [];
  const createElement = () => {
    const cv = { width: 300, height: 150, lost: false, addEventListener() {}, getContext: () => cv.rec.ctx } as unknown as (typeof made)[number] & { getContext(): unknown };
    cv.rec = recorder(cv);
    (cv.rec.ctx as unknown as Record<string, unknown>).isContextLost = undefined;
    const base = cv.rec.ctx;
    cv.getContext = () => new Proxy(base as object, { get: (t, k) => (k === 'isContextLost' ? () => cv.lost : Reflect.get(t, k)), set: (t, k, v) => Reflect.set(t, k, v) });
    made.push(cv);
    return cv;
  };
  // (the plants' idle bakes never run, as under the draw check's own clock: what is counted is the frame that first meets them)
  const later = globalThis.setTimeout;
  globalThis.setTimeout = (() => 0) as unknown as typeof setTimeout;
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: { createElement, addEventListener() {} } });
  try {
    return run(made);
  } finally {
    globalThis.setTimeout = later;
    if (was) Object.defineProperty(globalThis, 'document', was);
    else delete (globalThis as Record<string, unknown>).document;
    if (!dm) delete (globalThis as Record<string, unknown>).DOMMatrix;
  }
}

/** one frame of a lair, as engine.ts render calls it: back, its objects (or the world's), the arena's things, the front */
function lairFrame(ctx: CanvasRenderingContext2D, sim: BossPlay, at: number, zoom: number, wide: boolean, time: number, phase: number) {
  const e = sim.e;
  const lair = sim.def.lair!;
  const a = sim.arena;
  const vw = (wide ? 900 : 520) * zoom;
  const vh = (wide ? 416 : 1125) * zoom;
  const v = { x: a.left + (a.right - a.left) * at - vw / 2, y: a.floor - vh * 0.84, vw, vh };
  const cam = { x: v.x, y: v.y, viewportWidth: vw, viewportHeight: vh };
  ctx.save();
  ctx.scale(1.9 / zoom, 1.9 / zoom);
  drawLairBack(ctx, lair, v, a, time, sim.boss.x, phase);
  ctx.save();
  ctx.translate(-v.x, -v.y);
  if (lairOwnsScene(lair)) drawLairObjects(ctx, lair, e.platforms, e.vines, e.currentStage.trees, cam, time);
  else renderWorldObjects(ctx, e.currentStage.config.worldIndex, e.platforms, e.vines, e.currentStage.trees, cam as never, time);
  drawLairWorld(ctx, lair, a, v, time);
  ctx.restore();
  drawLairFront(ctx, lair, v, time);
  ctx.restore();
}
const LAIRS = ['1-10', '2-10', '3-10', '4-10', '5-10', '6-10', '7-10', '8-10', '9-10', '10-10'];

for (const id of LAIRS) {
  test(`${id}: a warm lair makes no gradient and sets no shadowBlur, wherever the camera is, however it zooms, in either look`, () => withPage(() => {
    const sim = new BossPlay(id);
    const { ctx, n } = recorder();
    // (a frame is 1/30 s; a jump of the clock is a new fight, whose look snaps to its phase)
    let t = 10;
    for (const phase of [1, 3]) for (const wide of [true, false]) {
      t += 100;
      // warm: the whole arena once at this shape of view, and every step of a breathing glow
      for (let f = 0; f <= 150; f++) lairFrame(ctx, sim, f / 150, 1, wide, (t += 1 / 30), phase);
      const g = n.gradients || 0;
      const s = n.shadows || 0;
      for (let f = 0; f <= 90; f++) lairFrame(ctx, sim, 1 - f / 90, 0.8 + 0.4 * Math.sin(f / 9) ** 2, wide, (t += 1 / 30), phase);
      assert.equal((n.gradients || 0) - g, 0, `${id} phase ${phase} ${wide ? 'sideways' : 'upright'}: ${(n.gradients || 0) - g} gradients made over 91 warm frames`);
      assert.equal((n.shadows || 0) - s, 0, `${id} phase ${phase}: ${(n.shadows || 0) - s} shadowBlurs over 91 warm frames`);
    }
    assert.equal(n.shadows || 0, 0, `${id}: ${n.shadows} shadowBlurs on the game's canvas`);
  }));

  test(`${id}: the turn into the rage makes each look once, never one a frame`, () => withPage(() => {
    const sim = new BossPlay(id);
    const { ctx, n } = recorder();
    let t = 5000;
    for (let f = 0; f < 60; f++) lairFrame(ctx, sim, 0.5, 1, true, (t += 1 / 30), 1);
    const first = n.gradients || 0;
    lairFrame(ctx, sim, 0.5, 1, true, (t += 1 / 30), 3);
    const at0 = (n.gradients || 0) - first;
    let after = 0;
    let worst = 0;
    const last: number[] = [];
    for (let f = 0; f < 240; f++) {
      const b = n.gradients || 0;
      lairFrame(ctx, sim, 0.5, 1, true, (t += 1 / 30), 3);
      after += (n.gradients || 0) - b;
      // (the draw check's own reading: the mean of 8 frames)
      last.push((n.gradients || 0) - b);
      if (last.length > 8) last.shift();
      if (last.length === 8) worst = Math.max(worst, last.reduce((x, y) => x + y, 0) / 8);
    }
    assert.ok(worst <= 2, `${id}: ${worst} gradients a frame at the worst 8 frames of the turn (the draw check's limit is 2)`);
    // (the volcano's crater and eggs breathe, each step of theirs made once: at most their steps)
    assert.ok(after <= at0 + 60, `${id}: ${after} gradients over the 8 s of the turn, after ${at0} at its first frame`);
    const warm = n.gradients || 0;
    for (let f = 0; f < 90; f++) lairFrame(ctx, sim, 0.5, 1, true, (t += 1 / 30), 3);
    assert.equal((n.gradients || 0) - warm, 0, `${id}: ${(n.gradients || 0) - warm} gradients in the 3 s after the turn`);
  }));
}

test('a boss winding up, his open weak point and his columns of fire, crystal and light: no gradient made on a warm frame', () => withPage(() => {
  const sim = new BossPlay('9-10');
  const { ctx, n, paints } = recorder();
  const floor = sim.arena.floor;
  const made = (state: string, move: string | null, t: number) => {
    const b = { ...sim.boss, ai: { ...sim.boss.ai!, state, move, t, hold: 9, d: {} } } as never;
    const g = n.gradients || 0;
    drawBossFighter(ctx, b, sim.def, 30 + t, 9, floor);
    return (n.gradients || 0) - g;
  };
  const move = sim.def.openAfter?.[0] ?? Object.keys(sim.def.moves)[0];
  const tell = sim.def.moves[move].tell;
  // (before his sheet loads he is drawn in code, with gradients of its own: what the wind-up and the glow add to that is what counts)
  const idle = made('idle', null, 0.5);
  made('tell', move, 0.01);
  made('stun', move, 0.2);
  for (let f = 1; f < 20; f++) {
    assert.equal(made('tell', move, (tell * f) / 20), idle, `the aura, ${f} of 20 through the wind-up`);
    assert.equal(made('stun', move, 0.2 + f / 30), idle, `the open weak point, frame ${f}`);
  }
  assert.ok([...gradsOf(paints)].some((g) => g.stops[1]?.[1] === 'rgba(253,224,71,0.7)'), 'the weak point\'s glow was painted');
  for (const look of ['lava', 'crystal', '']) {
    const col = (x: number) => ({ id: 1, kind: 'column', x, y: floor - 60, floorY: floor, w: 60, h: 120, vx: 0, vy: 0, warn: 0, warnMax: 1, life: 0.5, maxLife: 1, dmg: 1, dir: 1, color: '#f97316', color2: '#7c2d12', look, seed: 1 }) as never;
    drawHazards(ctx, [col(200)], 40);
    const g = n.gradients || 0;
    for (let f = 0; f < 20; f++) drawHazards(ctx, [col(100 + f * 9), col(500), col(900)], 40 + f / 30);
    assert.equal((n.gradients || 0) - g, 0, `columns (${look || 'plain'})`);
  }
}));

/** the gradients a frame was painted with */
const gradsOf = (paints: Paint[]) => new Set(paints.map((p) => p.style).filter((q): q is Grad => typeof q === 'object' && q !== null && Array.isArray((q as Grad).stops)));

// (the looks that are the same in both: 5-10's silk mat and its sling; the volcano has no rage of its own)
for (const [id, same] of [['5-10', 2], ['6-10', 0], ['10-10', 0]] as const) {
  test(`${id}: the rage is painted with its own looks and none of the calm's; a new try brings the calm's back`, () => withPage(() => {
    const sim = new BossPlay(id);
    const { ctx, paints } = recorder();
    const look = (time: number, phase: number) => {
      paints.length = 0;
      for (const at of [0, 0.25, 0.5, 0.75, 1]) lairFrame(ctx, sim, at, 1, true, time, phase);
      return gradsOf(paints);
    };
    const calm = look(9000, 1);
    const rage = look(9100, 3);
    const both = [...rage].filter((g) => calm.has(g));
    assert.equal(both.length, same, `${id}: ${both.length} looks painted in both, ${same} are the same (${both.map((g) => g.stops.map((q) => q[1]).join(' to ')).join('; ')})`);
    assert.ok(calm.size >= 5 && rage.size === calm.size, `${calm.size} calm looks, ${rage.size} in the rage`);
    const again = look(9200, 1);
    assert.deepEqual([[...again].filter((g) => !calm.has(g)).length, again.size], [0, calm.size], 'a new try: the calm as it was');
  }));
}

for (const [id, h] of [['6-10', 22], ['10-10', 26]] as const) {
  test(`${id}: every board keeps its own shade, the same one wherever the camera stands`, () => withPage(() => {
    const sim = new BossPlay(id);
    const { ctx, paints } = recorder();
    const shade = new Map<number, string>();
    let boards = 0;
    for (const at of [0, 0.3, 0.6, 1, 0.45]) {
      paints.length = 0;
      lairFrame(ctx, sim, at, 1, true, 9300, 1);
      for (const p of paints) {
        // (a board: a box one gradient tall, under the boards' own scale)
        if (p.op !== 'fillRect' || typeof p.style !== 'object' || p.args[3] !== 1 || Math.abs(p.m[3] / p.m[0] - h) > 1e-6) continue;
        boards++;
        const right = Math.round(p.args[0] + p.args[2]);
        const c = (p.style as Grad).stops.map((q) => q[1]).join();
        assert.equal(shade.get(right) ?? c, c, `the board ending at ${right}`);
        shade.set(right, c);
      }
    }
    assert.ok(boards > 30, `${boards} boards seen`);
    assert.ok(new Set(shade.values()).size > 12, `${new Set(shade.values()).size} shades over ${shade.size} boards`);
  }));
}

test('9-10: the crater and the eggs breathe as they did (within a 128th), from kept glows', () => withPage(() => {
  const sim = new BossPlay('9-10');
  const { ctx, paints } = recorder();
  const heat = new Set<string>();
  for (let f = 0; f < 70; f++) {
    const t = 9400 + f / 30;
    paints.length = 0;
    lairFrame(ctx, sim, 0.95, 1, true, t, 1);
    const crater = [...gradsOf(paints)].find((g) => g.stops[0][1].startsWith('rgba(255, 220, 140'));
    assert.ok(crater, 'the crater is painted');
    const a = Number(/([\d.]+)\)$/.exec(crater.stops[0][1])![1]);
    assert.ok(Math.abs(a - (0.85 + 0.1 * Math.sin(t * 3))) <= 1 / 256 + 1e-9, `at ${t.toFixed(2)} s: ${a}`);
    const eggs = paints.filter((p) => typeof p.style === 'object' && (p.style as Grad).stops?.[0][1] === '#ffe9b8');
    assert.equal(eggs.length, 5);
    eggs.forEach((p, i) => {
      const e = Number(/([\d.]+)\)$/.exec((p.style as Grad).stops[1][1])![1]);
      assert.ok(Math.abs(e - (0.55 + (0.5 + 0.4 * Math.sin(t * 1.6 + i * 1.3)) * 0.4)) <= 1 / 256 + 1e-9, `egg ${i} at ${t.toFixed(2)} s: ${e}`);
      heat.add(String(e));
    });
  }
  assert.ok(heat.size > 20, `${heat.size} steps of an egg's glow`);
}));

test('the turn: at k the calm is painted whole and the rage over it at k; at either end only that look is painted', () => {
  const make = (c: CanvasRenderingContext2D) => (w: 0 | 1) => unitLine(c, [[0, w ? '#800000' : '#000080'], [1, '#000000']]);
  for (const box of [true, false]) {
    const seen = (k: number, owner: object) => {
      const r = recorder();
      r.ctx.globalAlpha = 0.5;
      if (box) fillTurnBox(r.ctx, owner, 3, k, make(r.ctx), 10, 20, 30, 40, 20, 60);
      else fillTurn(r.ctx, owner, 3, k, make(r.ctx), 0, 20, 0, 60);
      assert.equal(r.ctx.globalAlpha, 0.5, 'the alpha is given back');
      assert.ok(Math.max(...r.matrix().map((q, i) => Math.abs(q - [1, 0, 0, 1, 0, 0][i]))) < 1e-9, `the transform is given back (${r.matrix()})`);
      return r.paints.map((p) => [(p.style as Grad).stops[0][1], +p.alpha.toFixed(4)]);
    };
    const o = {};
    assert.deepEqual(seen(0, o), [['#000080', 0.5]]);
    assert.deepEqual(seen(0.3, o), [['#000080', 0.5], ['#800000', 0.15]]);
    assert.deepEqual(seen(1, o), [['#800000', 0.5]]);
    assert.deepEqual(seen(0.9999, o), [['#800000', 0.5]]);
  }
});

test('a kept gradient lies where the one made on the spot lay', () => {
  const r = recorder();
  const g = unitLine(r.ctx, [[0, '#fff'], [1, '#000']]);
  fillAlong(r.ctx, g, 30, 40, 90, -40);
  const [a, b, c, d, e, f] = r.paints[0].m;
  // the unit line's two ends, and a point beside its start: square to the line, as a gradient's bands are
  assert.deepEqual([e, f], [30, 40]);
  assert.deepEqual([c + e, d + f], [90, -40]);
  assert.ok(Math.abs(a * c + b * d) < 1e-9, 'its bands run square to it');
  fillAt(r.ctx, g, 7, 9, 3);
  assert.deepEqual(r.paints[1].m.map((q) => +q.toFixed(9)), [3, 0, 0, 3, 7, 9]);
  assert.ok(Math.max(...r.matrix().map((q, i) => Math.abs(q - [1, 0, 0, 1, 0, 0][i]))) < 1e-9);
});

test('the vignette: one ring for a shape of view, another when the shape or the colour changes', () => {
  const r = recorder();
  const ring = (vw: number, vh: number, edge = '9,8,7') => {
    vignette(r.ctx, vw, vh, 0.55, 0.4, Math.max(vw / vh, 1) * 0.78, edge, 0.5);
    const p = r.paints[r.paints.length - 1];
    return p.style as Grad;
  };
  const wide = ring(900, 416);
  assert.equal(ring(1125, 520), wide, 'a zoom keeps the ring');
  assert.notEqual(ring(520, 1125), wide, 'the phone turned: a new ring');
  assert.notEqual(ring(900, 416, '40,0,10'), wide, 'the rage: a new ring');
  assert.deepEqual([ring(900, 416).stops.map((s) => s[1]), r.paints[r.paints.length - 1].alpha], [['rgba(0,0,0,0)', 'rgba(9,8,7,1)'], 0.5]);
});

test('a line glow is made once, stamped in three parts end to end, and made again when its colour, its px or its context changes', () => withPage((made) => {
  const r = recorder();
  const draw = (color = '#123456', scale = 2) => {
    r.ctx.save();
    r.ctx.scale(scale, scale);
    glowLine(r.ctx, 100, 900, 50, 3, color, 10);
    r.ctx.restore();
  };
  for (let i = 0; i < 20; i++) draw();
  assert.equal(made.length, 1);
  const [l, mid, rt] = r.paints.slice(0, 3).map((p) => p.args.slice(-4));
  assert.ok(Math.abs(l[0] + l[2] - mid[0]) < 1e-9 && Math.abs(mid[0] + mid[2] - rt[0]) < 1e-9, 'the three parts meet');
  assert.ok(Math.abs(l[0] + l[2] / 2 - 100) < 1e-9 && Math.abs(rt[0] + rt[2] / 2 - 900) < 1e-9, 'the ends stand on the line\'s ends');
  draw('#654321');
  assert.equal(made.length, 2, 'a new colour');
  draw('#123456', 3);
  assert.equal(made.length, 3, 'a line of more px');
  made[0].lost = true;
  draw();
  assert.equal(made.length, 4, 'a context the phone took back');
  assert.equal(r.n.shadows || 0, 0);
}));

test('a glow round a painted thing is made once, let go oldest first, and made again when its thing, its colour, its px or its context changes', () => withPage((made) => {
  const r = recorder();
  const box = { x: -10, y: -10, w: 60, h: 40 };
  let painted = 0;
  const paint = (c: CanvasRenderingContext2D) => { painted++; c.fillRect(0, 0, 40, 20); };
  const draw = (key: string, color = '#abcdef', scale = 2) => {
    r.ctx.save();
    r.ctx.scale(scale, scale);
    glowOf(r.ctx, key, box, color, 12, paint, 4);
    r.ctx.restore();
  };
  for (let i = 0; i < 20; i++) draw('test a');
  assert.deepEqual([made.length, painted], [1, 1]);
  // it lies where its thing does: the picture's middle is the box's
  const [x, y, w, h] = r.paints[0].args.slice(-4);
  assert.ok(Math.abs(x + w / 2 - 20) < 1 && Math.abs(y + h / 2 - 10) < 1, `${x} ${y} ${w} ${h}`);
  draw('test b');
  draw('test a', '#000001');
  draw('test a', '#abcdef', 4);
  assert.equal(made.length, 4, 'another thing, another colour, more px: one each');
  draw('test a');
  assert.equal(made.length, 4, 'and the first is still kept');
  made[0].lost = true;
  draw('test a');
  assert.equal(made.length, 5, 'a context the phone took back');
  draw('test c');
  draw('test d');
  assert.ok(made.filter((c) => c.width === 0).length >= 1, 'past what it keeps, the oldest gives its memory back');
  assert.equal(r.n.shadows || 0, 0, 'never a shadowBlur on the screen');
}));

test('a new stage gives back the memory of every glow picture the last one made', () => withPage((made) => {
  const r = recorder();
  glowLine(r.ctx, 0, 400, 10, 3, '#0a0b0c', 10);
  glowOf(r.ctx, 'left behind', { x: 0, y: 0, w: 50, h: 50 }, '#0a0b0c', 9, (c) => c.fillRect(0, 0, 50, 50));
  drawEntrance(r.ctx, { vw: 900, vh: 416, eyeX: 0, eyeY: 0, name: 'Left Behind', color: '#0a0b0c' }, entranceBeat(4.4, 5), 1);
  const kept = made.length;
  assert.ok(kept >= 3 && made.every((c) => c.width > 0), `${kept} pictures`);
  setSceneSeed(getSceneSeed() + 1);
  assert.equal(made.filter((c) => c.width > 0).length, 0, 'all given back');
  glowLine(r.ctx, 0, 400, 10, 3, '#0a0b0c', 10);
  assert.equal(made.length, kept + 1, 'and made again when asked for');
}));

test('4-10: an aimed rock and the cue over her back set no shadowBlur on the screen, and pulse by the draw\'s alpha', () => withPage((made) => {
  const sim = new BossPlay('4-10');
  const r = recorder();
  const rock = sim.e.platforms.find((p: { pillar?: number }) => p.pillar !== undefined);
  assert.ok(rock, 'a rock');
  const live = sim.e.skyPillars;
  live[rock.pillar].aimed = true;
  setSovereignPillars(live);
  const b = { ...sim.boss, ai: { ...sim.boss.ai!, state: 'stun', t: 1, hold: 3, air: 0 } } as never;
  const alphas = new Set<number>();
  for (let f = 0; f < 40; f++) {
    r.paints.length = 0;
    drawSkyPillar(r.ctx, rock, 50 + f / 30, 0);
    drawBackCue(r.ctx, b, sim.def.stompSpot!, sim.arena.floor, 50 + f / 30);
    for (const p of r.paints) if (p.op === 'drawImage') alphas.add(p.alpha);
  }
  assert.equal(r.n.shadows || 0, 0);
  assert.ok(alphas.size > 10, `${alphas.size} strengths of glow`);
  assert.ok(made.length >= 3 && made.length <= 4, `${made.length} pictures: the rock's, the ring's and the chevron's`);
}));

test('an entrance: no shadowBlur on the game\'s canvas, its eyes made once a step, its name\'s glow once a line; a new name lets the last one\'s go', () => withPage((made) => {
  const r = recorder();
  const view = { vw: 900, vh: 416, eyeX: 450, eyeY: 200, name: 'Marsh Reaver', color: '#84cc16', eyeRgb: [190, 242, 100] as [number, number, number] };
  const play = (v: typeof view, from = 0) => { for (let f = from; f <= 150; f++) drawEntrance(r.ctx, v, entranceBeat(f / 30, 5), 20 + f / 30); };
  play(view);
  assert.equal(r.n.shadows || 0, 0, `${r.n.shadows} shadowBlurs over the entrance`);
  const steps = breath(1) - breath(0.6) + 1;
  assert.ok((r.n.gradients || 0) <= steps && r.n.gradients > 5, `${r.n.gradients} gradients for the eyes, at most ${steps}: they flicker`);
  const g = r.n.gradients;
  const lines = made.length;
  assert.ok(lines >= 1 && lines <= 2, `${lines} glow pictures`);
  assert.ok(made.every((c) => c.rec.n.shadows === 1), 'each made with the blur, once');
  play(view);
  assert.equal(r.n.gradients, g, 'the second meeting makes no gradient');
  assert.equal(made.length, lines, 'nor a picture');
  play({ ...view, name: 'Magma Drake', color: '#f97316' }, 100);
  assert.ok(made.length > lines, 'a new boss: a new glow');
  assert.ok(made.slice(0, lines).every((c) => c.width === 0), 'and the last one\'s memory is given back');
  const before = made.length;
  play({ ...view, name: 'Magma Drake', color: '#f97316', vw: 390 }, 100);
  assert.ok(made.length > before, 'the phone turned: letters of another size, a new glow');
  const live = made[made.length - 1];
  live.lost = true;
  const n = made.length;
  play({ ...view, name: 'Magma Drake', color: '#f97316', vw: 390 }, 120);
  assert.ok(made.length > n, 'a context the phone took back: made again');
}));

test('a crown\'s lobes are one fill a colour and a frond\'s leaflets make two gradients a tone; a see-through crown keeps one fill a lobe', () => {
  const dice = () => { let s = 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const t = tone('#5a8f3a', '#0a1a06');
  const solid = recorder();
  drawCrown(solid.ctx, 100, 100, 80, 50, t, dice(), 11, false);
  assert.equal(solid.n.fill, 3);
  const glass = recorder();
  glass.ctx.globalAlpha = 0.5;
  drawCrown(glass.ctx, 100, 100, 80, 50, t, dice(), 11, false);
  assert.ok(glass.n.fill > 20, `${glass.n.fill} fills`);
  const palm = recorder();
  const own = { ...t };
  for (let f = 0; f < 9; f++) drawFrond(palm.ctx, 100, 100, 120, -1.5 + f * 0.3, 30, own, 13, 0.4);
  assert.equal(palm.n.gradients, 2);
  assert.equal(palm.n.fill, 9 * 26);
});
