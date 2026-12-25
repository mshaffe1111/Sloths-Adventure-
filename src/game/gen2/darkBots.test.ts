/**
 * THE BOTS' SKILL FOR THE DARK (ENG-DARK, R-165.449; level.md rule 21: a skill every bot has, with its planted toy): at a rim in the
 * glowworms' dark whose landing is still dark, he stands until it is lit, then goes (firsttimer.ts glowWait; 3-1.md "Stand still, and
 * the glowworms show the way down"). On a REAL row (level.md rule 23): World 3's first stage drafted down (stageTable.ts DRAFT_TABLE
 * '3-1'), the whole bot run in the real engine, the rims he goes over judged by litAhead ('every gap lit 1 s ahead', GAME-MAP B9).
 *   - with the skill: every rim he goes over in the run's first minute was lit 1 s ahead: GREEN;
 *   - the skill REMOVED (noGlowWait, the plant): he walks off into the dark: RED.
 * The listed row is put back to rolling by number before the bots' harness loads (realPlay.ts builds the levels at load), so the bots are
 * imported after it.
 */
import '../headlessDom.ts';
// (3-1 is LISTED: built ROLL BY NUMBER, as the game builds a listed stage off its list and as its draft was built: tools/engine/byNumber.ts,
//  the one helper every listed-3-1 test uses; READY-31-a, R-165.649's release: the draft row is gone, so readyDraft threw)
import { rollByNumber } from '../../../tools/engine/byNumber.ts';
// (the dark's toy row: World 3's manifest frozen, so a test that pins a roll, an x or a y keeps it while 3-1's build grows; darkHarness.ts)
import { onDarkToy } from './darkHarness.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const DRAFT = '3-1';
/** the bot's first minute on the draft's roll 1 (a minute crosses several of its dark rims) */
async function run(noGlowWait: boolean) {
  rollByNumber(DRAFT);
  const { firstTimer, FT_ADULT } = await import('../../../tools/inspect/firsttimer.ts');
  return onDarkToy(() => firstTimer(DRAFT, 1, noGlowWait ? { ...FT_ADULT, noGlowWait } : FT_ADULT, { cap: 60 }));
}

test("the dark's skill: he stands at a dark rim until its landing is lit, then goes: every rim he went over was lit 1 s ahead (GREEN)", async () => {
  const r = await run(false);
  assert.ok(r.dark, 'the drafted 3-1 has a lit dark (FTRun.dark)');
  assert.ok(r.dark.crossed >= 3, `he went over dark rims in his first minute (${r.dark.crossed})`);
  assert.deepEqual(r.dark.unlit, []);
});

test("the dark's skill REMOVED (noGlowWait, rule 21's plant): he walks off into the dark (RED)", async () => {
  const r = await run(true);
  assert.ok(r.dark && r.dark.crossed >= 3, `he went over dark rims (${r.dark?.crossed})`);
  assert.ok(r.dark.unlit.length >= 1, 'a rim gone over with its landing dark');
  assert.match(r.dark.unlit[0], /landing dark|after its light woke/);
});

test("the dark's skill holds a running JUMP too, on a real row: the expert running at a hop rim whose landing is dark goes over nothing dark (GREEN; its plant is the hand-built hop toy's, below)", () => onDarkToy(async () => {
  // (castBots x40 on 653bb970: the expert went over the rim at the right end of a piece with its landing dark, the jump pressed 94 px
  //  out, just past GLOW_NEAR. Boxes 13-15 anchored it on real rows (roll 12, then Easy roll 2); on the going-down lay no real row of
  //  box 12's scan holds that jump planted (box 15: plant 13 MISSED; box 18: Easy 2, Normal 4, 17 and 27 unlit [] planted). A SHAPE
  //  toy on a real rim (ENG-DARK box 18): Normal roll 4's hop rim at (808, 5980), facing right, its landing's light asleep; the expert
  //  is put 150 px before it at 0.5 s, running at it (250 px/s). Unplanted he stops and waits for the light; planted (glowJump not
  //  read) he jumps over it dark)
  // (ENG-31FIX 12-05, FOUND BY ITS SHAPE: the tower's lay moved roll 4 (the head-room rule, the drop column) and its rim at (808, 5980)
  //  is gone. The toy is a PLACE: a hop rim (no drop) whose landing's light is asleep and not yet woken, with 160 px of its own piece
  //  behind it for the run-up. Roll 4 first (its old home), then rolls 1-12 in order; the first such rim is the toy's, either way he
  //  faces. The bar is the old one (nothing gone over dark) and that he DID go over a rim in the run.
  //  NAMED PLAINLY: no plant is live on a real rim of today's lay. With glowJump not read the expert went over NO rim dark on 45 such
  //  rims (rolls 4, 1, 2, 3, 5), nor on 33 with startJump's jumpOver not read as well: put 150 px out at a run he walks on to the rim
  //  and his walking stop (glowWait) holds him. The jump hold is PROVEN on the hand-built hop toy below (hopToy), where a jump is
  //  pressed 100 px out: reference/qa-reports/ENG-31FIX/logs/darkBots-hoprim-search.txt, -search2.txt)
  rollByNumber(DRAFT);
  const { firstTimer, FT_EXPERT } = await import('../../../tools/inspect/firsttimer.ts');
  const { darkRims } = await import('./dark.ts');
  const tried: number[] = [];
  for (const roll of [4, ...Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => n !== 4)]) {
    let rim: ReturnType<typeof darkRims>[number] | undefined, done = false;
    const r = firstTimer(DRAFT, roll, { ...FT_EXPERT, setting: 'normal' }, { cap: 7, onFrame(sim, b) {
      if (done || sim.e.gameTime <= 0.5) return;
      done = true;
      const wake = (sim.e as unknown as { glowWake: Map<number, number> }).glowWake;
      rim = darkRims(sim.stage as never).find((q) => !q.drop && q.light?.sleep && q.light.id !== undefined && !wake.has(q.light.id)
        && (q.dir > 0 ? q.x - q.piece.x : q.piece.x + q.piece.width - q.x) >= 160);
      if (!rim) return;
      (b as { placeAt(x: number, y: number): void }).placeAt(rim.x - rim.dir * 150, rim.y);
      sim.p.facing = rim.dir;
      sim.p.vx = 250 * rim.dir;
    } });
    tried.push(roll);
    if (!rim) continue;
    console.log(`HOP RIM counts: found on Normal roll ${roll} (${tried.length} roll(s) tried): the rim at (${rim.x}, ${Math.round(rim.y)}) facing ${rim.dir > 0 ? 'right' : 'left'}, its light asleep; rims gone over ${r.dark?.crossed}, dark ${r.dark?.unlit.length}`);
    assert.ok(r.dark, 'he was put running at the hop rim');
    assert.ok(r.dark.crossed >= 1, `he went over a rim in the run (${r.dark.crossed})`);
    assert.deepEqual(r.dark.unlit, []);
    return;
  }
  assert.fail(`no Normal roll of ${tried.join(', ')} holds a hop rim with its landing's light asleep and 160 px of run-up on its piece`);
}));

test("the dark's stop FACES the rim: the child's stop, taken facing away 40 px in from a rim, turns him to it and its light wakes (GREEN; planted: the turn removed)", async () => {
  // (castBots x40 on b71163ea, unlit cause 2: the child Normal stood still at x 1014 facing right, 40 px in from the rim at the left end
  //  of 974-1154; the landing's light 357 px behind him, past GLOW_REACH.back, never woke; he waited it out and went over dark at 42.07 s,
  //  then, the give-up kept for the run, over it again at 48.53 s 0.34 s after its light woke. This roll's first 50 s hold that stop)
  // (ENG-DARK box 12: on the final lay every landing's light is within GLOW_REACH.back of a stop, so a stop facing away wakes it and no
  //  run of rolls 1-40 needs the turn; the toy is hand-built: the child on roll 1 stood 40 px in from the draft's first sleeping rim facing
  //  away at 0.5 s, that rim's light held asleep while he faces away from it (a light behind him past his reach, as on b71163ea))
  rollByNumber(DRAFT);
  const { firstTimer, FT_CHILD } = await import('../../../tools/inspect/firsttimer.ts');
  const { darkRims } = await import('./dark.ts');
  let rim: ReturnType<typeof darkRims>[number] | undefined;
  const r = firstTimer(DRAFT, 1, FT_CHILD, { cap: 12, onFrame(sim) {
    if (rim?.light?.id !== undefined && sim.p.facing !== rim.dir) (sim.e as unknown as { glowWake: Map<number, number> }).glowWake.delete(rim.light.id);
    if (rim || sim.e.gameTime <= 0.5) return;
    rim = darkRims(sim.stage as Parameters<typeof darkRims>[0]).find((q) => q.light?.sleep);
    assert.ok(rim, 'the draft has a sleeping rim');
    sim.stand(rim.x - rim.dir * 40, rim.y);
    sim.p.facing = -rim.dir as -1 | 1;
    sim.p.vx = 0;
  } });
  assert.ok(rim && r.dark, 'he was stood at a sleeping rim in the lit dark');
  assert.ok(r.dark.crossed >= 1, `he went over the rim (${r.dark.crossed})`);
  assert.deepEqual(r.dark.unlit, []);
  assert.deepEqual(r.dark.gaveUp, []);
});

/** (ENG-DARK box 14) the draft's first rim in the dark with a glowworm, its light laid ASLEEP for the toy and the bot's rim list re-read:
 *  box 14's lay wakes the landings a run off a rim with no stop comes down near (awakeLights), and that woke roll 1's first sleeping rim
 *  (x 846, y 927, left end of 846-1099), which the give-up and turn-room toys were built on; `undo` puts the lay back */
function asleepRim(sim: { stage: unknown }, b: unknown, darkRims: (st: never) => Array<{ x: number; y: number; dir: -1 | 1; light: { id?: number; sleep?: boolean } | null }>) {
  const rim = darkRims(sim.stage as never).find((q) => q.light?.id !== undefined);
  assert.ok(rim?.light, 'the draft has a rim with a glowworm');
  const was = rim.light.sleep;
  rim.light.sleep = true;
  (b as { glowRims: unknown }).glowRims = null;
  return { rim, undo: () => { rim.light!.sleep = was; } };
}

test("a dark give-up ends with the visit: with the turn removed (noGlowTurn) he waits out the same rim facing away on BOTH visits (GREEN; planted: the give-up kept for the run)", async () => {
  // (the give-up kept for the run, the child's second visit to that rim had no stop at all; ended with the visit, he stops again)
  // (ENG-DARK box 12: on the final lay a stop facing away always wakes its light (every landing's light is within GLOW_REACH.back of a
  //  stop inside GLOW_NEAR), so no run of rolls 1-40 gives up; the toy is hand-built: the child on roll 1 is stood 40 px in from the
  //  draft's first sleeping rim facing away at 0.5 s and again at 12 s, that rim's light held asleep (its wake cleared every frame):
  //  a light that cannot wake, met on two visits)
  rollByNumber(DRAFT);
  const { firstTimer, FT_CHILD } = await import('../../../tools/inspect/firsttimer.ts');
  const { darkRims } = await import('./dark.ts');
  let rim: ReturnType<typeof darkRims>[number] | undefined, stood = 0, undo = () => {};
  const r = firstTimer(DRAFT, 1, { ...FT_CHILD, noGlowTurn: true }, { cap: 20, onFrame(sim, b) {
    if (rim?.light?.id !== undefined) (sim.e as unknown as { glowWake: Map<number, number> }).glowWake.delete(rim.light.id);
    if (stood >= 2 || sim.e.gameTime <= (stood ? 12 : 0.5)) return;
    if (!rim) ({ rim, undo } = asleepRim(sim, b, darkRims as never) as unknown as { rim: ReturnType<typeof darkRims>[number]; undo: () => void });
    assert.ok(rim, 'the draft has a sleeping rim');
    sim.stand(rim.x - rim.dir * 40, rim.y);
    sim.p.facing = -rim.dir as -1 | 1;
    sim.p.vx = 0;
    stood++;
  } });
  undo();
  assert.equal(stood, 2, 'he was stood at the rim twice');
  assert.ok(r.dark, 'the drafted 3-1 has a lit dark (FTRun.dark)');
  const rims = r.dark.gaveUp.map((g) => g.replace(/ at [\d.]+ s$/, ''));
  assert.equal(rims.length, 2, `two waited-out stops: ${JSON.stringify(r.dark.gaveUp)}`);
  assert.equal(rims[0], rims[1], 'both at the same rim, one per visit');
});

test("the dark's stop reads the THUMB: the KID's held steer that carries him toward a dark rim stops him there (GREEN; planted: glowSteer not read)", async () => {
  // (castBots x40 on ef811c2a, unlit cause 3: the KID Normal landed on a piece steering left in the air, meant to stand (intended {}),
  //  and his thumb's late lift-off, re-armed every frame (R-165.59), ran him 90 px left over the dark rim at its left end at 73.90 s with
  //  its landing dark: the route said right, so glowWait never looked left. This roll's first 80 s hold that run, as castBots plays it)
  // (ENG-DARK box 13: on the final lay no run of rolls 1-40 is carried by the thumb at a dark rim his route turns from (plant 16 changed
  //  no run), so the toy is hand-built on the draft's first sleeping rim: the KID on roll 1, its light held asleep until 0.5 s, is stood
  //  200 px in from it and steers at it; at 130 px out he means to stand (intended {}, glowWait read first, as intend reads it) until 4 s,
  //  then his own plan; his late lift-off re-arms every frame and carries him on; planted, it carries him over that rim with its landing dark)
  rollByNumber(DRAFT);
  const { firstTimer, FT_KID } = await import('../../../tools/inspect/firsttimer.ts');
  const { darkRims } = await import('./dark.ts');
  type Bot = { sim: { p: { x: number } }; intend(): object; glowWait(d: number): object | null };
  let rim: ReturnType<typeof darkRims>[number] | undefined, stood = false, meant = -1;
  const r = firstTimer(DRAFT, 1, { ...FT_KID, setting: 'normal' }, { cap: 12, dotSetting: true, onFrame(sim, b) {
    rim ??= darkRims(sim.stage as Parameters<typeof darkRims>[0]).find((q) => q.light?.sleep);
    assert.ok(rim?.light?.id !== undefined, 'the draft has a sleeping rim');
    if (!stood) (sim.e as unknown as { glowWake: Map<number, number> }).glowWake.delete(rim.light.id);
    if (stood || sim.e.gameTime <= 0.5) return;
    stood = true;
    const at = rim, bot = b as Bot, intend = bot.intend;
    sim.stand(at.x - at.dir * 200, at.y);
    sim.p.facing = at.dir;
    sim.p.vx = 0;
    bot.intend = function (this: Bot) {
      if (sim.e.gameTime > 4) return intend.call(this);
      const out = (at.x - this.sim.p.x) * at.dir;
      if (meant < 0 && out > 130) return at.dir > 0 ? { right: true } : { left: true };
      if (meant < 0) meant = Math.round(out);
      return this.glowWait(0) ?? {};
    };
  } });
  assert.ok(meant > 0, `he meant to stand on the rim's piece (${meant} px out)`);
  assert.ok(r.dark && r.dark.crossed >= 1, `he went over dark rims (${r.dark?.crossed})`);
  assert.deepEqual(r.dark.unlit, []);
});

test("the way down a trunk he stands beside MID-WAY (roll 33 Easy): the child takes it with up and climbs down past the ledge (GREEN; planted: the one-sided top test back, the mid-trunk grab removed)", () => onDarkToy(async () => {
  // (castBots x40 on 653bb970-4527e73f, the dark-only strand: a rescue set the CHILD Easy on a piece that trunk 26 runs through, its top
  //  281 px over his feet, the way on down it to the floor and the shrine. The way-down plan pressed DOWN there (it asked only that the top
  //  be at or above his feet; the engine climbs down from the ground only at a vine's very top), and he held it 20 s to a strand at
  //  295.9 s; with the top asked both ways alone the route's point under him turned him at the trunk until stranded. The whole run)
  // (ENG-DARK box 13: on the final lay castRun child Easy 25 reaches the shrine with either plant, so the toy is hand-built: the child
  //  Easy on roll 1 is placed (placeAt: the route's progress and the checkpoint follow) at 0.5 s 10 px beside the deepest trunk that runs
  //  past a ledge mid-way, its top above his feet (277 px on this lay), the way on down it to the shrine; GREEN he takes it with up, climbs
  //  down and reaches the shrine in 20 s with no rescue; with either plant he stands at the trunk until rescued (shrine at 24.6-29.6 s))
  // (ENG-DARK box 14: ENG-DOWNBOT's lay (merged) leaves roll 1 Easy no trunk past a ledge mid-way; of rolls 1-40 Easy only roll 33 has
  //  one (probes/anchors.mts), so the toy stands on roll 33 Easy)
  rollByNumber(DRAFT);
  const { firstTimer, FT_CHILD } = await import('../../../tools/inspect/firsttimer.ts');
  type Spot = { x: number; y: number; top: number };
  let spot: Spot | undefined, placed = false, climbed = 0, deepest = -Infinity;
  const r = firstTimer(DRAFT, 33, { ...FT_CHILD, setting: 'easy' }, { cap: 20, onFrame(sim, b) {
    if (placed) { if (sim.p.climbing) climbed++; if (climbed) deepest = Math.max(deepest, sim.p.y); return; }
    if (sim.e.gameTime <= 0.5) return;
    const vines = (sim.e as unknown as { vines: Array<{ vineType: string; x: number; topY: number; bottomY: number }> }).vines;
    for (const v of vines) if (v.vineType === 'tree_climb') for (const q of sim.platforms)
      if (q.x <= v.x && v.x <= q.x + q.width && v.topY < q.y - 14 && v.bottomY > q.y + 60 && (!spot || q.y > spot.y)) spot = { x: v.x, y: q.y, top: v.topY };
    assert.ok(spot, 'the draft has a trunk that runs past a ledge mid-way');
    (b as { placeAt(x: number, y: number): void }).placeAt(spot.x + 10, spot.y);
    sim.p.vx = 0;
    placed = true;
  } });
  assert.ok(spot && spot.y - spot.top > 14, `the trunk's top stands above his feet (${spot && spot.y - spot.top} px)`);
  assert.ok(climbed > 0, 'he took the trunk');
  // (box 14: on roll 33 the trunk is not the last way to the shrine, so the run asks the climb down past the ledge, not the shrine)
  assert.ok(spot && deepest > spot.y + 60, `he climbed down past the ledge (${spot && Math.round(deepest - spot.y)} px under it)`);
  assert.deepEqual(r.stuck.map((q) => q.what), [], 'no rescue on the way down');
}));

test("a RUN off a lit edge in the dark whose touchdown lies within his slide of a sleeping rim: he stops at that edge until that rim's light is lit, then runs on, and goes over it lit (adult Normal roll 1: x 556, y 3672 onto x 673, y 3850) (GREEN; planted: runOffRims not read)", () => onDarkToy(async () => {
  // (the 3-1 trial merge of ENG-DOWNBOT: the adult ran off a ledge with no dark stop at 268 px/s, flew 92 px, landed 7 px from a sleeping
  //  rim and went over it dark: 74 such crossings in 44 of 76 runs. On the merged lay this roll's adult runs off the lit edge x 556,
  //  y 3672 (its own landing's light is the cave mouth's, so it is no dark stop of its own), touches down 10 px from the rim at x 673,
  //  y 3850 and went over it dark at 36.30 s. A stop on 376-556 wakes that rim's light (runOffs' stops), so the bot stops there)
  rollByNumber(DRAFT);
  const { firstTimer, FT_ADULT } = await import('../../../tools/inspect/firsttimer.ts');
  const { runOffRims } = await import('./dark.ts');
  let stopped = false, listed = false;
  const r = firstTimer(DRAFT, 1, { ...FT_ADULT, setting: 'normal' }, { cap: 40, onFrame(sim, b) {
    if (!listed) listed = runOffRims(sim.stage as Parameters<typeof runOffRims>[0], 'normal').some((q) => q.x === 556 && q.y === 3672 && q.land.y === 3850);
    const g = (b as { glowStop: { rim: { x: number; y: number; runOff?: true } } | null }).glowStop;
    if (g?.rim.runOff && g.rim.x === 556 && g.rim.y === 3672) stopped = true;
  } });
  assert.ok(listed, 'the edge x 556, y 3672 is a run-off stop (runOffRims)');
  assert.ok(stopped, 'he stopped at it');
  assert.ok(r.dark && r.dark.crossed >= 1, `he went over dark rims (${r.dark?.crossed})`);
  assert.deepEqual(r.dark.unlit.filter((u) => u.includes('the rim at x 673, y 3850')), [], 'the rim his run lands near was lit');
}));

/** roll 29's seam: a way-on point (the run 386-948 at y 6016) under a 25 px gap from 413-593 (y 5857) to 618-834, 11 px lower, a step
 *  he walks over both ways (box 14: on ENG-DOWNBOT's lay roll 32's 35 px seam no longer has the way on under it; rolls 6, 11 and 35 looped
 *  17-30 times at such a seam with the 8 px test, probes/seamscan.mts). ENG-FALL2 (12-13): roll 6's seam was a walk-under joint (rise 16
 *  across 20 px, rise 20 across 9 px), which the walk-under band (walkBand.ts) now refuses, so the plant lost its case there (worst rim 1).
 *  Re-pointed BY PROPERTY with reference/qa-reports/ENG-FALL/probes/seamscanToy.mts (this toy, adult Normal, rolls 1-120): only rolls 29
 *  and 81 bite; 81 (a 14 px step across 1 px) fails the GREEN bar unplanted (loop 10). On 29 the plant goes over the rim at 593 33 times,
 *  unplanted 29 crossings, all lit, loop 1, the shrine at 163.4 s. CARRIED, named plainly (the lead's list, not caught here): unplanted he
 *  stands turning at x 527-550 on 413-593 from t 71.5 for 20 s and is RESCUED ('in a dip 173 px deep, the way on is 96 px down'); no
 *  assertion here reads it */
async function seamRun(noSeamWalk: boolean) {
  rollByNumber(DRAFT);
  const { firstTimer, FT_ADULT } = await import('../../../tools/inspect/firsttimer.ts');
  return firstTimer(DRAFT, 29, { ...FT_ADULT, setting: 'normal', noSeamWalk }, { cap: 200 });
}
/** the most times one rim was gone over with its landing dark */
const worstRim = (unlit: readonly string[]) => Math.max(0, ...[...unlit.reduce((m, u) => m.set(u.replace(/ at [\d.]+ s .*$/, ''), (m.get(u.replace(/ at [\d.]+ s .*$/, '')) ?? 0) + 1), new Map<string, number>()).values()]);

test("a seam he walks over is no way down: over roll 29's 25 px seam (an 11 px step) with the way on under it, he goes on and every rim he went over was lit (GREEN; planted: noSeamWalk)", () => onDarkToy(async () => {
  const r = await seamRun(false);
  assert.ok(r.dark && r.dark.crossed >= 20, `he went over dark rims (${r.dark?.crossed})`);
  assert.deepEqual(r.dark.unlit, []);
  // (ENG-DARK box 12: on the final lay the loop's crossings are lit (the second lights), so the loop is read on all of them: FTRun.dark.loop)
  assert.ok(r.dark.loop < 10, `no rim gone over again and again (the most over one rim: ${r.dark.loop})`);
}));

test("a seam read as a way down (noSeamWalk, the plant): both sides of the seam point him at the way on under it, and he walks back and forth over one dark rim (RED)", () => onDarkToy(async () => {
  const r = await seamRun(true);
  assert.ok(r.dark, 'the drafted 3-1 has a lit dark (FTRun.dark)');
  // (box 14, roll 6: 30 times over one rim with the plant, lit; box 12's roll 32 on its lay: 31, unplanted 3; ENG-FALL2, roll 29: 33)
  assert.ok(Math.max(r.dark.loop, worstRim(r.dark.unlit)) >= 10, `one rim gone over again and again (the most over one rim: ${r.dark.loop}; unlit ${JSON.stringify(r.dark.unlit.slice(0, 3))})`);
}));

/** roll 11's seam (ENG-DARK box 15): the way on drops through a 13 px gap from 355-591 (y 11405) to 604-784, 13 px UP (a step he walks
 *  over), and comes out past 784 on the storey under it (604-817, y 11552). Steered by his facing, a turn on 355-591 flipped him and he
 *  walked to and fro over the rim at 604 eleven times (probes/seamscan.mts); he steps off the run's end the way on comes out past.
 *  R-165.432 (ENG-DARK box 25): on roll 11 the plant has LOST ITS LIVE CASE: towerRoute.ts dropTo's walledEnd (b32b0f5ee) reads 71's
 *  right end walled by 180 (a right read), so the way on drops off 71's left end and never goes through the seam. The scan with
 *  seamByFacing on (scan-seamByFacing-2432cfde-lane1/-lane2.jsonl) found the live case on ADULT NORMAL 29 (CAST_BOTS.adult.normal, the
 *  scan's bot): 12 times over one rim planted; on c17 unplanted shrine 182.3 s, crossed 33, unlit [], loop 1. The pair is re-pointed
 *  there, the bar unchanged (planted: worst rim >= 8) */
async function seam11(seamByFacing: boolean) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  return firstTimer(DRAFT, 29, { ...CAST_BOTS.adult.normal!, seamByFacing }, { cap: 200 });
}

test("the way on under a seam run comes out past its far end: the adult on Normal roll 29 reaches the shrine, no rim gone over again and again (GREEN; planted: seamByFacing; R-165.432: was roll 11)", () => onDarkToy(async () => {
  const r = await seam11(false);
  assert.equal(r.end, 'shrine', `he reached the shrine (${r.end} at ${r.time})`);
  assert.ok(r.dark && r.dark.crossed >= 20, `he went over dark rims (${r.dark?.crossed})`);
  assert.deepEqual(r.dark.unlit, []);
  assert.ok(r.dark.loop < 6, `no rim gone over again and again (the most over one rim: ${r.dark.loop})`);
}));

test("the seam run's end picked by his facing (seamByFacing, the plant): turned on the low side, the adult on Normal roll 29 walks to and fro over one rim (RED; R-165.432: was roll 11)", () => onDarkToy(async () => {
  const r = await seam11(true);
  assert.ok(r.dark, 'the drafted 3-1 has a lit dark (FTRun.dark)');
  assert.ok(Math.max(r.dark.loop, worstRim(r.dark.unlit)) >= 8, `one rim gone over again and again (the most over one rim: ${r.dark.loop})`);
}));

/** roll 15's run by the wall (ENG-DARK box 16): the expert on Normal runs off 10758 at full speed, carries past the piece the way drops
 *  onto (842-1080, y 11039) and lands on 826-1280 (y 11320), wood that runs on to the right side wall, the shrine 347 px straight under
 *  it. The way on never comes out past that run, so downEnd read no end and he stood over the shrine turning until stranded (child and
 *  middle on Normal 15 and Easy 27 the same); he steps off the run's open end (826) */
type Wood = { x: number; y: number; width: number; broken?: boolean; type?: string };
/** the run of solid wood at y through x: every touching piece at that y, both ways (firsttimer.ts ledgeEnds' run) */
function woodRun(wood: Wood[], x: number, y: number, half: number): { lo: number; hi: number } | null {
  const on = (q: Wood) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - y) <= 8;
  const first = wood.find((q) => on(q) && x >= q.x - half && x <= q.x + q.width + half);
  if (!first) return null;
  let lo = first.x, hi = first.x + first.width;
  for (let grew = true; grew; ) {
    grew = false;
    for (const q of wood) if (on(q) && q.x <= hi + 2 && q.x + q.width >= lo - 2 && (q.x < lo || q.x + q.width > hi)) [lo, hi, grew] = [Math.min(lo, q.x), Math.max(hi, q.x + q.width), true];
  }
  return { lo, hi };
}
/** the wall run over the shrine on a roll: the lowest run of solid wood that reaches the right side wall (within LAND_HALF: downEnd's
 *  openR false), the shrine straight under it with no wood between (the way on straight under his run, never out past it) */
function wallOver(wood: Wood[], maxX: number, exit: { x: number; y: number }, half: number): { lo: number; hi: number; y: number } | null {
  let best: { lo: number; hi: number; y: number } | null = null;
  for (const q of wood) {
    if (q.broken || q.type === 'bouncy' || q.y >= exit.y - 8 || (best && q.y <= best.y)) continue;
    const run = woodRun(wood, q.x, q.y, 0);
    if (!run || run.hi + half < maxX || exit.x < run.lo || exit.x > run.hi) continue;
    if (wood.some((o) => !o.broken && o.y > q.y + 8 && o.y < exit.y - 8 && exit.x >= o.x && exit.x <= o.x + o.width)) continue;
    best = { ...run, y: q.y };
  }
  return best;
}
/** the expert on Normal on a toy roll; `stood`: at 0.5 s he is stood on the roll's wall run over the shrine, 30 px in from the wall (its
 *  `put`), as lip15 is stood (R-165.603). `wall`: his last stand (his last grounded frame) on a run that reaches the right wall with the
 *  shrine straight under it */
async function wallRun(seed: number, noOpenEnd: boolean, stood = false) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  const { LAND_HALF } = await import('../physics.ts');
  let last: { x: number; y: number } | null = null, wood: Wood[] = [], maxX = Infinity, exit = { x: NaN, y: NaN };
  let put = null as { lo: number; hi: number; y: number } | null, looked = !stood;
  const r = firstTimer(DRAFT, seed, { ...CAST_BOTS.expert.normal!, noOpenEnd }, { cap: stood ? 40 : 200, onFrame(sim) {
    wood = sim.platforms as Wood[];
    maxX = (sim.e as unknown as { walls: { maxX: number } }).walls.maxX;
    exit = { x: sim.stage.exitTotemX, y: sim.stage.exitTotemY };
    if (!looked && sim.e.gameTime > 0.5) {
      looked = true;
      put = wallOver(wood, maxX, exit, LAND_HALF);
      if (put) { sim.stand(Math.min(put.hi, maxX) - 30, put.y); sim.p.vx = 0; }
    }
    if (sim.p.grounded) last = { x: sim.p.x, y: sim.p.y };
  } });
  let wall: { lo: number; hi: number; y: number } | null = null;
  const at = last as { x: number; y: number } | null;
  const run = at && woodRun(wood, at.x, at.y, LAND_HALF);
  if (at && run && run.hi + LAND_HALF >= maxX && exit.x >= run.lo && exit.x <= run.hi && exit.y > at.y) wall = { ...run, y: at.y };
  return { r, wall, exit, put };
}
/** the plant's roll, found BY PROPERTY (D151; the lead's ruling 11-28, ENG-TIME-c): the toy's rolls move with the clock (R-165.615's glow
 *  stops re-rolled roll 15, whose planted run then reached the shrine at 138.2 s), so the plant names no seed. His own run lands him on
 *  the wall run on few rolls (with the stops: none of 1-40, rolls 74 and 106 of 1-120; a search to there cost 620 s), and the tower's foot
 *  has the shape on nearly every roll, so he is STOOD on it (wallRun's `stood`): the first of the toy's rolls 1-WALL_ROLLS whose planted
 *  stand (noOpenEnd) stays on that run short of the shrine, and whose stand with the open end read steps off and reaches the shrine (the
 *  end picked is what takes him down). (ENG-TIME-c's probe: on 68bd86b2 rolls 1 and 4 of 1-6; with the stops rolls 3, 6 and 9 of 1-9) */
const WALL_ROLLS = 40;
async function wallRoll() {
  for (let seed = 1; seed <= WALL_ROLLS; seed++) {
    const planted = await wallRun(seed, true, true);
    if (!planted.put || planted.r.end === 'shrine' || planted.wall?.y !== planted.put.y) continue;
    const readRun = await wallRun(seed, false, true);
    if (readRun.r.end === 'shrine') return { seed, planted, read: readRun.r, readPut: readRun.put };
  }
  return null;
}
/** the found roll, searched ONCE for the green test and the plant both (the search is the cost: 14-27 s) */
let wallFound: ReturnType<typeof wallRoll> | undefined;
const wallOnce = () => (wallFound ??= wallRoll());

// (RETIRED by the lead's ruling, ENG-TIME-c / LANDER-e: 'on Normal roll 15 the expert steps off its open end and reaches the shrine'.
//  R-165.615's glow stops re-rolled roll 15: planted (noOpenEnd) it reaches the shrine too (138.2 s), so it no longer exercised the
//  skill and could not fail. Its green half is the stood test below, on the same found roll as the plant.)
test("the way on straight under a run that ends at a side wall: on a toy roll found by its shape, the expert stood on wood by the right wall over the shrine steps off its open end and reaches the shrine, no stall on that run (GREEN; planted: noOpenEnd)", () => onDarkToy(async () => {
  const found = await wallOnce();
  assert.ok(found, `a toy roll of 1-${WALL_ROLLS} whose planted stand stays on wood by the right wall over the shrine, and whose stand with the open end read reaches it`);
  const { seed, read: r, readPut: put } = found;
  assert.ok(put, `roll ${seed}: he was stood on the wall run over the shrine`);
  assert.equal(r.end, 'shrine', `roll ${seed}: he reached the shrine (${r.end} at ${r.time}; ${JSON.stringify(r.stuck.slice(-2).map((s) => s.what))})`);
  assert.ok(!r.stuck.some((s) => Math.abs(s.y - put!.y) <= 4 && s.x >= put!.lo && s.x <= put!.hi), `roll ${seed}: no stall on the wall run ${put!.lo}-${put!.hi} (y ${put!.y}) (${JSON.stringify(r.stuck)})`);
  assert.ok(!r.stuck.some((s) => /fell back down/.test(s.what)), `roll ${seed}: never fell back down again and again (${JSON.stringify(r.stuck.map((s) => s.what))})`);
}));

/** the lip (ENG-DARK box 24, roll 15's: going down, the expert on Normal walked left on 367-719 (y 7063) to its end, the way on dropping
 *  past it to 253-605 (y 7185), the drop's first point at x 362. The engine stands him to STAND_SIDE past the end, his middle at
 *  363-366 over that point: read as straight under him (downEnd's 0), the steer dropped and he was turned back, and 4 px on it named
 *  the end again: to and fro at the lip 22 s (c16), 20 s to a rescue (c13). A point past an end of his wood is off that end (lipEnd).
 *  The plant's live case, found BY ITS SHAPE (ENG-LINE31-c; D151: the test finds its place, no roll number or x): main's running
 *  walk-off rule (ENG-26g) re-laid the toy's rolls and roll 15's lip at 367 (y 7063) is no longer on his way (walked and stood, 0.0 s
 *  there). The case is a PLACE: going down, an end of his wood (the run over every seam, as downEnd reads it) where the way on's first
 *  point under him (40+ px down) lies off his wood and within 8 px of his middle as he stands at that end: the read lipEnd decides
 *  (planted, straight under him; unplanted, off that end). The expert Normal rolls are searched in order (1-40, cap 125) and the first
 *  such lip where the planted expert's own walk stands 8 s or more, and the unplanted one comes to it and steps off within 3 s with no
 *  stall there, is the case; he is stood where his own walk first met that run, facing the lip (R-165.603's stand). The bar unchanged */
type Lip = { roll: number; end: number; y: number; dir: -1 | 1; meet: number };
/** at the lip: on his wood's y, from 13 px on it to 12 px past its end (roll 15's 355-380 by the end at 367) */
const atLipOf = (l: Lip, x: number, y: number) => Math.abs(y - l.y) <= 4 && (x - l.end) * l.dir >= -13 && (x - l.end) * l.dir <= 12;
async function lipRun15(roll: number, noLipEnd: boolean, watch: Lip | null, stood = false) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  type Bot = { prog: { pts: Array<{ x: number; y: number }>; cur: number } };
  const lips = new Map<string, Lip & { t: number }>(), met = new Map<string, number>();
  let atLip = 0, put = !stood;
  const r = firstTimer(DRAFT, roll, { ...CAST_BOTS.expert.normal!, noLipEnd }, { cap: stood ? 40 : 125, onFrame(sim, b) {
    const p = sim.p;
    if (!put && watch && sim.e.gameTime > 0.5) { put = true; sim.stand(watch.meet, watch.y); p.facing = watch.dir; p.vx = 0; }
    if (!p.grounded) return;
    if (watch) { if (put && atLipOf(watch, p.x, p.y)) atLip += 1 / 30; return; }
    for (const l of lips.values()) if (atLipOf(l, p.x, p.y)) l.t += 1 / 30;
    // (his wood as downEnd reads it: the pieces at his feet, seeded a half body either side of his middle, grown over every touching seam)
    const feet = sim.platforms.filter((q) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - p.y) <= 4);
    const under = feet.filter((q) => p.x >= q.x - 24 && p.x <= q.x + q.width + 24);
    if (!under.length) return;
    let lo = Math.min(...under.map((q) => q.x)), hi = Math.max(...under.map((q) => q.x + q.width));
    for (let grew = true; grew; ) {
      grew = false;
      for (const q of feet) if (q.x <= hi + 2 && q.x + q.width >= lo - 2 && (q.x < lo || q.x + q.width > hi)) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x + q.width); grew = true; }
    }
    const run = `${lo},${hi},${Math.round(p.y)}`;
    if (!met.has(run)) met.set(run, Math.round(p.x));
    const { pts, cur } = (b as unknown as Bot).prog;
    for (let j = cur; j < Math.min(pts.length, cur + 160); j++) {
      const q = pts[j];
      if (q.y <= p.y + 40) continue;
      const end = Math.abs(p.x - lo) <= 13 ? lo : Math.abs(p.x - hi) <= 13 ? hi : null;
      if ((q.x <= lo + 8 || q.x >= hi - 8) && Math.abs(q.x - p.x) <= 8 && end !== null && !lips.has(`${end},${Math.round(p.y)}`)) {
        lips.set(`${end},${Math.round(p.y)}`, { roll, end, y: Math.round(p.y), dir: end === lo ? -1 : 1, meet: met.get(run)!, t: 0 });
      }
      break;
    }
  } });
  return { r, atLip, lips: [...lips.values()] };
}
let lip15Found: Promise<Lip | null> | undefined;
function lip15Shape() {
  return lip15Found ??= (async () => {
    for (let roll = 1; roll <= 40; roll++) {
      for (const l of (await lipRun15(roll, true, null)).lips.filter((q) => q.t >= 8)) {
        const plain = await lipRun15(roll, false, l);
        if (plain.atLip > 0 && plain.atLip <= 3 && !plain.r.stuck.some((s) => atLipOf(l, s.x, s.y))) return { roll, end: l.end, y: l.y, dir: l.dir, meet: l.meet };
      }
    }
    return null;
  })();
}
const lip15Where = (l: Lip) => `Normal roll ${l.roll}, the lip at x ${l.end}, y ${l.y}, stood from x ${l.meet}`;

test("at the lip over the way on's first point, he steps off that end: at the first expert Normal lip, by its shape, where the plant decides it, the expert stands at most 3 s at the lip and never stalls there, walked and stood (GREEN; planted: noLipEnd; was roll 15's lip at 367)", () => onDarkToy(async () => {
  const l = await lip15Shape();
  assert.ok(l, 'a lip on the toy, expert Normal rolls 1-40, where the planted expert stands 8 s or more and the unplanted one steps off');
  for (const stood of [false, true]) {
    const { r, atLip } = await lipRun15(l.roll, false, l, stood);
    assert.ok(atLip > 0, `${stood ? 'stood' : 'walked'}: he came to the lip (${atLip.toFixed(1)} s there; ${lip15Where(l)})`);
    assert.ok(atLip <= 3, `${stood ? 'stood' : 'walked'}: he stepped off the lip (${atLip.toFixed(1)} s there; ${lip15Where(l)})`);
    assert.ok(!r.stuck.some((s) => atLipOf(l, s.x, s.y)), `${stood ? 'stood' : 'walked'}: no stall at the lip (${JSON.stringify(r.stuck)})`);
  }
}));

test("the lip read as straight under him (noLipEnd, the plant): stood where his walk meets that run, the expert goes to and fro at the lip found by its shape (RED; was roll 15's lip at 367)", () => onDarkToy(async () => {
  const l = await lip15Shape();
  assert.ok(l, 'a lip on the toy, expert Normal rolls 1-40, where the planted expert stands 8 s or more and the unplanted one steps off');
  const { atLip } = await lipRun15(l.roll, true, l, true);
  assert.ok(atLip >= 8, `to and fro at the lip (${atLip.toFixed(1)} s there; ${lip15Where(l)})`);
}));

test("no end picked under that run (noOpenEnd, the plant): on a toy roll found by its shape, the expert stood on wood by the right wall over the shrine stays there until stranded (RED)", () => onDarkToy(async () => {
  const found = await wallOnce();
  assert.ok(found, `a toy roll of 1-${WALL_ROLLS} whose planted stand stays on wood by the right wall over the shrine, and whose stand with the open end read reaches it`);
  const { seed, planted: { r, wall, exit, put }, read } = found;
  assert.notEqual(r.end, 'shrine', `roll ${seed}: stranded by the wall (${r.end} at ${r.time})`);
  assert.ok(wall && put && wall.y === put.y, `roll ${seed}: stood on ${put!.lo}-${put!.hi} (y ${put!.y}), his last stand on it by the right wall, the shrine at (${exit.x}, ${exit.y}) under it`);
  assert.equal(read.end, 'shrine', `roll ${seed}: with the open end read he reaches the shrine (${read.end} at ${read.time})`);
}));

/** the plant's live case, BY ITS SHAPE, hand-built (ENG-LINE31-d; D151; wokeToy's way). Was roll 26's way down (ENG-DARK box 16): the
 *  middle on Normal ran off 5 (y 1188) past 6 (224-460, y 1469), where the way drops, onto 0-703 (y 1599), the floor the way reaches
 *  15 points on; followed by the nearest point (over his head) he climbed the trunk at x 244 (on 6) back up, ran off and fell again,
 *  three times, then a rescue. Main's running walk-off moved the toy's rolls: on the middle Normal rolls 1-40 (cap 125) 8 land ahead and
 *  the planted run climbs back 0 times on all 8 (ENG-LINE31-c, logs/aheadsearch-rolls-cap125.txt): the shape is gone from the rolls.
 *  Built here on the draft's own engine, in the first frame after 0.5 s, his ground and vines set aside for the toy's: a run-off piece
 *  P (300 wide at his y), a short piece Q (180 wide, 280 under P, its right end 40 past P's), the floor F 200 under Q, one trunk up from
 *  F through Q to 20 px under P (80 in on Q, as 244 is on 6). The way: along P, off its end onto Q walking back under P, off Q's far end
 *  onto F and on along it. He is flown off P's end at a run (200 px/s), over Q onto F. Landed ahead, he is put on the way at his floor
 *  (landedAhead); planted (noLandAhead), the point over his head pulls him up the trunk, onto P, off it and down again (ENG-LINE31-d
 *  probe: 3 climbs from F, 3 falls back, 'fell back down from here 8 times'; unplanted: 0, 0, nothing stuck; logs/aheadtoy-*.txt) */
async function aheadToy(noLandAhead: boolean) {
  rollByNumber(DRAFT);
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  type Bot = { glowRims: unknown; glowStop: unknown; prog: { pts: Array<{ x: number; y: number }> } };
  let toy: { Y: number; F: number; trunk: number } | undefined;
  let climbs = 0, onFloor = false, was = false;
  const r = firstTimer(DRAFT, 1, { ...CAST_BOTS.middle.normal!, noLandAhead }, { cap: 30, onFrame(sim, b) {
    const p = sim.p, bot = b as unknown as Bot;
    if (!toy) {
      if (sim.e.gameTime <= 0.5) return;
      const like = sim.platforms[0], id = Math.max(...sim.platforms.map((q) => q.id)) + 1, Y = Math.round(p.y);
      const P = { ...like, id, x: 200, y: Y, width: 300, type: 'solid' as const, broken: false };
      const end = P.x + P.width;
      const Q = { ...like, id: id + 1, x: end - 140, y: Y + 280, width: 180, type: 'solid' as const, broken: false };
      const F = { ...like, id: id + 2, x: 0, y: Q.y + 200, width: end + 600, type: 'solid' as const, broken: false };
      sim.platforms.length = 0;
      sim.platforms.push(P, Q, F);
      const v0 = sim.vines.find((v) => v.vineType === 'tree_climb');
      assert.ok(v0, 'the draft has a trunk to copy');
      const trunk = { ...v0, id: Math.max(...sim.vines.map((v) => v.id)) + 1, x: Q.x + 80, topY: Y + 20, bottomY: F.y };
      sim.vines.length = 0;
      sim.vines.push(trunk);
      bot.glowRims = [];
      bot.glowStop = null;
      const pts = bot.prog.pts, pt = (x: number, y: number) => ({ ...pts[0], x, y });
      pts.splice(0, pts.length, pt(P.x + 40, Y), pt(P.x + 140, Y), pt(P.x + 240, Y), pt(end, Y), pt(Q.x + Q.width - 20, Q.y),
        pt(Q.x + 90, Q.y), pt(Q.x + 10, Q.y), pt(Q.x - 30, F.y), pt(Q.x - 130, F.y), pt(Q.x - 230, F.y), pt(60, F.y));
      Object.assign(bot.prog, { cur: 3, hi: 3, best: 3, floor: 0, pins: [], pin: 0, pinFloor: 0 });
      sim.fly(end + 6, Y - 2, 200, 0);
      toy = { Y, F: F.y, trunk: trunk.x };
      return;
    }
    // (a climb's start up the trunk, once he has stood on the way's floor: the planted climb back up; as ahead26 counted it)
    if (p.grounded && Math.abs(p.y - toy.F) <= 4) onFloor = true;
    const on = !!p.climbing && Math.abs(p.x - toy.trunk) <= 12 && p.y > toy.Y && p.y < toy.F;
    if (on && !was && onFloor) climbs++;
    was = on;
  } });
  assert.ok(toy, 'the toy was built');
  return Object.assign(r, { climbs });
}

test("landed ahead on the way's own floor: on the toy way down (roll 26's shape) the middle on Normal walks on from where he came down, never back up the trunk (GREEN; planted: noLandAhead)", () => onDarkToy(async () => {
  const r = await aheadToy(false);
  assert.ok(!r.stuck.some((s) => /on a trunk|fell back down/.test(s.what)), `no climb back up and fall again (${JSON.stringify(r.stuck.map((s) => s.what))})`);
  assert.equal(r.rescues, 0, `no rescue in his first 30 s (${r.rescues})`);
  assert.equal(r.climbs, 0, `never back up the trunk from the floor (${r.climbs})`);
}));

test("followed by the point over his head (noLandAhead, the plant): on the toy way down the middle climbs the trunk back up from the way's floor and falls again, twice or more (RED)", () => onDarkToy(async () => {
  const r = await aheadToy(true);
  assert.ok(r.climbs >= 2, `climbed the trunk back up from the floor ${r.climbs} times (${JSON.stringify(r.stuck.map((s) => s.what))})`);
}));

/** (ENG-DARK box 12) the turn-room stop, hand-built: on the final lay no bot's own run (middle Normal, rolls 1-40) stops facing away at a
 *  rim's very edge, so he is STOOD there: the middle on Normal roll 1, at 0.5 s set standing 2 px in from the draft's first sleeping rim,
 *  facing away from it, its landing dark (asleepRim, box 14); the run then plays on (12 s). Box 10's real case: roll 16 x 920 on the lay before the second
 *  lights. FTRun.dark.edgeTurns names each turn press nearer the rim than its turn room */
async function turnRun(noTurnRoom: boolean, noLipHold = false) {
  rollByNumber(DRAFT);
  const { firstTimer, FT_MIDDLE } = await import('../../../tools/inspect/firsttimer.ts');
  const { darkRims } = await import('./dark.ts');
  let rim: ReturnType<typeof darkRims>[number] | undefined, undo = () => {};
  const r = firstTimer(DRAFT, 1, { ...FT_MIDDLE, setting: 'normal', noTurnRoom, noLipHold }, { cap: 12, onFrame(sim, b) {
    if (rim || sim.e.gameTime <= 0.5) return;
    ({ rim, undo } = asleepRim(sim, b, darkRims as never) as unknown as { rim: ReturnType<typeof darkRims>[number]; undo: () => void });
    assert.ok(rim, 'the draft has a sleeping rim');
    sim.stand(rim.x - rim.dir * 2, rim.y);
    sim.p.facing = -rim.dir as -1 | 1;
    sim.p.vx = 0;
  } });
  undo();
  assert.ok(rim && r.dark, 'he was stood at a sleeping rim in the lit dark');
  return { dark: r.dark, at: `x ${rim.x}, y ${Math.round(rim.y)}` };
}

test("the dark stop's turn is never pressed at the rim's very edge: stood 2 px in from a sleeping rim facing away, he steps back, then turns, and no rim is gone over dark (GREEN; planted: noTurnRoom)", async () => {
  const { dark } = await turnRun(false);
  assert.deepEqual(dark.edgeTurns, []);
  assert.deepEqual(dark.unlit, []);
});

// (ENG-DARK box 23, the lead's ruling) since c16 two guards cover this one walk-off: the turn room (no turn pressed within its slide of
//  the edge) and the lip hold (the stop held while the engine stands him on the rim's piece, his middle past its end). The turn room alone
//  off, the lip hold still holds him (the toy after this one); both off, off he goes RED. Whether the turn room is still needed alone: R-165.483
test("the turn pressed at the rim's very edge (noTurnRoom + noLipHold, the plant): the press that turns him carries him off that rim into the dark (RED)", () => onDarkToy(async () => {
  const { dark, at } = await turnRun(true, true);
  assert.ok(dark.edgeTurns.some((t) => t.includes(at)), `a turn pressed at the edge of the rim at ${at}: ${JSON.stringify(dark.edgeTurns)}`);
  assert.ok(dark.unlit.some((u) => u.includes(at)), `the rim at ${at} gone over dark: ${JSON.stringify(dark.unlit.slice(0, 3))}`);
}));

test("the lip hold alone holds at the rim's very edge: the turn room off (noTurnRoom), the press at the edge carries his middle past the end, the engine still stands him on the piece, the stop holds, and no rim is gone over dark (GREEN; planted: noLipHold, the toy before)", async () => {
  const { dark, at } = await turnRun(true);
  assert.ok(dark.edgeTurns.some((t) => t.includes(at)), `a turn pressed at the edge of the rim at ${at}: ${JSON.stringify(dark.edgeTurns)}`);
  assert.deepEqual(dark.unlit, [], `no rim gone over dark (the rim at ${at})`);
});
