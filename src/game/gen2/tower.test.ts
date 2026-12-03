/**
 * A stage laid UP (R-165.170 piece 1, the ascent lay): gen2's one lay (pipeline.ts layStage) builds a tower storey over storey for an
 * ascent, proven on a FIXTURE (toyTower.ts), never on a stage of the game. Every roll is clean by its own verdicts and by levelCheck,
 * is the same roll again from its seed and from its packed plan (the seed list's replay), and Easy is Normal's tower. tower.ts's pure
 * pieces are held one by one. Each rule here has a planted fault that turns it red: reference/qa-reports/FA/planted-faults.py.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { validateStage } from '../levelCheck.ts';
import { MODEL_FAST, MODEL_TYPICAL, modelStage, walkSpeed } from '../stageTime.ts';
import { DOUBLE_RISE, PHYS, WALL_H } from '../physics.ts';
import { MODES } from '../stageModes.ts';
import type { Platform, Vine } from '../types.ts';
import { applyVerdicts, buildGen2Stage, HARD_JOBS, keptFoes, layLocal, layStage, missionGraph, planBudget, rngFor, rollErrors, ROLLED_FLAGS } from './pipeline.ts';
import { packPlan, stageParts, unpackPlan } from './seedList.ts';
import { landingsOf } from './landings.ts';
import { isWaterFloor, waterFloors } from './wheelLay.ts';
import type { RiverZone } from '../river.ts';
import { LAND_FLIGHTS } from './landFlights.data.ts';
import { cfg as runCfg, kit as runKit } from './toyWorld.ts';
import { ARC_CODE, arcKit, gateKit, hopsUp, towerCfg, upKit, upManifest } from './toyTower.ts';
import { fallSeconds, flagFurther, gapCatchY, LEAP, leaps, localExtent, HANG, offEnd, openEnds, walledEnd, reflectLocal, routeAt, routeOf, storeyLimit, TOWER, towerCatches, towerDescents, towerFalls, towerFlagBreaches, HARD_REACH, stopVines, towerHandOns, towerVineCuts, towerFlags, towerGates, towerSkips, towerVaults, vertical, towerLids, ROOF, overlapRefused, downInvariant, TowerRefusal, trimSeams, runX, towerGateRoofs, gateBand, walkOff } from './tower.ts';
import { climbX, CLIMB_CLEAR, VAULT_GAP } from '../vineTop.ts';
import { Landings, LAND_IN } from './landings.ts';
import type { Gen2Stage } from './types.ts';

const ID = '5-93';
const SEEDS = Array.from({ length: 12 }, (_, k) => k + 1);
const SETTINGS = ['normal', 'easy'] as const;
const upCfg = () => towerCfg(ID, 'ascent');
const built = new Map<string, Gen2Stage>();
/** the fixture going up, one build a seed and setting for the whole file */
const up = (seed: number, difficulty: 'normal' | 'easy' = 'normal'): Gen2Stage => {
  const k = `${seed} ${difficulty}`;
  if (!built.has(k)) built.set(k, buildGen2Stage({ config: upCfg(), kit: upKit, seed, difficulty }));
  return built.get(k)!;
};
const solid = (x: number, y: number, width: number, id = 1): Platform => ({ id, x, y, width, height: 24, type: 'solid' }) as Platform;
/** the stage's own pieces as the stage holds them once the tower's catches are laid: less any a catch took the place of (its `into`,
 *  tower.ts mergeSeams, ENG-CATCH-m; read here by hand so the test runs on a tree without it) */
const held = (ps: readonly Platform[], cs: ReadonlyArray<{ into?: number[] }>): Platform[] => ps.filter((q) => !cs.some((c) => c.into?.includes(q.id)));

test('an ascent has a graph and it is laid up; a run names no flow and is laid right, with nothing of a tower on it', () => {
  const b = planBudget(upCfg(), upManifest, 'normal');
  assert.equal(b.flow, 'up', 'an ascent is laid up by its kind');
  assert.equal(missionGraph(b, upManifest, 1).flow, 'up');
  assert.equal(planBudget(towerCfg(ID, 'sprint', 'down'), upManifest, 'normal').flow, 'down', "a stage's data says it travels down");
  assert.equal(planBudget(towerCfg(ID, 'sprint', 'up'), upManifest, 'normal').flow, 'up', "and up, whatever its kind");
  // (a run: the budget names no flow, the graph runs right, and the built stage carries no travel and no tower)
  const rb = planBudget(runCfg('5-1', 'sprint'), runKit.manifest, 'normal');
  assert.equal('flow' in rb, false, 'a run names no flow (its budget is the one it always was)');
  assert.equal(missionGraph(rb, runKit.manifest, 1).flow, 'right');
  const run = buildGen2Stage({ config: runCfg('5-1', 'sprint'), kit: runKit, seed: 3, difficulty: 'normal' });
  assert.equal(run.config.travel, undefined);
  assert.equal(run.gen2.tower, undefined);
  assert.ok(!run.gen2.plan.some((p) => p.join === 'turn'), 'a run has no turn');
  assert.equal(vertical('right'), false);
});

test('the fixture tower rolls clean going up on 12 seeds, both settings: its own verdicts and levelCheck', () => {
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = up(seed, d);
    assert.deepEqual(st.gen2.errors ?? [], [], `up ${d} ${seed}`);
    const v = validateStage(st);
    assert.deepEqual(v.errors, [], `levelCheck, up ${d} ${seed}`);
    assert.equal(st.config.travel, 'up', 'the engine is told which way is on');
    assert.equal(st.gen2.graph.flow, 'up');
  }
});

test('a tower is a tower: it climbs many storeys inside its width, under the camera top, and its shrine stands at the top', () => {
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = up(seed, d);
    const T = st.gen2.tower!;
    assert.equal(st.config.levelWidth, T.width);
    assert.equal(T.width, TOWER.width, "the fixture names no width: the tower's own");
    for (const p of st.platforms) assert.ok(p.x >= 0 && p.x + p.width <= T.width, `up ${d} ${seed}: the piece at x ${p.x}-${p.x + p.width} is inside the tower`);
    const top = Math.min(...st.platforms.map((p) => p.y), ...st.vines.map((v) => v.topY));
    assert.ok(top >= 200, `up ${d} ${seed}: nothing is laid over the camera's top (top ${top})`);
    const turns = st.gen2.plan.filter((p) => p.join === 'turn').length;
    assert.ok(turns >= 8, `up ${d} ${seed}: ${turns} storeys`);
    assert.ok(st.spawnY - st.exitTotemY >= turns * TOWER.turn, `up ${d} ${seed}: the shrine is ${st.spawnY - st.exitTotemY} px over the start`);
    // (the shrine is the highest thing he stands on: nothing is laid over the summit)
    const summit = st.platforms.find((p) => st.exitTotemX >= p.x && st.exitTotemX <= p.x + p.width && Math.abs(p.y - st.exitTotemY) < 60);
    assert.ok(summit, `up ${d} ${seed}: the totem stands on a piece`);
    assert.ok(st.platforms.every((p) => p.y >= summit!.y - 1), `up ${d} ${seed}: nothing stands over the summit`);
    // (the floor is ground wall to wall: a fall from the first storeys lands, never leaves the tower)
    const floor = st.platforms.filter((p) => Math.abs(p.y - T.floorY) <= 1).sort((a, b) => a.x - b.x);
    let reach = 0;
    for (const p of floor) if (p.x <= reach + 1) reach = Math.max(reach, p.x + p.width);
    assert.ok(reach >= T.width - 1, `up ${d} ${seed}: the floor runs to x ${reach} of ${T.width}`);
  }
});

test('a storey is a climb: every turn rises more than any jump, on a vine that joins the two storeys', () => {
  for (const seed of SEEDS) {
    const st = up(seed);
    const R = st.gen2.tower!.route;
    let turns = 0;
    st.gen2.plan.forEach((slot, k) => {
      if (slot.join !== 'turn') return;
      turns++;
      const leg = R.legs[k], before = k ? R.legs[k - 1].exit : R.spawn;
      const rise = before.y - leg.entry.y;
      assert.ok(rise >= TOWER.turn, `up ${seed} slot ${k}: the turn rises ${rise} px (at least ${TOWER.turn})`);
      assert.ok(rise > DOUBLE_RISE + 30, 'no jump climbs a storey: the vine is the way');
      const vine = st.vines.find((v: Vine) => v.vineType === 'tree_climb' && Math.abs(v.topY - leg.entry.y) <= 30 && v.bottomY >= before.y - 30 && Math.abs(v.x - leg.entry.x) <= 80);
      assert.ok(vine, `up ${seed} slot ${k}: a climbing vine joins y ${before.y} to y ${leg.entry.y} by x ${leg.entry.x}`);
      // (the stage names the turn where its vine stands, after the vine was moved off the ledge's face: the bots and the verdicts read it)
      const t = st.gen2.tower!.turns[turns - 1];
      assert.deepEqual([t.x, t.to, t.from], [vine!.x, leg.entry.y, before.y], `up ${seed} slot ${k}: the turn is recorded where its vine is`);
    });
    assert.ok(turns > 0);
    const all = st.gen2.tower!.turns.length;
    assert.ok(all === turns || all === turns + 1, `the sections' turns, and the last vine to the shrine where its ledge is a storey up (${all} of ${turns})`);
  }
});

test('the same seed is the same tower; another seed is another; and its packed plan lays it again (the seed list replay)', () => {
  for (const seed of [1, 5, 9]) {
    const a = up(seed);
    const b = buildGen2Stage({ config: upCfg(), kit: upKit, seed, difficulty: 'normal' });
    assert.deepEqual(stageParts(b), stageParts(a), `seed ${seed} twice`);
    const dict: string[] = [];
    const packed = packPlan({ seed: a.gen2.seed, rerolls: a.gen2.rerolls, plan: a.gen2.plan, foes: [...keptFoes(a)] }, dict);
    const replay = unpackPlan(packed, dict);
    assert.ok(replay.plan.some((p) => p.join === 'turn'), 'the packed plan keeps its turns');
    assert.deepEqual(replay.plan.map((p) => p.join), a.gen2.plan.map((p) => p.join));
    for (const d of SETTINGS) {
      const again = buildGen2Stage({ config: upCfg(), kit: upKit, seed, difficulty: d, replay });
      assert.deepEqual(again.gen2.errors ?? [], [], `replay ${d} ${seed}`);
      assert.deepEqual(stageParts(again), stageParts(up(seed, d)), `replay ${d} ${seed} is the search's own tower`);
    }
  }
  assert.notDeepEqual(stageParts(up(1)).platforms, stageParts(up(2)).platforms);
});

test("Easy is Normal's tower: the same sections in the same order, no more animals, its flags kept", () => {
  for (const seed of SEEDS) {
    const n = up(seed), e = up(seed, 'easy');
    // (where a storey turns is the lay's geometry, and Easy's landings are wider: the turns may fall a section apart, never the sections)
    assert.deepEqual(e.gen2.plan.map((p) => p.template), n.gen2.plan.map((p) => p.template), `seed ${seed}`);
    assert.ok(e.enemies.length <= n.enemies.length, `seed ${seed}: Easy has ${e.enemies.length} animals, Normal ${n.enemies.length}`);
    assert.ok((e.checkpoints ?? []).length >= (n.checkpoints ?? []).length - 1, `seed ${seed}: Easy keeps its flags`);
  }
});

test('reflectLocal: a storey that runs left is the section mirrored about its entry, every height kept', () => {
  const b = planBudget(upCfg(), upManifest, 'normal');
  const L = layLocal(hopsUp, b, rngFor(7, 11, 0), false, { pickRng: rngFor(7, 19, 0) });
  const M = reflectLocal(L);
  assert.deepEqual({ ...M.exit, x: -M.exit.x }, L.exit, 'the exit is as far on and as high');
  assert.equal(M.exit.y, L.exit.y, 'a rise is still a rise');
  assert.ok(L.exit.y < 0, 'the fixture section climbs');
  L.pieces.forEach((p, k) => {
    const q = M.pieces[k];
    assert.equal(q.y, p.y);
    assert.equal(q.w, p.w);
    assert.equal(Math.abs(q.x + q.w + p.x), 0, 'its far end is where its near end was, mirrored');
  });
  L.gaps.forEach((g, k) => assert.deepEqual([M.gaps[k].x0, M.gaps[k].x1], [-g.x1, -g.x0]));
  const eL = localExtent(L, 90), eM = localExtent(M, 90);
  assert.deepEqual([eM.x0, eM.x1, eM.low, eM.high].map((v) => v || 0), [-eL.x1, -eL.x0, eL.low, eL.high].map((v) => v || 0));
  assert.ok(eM.x1 <= 0 && eM.x0 < 0, 'it lies left of its entry');
  assert.deepEqual(reflectLocal(M).pieces.map((p) => [p.x || 0, p.y]), L.pieces.map((p) => [p.x || 0, p.y]), 'twice is itself');
});

test('storeyLimit: a storey keeps a double jump, his body and a margin clear of what it is laid over (or under)', () => {
  const below = [solid(100, 1000, 300)];
  // (going up over [150, 350]: its entry at or above 1000 - clear - what it reaches under its entry)
  assert.equal(storeyLimit('up', 150, 350, 24, 0, below, []), 1000 - TOWER.clear - 24);
  assert.ok(TOWER.clear > DOUBLE_RISE + 48, 'no double jump from the storey under it lands on it, with his body between');
  assert.equal(storeyLimit('up', 500, 700, 24, 0, below, []), Infinity, 'nothing laid in the span: no limit');
  assert.equal(storeyLimit('up', 150, 350, 24, 0, below, [{ id: 1, x: 200, topY: 700, bottomY: 1000 } as Vine]), 700 - TOWER.clear - 24, "a vine's top counts");
  assert.equal(storeyLimit('down', 150, 350, 24, 60, below, []), 1024 + TOWER.clear + 60, 'going down: under its underside, its own tops clear');
  assert.equal(storeyLimit('down', 500, 700, 24, 0, below, []), -Infinity);
});

test('in a built tower no storey is skipped: with any one turn\'s vine gone, the summit is out of reach', () => {
  // (what storeyLimit, TOWER.turn and the catches keep: no jump, no catch bough and no step climbs from a storey to the next; the
  // vine is the only way, so the stage is played storey by storey in the order it was laid)
  for (const seed of [1, 2, 3]) {
    const st = up(seed);
    const R = st.gen2.tower!.route;
    let n = 0;
    st.gen2.plan.forEach((slot, k) => {
      if (slot.join !== 'turn' || k % 3 !== seed % 3) return;
      const leg = R.legs[k], before = k ? R.legs[k - 1].exit : R.spawn;
      const vine = st.vines.find((v: Vine) => v.vineType === 'tree_climb' && Math.abs(v.topY - leg.entry.y) <= 30 && v.bottomY >= before.y - 30 && Math.abs(v.x - leg.entry.x) <= 80)!;
      const cut = validateStage({ ...st, vines: st.vines.filter((v) => v !== vine) });
      assert.ok(cut.errors.some((e) => /exit|shrine|totem/i.test(e) && /reach/i.test(e)), `up ${seed}: without the vine into slot ${k} (y ${before.y} to y ${leg.entry.y}) the shrine is still reached: ${cut.errors.slice(0, 2).join('; ') || 'no error'}`);
      n++;
    });
    assert.ok(n >= 5, `seed ${seed}: ${n} turns cut`);
  }
});

test('towerFalls: going up, a step off any end is caught by sound wood within a trunk section; a planted hole is named', () => {
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = up(seed, d);
    const T = st.gen2.tower!;
    assert.deepEqual(towerFalls('up', st.platforms, T.floorY, T.width), [], `up ${d} ${seed}`);
  }
  // (planted: a bough alone, 900 px over the floor, nothing under its ends)
  const floor = solid(0, 1900, 1280, 1), high = solid(500, 1100, 200, 2);
  const miss = towerFalls('up', [floor, high], 1900, 1280);
  assert.equal(miss.length, 2, 'both ends');
  assert.match(miss[0], /tower: a fall off the piece at x 500-700, y 1100 drops 800 px \(sound wood within 450\)/);
  assert.equal(openEnds([floor, high], 1900, TOWER.fall, 1280).length, 2);
  // (planted, ENG-26g: a catch bough under each end catches a STEP off it, but a running walk-off carries him on past it, 182 px out at
  // 400 px down: named as a running walk-off, both ends; boughs out under where the run comes down close them; a crumbling tile catches
  // nothing)
  const stepOnly = [floor, high, solid(380, 1500, 200, 3), solid(640, 1500, 200, 4)];
  const runs = towerFalls('up', stepOnly, 1900, 1280);
  assert.equal(runs.length, 2, `a step off each end is caught, the run off it is not: ${runs}`);
  assert.match(runs.join(';'), /^tower: a running walk-off off the piece at x 500-700, y 1100 drops 800 px \(sound wood within 450\);tower: a running walk-off off the piece at x 500-700, y 1100 drops 800 px/);
  assert.equal(openEnds(stepOnly, 1900, TOWER.fall, 1280).filter((e) => e.run).length, 2);
  assert.ok(Math.abs(runX(700, 1, 400, 1280) - 700 - 182) < 10 && Math.abs(500 - runX(500, -1, 400, 1280) - 182) < 10, 'the run comes down about 182 px out at 400 px down');
  const caught = [floor, high, solid(280, 1500, 300, 3), solid(640, 1500, 300, 4)];
  assert.deepEqual(towerFalls('up', caught, 1900, 1280), []);
  assert.equal(towerFalls('up', [floor, high, { ...solid(280, 1500, 300, 3), type: 'fragile' } as Platform, solid(640, 1500, 300, 4)], 1900, 1280).length, 1);
  // (a piece that gives way: sound wood under it inside a trunk section, or it is named; another piece that gives way is no catch)
  const limb = { ...solid(500, 1100, 200, 7), type: 'fragile' } as Platform;
  assert.match(towerFalls('up', [floor, limb], 1900, 1280).join(';'), /^tower: the piece at x 500-700, y 1100 gives way over a 800 px drop \(sound wood within 450\)$/);
  assert.deepEqual(towerFalls('up', [floor, limb, solid(380, 1500, 440, 8)], 1900, 1280), [], 'a short drop over sound wood: kept');
  assert.equal(towerFalls('up', [floor, limb, { ...solid(480, 1300, 240, 9), type: 'fragile' } as Platform], 1900, 1280).length, 2, 'a rotting bough under a rotting bough catches nothing');
  // (an end at the wall is no end: the engine keeps him inside the tower)
  assert.deepEqual(towerFalls('up', [floor, solid(0, 1100, 300, 5), solid(240, 1500, 300, 6)], 1900, 1280), []);
  // (and the run is held by the tower's sides: off an end 100 px from a wall it slides down the wall, at x 20 / width - 20, onto
  // wood that reaches the wall's clamp, LAND_SIDE inside it; wood stopping short of it lets him fall past)
  assert.equal(runX(1180, 1, 400, 1280), 1260);
  assert.deepEqual(walkOff([floor, solid(980, 1100, 200, 5), solid(1150, 1400, 130, 6)], solid(980, 1100, 200, 5), 1, 1280), { x: 1260, y: 1400 });
  assert.equal(walkOff([floor, solid(980, 1100, 200, 5), solid(1150, 1400, 90, 6)], solid(980, 1100, 200, 5), 1, 1280)?.y, 1900);
  // (a wall in the way, a solid piece WALL_H or taller met from the side: he slides down its face onto the wood under it, or is hoisted
  // onto it when his feet are within the hoist of its top)
  const ledge = solid(300, 1100, 200, 5);
  assert.deepEqual(walkOff([floor, ledge, { ...solid(560, 1000, 60, 6), height: 400 }, solid(300, 1450, 280, 7)], ledge, 1, 1280), { x: 541, y: 1450 });
  assert.equal(walkOff([floor, ledge, { ...solid(560, 1106, 60, 6), height: 200 }], ledge, 1, 1280)?.y, 1106);
  // (a river's water takes him by his middle, strictly inside its ends (river.ts riverAt): a run held at the wall, x 20, falls past
  // water that starts at x 30 (2-6's wheel pond, ENG-26g), and lands in water that starts at x 10)
  const nook = solid(114, 1100, 160, 5);
  assert.equal(walkOff([floor, nook, ...waterFloors([{ x0: 30, x1: 830, surfaceY: 1290 } as RiverZone])], nook, -1, 1280)?.y, 1900);
  assert.equal(walkOff([floor, nook, ...waterFloors([{ x0: 10, x1: 830, surfaceY: 1290 } as RiverZone])], nook, -1, 1280)?.y, 1290);
  assert.ok(isWaterFloor(waterFloors([{ x0: 0, x1: 10, surfaceY: 0 } as RiverZone])[0]) && !isWaterFloor(ledge));
  // (a mushroom's cap is no landing: it bounces him on along the flown bounce at a run, and where that comes down is judged)
  const cap = { ...solid(560, 1200, 60, 6), height: 30, type: 'bouncy' } as Platform;
  assert.equal(walkOff([floor, ledge, cap], ledge, 1, 1280)?.y, 1900, 'bounced on past everything: the floor');
  const on = walkOff([floor, ledge, cap, solid(700, 1300, 300, 7)], ledge, 1, 1280);
  assert.ok(on?.y === 1300 && on.x > 760, `the bounce comes down on the wood past the cap (${JSON.stringify(on)})`);
  assert.equal(towerFalls('up', [floor, ledge, cap, solid(100, 1400, 440, 8)], 1900, 1280).filter((l) => l.startsWith('tower: a running walk-off off the piece at x 300-500')).length, 1, 'a cap under the run is named, not counted as wood');
  assert.equal(fallSeconds(0), 0);
  assert.ok(Math.abs(fallSeconds(4 * TOWER.fall) - 2 * fallSeconds(TOWER.fall)) < 1e-9 && fallSeconds(TOWER.fall) > 0.4 && fallSeconds(TOWER.fall) < 1.5, 'a fall is timed from rest');
});

// (ENG-DARK box 18) the engine stands him while his middle hangs at most HANG past an end (11 px on Normal, 16 px with Easy's
// help), and keeps his middle inside [20, width - 20]. An end further in from that line than the hang is a slot he falls down (the
// drafted 3-1 Normal 25's log #48, its left end at x 34, 14 px in: the child fell past it 1850 px); an end nearer is no way off (the
// same lay's Normal 22: a bridge run on to x 1256, 4 px in, read as the way down by the shrine, and all 5 bots stood on its end).
// Planted: offEnd with no hang (any end short of the line is an end), or offEnd as it was (end -/+ 24, null outside the walls).
test('offEnd: an end 14 px in from the wall is a slot he falls down, owed a catch; an end 4 px in, or at the wall, is no way off', () => {
  assert.ok(HANG.fall > 11 && HANG.fall < 12 && HANG.off > 15 && HANG.off < 16, `the engine's hang: ${HANG.fall} / ${HANG.off}`);
  assert.equal(offEnd(34, -1, 1280, HANG.fall), 20, '14 px in: he falls (Normal)');
  assert.equal(offEnd(34, -1, 1280), null, "14 px in: no way off on both settings (Easy's footing holds him)");
  assert.equal(offEnd(24, -1, 1280, HANG.fall), null, '4 px in: he stands at the wall');
  assert.equal(offEnd(1256, 1, 1280, HANG.fall), null, "4 px in at the right wall (Normal 22's bridge): he stands");
  assert.equal(offEnd(1246, 1, 1280, HANG.fall), 1260);
  assert.equal(offEnd(100, -1, 1280), 76);
  assert.equal(offEnd(1200, 1, 1280), 1224);
  assert.equal(offEnd(20, -1, 1280, HANG.fall), null);
  assert.equal(offEnd(0, -1, 1280, HANG.fall), null);
  const floor = solid(0, 1900, 1280, 1);
  const slot = openEnds([floor, solid(34, 1100, 1246, 2)], 1900, TOWER.fall, 1280);
  assert.deepEqual(slot.map((o) => o.x), [20], 'the end 14 px in from the left wall is an open end, read at the wall');
  assert.deepEqual(openEnds([floor, solid(20, 1100, 1260, 3)], 1900, TOWER.fall, 1280), [], 'wall to wall: no end');
  assert.deepEqual(openEnds([floor, solid(24, 1100, 1232, 6)], 1900, TOWER.fall, 1280), [], '4 px in from both walls: no end');
  // (the lay closes it: rule 1 runs the storey on into the wall, no slot left)
  const cs = towerCatches('down', [floor, solid(34, 1100, 600, 4)], [], 1900, 1280);
  assert.ok(cs.some((c) => c.x <= 0 && c.x + c.w >= 34 && c.y === 1100), `the slot at the left wall is closed at its own height: ${JSON.stringify(cs)}`);
});

// (ENG-DARK box 17's rule, its SHAPE: the drafted 3-1 Normal 22's catch #193 laid 17 px from a 90 px log 73 px over it) a turn vine
// at x 500 stops on a catch (408-588, y 753) over its storey (200-460, y 927, under the catch's left end only); a log ending 17 px
// left of the catch's end, 73 px up and 90 px thick, has its body inside his: that end is WALLED, no way off, and off the other end
// he falls past the storey, so towerHandOns names the turn. Without the log, the left end hands him on: kept. Planted: handOn's
// walledEnd filter removed.
test('a walled end is no way off: a catch whose only end over its storey is walled by a log beside it passes its storey (towerHandOns)', () => {
  const turn = [{ x: 500, from: 580, to: 927 }];
  const log = { ...solid(101, 680, 290, 2), height: 90 } as Platform, c = solid(408, 753, 180, 5), storey = solid(200, 927, 260, 3), floor = solid(0, 3000, 1280, 9);
  const named = towerHandOns(turn, [log, c, storey, floor], 1280);
  assert.equal(named.length, 1, `the walled catch is named: ${JSON.stringify(named)}`);
  assert.match(named[0], /the catch at x 408-588, y 753, where the vine at x 500 stops, hands him past its storey at y 927/);
  assert.deepEqual(towerHandOns(turn, [c, storey, floor], 1280), [], 'without the log the left end hands him on');
  assert.equal(walledEnd([log], 408, -1, 753), true, '17 px from a 90 px log 73 px up: walled');
  // (R-165.672, ENG-WALL31-a: CORRECTED BY FLIGHT, flown on realPlay in walledFlown.test.ts every run: a 24 px bough is no wall to the
  //  engine, he walks under it and falls)
  assert.equal(walledEnd([solid(150, 691, 258, 2)], 408, -1, 753), false, 'flush with a 24 px bough 62 px up: OPEN (no wall under WALL_H)');
  assert.equal(walledEnd([solid(100, 691, 280, 2)], 408, -1, 753), false, '28 px off: he goes by');
  assert.equal(walledEnd([solid(100, 753, 300, 2)], 408, -1, 753), false, 'level wood: a run on, not a wall');
});

test('a running walk-off off any end of a built tower lands on sound wood within a trunk section (landings.ts Landings.walk, the engine\'s flown walk; every roll, both settings)', () => {
  // (ENG-26g, planted: before the judge flew the run, 24/24 of these rolls had an end whose step was caught and whose run fell 480-700
  // px or out of the tower. Judged here by the landing judge's own flights, not by tower.ts: the two must agree. An end whose run reaches
  // a side of the tower is the engine's wall's (walkOff, the planted cases above): Landings.walk has no wall)
  assert.deepEqual(LAND_FLIGHTS.easy.walk, LAND_FLIGHTS.normal.walk, 'a walk-off is the same flight on both settings (tower.ts flies the one path)');
  let ends = 0, walled = 0;
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = up(seed, d);
    const T = st.gen2.tower!;
    const L = landingsOf(st.platforms, d);
    const bad: string[] = [];
    for (const p of st.platforms) {
      if (p.type !== 'solid' || p.y >= T.floorY - 1) continue;
      L.walk(p).forEach((w, k) => {
        const side = k === 0 ? 1 : -1, end = side > 0 ? p.x + p.width : p.x;
        const at = runX(end, side, TOWER.fall, T.width);
        if (end + side * 24 < 20 || end + side * 24 > T.width - 20 || at <= 20 || at >= T.width - 20) return;
        // (a wall in the run's way, a solid piece WALL_H or taller beside his fall: Landings.walk stops the flight there; walkOff flies on
        // down it, judged by its planted cases above and by towerFalls)
        if (!w.piece && st.platforms.some((q) => q !== p && q.type === 'solid' && q.height >= WALL_H && q.y < p.y + TOWER.fall && q.y + q.height > p.y && (side > 0 ? q.x >= end - 2 && q.x < at + 30 : q.x + q.width <= end + 2 && q.x + q.width > at - 30))) { walled++; return; }
        ends++;
        const drop = w.piece ? w.piece.y - p.y : Infinity;
        if (drop > TOWER.fall) bad.push(`x ${p.x}-${p.x + p.width}, y ${p.y} ${side > 0 ? 'right' : 'left'}: ${Math.round(drop)} px`);
      });
    }
    assert.deepEqual(bad, [], `up ${d} ${seed}`);
  }
  assert.ok(ends > 500 && walled < ends / 10, `${ends} ends run off (${walled} met a wall)`);
});

test('towerCatches: every open end of a planted tower is given a catch, and no catch lets a jump climb a storey', () => {
  const floor = solid(0, 3000, 1280, 1);
  const storeys = [solid(300, 2400, 400, 2), solid(500, 1800, 400, 3), solid(300, 1200, 400, 4)];
  const turns = [{ x: 320, from: 3000, to: 2400 }, { x: 520, from: 2400, to: 1800 }, { x: 320, from: 1800, to: 1200 }];
  const level = (p: Platform) => p.id - 1;
  const before = towerFalls('up', [floor, ...storeys], 3000, 1280);
  assert.ok(before.length >= 4, `the planted tower has open ends (${before.length})`);
  const cs = towerCatches('up', [floor, ...storeys], [], 3000, 1280, [], level);
  assert.ok(cs.length > 0);
  const all = [floor, ...storeys, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.deepEqual(towerFalls('up', all, 3000, 1280), [], 'nothing is left to fall from');
  assert.deepEqual(towerSkips(turns, all), [], 'and no storey is climbed by its catches');
  // (each catch is of a storey: the one whose wood it runs on, or the one it hangs under; never across other wood at his chest)
  for (const c of cs) {
    assert.ok(c.level >= 0 && c.level <= 3);
    for (const q of [floor, ...storeys]) if (q.x < c.x + c.w && q.x + q.width > c.x && Math.abs(q.y - c.y) > 1) assert.ok(Math.abs(q.y - c.y) >= 84, `the catch at x ${c.x}, y ${c.y} keeps his body clear of the wood at y ${q.y}`);
  }
});

test('towerCatches going down keeps his head room both ways: no bridge under a shelf, no catch just over the storey under it, no run-on across the tower (ENG-DOWNBOT)', () => {
  const W = 1280, FLOOR = 3000;
  /** every catch and every piece it lies across: his body (84 px, tower.ts HEAD) between them, over it or under it */
  const roomy = (base: Platform[], cs: ReturnType<typeof towerCatches>) => {
    const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k))];
    for (const [k, c] of cs.entries()) for (const q of all) {
      if (q.id === 200 + k || q.x >= c.x + c.w || q.x + q.width <= c.x || Math.abs(q.y - c.y) <= 1) continue;
      assert.ok(Math.abs(q.y - c.y) >= 84, `the catch at x ${c.x}-${c.x + c.w}, y ${c.y} lies ${Math.abs(q.y - c.y)} px from the wood at x ${q.x}-${q.x + q.width}, y ${q.y}`);
    }
    assert.ok(cs.every((c) => c.w < W - 2 * TOWER.wall), 'no catch runs across the tower');
    return all;
  };
  // (a shelf with its open end at x 724; the next wood 70 px under it and 36 px past the end: run on as a bridge, it lay under the shelf)
  const shelf = solid(400, 1000, 300, 1), beside = solid(760, 1070, 200, 2), floor = solid(0, FLOOR, W, 3);
  const a = towerCatches('down', [shelf, beside, floor], [], FLOOR, W);
  assert.deepEqual(towerFalls('down', roomy([shelf, beside, floor], a), FLOOR, W), [], 'every end of the bridge plant is caught');
  // (a shelf's open end over the storey under it, 347 px down (a turn): the band a catch was laid in is 51-60 px over that storey)
  const under = solid(600, 1347, 400, 4);
  const b = towerCatches('down', [shelf, under, floor], [], FLOOR, W);
  assert.ok(b.some((c) => c.x <= 724 && c.x + c.w >= 724), 'the open end is caught');
  assert.deepEqual(towerFalls('down', roomy([shelf, under, floor], b), FLOOR, W), [], 'every end of the band plant is caught');
  // (a 60 px bridge by the left wall: its RIGHT end is near the left wall, and was run on to the right wall, 1,196 px)
  const stub = solid(24, 1000, 60, 5), low = solid(560, 1070, 80, 6);
  const c = towerCatches('down', [stub, low, floor], [], FLOOR, W);
  roomy([stub, low, floor], c);
});

test('towerCatches going down never roofs a bounce piece: his head room over it, and no catch in the column its bounce throws him up through (ENG-ROOF, R-165.594)', () => {
  // (KIT-W3a box i: 3-1 normal 9, the kit's bounce cap x 774-844, y 8434 under a shelf's open end 220 px over it; the lay hung a 180 px
  //  catch x 745-925 at y 8366, 68 px over the cap: standing on it his head was 4 px under the catch, and the bounce to the lip was
  //  roofed. The catch's room rule (cramped) read solid wood only, never a bounce piece. Laid here as that shelf, cap and the shelf the
  //  cap sits on, 7,865 px up: cap 569 is the 68 px case; cap 669 is a catch 168 px over it, his body clear but inside the throw)
  const W = 1280, FLOOR = 3000, bodyW = 44, HEAD = 84;
  /** the bounce's throw: his feet rise this far over the cap (physics.ts bounceV, gravUp), and his body (HEAD) over that */
  const rise = (PHYS.bounceV * PHYS.bounceV) / (2 * PHYS.gravUp);
  for (const capY of [569, 669]) {
    const shelf = solid(828, 214, 382, 1), cap = { id: 2, x: 774, y: capY, width: 70, height: 24, type: 'bouncy' } as Platform;
    const under = solid(716, capY + 30, 295, 3), floor = solid(0, FLOOR, W, 9);
    const cs = towerCatches('down', [shelf, cap, under, floor], [], FLOOR, W);
    const across = cs.filter((c) => c.x < cap.x + cap.width + bodyW / 2 && c.x + c.w > cap.x - bodyW / 2 && c.y < cap.y - 1);
    for (const c of across) {
      assert.ok(cap.y - c.y >= HEAD, `cap ${capY}: the catch at x ${c.x}-${c.x + c.w}, y ${c.y} lies ${cap.y - c.y} px over the bounce cap: his head room is ${HEAD}`);
      assert.ok(cap.y - c.y >= rise + HEAD, `cap ${capY}: the catch at x ${c.x}-${c.x + c.w}, y ${c.y} lies ${cap.y - c.y} px over the bounce cap, inside the throw (${Math.round(rise + HEAD)} px)`);
    }
    assert.ok(cs.some((c) => c.x <= 800 && c.x + c.w >= 800 && c.y < cap.y), `cap ${capY}: the shelf's open end is still caught over the cap`);
    const laid = [shelf, cap, under, floor, ...cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k))];
    assert.deepEqual(towerFalls('down', laid, FLOOR, W), [], `cap ${capY}: every end is caught`);
  }
});

test('towerCatches going down, where every catch height under an end lies in a bounce\'s throw column, lays the catch beside the column: a plain walk-off lands on it with margin, his head room and the throw kept (ENG-ROOF (b), R-165.594)', () => {
  // (ENG-ROOF box 2, class B: 11 of 12 refused 3-1 kit ends sit 293-350 px over a bounce whose column overlaps them. Under such an end
  //  a catch needs his head room under the shelf (HEAD, 84) and the throw over the cap (rise + HEAD, 265): at 328 no height fits, the
  //  end's fall line (x 804) lies in the column (752-866), and the lay refused the roll (TowerRefusal; on dcccd164 every even gap 302-348
  //  refuses, 300 and 350 lay). Box 1's shelf, cap and the shelf the cap sits on, the cap 302, 328 and 348 px under the shelf)
  const W = 1280, FLOOR = 3000, bodyW = 44, HEAD = 84;
  const rise = (PHYS.bounceV * PHYS.bounceV) / (2 * PHYS.gravUp);
  for (const gap of [302, 328, 348]) {
    const capY = 214 + gap;
    const shelf = solid(828, 214, 382, 1), cap = { id: 2, x: 774, y: capY, width: 70, height: 24, type: 'bouncy' } as Platform;
    const under = solid(716, capY + 30, 295, 3), floor = solid(0, FLOOR, W, 9);
    const col = { x0: cap.x - bodyW / 2, x1: cap.x + cap.width + bodyW / 2 };
    let cs: ReturnType<typeof towerCatches> = [];
    assert.doesNotThrow(() => { cs = towerCatches('down', [shelf, cap, under, floor], [], FLOOR, W); }, `gap ${gap}: the lay refuses the roll`);
    for (const c of cs.filter((c) => c.x < col.x1 && c.x + c.w > col.x0 && c.y < cap.y - 1)) {
      assert.ok(cap.y - c.y >= rise + HEAD, `gap ${gap}: the catch at x ${c.x}-${c.x + c.w}, y ${c.y} lies ${cap.y - c.y} px over the cap, inside the throw (${Math.round(rise + HEAD)} px)`);
    }
    // (the lay as the stage holds it: a piece a catch was merged with, Catch.into, is that catch)
    const laid = cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k));
    const pieces = [...[shelf, cap, under, floor].filter((p) => !cs.some((c) => c.into?.includes(p.id))), ...laid];
    for (const p of laid) {
      const over = pieces.filter((q) => q !== p && q.x < p.x + p.width && q.x + q.width > p.x && Math.abs(q.y - p.y) > 1 && Math.abs(q.y - p.y) < HEAD);
      assert.deepEqual(over.map((q) => `${q.x}-${q.x + q.width}@${q.y}`), [], `gap ${gap}: the catch at x ${p.x}-${p.x + p.width}, y ${p.y} leaves him no head room`);
    }
    assert.deepEqual(towerFalls('down', pieces, FLOOR, W), [], `gap ${gap}: every end is caught`);
    // (the way off the shelf's open end: the run of wood at its height he walks along, run on or not, and off its left end at full
    //  speed the FIRST wood he lands on is a catch beside the column, his middle LAND_IN inside its ends (landings.ts, D46), both settings)
    let S = pieces.find((p) => p.type === 'solid' && Math.abs(p.y - shelf.y) <= 1 && p.x <= shelf.x && p.x + p.width >= shelf.x)!;
    for (let q; (q = pieces.find((r) => r !== S && Math.abs(r.y - S.y) <= 1 && Math.abs(r.x + r.width - S.x) <= 1)); ) S = q;
    for (const setting of ['easy', 'normal'] as const) {
      const w = new Landings(pieces, setting).walk(S)[1];
      const T = w.piece;
      assert.ok(T && T !== cap && T.type === 'solid', `gap ${gap}, ${setting}: the walk off x ${S.x} lands first on ${T ? `${T.type} x ${T.x}-${T.x + T.width}, y ${T.y}` : 'nothing'}`);
      assert.ok(T.x + T.width <= col.x0 || T.x >= col.x1 || T.y > cap.y, `gap ${gap}, ${setting}: the catch x ${T.x}-${T.x + T.width}, y ${T.y} lies in the throw column ${col.x0}-${col.x1} over the cap`);
      assert.ok(w.mid >= T.x + LAND_IN.px && w.mid <= T.x + T.width - LAND_IN.px, `gap ${gap}, ${setting}: the walk off lands his middle at x ${Math.round(w.mid)}, under ${LAND_IN.px} px inside x ${T.x}-${T.x + T.width}`);
      assert.ok(T.y - S.y >= HEAD && T.y - S.y <= TOWER.see, `gap ${gap}, ${setting}: the catch lies ${T.y - S.y} px under the shelf (his head room ${HEAD}, in view ${TOWER.see})`);
    }
  }
});

test('towerCatches going down runs an end on past a bounce\'s throw column onto sound wood in view, with no bough, where a full-speed walk-off lands on that wood with margin (ENG-ROOF (b), drafted 3-1 normal 7)', () => {
  // (the kit's normal 7, y less 2,731: the end 450-669 at y 214, its fall line x 693 20 px past the cap's column 559-673; the wood
  //  712-890 131 px under it lies 19 px beyond the fall line, so every bough under the end lay in the throw and the roll was refused
  //  for a 380 px drop on dcccd164)
  const W = 1280, FLOOR = 3000;
  const end = solid(450, 214, 219, 1), cap = { id: 2, x: 581, y: 564, width: 70, height: 24, type: 'bouncy' } as Platform;
  const wood = solid(712, 345, 178, 3), capWood = solid(543, 594, 217, 4), floor = solid(0, FLOOR, W, 9);
  let cs: ReturnType<typeof towerCatches> = [];
  assert.doesNotThrow(() => { cs = towerCatches('down', [end, cap, wood, capWood, floor], [], FLOOR, W); }, 'the lay refuses the roll');
  const run = cs.find((c) => c.y === end.y && c.into?.includes(end.id));
  assert.ok(run && run.x <= end.x && run.x + run.w > end.x + end.width, `the end is run on, as one piece: ${JSON.stringify(cs.filter((c) => c.y === end.y))}`);
  const pieces = [...[end, cap, wood, capWood, floor].filter((p) => !cs.some((c) => c.into?.includes(p.id))), ...cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k))];
  assert.deepEqual(towerFalls('down', pieces, FLOOR, W), [], 'every end is caught');
  const S = pieces.find((p) => p.y === end.y && p.x === run!.x)!;
  for (const setting of ['easy', 'normal'] as const) {
    const w = new Landings(pieces, setting).walk(S)[0];
    assert.ok(w.piece && w.piece.x === wood.x && w.piece.y === wood.y, `${setting}: the walk off x ${S.x + S.width} lands first on ${w.piece ? `x ${w.piece.x}-${w.piece.x + w.piece.width}, y ${w.piece.y}` : 'nothing'}`);
    assert.ok(w.mid >= wood.x + LAND_IN.px && w.mid <= wood.x + wood.width - LAND_IN.px, `${setting}: his middle lands at x ${Math.round(w.mid)}, under ${LAND_IN.px} px inside the wood`);
  }
});

test('towerCatches going down runs a catch on at its own height onto sound wood its fall line falls short of, no bounce near: a full-speed walk-off lands on that wood with margin, its step-off fall line inside it (ENG-ROOF (A), the kit\'s 3-1 Easy 11 and 19)', () => {
  // (the kit's 3-1 at e80ca0aa with (b), Easy's lay of roll 0, the tower's own input in y 3790-4700 (box 4's dump), a floor under it: the
  //  shelf's left end is caught by a catch x 31-211 at y 4150 (19: 33-213 at 4109), whose right end's fall line x 235 (237) falls 19 px
  //  (27) short of the wood x 254-518 216 px under it, a climb vine's top at that wood's end, so no bridge (it starts a hop past the vine)
  //  and no bough (his head room under the wood beside it); refused for a 497 (498) px blind drop on dcccd164 and on (b))
  const vine = (id: number, x: number, topY: number, bottomY: number): Vine => ({ id, x, topY, bottomY, swaySpeed: 1.1, swayPhase: 0, vineType: 'tree_climb' }) as Vine;
  const bouncy = (x: number, y: number, id: number): Platform => ({ id, x, y, width: 70, height: 24, type: 'bouncy' }) as Platform;
  const W = 1280, FLOOR = 4900;
  const toys = [
    { seed: 11, endY: 4150, wood: solid(254, 4366, 264, 30), ps: [solid(145, 3863, 342, 20), bouncy(346, 3833, 21), solid(683, 3835, 309, 23), solid(992, 3835, 218, 24), solid(1126, 4144, 130, 25), solid(954, 4264, 172, 26), solid(695, 4392, 259, 27), bouncy(744, 4362, 28), solid(518, 4216, 177, 29), solid(208, 4647, 383, 31)], vs: [vine(10, 1210, 3835, 4144), vine(11, 254, 4366, 4647)] },
    { seed: 19, endY: 4109, wood: solid(264, 4326, 269, 34), ps: [solid(147, 3822, 344, 24), bouncy(350, 3792, 25), solid(681, 3794, 313, 27), solid(994, 3794, 216, 28), solid(1136, 4103, 120, 29), solid(967, 4223, 169, 30), solid(708, 4351, 259, 31), bouncy(757, 4321, 32), solid(533, 4176, 175, 33), solid(218, 4607, 345, 35)], vs: [vine(8, 1210, 3794, 4103), vine(9, 264, 4326, 4607)] },
  ];
  for (const { seed, endY, wood, ps, vs } of toys.filter((t) => !process.env.TOY || String(t.seed) === process.env.TOY)) {
    const input = [...ps, wood, solid(0, FLOOR, W, 999)];
    let cs: ReturnType<typeof towerCatches> = [];
    assert.doesNotThrow(() => { cs = towerCatches('down', input, vs, FLOOR, W); }, `Easy ${seed}: the lay refuses the roll`);
    const pieces = [...input.filter((p) => !cs.some((c) => c.into?.includes(p.id))), ...cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k))];
    assert.deepEqual(towerFalls('down', pieces, FLOOR, W), [], `Easy ${seed}: every end is caught`);
    // (the run of wood at the catch's height, as laid: the catch with whatever was laid flush on past it, the run-on or a later bridge
    //  over it (Easy 11: a bridge x 211-487 serving the end at x 397 took the run-on's place))
    let S = pieces.find((p) => p.y === endY && p.x <= 40);
    assert.ok(S, `Easy ${seed}: the catch at y ${endY}: ${JSON.stringify(cs.filter((c) => c.y === endY))}`);
    for (let q; (q = pieces.find((r) => r !== S && Math.abs(r.y - S!.y) <= 1 && Math.abs(r.x - (S!.x + S!.width)) <= 1)); ) S = solid(S.x, S.y, q.x + q.width - S.x, S.id);
    assert.ok(S.x + S.width > 211, `Easy ${seed}: the catch is run on: x ${S.x}-${S.x + S.width}`);
    // (and a full-speed walk off its end lands FIRST on sound wood in view, his middle LAND_IN inside its ends, both settings (D46): no
    //  piece laid after the run-on takes that landing on its lip (steals: Easy 11's bridge x 307-518 at y 4216 left his middle 15.9 px in)
    const run = pieces.filter((p) => !(Math.abs(p.y - S!.y) <= 1 && p.x >= S!.x && p.x + p.width <= S!.x + S!.width)).concat([S]);
    for (const setting of ['easy', 'normal'] as const) {
      const w = new Landings(run, setting).walk(S)[0], T = w.piece;
      assert.ok(T && T.type === 'solid' && T.y - S.y <= TOWER.see, `Easy ${seed}, ${setting}: the walk off x ${S.x + S.width} lands first on ${T ? `${T.type} x ${T.x}-${T.x + T.width}, y ${T.y}` : 'nothing'}`);
      assert.ok(w.mid >= T.x + LAND_IN.px && w.mid <= T.x + T.width - LAND_IN.px, `Easy ${seed}, ${setting}: his middle lands at x ${Math.round(w.mid)}, under ${LAND_IN.px} px inside x ${T.x}-${T.x + T.width}`);
    }
  }
});

test('going down, an end 19 px in from the wall line is run on into the wall: its slot read off the run it makes, never the run-on alone (ENG-DARK box 26, the drafted 3-1 Easy 6)', () => {
  const W = 1280, FLOOR = 1900;
  // (wood to 1176, a bridge 1176-1241 on it: the bridge's right end steps off onto the wall line, x 1260 (offEnd), where no catch can
  //  lie; the run-on 1241-1280 read alone was 65 px from the wood at 1176, a slot, though the bridge fills that gap: refused, a 1,300 px
  //  blind drop was left)
  const wood = solid(0, 600, 1176, 1), bridge = solid(1176, 600, 65, 2), floor = solid(0, FLOOR, W, 3);
  assert.equal(offEnd(1241, 1, W, HANG.fall), W - 20, 'the plant: the end is a way off, its point on the wall line');
  const cs = towerCatches('down', [wood, bridge, floor], [], FLOOR, W);
  assert.ok(cs.some((c) => c.y === 600 && c.x <= 1241 && c.x + c.w >= W), `run on into the wall: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', [wood, bridge, floor, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))], FLOOR, W), [], 'no blind drop is left');
  // (and a gap of the piece's own, on its far side, is no slot of the run-on's: Easy 34's 59-260 with wood 65 px past its right end,
  //  read as one run with its run-on, lost its run-on 0-59 to a bough under it)
  const short = solid(59, 600, 201, 4), past = solid(325, 600, 955, 5);
  const ds = towerCatches('down', [short, past, floor], [], FLOOR, W);
  assert.ok(ds.some((c) => c.y === 600 && c.x <= 0 && c.x + c.w >= 59), `the left end runs on into the wall: ${JSON.stringify(ds)}`);
});

test("leaps: the tower's jump model says yes to everything the engine flies, and no to a turn", () => {
  const a = solid(0, 1000, 300);
  assert.ok(leaps(a, solid(300, 1000 - 214, 200)), 'the flown climb of a double jump onto a lip (214 px, reach.md §2)');
  assert.ok(LEAP.up >= 214 + 5 && LEAP.up < TOWER.turn, "a turn's rise is out of any jump, with the flown climb inside the model");
  assert.ok(!leaps(a, solid(300, 1000 - TOWER.turn, 200)), 'a turn is never jumped');
  assert.ok(leaps(a, solid(300 + 136, 1000 - 150, 60)), '150 px up across 136 px (the ladder the fixture rolled, below)');
  assert.ok(!leaps(a, solid(300 + 500, 1000 - 150, 60)), 'not across 500 px');
  assert.ok(leaps(a, solid(620, 1300, 200)), 'a fall carries');
  assert.ok(leaps(solid(400, 1000, 100), a), 'and it reads both ways across');
});

test('towerSkips: a planted ladder (a catch bough in reach of a hop\'s catch) is named; without it the vine is the only way', () => {
  // (the fixture's own roll, seed 3, before catches were laid by storey: a bough 116 px over the storey he leaves, a hop's catch 150
  // px up and 136 px across from it, and the hop's landing a hop over that: three jumps past the vine and two sections)
  const leaves = solid(471, 5829, 695, 1);
  const first = solid(114, 5548, 240, 2), hop = solid(414, 5493, 225, 3), top = solid(699, 5426, 202, 4);
  const hopCatch = solid(639, 5563, 60, 5), bough = solid(835, 5713, 180, 6);
  const turns = [{ x: 88, from: 5829, to: 5548 }];
  assert.deepEqual(towerSkips(turns, [leaves, first, hop, top, hopCatch]), [], 'the storey over him is a turn up: no jump');
  const miss = towerSkips(turns, [leaves, first, hop, top, hopCatch, bough]);
  assert.equal(miss.length, 1);
  assert.match(miss[0], /^tower: the storey at y 5548 is reached from y 5829 by jumps alone \(onto the piece at x 414-639, y 5493\): the vine at x 88 is not the only way up$/);
  // (a way down is not judged here)
  assert.deepEqual(towerSkips([{ x: 88, from: 5548, to: 5829 }], [leaves, first, hop, top, hopCatch, bough]), []);
});

test("a section's gap catches are its own wood: its extent reaches down to them, so a storey clears what it is laid over by them too", () => {
  const b = planBudget(upCfg(), upManifest, 'normal');
  const L = layLocal(hopsUp, b, rngFor(7, 11, 0), false, { pickRng: rngFor(7, 19, 0) });
  const e = localExtent(L, 90);
  const ys = L.gaps.map((g) => gapCatchY(g)).filter((y): y is number => y !== undefined);
  assert.ok(ys.length >= 1, 'the fixture hops have a catch under a gap');
  assert.equal(e.hang, Math.max(...ys));
  assert.ok(e.hang >= TOWER.hop && e.low >= e.hang + 24, `its lowest catch's top ${e.hang} px under its entry, its extent ${e.low}`);
  assert.equal(gapCatchY({ x0: 0, x1: 40, y: 0, lo: 0 }), undefined, 'a slot too narrow to fall in has none');
  assert.equal(gapCatchY({ x0: 0, x1: 90, y: 0, lo: 0, water: true }), undefined, 'nor a water gap');
  assert.equal(gapCatchY({ x0: 0, x1: 90, y: -60, lo: 0 }), TOWER.hop, 'one hop under the lower lip');
  // (in every built tower: no hop's catch lies inside a jump of the storey its section was turned up from)
  for (const seed of SEEDS) {
    const st = up(seed);
    assert.deepEqual(towerSkips(st.gen2.tower!.turns, st.platforms), [], `up ${seed}`);
  }
});

test('a built tower with a catch gone, or a ladder added, is refused by name: the verdicts are judged and fail the roll', () => {
  const req = { config: upCfg(), kit: upKit, seed: 4, difficulty: 'normal' as const };
  const st = up(4);
  assert.equal(st.gen2.towerMiss, undefined, 'the clean roll has no miss');
  // (a catch gone: take away, one at a time, a piece no leg's stretch holds, until a fall is left open)
  const legs = st.gen2.tower!.route.legs;
  const own = (p: Platform) => legs.some((g) => p.x + p.width > g.x0 + 2 && p.x < g.x1 - 2 && p.y >= Math.min(g.entry.y, g.exit.y) - 2 && p.y <= Math.max(g.entry.y, g.exit.y) + 2);
  const T = st.gen2.tower!;
  const gone = st.platforms.find((p) => !own(p) && p.y < T.floorY - 1 && towerFalls('up', st.platforms.filter((q) => q !== p), T.floorY, T.width).length > 0);
  assert.ok(gone, 'some catch is the only thing under an open end');
  const open: Gen2Stage = { ...st, platforms: st.platforms.filter((q) => q !== gone), gen2: { ...st.gen2, towerMiss: undefined, flagMiss: undefined, errors: [] } };
  applyVerdicts(open, req);
  assert.ok(open.gen2.towerMiss?.some((l) => /^tower: a fall off the piece at /.test(l)), `the fall is named: ${open.gen2.towerMiss}`);
  assert.ok(rollErrors(open.gen2).some((l) => /^tower: a fall off the piece at /.test(l)), 'and it fails the roll');
  // (a ladder added: a bough a jump over the ledge the third turn leaves, a jump under the storey it climbs to)
  const t = T.turns[2];
  const mid = Math.round((t.from + t.to) / 2);
  const rungs = [solid(0, mid, T.width, 9001)];
  const skipped: Gen2Stage = { ...st, platforms: [...st.platforms, ...rungs], gen2: { ...st.gen2, towerMiss: undefined, flagMiss: undefined, errors: [] } };
  applyVerdicts(skipped, req);
  assert.ok(skipped.gen2.towerMiss?.some((l) => /by jumps alone/.test(l) && l.includes(`the vine at x ${t.x} is not the only way up`)), `the skip is named: ${skipped.gen2.towerMiss}`);
  assert.ok(rollErrors(skipped.gen2).some((l) => /by jumps alone/.test(l)));
});

test('every piece of a storey, its hops\' catch boughs included, lies a turn or more over the ledge its vine stands on', () => {
  // (the lay's own record, layStage: a section's pieces and its seam, which holds its gaps' catches)
  // (seed 21: its turn at y 3317 is laid on ahead with nothing under the new storey, so only this rule lifts its hop's catch)
  let withCatch = 0;
  for (const seed of [...SEEDS, 21]) {
    const st = up(seed);
    assert.deepEqual(st.gen2.errors ?? [], [], `up ${seed}`);
    const b = planBudget(upCfg(), upManifest, 'normal');
    const laid = layStage(b, missionGraph(b, upManifest, st.gen2.seed), upKit, st.gen2.seed, { plan: st.gen2.plan });
    let ti = 0;
    laid.sections.forEach((q, k) => {
      if (laid.plan[k].join !== 'turn') return;
      const t = laid.tower!.turns[ti++];
      // (its hops' catch boughs: lip to lip under a gap between two of its own pieces. A tower catch bough filed in its seam, laid where
      // a running walk-off off one of its ends comes down, is of the storey `fair` reads it as, and towerSkips judges it with all the wood)
      const own = q.pieces.map((pp) => pp.platform);
      const lips = (p: Platform) => own.some((a) => Math.abs(a.x + a.width - p.x) <= 2) && own.some((b) => Math.abs(b.x - (p.x + p.width)) <= 2);
      const catches = q.seam.filter((p) => p.y > q.entry.y + 30 && p.y < t.from - 30 && lips(p));
      if (catches.length) withCatch++;
      for (const p of [...q.pieces.map((pp) => pp.platform), ...catches]) assert.ok(t.from - p.y >= TOWER.turn, `up ${seed} ${q.uid}: the piece at x ${p.x}, y ${p.y} is ${t.from - p.y} px over the ledge at y ${t.from} (a turn: ${TOWER.turn})`);
    });
  }
  assert.ok(withCatch >= 3, `sections with a catch under their entry were turned (${withCatch})`);
});

test("levelCheck: a tower's flags are in order when each is further ALONG THE ROUTE, though x runs both ways and a storey may hold two", () => {
  for (const st of [up(2), buildGen2Stage({ config: towerCfg(ID, 'sprint', 'up'), kit: upKit, seed: 2, difficulty: 'normal' })]) {
    assert.deepEqual(st.gen2.errors ?? [], []);
    const cps = st.checkpoints ?? [];
    const R = st.gen2.tower!.route;
    assert.ok(cps.length >= 6);
    assert.ok(cps.some((c, k) => k > 0 && c.x <= cps[k - 1].x), 'its flags run back in x on the storeys that run left');
    for (let k = 1; k < cps.length; k++) {
      assert.ok(routeAt(R, cps[k].x, cps[k].y) > routeAt(R, cps[k - 1].x, cps[k - 1].y), `flag ${k} is further along the way than the one before`);
      assert.ok(flagFurther(st, MODES.up, cps[k], cps[k - 1]) && !flagFurther(st, MODES.up, cps[k - 1], cps[k]), `flag ${k}: the engine takes it, and never goes back to the one before`);
    }
    assert.ok(!validateStage(st).errors.includes('checkpoints are out of order'));
    // (planted: the same flags in the wrong order are refused, on an ascent too)
    assert.ok(validateStage({ ...st, checkpoints: [...cps].reverse() }).errors.includes('checkpoints are out of order'), 'a flag that is no further on is out of order');
  }
  // (and a run's rule has not moved: flags that go back in x are out of order, and its order is its travel mode's)
  const run = buildGen2Stage({ config: runCfg('5-1', 'sprint'), kit: runKit, seed: 3, difficulty: 'normal' });
  assert.ok((run.checkpoints ?? []).length >= 2, 'the run has flags');
  assert.ok(validateStage({ ...run, checkpoints: [...run.checkpoints!].reverse() }).errors.includes('checkpoints are out of order'));
  assert.equal(flagFurther(run, MODES.right, { x: 500, y: 0 }, { x: 400, y: 900 }), true, 'a run: by x, as its mode says');
  assert.equal(flagFurther(run, MODES.right, { x: 400, y: 0 }, { x: 500, y: 0 }), false);
});

test('flagFurther: two flags on one storey both count, in the order he meets them (height calls neither further)', () => {
  // (a storey that runs LEFT along y 700 after a climb: flag a at x 800, flag b at x 400, further on though further left and no higher)
  const legs = [
    { uid: 's1', entry: { x: 200, y: 1000 }, exit: { x: 900, y: 1000 }, x0: 200, x1: 900 },
    { uid: 's2', entry: { x: 860, y: 700 }, exit: { x: 100, y: 700 }, x0: 100, x1: 860 },
  ];
  const st = { gen2: { tower: { route: routeOf('up', legs, { x: 100, y: 1000 }, { x: 150, y: 400 }) } } };
  const a = { x: 800, y: 700 }, b = { x: 400, y: 700 }, spawn = { x: 100, y: 1000 };
  assert.equal(MODES.up.further(b, a), false, 'by height the second flag is no further on: the old answer');
  assert.equal(flagFurther(st, MODES.up, b, a), true, 'along the route it is');
  assert.equal(flagFurther(st, MODES.up, a, b), false, 'and a flag touched going back never replaces it');
  assert.equal(flagFurther(st, MODES.up, a, spawn), true, 'the first flag is further on than the spawn');
  assert.equal(flagFurther(st, MODES.up, a, a), false, 'a flag is not further on than itself');
  // (a stage with no route: its travel mode's answer)
  assert.equal(flagFurther({}, MODES.up, b, a), false);
  assert.equal(flagFurther({}, MODES.up, { x: 0, y: 600 }, a), true);
});

const RULE = { first: 700, min: 900, max: 4000, last: 2000, before: 2400, clear: 1500 };
/** a hand-built tower's route: `n` storeys 1,000 px long, 300 px apart, each turned back over the last */
const zigzag = (n: number) => {
  const legs = Array.from({ length: n }, (_, k) => {
    const y = 5000 - 300 * k, right = k % 2 === 0;
    return { uid: `s${k + 1}`, entry: { x: right ? 140 : 1140, y }, exit: { x: right ? 1140 : 140, y }, x0: 140, x1: 1140 };
  });
  const last = legs[n - 1];
  return routeOf('up', legs, { x: 140, y: 5000 }, { x: last.exit.x, y: last.exit.y - 300 });
};
const storeySpots = (n: number) => Array.from({ length: n }, (_, k) => ({ x0: 240, x1: 1040, y: 5000 - 300 * k }));

test("towerFlags: Matt's flag rule measured along the climb: a flag before each hard node, none close, no span over the cap, the last near the exit", () => {
  const R = zigzag(12);
  assert.equal(R.length, 12 * 1000 + 12 * 300, '15,600 px of way: 12 storeys and 12 climbs');
  // (hard nodes begin 6,000 and 13,000 px along: the span rule alone, which steps from the start, lays no flag 1,500-2,400 px before
  // the first of them (its flags fall at about 1,980, 3,500 and 5,480): only the hard node's own flag does)
  const hard = [6000, 10 * 1300];
  const spanOnly = towerFlags(R, storeySpots(12), [], RULE).map((f) => f.s);
  assert.ok(!spanOnly.some((s) => s <= hard[0] - RULE.clear && s >= hard[0] - RULE.before), `the planted case: the span rule's flags ${spanOnly.map(Math.round)} miss the window before ${hard[0]}`);
  const flags = towerFlags(R, storeySpots(12), hard, RULE);
  const ss = flags.map((f) => f.s);
  assert.deepEqual([...ss].sort((a, b) => a - b), ss, 'in the order he meets them');
  for (const h of hard) assert.ok(ss.some((s) => s <= h - RULE.clear && s >= h - RULE.before), `a flag ${RULE.clear}-${RULE.before} px of way before the hard node at ${h}: ${ss}`);
  assert.ok(ss[0] >= RULE.first, `the first ${ss[0]} px on`);
  for (let k = 1; k < ss.length; k++) assert.ok(ss[k] - ss[k - 1] >= RULE.min && ss[k] - ss[k - 1] <= RULE.max, `${ss[k] - ss[k - 1]} px of way between flags ${k} and ${k + 1}`);
  assert.ok(ss[0] <= RULE.max && R.length - ss[ss.length - 1] <= RULE.last, `the last ${R.length - ss[ss.length - 1]} px from the exit`);
  assert.deepEqual(towerFlagBreaches(R, flags, hard.map((s, k) => ({ id: `n${k}`, s })), RULE), [], 'and the verdict keeps what the pass laid');
  // (each stands on a spot, at its storey's height; two may share a storey: the measure is the way, not the height)
  for (const f of flags) assert.ok(storeySpots(12).some((sp) => sp.y === f.y && f.x >= sp.x0 && f.x <= sp.x1));
  // (measured by x, the old way, this tower would need no flag at all: its exit is 0 px to the right of its spawn)
  assert.ok(flags.length >= 5 && Math.abs(R.exit.x - R.spawn.x) < RULE.first, `${flags.length} flags on a tower whose x span is ${Math.abs(R.exit.x - R.spawn.x)} px`);
  // (a spot that is blocked, a wind's path or the like, is never stood on)
  const open = towerFlags(R, storeySpots(12), hard, RULE, (_x, y) => y === flags[0].y);
  assert.ok(open.every((f) => f.y !== flags[0].y));
  // (with no hard node the span rule alone lays them)
  const plain = towerFlags(R, storeySpots(12), [], RULE).map((f) => f.s);
  for (let k = 1; k < plain.length; k++) assert.ok(plain[k] - plain[k - 1] <= RULE.max && plain[k] - plain[k - 1] >= RULE.min);
  assert.ok(plain.length >= 4);
});

test("towerFlags falls back inside its own check's window (R-165.617): where every clear spot before a hard node lies in its last `clear` px, the latest of them carries the flag; keep-clear honoured; the clear-ahead pick unchanged", () => {
  const R = zigzag(12);
  // (storey k's spot runs 100-900 px into its leg: way k*1300+100 .. k*1300+900. The hard node nH begins 10,300 px on (the climb before
  // storey 9); its check's window is [7,900, 10,450] and its clear-ahead band [7,900, 8,800] is storey 7's spot (index 6: 7,900-8,700);
  // without it every spot in the window is storey 8's (index 7: 9,200-10,000), in its last 1,500 px, as 3-1's n10 cap-steps lie before n11.
  // Hard nodes before and after (6,000; 14,300) make the spans around it `max` spans, which step over the window as 3-1's do)
  const h = 10300, hard = [6000, h, 14300], nodes = hard.map((s, k) => ({ id: k === 1 ? 'nH' : `n${k}`, s }));
  const without = (...ks: number[]) => storeySpots(12).filter((_, k) => !ks.includes(k));
  const inWindow = (fs: ReadonlyArray<{ s: number }>, at = h) => fs.filter((f) => f.s >= at - RULE.before && f.s <= at + HARD_REACH);
  const none = (fs: ReadonlyArray<{ x: number; y: number }>, ns = nodes) => towerFlagBreaches(R, fs, ns, RULE).filter((l) => l.startsWith('flags: none before'));
  // (a) only late spots: a flag in [h - before, h + HARD_REACH], the LATEST clear spot there (the respawn nearest the hard part), and the
  // verdict keeps it (red on the base: the clear-ahead band only, and the span pass steps from 7,400 to 11,300, over the window)
  const a = towerFlags(R, without(6), hard, RULE);
  assert.ok(inWindow(a).length > 0, `a flag inside the check's window before the hard node at ${h}: ${a.map((f) => Math.round(f.s))}`);
  assert.deepEqual(none(a), [], `${a.map((f) => Math.round(f.s))}`);
  assert.equal(Math.max(...inWindow(a).map((f) => f.s)), 7 * 1300 + 900, "storey 8's spot's far end, 10,000 px on");
  assert.deepEqual(towerFlagBreaches(R, a, nodes, RULE), [], 'and every other line of the rule holds');
  // (b) the same with that late storey kept clear (a glow's dark, a wind): no flag stands there, and the breach is named, never hidden
  const ky = 5000 - 300 * 7, b = towerFlags(R, without(6), hard, RULE, (_x, y) => y === ky);
  assert.ok(b.every((f) => f.y !== ky), 'a blocked spot is never stood on');
  assert.deepEqual(none(b).map((l) => l.split(',')[0]), ['flags: none before the hard node nH'], 'the miss is named');
  // (c) a clear-ahead spot AND late ones: the clear-ahead one is still the hard node's flag (the rule unchanged)
  const c = towerFlags(R, storeySpots(12), hard, RULE);
  assert.ok(c.some((f) => f.s >= h - RULE.before && f.s <= h - RULE.clear), `the clear-ahead pick: ${c.map((f) => Math.round(f.s))}`);
  assert.deepEqual(towerFlagBreaches(R, c, nodes, RULE), []);
  // (d) two fallbacks under `min` apart (hard nodes 9,700 and 10,300, storeys 6 and 7 gone): the min pass drops the later, and the
  // earlier still stands in the later node's window (a fallback lies past h - clear, so a flag under `min` before it lies past h - before)
  const dn = [6000, 9700, h, 14300], d = towerFlags(R, without(5, 6), dn, RULE);
  for (let k = 1; k < d.length; k++) assert.ok(d[k].s - d[k - 1].s >= RULE.min, `${d.map((x) => Math.round(x.s))}: none closer than ${RULE.min}`);
  assert.deepEqual(none(d, dn.map((s, k) => ({ id: `n${k}`, s }))), [], `${d.map((x) => Math.round(x.s))}`);
  assert.equal(HARD_REACH, 150, "the check's late reach, one constant for placer and verdict");
});

test('towerFlagBreaches, both ways (planted): none, too early, too far apart, a hard node with none before it, too far from the exit', () => {
  const R = zigzag(12);
  const at = (s: number) => { const k = Math.floor(s / 1300), d = s - k * 1300, right = k % 2 === 0; return { x: right ? 140 + d : 1140 - d, y: 5000 - 300 * k }; };
  const good = [1000, 4000, 7000, 10000, 13000, 14500].map(at);
  assert.deepEqual(towerFlagBreaches(R, good, [{ id: 'X', s: 9000 }], RULE), []);
  assert.deepEqual(towerFlagBreaches(R, [], [], RULE), ['flags: none']);
  assert.match(towerFlagBreaches(R, [at(400), ...good.slice(1)], [], RULE).join(';'), /flags: the first 400 px of way from the start \(at least 700\)/);
  assert.match(towerFlagBreaches(R, [good[0], ...good.slice(2)], [], RULE).join(';'), /flags: 6000 px of way apart after the flag at x 1140, y 5000 \(900-4000\)/);
  assert.match(towerFlagBreaches(R, [good[0], at(1500), ...good.slice(1)], [], RULE).join(';'), /flags: 500 px of way apart/);
  assert.match(towerFlagBreaches(R, good, [{ id: 'X', s: 6800 }], RULE).join(';'), /flags: none before the hard node X, 6800 px along the way \(within 2400 px\)/);
  assert.deepEqual(towerFlagBreaches(R, good, [{ id: 'X', s: 7100 }], RULE), [], 'a flag 100 px before it: kept');
  assert.match(towerFlagBreaches(R, good.slice(0, 5), [], RULE).join(';'), /flags: the last 2600 px of way from the exit \(within 2000\)/);
  // (the same flags given out of order are the same flags: the measure orders them)
  assert.deepEqual(towerFlagBreaches(R, [...good].reverse(), [{ id: 'X', s: 9000 }], RULE), []);
});

test("the time model walks a tower's route, not its width, and every roll is two minutes or more for a quick player", () => {
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = up(seed, d);
    const R = st.gen2.tower!.route;
    const m = modelStage(st, MODEL_TYPICAL);
    assert.ok(R.walk > 8 * st.config.levelWidth, `up ${d} ${seed}: he walks ${Math.round(R.walk)} px of storeys, many times the tower's ${st.config.levelWidth} px width`);
    assert.ok(m.total >= R.walk / walkSpeed(MODEL_TYPICAL), `up ${d} ${seed}: the model's ${Math.round(m.total)} s holds the walk of every storey (${Math.round(R.walk / walkSpeed(MODEL_TYPICAL))} s)`);
    assert.ok(modelStage(st, MODEL_FAST).total >= 120, `up ${d} ${seed}: a quick player takes ${Math.round(modelStage(st, MODEL_FAST).total)} s (STAGE-RULES §1: at least 2 minutes on every roll)`);
    // (and each beat carries its own seconds: its walk and its climbs)
    for (const q of st.gen2.sections) assert.ok(q.seconds > 0, `up ${d} ${seed}: ${q.uid} has seconds`);
  }
});

test('the route measure: a run is its x; a tower adds what he walks and climbs, storey by storey, never back', () => {
  const run = routeOf('right', [{ uid: 's1', entry: { x: 300, y: 500 }, exit: { x: 900, y: 500 }, x0: 300, x1: 900 }], { x: 100, y: 500 }, { x: 1200, y: 500 });
  assert.equal(routeAt(run, 640, 77), 540, "a run: x from the spawn, whatever the height (nothing a run's rules read moves)");
  // (two storeys: right along y 1000, a 300 px climb at x 900, then back left along y 700)
  const legs = [
    { uid: 's1', entry: { x: 200, y: 1000 }, exit: { x: 900, y: 1000 }, x0: 200, x1: 900 },
    { uid: 's2', entry: { x: 860, y: 700 }, exit: { x: 300, y: 700 }, x0: 300, x1: 860 },
  ];
  const R = routeOf('up', legs, { x: 100, y: 1000 }, { x: 250, y: 400 });
  assert.equal(R.legs[0].s0, 100);
  assert.equal(R.legs[1].s0, 100 + 700 + 40 + 300, 'the turn: 40 px back and 300 px up');
  assert.equal(R.legs[1].join, 340);
  assert.equal(R.length, 1140 + 560 + 50 + 300);
  assert.equal(R.walk, 100 + 700 + 40 + 560 + 50, 'what he walks: every px across, none of the climb');
  assert.equal(routeAt(R, 500, 1000), 400, 'on the first storey');
  assert.equal(routeAt(R, 500, 700), 1140 + 360, 'the same x one storey up is 1,100 px of way further on');
  assert.ok(routeAt(R, 400, 700) > routeAt(R, 800, 700), 'on a storey that runs left, further left is further on');
  // (a place off a leg's ends belongs to the storey at its height, never to the one over it that shares its x)
  assert.equal(routeAt(R, 100, 1000), 0, 'the spawn, left of the first section, is the start of the way');
  assert.equal(routeAt(R, 150, 1000), 50, 'and the runway is walked to it');
  assert.equal(routeAt(R, 950, 1000), 800, "a run-on past the first storey's end is that storey's end");
  assert.equal(routeAt(R, 950, 700), 1140 - 90, "and one 90 px behind the second storey's entry is 90 px short of it");
  assert.equal(routeAt(R, 2000, 700), 800, 'never short of the storey before');
});

test('a tower with a rolled graph (a designed arc) rolls clean: the same beats in the graph\'s order on every roll, a flag before every hard node along the climb', () => {
  const ARC = '5-94';
  const beats = ARC_CODE.split(' ').length;
  let hardSeen = 0;
  for (const d of SETTINGS) for (const seed of [1, 2, 3, 4, 5, 6]) {
    const st = buildGen2Stage({ config: towerCfg(ARC, 'ascent'), kit: arcKit(ARC), seed, difficulty: d });
    assert.deepEqual(st.gen2.errors ?? [], [], `arc ${d} ${seed}`);
    assert.deepEqual(validateStage(st).errors, [], `levelCheck, arc ${d} ${seed}`);
    assert.equal(st.gen2.graph.flow, 'up');
    assert.equal(st.gen2.graph.nodes.length, beats, 'the graph is the arc, node for node');
    // (the beats in order: each section's node is its graph's, never out of turn)
    const order = st.gen2.graph.nodes.map((n) => n.id);
    const at = st.gen2.sections.map((q) => order.indexOf(q.node));
    assert.deepEqual([...at].sort((a, b) => a - b), at, `arc ${d} ${seed}: the sections follow the graph`);
    assert.deepEqual([...new Set(at)], order.map((_n, k) => k), 'and every beat is laid');
    // (Matt's flag rule on the path, D49: a flag before each hard node, within `before` px of WAY ahead of it)
    const R = st.gen2.tower!.route;
    const hard = new Set(st.gen2.graph.nodes.filter((n) => n.job && HARD_JOBS.has(n.job)).map((n) => n.id));
    const seen = new Set<string>();
    const hs = st.gen2.sections.flatMap((q, k) => (hard.has(q.node) && !seen.has(q.node) && seen.add(q.node) ? [R.legs[k].s0] : []));
    assert.equal(hs.length, 5, 'the teach, the test, the twist, the signature and the combine');
    const fl = (st.checkpoints ?? []).map((c) => routeAt(R, c.x, c.y));
    for (const h of hs) {
      if (h < ROLLED_FLAGS.first + ROLLED_FLAGS.clear) continue; // (the spawn is its restart)
      hardSeen++;
      assert.ok(fl.some((f) => f <= h + 150 && f >= h - ROLLED_FLAGS.before), `arc ${d} ${seed}: a flag within ${ROLLED_FLAGS.before} px of way before the hard node at ${Math.round(h)} (flags ${fl.map(Math.round)})`);
    }
    assert.ok(fl[0] >= ROLLED_FLAGS.first && fl[0] <= ROLLED_FLAGS.max);
    for (let k = 1; k < fl.length; k++) assert.ok(fl[k] - fl[k - 1] >= ROLLED_FLAGS.min && fl[k] - fl[k - 1] <= ROLLED_FLAGS.max, `arc ${d} ${seed}: ${Math.round(fl[k] - fl[k - 1])} px of way between flags`);
    assert.ok(R.length - fl[fl.length - 1] <= ROLLED_FLAGS.last);
    // (by x this tower's flags would be 0-1,100 px apart, and the rule unreadable: the way is what is measured)
    assert.ok(R.length > 10 * st.config.levelWidth);
  }
  assert.ok(hardSeen >= 40, `hard nodes judged: ${hardSeen}`);
});

test('along the climb: no animal in the opening seconds of the way, and the quiet stretches are px of way', () => {
  let foes = 0;
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = up(seed, d);
    const R = st.gen2.tower!.route;
    const open = 5 * st.gen2.budget.walkSpeed;
    for (const e of st.enemies) {
      foes++;
      assert.ok(routeAt(R, e.x, e.y) >= open, `up ${d} ${seed}: the animal at x ${e.x}, y ${e.y} is ${Math.round(routeAt(R, e.x, e.y))} px along the way (the opening: ${Math.round(open)})`);
    }
    for (const [a, b] of st.gen2.barren) assert.ok(a >= 0 && b <= R.length + 1 && b > a, `up ${d} ${seed}: the quiet stretch ${a}-${b} is on the way (0-${Math.round(R.length)})`);
  }
  assert.ok(foes >= 3, `animals judged: ${foes}`);
});

test('a stage whose brief asks (GraphBrief.tags) has every laid piece tagged with its section and key; any other stage carries no tag', () => {
  const ARC = '5-94';
  const kit = arcKit(ARC);
  const briefs = kit.manifest.graphs!.briefs;
  const tagKit = { ...kit, manifest: { ...kit.manifest, graphs: { ...kit.manifest.graphs!, briefs: { [ARC]: { ...briefs[ARC], tags: true } } } } };
  const plain = buildGen2Stage({ config: towerCfg(ARC, 'ascent'), kit, seed: 2, difficulty: 'normal' });
  const tagged = buildGen2Stage({ config: towerCfg(ARC, 'ascent'), kit: tagKit, seed: 2, difficulty: 'normal' });
  const tagOf = (o: object) => (o as { tag?: string }).tag;
  assert.ok(plain.platforms.every((p) => tagOf(p) === undefined) && plain.vines.every((v) => tagOf(v) === undefined), 'not asked: the built stage is as it always was');
  const uids = new Set(tagged.gen2.sections.map((q) => q.uid));
  const tags = [...tagged.platforms, ...tagged.vines].map(tagOf).filter((t): t is string => !!t);
  assert.ok(tags.length >= 30, `${tags.length} pieces tagged`);
  for (const t of tags) assert.ok(/^s\d+:[\w-]+$/.test(t) && uids.has(t.split(':')[0]), `the tag ${t} is <section uid>:<piece key>`);
  for (const q of tagged.gen2.sections) assert.ok(tags.some((t) => t.startsWith(`${q.uid}:`)), `${q.uid} (${q.template}) has its pieces tagged`);
  assert.ok(tags.includes('s2:foot') && tags.includes('s2:vine') && tags.includes('s2:top'), "the teach brick's foot, vine and top are found by key");
  // (the tags are the only difference: the same stage, piece for piece)
  assert.deepEqual(tagged.platforms.map((p) => [p.x, p.y, p.width]), plain.platforms.map((p) => [p.x, p.y, p.width]));
});

test('towerGateRoofs (planted, ENG-26n, 1-4 cause C): the lay\'s wood over a gate, up to the storey its way on climbs to, across its section\'s full width', () => {
  // (1-4 Easy seed 10, gen2 19018, as laid on t-build-26 30570b384: s17's gate 481-841 @3342 over its foot 295-1027 @3702 (gateRun out
  // at both ends); its way on, the vine x 786, climbs to s18:b 360-760 @3061; the lay ran s18:b on to the wall, 760-1280 @3061, so every
  // inch of the gate was under wood 281 px up (LEAP.up is 221: towerGates' reach did not see it) and three bots stood on it 30 s and more)
  const gate = solid(481, 3342, 360, 1), foot = solid(295, 3702, 732, 2), next = solid(360, 3061, 400, 3);
  const vine = (x: number, id: number): Vine => ({ id, x, topY: 3342, bottomY: 3702, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' }) as Vine;
  const way: Vine = { id: 9, x: 786, topY: 3061, bottomY: 3342, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const V = [vine(541, 5), vine(621, 6), vine(701, 7), vine(781, 8), way];
  const own = [gate, foot];
  assert.deepEqual(gateBand(gate, own, V), { x0: 295, x1: 1027, y0: 3053, y1: 3372 }, 'its band: the foot\'s full width, from just under its level up to its way on\'s top');
  const bridge = solid(760, 3061, 520, 4);
  assert.deepEqual(towerGateRoofs([{ g: gate, own }], [bridge], V), ['tower: the shut gate at x 481-841, y 3342 has the lay\'s wood in its band (x 295-1027, y 3053-3372): the piece at x 760-1280, y 3061'], 'the bridge over it: refused by name');
  // (the next section's own bough over it is not the lay's; the lay's wood past the foot's end, or a storey up, or under its level, is clear)
  assert.deepEqual(towerGateRoofs([{ g: gate, own }], [], [...V, { ...way }]), []);
  assert.deepEqual(towerGateRoofs([{ g: gate, own }], [solid(1030, 3061, 250, 10), solid(300, 2740, 700, 11), solid(843, 3441, 180, 12)], V), []);
  // (over the gate's foot past the bough, gateRun's run-out: inside the band, though a hop across from the bough is all it is)
  assert.equal(towerGateRoofs([{ g: gate, own }], [solid(900, 3200, 100, 13)], V).length, 1);
  // (with no way on yet, the band reaches a hop over it: LEAP.up)
  assert.equal(gateBand(gate, own, V.slice(0, 4)).y0, 3342 - LEAP.up - 8);
});

test('towerGates (planted, B14\'s case): a bough the lay ran on beside a shut gate is one hop from a field vine\'s top; without it the gate holds', () => {
  // (1-4's seed 1: the gate bough 514-954 at y 4809 over its field's foot, vines hung under it; the lay's run-ons 0-514 and 1054-1280
  // at the same height)
  const gate = solid(514, 4809, 440, 1), foot = solid(400, 5209, 700, 2), next = solid(300, 4809 - 281, 500, 3);
  const vine = (x: number, id: number): Vine => ({ id, x, topY: 4809, bottomY: 5209, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' }) as Vine;
  const field = [vine(600, 1), vine(680, 2), vine(760, 3)];
  const way: Vine = { id: 9, x: 900, topY: 4809 - 281, bottomY: 4809, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  assert.deepEqual(towerGates([gate], [gate, foot, next], [...field, way]), [], 'the gate alone, the next storey a turn over it: it holds');
  const left = solid(0, 4809, 514, 4), right = solid(1054, 4809, 226, 5);
  const miss = towerGates([gate], [gate, foot, next, left, right], [...field, way]);
  assert.equal(miss.length, 1);
  assert.match(miss[0], /^tower: the shut gate at x 514-954, y 4809 is passed without opening it: the piece at x 0-514, y 4809 is reached by a hop from the top of the vine at x 600$/);
  assert.match(towerGates([gate], [gate, foot, next, right], [...field, way]).join(';'), /the piece at x 1054-1280, y 4809 is reached by a hop/, 'a hop past its far end too');
  // (a shelf a little under its level, or a bough a jump over it, is a way round as well; one far under it is not)
  assert.equal(towerGates([gate], [gate, foot, next, solid(960, 4809 + 20, 180, 6)], field).length, 1);
  assert.equal(towerGates([gate], [gate, foot, next, solid(1000, 4809 - 150, 180, 7)], field).length, 1);
  assert.deepEqual(towerGates([gate], [gate, foot, next, solid(960, 4809 + 200, 180, 8)], field), []);
  // (the vine that stands ON the gate is held down with it: its top is no way round)
  assert.deepEqual(towerGates([gate], [gate, foot, next], [way]), []);
  assert.deepEqual(towerGates([], [gate, foot, next, left, right], field), [], 'no sealed piece: nothing is judged');
});

test('towerCatches leaves a gate alone: a sealed piece is never run on, and no catch of another piece is laid level with it or a hop from it', () => {
  const floor = solid(0, 3000, 1280, 1), gate = solid(500, 2000, 300, 2), high = solid(900, 1900, 150, 3);
  const level = (p: Platform) => (p.id === 1 ? 0 : 1), sealed = (p: Platform) => p.id === 2;
  const byGate = (c: { x: number; y: number; w: number }) => c.y <= gate.y + 30 && c.y >= gate.y - LEAP.up && Math.max(0, c.x - (gate.x + gate.width), gate.x - (c.x + c.w)) <= 400;
  // (the gate alone, 1,000 px over the floor: unsealed, the lay runs it on to the walls; sealed, it lays nothing, and its falls are named)
  const open = towerCatches('up', [floor, gate], [], 3000, 1280, [], level);
  assert.ok(open.some((c) => c.y === gate.y), 'not sealed: the piece is run on at its own height (the planted case)');
  const kept = towerCatches('up', [floor, gate], [], 3000, 1280, [], level, sealed);
  assert.deepEqual(kept.filter(byGate), [], `sealed: nothing by the gate (${JSON.stringify(kept)})`);
  assert.equal(towerFalls('up', [floor, gate, ...kept.map((c, k) => solid(c.x, c.y, c.w, 50 + k))], 3000, 1280).length, 2, "and its two ends' falls are named: its own section owes the wood under them");
  // (another piece near it, 100 px higher: its catch is never run on over the gate nor hung beside it)
  const near = towerCatches('up', [floor, gate, high], [], 3000, 1280, [], level, sealed);
  assert.deepEqual(near.filter(byGate), [], `nothing of the other piece's by the gate (${JSON.stringify(near)})`);
  assert.ok(towerCatches('up', [floor, gate, high], [], 3000, 1280, [], level).some(byGate), 'unsealed, the same lay does put wood there (the planted case)');
});

test('towerCatches (planted, ENG-26p): an end that steps off just past a kept-out box is caught by a bough slid clear of the box, never left to fall', () => {
  // (gateKit Easy seed 4 on t-build-26 43c4c6776: the bridge 1068-1199 @4720 stepped off at x 1044, 9 px past gate 28's band edge 1035;
  // the centred bough 954-1134 lay in the band, so the fall went 647 px. The same shape here: a box whose right edge is 14 px short of
  // where he comes down off the piece's right end, and no wood under him within the limit)
  const floor = solid(0, 3000, 1280, 1), p = solid(600, 2000, 200, 2);
  const box = { x0: 0, x1: 810, y0: 1900, y1: 2600 };
  const ex = p.x + p.width + 24;
  const cs = towerCatches('up', [floor, p], [], 3000, 1280, [], () => 0, () => false, [box]);
  const under = cs.find((c) => c.x <= ex && c.x + c.w >= ex && c.y > p.y && c.y - p.y <= TOWER.fall);
  assert.ok(under, `the right end is caught (${JSON.stringify(cs)})`);
  assert.equal(under!.x, box.x1, 'slid to the box\'s edge, not centred into it');
  assert.deepEqual(cs.filter((c) => c.x < box.x1 && c.x + c.w > box.x0 && c.y >= box.y0 && c.y <= box.y1), [], 'and nothing of it lies in the box');
  // (the planted case: with no box the bough is centred where he comes down, as before)
  const free = towerCatches('up', [floor, p], [], 3000, 1280, [], () => 0, () => false, []);
  assert.ok(free.some((c) => c.x === ex - TOWER.catchW / 2 || (c.y === p.y && c.x === p.x + p.width)), `no box: laid as before (${JSON.stringify(free)})`);
});

test('a sealed piece (a gate bough) in a built tower: nothing of the lay lies beside it, and the way on is a vine standing on it', () => {
  let gatesSeen = 0;
  for (const d of SETTINGS) for (const seed of SEEDS) {
    const st = buildGen2Stage({ config: upCfg(), kit: gateKit, seed, difficulty: d });
    assert.deepEqual(st.gen2.errors ?? [], [], `gates ${d} ${seed}`);
    const T = st.gen2.tower!;
    const gates = (T.sealed ?? []).map((id) => st.platforms.find((p) => p.id === id)!);
    assert.deepEqual(towerGates(gates, st.platforms, st.vines), []);
    for (const g of gates) {
      gatesSeen++;
      // (no wood but its own within a hop of it at its level: 300 px is far more than a hop off a vine's top needs)
      for (const p of st.platforms) if (p !== g && p.y <= g.y + 30 && p.y >= g.y - 200) assert.ok(Math.max(p.x - (g.x + g.width), g.x - (p.x + p.width)) > 300, `gates ${d} ${seed}: the piece at x ${p.x}-${p.x + p.width}, y ${p.y} lies by the gate at x ${g.x}-${g.x + g.width}, y ${g.y}`);
      // (the way on: a turn whose vine stands on the gate bough)
      const t = T.turns.find((q) => q.from === g.y && q.x >= g.x - 4 && q.x <= g.x + g.width + 4);
      assert.ok(t && t.to <= g.y - TOWER.turn, `gates ${d} ${seed}: a vine stands on the gate at y ${g.y} and climbs a turn (${JSON.stringify(t)})`);
    }
  }
  assert.ok(gatesSeen >= 12, `gate boughs laid and judged: ${gatesSeen}`);
  // (an unsealed tower names no gates and is laid as before)
  assert.equal(up(1).gen2.tower!.sealed, undefined);
});

test("the flag rule's numbers are Matt's on a tower too (ROLLED_FLAGS, the one definition)", () => {
  assert.deepEqual({ ...ROLLED_FLAGS }, { first: 700, min: 900, max: 4000, lethal: 2300, last: 2000, before: 2400, clear: 1500 });
});

test("stopVines and towerVineCuts ('a catch crosses a vine'): wood across a climb vine between its top and foot is named, and the vine stops on it; wood it hangs from or ends on is not across it (ENG-DOWNBOT)", () => {
  const vine = (): Vine => ({ id: 1, x: 500, topY: 580, bottomY: 927, swaySpeed: 1.1, swayPhase: 0, vineType: 'tree_climb' }) as Vine;
  const from = solid(200, 580, 300, 1), storey = solid(300, 927, 600, 2), shelf = solid(408, 753, 180, 3);
  // (the turn as laid before: the catch owed under the end, 173 px down, across the vine)
  const v = vine();
  assert.deepEqual(towerVineCuts([v], [from, storey]), [], 'the ledge it hangs from and the storey it ends on are not across it');
  assert.deepEqual(towerVineCuts([v], [from, storey, shelf]), ['tower: a catch crosses a vine: the piece at x 408-588, y 753 lies across the vine at x 500 (y 580-927)']);
  assert.equal(towerVineCuts([v], [from, storey, { ...shelf, x: 300, width: 196 }]).length, 0, 'wood ending 4 px short of the vine is not across it');
  assert.equal(towerVineCuts([{ ...v, vineType: 'swing_liana' } as Vine], [from, storey, shelf]).length, 0, 'a swing liana is not a climb');
  // (the fix: the vine stops ON the highest wood across it)
  const w = vine();
  stopVines([w], [from, storey, solid(408, 840, 180, 4), shelf]);
  assert.equal(w.bottomY, 753);
  assert.deepEqual(towerVineCuts([w], [from, storey, shelf]), []);
});

test("towerHandOns ('a catch hands on to its storey'): a stopped vine's catch whose ends land on its storey is kept; one run on over ALL of its storey, or wall to wall, is named (the lead's ruling on LAY finding 2, ENG-DOWNBOT)", () => {
  const turn = { x: 500, from: 580, to: 927 };
  const from = solid(200, 580, 300, 1), storey = solid(300, 927, 600, 2), low = solid(0, 1280, 1280, 5);
  // (as laid at its best: the catch 180 px wide under the end; off its left end he lands on the storey)
  assert.deepEqual(towerHandOns([turn], [from, storey, low, solid(408, 753, 180, 3)], 1280), []);
  // (the catch run on past both ends of its storey: off either end he lands past it, on the storey below)
  assert.deepEqual(towerHandOns([turn], [from, storey, low, solid(408, 753, 180, 3), solid(250, 753, 158, 4), solid(588, 753, 400, 6)], 1280), ['tower: a catch passes its storey: the catch at x 250-988, y 753, where the vine at x 500 stops, hands him past its storey at y 927 (off its ends he lands at y 1280 and 1280, and never comes down at its storey\'s height)']);
  // (off its end onto wood over the storey, then on off that wood: past the storey (normal 1's 11711 onto 11825, then 12062), or onto it)
  const run = [from, storey, low, solid(408, 753, 180, 3), solid(250, 753, 158, 4), solid(588, 753, 400, 6)];
  assert.equal(towerHandOns([turn], [...run, solid(150, 860, 90, 7)], 1280).length, 1, 'onto 860, then past the storey to 1280');
  assert.deepEqual(towerHandOns([turn], [...run, solid(150, 860, 170, 7)], 1280), [], 'onto 860, then off its right end onto the storey');
  // (run on wall to wall: no way off)
  assert.match(towerHandOns([turn], [from, storey, low, solid(0, 753, 1280, 3)], 1280)[0], /it runs wall to wall: no way off\)$/);
  // (a vine with no catch across it, and a turn going up, are not judged)
  assert.deepEqual(towerHandOns([turn], [from, storey, low], 1280), []);
  assert.deepEqual(towerHandOns([{ x: 500, from: 927, to: 580 }], [from, storey, low, solid(0, 753, 1280, 3)], 1280), []);
});

test("towerCatches going down never bridges a dip's end onto a stopped vine's catch: it would run that catch on past its storey (normal 6's shape, the lead's ruling 1 on LAY finding 2, ENG-DOWNBOT)", () => {
  const W = 1280, FLOOR = 3000;
  // (drafted 3-1 normal 6, 9,000 px up: a dip whose right end (x 781) is 76 px short of the storey and 281 px over it; the vine at
  //  x 1088 comes down beside it onto its own catch, 178 px over the storey; a shelf 64 px over the storey is bridged out from the
  //  dip's left end first, so the storey's bridge under the right end has no head room, and the vine's catch was the next anchor)
  const vine = { id: 1, x: 1088, topY: 895, bottomY: 1246, swaySpeed: 1.1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const dip = solid(634, 965, 123, 1), shelf = solid(290, 1182, 180, 2), own = solid(996, 1068, 180, 3), storey = solid(857, 1246, 251, 4), floor = solid(0, FLOOR, W, 5);
  const base = [dip, shelf, own, storey, floor];
  const cs = towerCatches('down', base, [vine], FLOOR, W);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.ok(!cs.some((c) => Math.abs(c.y - own.y) <= 1 && c.x < own.x && c.x + c.w >= own.x - 2), `no wood run on level with the vine's catch: ${cs.map((c) => `${c.x}-${c.x + c.w}@${c.y}`).join(' ')}`);
  assert.deepEqual(towerHandOns([{ x: 1088, from: 895, to: 1246 }], all, W), [], "the vine's catch hands him on to its storey");
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], "every end is caught, the dip's included");
});

test('towerVaults: straight up at a vine\'s top must land on wood whichever way he faces; 1-4\'s turn-back as laid passes, and a planted bough out of the vault\'s reach, or none at all, is named (B14c, 11-13)', () => {
  // (1-4 Easy, library14 seed 1, t-b14@cbe090f0: the storey 640-1197, the turn's vine at 1179, the storey above back left from 1153)
  const vine = (x: number): Vine => ({ id: 1, x, topY: 7320, bottomY: 7601, swaySpeed: 1.1, swayPhase: 0, vineType: 'tree_climb' }) as Vine;
  const foot = solid(640, 7601, 557, 2);
  assert.deepEqual(towerVaults([vine(1179)], [foot, solid(853, 7320, 300, 3)]), [], 'as laid: cleared CLIMB_CLEAR off its bough, the vault lands');
  assert.equal(1179 - 1153, CLIMB_CLEAR);
  // (planted: the bough above ends further back than the vault carries him; and a vine whose top has no wood at all)
  const far = towerVaults([vine(1179)], [foot, solid(853, 7320, 1179 - VAULT_GAP - 11 - 853, 3)]);
  assert.equal(far.length, 1, `named: ${far}`);
  assert.match(far[0], /^tower: straight up at the top of the vine at x 1179 \(y 7320\), facing (right|left), vaults him (right|left) onto no wood$/);
  assert.equal(towerVaults([vine(1179)], [foot]).length, 1);
});

test('a built tower whose turn vine stands out of the vault\'s reach of the storey above is refused by name and fails the roll', () => {
  const req = { config: upCfg(), kit: upKit, seed: 4, difficulty: 'normal' as const };
  const st = up(4);
  assert.equal(st.gen2.towerMiss, undefined, 'the clean roll has no miss');
  const T = st.gen2.tower!;
  const t = T.turns[0];
  // (the turn's vine moved VAULT_GAP further away from the bough it leads up to: straight up at its top no longer lands on it)
  const v = st.vines.find((q) => q.vineType === 'tree_climb' && q.x === t.x && q.topY === Math.min(t.from, t.to))!;
  assert.ok(v, 'the turn\'s vine is where the meta says it stands');
  const bough = st.platforms.find((q) => Math.abs(q.y - v.topY) <= 2 && (Math.abs(q.x - v.x) <= CLIMB_CLEAR + 2 || Math.abs(q.x + q.width - v.x) <= CLIMB_CLEAR + 2))!;
  const away = bough.x > v.x ? -1 : 1;
  const moved: Gen2Stage = { ...st, vines: st.vines.map((q) => (q === v ? { ...q, x: q.x + away * VAULT_GAP } : q)), gen2: { ...st.gen2, towerMiss: undefined, flagMiss: undefined, errors: [] } };
  applyVerdicts(moved, req);
  assert.ok(moved.gen2.towerMiss?.some((l) => l.startsWith(`tower: straight up at the top of the vine at x ${v.x + away * VAULT_GAP} `)), `named: ${moved.gen2.towerMiss}`);
  assert.ok(rollErrors(moved.gen2).some((l) => /onto no wood$/.test(l)), 'and it fails the roll');
});

test("going down, his hop's room: no wood within ROOF over a dip's lip or a climb vine's top, and the lay keeps it (ENG-DOWNBOT)", () => {
  // (drafted 3-1 normal 13's shape, 9500 px up: a storey with a dip (near 600-815, far 197-506, the dip's floor 70 px down), a turn
  //  vine hanging at x 171 off the far part's end, and the storey over it, 281 px up, whose left end is open. Today's lay hung a shelf
  //  0-604 108 px over the storey: its end 4 px past the dip's lip, over the vine's top; the kid and the adult stood under it)
  const W = 1280, FLOOR = 1100;
  const upper = solid(185, 382, 584, 1), near = solid(600, 663, 215, 2), far = solid(197, 663, 309, 3), dip = solid(506, 733, 94, 4);
  const next = solid(60, 836, 500, 5), floor = solid(0, FLOOR, W, 6);
  const vine = { id: 1, x: 171, topY: 663, bottomY: 836, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  // (the verdicts, planted: a lid 108 px over the lip, a roof over the vine's top; ROOF px up, neither)
  const lid = solid(424, 555, 180, 7), roof = solid(100, 555, 120, 8);
  const named = towerLids([vine], [upper, near, far, dip, next, floor, lid, roof]);
  assert.equal(named.filter((m) => m.startsWith("tower: a lid over a dip's lip")).length, 1, named.join('; '));
  assert.equal(named.filter((m) => m.startsWith("tower: a roof over a vine's top")).length, 1, named.join('; '));
  assert.deepEqual(towerLids([vine], [upper, near, far, dip, next, floor, solid(424, 663 - ROOF, 180, 7), solid(100, 663 - ROOF, 120, 8)]), [], 'ROOF over: kept');
  // (the lay: the upper storey's open end caught, with nothing in his hop's room and no blind drop)
  const base = [upper, near, far, dip, next, floor];
  const cs = towerCatches('down', base, [vine], FLOOR, W);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k))];
  assert.ok(cs.length > 0, 'a catch is laid');
  assert.deepEqual(towerLids([vine], all), [], cs.map((c) => `${c.x}-${c.x + c.w}@${c.y}`).join(', '));
  assert.deepEqual(towerFalls('down', all, FLOOR, W), []);
});

test('going down, no slot: a catch beside near-level wood lies flush, a crack from it, or his body and a margin clear (ENG-DOWNBOT)', () => {
  // (drafted 3-1 easy 5's shape, 1189-1602 px down: a storey 253-544 whose right end is open, a climb vine at x 227 down to the
  //  vine-foot storey 207-446 281 px under it, the way on 132 px under that (0-724). A section's gap beside the vine-foot storey's end
  //  keeps its bridge off here (the toy's stand-in for what kept it off on the roll). The lay caught the end with a bough 6 px under
  //  the vine-foot storey and 32 px past its end (478-658; 488-658, 42 px, on fe331023's roll): a gap about his body's width that he
  //  can neither fall through nor read as an end; the kid and the adult went to and fro over it for 20 s until rescued)
  const W = 1280, FLOOR = 2400;
  const base = [solid(253, 1189, 291, 1), solid(207, 1470, 239, 2), solid(0, 1602, 93, 3), solid(93, 1602, 364, 4), solid(457, 1602, 267, 5), solid(0, FLOOR, W, 6)];
  const vine = { id: 1, x: 227, topY: 1189, bottomY: 1470, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const cs = towerCatches('down', base, [vine], FLOOR, W, [{ x0: 446, x1: 600, y: 1470 }]);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 200 + k))];
  // (SLOT in tower.ts: within 8 px in height, a gap of at most 21 px (a crack) or at least 66 (his body, 42, and a 24 px margin))
  const slots: string[] = [];
  for (const a of all) for (const b of all) {
    const gap = b.x - (a.x + a.width);
    if (Math.abs(a.y - b.y) <= 8 && gap > 21 && gap < 66) slots.push(`${a.x}-${a.x + a.width}@${a.y} | ${b.x}-${b.x + b.width}@${b.y} gap ${gap}`);
  }
  const lay = cs.map((c) => `${c.x}-${c.x + c.w}@${c.y}`).join(', ');
  assert.ok(cs.some((c) => c.x < 568 && c.x + c.w > 568 && c.y > 1189 && c.y < 1602), `the open end is caught over the way on: ${lay}`);
  assert.deepEqual(slots, [], lay);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), []);
  assert.deepEqual(towerLids([vine], all), [], lay);
});

// ── ENG-CATCH (R-165.526): going down, a catch or a run-on's own ends land in view, and a catch never passes its storey ──
// (each plant is red on the lay before ENG-CATCH: a keep-out box (a wheel's sweep, towerCatches keepOut) under the overhang stops the
//  next pass catching the piece's own end, as the drafted 3-1's wood did)

test("going down, a catch bough whose own end is a blind drop is laid again so it ends over the wood under it (the drafted 3-1's Easy 1, ENG-CATCH)", () => {
  const W = 1280, FLOOR = 1600;
  // (a shelf's open end at x 724 drops 350 px onto a mat that runs from the wall to x 800; the bough laid under the end (614-794)
  //  steps off at 818, past the mat's end, and drops 427 px, with no wood allowed under it; laid again it ends over the mat)
  // (REFIT under main's running walk-off rule (ENG-26g, kept on down towers, ENG-LINE31): a RUN off the shelf's end, and off any catch
  //  ending over the mat's end, carries him 100-145 px on, past the mat, so the toy's wood alone had no lay at all and was refused by
  //  name. A ledge x 840-1280 at y 1300 catches those runs (the shelf's run comes down at x 845, 300 px down), 40 px past the mat so a
  //  step off a catch ending at 802 (its line 826) still misses it; the keep-out box now starts at the shelf's height (was y 1100), so
  //  no catch slides out over that ledge instead of being laid again. RED with reLay and the mend both off: 'unmendable miss: a blind
  //  drop off the piece at x 622-802, y 1173: 427 px')
  const base = [solid(0, 1000, 700, 1), solid(0, 1350, 800, 2), solid(0, FLOOR, W, 3), solid(840, 1300, W - 840, 4)];
  const cs = towerCatches('down', base, [], FLOOR, W, [], () => 0, () => false, [{ x0: 802, x1: W, y0: 1000, y1: 1590 }]);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.ok(cs.some((c) => c.x <= 724 - 30 && c.x + c.w >= 724 + 30 && c.y > 1000 && c.y < 1300), `the shelf's end is caught: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], "no blind drop is left, off the catch's own end above all");
  assert.ok(cs.every((c) => c.w >= 60), 'every catch keeps a footing');
});

test("going down, a bridge whose far end misses the shelf under it is laid shorter, so it ends over that shelf (the drafted 3-1's seed 5, ENG-CATCH)", () => {
  const W = 1280, FLOOR = 1600;
  // (a shelf's open end at x 724; the wood 200 px under it ends at x 700 and is bridged out under the end, 700-814; its far end steps
  //  off at 838, 8 px past the shelf under it (to 830), and drops 400 px with no wood allowed under it; 700-804 steps off onto it)
  // (REFIT under main's running walk-off rule (ENG-26g, kept on down towers, ENG-LINE31): a RUN off the shelf's end and off the bridge's
  //  carries him past the shelf under it, so the toy's wood alone had no lay and was refused by name. A ledge x 840-1280 at y 1300
  //  catches those runs (the shelf's comes down at x 845), past the bridge's line 838; the keep-out box starts at x 815 and y 1190 (was
  //  832 and 1210), so the bridge is not run on over that ledge (to 824, its line 848) instead of laid shorter. RED with reLay and the
  //  mend both off: 'unmendable miss: a blind drop off the piece at x 700-814, y 1200: 400 px')
  const base = [solid(0, 1000, 700, 1), solid(0, 1200, 700, 2), solid(0, 1400, 830, 3), solid(0, FLOOR, W, 4), solid(840, 1300, W - 840, 5)];
  const cs = towerCatches('down', base, [], FLOOR, W, [], () => 0, () => false, [{ x0: 815, x1: W, y0: 1190, y1: 1590 }]);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.ok(cs.some((c) => c.y === 1200 && c.x <= 700 && c.x + c.w >= 724 + 30), `the end is bridged from the wood under it: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], "no blind drop is left, off the bridge's own end above all");
});

test("going down, no wood is run on level with a vine's catch, read where the vine will hang, if the run has no way off: it passes the storey (the drafted 3-1's seed 3, ENG-CATCH)", () => {
  const W = 1280, FLOOR = 1900;
  // (the vine comes down from the end of a log (x 467-798, y 1000, 90 px thick) to its storey (x 628-1026, y 1347): laid at x 798, on
  //  the log's face, it hangs 21 px out (climbX), across the catch beside it (x 799-979, y 1062). A shelf's open end over it (x 1117)
  //  was bridged from that catch (979-1207) and run on into the wall: one run from 799 to the wall whose left end walks into the
  //  log's side, so he can never step off it)
  const vine = { id: 1, x: 798, topY: 1000, bottomY: 1347, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const log = { ...solid(467, 1000, 331, 1), height: 90 }, own = solid(799, 1062, 180, 2), storey = solid(628, 1347, 398, 3), shelf = solid(825, 800, 268, 4), floor = solid(0, FLOOR, W, 5);
  const base = [log, own, storey, shelf, floor];
  assert.ok(walledEnd(base, 799, -1, 1062), "the plant: the catch's left end walks into the log's side");
  assert.ok(climbX(vine, base) > own.x + 6, 'the plant: the vine will hang across the catch');
  const cs = towerCatches('down', base, [vine], FLOOR, W);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.deepEqual(towerHandOns([{ x: climbX(vine, all), from: 1000, to: 1347 }], all, W), [], `the vine's catch hands him on to its storey: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], 'and every end is caught');
});

// ── ENG-CATCH-b (R-165.534): going down, a storey's hole never sits under a piece's fall line; a lay with no blind drop is never touched ──

test("going down, a bridge started a hop past a vine's top that misses the end's fall line is no catch: the end gets one of its own (the drafted 3-1's Easy 2 and 4, ENG-CATCH-b)", () => {
  const W = 1280, FLOOR = 1481;
  // (a shelf x 650-919, y 1000, its left end's fall line at x 626; the storey under it ends at x 554, where the turn's vine hangs down
  //  to the floor. Bridged from that storey, the bridge starts a hop past the vine, 654: the hole 554-654 lies under the fall line and
  //  the walk off the shelf's end falls 481 px, past the storey)
  const vine = { id: 1, x: 554, topY: 1256, bottomY: FLOOR, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const shelf = solid(650, 1000, 269, 1), storey = solid(136, 1256, 418, 2), floor = solid(0, FLOOR, W, 3);
  const base = [shelf, storey, floor];
  assert.equal(offEnd(650, -1, W, HANG.fall), 626, "the plant: the shelf's left end falls at x 626, inside the vine's hop");
  const cs = towerCatches('down', base, [vine], FLOOR, W);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.ok(cs.some((c) => c.x <= 626 && c.x + c.w >= 626 && c.y > 1000 && c.y <= 1000 + TOWER.see), `the shelf's end is caught under its fall line: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], 'no blind drop is left');
  assert.equal(new Set(cs.map((c) => `${c.x},${c.y},${c.w}`)).size, cs.length, 'no catch is laid twice');
});

test("going down, no two catches overlap at one height: a later, wider catch takes the place of the one it covers and is trimmed off the storey it runs onto (ENG-CATCH-b's toy, ENG-CATCH-g)", () => {
  const W = 1280, FLOOR = 1481;
  // (the toy above: the mend's catch 536-716 lay over the lay's bridge 654-716 and 18 px over the storey 136-554, all at y 1256: two
  //  planks drawn over each other, an end cap in the middle of a plank)
  const vine = { id: 1, x: 554, topY: 1256, bottomY: FLOOR, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const base = [solid(650, 1000, 269, 1), solid(136, 1256, 418, 2), solid(0, FLOOR, W, 3)];
  const cs = towerCatches('down', base, [vine], FLOOR, W);
  const wood = [...held(base, cs).map((p) => ({ x: p.x, y: p.y, w: p.width })), ...cs];
  const over = cs.flatMap((c) => wood.filter((q) => q !== c && Math.abs(q.y - c.y) <= 1 && q.x < c.x + c.w && q.x + q.w > c.x).map((q) => `${c.x}-${c.x + c.w} over ${q.x}-${q.x + q.w} at y ${c.y}`));
  assert.deepEqual(over, [], `no catch lies over other wood at its height: ${JSON.stringify(cs)}`);
  const all = [...held(base, cs), ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.ok(cs.some((c) => c.x <= 626 && c.x + c.w >= 626 && c.y > 1000 && c.y <= 1000 + TOWER.see), `the shelf's end is still caught under its fall line: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], 'no blind drop is left');
});

test("going down, a catch that only partly overlaps wood at its height is trimmed to the open span under its fall line, or REFUSED by name when too little is left (ENG-CATCH-g)", () => {
  const W = 1280, FLOOR = 1481;
  const over = (base: Platform[], cs: ReadonlyArray<{ x: number; y: number; w: number; into?: number[] }>) => {
    const wood = [...held(base, cs).map((p) => ({ x: p.x, y: p.y, w: p.width })), ...cs];
    return cs.flatMap((c) => wood.filter((q) => q !== c && Math.abs(q.y - c.y) <= 1 && q.x < c.x + c.w && q.x + q.w > c.x).map((q) => `${c.x}-${c.x + c.w} over ${q.x}-${q.x + q.w}`));
  };
  // (a shelf x 524-924, y 1000, its left end's fall line at x 500; under it, at y 1200, two pieces with a gap under that line)
  assert.equal(offEnd(524, -1, W, HANG.fall), 500, "the plant: the shelf's left end falls at x 500");
  // a gap of 50 px, under MEND.trim: every bough over it at its height is refused, by name, and the end is caught lower down
  const narrow = [solid(524, 1000, 400, 1), solid(200, 1200, 275, 2), solid(525, 1200, 300, 3), solid(0, FLOOR, W, 4)];
  const cn = towerCatches('down', narrow, [], FLOOR, W);
  assert.deepEqual(over(narrow, cn), [], `no catch lies over other wood at its height: ${JSON.stringify(cn)}`);
  assert.ok(overlapRefused.length > 0 && overlapRefused.every((w) => /^overlap: .* lies over .* no open span of 60 px is left under its fall line x 500$/.test(w)), `the bough over the 50 px gap is refused by name: ${JSON.stringify(overlapRefused)}`);
  assert.ok(cn.some((c) => c.x <= 500 && c.x + c.w >= 500 && c.y > 1200), `the end is caught under its fall line, lower down: ${JSON.stringify(cn)}`);
  assert.deepEqual(towerFalls('down', [...held(narrow, cn), ...cn.map((c, k) => solid(c.x, c.y, c.w, 100 + k))], FLOOR, W), [], 'no blind drop is left');
  // a gap of 60 px: the bough is trimmed to it, joined to the wood either side, none refused
  const fits = [solid(524, 1000, 400, 1), solid(200, 1200, 270, 2), solid(530, 1200, 300, 3), solid(0, FLOOR, W, 4)];
  const cf = towerCatches('down', fits, [], FLOOR, W);
  assert.deepEqual(over(fits, cf), [], `no catch lies over other wood at its height: ${JSON.stringify(cf)}`);
  // (the trim's remnant 470-530 meets 530-830 at the trim's own end: one floor, so it is MERGED into it, ENG-CATCH-m; its other end,
  //  470, is the bough's own, laid flush with 200-470 by the no-slot rule, not a trim's)
  assert.ok(cf.some((c) => c.x === 470 && c.x + c.w === 830 && c.y === 1200 && JSON.stringify(c.into) === '[3]'), `the bough is trimmed to the open span 470-530 and merged with 530-830: ${JSON.stringify(cf)}`);
  assert.deepEqual(overlapRefused, [], 'none refused');
});

test("going down, a bridge started a hop past a vine's top that reaches the end's fall line is laid as before (a clean lay is never touched, ENG-CATCH-b)", () => {
  const W = 1280, FLOOR = 1481;
  // (the same tower, the shelf moved right: its left end's fall line, x 726, lies past the hop, so the bridge from the storey caught it
  //  before and still does, starting TOWER.hop + 30 px past the vine's top)
  const vine = { id: 1, x: 554, topY: 1256, bottomY: FLOOR, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const base = [solid(750, 1000, 269, 1), solid(136, 1256, 418, 2), solid(0, FLOOR, W, 3)];
  const cs = towerCatches('down', base, [vine], FLOOR, W);
  const all = [...base, ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
  assert.ok(cs.some((c) => c.y === 1256 && c.x === 554 + TOWER.hop + 30 && c.x + c.w >= 726), `the end is bridged from the storey, a hop past the vine: ${JSON.stringify(cs)}`);
  assert.deepEqual(towerFalls('down', all, FLOOR, W), [], 'no blind drop is left');
});

test("THE DOWN TOWER'S INVARIANT names any two pieces of solid wood that overlap at one height (|dy| <= 1), the stage's own wood and the catches alike; end to end, a crack apart in height, or not both solid is no overlap (ENG-CATCH-h)", () => {
  const W = 1280, FLOOR = 1481, floor = solid(0, FLOOR, W, 9);
  const named = (ps: Platform[]) => downInvariant([...ps, floor], [], [], FLOOR, W).filter((m) => m.what === 'overlap').map((m) => m.line);
  assert.deepEqual(named([solid(200, 1300, 300, 1), solid(450, 1301, 200, 2)]), ['tower: two pieces of solid wood overlap at one height: x 200-500 and x 450-650 at y 1300'], 'a 50 px overlap, 1 px apart in height, is named');
  assert.deepEqual(named([solid(200, 1300, 300, 1), solid(250, 1300, 100, 2)]), ['tower: two pieces of solid wood overlap at one height: x 200-500 and x 250-350 at y 1300'], 'a piece wholly over another is named');
  assert.deepEqual(named([solid(200, 1300, 300, 1), solid(500, 1300, 200, 2)]), [], 'end to end is no overlap');
  assert.deepEqual(named([solid(200, 1300, 300, 1), solid(450, 1302, 200, 2)]), [], '2 px apart in height is no overlap');
  assert.deepEqual(named([solid(200, 1300, 300, 1), { ...solid(450, 1300, 200, 2), type: 'fragile' } as Platform]), [], 'a piece that is not solid wood is no overlap');
});

test("THE GUARANTEE refuses by name a down tower that would leave two pieces of solid wood overlapping at one height, whatever laid them: the roll is refused, never shipped (ENG-CATCH-h)", () => {
  const W = 1280, FLOOR = 1481;
  const base = [solid(200, 1300, 300, 1), solid(450, 1300, 200, 2), solid(0, FLOOR, W, 3)];
  assert.throws(() => towerCatches('down', base, [], FLOOR, W), (e: unknown) => e instanceof TowerRefusal && e.miss === 'tower: two pieces of solid wood overlap at one height: x 200-500 and x 450-650 at y 1300', 'refused by name');
  // (box 2's toys: every lay the tower returns, read by the invariant itself, has no overlap and no other miss)
  const vine = { id: 1, x: 554, topY: 1256, bottomY: FLOOR, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  for (const [name, ps, vs] of [
    ["ENG-CATCH-b's toy", [solid(650, 1000, 269, 1), solid(136, 1256, 418, 2), solid(0, FLOOR, W, 3)], [vine]],
    ['the 50 px gap', [solid(524, 1000, 400, 1), solid(200, 1200, 275, 2), solid(525, 1200, 300, 3), solid(0, FLOOR, W, 4)], []],
    ['the 60 px gap', [solid(524, 1000, 400, 1), solid(200, 1200, 270, 2), solid(530, 1200, 300, 3), solid(0, FLOOR, W, 4)], []],
  ] as Array<[string, Platform[], Vine[]]>) {
    const cs = towerCatches('down', ps, vs, FLOOR, W);
    const all = [...held(ps, cs), ...cs.map((c, k) => solid(c.x, c.y, c.w, 100 + k))];
    assert.deepEqual(downInvariant(all, vs, [], FLOOR, W).map((m) => m.line), [], `${name}: the lay as returned keeps the invariant: ${JSON.stringify(cs)}`);
  }
});

test("THE TRIM LEAVES NO SEAM: a catch trimmed off wood of its own kind at its height is merged with it, one piece, never a remnant flush with it; one of another kind keeps its seam, named (1-4's middle bot stopped dead at three such seams, ENG-CATCH-m, R-165.573)", () => {
  const W = 1280, FLOOR = 1481;
  /** every two pieces of one floor the lay holds as two: flush (end meets start within 1 px), one top, one kind, a catch among them */
  const seams = (ps: readonly Platform[], cs: ReadonlyArray<{ x: number; y: number; w: number; into?: number[] }>) => {
    const wood = [...held(ps, cs).map((p) => ({ x: p.x, y: p.y, w: p.width, h: p.height, k: JSON.stringify([p.type, p.style ?? 'branch', p.creak]), c: false })), ...cs.map((c) => ({ ...c, h: 24, k: JSON.stringify(['solid', 'branch', undefined]), c: true }))];
    return wood.flatMap((a) => wood.filter((b) => b !== a && (a.c || b.c) && Math.abs(a.x + a.w - b.x) <= 1 && a.y === b.y && a.h === b.h && a.k === b.k).map((b) => `${a.x}-${a.x + a.w} | ${b.x}-${b.x + b.w} at y ${a.y}`));
  };
  /** the seams at the trim's own cut, x (a seam the lay made flush on purpose, the no-slot rule's, is not the trim's) */
  const cutAt = (ls: string[], x: number) => ls.filter((l) => l.includes(`-${x} | ${x}-`));
  // 1. ENG-CATCH-b's toy: the mend's catch 536-716 is trimmed off the storey 136-554 at the storey's end: the remnant 554-716 met it there
  const vine = { id: 1, x: 554, topY: 1256, bottomY: FLOOR, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const b1 = [solid(650, 1000, 269, 1), solid(136, 1256, 418, 2), solid(0, FLOOR, W, 3)];
  const c1 = towerCatches('down', b1, [vine], FLOOR, W);
  assert.deepEqual(cutAt(seams(b1, c1), 554), [], `the trim leaves no seam with the storey it was trimmed off: ${JSON.stringify(c1)}`);
  assert.ok(c1.some((c) => c.y === 1256 && c.x === 136 && c.x + c.w >= 626), `the storey and the catch are one piece, under the shelf's fall line: ${JSON.stringify(c1)}`);
  // 2. the 60 px gap: the remnant 470-530 met 530-830 at the trim's end
  const b2 = [solid(524, 1000, 400, 1), solid(200, 1200, 270, 2), solid(530, 1200, 300, 3), solid(0, FLOOR, W, 4)];
  const c2 = towerCatches('down', b2, [], FLOOR, W);
  assert.deepEqual(cutAt(seams(b2, c2), 530), [], `the trim leaves no seam at 530: ${JSON.stringify(c2)}`);
  // 3. the same, the piece it is trimmed off a creaking limb (another kind): never merged (the limb would grow), its seam named
  const b3 = [solid(524, 1000, 400, 1), solid(200, 1200, 270, 2), { ...solid(530, 1200, 300, 3), creak: 1.5 } as Platform, solid(0, FLOOR, W, 4)];
  const c3 = towerCatches('down', b3, [], FLOOR, W);
  assert.ok(c3.every((c) => !c.into?.length), `nothing is merged into a creaking limb: ${JSON.stringify(c3)}`);
  assert.ok(trimSeams.some((l) => /^seam: the trim's 470-530 meets 530-830 at y 1200: another kind$/.test(l)), `its seam is named: ${JSON.stringify(trimSeams)}`);
});


test("A MERGE IS LAID LIKE ANY CATCH: the trim's seam is merged only where the merged catch passes every check the lay runs on a catch; a merge across a climb vine's top at the seam would make a roof over it, so the seam stays, named by the invariant it fails (draft 3-1 adult Normal roll 1: 542-964 @6946 over the vine at x 848, darkBots, ENG-CATCH-n, R-165.573)", () => {
  const W = 1280, FLOOR = 1481;
  // ENG-CATCH-b's toy (the storey 136-554 at y 1256, the climb vine's top at its end, x 554) with a shelf 470-550 at y 1130: 126 px over
  // the vine's top. As laid, the vine stands off the storey's face (climbX: 580) and the shelf is out of its climb-off; merged with the
  // trim's remnant 554-716 the storey runs on past the vine, no face is left there, the vine stands at 554 and the shelf lies in its room
  const vine = { id: 1, x: 554, topY: 1256, bottomY: FLOOR, swaySpeed: 1, swayPhase: 0, vineType: 'tree_climb' } as Vine;
  const b = [solid(650, 1000, 269, 1), solid(136, 1256, 418, 2), solid(470, 1130, 80, 5), solid(0, FLOOR, W, 3)];
  const c = towerCatches('down', b, [vine], FLOOR, W);
  assert.ok(c.every((k) => !k.into?.length), `nothing is merged into the storey across the vine's top: ${JSON.stringify(c)}`);
  assert.ok(c.some((k) => k.x === 554 && k.y === 1256 && k.x + k.w >= 626), `the trim's catch is laid at the storey's height, under the shelf's fall line: ${JSON.stringify(c)}`);
  assert.ok(trimSeams.some((l) => l.startsWith("seam: the trim's 136-554 | 554-716 at y 1256: merged 136-716 fails the down invariant (tower: a roof over a vine's top: wood at x 470-550, y 1130")), `the seam is named by the invariant the merge fails: ${JSON.stringify(trimSeams)}`);
  const lay = [...held(b, c), ...c.map((k, i) => solid(k.x, k.y, k.w, -1 - i))];
  assert.deepEqual(downInvariant(lay, [vine], [], FLOOR, W).map((m) => m.line), [], 'the lay as the stage holds it keeps the down invariant');
  // and a merge that passes every check is still made (the same toy without the shelf: box 8's toy 1)
  const b0 = b.filter((p) => p.id !== 5);
  assert.ok(towerCatches('down', b0, [vine], FLOOR, W).some((k) => k.x === 136 && k.y === 1256 && k.into?.includes(2)), 'with nothing over the vine, the storey and the catch are one piece');
});

test('towerDescents marks a descent onto a hurt piece `hurt` (R-165.604 (b)): off a hollow\'s own lip (the gap over its bed) never; onto a hurt shelf from a storey above, yes', () => {
  // (a hollow: lips at 1000, the bed 160 under them lip to lip, x 300..388; a hurt shelf at 700..850 under a storey whose end is at 760)
  const bed = { ...solid(300, 1160, 88, 2), pit: 'hurt' } as Platform, shelf = { ...solid(700, 1600, 150, 5), pit: 'hurt' } as Platform;
  const d = towerDescents([solid(100, 1000, 200, 1), bed, solid(388, 1000, 200, 3), solid(560, 1400, 200, 4), shelf, solid(0, 1900, 1280, 6)], 1900, 1280);
  const off = (end: number) => d.find((q) => q.end === end);
  assert.deepEqual([off(300)?.y1, !!off(300)?.hurt, off(388)?.y1, !!off(388)?.hurt], [1160, false, 1160, false], `the hollow's own lips: ${JSON.stringify(d)}`);
  assert.deepEqual([off(760)?.y1, off(760)?.hurt], [1600, true], `the storey over the shelf: ${JSON.stringify(d)}`);
});

// (R-165.672, ENG-WALL31-a) walledEnd reads the ENGINE'S wall, flown on realPlay each way (reference/qa-reports/ENG-WALL31-a
// probe/wallfly.mts, Normal 3-1, walking left off 678 @1331): a 40 px bough whose top is 31 px up, flush with the end, does not stop him
// (he falls: OPEN); a 90 px log there stops him at x 696 (WALLED); a 50 px block (WALL_H) stops him, a 49 px one does not; a log 30 px
// off the end still stops him (19 px half + his hang). RED on 1451a3bfa (the bough and the 49 px block read walled, the 30 px log open).
test('R-165.672: walledEnd reads the engine\'s real wall: a bough under WALL_H he walks under is an OPEN end, a log that stops him is WALLED (realPlay-flown shapes)', () => {
  const box = (x0: number, x1: number, top: number, h: number) => ({ ...solid(x0, top, x1 - x0, 2), height: h }) as Platform;
  assert.equal(walledEnd([box(549, 677, 1300, 40)], 678, -1, 1331), false, '40 px bough, top 31 up, flush: he walks under it and falls (OPEN)');
  assert.equal(walledEnd([box(549, 677, 1300, 90)], 678, -1, 1331), true, '90 px log, top 31 up, flush: he stops at x 696 (WALLED)');
  assert.equal(walledEnd([box(549, 677, 1300, 49)], 678, -1, 1331), false, '49 px block: no wall (OPEN)');
  assert.equal(walledEnd([box(549, 677, 1300, 50)], 678, -1, 1331), true, '50 px block (WALL_H): WALLED');
  assert.equal(walledEnd([box(549, 648, 1300, 90)], 678, -1, 1331), true, '90 px log 30 px off the end: he stops at x 667 (WALLED)');
  assert.equal(walledEnd([{ ...box(549, 677, 1300, 90), type: 'fragile' } as Platform], 678, -1, 1331), false, 'a crumbling piece is no wall');
  assert.equal(walledEnd([box(800, 950, 1300, 90)], 904, 1, 1331), true, 'the mirror: a log flush past a right end');
  assert.equal(walledEnd([box(800, 950, 1300, 40)], 904, 1, 1331), false, 'the mirror: a bough past a right end');
  // (the step on, flown too: a bough whose top is within the floor's 14 px catch over his feet steps him up, no way off; 18 px up he
  //  walks under it and falls)
  assert.equal(walledEnd([box(400, 678, 1321, 24)], 678, -1, 1331), true, '24 px bough 10 px up, flush: he steps up onto it (no way off)');
  assert.equal(walledEnd([box(400, 658, 1317, 40)], 678, -1, 1331), true, '40 px bough 14 px up, 20 px off: he steps up onto it');
  assert.equal(walledEnd([box(400, 678, 1313, 24)], 678, -1, 1331), false, '24 px bough 18 px up, flush: he walks under it and falls (OPEN)');
});
