// THE FINISH PROBE's own test (R-165.662; tools/engine/finishProbe.ts; the lead's ruling (A), 12-01), on the REAL engine, both settings:
//  RED: a 3-1 roll with NO way to the exit, even with the climb down, is refused by that name: seed 6 on Normal (its storey at y 9477 runs
//       wall to wall, its cracks 14 and 18 px under a 44 px Pokey, no trunk) and seed 35 on Easy only (Easy's wider landing, easyMode.ts
//       162-170, grows a ledge across the storey's one drop at y 6112, leaving a 7 px crack; on Normal it finishes), both traced by box aj;
//       and in ONE process each setting is the setting played (box aj's own miss: difficulty.ts caches its first read);
//  GREEN: Matt's own repro, seed 7 (box ai), is NOT refused: with the climb down he reaches the exit door; its first closed floor (y 2630,
//       the stone-pillar storey's right shelf, left only down the trunk at x 1191) is REPORTED as 'a closed floor whose only way down is a
//       climb down', never refused; and the taught moves alone stop there, so the report is true.
// Each roll is laid as the seed list lays it (seedlist.ts: the row's kit and the list's own judge), so the test needs no list file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../src/game/headlessDom.ts';
import { finishProbe, finishVerdict, probesFinish } from './finishProbe.ts';
import { listJudge } from './listRules.ts';
import { buildGen2Stage, keptFoes } from '../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { QUIET_MAX } from '../../src/game/gen2/seedList.ts';
import { levelConfig } from '../../src/game/realPlay.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';

const ID = '3-1';
const row = listedStage(ID)!;
const cfg = generateAllLevels().find((l) => l.id === ID)!;
const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
/** the roll's proven plan as the seed list finds it (seedlist.ts's replay), on Normal (Easy lays Normal's plan) */
const replayOf = (seed: number) => {
  const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also });
  assert.deepEqual(n.gen2.errors ?? [], [], `seed ${seed} lays cleanly`);
  return { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
};

test('the probe judges a down tower only', () => {
  assert.equal(probesFinish(levelConfig(ID)), true);
  assert.equal(probesFinish({ travel: undefined }), false);
  assert.equal(probesFinish({ travel: 'right' } as never), false);
  assert.deepEqual(finishVerdict({ ...levelConfig(ID), travel: 'right' } as never, replayOf(7), 'normal'), { refuse: [] });
});

test('RED: 3-1 seed 6 (normal) has no way to the exit, even with the climb down: refused by name', () => {
  const v = finishVerdict(levelConfig(ID), replayOf(6), 'normal');
  assert.equal(v.refuse.length, 1, JSON.stringify(v));
  assert.ok(v.refuse[0].startsWith('no way to the exit (normal): '), v.refuse[0]);
});

test('RED on Easy only: 3-1 seed 35 finishes on Normal and is refused on Easy, in one process, each run on its own setting', () => {
  const rep = replayOf(35);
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

for (const d of ['normal', 'easy'] as const) {
  test(`GREEN: 3-1 seed 7 (${d}) finishes with the climb down, is not refused, and its closed floor is reported`, () => {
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
