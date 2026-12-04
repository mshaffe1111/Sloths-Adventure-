/**
 * THE CALL on a REAL World 3 row (ENG-LURE, 3-3.md NEW 1; level.md rules 21, 23): one chime stone, one 6.4/2.6 spore patch and one
 * ocelot, laid by gen2 from World 3's OWN rows (w3.ts W3_SOUNDS 'w3-chime', W3_LURE 'w3-patch', W3_CAST's ocelot) on 3-2's DRAFT row
 * (World 3's own kit, a level row laid along, as w3Noise.test.ts's call toy is; lureHarness.ts DRAFT), readied as the tools ready it and played in the real engine at 30 fps
 * (realPlay.ts). The toy adds ONE test-only section to the row's pool, here only.
 *   - rung, cleared: the punch rings the stone, the ocelot comes to look under it, and on the patch's cloud it yawns home (its 'lure',
 *     chasedOff), taken only once the cloud has been out over DROWSY_MIN for 0.3 s (plant: the clock gate off -> taken with no cloud: RED);
 *   - the stone silent -> it never comes, and is never taken (RED against the first);
 *   - one ring per call: rung again while its call is out the stone hums and makes no sound; once the animal is back, it rings again.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGen2Stage, keptFoes } from '../pipeline.ts';
import { LISTED } from '../listed.ts';
import { packPlan, plantSeedList } from '../seedList.ts';
import { callFaults } from '../lureLay.ts';
import { RealPlay } from '../../realPlay.ts';
import { setDifficulty } from '../../difficulty.ts';
import { castDef } from '../../predators/registry.ts';
import { LURE } from '../../predators/lure.ts';
import { newFall, type FallState } from '../../heroNoise.ts';
import { zoneEffect, type Zone } from '../../zones.ts';
import type { CastPlay } from '../../castPlay.ts';
import { DIRECT_LEVELS } from '../../direct/registry.ts';

// (the lure toys play on 3-2's ROLLED draft row through the stage loader. 3-2 is now a direct level (direct/registry.ts, which the
//  loader asks first), so here the rolled row is asked for by taking 3-2 out of the registry for this file's own process. These toys
//  move to a row of their own when the rolled 3-2 is deleted: reference/qa-reports/DIRECT-32/REPORT.md)
delete DIRECT_LEVELS['3-2'];
import type { LurePost } from '../../predators/lure.ts';
import type { SoundPost } from '../../castPlay.types.ts';
import type { Enemy, Platform } from '../../types.ts';
import { NOISE } from '../../noise.ts';

import { built, cfg, DRAFT, kitOf, onFloor, PATCH, TOY_THREAT, TOY_W, toyOcelot, W3_OCELOT } from '../lureHarness.ts';
import { w3ProwlFloor } from './w3.ts';
import type { SectionTemplate, WorldKit } from '../types.ts';

/** R-165.628 (KIT-W3b-e): the toy's ocelot is the one on the STONE's floor whose round holds the stone and the patch. PLANT: the old pick
 *  ('the first ocelot on any floor >= TOY_W', lureHarness.ts:73 before this fix) takes the ocelot of a brick that lays one on a long
 *  floor BEFORE the toy, whose round misses the stone: RED by name; the new pick holds both: GREEN. Since the toys' own frozen row
 *  (KIT-W3b-f, toyRowHarness.ts TOY_POOL) the toy's row holds no such brick, so the plant hands the toy's kit one itself, after the prowl
 *  bricks and before the toy section, and is judged on the first seed that lays the toy. On t-eng-w3 there are no root bricks (box 5's
 *  case, W3_ROOTS: ocelots on stone floors of 1200-3800 px), so the plant's brick is a TEST-ONLY section with the same meaning
 *  (KIT-W3-SHARED-a, the lead's ruling): the ocelot's floor stretched to a root brick's 2200 px, its ocelot on that long floor. */
const LONG_FLOOR = 2200;
const longFloor = (id: string): SectionTemplate => ({ ...w3ProwlFloor, id, maxPerStage: 4,
  pieces: w3ProwlFloor.pieces.map((p) => (p.key === 'floor' ? { ...p, w: [LONG_FLOOR, LONG_FLOOR] as [number, number] } : p)) });
const PLANT_FLOORS: readonly SectionTemplate[] = [longFloor('plant-long-floor-a'), longFloor('plant-long-floor-b')];
function longFloorRoll() {
  const k = kitOf();
  const kit: WorldKit = { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections.slice(0, -1), ...PLANT_FLOORS, ...k.manifest.sections.slice(-1)] } };
  for (let seed = 1; seed <= 20; seed++) {
    let st: ReturnType<typeof buildGen2Stage>;
    try { st = buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' }); } catch { continue; }
    if (st.gen2.errors?.length) continue;
    const stone = st.proto?.cast?.sounds?.[0], patch = st.proto?.cast?.lures?.[0];
    if (stone && patch && toyOcelot(st, stone, patch)) return { st, stone, patch, seed };
  }
  throw new Error('no roll of the toy with the long-floor plant (seeds 1-20) lays the call toy');
}
test('the toy\'s ocelot is picked on the stone\'s floor (R-165.628), its round short of the patch\'s reach (THE CALL\'s rule, 12-02); PLANT the old any-floor pick takes a long floor\'s ocelot off the stone\'s floor', () => {
  // (THE CALL's rule: the pick stands on the stone's floor and its round holds no part of the patch's reach; the stone rings over it)
  const shapeOf = (st: { platforms: readonly Platform[] }, stone: { x: number; y: number }, patch: { x: number; reach: number }) => (e: Enemy | undefined) => {
    const floor = onFloor(st.platforms, stone.x, stone.y);
    return !!e && !!floor && e.x >= floor.x && e.x <= floor.x + floor.width && (e.patrolMaxX < patch.x - patch.reach || e.patrolMinX > patch.x + patch.reach)
      && Math.abs(stone.x - e.patrolMinX) <= NOISE.bellHear && Math.abs(stone.x - e.patrolMaxX) <= NOISE.bellHear;
  };
  // (the frozen row: the new pick has the call's shape)
  const { st } = built();
  const stone = st.proto!.cast!.sounds![0], patch = st.proto!.cast!.lures![0];
  const e = toyOcelot(st, stone, patch);
  assert.ok(shapeOf(st, stone, patch)(e), `the new pick: an ocelot on the stone's floor, its round ${e?.patrolMinX}-${e?.patrolMaxX} short of the patch's reach and in the stone's ring`);
  // (the plant, on the toy's kit with a long-floor ocelot brick in its pool before the toy)
  const r = longFloorRoll(), shape = shapeOf(r.st, r.stone, r.patch);
  const e2 = toyOcelot(r.st, r.stone, r.patch);
  assert.ok(shape(e2), `seed ${r.seed} with the long floor: the new pick has the call's shape`);
  const old = r.st.enemies.find((q) => q.type === 'ocelot' && onFloor(r.st.platforms, q.x, q.y + (W3_OCELOT.footY ?? 0)));
  assert.ok(old && old !== e2 && !shape(old), `PLANT (seed ${r.seed}): the old any-floor pick (ocelot at x ${old && Math.round(old.x)}) must be the long floor's ocelot, off the stone's floor at x ${Math.round(r.stone.x)}`);
});

const teleported = (cast: CastPlay) => { (cast as unknown as { fall: FallState }).fall = newFall(); };
interface Played { sim: RealPlay; e: Enemy; cast: CastPlay; stone: SoundPost; patch: LurePost; zones: readonly Zone[]; floor: Platform }
function inPlay<T>(f: (q: Played) => T, plant?: (c: CastPlay) => void): T {
  const { st, kit, seed } = built();
  const dict: string[] = [];
  const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
  setDifficulty('normal');
  const was = LISTED[DRAFT];
  LISTED[DRAFT] = { ...was, kit: () => kit };
  const undo = plantSeedList(DRAFT, { dict, seeds: [seed], plans: [packed] });
  try {
    const sim = new RealPlay(DRAFT, seed, cfg);
    const eng = (sim as unknown as { e: { enemies: Enemy[]; platforms: Platform[]; cast: CastPlay; currentStage: { zones?: Zone[] } } }).e;
    const cast = eng.cast;
    const stone = cast.sounds[0];
    const patch = (cast as unknown as { lures: LurePost[] }).lures[0];
    const floor = onFloor(eng.platforms, stone.x, stone.y)!;
    const e = eng.enemies.find((q) => q.type === 'ocelot' && q.kit && q.kit.x >= floor.x && q.kit.x <= floor.x + floor.width)!;
    assert.ok(e?.kit, 'the toy\'s ocelot is run by the cast');
    plant?.(cast);
    return f({ sim, e, cast, stone, patch, zones: eng.currentStage.zones ?? [], floor });
  } finally {
    undo();
    LISTED[DRAFT] = was;
  }
}
const cloud = (q: Played, t: number) => zoneEffect(q.zones, 'spore', q.patch.x, q.patch.y, t).strength;

/** he stands just past the stone and waits until `when(t)` says ring, then punches it; frames until it is taken or `secs` pass */
function call(when: (q: Played, t: number) => boolean, plant?: (c: CastPlay) => void, secs = 16) {
  return inPlay((q) => {
    const { sim, e, cast, stone, floor } = q;
    sim.stand(stone.x - 40, floor.y);
    teleported(cast);
    sim.p.facing = 1;
    for (let f = 0; f < 3; f++) sim.frame();
    // (rung from where it is out of his punch: the blow must reach the stone, not the animal)
    for (let f = 0; f < 30 * 40 && !(when(q, sim.t) && Math.abs(e.kit!.x - sim.p.x) > 200); f++) sim.frame();
    const t0 = sim.t;
    sim.frame({ punch: true });
    let drawn = false, arrived = -1, taken = -1, cloudAt = -1, outFor = 0, outSince = -1;
    for (let f = 0; f < 30 * secs && taken < 0; f++) {
      sim.frame();
      const s = e.kit!;
      drawn ||= s.drawn;
      const c = cloud(q, sim.t);
      if (c > LURE.cloud.floor) { if (outSince < 0) outSince = sim.t; } else outSince = -1;
      if (arrived < 0 && Math.abs(s.x - q.patch.x) <= q.patch.reach) arrived = sim.t - t0;
      if (s.beatenBy === 'lure') (taken = sim.t - t0), (cloudAt = c), (outFor = outSince < 0 ? 0 : sim.t - outSince);
    }
    return { drawn, arrived, taken, cloudAt, outFor, phase: e.kit!.phase, leaving: !!e.kit!.leaving, def: castDef('ocelot', 3) };
  }, plant);
}
/** ring as the cloud has just gone in, so it arrives on a patch with no cloud and must wait there for the next one */
const asCloudGoesIn = (q: Played, t: number) => cloud(q, t) <= LURE.cloud.floor && cloud(q, t - 1 / 30) > LURE.cloud.floor;

test('the toy: World 3\'s own stone and patch rows laid by gen2; the ocelot fears the spore and answers the lure in World 3', () => {
  const { st } = built();
  assert.equal(st.proto?.cast?.sounds?.length, 1, 'one chime stone (w3.ts W3_SOUNDS)');
  assert.equal(st.proto?.cast?.lures?.length, 1, 'one spore patch (w3.ts W3_LURE)');
  assert.equal(st.proto!.cast!.lures![0].fear, 'spore');
  const def = castDef('ocelot', 3)!;
  assert.deepEqual(def.fears, ['spore']);
  assert.deepEqual(def.beatenBy.lure, { ends: 'chasedOff' }, 'ways.ts keeps the lure for a zone fear (no creature in any cast is a spore)');
});

test("THE CALL's verdict on the toy's real roll (lureLay.ts callFaults, THE CALL's rule, 12-02): fair as laid; the stone moved 700 px off -> named; the luck toy (its round over the patch) -> named a luck clear (planted reds)", () => {
  const { st } = built();
  const of = (sounds: SoundPost[]) => callFaults({ enemies: st.enemies, platforms: st.platforms, cast: { ...st.proto!.cast!, sounds } }, 3);
  assert.deepEqual(of(st.proto!.cast!.sounds!), [], 'the toy as laid: the round short of the patch, the stone on its floor ringing over the patch and the round');
  const moved = st.proto!.cast!.sounds!.map((q) => ({ ...q, x: q.x - 700 }));
  assert.match(of(moved).join(' | '), /call patch at \d+ \(spore\): (no stone rings within 680 px of it|no stone on its floor rings within 680 px of it and of the whole round of an animal that walks it)/);
  const luck = built(true).st;
  assert.match(callFaults({ enemies: luck.enemies, platforms: luck.platforms, cast: luck.proto!.cast! }, 3).join(' | '), /call patch at \d+ \(spore\): a luck clear: the ocelot's round \d+-\d+ runs into its reach/);
});

test('in play: rung, cleared: called onto the patch with no cloud, it looks, and on the cloud (out 0.3 s) it yawns home', (t) => {
  const r = call(asCloudGoesIn);
  assert.ok(r.drawn, 'the ring calls it');
  assert.ok(r.arrived >= 0, 'it comes onto the patch');
  assert.ok(r.taken >= 0, 'it is taken');
  assert.ok(r.taken > r.arrived + 0.5, 'not on arrival: the cloud was in when it came');
  assert.ok(r.cloudAt > LURE.cloud.floor, `taken in the cloud (strength ${r.cloudAt.toFixed(2)})`);
  assert.ok(r.outFor >= LURE.cloud.hold - 1e-6, `the cloud out ${r.outFor.toFixed(2)} s first (the gate's 0.3)`);
  t.diagnostic(`call: arrived ${r.arrived.toFixed(2)} s after the ring, taken ${r.taken.toFixed(2)} s (cloud ${r.cloudAt.toFixed(2)}, out ${r.outFor.toFixed(2)} s), then ${r.phase}`);
});

test('planted: the clock gate off -> it is taken the moment it reaches the patch, with no cloud', () => {
  const r = call(asCloudGoesIn, (c) => { (c as unknown as { gates: () => boolean[] }).gates = () => [true]; });
  assert.ok(r.taken >= 0 && r.taken <= r.arrived + 0.1, 'taken on arrival');
  assert.ok(r.cloudAt <= LURE.cloud.floor, 'with no cloud out (this is what the gate stops)');
});

test('planted: the stone silent -> it never comes, and is never taken', () => {
  const r = call(asCloudGoesIn, (c) => { c.ring = () => null; }, 12);
  assert.equal(r.drawn, false, 'never drawn');
  assert.equal(r.taken, -1, 'never taken');
});

test('one ring per call: rung again while its call is out the stone hums and makes no sound; back on its round, it rings again', () => {
  inPlay((q) => {
    const { sim, e, cast, stone, floor } = q;
    sim.stand(stone.x - 40, floor.y);
    teleported(cast);
    for (let f = 0; f < 3; f++) sim.frame();
    assert.equal(cast.hums(0), false, 'quiet before it is rung');
    assert.ok(cast.ring(0, sim.t), 'the first ring sounds');
    sim.frame();
    assert.ok(e.kit!.drawn, 'and calls it');
    assert.equal(cast.hums(0), true, 'the stone hums while its call is out');
    for (let f = 0; f < 30; f++) sim.frame();
    assert.equal(cast.ring(0, sim.t), null, 'a second ring makes no sound');
    let back = false;
    for (let f = 0; f < 30 * 30 && !back; f++) {
      sim.frame();
      back = !cast.hums(0);
    }
    assert.ok(back, 'its call ends (taken home, or back on its round)');
    assert.ok(cast.ring(0, sim.t), 'then it rings again');
  });
});
