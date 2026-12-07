// npx tsx --test tools/inspect/snapRide.test.ts   (CI: gates.yml, the engine tools' tests)
/**
 * The bot toys for SNAP STONES (ENG-25; 2-5.md NEW 1; level.md rules 21 and 23, before 2-5 lays a stone): fixture stages rolled by gen2 the
 * way the game rolls a listed stage (snapToys.ts), each ONE pond of snap stones over deep water (a fall costs a life):
 *   step   three in step at count 0.75 (2-5's practice row): the window to leave the bank is the bar's safe spell less the crossing
 *   wave   three, each a count later (Easy's twist, the head of Normal's): he rides behind the snap
 * OFF-BEFORE-FOUR (firsttimer.ts PAD_SKILL.offBefore4) carries the middle bot (both settings) and the child (Easy) across UNBITTEN on every
 * variant; planted off, he walks the stones as plain floors and is bitten where the same run crossed clean. And the stone never bites
 * without its tell: a bar with no creak is refused by the stage's own verdict (rideLay.ts snapFaults, pipeline.ts's wet verdict).
 * Child on Normal is not held unbitten (level.md rule 4: Normal is never softened for the kid bot); its numbers are in ENG-25's REPORT.
 */
import '../../src/game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { snapFaults } from '../../src/game/gen2/rideLay.ts';
import { PAD_SKILL } from './firsttimer.ts';
import { atPond, fixtureSeed, noTell, onSnapToy, pondOf, snapRun, snapStage, TOY_SNAPS, type ToySnap } from './snapToys.ts';
import type { Setting, Tier } from './tierBots.ts';
import { BOTS } from './tierBots.ts';
import { firstTimer } from './firsttimer.ts';
import { beatAt, beatOf } from '../../src/game/clock.ts';
import { ID } from './snapToys.ts';

const HELD: Array<[Tier, Setting]> = [['middle', 'normal'], ['middle', 'easy'], ['child', 'easy']];
const VARIANTS = [1, 2, 3, 4];

for (const row of Object.keys(TOY_SNAPS) as ToySnap[]) {
  const seed = fixtureSeed(row);
  const pond = pondOf(snapStage(row, seed));
  test(`the ${row} fixture: one pond of snap stones over deep water, rolled clean and fair on both settings (snapFaults)`, () => {
    for (const s of ['normal', 'easy'] as const) {
      const st = snapStage(row, seed, s);
      assert.deepEqual(st.gen2.errors ?? [], [], `${s}: the roll is clean`);
      assert.equal(st.platforms.filter((p) => p.pad?.on === 'bites').length, TOY_SNAPS[row].pads.length, `${s}: every stone laid`);
      assert.deepEqual(snapFaults(st), [], `${s}: fair`);
    }
  });
  test(`planted: the ${row} pond with a bar that bites without its creak is refused by the stage's verdict`, () => {
    const st = snapStage(row, seed);
    const bad = snapFaults({ ...st, clocks: (st.clocks ?? []).map((c) => (c.id.startsWith('snap-') ? noTell(c) : c)) });
    assert.ok(bad.some((e) => /on with no warn/.test(e)), `no-creak bar caught: ${bad.join('; ')}`);
  });
  const on = new Map<string, number>();
  for (const [tier, setting] of HELD) {
    test(`${row}: ${tier}, ${setting} crosses unbitten and reaches the shrine (variants ${VARIANTS.join(', ')})`, () => {
      for (const v of VARIANTS) {
        const a = atPond(snapRun(row, tier, setting, seed, v), pond);
        on.set(`${tier} ${setting} v${v}`, a.bites);
        assert.ok(a.shrine, `${tier} ${setting} v${v}: ended ${a.end}`);
        assert.equal(a.bites, 0, `${tier} ${setting} v${v}: bitten ${a.bites} times at the pond (lives ${a.lives})`);
      }
    });
  }
  test(`planted: with offBefore4 off, the ${row} pond bites a bot the skill carried across unbitten`, () => {
    PAD_SKILL.offBefore4 = false;
    const off: string[] = [];
    let bitten = 0;
    try {
      for (const [tier, setting] of HELD) {
        for (const v of VARIANTS) {
          const a = atPond(snapRun(row, tier, setting, seed, v), pond);
          off.push(`${tier} ${setting} v${v}: ${a.bites} bites, ${a.lives} lives`);
          if (a.bites > 0 && on.get(`${tier} ${setting} v${v}`) === 0) bitten++;
        }
      }
    } finally {
      PAD_SKILL.offBefore4 = true;
    }
    assert.ok(bitten >= 1, `with offBefore4 off no run was bitten that crossed clean with it on: ${off.join('; ')}`);
  });
}

/**
 * STEP BACK (ENG-THUMB 12-07, the lead's ruling; firsttimer.ts padRead's snap branch, snapBack): on a snap stone that bites before his
 * walk to its lip and his press could have him off it, with the stone he came from a step behind and quiet until the bite is over, he
 * steps back onto it and his count hops him on from there. Found on the wave toy's child Easy v2: off a landing at #1's far end he slid
 * onto #2 (his middle over it), and with no safe hop from there the plan walked him its length into its four (bitten at 14.23); base's
 * clean crossing was the old lift-off pressed the WRONG way, back onto #1. The toy, as that run stood at 13.80 s: the wave pond, the
 * child on Easy put standing with his middle 8 px over #2's near end when #2 has been biting 0.1 / 0.3 / 0.5 s and #1 has just gone
 * quiet (a wave stone bites as the one before it goes quiet): he is not bitten in the 3 s after, and he is back on #1 before #2 goes
 * quiet, the engine standing him on #1. RED on c7a1c1f2 (he walks on into it).
 */
test('wave: put on the stone ahead while it bites, the stone behind just gone quiet, the child on Easy steps back onto it and is not bitten (ENG-THUMB, the step back)', () => {
  const seed = fixtureSeed('wave');
  const pond = pondOf(snapStage('wave', seed));
  const out: string[] = [];
  let bad = 0;
  for (const since of [0.1, 0.3, 0.5]) {
    let placed = -1, biteAt = -1, backAt = -1;
    let s1: { id: number; x: number; width: number; y: number } | undefined;
    const r = onSnapToy('wave', seed, 'easy', () => firstTimer(ID, 2, BOTS.child.easy!, { cap: 60, onFrame(sim, b) {
      const st = sim.stage as unknown as { clocks?: Array<{ id: string }> };
      const stones = sim.platforms.filter((q) => q.pad?.on === 'bites').sort((a, c) => a.x - c.x);
      const [one, two] = stones;
      const easy = true;
      const def = (q: typeof one) => beatOf((st.clocks ?? []).find((c) => c.id === q.pad!.clock) as never, easy);
      const now = (sim.e as unknown as { clock: { time(): number } }).clock.time();
      const on = (q: typeof one, t: number) => beatAt(def(q), t, q.pad!.shift ?? 0).phase === 'on';
      if (placed < 0) {
        if (sim.t < 2) return;
        // (#2 on for `since` s now (and not a frame longer), #1 quiet now and for the next 1.2 s)
        const ran = (() => { let f = 0; while (f < 90 && on(two, now - f / 30)) f++; return f / 30; })();
        if (Math.abs(ran - since) > 0.02) return;
        for (let f = 0; f <= 36; f++) if (on(one, now + f / 30)) return;
        (b as { placeAt(x: number, y: number): void }).placeAt(two.x - 14, two.y);
        // (put STANDING: his thumb off the pad, as the run stood at 13.80 (no steer held, nothing to lift off, no turn's travel))
        Object.assign(b as object, { lastSteer: 0, padSteer: 0, releaseLeft: 0, releaseArmed: false, travelUntil: -1, driftUntil: -1 });
        placed = sim.t;
        biteAt = sim.t + (() => { let f = 0; while (f < 90 && on(two, now + f / 30)) f++; return f / 30; })();
        s1 = one;
        return;
      }
      // (back on #1: the engine stands him on it)
      if (backAt < 0 && s1 && sim.p.grounded && sim.standingOn === (s1 as { id?: number }).id) backAt = sim.t;
    } }));
    const bites = r.harms.filter((h) => h.kind === 'hit' && h.t >= placed && h.t <= placed + 3 && h.x > pond.x0 - 10 && h.x < pond.x1 + 10).length;
    out.push(`#2 biting ${since} s: put there ${placed.toFixed(2)}, #2 quiet at ${biteAt.toFixed(2)}, back on #1 ${backAt.toFixed(2)}, bites ${bites}`);
    if (placed < 0 || bites > 0 || backAt < 0 || backAt > biteAt) bad++;
  }
  console.log(`wave step back, child Easy: ${out.join('; ')}`);
  assert.equal(bad, 0, out.join('; '));
});
