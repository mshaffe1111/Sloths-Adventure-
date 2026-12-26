/**
 * ENG-SPIRECRUMBLE job 1 (spire/ringFall.ts): on a spire a miss off a crumbling run lands on the ring below at no cost, and the crumbling
 * ledges of the ring he fell from are whole again as he lands, so back up the vine he never faces the hole he made. In the real engine on
 * the toy spireCrumbleHarness.ts (the ring-catch toy's spire with 4-9's crumbling run), both settings; the same rows with no spire keep the
 * old rule (a broken one grows back after 30-35 s, off screen: regrow.ts).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { CATCH_ROW, SPIRE_CATCH_TOY, spireCatchSpec } from './direct/spireCatchHarness.ts';
import { CRUMBLE_ROW, crumbleRun, spireCrumbleLayout } from './direct/spireCrumbleHarness.ts';
import { ringAt, ringFallWhole } from './spire/ringFall.ts';
import type { Platform } from './types.ts';

type S = 'normal' | 'easy';
const Y1 = CATCH_ROW.foot - CATCH_ROW.ringH, Y2 = CATCH_ROW.foot - 2 * CATCH_ROW.ringH;

function onToy<T>(s: S, flat: boolean, fn: (make: () => RealPlay) => T): T {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_CATCH_TOY] = { id: SPIRE_CATCH_TOY, layouts: [{ normal: spireCrumbleLayout('normal', flat), easy: spireCrumbleLayout('easy', flat) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_CATCH_TOY), () => fn(() => new RealPlay(SPIRE_CATCH_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[SPIRE_CATCH_TOY];
    setDifficulty('normal');
  }
}

interface Story { fell: string; atLanding: string; back: string; tBack: number; vine: number; landedY: number; died: boolean; onAsWhole: string[] }

/** he stands on the run's third ledge till it breaks, lands on ring 1, walks back to the back-up vine, climbs it, walks to the run's edge:
 *  the run's ledges (o whole, X broken) as he fell, as he landed, and when he is back at the run's edge */
function story(r: RealPlay): Story {
  const run = crumbleRun();
  const L = () => r.platforms.filter((p) => p.type === 'fragile' && p.y === Y2).sort((a, b) => a.x - b.x);
  const look = () => L().map((p) => (p.broken ? 'X' : 'o')).join('');
  assert.equal(L().length, CRUMBLE_ROW.n, 'the run is laid');
  const onAsWhole: string[] = [];
  let was = L().map((p) => !!p.broken);
  const step = (pad: Parameters<RealPlay['frame']>[0]) => {
    r.frame(pad);
    // (he is never on, or inside, a ledge in the frame it comes whole)
    L().forEach((p, i) => {
      if (was[i] && !p.broken && r.p.x + 20 > p.x && r.p.x - 20 < p.x + p.width && r.p.y > p.y - 70 && r.p.y < p.y + p.height + 10) onAsWhole.push(`ledge ${i} at x ${p.x}: he is at ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`);
    });
    was = L().map((p) => !!p.broken);
  };
  const third = L()[2];
  r.stand(third.x + third.width / 2, Y2);
  let t = 0, fell = '';
  while (t < 4 && !(r.p.grounded && Math.abs(r.p.y - Y1) < 2)) {
    step({});
    t += 1 / 30;
    if (!fell && !r.p.grounded && r.p.y > Y2 + 4) fell = look();
  }
  const landedY = r.p.y, atLanding = look();
  const vine = r.vines.filter((v) => v.x < run.x0).sort((a, b) => b.x - a.x)[0];
  let w = 0;
  while (r.p.x > vine.x + 4 && w < 10) { step({ left: true }); w += 1 / 30; }
  let up = 0;
  while (!(r.p.grounded && Math.abs(r.p.y - Y2) < 2) && up < 10) { step({ up: true }); up += 1 / 30; }
  let w2 = 0;
  while (r.p.x < run.x0 - 20 && w2 < 10) { step({ right: true }); w2 += 1 / 30; }
  assert.ok(r.p.grounded && Math.abs(r.p.y - Y2) < 2, `back on ring 2 (feet ${r.p.y})`);
  return { fell, atLanding, back: look(), tBack: +(t + w + up + w2).toFixed(1), vine: vine.x, landedY, died: r.died, onAsWhole };
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a miss off the spire's crumbling run lands on ring 1, and the ledges he broke are whole as he lands, whole when he is back`, () => {
    const st = onToy(s, false, (make) => story(make()));
    console.log(`# ${s} spire: fell ${st.fell}, landed y ${st.landedY} (ring 1 ${Y1}) ${st.atLanding}, back at the run's edge after ${st.tBack} s: ${st.back}`);
    assert.equal(st.died, false);
    assert.equal(st.landedY, Y1, 'caught by ring 1');
    assert.match(st.fell, /X/, 'the ledge broke under him');
    assert.equal(st.atLanding, 'ooooo', 'whole as he lands');
    assert.equal(st.back, 'ooooo', 'whole when he is back');
    assert.deepEqual(st.onAsWhole, [], 'never on a ledge as it comes whole');
  });
}

test('a stage with no spire: nothing runs (the same rows laid flat keep the old rule: the broken ledge waits regrow.ts\'s 30-35 s off screen)', () => {
  const st = onToy('normal', true, (make) => story(make()));
  console.log(`# flat: fell ${st.fell}, landed ${st.atLanding}, back after ${st.tBack} s: ${st.back}`);
  assert.equal(st.landedY, Y1);
  assert.match(st.atLanding, /X/);
  assert.match(st.back, /X/);
});

test('ringFallWhole: only a landing on a lower ring; the rings from his down to the one over the landing; never a ledge round him', () => {
  const s = spireCatchSpec();
  const y = (k: number) => CATCH_ROW.foot - k * CATCH_ROW.ringH;
  let id = 0;
  const led = (k: number, x: number, broken = true): Platform => ({ id: id++, x, y: y(k), width: 110, height: 20, type: 'fragile', broken, regrowAt: 99, fragileTimer: broken ? undefined : 0.4 });
  const mk = () => [led(3, 0), led(2, 0), led(2, 400, false), led(1, 0), led(2, 800), { ...led(2, 1200), type: 'solid' as const }];
  const hero = { x: 2000, y: y(1) };
  assert.equal(ringAt(s, y(2)), 2);
  assert.equal(ringAt(s, y(2) + 5), null);
  // (no ring stood on yet, the same ring, a higher ring, a floor off the grid: nothing)
  for (const [from, land] of [[null, y(1)], [y(2), y(2)], [y(1), y(2)], [y(2), y(1) + 5]] as const) {
    const P = mk();
    assert.deepEqual(ringFallWhole(s, from, land, P, hero), []);
    assert.equal(P.filter((p) => p.broken).length, 5, `${from} -> ${land}: nothing changed`);
  }
  // (ring 2 to ring 1: ring 2's crumbling ledges whole, timers and regrow cleared; ring 3 and ring 1 as they were; a solid one untouched)
  let P = mk();
  const back = ringFallWhole(s, y(2), y(1), P, hero);
  assert.deepEqual(back.map((p) => p.id), [P[1].id, P[4].id], 'the two broken ones on ring 2 are named');
  assert.deepEqual(P.map((p) => !!p.broken), [true, false, false, true, false, true]);
  assert.equal(P[2].fragileTimer, undefined);
  assert.equal(P[1].regrowAt, undefined);
  // (ring 3 to ring 1: rings 3 and 2)
  P = mk();
  ringFallWhole(s, y(3), y(1), P, hero);
  assert.deepEqual(P.map((p) => !!p.broken), [false, false, false, true, false, true]);
  // (the guard: a ledge his body overlaps is left as it is)
  P = mk();
  ringFallWhole(s, y(2), y(1), P, { x: 850, y: y(2) + 20 });
  assert.equal(P[4].broken, true, 'the ledge round him stays');
  assert.equal(P[1].broken, false);
});
