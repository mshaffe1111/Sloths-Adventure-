/**
 * The reach model (physics.ts, levelCheck.ts) against the real engine at its locked 30 fps: what the stage checks assume Pokey can do,
 * measured by playing the engine itself (realPlay.ts) in a bare world. Each number the checks lean on is checked to be no more than
 * the engine gives. Also the fixes that came out of the World 4 audit (2026-10-25), each tested in the engine.
 */
import { RealPlay } from './realPlay.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DOUBLE_RISE, reachGlide, reachJump, setTimedSwing, swingClockAt, TIMED } from './physics.ts';
import { HAND_STAGES } from './protoStage.ts';
import { buildProtoStage, PIT_CLIMB, PIT_ESCAPE } from './oldStages.ts';
import { buildW2Stage, W2_STAGES } from './w2Stages.ts';
import { DIRECT_LEVELS, directStage } from './direct/registry.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { levelConfig } from './realPlay.ts';
import { validateStage } from './levelCheck.ts';
import { PAST_SHRINE, SHRINE_STOP } from './rules.ts';
import { MODES } from './stageModes.ts';
import { learnedSkills } from './skills.ts';
import type { Platform, Vine } from './types.ts';

const SEEDS = Array.from({ length: 16 }, (_, i) => 1 + i * 37);
const G = 2000;
const ground = (x: number, w: number, y = G, h = 300): Platform => ({ id: 1, x, y, width: w, height: h, type: 'solid' });

/** a bare world with the leaf, one ledge ending at x = 1000 */
function bareSim(withGlide = true) {
  const sim = new RealPlay('4-2', 1);
  sim.bare([ground(0, 1000)]);
  if (withGlide) sim.e.skills.add('glide');
  else sim.e.skills.delete('glide');
  return sim;
}

/** run at the ledge's end and jump there (the second jump `dbl` frames after leaving it); his path from the take-off */
function flight(sim: RealPlay, dbl?: number) {
  sim.stand(900, G);
  const path: Array<{ x: number; y: number; vy: number }> = [];
  let took = -1;
  for (let f = 0; f < 200; f++) {
    const air = took >= 0 ? f - took : -1;
    const press = (took < 0 && sim.p.x >= 975) || (dbl !== undefined && air === dbl);
    const jump = !(dbl !== undefined && air === dbl - 1);
    sim.frame({ right: true, jump: jump || press, press });
    if (took < 0 && !sim.p.grounded) {
      took = f;
      path.push({ x: sim.p.x - sim.p.vx / 30, y: G, vy: 0 });
    }
    if (took >= 0) path.push({ x: sim.p.x, y: sim.p.y, vy: sim.p.vy });
  }
  return path;
}
/** how far across he comes down through a surface dy above the take-off (as physics.ts flightReach measures it) */
function across(path: Array<{ x: number; y: number; vy: number }>, dy: number) {
  const target = G - dy;
  for (let i = 1; i < path.length; i++) if (path[i].vy >= 0 && path[i - 1].y <= target + 14 && path[i].y >= target) return path[i].x - path[0].x;
  return -1;
}

test('the engine at 30 fps carries a jump, a double jump and a glide at least as far as the reach model says', () => {
  const plain = bareSim(false);
  const leaf = bareSim(true);
  const dbls = Array.from({ length: 36 }, (_, i) => i + 1);
  const best = (sim: RealPlay, dy: number, two: boolean) => Math.max(...(two ? dbls : [undefined]).map((d) => across(flight(sim, d), dy)));
  for (const dy of [100, 60, 0, -100, -300, -700]) {
    const single = best(plain, dy, false), double = best(plain, dy, true), glide = best(leaf, dy, true);
    assert.ok(reachJump(dy, false) <= single + 2, `${dy}: a jump goes ${single}, the model says ${reachJump(dy, false)}`);
    assert.ok(reachJump(dy, true) <= double + 2, `${dy}: a double jump goes ${double}, the model says ${reachJump(dy, true)}`);
    assert.ok(reachGlide(dy, true) <= glide + 2, `${dy}: a glide goes ${glide}, the model says ${reachGlide(dy, true)}`);
  }
});

test('the highest he gets: a jump lifts his feet 97 px and a double jump about 170 at 30 fps (less than the formulas JUMP_RISE and DOUBLE_RISE)', () => {
  const sim = bareSim(false);
  const rise = (d?: number) => G - Math.min(...flight(sim, d).map((q) => q.y));
  assert.ok(Math.abs(rise() - 97.8) < 2, `${rise()}`);
  const dbl = Math.max(...Array.from({ length: 25 }, (_, i) => rise(i + 1)));
  // (the second jump adds to what the first still had, physics.ts secondJumpV: about 170 whenever it is taken, under DOUBLE_RISE)
  assert.ok(dbl > 160 && dbl < 175 && dbl < DOUBLE_RISE, `${dbl}`);
});

/** the tallest wall he climbs from a standstill beside it, with or without the second jump */
function wallClimb(two: boolean) {
  const sim = bareSim(false);
  let best = 0;
  for (let H = 100; H <= 220; H += 2) {
    sim.bare([ground(0, 2000), { id: 2, x: 1000, y: G - H, width: 300, height: H + 300, type: 'solid' }]);
    let ok = false;
    for (const d of two ? [5, 7, 9, 10, 11, 12, 14] : [-1]) {
      sim.stand(970, G);
      let took = -1;
      for (let f = 0; f < 80 && !ok; f++) {
        const air = took >= 0 ? f - took : -1;
        const press = f === 0 || (d >= 0 && air === d);
        sim.frame({ right: true, jump: !(d >= 0 && air === d - 1) || press, press });
        if (took < 0 && !sim.p.grounded) took = f;
        ok = sim.p.grounded && sim.standingOn === 2;
      }
      if (ok) break;
    }
    if (ok) best = H;
  }
  return best;
}

test('a soft pit is never deeper than he can climb out of: the engine climbs a 190 px wall with the second jump, 122 with one', () => {
  const two = wallClimb(true), one = wallClimb(false);
  assert.ok(two >= PIT_ESCAPE + 15, `a double jump climbs ${two}`);
  assert.ok(one >= PIT_CLIMB + 15, `a jump climbs ${one}`);
});

test('a liana is caught as close as the timed swing says: 60 px on Normal, 76 on Easy (it was a fixed 48 in the engine)', () => {
  const sim = bareSim(false);
  const liana: Vine = { id: 7, x: 1000, topY: G - 500, bottomY: G - 100, swaySpeed: 1, swayPhase: 0, vineType: 'swing_liana', isSwingingVine: true };
  sim.bare([ground(0, 600)], [liana]);
  const caught = (dx: number) => {
    // flying past it at its middle height, moving sideways (as a jump would carry him)
    sim.fly(liana.x - dx, G - 300, 0, 0);
    sim.p.vx = 60;
    // (the vines swing on their own clock, physics.ts the self-swing: this one hangs straight down on the frame he passes it)
    sim.vineClock = swingClockAt(liana, 0, 1) - 1 / 30;
    sim.frame({});
    return !!sim.p.isVineSwinging;
  };
  try {
    setTimedSwing(false);
    assert.equal(TIMED.grabX, 60);
    assert.ok(caught(56), 'Normal: 56 px away is caught');
    assert.ok(!caught(64), 'Normal: 64 px away is not');
    setTimedSwing(true);
    assert.ok(caught(72), 'Easy: 72 px away is caught');
  } finally {
    setTimedSwing(false);
  }
});

test('the leaf is his from 4-2 on, even when no stage was cleared on this device (the tester\'s switch opens stages without clearing them)', () => {
  assert.ok(!learnedSkills('4-1').has('glide'));
  for (const id of ['4-2', '4-3', '4-4', '4-5', '4-6', '4-7', '4-8']) assert.ok(learnedSkills(id).has('glide'), id);
  assert.ok(new RealPlay('4-2', 1).e.skills.has('glide'), 'the engine in 4-2 has the leaf');
});

/** a hand-built stage the old builder still builds (not a direct level), travelling sideways to the right: the shrine tests' stage, found by
 *  property (they named the old 4-5 by id until it became the direct climb 'Together', DIRECT-45 12-17; REL-45) */
const SIDEWAYS_HAND = Object.keys(HAND_STAGES).find((id) => {
  const c = levelConfig(id) as { objectiveType: string; travel?: string };
  return !DIRECT_LEVELS[id] && c.objectiveType !== 'ascent' && !c.travel;
});

test('the engine stops him at the shrine, so nothing in a hand-built stage lies past it (one flower did, in every one)', () => {
  // the engine's stop, in the engine
  assert.ok(SIDEWAYS_HAND, 'a hand-built stage that travels sideways');
  const sim = new RealPlay(SIDEWAYS_HAND!, 1);
  const exitX = sim.stage.exitTotemX;
  const floor = sim.platforms.find((q) => exitX >= q.x && exitX <= q.x + q.width && Math.abs(q.y - sim.stage.exitTotemY) < 8)!;
  sim.e.currentStage.config = { ...sim.e.currentStage.config, targetCount: 99, objectiveType: 'harvest' }; // (a sealed door, so he stays)
  sim.stand(exitX - 400, floor.y);
  for (let f = 0; f < 120; f++) sim.frame({ right: true });
  assert.ok(sim.p.x <= exitX + SHRINE_STOP + 0.5, `${sim.p.x}`);
  // and every hand-built stage that is not a climb, every roll: each one BUILT AS THE GAME BUILDS IT (REL-0109). A direct level
  // (direct/registry.ts) is its own file, asked first by generateStage, so its stage is read on both settings and every layout it has,
  // never the old proto plan HAND_STAGES still names for its id (the game no longer builds that one)
  const builds = (id: string, plan: string): Array<[string, GeneratedStage]> => {
    const level = DIRECT_LEVELS[id];
    if (!level) return SEEDS.map((s) => [`seed ${s}`, id.startsWith('2-') ? buildW2Stage(levelConfig(id), s, plan as never) : buildProtoStage(levelConfig(id), s, plan as never)]);
    return (['normal', 'easy'] as const).flatMap((setting) => level.layouts.map((_, i): [string, GeneratedStage] => [`${setting} layout ${i + 1}`,
      i === 0 ? generateStage(levelConfig(id), setting) : directStage(levelConfig(id), setting, { [id]: { ...level, layouts: [level.layouts[i]] } })!]));
  };
  const directSeen = new Set<string>();
  for (const [id, plan] of [...Object.entries(HAND_STAGES), ...Object.entries(W2_STAGES), ...Object.keys(DIRECT_LEVELS).map((d) => [d, d])]) {
    if (DIRECT_LEVELS[id] && directSeen.has(id)) continue;
    if (DIRECT_LEVELS[id]) directSeen.add(id);
    for (const [s, st] of builds(id, plan)) {
      if (st.config.objectiveType === 'ascent' || !(st.exitTotemX > 0)) continue;
      // (beyond is the way he travels at the end, as the level check and the engine's wall have it. A stage that goes UP, or nowhere (`stay`), has no wall at its shrine: there all of it has to lie
      //  inside the walls it does have; 6-4 goes out and comes home, and its door is at its left: DIRECT-64)
      const travel = st.config.travel ?? 'right', ahead = travel === 'left' ? -1 : 1, walls = MODES[travel].bounds({ levelWidth: st.config.levelWidth, exit: { x: st.exitTotemX, y: st.exitTotemY }, spawn: { x: st.spawnX, y: st.spawnY } });
      const past = st.collectibles.filter((c) => c.type !== 'exit_totem' && (travel === 'up' || travel === 'stay' ? c.x < walls.minX || c.x > walls.maxX : (c.x - st.exitTotemX) * ahead > PAST_SHRINE));
      assert.equal(past.length, 0, `${id} ${s}: ${past.map((c) => `${c.type} at ${Math.round(c.x)}`).join(', ')} past the shrine at ${Math.round(st.exitTotemX)}`);
    }
  }
  // the level check says so when one is
  const st = buildProtoStage(levelConfig(SIDEWAYS_HAND!), 1, HAND_STAGES[SIDEWAYS_HAND!]);
  st.collectibles.push({ id: 9999, type: 'flower', x: st.exitTotemX + 180, y: st.exitTotemY - 34, collected: false, bobPhase: 0 });
  assert.ok(validateStage(st).errors.some((e) => /past the shrine/.test(e)));
});

test("the level check's 'past the shrine' is the engine's own wall, whichever way the stage travels (a left stage's beyond is its left)", () => {
  // (ENG-27 made the check read config.travel for a stage whose last leg runs left, gen2 legs; ENG-27k: the check and the engine's wall,
  //  stageModes walls, must agree both ways, so a pickup the check passes is one he can reach and one it refuses is one he cannot)
  assert.ok(SIDEWAYS_HAND, 'a hand-built stage that travels sideways');
  const base = buildProtoStage(levelConfig(SIDEWAYS_HAND!), 1, HAND_STAGES[SIDEWAYS_HAND!]);
  for (const travel of ['right', 'left'] as const) {
    const ahead = travel === 'left' ? -1 : 1;
    const st = { ...base, config: { ...base.config, travel }, collectibles: [...base.collectibles] };
    const wall = MODES[travel].bounds({ levelWidth: st.config.levelWidth, exit: { x: st.exitTotemX, y: st.exitTotemY }, spawn: { x: st.spawnX, y: st.spawnY } });
    const at = (x: number) => wall.minX <= x && x <= wall.maxX;
    const beyond = st.exitTotemX + ahead * (PAST_SHRINE + 120), before = st.exitTotemX - ahead * 180;
    st.collectibles.push({ id: 9998, type: 'flower', x: beyond, y: st.exitTotemY - 34, collected: false, bobPhase: 0 });
    st.collectibles.push({ id: 9997, type: 'flower', x: before, y: st.exitTotemY - 34, collected: false, bobPhase: 0 });
    const past = (id: number) => validateStage(st as never).errors.some((e) => e.includes(`#${id} `) && /past the shrine/.test(e));
    assert.equal(at(beyond), false, `${travel}: the engine's wall keeps him from x ${beyond}`);
    assert.ok(past(9998), `${travel}: a flower beyond the shrine (x ${beyond}, shrine ${st.exitTotemX}) is refused`);
    assert.equal(at(before), true, `${travel}: he can reach x ${before}`);
    assert.equal(past(9997), false, `${travel}: a flower before the shrine (x ${before}) is not called past it`);
  }
  // (and where the engine has no wall at the shrine, the check knows of none: a stage that goes up, one that goes nowhere)
  for (const travel of ['up', 'stay'] as const) {
    const st = { ...base, config: { ...base.config, travel }, collectibles: [...base.collectibles] }, beyond = st.exitTotemX + PAST_SHRINE + 120;
    const wall = MODES[travel].bounds({ levelWidth: st.config.levelWidth, exit: { x: st.exitTotemX, y: st.exitTotemY }, spawn: { x: st.spawnX, y: st.spawnY } }); assert.ok(wall.maxX > beyond, `${travel}: no wall keeps him from x ${beyond}`);
    st.collectibles.push({ id: 9998, type: 'flower', x: beyond, y: st.exitTotemY - 34, collected: false, bobPhase: 0 });
    assert.ok(!validateStage(st as never).errors.some((e) => e.includes('#9998 ') && /past the shrine/.test(e)), `${travel}: a flower beyond the shrine is not refused`);
  }
});

/**
 * Pits a fall can strand him in: a stretch of floor with a wall on each side (solid blocks at least 50 tall, which he cannot walk
 * through) whose lower side is deeper than the engine climbs with a second jump, and nothing in it to climb or bounce on.
 */
function strandingPits(st: ReturnType<typeof buildProtoStage>, gated: Gated[] = []): string[] {
  const out: string[] = [];
  // (a wall that is a winch gate's door rises on its clock and he walks out under it, 4-8's floor III: such a stretch is handed to `gated`, and the test
  //  below has him walk out of it in the real engine)
  const doors = new Set((st.winchGates ?? []).map((g) => g.platform));
  const walls = st.platforms.filter((w) => !w.broken && w.type === 'solid' && w.height >= 50);
  for (const fl of st.platforms) {
    if (fl.broken || fl.type !== 'solid') continue;
    // the walls standing on (or through) this floor, his body's half width each side
    const ws = walls.filter((w) => w !== fl && w.y < fl.y - 6 && w.y + w.height >= fl.y && w.x < fl.x + fl.width && w.x + w.width > fl.x).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < ws.length; i++) {
      const a = ws[i], b = ws[i + 1];
      const x0 = a.x + a.width, x1 = b.x;
      if (x1 - x0 < 24) continue;
      const deep = fl.y - Math.max(a.y, b.y);
      if (deep <= PIT_ESCAPE + 15) continue;
      // something to get out by: a raised floor in the gap (a climb onto it, and from it out), a trunk, a liana, a rope
      const raised = st.platforms.some((q) => q !== fl && q !== a && q !== b && q.y < fl.y && fl.y - q.y <= PIT_ESCAPE && q.y - Math.max(a.y, b.y) <= PIT_ESCAPE && q.x < x1 && q.x + q.width > x0);
      const climb = st.vines.some((v) => v.x > x0 - 30 && v.x < x1 + 30 && v.bottomY > fl.y - 200);
      const rope = (st.ropes ?? []).some((r) => r.x0 < x1 && r.x1 > x0);
      const door = [a, b].find((w) => doors.has(w.id));
      if (!raised && !climb && !rope && door) { gated.push({ x: (x0 + x1) / 2, floor: fl.y, gate: door.id }); continue; }
      if (!raised && !climb && !rope) out.push(`a ${Math.round(x1 - x0)} px pit at x ${Math.round(x0)} (floor ${fl.y}, ${Math.round(deep)} deep)`);
    }
  }
  return out;
}

type Gated = { x: number; floor: number; gate: number };
/**
 * Between a winch gate and another wall (Gated: strandingPits hands them over): the real engine, no jump, pushing on and pushing back, begun at five places in
 * the gate's clock: he must be out past the gates within one turn of it. What it finds shut is returned. `plant` spoils the stage first (the test's own faults)
 */
function shutIn(id: string, seed: number, gated: readonly Gated[], plant: (sim: RealPlay) => void = () => {}): string[] {
  const out: string[] = [], starts = 5;
  for (const q of gated) for (const dir of ['right', 'left'] as const) {
    const sim = new RealPlay(id, seed), gates = sim.stage.winchGates!, turn = gates.find((w) => w.platform === q.gate)!.clock.period;
    plant(sim);
    const doors = sim.e.platforms.filter((w: Platform) => gates.some((o) => o.platform === w.id) && Math.abs(w.x - q.x) < 400) as Platform[];
    const edge = dir === 'right' ? Math.max(...doors.map((w) => w.x + w.width)) : Math.min(...doors.map((w) => w.x)), isOut = () => (dir === 'right' ? sim.p.x >= edge : sim.p.x <= edge);
    for (let k = 0; k < starts; k++) {
      sim.wait(turn / starts);
      sim.stand(q.x, q.floor);
      for (let t = 0; t < (turn + 1) * 30 && !isOut(); t++) sim.frame({ [dir]: true });
      if (!isOut()) out.push(`${id} seed ${seed}: shut in at x ${Math.round(q.x)}, going ${dir}, from ${k}/${starts} of the gate's clock`);
    }
  }
  return out;
}

test('no pit between stepping stones strands him (4-2\'s stones left gaps between two tall stones deeper than any jump climbs out of)', () => {
  let between = 0;
  for (const [id, plan] of Object.entries(HAND_STAGES)) {
    for (const s of SEEDS) {
      const gated: Gated[] = [];
      assert.deepEqual(strandingPits(buildProtoStage(levelConfig(id), s, plan), gated), [], `${id} seed ${s}`);
      assert.deepEqual(shutIn(id, s, gated), []);
      between += gated.length;
    }
  }
  assert.ok(between > 0, 'a stretch between two winch gates is in the game (4-8), so the gates\' own rule is asked');
});

test('PLANTED: between two winch gates he is shut in by a gate that never opens, and by a plain wall as tall beside a gate', () => {
  const id = Object.keys(HAND_STAGES).find((k) => { const g: Gated[] = []; strandingPits(buildProtoStage(levelConfig(k), 1, HAND_STAGES[k]), g); return g.length > 0; })!;
  const st = buildProtoStage(levelConfig(id), 1, HAND_STAGES[id]), gated: Gated[] = [];
  strandingPits(st, gated);
  const q = gated[0], door = st.platforms.find((w) => w.id === q.gate)!;
  // (the gates' clocks stopped shut)
  const stopped = shutIn(id, 1, [q], (sim) => { for (const g of sim.stage.winchGates!) { const c = g.clock as { period: number; offset: number }; sim.e.platforms.find((w: Platform) => w.id === g.platform).y = q.floor - door.height; c.offset = -1e6; c.period = 1e7; } });
  assert.ok(stopped.some((l) => l.includes('right')) && stopped.some((l) => l.includes('left')), `a gate that never opens: ${JSON.stringify(stopped)}`);
  const wall: Platform = { ...door, id: 999_999, x: q.x + 60 }, near: Gated[] = [];
  assert.deepEqual(strandingPits({ ...st, platforms: [...st.platforms, wall] }, near), [], 'beside a gate it is asked by playing it');
  const walled = shutIn(id, 1, near, (sim) => { sim.e.platforms.push({ ...wall }); });
  assert.ok(near.length >= 2 && walled.some((l) => l.includes('right')) && walled.some((l) => l.includes('left')), `a plain wall beside a gate: ${JSON.stringify(walled)}`);
  if (process.env.SHOW) console.log(stopped.join('\n'), '\n', walled.join('\n'));
});
