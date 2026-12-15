/**
 * THE STORM ON LINES (ENG-44A P3; 4-4 "Both Hands": "the chimes swing before each gust; let go with the wind behind and he goes further,
 * into it and he falls short. Holding still on a line through a gust is safe"; the storm toy direct/linesHarness.ts, 4-72), both settings:
 *   - a chime over the white stands on a soldiers' line's end post, at the line's height, and listens to the lane (gustFaults takes a
 *     line's post as a chime's footing: RED on the base, where a chime on no floor is refused);
 *   - in the REAL engine, today's rule held as a guard (engine.ts: windPush is added only in the plain ground/air branch): hanging on a
 *     line through a whole gust his x never moves; on the hanging line his swing through a gust is the calm swing, frame for frame;
 *   - a let-go from the hanging line in a gust flies further with the wind behind him than in the calm, and shorter into it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { CHIME_POST, GUST, gustFaults, layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HANG_DROP } from './rope.ts';
import { inZone, zoneState, type Zone } from './zones.ts';
import { LINES_ROW as T, STORM_ROW as S, STORM_TOY, linesToyLayout, stormToyLayout } from './direct/linesHarness.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];

function play<R>(layout: (s: Setting) => DirectLayout, s: Setting, fn: (r: RealPlay) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[STORM_TOY] = { id: STORM_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(STORM_TOY), () => fn(new RealPlay(STORM_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[STORM_TOY];
    setDifficulty('normal');
  }
}
const lane = (r: RealPlay) => (r.e.currentStage.zones ?? []).find((z: Zone) => z.kind === 'wind') as Zone | undefined;
/** full strength now, with at least `left` s of the gust still to blow */
const fullFor = (z: Zone, t: number, left: number) => zoneState(z, t).phase === 'active' && zoneState(z, t).strength > 0.99 && zoneState(z, t + left).phase === 'active';

test('a chime over the white stands on line A\'s end post, at the line\'s height, and listens to the lane', () => {
  const st = layDirect(threadFixtureLevel(STORM_TOY), stormToyLayout('normal'), 'normal') as ReturnType<typeof layDirect> & { proto: { w4?: { chimes?: Array<{ x: number; y: number; zone: number }> } } };
  const z = (st.zones ?? []).find((q) => q.kind === 'wind')!;
  assert.deepEqual(st.proto.w4?.chimes, [{ x: S.chime, y: T.a.y, zone: st.zones!.indexOf(z) }]);
  const zz = { x0: S.lane.x0, x1: S.lane.x1, baseY: T.mistTop, dir: 1 as const, period: GUST.period, warn: GUST.warn, active: GUST.active, force: GUST.force };
  assert.deepEqual(gustFaults(zz, [S.chime], st.platforms, [{ x: S.chime }]), []);
  assert.match(gustFaults(zz, [S.chime], st.platforms).join(), /on no floor .* and on no line's post/);
  assert.match(gustFaults(zz, [S.chime], st.platforms, [{ x: S.chime + CHIME_POST + 1 }]).join(), /on no line's post/);
});

for (const s of SETTINGS) {
  test(`${s}: hanging on a line through a whole gust, his x never moves`, () => {
    play((q) => stormToyLayout(q), s, (r) => {
      const z = lane(r)!;
      const B = r.ropes.find((q) => q.x0 === T.b.x0)!;
      const x = (S.lane.x0 + S.lane.x1) / 2;
      r.hang(B, x, B.y + HANG_DROP);
      let blown = 0;
      for (let i = 0; i < Math.round(30 * z.period * 1.5); i++) {
        r.frame({});
        assert.ok(r.p.hanging, `still hanging at t ${r.t.toFixed(2)}`);
        assert.equal(Math.round(r.p.x), x, `his x at t ${r.t.toFixed(2)}`);
        if (fullFor(z, r.t, 0) && inZone(z, r.p.x, r.p.y - 30)) blown++;
      }
      assert.ok(blown > 30, `a gust blew over him at full strength (${blown} frames)`);
    });
  });

  test(`${s}: on the hanging line a gust leaves his swing as it is; a let-go in it goes further with the wind behind, shorter into it`, () => {
    /** onto the swing from line A's end (a hop the lines test flies), then `frames` frames on it, a tap at frame `press` (if any), then
     *  20 frames in the air; his x and y each frame */
    const run = (layout: (q: Setting) => DirectLayout, frames: number, press = -1) => play(layout, s, (r) => {
      const A = r.ropes.find((q) => q.x0 === T.a.x0)!;
      r.hang(A, A.x1, A.y + HANG_DROP);
      for (let i = 0; i < 51; i++) r.frame({});
      r.frame({ right: true, press: true, jump: true });
      for (let i = 0; i < 30 && !r.p.isVineSwinging; i++) r.frame({ right: true, jump: i < 8 });
      assert.ok(r.p.isVineSwinging, 'on the hanging line');
      const trace: Array<{ x: number; y: number; t: number; sw: boolean; a: number; w: number }> = [];
      for (let i = 0; i < frames + (press >= 0 ? 20 : 0); i++) {
        r.frame(i === press ? { right: true, press: true } : { right: true });
        trace.push({ x: r.p.x, y: r.p.y, t: r.t, sw: !!r.p.isVineSwinging, a: r.p.swingAngle ?? 0, w: r.p.swingAngularVelocity ?? 0 });
      }
      return { trace, z: lane(r) };
    });
    // the swing through a gust is the calm swing, frame for frame
    const N = Math.round(30 * GUST.period * 3);
    const calm = run(linesToyLayout, N), windy = run((q) => stormToyLayout(q), N);
    const z = windy.z!;
    let full = 0;
    windy.trace.forEach((f, i) => {
      assert.ok(f.sw, `still swinging at frame ${i}`);
      assert.ok(Math.abs(f.x - calm.trace[i].x) < 0.01 && Math.abs(f.y - calm.trace[i].y) < 0.01, `frame ${i}: the windy swing is the calm one`);
      if (fullFor(z, f.t, 0) && inZone(z, f.x, f.y - 30)) full++;
    });
    assert.ok(full > 30, `a gust blew over the swing (${full} frames)`);
    // a let-go on the forward swing, with half a second of full gust still to blow
    const k = windy.trace.findIndex((f, i) => i > 20 && f.w > 0.15 && f.a > 0.05 && fullFor(z, f.t, 0.5));
    assert.ok(k >= 0, 'a forward swing in a full gust');
    const go = (layout: (q: Setting) => DirectLayout) => run(layout, k + 1, k).trace;
    const still = go(linesToyLayout), behind = go((q) => stormToyLayout(q, 1)), into = go((q) => stormToyLayout(q, -1));
    const end = still.length - 1, gain = behind[end].x - still[end].x, loss = still[end].x - into[end].x;
    console.log(`${s}: let-go at frame ${k}: calm x ${still[end].x.toFixed(0)}, wind behind +${gain.toFixed(0)} px, into it -${loss.toFixed(0)} px (20 frames)`);
    assert.ok(gain > 40, `the wind behind carries him further (+${gain.toFixed(0)} px in 20 frames)`);
    assert.ok(loss > 40, `into the wind he falls short (-${loss.toFixed(0)} px in 20 frames)`);
  });
}
