/**
 * ENG-WIND: the level check reads a gust lane the way he actually crosses it (levelCheck.ts, the zones' wind block).
 * A TOY LOOP ROW on lay.ts pieces, World 4's own config (4-2's): east along the low road under a tailwind (dir 1), up a vine at the
 * far end, then back WEST along the high path under two dir -1 lanes, which are tailwinds for him going that way:
 *   lane A over a plain gap between two high shelves (a gap a headwind would push past the double jump, so only the direction saves it);
 *   lane B over a door whose far side lies a step under the lane's floor, with a high catch ~510 px over the floor inside the lane's box
 *   (4-2's way-back shape: the catch is no footing of his, and counted it made up a gap).
 * And a gust row's own `up`: the box is `up` tall over its floor, and the check asks that it holds his jump from its footing.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { validateStage, type WindLaneRead } from './levelCheck.ts';
import { SAFE } from './physics.ts';
import { buildProtoStage } from './protoStage.ts';
import type { LevelConfig } from './types.ts';

const cfg = (): LevelConfig => ({ ...generateAllLevels().find((l) => l.id === '4-2')!, unlocked: true });

const LOW = 1400, HIGH = 800, CATCH = HIGH - 510, STEP = 80;
/** lane A's gap: as wide as a plain jump, so a headwind of 120 (x0.7) would push it past the double jump */
const GAP_A = SAFE.gap1;
const X = { width: 3700, spawn: 160, climb: 3400, heA: 2500, hmA: 2500 - GAP_A, hm0: 900, hw1: 690, exit: 200 } as const;

type Opts = { lowUp?: number; lowGap?: boolean; lowDir?: 1 | -1 };
function toyLoop(o: Opts = {}): DirectLayout {
  const low = o.lowGap
    ? [{ x0: 0, x1: 1500, y: LOW }, { x0: 1500 + GAP_A, x1: X.width, y: LOW }]
    : [{ x0: 0, x1: X.width, y: LOW }];
  const lowDir = o.lowDir ?? 1;
  return {
    width: X.width, height: 1700, spawn: { x: X.spawn, floor: LOW }, exit: { x: X.exit, floor: HIGH + STEP },
    beats: [{
      name: 'toy loop', x0: 0, x1: X.width,
      floors: [
        ...low.map((f) => ({ ...f, style: 'moss_stone' as const })),
        // the high path, east to west: the vine top's shelf, lane A's gap, the long shelf, lane B's door (far side a step under)
        { x0: X.heA, x1: 3600, y: HIGH, style: 'moss_stone', thin: 40 }, // (thin: as earth they went down through the low road, and it ran in solid rock; ENG-W6HERD)
        { x0: X.hm0, x1: X.hmA, y: HIGH, style: 'moss_stone', thin: 40 },
        { x0: 0, x1: X.hw1, y: HIGH + STEP, style: 'moss_stone', thin: 40 },
        // the high catch inside lane B's box: 510 over its floor, nobody's footing
        { x0: 200, x1: 650, y: CATCH, style: 'moss_stone', thin: 30 },
      ],
      climbs: [{ x: X.climb, top: HIGH, bottom: LOW }],
      gusts: [
        { x0: 1200, x1: 2200, floor: LOW, dir: lowDir, chimes: [lowDir > 0 ? 1160 : 2240], ...(o.lowUp !== undefined ? { up: o.lowUp } : {}) },
        { x0: X.hmA - 300, x1: X.heA + 200, floor: HIGH, dir: -1, chimes: [X.heA + 240] },
        { x0: 600, x1: 1100, floor: HIGH, dir: -1, chimes: [1140] },
      ],
      flags: [{ x: 2900, floor: LOW }, { x: 3000, floor: HIGH }],
    }],
  };
}
const check = (o?: Opts, read?: (r: WindLaneRead[]) => void) => validateStage(layDirect(cfg(), toyLoop(o), 'normal'), { windLanes: read });
const windErrs = (errs: string[]) => errs.filter((e) => /wind zone/.test(e));

test('toy loop: the westward lanes are tailwinds for him and the high catch is no footing: no wind fault', () => {
  assert.ok(GAP_A <= SAFE.gap1 && GAP_A + 120 * 0.7 > SAFE.gap2, 'the toy: lane A is a plain jump, and too far for a double jump into a headwind');
  const res = check();
  assert.deepEqual(windErrs(res.errors), [], 'no wind fault on the toy loop');
  assert.deepEqual(res.errors, [], 'the toy loop passes the whole level check');
});

test('toy loop: the check reads lane A as crossed westward (the east lip is fewer hops from the spawn), and lane B\'s footing is its floor alone', () => {
  let rows: WindLaneRead[] = [];
  check({}, (r) => (rows = r));
  const a = rows.find((r) => r.x0 === X.hmA - 300)!;
  assert.ok(a, 'lane A read');
  assert.equal(a.gaps.length, 1, 'lane A: one gap in his footing');
  assert.equal(a.gaps[0].travel, -1, 'lane A: crossed westward');
  assert.equal(a.gaps[0].tie, false, 'lane A: no tie');
  const b = rows.find((r) => r.x0 === 600)!;
  assert.deepEqual(b.footing, [b.footing[0]], 'lane B: one piece of footing (the catch is out of the band)');
});

test('toy loop: a real eastward headwind over a gap too wide for it still errors (the low road, dir -1, a gap he crosses going east)', () => {
  const errs = windErrs(check({ lowGap: true, lowDir: -1 }).errors);
  assert.ok(errs.some((e) => /x=1200: a headwind of 120 makes the \d+px gap too far even for a double jump/.test(e)), errs.join('\n'));
});

test("a gust row's own `up` lays its box that tall over its floor", () => {
  const st = layDirect(cfg(), toyLoop({ lowUp: 200 }), 'normal');
  const z = st.zones!.find((q) => q.kind === 'wind' && q.x0 === 1200)!;
  assert.equal(z.top, LOW - 200);
  assert.equal(st.zones!.find((q) => q.kind === 'wind' && q.x0 === 600)!.top, HIGH - 560, 'a row with no `up` keeps GUST.up');
});

test('the box must hold his jump from its footing: up 100 lets go of him mid-jump (a fault), up 200 holds it', () => {
  assert.ok(windErrs(check({ lowUp: 100 }).errors).some((e) => /x=1200: its box stops \d+px under the top of his jump/.test(e)), 'up 100: the fault');
  assert.deepEqual(windErrs(check({ lowUp: 200 }).errors), [], 'up 200: no fault');
});

test("4-4's own headwind (its taught lane, dir -1, crossed going east): cut a plain jump's gap into its footing and the headwind fault stands", () => {
  const cfg44 = { worldIndex: 4, miniIndex: 4, id: '4-4', name: 'Crosswind', objectiveType: 'vine_runner', targetCount: 1, timeLimit: 0, levelWidth: 9000,
    levelHeight: 900, description: '', unlocked: true, completed: false, stars: 0, highScore: 0, bestTime: 0 } as LevelConfig;
  for (const seed of [1, 38, 75]) {
    const st = buildProtoStage(cfg44, seed, '4-4');
    const z = st.zones!.find((q) => q.kind === 'wind' && q.dir === -1)!;
    // (its footing in the box: the stone at the lane's floor, 4-4's Learn; laid here as two stones a plain jump's gap apart)
    const p = st.platforms.find((q) => q.type === 'solid' && q.x < z.x1 && q.x + q.width > z.x0 && q.y > z.top && q.y < z.bottom + 20)!;
    assert.ok(p, `seed ${seed}: the headwind lane's footing`);
    const mid = Math.round((z.x0 + z.x1) / 2);
    const stones = [{ ...p, x: z.x0 + 40, width: mid - z.x0 - 40 }, { ...p, id: 99999, x: mid + GAP_A, width: z.x1 - 40 - mid - GAP_A }];
    const cut = { ...st, platforms: [...st.platforms.filter((q) => q !== p), ...stones] };
    let rows: WindLaneRead[] = [];
    const errs = windErrs(validateStage(cut, { windLanes: (r) => (rows = r) }).errors);
    const g = rows.find((r) => r.x0 === z.x0)!.gaps[0];
    assert.equal(g.travel, 1, `seed ${seed}: crossed going east (hops W ${g.hopsWest} E ${g.hopsEast})`);
    assert.ok(errs.some((e) => e.startsWith(`wind zone at x=${Math.round(z.x0)}: a headwind of ${z.force} makes the ${GAP_A}px gap too far`)), `seed ${seed}: ${errs.join(' / ')}`);
  }
});
