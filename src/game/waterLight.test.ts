/**
 * LIGHT CLEARS GRAY WATER (waterLight.ts, pieces/openWaterPiece.ts; ENG-W6A), on the real engine and its toy (6-64):
 *   lit             he swims in it as long as he likes and it costs nothing; a fall into it is a swim, a fall into the dark is what gray always was
 *   the second      out of the light a swimmer has one (Easy two), with rings; back in time it costs nothing, and a leap does not stop it
 *   it moves, it shuts   the light goes, and takes its safe water with it, from under him
 *   never solid     no light lays, moves or holds up anything: the same platforms with it and without
 *   clear and gray  may meet now, where he can swim in both
 *   the hush        nothing comes up where it is lit (ringsUp.ts), and nothing there has a swimmer in the light
 *   the rows        lightFaults throws on each bad light, in words
 *   the drawing     no gradient, filter or clip in a frame, and few pictures
 *   the bots        cross by the light, and cannot with the skill off
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { LIGHT_TOY, lightRow, lightToyLayout } from './direct/waterLightHarness.ts';
import { LIGHT, lightNow, type WaterLight } from './waterLight.ts';
import { LIGHT_FRAMES, paintLight, type LightFrame } from './waterLightArt.ts';
import { validateStage } from './levelCheck.ts';
import { setSkyHour } from './skyHours.ts';
import { setDifficulty } from './difficulty.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import type { RingsPiece } from './pieces/ringsPiece.ts';
import type { PieceHost, PieceLayer } from './stagePiece.types.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { LIGHT_SKILL } from '../../tools/inspect/lightSkill.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const, TOP = 784;
function onToy<T>(fn: () => T, layout: (s: Setting) => DirectLayout = lightToyLayout): T {
  DIRECT_LEVELS[LIGHT_TOY] = { id: LIGHT_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(LIGHT_TOY), fn); } finally { delete DIRECT_LEVELS[LIGHT_TOY]; }
}
const water = (r: RealPlay): OpenWaterPiece => (r.e as unknown as { openW: OpenWaterPiece }).openW;
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
const lose = (r: RealPlay): { n: number } => { const c = { n: 0 }, e = r.e as unknown as { pricedFall: (...a: unknown[]) => boolean }, was = e.pricedFall.bind(e); e.pricedFall = (...a) => { c.n++; return was(...a); }; return c; };
/** him set down in the water at x, sinking in */
function drop(x: number, y = TOP - 10): RealPlay {
  const r = new RealPlay(LIGHT_TOY, 1);
  r.safe = false;
  put(r, x, y);
  return r;
}
function put(r: RealPlay, x: number, y = TOP - 10) { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.swim = undefined; r.p.leapt = undefined; r.p.invincibleTimer = 0; }
/** him kept at x in the water, whatever it does with him */
const hold = (r: RealPlay, x: number) => { r.p.x = x; r.p.vx = 0; };

test('lit gray is water to swim in, for as long as he likes; a fall into the dark is what gray always was', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = lightRow(s), r = drop(T.a.light), hits = lose(r);
      run(r, 20, {});
      assert.ok(r.p.swim?.open, `${s}: he swims`);
      run(r, 90, { down: true });
      assert.ok(r.p.y > TOP + 200, `${s}: down to the sand, at ${Math.round(r.p.y - TOP)} under`);
      run(r, 150, {});
      assert.equal(hits.n, 0, `${s}: it costs nothing`);
      const d = drop((T.c.from + T.c.to) / 2), hp = d.p.hp, had = lose(d);
      run(d, 12, {});
      assert.ok(had.n === 1 && d.p.hp === (s === 'easy' ? hp : hp - 1), `${s}: into the dark from the dry: its price at once`);
    });
  }
});

test('out of the light: rings, and a second to get back (Easy two); in time it costs nothing, a leap does not stop it, over it is the gray\'s price', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = lightRow(s), grace = LIGHT.grace[s], out = T.b.light - T.b.r * (s === 'easy' ? LIGHT.easyR : 1) - 40;
      const r = drop(T.b.light), w = water(r), hits = lose(r), hp = r.p.hp;
      run(r, 20, {});
      // (all but the whole of it, twice, and back between)
      for (let k = 0; k < 2; k++) {
        run(r, Math.floor(grace * 30) - 3, {}, () => hold(r, out));
        assert.ok(w.darkT > grace * 0.8, `${s}: ${w.darkT} s of it counted`);
        run(r, 6, {}, () => hold(r, T.b.light));
        assert.equal(w.darkT, 0, `${s}: back in the light: whole again`);
      }
      assert.ok(hits.n === 0 && r.p.hp === hp && r.p.swim, `${s}: nothing lost`);
      let n = 0;
      while (!hits.n && n++ < 120) { r.frame({}); if (!hits.n) hold(r, out); }
      assert.ok(Math.abs(n / 30 - grace) < 0.1, `${s}: it had him after ${n / 30} s`);
      assert.equal(r.p.hp, s === 'easy' ? hp : hp - 1, `${s}: once`);
      assert.ok(!r.died);
      // (leaping again and again out there is no way to stay)
      const j = drop(T.b.light), jh = lose(j);
      run(j, 20, {});
      // (each leap is a real one, out of the dark and up, never had as he leaves it; and all of them together end as swimming there does)
      let leaps = 0, was = false, top = 0;
      for (n = 0; n < 400 && !jh.n; n++) {
        hold(j, out);
        const go: boolean = !!j.p.swim && !was, up = j.p.leapt !== undefined;
        was = go;
        j.frame({ press: go, jump: go });
        if (!jh.n) { if (!up && j.p.leapt !== undefined) leaps++; top = Math.max(top, TOP - j.p.y); }
      }
      assert.ok(leaps >= 1 && top > 50, `${s}: ${leaps} leaps, ${Math.round(top)} px up`);
      assert.ok(jh.n === 1 && n / 30 < grace + 1.2, `${s}: had after ${n / 30} s of it`);
      // (out of the light in a leap and a second jump, longer in the air than his second: he comes down a swimmer, half a second left)
      const d = drop(T.b.light), dh = lose(d);
      run(d, 20, {});
      d.frame({ press: true, jump: true });
      for (n = 0; n < 40 && d.p.swim; n++) d.frame({});
      let air = 0;
      for (n = 0; n < 90 && !d.p.swim; n++) { hold(d, out); air++; d.frame({ press: n === 12, jump: n === 12 }); }
      assert.ok(d.p.swim && air / 30 > 1, `${s}: down in the dark after ${air / 30} s in the air`);
      for (n = 0; n < 90 && !dh.n; n++) { hold(d, out); d.frame({}); }
      assert.ok(n / 30 > LIGHT.down - 0.1, `${s}: had ${n / 30} s after he came down`);
    });
  }
});

test('a light that moves takes its water with it, slower than he swims; one that shuts goes from under him, after he has seen it go', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = lightRow('normal'), r = drop(T.c.from), w = water(r), hits = lose(r);
    run(r, 20, {});
    // (he only keeps by it, a thumb and nothing else, all the way over)
    let far = 0;
    for (let i = 0; i < 30 * 16; i++) { const q = lightNow({ x: T.c.from, to: T.c.to, r: T.c.r, secs: 13, wait: 2.4 }, (w as unknown as { lightT: number }).lightT, false); r.frame(q.x > r.p.x + 20 ? { right: true } : q.x < r.p.x - 20 ? { left: true } : {}); far = Math.max(far, r.p.x); }
    assert.ok(hits.n === 0 && far > T.c.to - 60, `with it to ${Math.round(far)}`);
    const d = drop(T.d.lights[0]), dw = water(d), dh = lose(d);
    let shutAt = 0, n = 0;
    while (!dh.n && n++ < 400) { d.frame({}); hold(d, T.d.lights[0]); if (!shutAt && dw.darkT > 0) shutAt = n; }
    assert.ok(shutAt / 30 > 4, `open ${shutAt / 30} s`);
    assert.ok(dh.n === 1 && (n - shutAt) / 30 > 0.9, 'and then its second');
  });
});

test('it never makes anything solid: the same platforms with the lights and without, and nothing in it holds him up', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    const lit = layDirect(threadFixtureLevel(LIGHT_TOY), lightToyLayout(s), s), L = lightToyLayout(s);
    for (const b of L.beats) b.water = b.water?.map(({ lights: _l, petals: _p, ...w }) => (w.kind === 'gray' ? w : w));
    const dark = layDirect(threadFixtureLevel(LIGHT_TOY), L, s), of = (st: typeof lit) => st.platforms.map((p) => [p.x, p.y, p.width, p.height, p.type]);
    assert.deepEqual(of(lit), of(dark), `${s}: as laid`);
    onToy(() => {
      const T = lightRow(s), r = new RealPlay(LIGHT_TOY, 1), e = r.e as unknown as { platforms: Array<{ x: number; y: number; width: number }> }, was = JSON.stringify(e.platforms.map((p) => [p.x, p.y, p.width]));
      r.safe = false;
      for (const x of [T.a.light, T.b.light, T.c.from, T.d.lights[0], T.d.lights[1]]) {
        put(r, x, TOP - 120);
        water(r).respawn();
        run(r, 40, {}, () => assert.ok(!r.p.grounded, `${s}: stood on the light at x ${x}`));
        assert.ok(r.p.y > TOP + 20, `${s}: he is in the water`);
      }
      assert.equal(JSON.stringify(e.platforms.map((p) => [p.x, p.y, p.width])), was, `${s}: in play`);
    });
  }
});

test('clear water may meet gray he can swim in: he swims from one into the other, and it never has him at the join', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = lightRow('normal'), r = drop(T.b.clear[1] - 200), hits = lose(r);
    run(r, 20, {});
    let dark = 0;
    for (let i = 0; i < 300 && !(r.p.grounded && r.p.x > T.b.gray[1]); i++) { r.frame({ right: true }); dark = Math.max(dark, water(r).darkT); assert.ok(r.p.swim || r.p.grounded, `out of the water at ${Math.round(r.p.x)}`); }
    assert.ok(hits.n === 0 && r.p.grounded && r.p.x > T.b.gray[1], `across, at ${Math.round(r.p.x)}`);
    assert.ok(dark > 0.2 && dark < 0.8, `${dark} s of dark on the way: rings, and time to spare`);
  });
});

test('nothing comes up where it is lit, and what is up has nobody in the light; where it is dark it rings as ever; another piece may drive a light', () => {
  const layout = (s: Setting): DirectLayout => {
    const L = lightToyLayout(s), T = lightRow(s), d = L.beats[3];
    d.water = d.water!.map((w) => ({ ...w, lights: [{ x: T.d.lights[0], r: T.d.r, id: 'leaf' }] }));
    d.rings = [{ at: T.d.x0 + 150, up: 'spear' }];
    return L;
  };
  setDifficulty('normal');
  onToy(() => {
    const T = lightRow('normal'), r = drop(T.d.x0 - 50, 760), w = water(r), q = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'rings') as unknown as RingsPiece;
    const saw = (n: number) => { const s = new Set<string>(); run(r, n, {}, () => s.add(q.now[0].phase)); return [...s].join(' '); };
    assert.equal(saw(300), 'quiet', 'lit: ten seconds of nothing');
    assert.ok(q.clock[0] > 5, 'and he is near enough for it: its clock runs');
    w.drive('leaf', { k: 0 });
    r.frame({});
    // (asked ahead: as it is held, or as the piece that holds it says)
    assert.ok(!w.litAt(T.d.lights[0]) && !w.litAt(T.d.lights[0], 2), 'held shut: dark now, and later');
    w.drive('leaf', { k: 0, later: (t) => ({ k: t > 1 ? 1 : 0 }) });
    assert.ok(!w.litAt(T.d.lights[0], 0.5) && w.litAt(T.d.lights[0], 1.5) && !w.litAt(T.d.lights[0]), 'and as it says it will be');
    w.drive('leaf', { k: 0 });
    assert.match(saw(300), /rings rise hang drop/, 'shut: it rings, and up');
    // (the light comes back while it rings: it is called off, never up)
    const till = (k: string) => { let n = 0; while ((q.now[0].phase as string) !== k && n++ < 300) r.frame({}); assert.equal(q.now[0].phase, k); };
    till('rings');
    w.drive('leaf', { k: 1 });
    assert.equal(saw(60), 'quiet', 'lit again: it does not come');
    // (and one that is up as the light comes: he swims by it)
    w.drive('leaf', { k: 0 });
    till('hang');
    w.drive('leaf', null);
    r.frame({});
    put(r, T.d.x0 + 150, TOP + 40);
    const hits = lose(r), hp = r.p.hp;
    run(r, 20, {});
    assert.ok(r.p.swim && hits.n === 0 && r.p.hp === hp, 'in the light nothing has him');
  }, layout);
});

test('the rows: every bad light throws, in words; the toy is right on both settings', () => {
  type W = { -readonly [K in keyof WaterLight]: WaterLight[K] };
  const build = (f: (l: W, L: DirectLayout) => void, s: Setting = 'normal') => {
    const l: W = { x: 900, r: 250 }, L: DirectLayout = { width: 3000, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 2800, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 600, y: 770 }, { x0: 600, x1: 2200, y: 1050 }, { x0: 2200, x1: 3000, y: 770 }], water: [{ kind: 'gray', x0: 600, x1: 2200, y: 784, bed: 1050, lights: [l] }] }] };
    f(l, L);
    return () => layDirect(threadFixtureLevel(LIGHT_TOY), L, s);
  };
  for (const s of BOTH) assert.doesNotThrow(build(() => {}, s));
  const bad: Array<[RegExp, (l: W, L: DirectLayout) => void]> = [
    [/is 60 px a side: under 100 he cannot swim in it/, (l) => (l.r = 60)],
    [/leaves its water/, (l) => (l.x = 500)],
    [/moves and is 250 px a side: over 200/, (l) => { l.to = 1900; l.secs = 14; }],
    [/moves at up to 250 px\/s, over 150/, (l) => { l.r = 180; l.x = 780; l.to = 1780; l.secs = 6; }],
    [/where it rests at x 1400 the nearest way out is 800 px off/, (l) => { l.r = 180; l.x = 780; l.to = 1400; l.secs = 10; }],
    [/folds shut in 0\.3 s: 0\.8 or more/, (l) => { l.r = 150; l.x = 760; l.open = 4; l.fold = 0.3; }],
    [/shuts, and from x \d+ the nearest way out is \d+ px off/, (l) => { l.r = 300; l.x = 1200; l.open = 4; }],
    [/no way out of the water within 147 px of its edge/, (l) => (l.x = 1400)],
    [/has no bed at x/, (_l, L) => (L.beats[0].floors![1].x1 = 1500)],
    [/its right bank is too high/, (_l, L) => (L.beats[0].floors![2].y = 640)],
    [/a light on clear water does nothing/, (_l, L) => ((L.beats[0].water![0] as { kind: string }).kind = 'clear')],
    [/whose top is not level with it/, (_l, L) => { const w = L.beats[0].water!; (w[0] as { x1: number }).x1 = 1500; w.push({ kind: 'clear', x0: 1500, x1: 2200, y: 800, bed: 1050 }); }],
    [/a petal under gray water, where nothing can be fetched/, (_l, L) => { L.beats[0].water![0].petals = [[1700, 850]]; }],
  ];
  for (const [words, f] of bad) assert.throws(build(f), words);
  assert.doesNotThrow(build((_l, L) => { L.beats[0].water![0].petals = [[900, 850]]; }), 'a petal in the light');
  for (const s of BOTH) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(LIGHT_TOY), lightToyLayout(s), s)).errors, [], s); }
});

test('it draws with no gradient, filter or clip in a frame, and few pictures; every picture paints; the live game has none of it', () => {
  const real = document.createElement, never = new Set(['createLinearGradient', 'createRadialGradient', 'createPattern', 'clip', 'getImageData', 'putImageData']);
  const canvas = (): HTMLCanvasElement => { const c = { width: 0, height: 0 } as Record<string, unknown>; const g: object = new Proxy({}, { get: (_t, k) => (k === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop: () => {} })), set: () => true }); c.getContext = () => g; return c as unknown as HTMLCanvasElement; };
  (document as { createElement: unknown }).createElement = canvas;
  try {
    for (const n of Object.keys(LIGHT_FRAMES) as LightFrame[]) assert.doesNotThrow(() => paintLight(n, canvas().getContext('2d')!), n);
    setDifficulty('normal');
    onToy(() => {
      const T = lightRow('normal'), r = new RealPlay(LIGHT_TOY, 1), w = water(r);
      let images = 0;
      const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
        get: (t, k) => (k in t ? t[k as string] : k === 'getTransform' ? () => ({ a: 1.6, d: 1.6, e: 0, f: 0 }) : (...a: unknown[]) => {
          if (never.has(String(k))) throw new Error(`${String(k)} in a frame`);
          a.forEach((q) => { if (typeof q === 'number' && !Number.isFinite(q)) throw new TypeError(`${String(k)}(${a.join(', ')})`); });
          if (k === 'drawImage') images++;
          return {};
        }),
        set: (t, k, v) => { if (k === 'filter' || k === 'shadowBlur') throw new Error(`${String(k)} in a frame`); t[k as string] = v; return true; },
      }) as unknown as CanvasRenderingContext2D;
      for (const x of [T.a.light, T.b.gray[0] + 40, T.c.from, T.c.from + 500, T.d.lights[0]]) for (let t = 0; t < 10; t += 0.7) {
        put(r, x, TOP + 40);
        r.frame({});
        const host = { player: r.p, t, easy: false, view: { x: x - 220, y: TOP - 420, w: 390, h: 844, zoom: 0.886 } } as unknown as PieceHost;
        images = 0;
        for (const layer of ['under', 'back', 'world', 'front'] as PieceLayer[]) w.draw(ctx, layer, host);
        assert.ok(images > 0 && images < 190, `${images} pictures a frame at x ${Math.round(x)}`);
      }
    });
  } finally { (document as { createElement: unknown }).createElement = real; }
  assert.equal(threadFixtureConfig('waterlight'), null);
  assert.equal(threadFixtureFor(LIGHT_TOY), null);
});

test('no picture of the water is made in play: the gray with its trees, and where clear water meets it, all under the title card', () => {
  const real = document.createElement, was = (globalThis as { Image?: unknown }).Image, waiting: Array<() => void> = [];
  let made = 0, trees = 0;
  const strip = { isStrip: true };
  const paint = () => new Proxy({} as Record<string, unknown>, { get: (t, k) => (k in t ? t[k as string] : k === 'getTransform' ? () => ({ a: 1, d: 1, e: 0, f: 0 }) : k === 'createImageData' || k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(1 << 16) }) : (...q: unknown[]) => { if (k === 'drawImage' && (q[0] as typeof strip)?.isStrip) trees++; return { addColorStop() {} }; }), set: (t, k, v) => { t[k as string] = v; return true; } });
  (document as { createElement: unknown }).createElement = () => { made++; const c = { width: 0, height: 0, getContext: () => g } as { width: number; height: number; getContext(): unknown }, g = paint(); (g as Record<string, unknown>).canvas = c; return c; };
  (globalThis as { Image?: unknown }).Image = class { isStrip = true; naturalWidth = 2113; naturalHeight = 1302; onload: null | (() => void) = null; set src(_: string) { waiting.push(() => this.onload?.()); } };
  try {
    setDifficulty('normal');
    // (an hour nothing here was baked in yet)
    setSkyHour('w6honey');
    onToy(() => {
      const T = lightRow('normal'), r = new RealPlay(LIGHT_TOY, 1);
      setSkyHour('w6honey');
      const w = water(r), draw = (x: number) => { const host = { player: r.p, t: 1, easy: false, view: { x: x - 220, y: TOP - 420, w: 390, h: 844, zoom: 0.886 } } as unknown as PieceHost; for (const layer of ['under', 'back', 'world', 'front'] as PieceLayer[]) w.draw(paint() as unknown as CanvasRenderingContext2D, layer, host); };
      w.settle();
      assert.equal(trees, 0, 'the strip is still on its way');
      waiting.splice(0).forEach((f) => f());
      // (the strip in: every picture made again before play)
      w.settle();
      assert.ok(trees > 0, 'the trees are in the gray');
      made = 0;
      for (let x = T.a.light - 700; x < T.d.lights[0] + 900; x += 60) draw(x);
      assert.equal(made, 0, `${made} pictures made in play`);
      assert.equal(waiting.length, 0, 'and the strip is not asked for again');
    });
  } finally { setSkyHour(null); (document as { createElement: unknown }).createElement = real; (globalThis as { Image?: unknown }).Image = was; }
});

test('the bots cross by the light, on both settings; with the skill off none does', () => {
  onToy(() => {
    for (const [bot, s, seed] of [['kid', 'normal', 1], ['child', 'normal', 2], ['adult', 'easy', 1], ['expert', 'normal', 1]] as const) {
      const c = castRun(bot, s, LIGHT_TOY, seed, 'touch');
      assert.ok(c.pass && !c.lives && !c.hits && (c.putBacks?.length ?? 0) <= 1, `${bot} ${s} ${seed}: ${c.end}, rescues ${c.rescues}, put back at ${c.putBacks}`);
    }
    LIGHT_SKILL.on = false;
    try { assert.ok(!castRun('expert', 'normal', LIGHT_TOY, 1, 'touch').pass, 'crossed with no eye for the light'); } finally { LIGHT_SKILL.on = true; }
  });
});
