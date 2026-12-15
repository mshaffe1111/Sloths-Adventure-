// THE FINISH PROBE's own test (R-165.662, R-165.663; tools/engine/finishProbe.ts; the lead's rulings (A) 12-01 and the GO 12-02 on
// KIT-W3a-ak's plan), on the REAL engine, both settings. Re-planted by KIT-W3a-ak on the merged line (main's walk-off rule moved every
// 3-1 roll: box aj's no-way plants, seeds 6 and 35, now finish):
//  RED: a 3-1 roll with NO way to the exit, even with the climb down, is refused by that name. Found BY PROPERTY (D151, never a roll
//       number): the first Normal roll in seeds 1-40 that the real engine never takes to the exit door even with the climb down
//       (finishProbe(..., { climbDown: true }).finished false). Re-planted by REL-0106 on release 0.10.6: the old pin, seed 3, finishes
//       since R-165.668's Easy-only rule 4d (an indirect Normal mover, ENG-EASY31-d logs/normal-movers-by-cause.txt);
//  RED (the introduce, R-165.663): a roll of 3-1's kit as it was before beat 2's foot became a stone bank (beat 2 its two roots, its foot
//       a branch) whose first closed floor is the test's thorn storey (Xg1), found BY PROPERTY (ENG-REDS 12-04: the old pin, seed 7,
//       passes that storey on the taught moves since ENG-THORN's beds are open shelves): the roll is refused 'the first climb-down is not
//       an introduce: its storey has a hurt place', naming the trunk, the floor and the bed as built; and the view rule, planted on the
//       real probe with his landing moved 400 px off;
//  GREEN: a roll found BY PROPERTY (greenRoll below; ENG-31FIX 12-05: the pin was Matt's own repro, seed 7 (box ai), whose roll has no way
//       to the exit since the lay and 3-1's pool changed), on the real kit: NOT refused; its first closed floor (beat 2's stone floor, wall to wall)
//       is REPORTED as 'a closed floor whose only way down is a climb down', and the taught moves alone stop there, so the report is true;
//       and in ONE process each setting is the setting played (box aj's own miss: difficulty.ts caches its first read).
// Each roll is laid as the seed list lays it (seedlist.ts: the row's kit and the list's own judge), so the test needs no list file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../src/game/headlessDom.ts';
import { finishProbe, finishVerdict, introduceMiss, probesFinish } from './finishProbe.ts';
import { listJudge } from './listRules.ts';
import { buildGen2Stage, keptFoes } from '../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { QUIET_MAX } from '../../src/game/gen2/seedList.ts';
import { kitLib31, w3TwoRoots } from '../../src/game/gen2/worlds/w3.ts';
import { levelConfig } from '../../src/game/realPlay.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import type { WorldKit } from '../../src/game/gen2/types.ts';

const ID = '3-1';
const row = listedStage(ID)!;
const cfg = generateAllLevels().find((l) => l.id === ID)!;
/** the roll's proven plan as the seed list finds it (seedlist.ts's replay), on Normal (Easy lays Normal's plan), on `kit` */
const replayOf = (seed: number, kit: () => WorldKit = row.kit) => {
  const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, kit);
  const n = buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty: 'normal', also });
  assert.deepEqual(n.gen2.errors ?? [], [], `seed ${seed} lays cleanly`);
  return { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
};
/** replayOf for a search BY PROPERTY: a seed whose roll does not lay cleanly cannot be the found roll, so it is null (skipped), never a
 *  failure of the search (the lead's ruling 12:40 PM 12-15: on the route that takes only the ways the game allows, 3-1's seed 3 on the
 *  kit before beat 2 ends on a roll over the quiet line, 4.3 s; the route that read it under was crediting drops through his own wood,
 *  flown 0/84, reference/qa-reports/ENG-ROUTE/probeUnder-212.txt). Every other caller keeps replayOf's own assertion */
const cleanReplayOf = (seed: number, kit: () => WorldKit = row.kit): ReturnType<typeof replayOf> | null => {
  const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, kit);
  const n = buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty: 'normal', also });
  return (n.gen2.errors ?? []).length ? null : { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
};
/** 3-1's kit as it was before KIT-W3a-ak (beat 2: the shared two roots, its foot a branch), its window kept */
const kitBefore = (): WorldKit => {
  const k = kitLib31();
  return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.map((t) => (t.id === w3TwoRoots.id ? { ...w3TwoRoots, window: t.window } : t)) } };
};
/** play with the listed row's kit swapped (the game builds a listed seed from its row's kit, stageGenerator.ts) */
const withKit = <T>(kit: () => WorldKit, f: () => T): T => {
  const r = row as { kit: () => WorldKit };
  const was = r.kit;
  r.kit = kit;
  try { return f(); } finally { r.kit = was; }
};

/**
 * THE GREEN ROLL, found BY PROPERTY (ENG-31FIX 12-05; D151, never a roll number): the pin was seed 7, 'Matt's own repro', and a roll
 * number names a different stage after every change to the lay or the pool: since the tower's head-room rule, its drop column and 3-1's
 * pool without its one root and cap down, seed 7's roll has NO way to the exit ('no way to the exit (normal): 135 pieces reached with
 * the climb down, the lowest the floor at y 8823', the lay's catch over a fungus step's lip: reference/qa-reports/ENG-31FIX/REPORT.md,
 * engine job 5). The property the tests below name: the first roll in seeds 1-N that the real engine takes to the exit door with the
 * climb down on BOTH settings, that the taught moves alone do not finish on either (it has a closed floor), and that the list's
 * verdict refuses on neither. Found once a process.
 */
let green: { seed: number; rep: ReturnType<typeof replayOf> } | undefined;
const greenRoll = (pin?: number) => {
  if (pin !== undefined) return { seed: pin, rep: replayOf(pin) };
  const N = 40;
  for (let seed = 1; seed <= N && !green; seed++) {
    const rep = replayOf(seed);
    const fits = (['normal', 'easy'] as const).every((d) => finishProbe(levelConfig(ID), rep, d, { climbDown: true }).finished && !finishProbe(levelConfig(ID), rep, d).finished && finishVerdict(levelConfig(ID), rep, d).refuse.length === 0);
    if (fits) { green = { seed, rep }; console.log(`FINISHPROBE counts: the green roll is seed ${seed}, the first of seeds 1-${N} with the property`); }
  }
  assert.ok(green, `no 3-1 roll in seeds 1-${N} finishes with the climb down on both settings, unrefused, with a closed floor: widen the search, never pin a roll`);
  return green;
};
/** PLANT (run by hand, never in CI): FINISH_PIN=7 puts the old pin back, and the three tests it broke go red again */
const PIN = process.env.FINISH_PIN ? Number(process.env.FINISH_PIN) : undefined;

test('the probe judges a down tower only', () => {
  assert.equal(probesFinish(levelConfig(ID)), true);
  assert.equal(probesFinish({ travel: undefined }), false);
  assert.equal(probesFinish({ travel: 'right' } as never), false);
  assert.deepEqual(finishVerdict({ ...levelConfig(ID), travel: 'right' } as never, replayOf(7), 'normal'), { refuse: [] });
});

test('RED: a 3-1 roll (normal) with no way to the exit, even with the climb down, found by that property: refused by name', () => {
  const N = 40;
  let found: { seed: number; rep: ReturnType<typeof replayOf>; reached: number } | undefined;
  for (let seed = 1; seed <= N && !found; seed++) {
    const rep = replayOf(seed);
    const down = finishProbe(levelConfig(ID), rep, 'normal', { climbDown: true });
    if (!down.finished) found = { seed, rep, reached: down.reached.size };
  }
  assert.ok(found, `no 3-1 Normal roll in seeds 1-${N} without a way to the exit: widen the search, never pin a roll`);
  const v = finishVerdict(levelConfig(ID), found.rep, 'normal');
  assert.equal(v.refuse.length, 1, `seed ${found.seed}: ${JSON.stringify(v)}`);
  assert.ok(v.refuse[0].startsWith(`no way to the exit (normal): ${found.reached} pieces reached with the climb down`), `seed ${found.seed}: ${v.refuse[0]}`);
});

test("RED (the introduce): a roll of 3-1's kit before beat 2's stone floor whose first closed floor has a hurt bed under it, found by that property: refused by name", () => {
  // (ENG-REDS 12-04, re-planted BY PROPERTY as the test above is: the pin was seed 7, whose first closed floor was the thorn storey
  //  while World 3's beds were walled hollows. ENG-THORN lays them as open shelves, and on seed 7 the taught moves now pass that storey
  //  (first closed floor y 3074, no bed). The fault is still rolled on this kit: the first Normal roll in seeds 1-N whose first closed
  //  floor, read from the probe's own way and the BUILT stage's hurt places, never from the verdict, has a bed on its storey)
  const N = 20;
  let found: { seed: number; rep: ReturnType<typeof replayOf>; bed: { x0: number; x1: number; y?: number }; x: number; y: number } | undefined;
  for (let seed = 1; seed <= N && !found; seed++) {
    const rep = cleanReplayOf(seed, kitBefore);
    if (!rep) continue;
    const [down, taught] = withKit(kitBefore, () => [finishProbe(levelConfig(ID), rep, 'normal', { climbDown: true }), finishProbe(levelConfig(ID), rep, 'normal')]);
    if (!down.finished || taught.finished) continue;
    const first = down.way.find((w) => w.move.startsWith('CLIMB DOWN') && taught.reached.has(w.from));
    if (!first?.trunk || !down.scene) continue;
    // (the storey: the wood level with the trunk's top; a bed under its line, inside its span, within a storey's depth)
    const T = first.trunk, level = down.scene.plats.filter((p) => p.type !== 'fragile' && Math.abs(p.y - T.topY) <= 2);
    const a = Math.min(T.x, ...level.map((p) => p.x)), b = Math.max(T.x, ...level.map((p) => p.x + p.width));
    const bed = down.scene.hurts.find((h) => h.x1 > a && h.x0 < b && h.y !== undefined && h.y > T.topY && h.y < T.topY + 400);
    if (bed) found = { seed, rep, bed, x: T.x, y: T.topY };
  }
  assert.ok(found, `no roll of the kit before beat 2's stone floor in seeds 1-${N} has a hurt bed on its first closed floor: widen the search, never pin a roll`);
  const v = withKit(kitBefore, () => finishVerdict(levelConfig(ID), found!.rep, 'normal'));
  assert.equal(v.refuse.length, 1, `seed ${found.seed}: ${JSON.stringify(v)}`);
  assert.match(v.refuse[0], /^the first climb-down is not an introduce \(normal\): the trunk at x \d+ off the floor at y \d+ .*: its storey has a hurt place/, `seed ${found.seed}`);
  // (and it names THIS trunk, floor and bed, as built)
  const R = Math.round;
  assert.ok(v.refuse[0].startsWith(`the first climb-down is not an introduce (normal): the trunk at x ${R(found.x)} off the floor at y ${R(found.y)} `), `seed ${found.seed}: ${v.refuse[0]}`);
  assert.ok(v.refuse[0].endsWith(`: its storey has a hurt place (x ${R(found.bed.x0)}-${R(found.bed.x1)}, y ${R(found.bed.y!)})`), `seed ${found.seed}: ${v.refuse[0]}`);
});

test('RED (the introduce, the view): the green roll on the real kit with his landing on that storey moved 400 px from the trunk: its top is off the upright view', () => {
  const { seed, rep } = greenRoll(PIN);
  const down = finishProbe(levelConfig(ID), rep, 'normal', { climbDown: true });
  const taught = finishProbe(levelConfig(ID), rep, 'normal');
  const first = down.way.find((w) => w.move.startsWith('CLIMB DOWN') && taught.reached.has(w.from))!;
  // (introduceMiss reads first.trunk with no guard, finishProbe.ts:370: the verdict, its one caller, hands it a climb down always (:346); only a
  //  test that hands it none reaches that line, so the test says so here by name)
  assert.ok(first?.trunk, `seed ${seed}: the roll has a first closed floor left by a climb down`);
  assert.equal(introduceMiss(down, first, 'normal'), undefined, 'as played: the trunk is in view from his landing');
  const T = first.trunk!;
  for (const [id, r] of down.reached) if (Math.abs(r.spot.y - T.topY) <= 2) down.reached.set(id, { ...r, spot: { ...r.spot, x: T.x > 640 ? T.x - 400 : T.x + 400 } });
  assert.match(introduceMiss(down, first, 'normal') ?? '', /its top is off the upright view/);
});

test('in ONE process each setting is the setting played (Normal, Easy, Normal)', () => {
  const { rep } = greenRoll(PIN);
  const runs = (['normal', 'easy', 'normal'] as const).map((d) => finishProbe(levelConfig(ID), rep, d, { climbDown: true }));
  assert.deepEqual(runs.map((r) => r.setting), ['normal', 'easy', 'normal']);
  assert.ok(runs.every((r) => r.finished));
});

for (const d of ['normal', 'easy'] as const) {
  test(`GREEN: the green 3-1 roll (${d}) finishes with the climb down, is not refused, and its first closed floor is reported`, () => {
    const { rep } = greenRoll(PIN);
    const v = finishVerdict(levelConfig(ID), rep, d);
    assert.deepEqual(v.refuse, [], v.refuse.join(' | '));
    assert.ok(v.climbDown?.startsWith(`a closed floor whose only way down is a climb down (${d}): `), String(v.climbDown));
    // (the report is true: the taught moves alone never reach the exit; with the climb down the search reaches the exit door)
    const taught = finishProbe(levelConfig(ID), rep, d);
    assert.equal(taught.setting, d);
    assert.equal(taught.finished, false);
    const down = finishProbe(levelConfig(ID), rep, d, { climbDown: true });
    assert.equal(down.setting, d);
    assert.equal(down.finished, true);
    assert.ok(down.way.some((w) => w.move.startsWith('CLIMB DOWN')));
    assert.ok(down.reached.size > taught.reached.size);
  });
}
