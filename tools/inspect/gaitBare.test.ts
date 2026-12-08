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
import type { GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { GAIT_TOY, NOSE, NOSE_LEVEL } from '../../src/game/direct/gaitHarness.ts';
import { withGaitToy } from '../../src/game/direct/gaitPlayHarness.ts';
import { CLOSE } from '../../src/game/direct/level33.ts';
import { GAIT_PLANT } from '../../src/game/gait.ts';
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
