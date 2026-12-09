/**
 * A TRUE NEW PLAYER AT THE CLOSING (ENG-33R; the lead's bar for 3-3, 12-07; Matt on his phone, 10:11 PM: "I can't finish the level.
 * I'm stuck on a wall."). Played in the real engine by every tier bot (firsttimer.ts), Normal and Easy, upright and sideways:
 *   - THE BARE NEW PLAYER (FirstTimer.gaitBare): he holds his way on, and once Dot's card with the rule has been on his screen he stands
 *     ONLY while THE SIGN shows over him (GaitPiece.hush), his stopReact late. No mark, no shadow, no prints, no pace behind a giant,
 *     never its phase. Blocked, he jumps. He reaches the shrine on his own feet: no rescue, no harm, no stuck spot over 15 s, and the
 *     closing never puts him back (the lead's ruling: from its sniff on its feet tread no one; a still player is never trod).
 *   - ONE WHO STOPS (FirstTimer.gaitStopAt): early on the closing's floor, anywhere along it, and against the wall: he stands where he
 *     stopped until he sees the wall broken. The closing comes to him there; no foot comes down on him; he finishes.
 *   - THE PLANT (gait.ts GAIT_PLANT.fixedNose, this file only): the old closing, its stand fixed at its mark. The bare player runs on to
 *     the wall and it never comes to him: he does not finish.
 *   - NEVER STUCK (ENG-33U, every run of this file): no span longer than the guard's bound (gaitCareful.ts stillBound, from the gait's own
 *     numbers: 3-3's closing hold 6 s, its grace 0.5 s and a 0.9 s step, 7.4 s) in which neither he nor any giant near him changed.
 * On the nose toy row (direct/gaitHarness.ts NOSE_LEVEL: no line, so he knows the rule from the start) and on 3-3 itself. The stage is
 * named here (a test of its own level's play); the engine reads none of it.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rearmost, type GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { GAIT_TOY, NOSE, NOSE_LEVEL } from '../../src/game/direct/gaitHarness.ts';
import { withGaitToy } from '../../src/game/direct/gaitPlayHarness.ts';
import { CLOSE, STRETCH } from '../../src/game/direct/level33.ts';
import { GAIT_PLANT, along, stretchLen, towardHim, walkingIn } from '../../src/game/gait.ts';
import { spanLine, stillGuard } from './gaitCareful.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from './firsttimer.ts';

/** every tier, on each setting */
const TIERS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];
const BOTH = (who: FirstTimer): FirstTimer[] => [{ ...who, setting: 'normal' }, { ...who, setting: 'easy' }];
/** the longest he may stand stuck anywhere (s): the lead's bar */
const STUCK_MAX = 15;

/** `still`: feet or a stamp that came down on him at the closing while he STOOD STILL (the bot standing for the sign or at its stop,
 *  at rest on the floor, half a second or more): the bar's "never trod on or stamped in this closing for standing still"; `knocks`:
 *  every put-back at the closing, those of one who walked under its falling feet too */
interface Played { end: string; rescues: number; harms: number; stuck: number; trod: number; still: number; knocks: number; broke: boolean; t: number; waited: string[] }

function run(id: string, who: FirstTimer, portrait: boolean, seed: number, cap: number): Played {
  let piece: GaitPiece | undefined, trodWas = 0, still = 0, stamps = 0, restFor = 0;
  const guard = stillGuard(id);
  const r = firstTimer(id, seed, who, { cap, portrait, onFrame(s: RealPlay, bot: object) {
    piece ??= (s.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
    guard.frame(s, piece);
    const c = piece!.runs.find((q) => !!q.def.closing?.nose)!;
    restFor = (bot as { hiding?: boolean }).hiding && s.p.grounded && Math.abs(s.p.vx) < 5 ? restFor + 1 : 0;
    const rest = restFor >= 15;
    if (c.trod > trodWas && rest) still++;
    if (c.s.stamps > stamps && rest) still++;
    trodWas = c.trod;
    stamps = c.s.stamps;
  } });
  const close = piece!.runs.find((q) => !!q.def.closing?.nose)!;
  return {
    end: r.end, rescues: r.rescues, harms: r.harms.length, stuck: Math.max(0, ...r.stuck.map((q) => q.dur)), trod: close.trod, still,
    knocks: piece!.knocks.filter((k) => k.id === close.def.id).length, broke: close.s.broke, t: r.time, waited: guard.spans().map(spanLine),
  };
}
const toy = (who: FirstTimer, portrait: boolean, seed = 1): Played => withGaitToy(() => run(GAIT_TOY, who, portrait, seed, 240), NOSE_LEVEL);
const l33 = (who: FirstTimer, portrait: boolean, seed = 1): Played => run('3-3', who, portrait, seed, 900);
const fails = (q: Played, still = false): boolean =>
  q.end !== 'shrine' || q.rescues > 0 || q.harms > 0 || q.stuck > STUCK_MAX || !q.broke || q.still > 0 || q.knocks > 0 || q.waited.length > 0;
const line = (name: string, q: Played): string =>
  `${name}: end ${q.end}, rescues ${q.rescues}, harms ${q.harms}, longest stuck ${q.stuck.toFixed(1)} s, wall broken ${q.broke}, feet or a stamp on him standing still ${q.still}, feet on him in all ${q.trod}, put back ${q.knocks}, ${q.t.toFixed(0)} s, never stuck: ${q.waited.join('; ') || 'yes'}`;

test('THE NOSE TOY ROW, the bare new player: every tier, Normal and Easy, upright and sideways, seeds 1-4: the closing comes to him wherever he is, and he reaches the shrine on his own feet (no rescue, no harm, never stuck over 15 s)', () => {
  const bad: string[] = [];
  let n = 0;
  for (const tier of TIERS) for (const who of BOTH(tier)) for (const portrait of [true, false]) for (let seed = 1; seed <= 4; seed++) {
    const q = toy({ ...who, gaitBare: true }, portrait, seed);
    n++;
    if (fails(q)) bad.push(line(`${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'} seed ${seed}`, q));
  }
  console.log(`toy, bare: ${n} runs, ${n - bad.length} clean`);
  assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});

test('THE NOSE TOY ROW, one who STOPS anywhere on the closing\'s floor (from its `from` to the wall\'s face, every 24 px), and stands until he sees the wall broken: it comes to him there, no foot ever comes down on him, and he finishes (ADULT Normal, CHILD Easy, upright and sideways)', () => {
  const bad: string[] = [];
  let n = 0;
  for (const who of [{ ...FT_ADULT, setting: 'normal' as const }, { ...FT_CHILD, setting: 'easy' as const }]) for (const portrait of [true, false]) {
    // (to the wall's face: his middle stands half his width short of it, ~19 px)
    for (let x = NOSE.from + 10; x <= NOSE.wall.x0 - 22; x += 24) {
      const q = toy({ ...who, gaitBare: true, gaitStopAt: x }, portrait);
      n++;
      if (fails(q, true)) bad.push(line(`${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'} stops at ${x}`, q));
    }
  }
  console.log(`toy, stoppers: ${n} runs, ${n - bad.length} clean`);
  assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});

test('3-3, the bare new player: every tier, Normal and Easy, upright and sideways, seeds 1-16: he reaches the shrine on his own feet (no rescue, no harm, never stuck over 15 s), the closing having come to him', () => {
  const bad: string[] = [];
  let n = 0, knocks = 0, slow = 0, still = 0;
  for (const tier of TIERS) for (const who of BOTH(tier)) for (const portrait of [true, false]) for (let seed = 1; seed <= 16; seed++) {
    const q = l33({ ...who, gaitBare: true }, portrait, seed);
    n++;
    knocks += q.knocks;
    still += q.still;
    slow = Math.max(slow, q.stuck);
    if (fails(q)) bad.push(line(`${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'} seed ${seed}`, q));
  }
  console.log(`3-3, bare: ${n} runs, ${n - bad.length} clean; at the closing put back ${knocks} times in all (${still} standing still); longest stuck ${slow.toFixed(1)} s`);
  for (const b of bad.slice(0, 12)) console.log(`  ${b}`);
  assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});

test('3-3, one who STOPS early (between the closing\'s `from` and its old mark) and one who stops AGAINST THE WALL: every tier, Normal and Easy, upright and sideways: it comes to him, no foot on him, and he finishes', () => {
  const bad: string[] = [];
  let n = 0;
  for (const at of [CLOSE.from + 6, CLOSE.wallX - 60]) for (const tier of TIERS) for (const who of BOTH(tier)) for (const portrait of [true, false]) {
    const q = l33({ ...who, gaitBare: true, gaitStopAt: at }, portrait);
    n++;
    if (fails(q, true)) bad.push(line(`${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'} stops at ${at}`, q));
  }
  console.log(`3-3, stoppers: ${n} runs, ${n - bad.length} clean`);
  assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});

test('THE PLANT: the old closing (its stand fixed at its old mark, GAIT_PLANT.fixedNose, this test only): the bare new player runs on to the wall and it never comes to him; no tier finishes clean, on the toy row or on 3-3', () => {
  const clean: string[] = [];
  GAIT_PLANT.fixedNose = true;
  try {
    for (const tier of TIERS) for (const portrait of [true, false]) {
      const who = { ...tier, setting: 'normal' as const, gaitBare: true };
      for (const [where, q] of [['toy', toy(who, portrait)], ['3-3', l33(who, portrait)]] as const) {
        console.log(line(`plant, ${where}, ${who.name} ${portrait ? 'upright' : 'sideways'}`, q));
        if (!fails(q)) clean.push(`${where} ${who.name} ${portrait ? 'upright' : 'sideways'}`);
      }
    }
  } finally { GAIT_PLANT.fixedNose = false; }
  assert.deepEqual(clean, [], 'with its stand fixed, no bare player gets through clean');
});

/** THE QUICK BARE PLAYER (ENG-33V; the lead's page bot reference/handoffs/briefs-1208/eng-33v/bare33.mjs): the bare player with the page
 *  bot's reaction to the sign, 0.25 s, and no thumb lag: he never moves inside a listen, so no stamp ever slows him, and he runs on
 *  ahead of a walking giant. On 0.10.7 he outran body 1 on 3-3 and its next two stretches were never played (88 s to the shrine) */
const QUICK = (who: FirstTimer): FirstTimer => ({ ...who, gaitBare: true, stopReact: 0.25, thumb: [0, 0] });
/** (`hasHalf`: the rhythm stretch, beat 7, whose script breaks once on Normal with its half-step (level33.ts STRETCH.rhythm); the
 *  under stretch shares its script but is too short for the walker to reach its 4th beat, for anyone) */
interface Met { name: string; inside: boolean; walked: boolean; half: boolean; hasHalf: boolean }
function quick(setting: 'normal' | 'easy', portrait: boolean): { r: ReturnType<typeof firstTimer>; met: Met[]; waited: string[] } {
  let piece: GaitPiece | undefined, met: Met[] = [], halves: number[] = [];
  const guard = stillGuard('3-3');
  const r = firstTimer('3-3', 1, QUICK({ ...FT_ADULT, setting }), { cap: 900, portrait, onFrame(s: RealPlay) {
    piece ??= (s.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
    guard.frame(s, piece);
    if (!met.length) {
      met = piece!.runs.map((q, i) => ({ name: `run ${i + 1}`, inside: false, walked: false, half: false, hasHalf: q.def.from === STRETCH.rhythm.from && q.set.beats.some((b) => !!b.half) }));
      halves = piece!.runs.map((q) => q.s.feet - q.s.foot);
    }
    piece!.runs.forEach((q, i) => {
      const a = along(q.def, s.p.x), m = met[i], inside = a >= 0 && a <= stretchLen(q.def);
      if (!inside) { halves[i] = q.s.feet - q.s.foot; return; }
      m.inside = true;
      if (q.s.phase === 'walk' && !walkingIn(q.s)) m.walked = true;
      if (q.s.feet - q.s.foot > halves[i]) m.half = true;
      halves[i] = q.s.feet - q.s.foot;
    });
  } });
  return { r, met, waited: guard.spans().map(spanLine) };
}

test('3-3, THE QUICK BARE PLAYER (ENG-33V: no stretch can be skipped), Normal and Easy, upright and sideways: every giant run is met walking while he is on its stretch, the half-step is played on Normal, he reaches the shrine clean, and it takes him at least 2 minutes', () => {
  const bad: string[] = [];
  for (const setting of ['normal', 'easy'] as const) for (const portrait of [true, false]) {
    const { r, met, waited } = quick(setting, portrait), name = `${setting} ${portrait ? 'upright' : 'sideways'}`;
    const skipped = met.filter((m) => !m.inside || !m.walked).map((m) => m.name);
    const noHalf = met.filter((m) => m.hasHalf && !m.half).map((m) => m.name);
    console.log(`${name}: end ${r.end}, ${r.time.toFixed(1)} s, rescues ${r.rescues}, harms ${r.harms.length}; met walking on its stretch: ${met.map((m) => `${m.name} ${m.walked ? 'yes' : 'NO'}`).join(', ')}; half-step played: ${met.filter((m) => m.hasHalf).map((m) => `${m.name} ${m.half ? 'yes' : 'NO'}`).join(', ') || 'none in the script'}; never stuck: ${waited.join('; ') || 'yes'}`);
    if (skipped.length) bad.push(`${name}: never met walking on its stretch: ${skipped.join(', ')}`);
    if (noHalf.length) bad.push(`${name}: the half-step never played on his stretch: ${noHalf.join(', ')}`);
    if (r.end !== 'shrine' || r.rescues > 0 || r.harms.length > 0) bad.push(`${name}: end ${r.end}, rescues ${r.rescues}, harms ${r.harms.length}`);
    if (r.time < 120) bad.push(`${name}: ${r.time.toFixed(1)} s to the shrine, under 2 minutes`);
    if (waited.length) bad.push(`${name}: stuck: ${waited.join('; ')}`);
  }
  assert.deepEqual(bad, [], `${bad.length} failures`);
});

test('3-3, A THUMB HELD DOWN ALL THE WAY (ENG-33V): held behind a hind leg, a thumb pressed on into it through a stop is heard as a walk is (missed, then stamped back), Normal and Easy, upright and sideways: being held is never a way through its stops', () => {
  const bad: string[] = [];
  for (const setting of ['normal', 'easy'] as const) for (const portrait of [true, false]) {
    let piece: GaitPiece | undefined, heldInStop = 0;
    // (he never stands for the sign: his reaction is longer than the level)
    firstTimer('3-3', 1, { ...FT_ADULT, setting, gaitBare: true, stopReact: 9999, thumb: [0, 0] }, { cap: 60, portrait, onFrame(s: RealPlay) {
      piece ??= (s.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      const r = piece!.runs[0];
      if (r.s.phase === 'stop' && Math.abs(s.p.x - (rearmost(r) - r.def.dir * (0.06 * r.tall + 12))) < 20) heldInStop++;
    } });
    const r = piece!.runs[0], name = `${setting} ${portrait ? 'upright' : 'sideways'}`;
    console.log(`${name}: frames held at its hind leg inside a stop ${heldInStop}; run 1 misses ${r.s.misses}, stamps ${r.s.stamps}, put back ${piece!.knocks.length}`);
    if (heldInStop === 0) bad.push(`${name}: never held at its hind leg in a stop (the flight did not fly it)`);
    if (r.s.stamps === 0 || piece!.knocks.length === 0) bad.push(`${name}: pressed on into its leg through its stops and was never stamped back (misses ${r.s.misses})`);
  }
  assert.deepEqual(bad, [], `${bad.length} failures`);
});

test('3-3, ONE WHO OBEYS IS NEVER TROD (ENG-33V): the bare new player, every tier, Normal and Easy, upright and sideways, seeds 1-4: no foot of a giant walking toward him comes down on him after a stop he stood still through, he having set off after it lifted (on 2cc9209a, the hold alone, 3 feet put the adult back to the under stretch\'s entry 3 times, Easy upright seed 1)', () => {
  const bad: string[] = [];
  let n = 0, all = 0;
  for (const tier of TIERS) for (const who of BOTH(tier)) for (const portrait of [true, false]) for (let seed = 1; seed <= 4; seed++) {
    // (the lead's bar: he stood still through its last stop (GaitState.obeyed) and SET OFF after the foot lifted: he moved since the
    //  foot that came down left its print, or it was raised over him through the stop. One who stands on its print longer than a whole
    //  step while it walks has had its patience (GaitState.paused) and is not waited for longer (ENG-33U))
    let piece: GaitPiece | undefined, obedient = 0;
    const was: number[] = [], lift: string[] = [], setOff: boolean[] = [];
    firstTimer('3-3', seed, { ...who, gaitBare: true }, { cap: 900, portrait, onFrame(s: RealPlay) {
      piece ??= (s.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      piece!.runs.forEach((q, i) => {
        if (q.trod > (was[i] ?? 0) && towardHim(q.def, q.s) && q.s.obeyed !== false && setOff[i] && (q.s.paused ?? 0) < q.set.stepS - 1e-6) obedient++;
        was[i] = q.trod;
        const key = `${q.s.feet}`;
        if (key !== lift[i]) { lift[i] = key; setOff[i] = false; }
        if (Math.abs(s.p.vx) > 20) setOff[i] = true;
      });
    } });
    n++;
    all += piece!.runs.reduce((a, q) => a + q.trod, 0);
    if (obedient) bad.push(`${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'} seed ${seed}: ${obedient} feet on him walking toward him after a stop he stood through, set off after it lifted`);
  }
  console.log(`3-3, bare, seeds 1-4: ${n} runs; feet on him in all ${all}; on one who obeyed, from a giant walking toward him: ${bad.length ? bad.join('; ') : 0}`);
  assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});
