/**
 * RINGS, THEN UP (ringsUp.ts, pieces/ringsPiece.ts; ENG-W6A), on the real engine and its toy (6-63):
 *   the order       rings first, for about a second (Easy longer), then up, hanging, and gone; never up with no rings before it
 *   his arrival     nothing starts before he is near enough to see it on an upright phone; gone, it waits for him again
 *   one price       caught in the air: what the gray costs, once (Easy: only the way back); on his feet: one heart, and he stays there
 *   under him       it rings where he stood, and a step aside is always enough
 *   the rows        ringsFaults throws on each bad row, in words, two warnings on one spot too soon among them
 *   the bots        reach the door, hardly ever caught; with the skill off they are caught again and again
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { RINGS_TOY, ringsRow, ringsToyLayout } from './direct/ringsHarness.ts';
import { HERD_TOY, herdRow, herdToyLayout } from './direct/herdHarness.ts';
import { APART, HIM, RINGS, RINGS_SEEN, RISERS, ringsAt, ringsTimes, SEE, type RingsPhase, type RingsRow } from './ringsUp.ts';
import { ROOT_TALL } from './openWater.ts';
import { rootLook } from './pieces/openWaterPiece.ts';
import { setPlace } from './w6StiltArt.ts';
import { paintRings, RINGS_FRAMES, type RingsFrame } from './ringsArt.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import type { RingsPiece } from './pieces/ringsPiece.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { RINGS_SKILL } from '../../tools/inspect/ringsSkill.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const;
function onToy<T>(fn: () => T, layout: (s: Setting) => DirectLayout = ringsToyLayout): T {
  DIRECT_LEVELS[RINGS_TOY] = { id: RINGS_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(RINGS_TOY), fn); } finally { delete DIRECT_LEVELS[RINGS_TOY]; }
}
const piece = (r: RealPlay): RingsPiece => (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'rings') as unknown as RingsPiece;
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
/** him set down at x, standing still */
function at(x: number, y = 760): RealPlay {
  const r = new RealPlay(RINGS_TOY, 1);
  // (the harness holds him safe unless told: here he can be hurt)
  r.safe = false;
  put(r, x, y);
  return r;
}
function put(r: RealPlay, x: number, y = 760) { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.invincibleTimer = 0; }

test('the order: rings for about a second (Easy half as long again), then up, hanging, down, and quiet: long enough to cross', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = ringsRow(s), r = at(T.first[0] - 110), q = piece(r).now[0], saw: Array<[RingsPhase, number]> = [];
      run(r, 30 * 9, {}, () => { const l = saw[saw.length - 1]; if (l?.[0] === q.phase) l[1]++; else saw.push([q.phase, 1]); });
      const from = saw.findIndex(([k]) => k === 'rings'), names = saw.slice(from).map(([k]) => k).join(' ');
      assert.match(names, /^rings rise hang drop quiet rings rise hang drop quiet/, `${s}: ${names}`);
      const secs = saw[from][1] / 30, quiet = saw[from + 4][1] / 30;
      assert.ok(Math.abs(secs - (s === 'easy' ? 1.5 : 1)) < 0.07, `${s}: rings for ${secs} s`);
      assert.ok(quiet >= RINGS.quiet - 0.05, `${s}: ${quiet} s of quiet water`);
      assert.equal(r.p.hp, r.p.maxHp ?? r.p.hp, 'watching from the bank costs nothing');
      assert.ok((r.e as unknown as { moments: string[] }).moments.includes(RINGS_SEEN), 'and he has seen it: a line may wait on that');
    });
  }
});

test('nothing starts before he is near enough to see it on an upright phone, and it waits for him again when he has gone', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = ringsRow('normal'), x = T.first[0] + T.g / 2, r = at(x - SEE - 40), w = piece(r);
    run(r, 120, {});
    assert.ok(Number.isNaN(w.clock[0]) && w.now[0].phase === 'quiet', 'too far off: nothing');
    put(r, x - SEE + 20);
    let n = 0;
    while ((w.now[0].phase as RingsPhase) !== 'rings' && n++ < 60) r.frame({});
    assert.ok(n / 30 < RINGS.first + 0.2, `he is there: rings after ${n / 30} s`);
    // (at a run from there he meets the rings, never the thing itself with none seen)
    assert.ok((SEE - RISERS.fish.half) / 285 < RINGS.first + RINGS.rings, 'he is at the edge before it comes up');
    put(r, x + 1200);
    run(r, 5, {});
    assert.ok(Number.isNaN(w.clock[0]), 'gone: it waits');
  });
  // (a row that says so goes round already as he comes to it, and is not forgotten sooner than another)
  const far = (s: Setting): DirectLayout => { const L = ringsToyLayout(s); L.beats.forEach((b) => { if (b.rings) b.rings = b.rings.map((q, i) => (i || q.at === 'him' ? q : { ...q, from: 700 })); }); return L; };
  onToy(() => {
    const T = ringsRow('normal'), x = T.first[0] + T.g / 2, r = at(x - 680, 700), w = piece(r);
    run(r, 10, {});
    assert.ok(!Number.isNaN(w.clock[0]), 'from 700 px: it goes round');
  }, far);
});

test('one mistake, one price: caught in the air over gray a heart and back on his root (Easy only back); on his feet a heart and he stays', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = ringsRow(s), r = at(T.first[0] - 60), w = piece(r), q = w.now[0], hp = r.p.hp, lives = (r.e as unknown as { lives: number }).lives;
      run(r, 10, {});
      for (let i = 0; i < 200 && q.phase !== 'hang'; i++) r.frame({});
      put(r, q.x - 20, 700);
      r.frame({});
      let low = r.p.hp;
      run(r, 45, {}, () => (low = Math.min(low, r.p.hp)));
      assert.equal(low, s === 'easy' ? hp : hp - 1, `${s}: once, not the hit and the water both`);
      assert.ok(!r.died && (r.e as unknown as { lives: number }).lives === lives && r.p.grounded && r.p.x < T.first[0] && r.p.x > T.first[0] - 200, `${s}: back on the bank he left, at ${Math.round(r.p.x)}`);
    });
  }
  setDifficulty('normal');
  onToy(() => {
    const T = ringsRow('normal'), root = T.c.row.roots![0], mid = (root.x0 + root.x1) / 2, r = at(mid, 755), hp = r.p.hp;
    run(r, 75, {});
    assert.equal(r.p.hp, hp - 1, 'under him, standing on: a heart');
    assert.ok(r.p.x > root.x0 && r.p.x < root.x1 && !r.died, `he stays on his root, at ${Math.round(r.p.x)}`);
  });
});

test('under him: it rings where he stood, it does not follow his step, and a step aside as the rings begin is enough from anywhere on the root', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = ringsRow(s), root = T.c.row.roots![0], w = piece(at(0)), row = w.rows.findIndex((q) => q.at === 'him');
      for (let x = root.x0 + 20; x <= root.x1 - 20; x += 30) {
        const r = at(x, 755), q = piece(r).now.find((k) => k.row === piece(r).rows[row])!;
        let n = 0;
        while (q.phase !== 'rings' && n++ < 30) r.frame({});
        assert.ok(Math.abs(q.x - r.p.x) < 3, `${s}: rings at ${q.x}, he stands at ${r.p.x}`);
        const x0 = q.x, hp = r.p.hp, d = x0 - root.x0 > root.x1 - x0 ? -1 : 1;
        // (half a second to see it, then the step)
        run(r, 15, {});
        for (let i = 0; i < 40 && Math.abs(r.p.x - x0) < RISERS.spear.half + HIM.half + 8; i++) r.frame(d > 0 ? { right: true } : { left: true });
        run(r, 45, {});
        assert.ok(q.x === x0 || q.since < 0 || q.phase === 'rings', 'it stayed where it rang');
        assert.equal(r.p.hp, hp, `${s}: from ${Math.round(x)} he stepped to ${Math.round(r.p.x)} and was caught`);
      }
    });
  }
});

test('the one that follows him: hit once where he stands, he is left alone there for as long as he stands still; a step, and it rings under him again', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const root = ringsRow(s).c.row.roots![0], r = at((root.x0 + root.x1) / 2), w = piece(r), q = w.now.find((n) => n.row.at === 'him')!, life = () => r.p.hp + 100 * (r.e as unknown as { lives: number }).lives;
      const was = life();
      let n = 0;
      while (r.p.invincibleTimer <= 0.5 && n++ < 400) r.frame({});
      assert.ok(n < 400, `${s}: it had him`);
      run(r, 60, {});
      const now = life();
      assert.equal(now, was - 1, `${s}: one heart`);
      let rang = 0;
      run(r, 1000, {}, () => { if (q.phase === 'rise' || q.phase === 'hang') rang++; });
      assert.ok(life() === now && rang === 0, `${s}: 33 s and nothing more (${rang} frames of it, ${now - life()} lost)`);
      run(r, 8, { right: true });
      n = 0;
      while (q.phase !== 'rings' && n++ < 300) r.frame({});
      assert.ok(n < 300, `${s}: he has moved: it rings again`);
    });
  }
});

test('the rows: every bad row throws, in words; the toy is right on both settings', () => {
  const base = (easy: boolean): { L: DirectLayout; r: { -readonly [K in keyof RingsRow]: RingsRow[K] }; rows: RingsRow[] } => {
    const r: RingsRow = { at: 645, up: 'otter' }, rows = [r];
    void easy;
    return { r, rows, L: { width: 3000, height: 1300, spawn: { x: 100, floor: 770 }, exit: { x: 2800, floor: 770 }, beats: [{ name: 'a', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 600, y: 770 }, { x0: 1500, x1: 3000, y: 770 }],
      water: [{ kind: 'gray', x0: 600, x1: 1500, y: 784, bed: 1050, roots: [{ x0: 690, x1: 840, up: 20 }, { x0: 930, x1: 1080, up: 20 }, { x0: 1170, x1: 1410, up: 20 }] }], rings: rows }] } };
  };
  const build = (f: (q: ReturnType<typeof base>) => void, s: Setting = 'normal') => { const q = base(s === 'easy'); f(q); return () => layDirect(threadFixtureLevel(RINGS_TOY), q.L, s); };
  for (const s of BOTH) assert.doesNotThrow(build(() => {}, s));
  const bad: Array<[RegExp, (q: ReturnType<typeof base>) => void, Setting?]> = [
    [/no picture called 'whale'/, ({ r }) => ((r as { up: string }).up = 'whale')],
    [/there is no gray water wide enough for it to come up through/, ({ r }) => (r.at = 400)],
    [/there is no gray water wide enough/, ({ r }) => (r.at = 610)],
    [/leaves 0\.48 s of quiet water after it, under 0\.9: no time to cross/, ({ r }) => (r.every = 2.5)],
    [/rings for 0\.5 s/, ({ r }) => (r.rings = 0.5)],
    [/it starts from 100 px off: 230 to 900/, ({ r }) => (r.from = 100)],
    [/hangs 40 px over the water/, ({ r }) => (r.high = 40)],
    [/two warnings on one spot, at x 885 and 900, start 0\.6 s apart: 1\.2 s or more on Normal/, ({ r }) => { r.at = [885, 900]; r.turn = 0.6; }],
    [/two warnings on one spot, at x 885 and 900, start 1\.95 s apart: 2 s or more on Easy/, ({ r }) => { r.at = [885, 900]; r.turn = 1.5; }, 'easy'],
    [/comes on the spot of the rings at x 645 \(otter\): two warnings on one spot, on beats of their own/, ({ rows }) => rows.push({ at: 650, up: 'spear' })],
    [/can come on the spot of the rings at x 645/, ({ rows }) => rows.push({ at: 'him', x0: 660, x1: 1000, up: 'spear' })],
    [/say where it follows him/, ({ r }) => (r.at = 'him')],
    [/no root in the gray there to stand on/, ({ r }) => { r.at = 'him'; r.x0 = 610; r.x1 = 680; }],
    [/the root at x 930 is 100 px wide, under 138: nowhere on it to step out of the way/, ({ L, r }) => { r.at = 'him'; r.up = 'fish'; r.x0 = 900; r.x1 = 1100; (L.beats[0].water![0].roots as Array<{ x0: number; x1: number; up: number }>)[1].x1 = 1030; }],
    [/no safe dry place to read it from inside 440 by 450 px/, ({ L, r }) => { r.at = 1120; r.high = 300; (L.beats[0].water![0] as { roots?: unknown }).roots = []; }],
    [/its root at x 610 is not in it, 40 px or more/, ({ L }) => { L.beats[0].water![0].roots = [{ x0: 610, x1: 800, up: 20 }]; }],
    [/its root at x 690 is 200 px over the water: 14 to 190/, ({ L }) => { L.beats[0].water![0].roots = [{ x0: 690, x1: 840, up: 200 }]; }],
  ];
  for (const [words, f, s] of bad) assert.throws(build(f, s), words);
  // (the same two, far enough apart in time, are right; and Easy asks for more than Normal)
  assert.doesNotThrow(build(({ r }) => { r.at = [885, 900]; r.turn = 1.5; }));
  assert.ok(APART.easy > APART.normal);
  // (over plain gray a root may stand on long legs, and they reach down into the water at every width a level may lay; where a light lets him swim, no higher than he climbs out)
  const tall = (lit: boolean) => ({ L }: ReturnType<typeof base>) => { const w = L.beats[0].water![0] as { roots?: unknown; lights?: unknown }; w.roots = [{ x0: 690, x1: 840, up: 180 }, { x0: 930, x1: 1080, up: 20 }, { x0: 1170, x1: 1410, up: 20 }]; if (lit) w.lights = [{ id: 'a', x: 1000, r: 200, from: 'none' }]; };
  assert.doesNotThrow(build(tall(false)));
  assert.throws(build(tall(true)), /its root at x 690 is 180 px over the water: 14 to 70/);
  for (let w = 90; w <= 600; w += 5) for (const l of rootLook(0, w, 0, 0, ROOT_TALL)) assert.ok(setPlace(l.set!, l.x, l.y, l.w, l.over!, l.flip).foot >= ROOT_TALL + 24, `${w} wide: its legs end over the water`);
  for (const s of BOTH) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(RINGS_TOY), ringsToyLayout(s), s)).errors, [], s); }
});

test('in a herd\'s gap it goes along with the backs, comes up where the gap is, and a back going down calls it off before it is up, never after', () => {
  const withRings = (herd: number) => (s: Setting): DirectLayout => {
    const L = herdToyLayout(s), T = herdRow(s), b = L.beats[2];
    b.rings = [{ at: 'herd', herd, x0: T.h0 + 40, x1: T.plan.x1 - 40, up: 'otter' }];
    return L;
  };
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = herdRow(s), r = at(T.h0 - 50), w = piece(r), q = w.now[0], host = (r.e as unknown as { pieceHost: { herdGap(k: number): number | null } }).pieceHost, real = host.herdGap(1);
      // (the herd lies waiting: its last line is not swimming, there is no gap to come up in)
      assert.equal(real, null);
      run(r, 60, {});
      assert.ok(Number.isNaN(w.clock[0]) && q.phase === 'quiet', 'no gap: nothing');
      let gap: number | null = T.h0 + 70;
      host.herdGap = (k) => (assert.equal(k, 1), gap);
      const step = (until: RingsPhase) => { let n = 0; while ((q.phase as RingsPhase) !== until && n++ < 300) { r.frame({}); if (gap !== null) gap += 1; } assert.equal(q.phase, until); };
      step('rings');
      const x0 = q.x;
      run(r, 10, {}, () => { gap! += 1; });
      assert.ok((q.phase as RingsPhase) === 'rings' && Math.abs(q.x - x0 - 10) < 2, `${s}: the rings go along with the gap, ${q.x - x0} px`);
      // (a back goes down as it rings: called off, all of it, and it rings afresh when both are there again)
      gap = null;
      const phases = new Set<string>();
      run(r, 90, {}, () => { phases.add(q.phase); });
      assert.deepEqual([...phases], ['quiet'], 'called off');
      gap = T.h0 + 80;
      step('rings');
      step('hang');
      // (once it is up a back going down changes nothing: it hangs there and goes back under where it is)
      gap = null;
      const up = q.x;
      let n = 0;
      while ((q.phase as RingsPhase) === 'hang' && n++ < 200) r.frame({});
      assert.ok((q.phase as RingsPhase) === 'drop' && q.x === up, `${s}: ${q.phase} at ${q.x - up}`);
      run(r, 90, {});
      assert.ok(q.phase === 'quiet' && Number.isNaN(w.clock[0]));
      // (outside its x0-x1 there is nothing either)
      gap = T.plan.x1 + 500;
      run(r, 90, {});
      assert.equal(q.phase, 'quiet');
    }, withRings(1));
  }
  const cfg = threadFixtureLevel(RINGS_TOY), bad = (f: (q: { at: unknown; herd?: number; x0?: number; x1?: number }) => void) => () => { const L = withRings(1)('normal'); f(L.beats[2].rings![0] as never); layDirect(cfg, L, 'normal'); };
  assert.throws(bad((q) => { q.herd = 2; }), /the rings in the herd's gap \(otter, .*the level has 2 herds/);
  assert.throws(bad((q) => { q.x1! += 400; }), /not all in one gray water/);
  assert.throws(bad((q) => { delete q.x0; }), /say where it follows him/);
});

test('the piranha comes in the fish\'s place: the same rows, times and height, caught by it as by the fish', () => {
  setDifficulty('normal');
  const other = (s: Setting): DirectLayout => { const L = ringsToyLayout(s); for (const b of L.beats) if (b.rings) b.rings = b.rings.map((q) => (q.up === 'fish' ? { ...q, up: 'piranha' } : q)); return L; };
  assert.equal(RISERS.piranha.high, RISERS.fish.high);
  onToy(() => {
    const T = ringsRow('normal'), x = T.first[0] + T.g / 2, r = at(T.first[0] - 110), q = piece(r).now[0];
    assert.equal(q.row.up, 'piranha');
    let n = 0;
    while (q.phase !== 'hang' && n++ < 200) r.frame({});
    assert.ok(q.top >= RISERS.piranha.high - 1);
    put(r, x, q.y - 120);
    const hp = r.p.hp;
    run(r, 40, {});
    assert.ok(r.p.hp < hp, 'it has him');
  }, other);
});

test('its times: never out of the water without its rings, whatever the row says', () => {
  for (const easy of [false, true]) for (const row of [{ at: 1, up: 'fish' }, { at: [1, 200, 400], up: 'otter', every: 3.6 }, { at: 'him', x0: 0, x1: 9, up: 'spear', rings: 0.8, every: 2.9 }] as RingsRow[]) {
    const t = ringsTimes(row, easy);
    for (let s = -0.5; s < t.every; s += 1 / 60) { const q = ringsAt(s, t, 170); if (s < t.rings) assert.equal(q.top, 0); if (q.phase === 'hang') assert.ok(q.top >= 170); }
    assert.equal(ringsAt(t.rings + t.up + 0.01, t, 170).phase, 'quiet');
  }
});

test('the bots reach the door hardly ever caught; with the skill off they are caught again and again', () => {
  onToy(() => {
    const go = () => { let caught = 0, back = 0; for (const [bot, s] of [['kid', 'normal'], ['adult', 'normal'], ['middle', 'easy'], ['expert', 'normal']] as const) for (const seed of [1, 2]) { const r = castRun(bot, s, RINGS_TOY, seed, 'touch'); assert.ok(!RINGS_SKILL.on || r.end === 'shrine', `${bot} ${s} ${seed}: ${r.end}`); caught += r.hits; back += r.putBacks?.length ?? 0; } return { caught, back }; };
    const on = go();
    RINGS_SKILL.on = false;
    let off;
    try { off = go(); } finally { RINGS_SKILL.on = true; }
    assert.ok(on.caught + on.back <= 8 && off.caught + off.back >= 2.5 * (on.caught + on.back), `watching ${JSON.stringify(on)}, not watching ${JSON.stringify(off)}`);
  });
});

test('every picture paints, and the live game has none of it', () => {
  const g: object = new Proxy({}, {
    get: () => (...a: unknown[]) => { a.forEach((v) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new TypeError(a.join(', ')); }); },
    set: () => true,
  });
  for (const n of Object.keys(RINGS_FRAMES) as RingsFrame[]) for (let i = 0; i < RINGS_FRAMES[n].n; i++) assert.doesNotThrow(() => paintRings(n, i, g as CanvasRenderingContext2D), n);
  assert.equal(threadFixtureConfig('rings'), null);
  assert.equal(threadFixtureFor(RINGS_TOY), null);
});
