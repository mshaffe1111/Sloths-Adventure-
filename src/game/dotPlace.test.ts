/**
 * DOT'S PLACE (dotPlace.ts, pieces/dotPlacePiece.ts) and THE JACKFRUIT (jackfruit.ts, pieces/jackfruitPiece.ts); ENG-W6MUD, on the real engine and
 * their toy (6-91):
 *   how near      nine feet is nine feet, and his ear his ear, as he walks, hops and turns; whole in the picture; never on him
 *   she goes first  she lands, waits as long as he takes, flies on when he is there, and not from the last one; put back, he finds her at the next one
 *   gone          no Dot at all, the guide's neither; off every row she is the guide's as ever
 *   over water    she keeps dry: over the water's line as he swims and dives, and at a rock's edge till he is out from under it
 *   her seat      she sits in her one place; asleep once its moment has come; he comes, she wakes, once, and says so (DOT_WAKES)
 *   off danger    never on what may hurt him, or its warning
 *   a lump        a scoop of mud comes at her and she ducks it (6-90)
 *   the jackfruit once up as he steps on its root; down only as he comes, whistling first, never on him; no heart in it
 *   the rows      dotFaults and jackFaults throw on each bad row, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { DOT_PLACE_TOY, dotPlaceRow, dotPlaceToyLayout } from './direct/dotPlaceHarness.ts';
import { SOFT_MUD_ROW, SOFT_MUD_TOY, softMudToyLayout } from './direct/softMudHarness.ts';
import { besideHim, DOT_WAKES, hitsBox, himBox, NEAR, nextFor, OVER_WATER, roofed, WAKES, type DotRow } from './dotPlace.ts';
import { BELL_RANG } from './lunchBell.ts';
import { JACK, JACK_DOWN, JACK_UP, type JackRow } from './jackfruit.ts';
import { offLight } from './dotLight.ts';
import type { DotPlacePiece } from './pieces/dotPlacePiece.ts';
import type { JackfruitPiece } from './pieces/jackfruitPiece.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import type { MudPiece } from './pieces/mudPiece.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const, LAND = 770;
function onToy<R>(fn: () => R, id = DOT_PLACE_TOY, layout: (s: Setting) => DirectLayout = dotPlaceToyLayout): R {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
interface Eng { pieces: StagePiece[]; moments: string[]; pieceHost: PieceHost; respawnAtCheckpoint(why: string): void; checkpoint: { x: number; y: number }; gameTime: number }
const eng = (r: RealPlay) => r.e as unknown as Eng;
const dotOf = (r: RealPlay) => eng(r).pieces.find((q) => q.kind === 'dotPlace') as unknown as DotPlacePiece;
const jackOf = (r: RealPlay) => eng(r).pieces.find((q) => q.kind === 'jackfruit') as unknown as JackfruitPiece;
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
function put(r: RealPlay, x: number, y = LAND - 2) { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.invincibleTimer = 0; run(r, 6, {}); }
function at(x: number, y = LAND - 2, id = DOT_PLACE_TOY): RealPlay { const r = new RealPlay(id, 1); r.safe = false; put(r, x, y); return r; }

test('nine feet is nine feet, back or up, and his ear his ear; whole in the picture and never on him, as he walks, hops and turns', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = dotPlaceRow('normal');
    for (const [x, near] of [[300, NEAR.feet], [T.ear + 120, NEAR.ear]] as const) {
      const r = at(x), d = dotOf(r), v = { x: 0, w: 0 }, cam = (r.e as unknown as { camera: { x: number; viewportWidth: number } }).camera, frame = r.frame.bind(r);
      // (headless the camera does not follow him: an upright phone's picture of him, kept by hand)
      r.frame = (pad?: Pad) => { cam.x = v.x = r.p.x - 150; cam.viewportWidth = 480; v.w = 480 / eng(r).pieceHost.view.zoom; frame(pad); };
      const seen = () => {
        assert.equal(d.mode, 'beside');
        assert.ok(d.x > v.x + 20 && d.x < v.x + v.w - 20, `out of the picture: ${d.x - v.x}`);
        assert.ok(!hitsBox(d.x, d.y, { ...himBox(r.p.x, r.p.y), x0: r.p.x - 14, x1: r.p.x + 14, y0: r.p.y - 84 }), `on him: she ${Math.round(d.x - r.p.x)}, ${Math.round(d.y - r.p.y)}`);
      };
      run(r, 60, {});
      const far = () => Math.hypot(d.x - r.p.x, near === NEAR.ear ? 0 : d.y - r.p.y);
      assert.ok(Math.abs(far() - near) < 26, `${near}: she is ${Math.round(far())} off`);
      run(r, 45, { right: true }, seen);
      run(r, 1, { press: true, jump: true, right: true }, seen); run(r, 30, { jump: true, right: true }, seen);
      run(r, 45, { left: true }, seen);
      run(r, 60, {}, seen);
      assert.ok(Math.abs(far() - near) < 26, `${near}, after all that: she is ${Math.round(far())} off`);
      // (behind him: at his ear, behind his head)
      if (near === NEAR.ear) assert.ok((d.x - r.p.x) * r.p.facing < 0, 'behind his head');
      const out = offLight();
      d.dotLight(eng(r).pieceHost, out);
      assert.ok(out.on && out.held && out.x === d.x, 'the guide draws no second one, and speaks from where she is');
    }
  });
});

test('she goes first: lands, waits as long as he takes, flies on when he is there; at the last one she does not fly on', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = dotPlaceRow(s), r = at(T.first + 20), d = dotOf(r), all = [{ x: T.gray.x0 - 40, floor: LAND }, ...T.spots];
      run(r, 60, {});
      assert.ok(d.mode === 'sit' && d.at === 0 && Math.abs(d.x - all[0].x) < 1);
      run(r, 30 * 20, {});
      assert.ok(d.mode === 'sit' && d.at === 0, 'twenty seconds: she waits');
      for (let k = 0; k < all.length; k++) {
        put(r, all[k].x, all[k].floor - 2);
        run(r, 45, {});
        const want = Math.min(k + 1, all.length - 1);
        assert.ok(d.mode === 'sit' && d.at === want, `${s}: him at ${k}, she at ${d.at} (${d.mode}), wanted ${want}`);
        assert.ok(!hitsBox(d.x, d.y, { ...himBox(r.p.x, r.p.y), x0: r.p.x - 28, x1: r.p.x + 28 }), `${s}: on him at ${k}`);
        run(r, 90, {});
        assert.equal(d.at, want, 'and waits');
      }
      run(r, 30 * 12, {});
      assert.ok(d.mode === 'sit' && d.at === all.length - 1, 'on the last one she stays');
      // he has gone past two at once: she is not left behind
      const q = at(T.first + 20), e = dotOf(q);
      run(q, 60, {});
      put(q, all[3].x, all[3].floor - 2); run(q, 45, {});
      assert.equal(e.at, 4);
      // he comes down on the far bank, short of her last place and past all the others: she comes on
      put(q, T.gray.x1 + 4); run(q, 45, {});
      assert.equal(e.at, all.length - 1, 'not left behind on a root');
      // put back to the flag: she is at the next place on from there
      eng(q).respawnAtCheckpoint('hurt');
      run(q, 120, {});
      assert.ok(e.at <= 1 && e.mode === 'sit', `put back at ${Math.round(q.p.x)} he finds her at ${e.at}`);
    });
  }
  assert.equal(nextFor([{ x: 0, floor: 0 }, { x: 200, floor: 0 }, { x: 400, floor: -80 }], 210, 4), 2);
  assert.equal(nextFor([{ x: 0, floor: 0 }, { x: 200, floor: 0 }, { x: 400, floor: -80 }], 90, 0), 1);
  assert.equal(nextFor([{ x: 0, floor: 0 }, { x: 200, floor: 0 }], 500, 0), 1);
});

test('gone is gone, the guide\'s Dot too; off every row she is the guide\'s as ever', () => {
  setDifficulty('normal');
  onToy(() => {
    const T = dotPlaceRow('normal'), r = at(T.gone + 200), d = dotOf(r), out = offLight();
    run(r, 60, {});
    d.dotLight(eng(r).pieceHost, out);
    assert.ok(d.mode === 'off' && out.on && out.held && Number.isNaN(out.x));
  });
  const L = (s: Setting): DirectLayout => { const q = dotPlaceToyLayout(s); q.beats.forEach((b, i) => { if (i) { delete b.dot; if (b.says?.[0]?.on === DOT_WAKES) delete b.says; } }); return q; };
  onToy(() => {
    const r = at(1300), d = dotOf(r), out = offLight();
    run(r, 60, {});
    d.dotLight(eng(r).pieceHost, out);
    assert.ok(d.mode === 'off' && !out.on, 'no row here: nothing said about her');
    put(r, 600); run(r, 60, {});
    assert.equal(d.mode, 'beside');
    put(r, 1300); run(r, 60, {});
    assert.equal(d.mode, 'off', 'and she flies off as he leaves the stretch');
  }, DOT_PLACE_TOY, L);
});

test('over the water: he swims and dives, and she keeps dry above its line; tall rock down into it, and she waits at the edge till he is out; a low root she flies over', () => {
  for (const s of BOTH) for (const up of [22, 140, 344]) {
    setDifficulty(s);
    onToy(() => {
      const T = dotPlaceRow(s, up), top = LAND + 14, tall = up > 200, r = at(T.pool.x0 - 120), d = dotOf(r), cam = (r.e as unknown as { camera: { x: number; y: number } }).camera, frame = r.frame.bind(r);
      let swam = 0, deep = 0, waits = 0, over = 0, on = 0, was = NaN;
      r.frame = (pad?: Pad) => { cam.x = r.p.x - 200; frame(pad); };
      const look = () => {
        assert.equal(d.mode, 'beside');
        const wet = d.x >= T.pool.x0 && d.x < T.pool.x1;
        if (wet) assert.ok(d.y <= top - OVER_WATER + 9, `${s}: in the water, ${Math.round(d.y - top)} from its top at ${Math.round(d.x - T.pool.x0)}`);
        if (!r.p.swim) return;
        swam++;
        if (r.p.y > top + 150) { deep++; if (Math.abs(d.x - r.p.x) < 260) over++; }
        // (he is under the rock: she is outside it, and stays where she is)
        if (tall && r.p.x > T.rock.x0 && r.p.x < T.rock.x1) { assert.ok(!roofed(d.x, top, r.e.platforms), `${s}: she is in the rock at ${Math.round(d.x - T.rock.x0)}`); if (Math.abs(d.x - was) < 0.5) waits++; }
        if (!tall && d.x > T.rock.x0 + 24 && d.x < T.rock.x1 - 24) { on++; assert.ok(d.y < top - up - 10, `${s}: in the root (${up}), ${Math.round(d.y - top + up)} from its top`); }
        was = d.x;
      };
      run(r, 60, {}); run(r, 40, { right: true }, look);
      assert.ok(r.p.swim, 'he swims');
      run(r, 45, { down: true }, look);
      for (let i = 0; i < 400 && r.p.x < T.rock.x1 + 160; i++) run(r, 1, { right: true, down: true }, look);
      assert.ok(r.p.x > T.rock.x1 + 100, `${s}: he is through under the rock (${Math.round(r.p.x - T.rock.x0)})`);
      run(r, 60, {}, look);
      assert.ok(swam > 100 && deep > 60 && over > deep * 0.5 && (tall ? waits > 10 : on > 5), `${up}: swam ${swam}, deep ${deep}, she over him ${over}, waited ${waits}, over the root ${on}`);
      assert.ok(Math.abs(d.x - r.p.x) < 200, `${s}: and she is with him again (${Math.round(d.x - r.p.x)})`);
    }, DOT_PLACE_TOY, (q) => dotPlaceToyLayout(q, up));
  }
});

test('her seat: there from the start; asleep once its moment has come; awake as he comes to her, once, and never without him', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = dotPlaceRow(s), far = T.pool.x1 + 90, r = at(far), d = dotOf(r), e = eng(r) as Eng & { pieceHost: { had?: (n: string) => boolean } };
      let rang = false;
      e.pieceHost.had = (n) => rang && n === BELL_RANG;
      run(r, 100, {});
      assert.ok(d.mode === 'seat' && !d.asleep && Math.abs(d.x - T.seat.x) < 1 && d.face === -1, 'on her seat, awake, looking his way');
      rang = true; run(r, 30, {});
      assert.ok(d.asleep && !e.moments.includes(DOT_WAKES), 'asleep');
      run(r, 30 * 20, {});
      assert.ok(d.asleep, 'and stays so');
      put(r, T.seat.x - WAKES - 20, T.seat.floor); run(r, 20, {});
      assert.ok(d.asleep, 'not yet');
      put(r, T.seat.x - 60, T.seat.floor - 2); run(r, 4, {});
      assert.ok(!d.asleep && e.moments.filter((m) => m === DOT_WAKES).length === 1);
      put(r, far); run(r, 90, {});
      assert.ok(!d.asleep && e.moments.filter((m) => m === DOT_WAKES).length === 1, 'she does not drop off again');
    });
  }
});

test('she is never on what may hurt him, or its warning', () => {
  const view = { x0: 0, y0: 0, x1: 400, y1: 800 }, out = { x: 0, y: 0 };
  for (const near of [NEAR.ear, 150, NEAR.feet]) for (const side of [-1, 1] as const) for (let x = 40; x < 360; x += 20) for (const h of [60, 160, 320]) {
    const b = { x0: x - 40, y0: 600 - h, x1: x + 40, y1: 620 };
    besideHim(200, 600, side, near, view, [], [b], out);
    assert.ok(!hitsBox(out.x, out.y, b), `near ${near}, side ${side}, a danger at ${x}, ${h} high: she is at ${out.x}, ${out.y}`);
  }
});

test('a lump of his mud comes at her, and she ducks; none goes through her, nine feet back or at his ear', () => {
  setDifficulty('normal');
  for (const near of [NEAR.feet, NEAR.ear]) onToy(() => {
    const T = SOFT_MUD_ROW, r = at(T.first.x0 - 60, T.land - 2, SOFT_MUD_TOY), d = dotOf(r), m = eng(r).pieces.find((q) => q.kind === 'mud') as unknown as MudPiece;
    run(r, 60, {});
    let close = 1e9, most = 0;
    run(r, 75, { right: true }, () => {
      const duck = (d as unknown as { ducked(t: number): number }).ducked(eng(r).gameTime);
      most = Math.max(most, duck);
      for (const l of m.lumps) if (l.at >= 0 && l.down < 0) close = Math.min(close, Math.hypot(l.x - d.x, l.y - (d.y + 46 * duck)));
    });
    if (near === NEAR.feet) assert.ok(most > 0.95 && close < 90, `she ducks one that comes at her (${Math.round(close)})`);
    assert.ok(close > 40, `${near}: a lump goes by her ${Math.round(close)} px off`);
  }, SOFT_MUD_TOY, (s) => { const L = softMudToyLayout(s); L.beats[0].dot = [{ x0: 0, x1: 1200, near }]; return L; });
});

test('the jackfruit: up once as he steps on its root; down only as he comes, whistling first, never on him, and no heart in it', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const T = dotPlaceRow(s), r = at(T.jackUp - 200), up = jackOf(r).now.find((j) => j.row.way === 'up')!, down = jackOf(r).now.find((j) => j.row.way === 'down')!, hp = r.p.hp;
      run(r, 90, {});
      assert.ok(Number.isNaN(up.at) && Number.isNaN(down.at), 'nothing before he comes');
      put(r, T.jackUp); run(r, 30, {});
      const t = up.at;
      assert.ok(t > 0 && eng(r).moments.includes(JACK_UP));
      put(r, T.jackUp - 200); put(r, T.jackUp); run(r, 60, {});
      assert.equal(up.at, t, 'once');
      put(r, T.jackDown - JACK.see - 60); run(r, 60, {});
      assert.ok(Number.isNaN(down.at), 'he is not there yet');
      // he comes and stands right where it is to land
      put(r, T.jackDown - 60);
      const t0 = down.at;
      assert.ok(t0 > 0);
      put(r, T.jackDown); let n = 0;
      while (!down.landed && n++ < 200) r.frame({});
      const secs = eng(r).gameTime - t0;
      assert.ok(secs >= JACK.whistle - 0.05 && Math.abs(secs - JACK.whistle * (s === 'easy' ? JACK.easy : 1)) < 0.12, `${s}: it whistled ${secs} s`);
      assert.ok(Math.abs(down.x - r.p.x) >= JACK.clear - 4, `beside him, ${Math.round(down.x - r.p.x)} px`);
      assert.ok(eng(r).moments.includes(JACK_DOWN));
      assert.equal(r.p.hp, hp);
      // running under it all the way
      const q = at(T.jackDown - JACK.see - 40), j = jackOf(q).now.find((k) => k.row.way === 'down')!;
      let x = NaN;
      for (let i = 0; i < 150 && Number.isNaN(x); i++) { q.frame({ right: Math.abs(q.p.x - T.jackDown) > 30 && q.p.x < T.jackDown }); if (j.landed) x = q.p.x; }
      assert.ok(Math.abs(j.x - x) > JACK.clear * 0.6, `he runs up to it: ${Math.round(j.x - x)} px off`);
    });
  }
});

test('a bad row is refused as the level is laid, in words; the toy is right on both settings, and not in the shipped game', () => {
  const lay = (f: (dot: DotRow[], jack: JackRow[], L: DirectLayout) => void) => () => {
    const L = dotPlaceToyLayout('normal');
    for (const b of L.beats) { b.dot = b.dot?.map((d) => ({ ...d, ...(d.first ? { first: d.first.map((q) => ({ ...q })) } : {}) })); b.jackfruit = b.jackfruit?.map((j) => ({ ...j })); }
    f(L.beats.flatMap((b) => b.dot ?? []), L.beats.flatMap((b) => b.jackfruit ?? []), L);
    return layDirect(threadFixtureLevel(DOT_PLACE_TOY), L, 'normal');
  };
  assert.doesNotThrow(lay(() => {}));
  const T = dotPlaceRow('normal');
  const bad: Array<[RegExp, (d: DotRow[], j: JackRow[], L: DirectLayout) => void]> = [
    [/runs out of the level/, (d) => { d[3].x1 = T.width + 10; }],
    [/say near or first/, (d) => { delete d[0].near; }],
    [/say near or first/, (d) => { d[2].near = 100; }],
    [/near 20: 56 to 320/, (d) => { d[0].near = 20; }],
    [/overlaps her place/, (d) => { d[1].x0 -= 50; }],
    [/two places or more/, (d) => { d[2].first = d[2].first!.slice(0, 1); }],
    [/on no firm floor/, (d) => { (d[2].first![1] as { x: number }).x = T.roots[0].x0 + 4; }],
    [/outside the row/, (d) => { d[2].x1 = T.spots[5].x - 10; }],
    [/at the most, or an upright phone/, (d) => { d[2].first = d[2].first!.filter((_q, i) => i !== 2); }],
    [/where something comes up/, (d, _j, L) => { L.beats[2].rings = [{ at: T.spots[1].x, up: 'otter' }]; void d; }],
    [/sleeps only where she sits/, (d) => { d[0].sleeps = BELL_RANG; }],
    [/no moment this level's rows publish/, (d) => { d[5].sleeps = 'nobody:says'; }],
    [/60 to 400/, (d) => { d[5].wakes = 30; }],
    [/she sits at x .* on no firm floor/, (d) => { d[5].sits = { x: T.seat.x, floor: T.seat.floor - 30 }; }],
    [/say near or first or sits/, (d) => { d[5].near = 100; }],
    [/no floor at y/, (_d, j) => { j[0].floor -= 20; }],
    [/through the open sky/, (_d, _j, L) => { L.beats[1].floors!.push({ x0: T.jackUp - 60, x1: T.jackUp + 200, y: LAND - 420, thin: 40 }); }],
    [/its way is 'up' or 'down'/, (_d, j) => { (j[1] as { way: string }).way = 'left'; }],
    [/a joke told once/, (_d, j, L) => { L.beats[1].jackfruit = [j[0], { ...j[0], x: j[0].x + 300 }]; }],
  ];
  for (const [re, f] of bad) assert.throws(lay(f), re, String(re));
  for (const s of BOTH) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(DOT_PLACE_TOY), dotPlaceToyLayout(s), s)).errors, [], s); }
  assert.equal(threadFixtureConfig('dotplace'), null);
  assert.equal(threadFixtureFor(DOT_PLACE_TOY), null);
});
