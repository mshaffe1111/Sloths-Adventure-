/**
 * STAND-TO-FIND (ENG-W5A; w5-plan.md piece 2; patience.ts kind 'stump', run by w5Play.ts, laid by lay.ts Beat.stumps; toy 5-82,
 * direct/stumpHarness.ts):
 *   - the kit: standing still against a stump fills it in about a second (PATIENCE.settle + STUMP.fill); moving stops it where it is;
 *     full, it is done for good
 *   - the fill's timing lives ONCE, in patience.ts: W4Play and W5Play both step through stepPatience, and w5Play.ts holds no timing of its
 *     own (the lead's condition, 12-21)
 *   - in the REAL engine on 5-82, both settings: Dot's line at the first stump; its petal is hidden (never drawn, never picked) until he
 *     stands by it about a second; then it pops out and is picked like any petal; walking past, nothing; a stump is never filled from soft
 *   - the level check refuses a stump laid on soft ground or with no floor under its spot
 *   - the lead's words, verbatim
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, stumpFaults } from './direct/lay.ts';
import { full, newPatience, PATIENCE, stepPatience } from './patience.ts';
import { STUMP, stumpPetalAt, stumpSpot, W5_TEACH, type W5Extras } from './w5Kit.ts';
import { STUMP_ROW as T, STUMP_TOY, stumpToyLayout } from './direct/stumpHarness.ts';
import type { Collectible, Platform } from './types.ts';

const DT = 1 / 30;

test('the lead\'s words for the first stump, verbatim (12-21)', () => {
  assert.equal(W5_TEACH.stump, 'A sparkle on bare bark. Stand by it a moment.');
});

test('the kit: standing still against a stump fills it in about a second; moving stops it where it is; full is for good', () => {
  const sp = stumpSpot({ x: 500, y: 900, petalId: 1 });
  assert.equal(sp.kind, 'stump');
  let st = newPatience();
  let t = 0;
  while (!full(sp, st) && t < 3) { st = stepPatience(sp, st, true, true, DT); t += DT; }
  assert.ok(t >= 0.9 && t <= 1.1, `full after ${t.toFixed(2)} s (about a second)`);
  assert.ok(Math.abs(PATIENCE.settle + STUMP.fill - 1) < 0.01);
  // (a stop that is cut short: it holds what it had, and fills again from there)
  let half = newPatience();
  for (let i = 0; i < 24; i++) half = stepPatience(sp, half, true, true, DT);
  const kept = half.level;
  for (let i = 0; i < 30; i++) half = stepPatience(sp, half, true, false, DT);
  assert.equal(half.level, kept);
  assert.ok(!full(sp, half));
  // (full is for good, standing there or not)
  for (let i = 0; i < 30; i++) st = stepPatience(sp, st, false, false, DT);
  assert.ok(full(sp, st));
});

test('the fill\'s timing lives once, in patience.ts: W4Play and W5Play both step through stepPatience, and w5Play.ts has none of its own', () => {
  const w4 = fs.readFileSync(new URL('./w4Play.ts', import.meta.url), 'utf8');
  const w5 = fs.readFileSync(new URL('./w5Play.ts', import.meta.url), 'utf8');
  assert.match(w4, /stepPatience\(/);
  assert.match(w5, /stepPatience\(/);
  assert.doesNotMatch(w5, /STUMP\.fill|PATIENCE\.settle|\.fill\s*[*/+-]|level\s*\+=/, 'no second copy of the timing in w5Play.ts');
});

test('the level check: a stump on soft ground, or with no floor under its spot, is refused; on bark it is laid', () => {
  const bark = { id: 1, x: 0, y: 900, width: 1000, height: 200, type: 'solid' } as Platform;
  const soft = { ...bark, id: 2, soft: true } as Platform;
  const s = { x: 500, y: 900, petalId: 9 };
  assert.deepEqual(stumpFaults([s], [bark]), []);
  assert.match(stumpFaults([s], [soft]).join(), /soft/);
  assert.match(stumpFaults([{ ...s, x: 980 }], [bark]).join(), /no floor/);
});

/** the toy as the engine's stage on a setting */
function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[STUMP_TOY] = { id: STUMP_TOY, layouts: [{ normal: stumpToyLayout('normal'), easy: stumpToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(STUMP_TOY), () => new RealPlay(STUMP_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[STUMP_TOY];
  }
}
const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const shut = (sim: RealPlay, c: Collectible) => (sim.e as unknown as { w5: { shut(c: Collectible): boolean } }).w5.shut(c);

for (const setting of ['normal', 'easy'] as const) {
  test(`5-82 (${setting}): the petal is hidden in the stump until he stands by it about a second; then it pops out and is picked`, () => {
    const sim = toy(setting);
    const stumps = w5Of(sim).stumps!;
    assert.equal(stumps.length, 3);
    const s = stumps[0];
    const petal = sim.collectibles.find((c) => c.id === s.petalId)!;
    assert.deepEqual({ x: petal.x, y: petal.y }, stumpPetalAt(s));
    // walking past: Dot's line, and nothing comes out
    sim.stand(s.x - 500, T.low);
    for (let i = 0; i < 90; i++) sim.frame({ right: true });
    assert.ok(sim.p.x > s.x + 150, 'walked past');
    assert.ok(sim.said.some((l) => l.text === W5_TEACH.stump), 'Dot said it');
    assert.ok(shut(sim, petal) && !petal.collected, 'still hidden in it');
    // standing by it: out it comes, and he picks it (a hop up into it)
    sim.stand(s.x - 20, T.low);
    let t = 0;
    while (shut(sim, petal) && t < 3) { sim.frame(); t += DT; }
    assert.ok(t > 0.8 && t < 1.8, `out after ${t.toFixed(2)} s standing by it (with its pop)`);
    for (let i = 0; i < 20 && !petal.collected; i++) sim.frame(i < 6 ? { jump: true, press: i === 0 } : {});
    assert.ok(petal.collected, 'picked');
  });
}

test('a stump is never filled from soft ground: standing still on soft at a stump sits him, and the petal stays in', () => {
  // (a row of its own, laid without the level check so a stump can sit by a soft bed's end: its spot reaches onto the soft)
  setDifficulty('normal');
  const layout = stumpToyLayout('normal');
  const sim = toy('normal');
  const s = w5Of(sim).stumps![2];
  // make the bark under the third stump's near half soft for this run only (the engine's own platform list)
  const plats = (sim.e as unknown as { platforms: Platform[] }).platforms;
  const bed = plats.find((q) => q.soft)!;
  const under = plats.find((q) => !q.soft && q.x <= s.x && q.x + q.width >= s.x && Math.abs(q.y - s.y) < 1)!;
  assert.ok(bed && under && layout);
  (under as Platform & { soft?: true }).soft = true;
  // (W5Play reads the soft platforms once, as the stage starts: hand it this one too)
  (sim.e as unknown as { w5: { softPlats: Platform[] } }).w5.softPlats.push(under);
  const petal = sim.collectibles.find((c) => c.id === s.petalId)!;
  // (standing there from the start: never filled; then a step and a stop on it: he sits, and it is still never filled)
  sim.stand(s.x - 10, s.y);
  for (let i = 0; i < 30 * 2; i++) sim.frame();
  assert.ok(shut(sim, petal), 'never filled from soft, even before he has moved');
  for (let i = 0; i < 3; i++) sim.frame({ right: true });
  for (let i = 0; i < 30 * 2; i++) sim.frame();
  assert.ok(shut(sim, petal), 'the petal stays in the stump');
  assert.ok((sim.e as unknown as { w5: { held: boolean } }).w5.held, 'stopped on soft, he sat');
});

test('lay.ts refuses a toy whose stump stands on soft ground', () => {
  const L = stumpToyLayout('normal');
  const beats = L.beats.map((b) => (b.name.startsWith('C') ? { ...b, floors: b.floors!.map((f) => ({ ...f, soft: true as const })) } : b));
  assert.throws(() => layDirect(threadFixtureLevel(STUMP_TOY), { ...L, beats }, 'normal'), /soft ground/);
});
