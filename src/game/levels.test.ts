import './headlessDom.ts'; // (a page: the stages asked are the ones played, 4-D and 5-M among them)
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { DOT_STAGE_ID, MEECA_STAGE_ID } from './extraStages.ts';
import { backTo, newHome } from './homeFlowers.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { KNOWN_FINDS, lessKnown } from './knownFindsHarness.ts';
import { buildStage, generateStage, setLayoutVariant } from './stageGenerator.ts';
import { validateAsJudged, validateStage } from './levelCheck.ts';
import { LEVEL_ATTEMPTS } from './levelSeeds.ts';
import { missionOf, SKILL_BY_ID } from './skills.ts';
import { isGen2Stage } from './gen2/game.ts';
import { builtOnGen2 } from './stageGenerator.ts';
import { hallRests } from './hallView.ts';
import { crestsOf, treetopsOf } from './swoop.ts';
import type { SlideCourse } from './w7Slide.ts';
import { isTop } from './clawRoot.ts';
import { onChairToy } from './direct/chairsToy.ts';
import { threadFixtureLevel, toyLayoutOf, WHOLE_TOYS } from './threadFixtureStage.ts';
import { PHYS } from './physics.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { RealPlay } from './realPlay.ts';
import { dugCols, leftOf, type DugHall } from './dugHall.ts';
import { playCatch } from '../../tools/difficulty/catchHand.ts';

const levels = generateAllLevels();
/** the two that are not Pokey's to walk: Dot's flight has no floor and Meeca's walk ends at a tree, so each is held to its own bar, on every roll, in its own test
 *  (dotFlightStage.test.ts, meecaStage.test.ts) */
const own = (l: { id: string }): boolean => l.id === DOT_STAGE_ID || l.id === MEECA_STAGE_ID;
const walked = levels.filter((l) => !own(l));

test('every shipped level passes the reachability validator', () => {
  assert.equal(levels.length - walked.length, 2, 'only those two are asked elsewhere');
  for (const l of walked) {
    const stage = generateStage(l);
    // (as the game judges it: 1-1 on its flown arcs, levelCheck.ts validateAsJudged; changed, INT-1-1: the re-lay's 253-256 px double test)
    const res = validateAsJudged(stage);
    const errors = lessKnown(l.id, res.errors);
    assert.equal(errors.length, 0, `${l.id} (${l.objectiveType}): ${errors.slice(0, 3).join('; ')}`);
  }
});

test('the seed table is complete and not stale', () => {
  // (the new generator's stages ship their own curated rolls, gen2/seeds.ts: the old table has no entry for them)
  for (const l of walked) {
    if (isGen2Stage(l)) assert.equal(LEVEL_ATTEMPTS[l.id], undefined, `${l.id} is built by gen2: no old seed`);
    else assert.notEqual(LEVEL_ATTEMPTS[l.id], undefined, `missing seed for ${l.id}`);
  }
});

test('generation is deterministic', () => {
  for (const l of levels.filter((_, i) => i % 7 === 0)) {
    const a = JSON.stringify(buildStage(l, 0));
    const b = JSON.stringify(buildStage(l, 0));
    assert.equal(a, b, l.id);
  }
});

test('stages are long and grow by world (about two and a quarter minutes in World 1 to about four in World 10)', () => {
  // (as PLAYED they are held to seconds, and none past five minutes, by stageQuality.test.ts; 5-M's length is meecaStage.test.ts's)
  const ord = walked.filter((l) => l.objectiveType !== 'boss_lair' && l.objectiveType !== 'ascent');
  assert.ok(Math.min(...ord.map((l) => l.levelWidth)) >= 6000, 'no ordinary stage can be cranked through in half a minute');
  assert.ok(Math.max(...ord.map((l) => l.levelWidth)) <= 30000, 'and none outgrows the cap');
  const avg = (w: number) => { const xs = ord.filter((l) => l.worldIndex === w).map((l) => l.levelWidth); return xs.reduce((a, b) => a + b, 0) / xs.length; };
  for (let w = 2; w <= 10; w++) assert.ok(avg(w) > avg(w - 1) * 0.98, `world ${w} is not shorter than world ${w - 1}`);
  assert.ok(avg(10) > avg(1) * 1.4, 'World 10 stages are well over a third longer than World 1 stages');
  // timed stages give enough time to finish them at a steady run
  for (const l of ord) if (l.timeLimit) assert.ok(l.timeLimit >= 120, `${l.id} time limit is too tight`);
});

test('ascent stages get taller by world', () => {
  const h = (w: number) => levels.find((l) => l.worldIndex === w && l.objectiveType === 'ascent')!.levelHeight;
  assert.ok(h(10) > h(1));
});

/**
 * A STRETCH NOTHING CAN PUT HIM BACK ON (the lead's ruling, 2026-12-22, DIRECT-58). The rule is that nobody walks more than 2300 px again after
 * a fall. Between these two flags no fall is there to have: 5-8's silent walk, where a "CHECKPOINT!" would stand beside his look at the great
 * flower. The row spares that one gap, by its two x's, and only while this file's last test proves it, in the same run: him crossing it on
 * both settings, jumping at every rhythm and turning back, and no drop he can reach, nothing that hurts, nothing that breaks for good. The
 * 2300 does not move, and every other stretch of every stage is held to it. A row whose flags have moved is red too
 */
const SAFE_STRETCH: ReadonlyArray<{ id: string; x0: number; x1: number; hoard?: true }> = [{ id: '5-8', x0: 23637, x1: 27307 },
  // (9-9's four long rooms, 2,810, 3,420, 2,490 and 2,570 px: the lead's ruling, 12-30. A flag in the middle would shut him in: the stage is built again when he comes back after closing the game, so the things lie where they lay at
  //  first, the sock on the near side of the hot floor and he beyond it. Nothing in them takes a life; this file's last test but one plays each, late, sloppy and wild, on both settings (direct/hoardCosts.ts). One px longer, and it is red)
  { id: '9-9', x0: 0, x1: 2810, hoard: true }, { id: '9-9', x0: 2810, x1: 6230, hoard: true }, { id: '9-9', x0: 8230, x1: 10720, hoard: true }, { id: '9-9', x0: 12540, x1: 15110, hoard: true }];

/**
 * the flag gaps a player walks (ENG-TESTS): along x from the stage's left edge; or, on a stage whose flags carry `order` (a LOOP,
 * DirectLayout.flagsMet: the engine takes them in that order, gen2/tower.ts flagFurther, and levelCheck reads it), in that order
 * starting from the SPAWN's x, each |dx|. Each under 2300 px, the last within 2000 of the exit. Every other stage exactly as before
 */
/** the most a lost life may cost him round the slide (s) */
const SLIDE_LOST = 30;
function flagGaps(s: GeneratedStage, safe: ReadonlyArray<{ x0: number; x1: number }> = []): string[] {
  const cps = s.checkpoints ?? [];
  // (a flag's met order, where the stage lays one: read loosely, so this reads a stage built before or after the field landed)
  const ord = (c: unknown): number | undefined => (c as { order?: number }).order;
  const out: string[] = [];
  // (Matt's slide, w7Slide.ts: seen from behind, a minute long, with flags of its own down the chute. Its stretch is no walk: what a lost life costs there is counted in seconds, from the
  //  last flag to the first of its own, between them, and from the last of them to the flag he comes out at. "About 30 s of what he has done": the lead, 12-24)
  const slide = (s as { proto?: { slide?: { breaks: { x0: number }; chamberFlag: { x: number }; normal: SlideCourse; easy: SlideCourse } } }).proto?.slide;
  if (slide) {
    const before = Math.max(0, ...cps.filter((c) => c.x < slide.breaks.x0).map((c) => c.x), s.spawnX);
    for (const c of [slide.normal, slide.easy]) {
      const at = [-(slide.breaks.x0 - before) / PHYS.maxRun, ...c.flags.map((z) => z / c.speed), c.length / c.speed];
      at.slice(1).forEach((t, i) => { if (t - at[i] > SLIDE_LOST) out.push(`the slide: ${(t - at[i]).toFixed(1)} s from one flag to the next, up to ${t.toFixed(1)} s down it`); });
    }
  }
  if (cps.some((c) => ord(c) !== undefined)) {
    let prev = s.spawnX;
    for (const c of [...cps].sort((a, b) => (ord(a) ?? 0) - (ord(b) ?? 0))) {
      if (slide && c.x === slide.chamberFlag.x) { prev = c.x; continue; }
      if (Math.abs(c.x - prev) >= 2300) out.push(`met-order flag gap ${Math.round(prev)}->${Math.round(c.x)} ${Math.round(Math.abs(c.x - prev))}`);
      prev = c.x;
    }
    if (Math.abs(s.exitTotemX - prev) >= 2000) out.push(`last flag ${Math.round(prev)} too far from the exit ${Math.round(s.exitTotemX)} (${Math.round(Math.abs(s.exitTotemX - prev))})`);
    return out;
  }
  // (A HALL HE DIGS, 7-6; the lead's ruling, 12-24: the rule's sense is what a lost life costs him, not px. Such a hall is 2,880 px wide and stands whole till he has dug it, so no flag can stand in it. Its own
  //  width is left out while (a) nothing in it can take a heart or drop him out of it: this file's last test plays that, in the same run, for every hall of every stage; (b) a flag stands within 300 px past its
  //  way out; (c) it is the only one between the two flags. All the ground on both sides of it counts)
  const dug = (a: number, b: number) => { const own = hallsIn(s).filter((h) => h.x0 >= a && h.x1 <= b); return own.length === 1 && cps.some((c) => c.x > own[0].x1 && c.x <= own[0].x1 + 300) ? own[0].x1 - own[0].x0 : 0; };
  let prev = 0;
  if (slide) prev = slide.chamberFlag.x;
  for (const c of cps) { if (slide && c.x <= slide.chamberFlag.x) continue; if (c.x - prev - dug(prev, c.x) >= 2300 && !safe.some((q) => q.x0 === prev && q.x1 === c.x)) out.push(`flag gap ${c.x - prev}`); prev = c.x; }
  if (s.exitTotemX - prev >= 2000) out.push('last flag too far from goal');
  return out;
}

/**
 * A LEVEL WHERE EVERY TREE IS A PLACE HE IS PUT BACK AT (8-1's boughs, sunLeaves.ts; ENG-W5T; the lead's ruling, 12-25). THIS RULE HOLDS ONLY FOR A LEVEL WHERE A FALL COSTS NEITHER A HEART NOR A LIFE: a
 * lost life would take him back to his flag, and then the flags' own 2300 is the rule. Here a fall sets him down on his last tree, whole (directLevel81.test.ts drops him at every one, unprotected, on both settings). So the walk a fall can cost is from tree to tree, not from flag to flag: each has a floor, and none is 2300 px or more from the next, along and up. Beyond the last tree, on the way out, nothing puts him
 * back at all: there a floor lies under every place from the ground beyond the last leaf to the door, never deeper than 700 px under it
 */
function sunBack(s: GeneratedStage): string[] {
  const row = s.sun!.row, T = row.trees, out: string[] = [], leaves = new Set(s.sun!.ids), F = s.platforms.filter((p) => !leaves.has(p.id)), last = row.last;
  T.forEach((t, i) => {
    if (!F.some((p) => t.x >= p.x && t.x <= p.x + p.width && Math.abs(p.y - t.y) <= 2)) out.push(`he comes back at tree ${i}, ${Math.round(t.x)}, ${Math.round(t.y)}, and no floor is there`);
    const n = T[i + 1], far = n ? Math.hypot(n.x - t.x, n.y - t.y) : last ? last.land - t.x : 0; if (far >= 2300) out.push(`${Math.round(far)} px from tree ${i} to the next place to come back to`);
  });
  if (last) for (let x = last.land + 10; x < s.exitTotemX; x += 20) { const y = T[T.length - 1].y; if (!F.some((p) => x >= p.x && x <= p.x + p.width && p.y > y - 700 && p.y <= y + 10)) { out.push(`on the way out nothing is under ${Math.round(x)}`); break; } }
  return out;
}
/** the most a fall may cost him where hands carry him from flag to flag (s) */
const THROWN_LOST = 30;
/**
 * A LEVEL WHERE HE IS THROWN FROM HANDS TO HANDS (8-3, troop.ts; ENG-W5E; the lead's ruling, 12-26). Over a stretch where only hands carry him no flag can stand, and he flies it far faster than he walks: so a stretch of
 * 2300 px or more is judged by what a fall there costs him, in seconds, THROWN_LOST at most. Played in the real engine by the slowest hand that gets through (0.5 s), who falls when he is over the middle of it (six tenths of the
 * way), on both settings: from the fall till he stands at the next flag, with the slower swing she has for who has fallen. Every shorter stretch, and the last, by the 2300 and 2000 px of every level
 */
function thrownBack(s: GeneratedStage): string[] {
  const xs = [0, ...(s.checkpoints ?? []).map((c) => c.x).sort((a, b) => a - b)], out: string[] = s.exitTotemX - xs[xs.length - 1] >= 2000 ? ['last flag too far from goal'] : [];
  xs.slice(1).forEach((x, i) => {
    if (x - xs[i] < 2300) return; if (!s.troop!.monkeys.some((m) => m.x > xs[i] && m.x < x && !m.sits)) { out.push(`flag gap ${x - xs[i]}, and nobody there to throw him`); return; }
    for (const set of ['normal', 'easy'] as const) { const q = playCatch(set, 'slow', 1, undefined, { falls: xs[i] + (x - xs[i]) * 0.6, to: x }).took2; if (!(q <= THROWN_LOST)) out.push(`${set}: ${q.toFixed(1)} s from a fall past ${xs[i]} till he stands at ${x}`); }
  });
  return out;
}
test('thrownBack can go red: 8-3 with the flag after its moon taken out costs more than 30 s, and a stretch with nobody to throw him is a gap as anywhere', () => {
  const s = generateStage(walked.find((l) => l.id === '8-3')!), xs = s.checkpoints!.map((c) => c.x), far = xs.findIndex((x, i) => i > 0 && x - xs[i - 1] >= 2300); assert.deepEqual(thrownBack(s), []); assert.ok(far > 0);
  const gone = thrownBack({ ...s, checkpoints: s.checkpoints!.filter((_, i) => i !== far) }); assert.equal(gone.length, 2, gone.join('; ')); assert.ok(gone.every((q) => / s from a fall /.test(q)), gone.join('; '));
  assert.match(thrownBack({ ...s, troop: { ...s.troop!, monkeys: [] } }).join(), /nobody there to throw him/);
});
/** the halls a stage lets fall where he dug, each from side to side */
function hallsIn(s: GeneratedStage): Array<{ x0: number; x1: number }> { return ((s as unknown as { dug?: DugHall[] }).dug ?? []).filter((h) => h.falls).map((h) => ({ x0: h.x0, x1: leftOf(h, dugCols(h)) })); }

test('sunBack can go red: a tree 2300 px on from the one before, one with no floor, and a hole on the way out are each named', () => {
  const s = generateStage(walked.find((l) => l.id === '8-1')!), row = s.sun!.row, bough = (i: number) => s.platforms.find((p) => !s.sun!.ids.includes(p.id) && Math.abs(p.y - row.trees[i].y) <= 2 && row.trees[i].x >= p.x && row.trees[i].x <= p.x + p.width)!;
  assert.deepEqual(sunBack(s), []);
  const far = structuredClone({ ...s, sun: s.sun }) as GeneratedStage; (far.sun!.row.trees as unknown[]).splice(6, 5); assert.ok(sunBack(far).some((q) => / px from tree 5 /.test(q)), sunBack(far).join());
  const gone = bough(8).id; assert.ok(sunBack({ ...s, platforms: s.platforms.filter((p) => p.id !== gone) }).some((q) => /tree 8/.test(q)));
  const low = row.last!.land + 900; assert.ok(sunBack({ ...s, platforms: s.platforms.filter((p) => !(low >= p.x && low <= p.x + p.width) || s.sun!.ids.includes(p.id)) }).some((q) => /way out/.test(q)));
});

test('flagGaps: a loop is walked in its met order from the spawn (a 2400 gap in that order is RED); a stage without order by x as before', () => {
  const st = (cps: Array<{ x: number; order?: number }>, spawnX: number, exit: number) => ({ spawnX, exitTotemX: exit, checkpoints: cps.map((c) => ({ y: 0, reached: false, ...c })) }) as unknown as GeneratedStage;
  // (a loop: west from the spawn, then east past it; by x it would read 700 -> 1200 -> 2900, fine; in met order from 1500 too)
  assert.deepEqual(flagGaps(st([{ x: 700, order: 0 }, { x: 1200, order: 1 }, { x: 2900, order: 2 }], 1500, 4500)), []);
  // (planted: one met-order gap of 2400: 1200 -> 3600)
  assert.deepEqual(flagGaps(st([{ x: 700, order: 0 }, { x: 1200, order: 1 }, { x: 3600, order: 2 }], 1500, 4500)), ['met-order flag gap 1200->3600 2400']);
  // (no order: by x from 0, exactly as before)
  assert.deepEqual(flagGaps(st([{ x: 2000 }, { x: 4000 }], 100, 5500)), []);
  assert.deepEqual(flagGaps(st([{ x: 2400 }], 100, 3000)), ['flag gap 2400']);
  // (the slide: its own flags count, in seconds; planted: without them the way from the start to the end of the chute is red)
  const course = (flags: number[]) => ({ speed: 8.5, length: 518, flags }), slid = (flags: number[]) => ({ ...st([{ x: 2200 }, { x: 5278 }], 220, 6000), proto: { slide: { breaks: { x0: 3300 }, chamberFlag: { x: 5278 }, normal: course(flags), easy: course(flags) } } }) as unknown as GeneratedStage;
  assert.deepEqual(flagGaps(slid([172, 225, 275, 307])), []);
  assert.equal(flagGaps(slid([])).length, 2);
  // (a hall he digs, 1000 to 3880, between two flags: spared with a flag right past it. RED: too much road beside it, no flag within 300 px of its way out, two of them in one gap)
  const hall = (x0: number) => ({ x0, y: 0, rows: ['.........', '#########'], falls: { door: { c: 7, r: 1 } } }), dugBy = (cps: number[], ...halls: number[]) => flagGaps({ ...st(cps.map((x) => ({ x })), 0, cps.at(-1)! + 100), dug: halls.map(hall) } as unknown as GeneratedStage);
  assert.deepEqual([dugBy([900, 4000], 1000), dugBy([900, 4181], 1000), dugBy([4000], -1400), dugBy([900, 6900], 1000, 3890)], [[], ['flag gap 3281'], ['flag gap 4000'], ['flag gap 6000']]);
});

/** a flight's places to come back to: each crown, on the leaves he stands on, and the foot of the wood, on a floor; what is wrong with them */
function flightRests(s: Pick<GeneratedStage, 'swoop' | 'platforms' | 'spawnX' | 'exitTotemX'>): string[] {
  const row = s.swoop!, T = treetopsOf(row), at = crestsOf(row).map((c) => ({ x: c.x, y: c.y })), foot = row.foot, out: string[] = [];
  for (const c of at) if (Math.abs(T.at(c.x) - c.y) > 2 || !T.crown(c.x)) out.push(`he comes back at ${Math.round(c.x)}, ${Math.round(c.y)}, and no crown is there`);
  if (foot && !s.platforms.some((p) => !p.broken && foot.x >= p.x && foot.x <= p.x + p.width && Math.abs(p.y - foot.y) <= 2)) out.push(`he comes back at ${foot.x}, ${foot.y}, and no floor is there`);
  const xs = [s.spawnX, ...at.map((c) => c.x), ...(foot ? [foot.x] : []), s.exitTotemX]; for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] >= 2300) out.push(`${Math.round(xs[i] - xs[i - 1])} px between two places to come back to, from ${Math.round(xs[i - 1])}`);
  return out;
}
test("planted: a flight's places to come back to: two of them 2,300 px apart, a foot of the wood with no floor", () => {
  const s = generateStage({ ...levels.find((l) => l.id === '8-6')!, unlocked: true }), row = s.swoop!; assert.deepEqual(flightRests(s), []);
  assert.match(flightRests({ ...s, swoop: { ...row, waves: row.waves.map((w, i) => (i === 5 ? { ...w, air: 2400 } : w)) } }).join(), /px between two places to come back to/);
  assert.match(flightRests({ ...s, swoop: { ...row, foot: { ...row.foot!, y: row.foot!.y + 300 } } }).join(), /no floor is there/);
});
test('A LEVEL THAT STANDS ONLY ON ITS TOY YET is held to the same: a flag every 2300 px or nearer, both settings, each on a floor of its own and never on a branch; planted: the flags of one stretch taken out are named', () => {
  assert.ok(Object.keys(WHOLE_TOYS).length >= 1);
  for (const [id, toy] of Object.entries(WHOLE_TOYS)) {
    if (DIRECT_LEVELS[id]) { assert.ok(!DIRECT_LEVELS[toy]); continue; } // (in its place: asked there, below)
    for (const set of ['normal', 'easy'] as const) {
      const s = onChairToy(toy, toyLayoutOf(toy)!, set, () => generateStage(threadFixtureLevel(toy), set)), cps = [...(s.checkpoints ?? [])].sort((a, b) => a.x - b.x); assert.deepEqual(flagGaps({ ...s, checkpoints: cps }), [], `${id}, ${set}`);
      for (const c of cps) assert.ok(s.platforms.some((p) => !p.broken && !(s.clawRoots ?? []).some((r) => isTop(r, p.id)) && c.x >= p.x + 20 && c.x <= p.x + p.width - 20 && Math.abs(p.y - c.y) <= 2), `${id}, ${set}: the flag at ${Math.round(c.x)}`);
      const far = cps.findIndex((c, i) => i > 0 && i < cps.length - 1 && cps[i + 1].x - cps[i - 1].x >= 2300); assert.ok(far > 0); assert.equal(flagGaps({ ...s, checkpoints: cps.filter((_, i) => i !== far) }).length, 1, `${id}: planted`);
    }
  }
});
test('every level has a flag every ~1500px (never more than 2300 apart) and a lives-safe spawn', () => {
  for (const l of walked) {
    if (l.objectiveType === 'boss_lair' || l.objectiveType === 'ascent') continue;
    const s = generateStage(l);
    const cps = s.checkpoints ?? [];
    // (a level of the Golem's halls lays no flag: a life lost in a hall brings him back to that hall, as it was when he came in: hallView.ts hallRests, proven in the real engine for every hall,
    //  with the end of every fall there: hall.test.ts. So: one such place to each hall and one before the face, each on a floor. The lead's ruling, 12-24)
    const rests = hallRests(s);
    if (rests) {
      assert.equal(rests.length, (s.golemHalls ?? []).length + 1, `${l.id}: a place to come back to for each hall, and one before the face`);
      for (const q of rests) assert.ok(s.platforms.some((p) => !p.broken && q.x >= p.x && q.x <= p.x + p.width && Math.abs(p.y - q.y) <= 2), `${l.id}: he comes back at ${Math.round(q.x)}, ${Math.round(q.y)}, and no floor is there`);
      continue;
    }
    // (THE ROAD HOME BY THE FLOWERS has no flag, and no life to lose: directLevel84.test.ts drops him into every gap of it, and his hearts and lives stay whole. What the rule is for holds all the same: every
    //  place he is put back at, by a fall or by the dark, has a floor, and none is further from the next than two flags may be)
    if (s.homeFlowers) {
      for (const r of s.homeFlowers) {
        const at = [r.door, ...r.flowers.map((_, i) => backTo(r, { ...newHome(r), phase: 'out', last: i })), ...r.flowers, ...(r.quiet ? [r.quiet] : []), r.bed];
        for (const q of at) assert.ok(s.platforms.some((p) => !p.broken && q.x >= p.x && q.x <= p.x + p.width && Math.abs(p.y - q.floor) <= 2), `${l.id}: he comes back at ${Math.round(q.x)}, ${Math.round(q.floor)}, and no floor is there`);
        const xs = at.map((q) => q.x).sort((a, b) => a - b); for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] < 2300, `${l.id}: ${xs[i] - xs[i - 1]} px between two places to come back to`);
      }
      continue;
    }
    // (the old generator's spacing; a gen2 stage lays its flags by the clock, at its rests and every 35 s, as far apart as the
    // hand-built stages have them: gen2/game.test.ts)
    const known = KNOWN_FINDS.find((q) => q.id === l.id);
    if (known) {
      // (a named find: its flags in the order they STAND, no stretch longer than the number it is named with)
      const xs = [0, ...cps.map((c) => c.x).sort((a, b) => a - b)], longest = Math.max(...xs.slice(1).map((x, i) => x - xs[i]));
      assert.ok(longest <= known.flagGap, `${l.id}: ${Math.round(longest)} px between two flags, more than the ${known.flagGap} it is named with`);
      assert.ok(longest >= 2300, `${l.id}: no stretch is over the rule now: take it off knownFindsHarness.ts`);
      assert.ok(s.exitTotemX - xs[xs.length - 1] < 2000, `${l.id}: last flag too far from goal`);
    } else if (!builtOnGen2(l)) {
      // (each tree of the leaves that fold is a place to come back to, on a level where a fall costs neither a heart nor a life, and only there: sunBack)
      // (A FLIGHT HAS NO FLAG WHERE NO LIFE CAN BE LOST ON IT, and only there: nothing on the level hurts, and directLevel86.test.ts plays that nothing takes a heart or a life. What the rule is for holds all the same:
      //  every place he is put back at, each crown and the foot of the wood, has ground under him, and none is further from the next than two flags may be. The lead's yes, 12-26)
      if (s.swoop) assert.deepEqual([s.enemies.length, (s.zones ?? []).length, s.waterY, s.fallPrice ?? null], [0, 0, undefined, null], `${l.id}: a life can be lost here: it needs its flags`);
      const faults = s.swoop ? flightRests(s) : s.sun ? sunBack(s) : s.troop ? thrownBack(s) : flagGaps(s, SAFE_STRETCH.filter((q) => q.id === l.id));
      assert.deepEqual(faults, [], `${l.id}: ${faults.join('; ')}`);
    }
    // (a gen2 stage of a world whose pits are soft has no water but its sections' own creeks (World 6's water gaps): a fall lands in a
    // mossy pit with a step out, gen2/DESIGN.md B1 and B11; nor does one whose pits are the void, World 8's canopy: a fall from a lit
    // bough is past the stage's foot, a life; World 7's void chasms show the dirty water far below, so they carry the water line)
    const g2 = (s as { gen2?: { budget: { pit: string }; falls?: Array<{ kind: string }> } }).gen2;
    const soft = builtOnGen2(l) && (g2?.budget.pit === 'soft' || (g2?.budget.pit === 'void' && l.worldIndex === 8)) && !(g2.falls ?? []).some((f) => f.kind === 'water');
    if (soft) assert.equal(s.waterY, undefined, `${l.id}: soft or void pits, no water`);
    // (a turning spire carries no water (spire/spireKinds.ts: 'water (no round draw)'). The rule's purpose, that a fall never goes on for
    //  ever, is asked of it another way, at least as hard: spireFallFaults below. The lead's ruling 12-21 5:36 PM, DIRECT-49B)
    else if ((s as { spire?: unknown }).spire && s.waterY === undefined) {
      const faults = spireFallFaults(s);
      assert.deepEqual(faults, [], `${l.id}: a fall could leave the world: ${faults.join('; ')}`);
    }
    // (a fall must END, by water, by a floor or by a price: a level whose drops have a price (`fall`, fallPrice.ts) needs no water. Its proof
    //  is harder than the water was: fallEnds.test.ts drops him into every hole of every such level in the real engine, both settings, and
    //  sees him back on a flag. The lead's ruling 12-22 1:16 PM, DIRECT-55. Not here: RealPlay brings the hidden stages into this file's list)
    else if (s.fallPrice && s.waterY === undefined) continue;
    // (nor does the road home by the flowers: its own still water ends every fall, directLevel84.test.ts drops him into every gap in the real engine, both settings)
    else if (s.homeFlowers && s.waterY === undefined) continue;
    // (nor do the leaves that fold: every fall sets him back on his last tree, whole, or ends on a floor under the way; directLevel81.test.ts drops him at three places between every two trees and along the way out, in
    //  the real engine, unprotected, on both settings. ENG-W5T)
    else if (s.sun && s.waterY === undefined) continue;
    // (nor do the sleepwalkers: every fall ends in his own hands, he is their bridge. directLevel87.test.ts drops him into every gap of the built ground in the real engine, edge to edge, both settings, four speeds,
    //  pulling down and out again: red without his catch, and red for a gap that has none. The lead's ruling, 12-25)
    else if (s.sleepwalk && s.waterY === undefined) continue;
    // (nor does a flight: the leaves stop every fall and throw him back on his last crown. directLevel86.test.ts plays it in the real engine with four thumbs that do not know how, one never held: thrown back every
    //  time, on a crown, his hearts and lives whole. ENG-SWIM)
    else if (s.swoop && s.waterY === undefined) continue;
    // (nor does the monkeys' catch: whoever is lost is set down on the last bough he stood on. directLevel83.test.ts drops him into every gap in the real engine, both settings)
    else if (s.troop?.level && s.troop.rests?.length && s.waterY === undefined) continue;
    // (nor do two worlds on one tree: the mist sets him back on the last floor he stood on, awake or asleep. directLevel82.test.ts lets him go off both ends of every floor and in every gap of either world, in the real
    //  engine, unprotected, both settings, his hearts and lives whole: red where the mist does not catch him. DIRECT-65)
    else if (s.dream && s.waterY === undefined) continue;
    // (nor do the bent trees: who falls is on his tree again, and off a walk back on it. directLevel97.test.ts drops him off both ends of every ledge and walk and into every gap in the real engine, both settings, still and
    //  held either way, his hearts and lives whole: red where the catch is out. The lead's ruling, 12-30. ENG-STEPFOOT)
    else if (s.bentTrees && s.waterY === undefined) continue;
    // (and a level laid by hand whose ground goes from edge to edge with no gap, every floor over a floor below it: the spire's own proof, asked of the built stage. 8-8's three trees)
    else if (DIRECT_LEVELS[l.id] && s.waterY === undefined && !spireFallFaults(s).length) continue;
    else assert.ok(s.waterY !== undefined && s.waterY > s.spawnY, `${l.id} has water below the spawn`);
  }
});

/** a stage with a spire and no water PROVES no fall can leave the world, from the BUILT stage: (1) the ground down to the world's bottom
 *  (the foot and, under each ring, the ring below's blocks) covers it from its left edge to its right with no gap; (2) every floor above
 *  that ground lies wholly over a floor below it (at every x of it, a floor whose top is lower, or ground to the bed at its own top):
 *  a miss lands on something */
function spireFallFaults(s: GeneratedStage): string[] {
  const W = s.config.levelWidth, H = s.config.levelHeight, out: string[] = [];
  const toBed = (p: { y: number; height: number }) => p.y + p.height >= H;
  let reach = 0;
  for (const [a, b] of s.platforms.filter(toBed).map((p) => [p.x, p.x + p.width] as const).sort((p, q) => p[0] - q[0])) {
    if (a > reach) out.push(`no ground to the bed over x ${Math.round(reach)}..${Math.round(a)}`);
    reach = Math.max(reach, b);
  }
  if (reach < W) out.push(`no ground to the bed over x ${Math.round(reach)}..${W}`);
  for (const p of s.platforms) {
    if (toBed(p)) continue;
    const xs = [...Array.from({ length: Math.floor(p.width / 10) + 1 }, (_, i) => p.x + i * 10), p.x + p.width];
    // (under it: a floor whose top is lower (itself held to this rule), or ground to the bed at the same top (he stands on it there))
    const bare = xs.find((x) => !s.platforms.some((q) => q !== p && (q.y > p.y || (q.y === p.y && toBed(q))) && q.x <= x && x <= q.x + q.width));
    if (bare !== undefined) out.push(`the floor at y ${Math.round(p.y)} x ${Math.round(p.x)}..${Math.round(p.x + p.width)}: nothing under it at x ${Math.round(bare)}`);
  }
  return out;
}

test('8-8 needs no water because its ground has no gap, and for no other reason: one gap cut into it, and the proof is red (the lead, 12-25)', () => {
  const l = levels.find((x) => x.id === '8-8')!, s = generateStage(l); assert.equal(s.waterY, undefined); assert.deepEqual(spireFallFaults(s), []);
  const H = s.config.levelHeight, i = s.platforms.findIndex((p) => p.y + p.height >= H && p.width > 400), g = s.platforms[i], at = g.x + 150, wide = 120;
  const cut = [...s.platforms.slice(0, i), { ...g, width: at - g.x }, { ...g, x: at + wide, width: g.x + g.width - at - wide }, ...s.platforms.slice(i + 1)];
  assert.ok(spireFallFaults({ ...s, platforms: cut }).some((f) => f.startsWith('no ground to the bed')), `a gap of ${wide} px at ${Math.round(at)}`);
});

// --- the validator must actually catch broken levels ---------------------------------------

function broken(id: string, mutate: (s: GeneratedStage) => void) {
  const l = levels.find((x) => x.id === id)!;
  const s = buildStage(l, LEVEL_ATTEMPTS[id] ?? 0);
  assert.equal(validateStage(s).ok, true, 'baseline must be valid');
  mutate(s);
  return validateStage(s);
}

test('validator rejects a pit that is too wide to jump', () => {
  const r = broken('1-1', (s) => {
    const banks = s.platforms.filter((p) => p.height >= 50).sort((a, b) => a.x - b.x);
    // shove everything after the first gap 400px to the right
    const gapAt = banks.findIndex((b, i) => i > 0 && b.x > banks[i - 1].x + banks[i - 1].width + 10);
    for (const p of s.platforms) if (p.x >= banks[gapAt].x) p.x += 400;
    s.exitTotemX += 400;
    for (const c of s.collectibles) if (c.x >= banks[gapAt].x) c.x += 400;
    for (const c of s.checkpoints ?? []) if (c.x >= banks[gapAt].x) c.x += 400;
    for (const e of s.enemies) if (e.x >= banks[gapAt].x) { e.x += 400; e.patrolMinX += 400; e.patrolMaxX += 400; }
  });
  assert.equal(r.ok, false);
});

test('validator rejects a cliff whose climbing vine is removed', () => {
  const cliffy = levels.find((l) => l.objectiveType !== 'ascent' && buildStage(l, LEVEL_ATTEMPTS[l.id] ?? 0).meta!.chunks.some((c) => /^cliff/.test(c)));
  assert.ok(cliffy, 'some level has a cliff');
  const r = broken(cliffy!.id, (s) => { s.vines = s.vines.filter((v) => v.vineType === 'swing_liana'); });
  assert.equal(r.ok, false);
});

test('validator rejects a wide swing gap with no liana', () => {
  // (judged as at the stage just before the one that needs the leaf (skills.ts; 4-2 since DIRECT-42, it was 4-7): with the leaf the glide
  //  may carry him over a gap a liana spans. The first stage with a wide swing gap, 4-4, now comes after the leaf, so its liana-less copy
  //  is judged as at that stage, in its own world)
  const wide = levels.find((l) => buildStage(l, LEVEL_ATTEMPTS[l.id] ?? 0).meta!.chunks.some((c) => /^swing3[1-9]/.test(c)));
  assert.ok(wide, 'some level has a wide swing gap');
  const m = missionOf(SKILL_BY_ID.glide.requiredFromStage) - 1;
  const r = broken(wide!.id, (s) => {
    s.vines = s.vines.filter((v) => v.vineType !== 'swing_liana');
    if ((s.config.worldIndex - 1) * 10 + s.config.miniIndex > m) s.config = { ...s.config, worldIndex: Math.floor((m - 1) / 10) + 1, miniIndex: ((m - 1) % 10) + 1 };
  });
  assert.equal(r.ok, false);
});

test('validator rejects an exit hanging in mid air', () => {
  const r = broken('1-3', (s) => { s.exitTotemY -= 300; });
  assert.equal(r.ok, false);
});

test('random layout variants are always beatable, and the same variant gives the same layout', () => {
  setLayoutVariant(null);
  const sample = walked.filter((l) => l.objectiveType !== 'boss_lair' && !l.secret);
  for (const variant of [1, 2, 777, 424242]) {
    setLayoutVariant(variant);
    for (const l of sample.filter((_, i) => i % 3 === variant % 3)) {
      const a = JSON.stringify(generateStage(l).platforms);
      const stage = generateStage(l);
      assert.equal(JSON.stringify(stage.platforms), a, `${l.id} variant ${variant} not repeatable`);
      const res = validateAsJudged(stage); // (1-1 on its flown arcs: INT-1-1)
      const errors = lessKnown(l.id, res.errors);
      assert.equal(errors.length, 0, `${l.id} variant ${variant}: ${errors.slice(0, 3).join('; ')}`);
    }
  }
  setLayoutVariant(null);
});

test('different variants give different layouts, but boss lairs stay as designed', () => {
  const l = levels.find((x) => x.id === '2-2')!;
  setLayoutVariant(1);
  const a = JSON.stringify(generateStage(l).platforms);
  setLayoutVariant(2);
  const b = JSON.stringify(generateStage(l).platforms);
  assert.notEqual(a, b);
  const boss = levels.find((x) => x.objectiveType === 'boss_lair')!;
  setLayoutVariant(1);
  const b1 = JSON.stringify(generateStage(boss).platforms);
  setLayoutVariant(2);
  assert.equal(JSON.stringify(generateStage(boss).platforms), b1);
  setLayoutVariant(null);
});

test('random layouts are not stuck in "safe mode": vine-swing stages really have swing vines', () => {
  const vineLevels = levels.filter((l) => l.objectiveType === 'vine_runner' && l.worldIndex * 10 + l.miniIndex > 40);
  // (by name: 9-3 and 9-4 were two of them till their own hand-made levels stood, World 9, 12-28; a level that comes or goes is written down here)
  assert.deepEqual(vineLevels.map((l) => l.id), ['4-4', '6-7', '8-3', '8-5', '10-6']);
  let withSwing = 0;
  for (const l of vineLevels.slice(0, 12)) {
    setLayoutVariant(777);
    const stage = generateStage(l);
    // (the old generator's swing chunks, or a gen2 stage's lianas: World 6's swing stages; or a DIRECT level's lianas, its hanging lines:
    //  4-4 'Both Hands', DIRECT-44, found by the property, never by its id;
    //  or a moth's feet, which he hangs from and swings and lets go of: 8-5; ENG-W5F)
    if (stage.moths?.length || (stage.meta?.chunks ?? []).some((c) => c.startsWith('swing')) || ((isGen2Stage(l) || stage.direct) && stage.vines.some((v) => v.vineType === 'swing_liana'))
      // (or a direct level whose night monkeys swing him from hand to hand and throw him on, troop.ts: their arms are its lianas; the lead's ruling, 12-26)
      || (stage.direct && (stage.troop?.monkeys ?? []).some((m) => !m.sits && !m.asleep && !m.back))) withSwing++;
  }
  setLayoutVariant(null);
  assert.equal(withSwing, Math.min(12, vineLevels.length), 'a Vine Swing stage came out without a single swing');
});

test('a stretch longer than 2300 px is spared only while nothing on it can put him back: no drop he can reach, nothing that hurts, nothing that breaks for good; planted, one step of the walk gone, RED', async () => {
  // (loaded here, last: the engine's headless page changes what some old stages lay (2-8's flags), and the tests above judge them without it)
  const { CROSSINGS, putBacks } = await import('./direct/crossHarness.ts');
  for (const q of SAFE_STRETCH.filter((k) => !k.hoard)) {
    const xs = (generateStage(levels.find((l) => l.id === q.id)!).checkpoints ?? []).map((c) => c.x);
    assert.ok(xs.includes(q.x0) && xs[xs.indexOf(q.x0) + 1] === q.x1, `${q.id}: its row says flags at ${q.x0} and ${q.x1}, one after the other; they stand at ${xs.slice(-3).join(', ')}`);
    for (const setting of ['normal', 'easy'] as const) assert.deepEqual(putBacks(q.id, setting, q.x0, q.x1, CROSSINGS), [], `${q.id} ${setting}`);
  }
  // (planted: the walk's ninth step is not there)
  const gone = (sim: RealPlay) => {
    const e = sim.e as unknown as { platforms: Array<{ id: number; y: number }>; currentStage: { proto: { w5: { moons: Array<{ follow?: true; steps: Array<{ bark?: number }> }> } } } };
    const id = e.currentStage.proto.w5.moons.find((m) => m.follow)!.steps[8].bark;
    e.platforms.find((p) => p.id === id)!.y += 9000;
  };
  const q = SAFE_STRETCH[0], red = putBacks(q.id, 'normal', q.x0, q.x1, CROSSINGS.slice(0, 1), gone);
  assert.match(red.join('; '), /he fell/, 'the proof sees the hole');
  // (and the row spares its own gap alone)
  const st = (a: number, b: number) => ({ spawnX: 0, exitTotemX: b + 100, checkpoints: [2000, a, b].map((x) => ({ x, y: 0, reached: false })) }) as unknown as GeneratedStage;
  assert.deepEqual(flagGaps(st(4000, 7000), [{ x0: 4000, x1: 7000 }]), []);
  assert.deepEqual(flagGaps(st(4000, 7001), [{ x0: 4000, x1: 7000 }]), ['flag gap 3001']);
});

test("9-9's long rooms are spared only while nothing in them can cost him anything: each played from its flag to the next, late, sloppy and wild, on both settings; planted, a hole in the ground, and a room grown longer, RED", async () => {
  const { HOARD_PLAYS, hoardCosts } = await import('./direct/hoardCosts.ts'), { RealPlay: Play } = await import('./realPlay.ts'), { setDifficulty } = await import('./difficulty.ts'), rows = SAFE_STRETCH.filter((k) => k.hoard);
  assert.deepEqual(rows.map((q) => q.x1 - q.x0), [2810, 3420, 2490, 2570], 'no longer than they were when they were spared');
  try {
    for (const setting of ['normal', 'easy'] as const) for (const q of rows) for (const play of HOARD_PLAYS) {
      setDifficulty(setting); const r = new Play(q.id, 1), xs = (r.stage.checkpoints ?? []).map((c) => c.x), k = xs.indexOf(q.x1) - 1;
      assert.ok(k >= -1 && (k < 0 ? 0 : xs[k]) === q.x0, `${q.id}: its row says flags at ${q.x0} and ${q.x1}, one after the other; they stand at ${xs.join(', ')}`);
      assert.deepEqual(hoardCosts(r, k, play), [], `${q.id} ${setting}`);
    }
    // (planted: the ground of the second hall is not there; and a heart gone on the way)
    setDifficulty('normal');
    assert.match(hoardCosts(new Play('9-9', 1), 0, HOARD_PLAYS[0], (r) => { const p = r.platforms.filter((k) => k.x > 2810 && k.x < 6230 && k.width > 1500)[0]; p.y += 9000; }).join('; '), /he fell/, 'the proof sees the hole');
    assert.match(hoardCosts(new Play('9-9', 1), 0, HOARD_PLAYS[0], (r) => { const f = r.frame.bind(r); let n = 0; r.frame = ((q: Parameters<typeof f>[0]) => { const v = f(q); if (++n === 90) r.p.hp -= 1; return v; }) as typeof r.frame; }).join('; '), /he was hurt/, 'the proof sees the heart');
  } finally { setDifficulty('normal'); }
  const st = (a: number, b: number) => ({ spawnX: 0, exitTotemX: b + 100, checkpoints: [2000, a, b].map((x) => ({ x, y: 0, reached: false })) }) as unknown as GeneratedStage;
  assert.deepEqual(flagGaps(st(2810, 6231), rows), ['flag gap 3421']);
});

test('a hall he digs is left out of the flag gaps only while nothing in it can cost him anything: every such hall of every stage, dug by two hands on both settings, and then wild thumbs from every floor in it (direct/hallCosts.ts; planted red in directLevel76.test.ts)', async () => {
  const own = levels.filter((l) => l.objectiveType !== 'boss_lair').map((l) => ({ id: l.id, n: hallsIn(generateStage(l)).length })).filter((q) => q.n);
  const { HALL_PLAYS, hallCosts } = await import('./direct/hallCosts.ts'), { RealPlay: Play } = await import('./realPlay.ts'), { setDifficulty } = await import('./difficulty.ts');
  try {
    for (const setting of ['normal', 'easy'] as const) for (const { id, n } of own) for (let k = 0; k < n; k++) for (const q of HALL_PLAYS) { setDifficulty(setting); assert.deepEqual(hallCosts(new Play(id, 1), k, q), [], `${id} ${setting}`); }
  } finally { setDifficulty('normal'); }
  console.log(`# halls he digs: ${own.map((q) => `${q.id} ${q.n}`).join(', ') || 'none in the list'}`);
});
