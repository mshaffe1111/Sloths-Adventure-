// THE FINISH PROBE's own test (R-165.662, R-165.663; tools/engine/finishProbe.ts; the lead's rulings (A) 12-01 and the GO 12-02 on
// KIT-W3a-ak's plan), on the REAL engine, both settings. Re-planted by KIT-W3a-ak on the merged line (main's walk-off rule moved every
// 3-1 roll: box aj's no-way plants, seeds 6 and 35, now finish):
//  RED: a 3-1 roll with NO way to the exit, even with the climb down, is refused by that name (seed 3 on Normal, traced by the probe:
//       61 pieces reached, the lowest at y 4534);
//  RED (the introduce, R-165.663): today's seed 7 on 3-1's kit as it was before beat 2's foot became a stone bank (beat 2 its two roots,
//       its foot a branch): the first closed floor is the test's thorn storey (Xg1), and the roll is refused 'the first climb-down is not
//       an introduce: its storey has a hurt place'; and the view rule, planted on the real probe with his landing moved 400 px off;
//  GREEN: Matt's own repro, seed 7 (box ai), on the real kit: NOT refused; its first closed floor (beat 2's stone floor, wall to wall)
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

test('the probe judges a down tower only', () => {
  assert.equal(probesFinish(levelConfig(ID)), true);
  assert.equal(probesFinish({ travel: undefined }), false);
  assert.equal(probesFinish({ travel: 'right' } as never), false);
  assert.deepEqual(finishVerdict({ ...levelConfig(ID), travel: 'right' } as never, replayOf(7), 'normal'), { refuse: [] });
});

test('RED: 3-1 seed 3 (normal) has no way to the exit, even with the climb down: refused by name', () => {
  const v = finishVerdict(levelConfig(ID), replayOf(3), 'normal');
  assert.equal(v.refuse.length, 1, JSON.stringify(v));
  assert.ok(v.refuse[0].startsWith('no way to the exit (normal): '), v.refuse[0]);
});

// box aj's Easy-only no-way plant, re-added by KIT-W3a-ap: seeds 35 and 36 now finish on Easy too; box ak's survey (verdicts.mts,
// seeds 1-80 on this kit) finds seed 15 finishing on Normal and 'no way to the exit (easy): 24 pieces reached' on Easy
// (reference/qa-reports/KIT-W3a-ap/logs/easyonly-survey-1-80.txt)
test('RED on Easy only: 3-1 seed 15 finishes on Normal and is refused on Easy, in one process, each run on its own setting', () => {
  const rep = replayOf(15);
  const n = finishProbe(levelConfig(ID), rep, 'normal', { climbDown: true });
  const e = finishProbe(levelConfig(ID), rep, 'easy', { climbDown: true });
  const n2 = finishProbe(levelConfig(ID), rep, 'normal', { climbDown: true });
  assert.deepEqual([n.setting, e.setting, n2.setting], ['normal', 'easy', 'normal']);
  assert.equal(n.finished, true);
  assert.equal(n2.finished, true);
  assert.equal(e.finished, false);
  assert.deepEqual(finishVerdict(levelConfig(ID), rep, 'normal').refuse, []);
  const v = finishVerdict(levelConfig(ID), rep, 'easy');
  assert.ok(v.refuse[0]?.startsWith('no way to the exit (easy): '), JSON.stringify(v));
});

test("RED (the introduce): today's seed 7 on 3-1's kit before beat 2's stone floor: the first closed floor is the thorn storey, refused by name", () => {
  const rep = replayOf(7, kitBefore);
  const v = withKit(kitBefore, () => finishVerdict(levelConfig(ID), rep, 'normal'));
  assert.equal(v.refuse.length, 1, JSON.stringify(v));
  assert.match(v.refuse[0], /^the first climb-down is not an introduce \(normal\): the trunk at x \d+ off the floor at y \d+ .*: its storey has a hurt place/);
});

test('RED (the introduce, the view): seed 7 on the real kit with his landing on that storey moved 400 px from the trunk: its top is off the upright view', () => {
  const down = finishProbe(levelConfig(ID), replayOf(7), 'normal', { climbDown: true });
  const taught = finishProbe(levelConfig(ID), replayOf(7), 'normal');
  const first = down.way.find((w) => w.move.startsWith('CLIMB DOWN') && taught.reached.has(w.from))!;
  assert.equal(introduceMiss(down, first, 'normal'), undefined, 'as played: the trunk is in view from his landing');
  const T = first.trunk!;
  for (const [id, r] of down.reached) if (Math.abs(r.spot.y - T.topY) <= 2) down.reached.set(id, { ...r, spot: { ...r.spot, x: T.x > 640 ? T.x - 400 : T.x + 400 } });
  assert.match(introduceMiss(down, first, 'normal') ?? '', /its top is off the upright view/);
});

test('in ONE process each setting is the setting played (Normal, Easy, Normal)', () => {
  const rep = replayOf(7);
  const runs = (['normal', 'easy', 'normal'] as const).map((d) => finishProbe(levelConfig(ID), rep, d, { climbDown: true }));
  assert.deepEqual(runs.map((r) => r.setting), ['normal', 'easy', 'normal']);
  assert.ok(runs.every((r) => r.finished));
});

for (const d of ['normal', 'easy'] as const) {
  test(`GREEN: 3-1 seed 7 (${d}) finishes with the climb down, is not refused, and its first closed floor (beat 2's stone floor) is reported`, () => {
    const rep = replayOf(7);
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
