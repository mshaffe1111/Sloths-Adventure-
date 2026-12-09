/**
 * STEP WHEN IT STEPS (ENG-33B K5; gait.ts): the bots on the walking giant's toy row (src/game/direct/gaitHarness.ts), played in the
 * real engine by the first-timer and every tier bot, Easy and Normal.
 *   - With the skill (firsttimer.ts gaitWait: he moves only while it walks, reading its head a stopReact late; he follows behind it
 *     and stops on the prints it has left, as the frogs do; he keeps off a shadowed print): every bot follows the first giant down its
 *     stretch, passes UNDER the second that walks toward him, stands through the closing's hold, and walks out through the wall its
 *     last stamp broke. No miss, no stamp, no foot on him, no rescue, no harm.
 *   - The listening half REMOVED (noGaitWait, the plant): every bot is stamped back.
 *   - Keeping off a shadowed print REMOVED (noFootDodge, the plant): feet come down on the bots.
 *   - OVER THE SEEDS (ENG-33K): seeds 1-16, every bot, no foot on any (seed 1 alone hid the child's and the kid's under the one that
 *     walks toward him). Standing clear of a print a foot may yet come down on REMOVED (noPrintGap): on the base feet came down on the
 *     child; since ENG-33R a foot that gains no ground waits for him, and none does.
 *   - ACROSS A REST AND A WAKE (ENG-33D, the rest-and-wake row: one body over three stretches): every bot follows it, comes on as it
 *     lies down, waits behind it as it gets up, follows it again and holds still through its closing. The listening half removed: stamped.
 *   - OUT OF THE DARK AND INTO IT (ENG-33J, the dark row: three bodies of one creature): every bot follows the first and lets it walk
 *     off into the dark, passes under the second that comes back out of it, and holds still through the third's closing: never two
 *     giants in his view, none that appears or goes in it. The listening half removed: stamped.
 *   - NOSE TO NOSE (ENG-33I, the nose row: the closing that comes from behind him; ENG-33R: it comes TO HIM): every bot stands where
 *     he is once it is on its way, holds still under its nose when it stands over him, stays as it walks on over him and follows its
 *     prints out. Waiting for it removed (noNoseWait: he runs on to its wall): every bot still gets through clean, it comes to him there.
 *   - THE CAREFUL PLAYER ON 3-3 (ENG-33U; the lead's player on the built page, play33b.mjs: gaitCareful.ts): he moves only while it walks,
 *     stands when it stops, and keeps a pace behind the hind foot of one walking his way. Normal and Easy, sideways and upright, seeds
 *     1-16: he reaches the exit, no foot on him, no put-back, no heart or life lost. On the base (e7924ecf8) Normal froze for good at the
 *     half-step with him at its heel, 6 of 32 runs (gait.ts A FOOT THAT GAINS NO GROUND).
 *   - NEVER STUCK (ENG-33U, every run of this file): no span longer than the guard's bound (gaitCareful.ts stillBound, from the gait's
 *     own numbers) in which neither he nor any giant near him changed.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DARK_LEVEL, GAIT_TOY, NOSE_LEVEL, REST, REST_LEVEL } from '../../src/game/direct/gaitHarness.ts';
import { aheadOf, darkOf, gaitX, noseRoom } from '../../src/game/gait.ts';
import { DARK_PAD, gaitSpan } from '../../src/game/gaitDraw.ts';
import { withGaitToy } from '../../src/game/direct/gaitPlayHarness.ts';
import { has, rearmost, type GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { carefulPlay, spanLine, stillGuard } from './gaitCareful.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, type FirstTimer } from './firsttimer.ts';

const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_CHILD_EASY, FT_MIDDLE, FT_MIDDLE_EASY, FT_EXPERT];

function play(who: FirstTimer, portrait = false, seed = 1) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let moved = 0, stood = 0, onPrint = 0;
    const guard = stillGuard(GAIT_TOY);
    const r = firstTimer(GAIT_TOY, seed, who, { cap: 360, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      guard.frame(sim, piece);
      const walk = piece!.runs[0];
      if (walk.s.phase === 'walk' && sim.p.grounded && Math.abs(sim.p.vx) > 25) moved++;
      // (where he stands through its stops on the stretch he follows it: on a print it has left, as the frogs do?)
      if (walk.s.phase === 'stop' && sim.p.grounded && Math.abs(sim.p.vx) < 5) {
        stood++;
        if (walk.used.some((ux) => Math.abs(ux - sim.p.x) <= 30 && ux < rearmost(walk))) onPrint++;
      }
    } });
    const [walk, under, close] = piece!.runs;
    return { r, walk, under, close: close.s, knocks: piece!.knocks.length, moved, stood, onPrint, still: guard.spans() };
  });
}

test('with the skill every bot steps when it steps, follows behind it and stops on the prints it has left, passes under the one that comes toward him, and holds still through the closing: no miss, no stamp, NO FOOT ON HIM, no rescue, out through the broken wall (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, walk, under, close, knocks, moved, stood, onPrint, still } = play(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual(still.map(spanLine), [], `${name}: never stuck`);
    assert.deepEqual([walk.s.misses + under.s.misses, walk.s.sparedN + under.s.sparedN, walk.s.stamps + under.s.stamps, walk.trod, under.trod, knocks], [0, 0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him following, feet on him under it, knocks`);
    assert.deepEqual([walk.s.phase, under.s.phase], ['rest', 'rest'], `${name}: he reached the end of both stretches`);
    assert.ok(moved > 60, `${name}: he walked while it walked (${moved} frames)`);
    assert.ok(onPrint >= 60 && onPrint <= stood, `${name}: he stood on a print it had left for ${onPrint} of his ${stood} still frames in its stops`);
    assert.equal(close.broke, true, `${name}: he held still through the closing and its stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

/** THE SEEDS (ENG-33K): every test of this file played seed 1, and on seed 1 no foot came down on any bot. On seeds 1-16 feet came
 *  down on the child (Normal: seeds 3, 4, 10 twice, 12, 15) and the kid (Easy: seed 15), all under the one that walks toward him:
 *  his thumb's late lift-off ran him onto a shadowed print he meant to stand short of, and he stood through its stops on prints a
 *  hind foot lands on again. The bot's draws differ by seed (his thumb, his pauses): a skill is proven over the seeds */
const SEEDS = 16;
test(`over the seeds (the toy row, seeds 1-${SEEDS}, every bot): NO FOOT comes down on any bot, following it or under the one that walks toward him; none is heard, none is stamped; every run ends at the shrine`, () => {
  const bad: string[] = [];
  for (const who of BOTS) for (let seed = 1; seed <= SEEDS; seed++) {
    const { r, walk, under, knocks, still } = play(who, false, seed);
    const heard = walk.s.misses + under.s.misses + walk.s.stamps + under.s.stamps;
    if (walk.trod || under.trod || knocks || heard || r.end !== 'shrine' || still.length) bad.push(`${who.name} ${who.setting} seed ${seed}: feet on him following ${walk.trod}, under it ${under.trod}; knocks ${knocks}; heard ${heard}; end ${r.end}; stuck ${still.map(spanLine).join('; ')}`);
  }
  assert.deepEqual(bad, [], `${bad.length} of ${BOTS.length * SEEDS} runs`);
});

test(`standing clear of a print a foot may yet come down on removed (noPrintGap: he comes to a stand wherever he is, on a print as well, and waits out the shadow's own reaction there): on the base (115ed27b1) feet came down on the child (the plant, under the one that walks toward him as it marked time or half-stepped); since ENG-33R A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM (ENG-33U: it does not lift where he could come under it, gait.ts GaitState.still; gaitKeep.test.ts), so with the skill removed none does, on Normal over seeds 1-${SEEDS}`, () => {
  let feet = 0, runs = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const { under } = play({ ...FT_CHILD, noPrintGap: true }, false, seed);
    feet += under.trod;
    if (under.trod) runs++;
  }
  assert.equal(feet, 0, `${feet} feet on ${runs} of ${SEEDS} runs`);
});

test('the listening skill removed (the plant): every bot is stamped back', () => {
  for (const who of BOTS) {
    const { walk, under, knocks } = play({ ...who, noGaitWait: true });
    assert.ok(walk.s.stamps + under.s.stamps >= 1 && knocks >= 1, `${who.name} ${who.setting}: ${walk.s.stamps + under.s.stamps} stamps`);
  }
});

test('keeping off a shadowed print removed (the plant: he ignores the shadow and walks into the next landing): following the one that walks his way NO foot comes down on any bot, since ENG-33V (he keeps a pace behind its hind foot, gaitPiece.ts keepBehind; on the base bdd0b772 6 feet came down on 4 of 7 tiers following it); under the one that walks toward him the skill still bears the weight: feet come down there', () => {
  let under = 0;
  const lines: string[] = [];
  for (const who of BOTS) {
    const r = play({ ...who, noFootDodge: true });
    lines.push(`${who.name} ${who.setting}: following ${r.walk.trod}, under ${r.under.trod}`);
    assert.equal(r.walk.trod, 0, `${who.name} ${who.setting}: feet on him following it, with the dodge removed`);
    under += r.under.trod;
  }
  console.log(lines.join('; '));
  assert.ok(under >= 1, `feet on the bots under the one that walks toward him, with the dodge removed: ${under}`);
});

/** the rest-and-wake row (gaitHarness.ts REST_LEVEL): ONE body that walks, lies down, gets up, walks on and closes */
function playRest(who: FirstTimer, portrait = false) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let notOne = 0, wokeX = NaN, wokeRear = NaN, lay = 0;
    const guard = stillGuard(GAIT_TOY);
    const r = firstTimer(GAIT_TOY, 1, who, { cap: 360, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      guard.frame(sim, piece);
      const [one, two, three] = piece!.runs;
      if (three.s.phase !== 'gone' && piece!.runs.filter((q) => has(q)).length !== 1) notOne++;
      if (one.s.phase === 'settle' || one.s.phase === 'asleep') lay++;
      // (the step its second stretch takes the body: getting up, or, where it had only begun to lie down, walking on at once (gait.ts
      //  GAIT_REST.rise: it gets up from as far down as it got). Read off 'rise' alone, a body that had stood for him on its first stretch
      //  (gait.ts KEEP_IN, ENG-33Q) and so came to its bed as he came up was never seen to get up)
      if (Number.isNaN(wokeX) && two.s.phase !== 'wait') { wokeX = sim.p.x; wokeRear = rearmost(two); }
    } });
    return { r, runs: piece!.runs, knocks: piece!.knocks.length, notOne, wokeX, wokeRear, lay, still: guard.spans() };
  }, REST_LEVEL);
}

test('ACROSS A REST AND A WAKE: every bot follows the one body to its path\'s end, comes on as it lies down, keeps behind it as it gets up, follows it again and holds still through its closing: no miss, no stamp, no foot on him, no rescue, never stuck, out through the wall (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, runs, knocks, notOne, wokeX, wokeRear, lay, still } = playRest(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual(still.map(spanLine), [], `${name}: never stuck`);
    const all = (k: 'misses' | 'sparedN' | 'stamps') => runs.reduce((n, q) => n + q.s[k], 0);
    assert.deepEqual([all('misses'), all('sparedN'), all('stamps'), runs.reduce((n, q) => n + q.trod, 0), knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
    assert.equal(notOne, 0, `${name}: one giant on the screen every frame until it was gone`);
    assert.ok(lay > 0, `${name}: he saw it begin to lie down`);
    assert.ok(wokeX >= REST.two.from && wokeX < wokeRear, `${name}: it got up as he came to its second stretch, and he was behind its feet (he at ${wokeX.toFixed(0)}, its hindmost foot at ${wokeRear})`);
    assert.equal(runs[2].s.broke, true, `${name}: its closing's stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

test('across the rest and the wake with the listening skill removed (the plant): every bot is heard and none gets through clean; all but one tier is stamped back', () => {
  let stamped = 0;
  for (const who of BOTS) {
    const { r, runs, knocks } = playRest({ ...who, noGaitWait: true });
    const misses = runs.reduce((n, q) => n + q.s.misses, 0), stamps = runs.reduce((n, q) => n + q.s.stamps, 0);
    assert.ok(misses >= 2 && (stamps >= 1 || r.rescues >= 1), `${who.name} ${who.setting}: ${misses} misses, ${stamps} stamps, ${r.rescues} rescues`);
    if (stamps >= 1 && knocks >= 1) stamped++;
  }
  assert.ok(stamped >= BOTS.length - 1, `${stamped} of ${BOTS.length} tiers stamped back`);
});

/** the dark row (gaitHarness.ts DARK_LEVEL): ONE creature laid as three bodies; each comes out of the dark and goes back into it */
function playDark(who: FirstTimer, portrait = false) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let most = 0, popped = 0, let1 = 0, faded = 0, had: boolean[] = [];
    const dimWas = [0, 0, 0];
    const shown = [0, 0, 0], span = { x0: 0, x1: 0 };
    const guard = stillGuard(GAIT_TOY);
    const r = firstTimer(GAIT_TOY, 1, who, { cap: 420, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      guard.frame(sim, piece);
      const cam = sim.e.camera as { x: number; viewportWidth: number }, left = cam.x, right = left + cam.viewportWidth;
      // (in his view: any of what is painted of it, its drawn box less the box's pad)
      const at = (q: GaitPiece['runs'][number], lead: number) => { const S = gaitSpan(q.def, q.tall, q.hind, lead, span); return S.x1 - DARK_PAD >= left && S.x0 + DARK_PAD <= right; };
      const runs = piece!.runs, now = runs.map((q) => has(q));
      let n = 0;
      runs.forEach((q, i) => {
        const seen = at(q, gaitX(q.def, q.s));
        if (now[i] && seen) { n++; shown[i]++; }
        // (it appeared, or it went, on this frame with some of it in his view. One the dark has closed over goes in his view, painted
        //  at next to nothing the frame before: no pop)
        if (had.length && had[i] !== now[i] && seen && !(had[i] && dimWas[i] > 0.97)) popped++;
        if (had.length && had[i] && !now[i] && dimWas[i] > 0.97) faded++;
        dimWas[i] = darkOf(q.def, q.set, q.s);
      });
      most = Math.max(most, n);
      had = now;
      // (he lets the first walk off: standing, his stretch behind him, while it is still there)
      if (runs[0].s.phase === 'home' && sim.p.grounded && Math.abs(sim.p.vx) < 5) let1++;
    } });
    return { r, runs: piece!.runs, knocks: piece!.knocks.length, most, popped, shown, let1, faded, still: guard.spans() };
  }, DARK_LEVEL);
}

test('OUT OF THE DARK AND INTO IT: every bot follows the first body and lets it walk off into the dark, passes under the second that comes back out of it, and holds still through the third\'s closing: never two giants in his view, none appears or goes in it, no miss, no stamp, no foot on him, no rescue, never stuck, out through the broken wall (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, runs, knocks, most, popped, shown, let1, still } = playDark(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual(still.map(spanLine), [], `${name}: never stuck`);
    const all = (k: 'misses' | 'sparedN' | 'stamps') => runs.reduce((n, q) => n + q.s[k], 0);
    assert.deepEqual([all('misses'), all('sparedN'), all('stamps'), runs.reduce((n, q) => n + q.trod, 0), knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
    assert.deepEqual([most, popped], [1, 0], `${name}: the most giants in his view on a frame; bodies that appeared or went in it`);
    assert.ok(shown.every((n) => n > 60), `${name}: he saw each of the three (${shown} frames in his view)`);
    assert.ok(let1 > 30, `${name}: he stood and let the first walk off (${let1} frames)`);
    assert.deepEqual([runs[0].s.phase, runs[1].s.phase, runs[2].s.broke], ['gone', 'gone', true], `${name}: the first two gone into the dark, the third's stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

test('out of the dark with the listening skill removed (the plant): every bot is heard, and none gets through clean', () => {
  for (const who of BOTS) {
    const { r, runs } = playDark({ ...who, noGaitWait: true });
    const misses = runs.reduce((n, q) => n + q.s.misses, 0), stamps = runs.reduce((n, q) => n + q.s.stamps, 0);
    assert.ok(misses >= 2 && (stamps >= 1 || r.rescues >= 1), `${who.name} ${who.setting}: ${misses} misses, ${stamps} stamps, ${r.rescues} rescues`);
  }
});

/** the nose row (gaitHarness.ts NOSE_LEVEL): the closing nose to nose, the giant come from behind him */
function playNose(who: FirstTimer, portrait = false) {
  return withGaitToy(() => {
    let piece: GaitPiece | undefined;
    let held = 0, offMark = 0, under = 0, waited = 0;
    const guard = stillGuard(GAIT_TOY);
    const r = firstTimer(GAIT_TOY, 1, who, { cap: 240, portrait, onFrame(sim: RealPlay) {
      piece ??= (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
      guard.frame(sim, piece);
      const g = piece!.runs[0], ph = g.s.phase, room = noseRoom(g.def);
      // (he is still, where he stopped, while it comes to him; through its stand and its sniff he is inside its mark's room; and it
      //  walks on over him)
      if (ph === 'walk' && sim.p.grounded && Math.abs(sim.p.vx) < 5) waited++;
      if (ph === 'stand' || ph === 'sniff') { held++; if (Math.abs(aheadOf(g.def, g.s, sim.p.x)) > room) offMark++; }
      if (ph === 'off' && sim.p.x > rearmost(g) && sim.p.x < gaitX(g.def, g.s)) under++;
    } });
    const g = piece!.runs[0];
    return { r, g, knocks: piece!.knocks.length, held, offMark, under, waited, still: guard.spans() };
  }, NOSE_LEVEL);
}

test('NOSE TO NOSE: every bot stands where he is once it is on its way, and it comes to him; he holds still under its nose through its stand and its sniff, stays as it walks on over him and follows its prints out through the wall its last stamp broke: no miss, no stamp, no foot on him, no rescue, never stuck (Easy and Normal, sideways and upright)', () => {
  for (const portrait of [false, true]) for (const who of BOTS) {
    const { r, g, knocks, held, offMark, under, waited, still } = playNose(who, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual(still.map(spanLine), [], `${name}: never stuck`);
    assert.deepEqual([g.s.misses, g.s.sparedN, g.s.stamps, g.trod, knocks], [0, 0, 0, 0, 0], `${name}: misses, spared, stamps, feet on him, knocks`);
    assert.ok(waited > 60, `${name}: he was still while it came to him (${waited} frames)`);
    assert.ok(held > 100 && offMark === 0, `${name}: through its stand and its sniff he was inside its mark's room (${held} frames, ${offMark} off it)`);
    assert.ok(under > 100, `${name}: it walked on over him (${under} frames between its feet)`);
    assert.equal(g.s.broke, true, `${name}: its last stamp broke the wall`);
    assert.deepEqual([r.end, r.rescues, r.harms.length, r.stuck.length], ['shrine', 0, 0, 0], `${name}: end, rescues, harms, stuck`);
  }
});

test('nose to nose with waiting for it removed (noNoseWait; ENG-33R, on the base the plant: no bot got through clean): he runs on to its wall and is still only where its sign shows, and it comes to him there: every bot gets through clean', () => {
  for (const who of BOTS) for (const portrait of [false, true]) {
    const { r, g, knocks, still } = playNose({ ...who, noNoseWait: true }, portrait);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    assert.deepEqual([r.end, r.rescues, r.stuck.length, g.trod, knocks, g.s.broke], ['shrine', 0, 0, 0, 0, true], `${name}: end, rescues, stuck, feet on him, knocks, wall broken`);
    assert.deepEqual(still.map(spanLine), [], `${name}: never stuck`);
  }
});

/** THE CAREFUL PLAYER (ENG-33U; gaitCareful.ts, the lead's player on the built page): 3-3 itself, the seeds this file plays */
test(`THE CAREFUL PLAYER on 3-3 (he moves only while it walks, stands when it stops, keeps a pace behind the hind foot of one walking his way): Normal and Easy, sideways and upright, seeds 1-${SEEDS}: he reaches the exit; no foot on him, no put-back, no heart or life lost; never stuck (no span over the guard's bound in which neither he nor a giant near him changed)`, () => {
  const bad: string[] = [];
  let n = 0, bound = 0;
  for (const setting of ['normal', 'easy'] as const) for (const portrait of [false, true]) for (let seed = 1; seed <= SEEDS; seed++) {
    const q = carefulPlay('3-3', { setting, portrait, seed, cap: 420, guard: { near: 700 } });
    n++;
    bound = q.bound;
    if (q.end !== 'exit' || q.trod || q.knocks || q.hits || q.deaths || q.still.length) bad.push(`${setting} ${portrait ? 'upright' : 'sideways'} seed ${seed}: end ${q.end} at x ${q.x}, ${q.t} s; feet on him ${q.trod}, put back ${q.knocks}, hearts ${q.hits}, lives ${q.deaths}; stuck ${q.still.map(spanLine).join('; ') || 'never'}`);
  }
  console.log(`careful player, 3-3: ${n} runs, ${n - bad.length} clean (the guard's bound ${bound.toFixed(1)} s)`);
  for (const b of bad) console.log(`  ${b}`);
  assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});
