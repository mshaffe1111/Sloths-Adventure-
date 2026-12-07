/**
 * THE CALL's toys for the engine and the bots (ENG-LURE, R-165.502), on lureHarness.ts's toy.
 *   - the spore span flips with its section (ENG-LURE-c): a section laid mirrored or leftward (a down tower's storey) flips its
 *     sockets and patch bounds (pipeline.ts, `mirrored !== leftward`); its spore cloud's `span` must flip the same way, or the cloud
 *     lands on the far side of its patch and the animal's socket falls in it. PLANTED RED before the fix: 3-1's down tower, seed 1
 *     Normal, lays the toy leftward with the patch at 956 and the cloud at 356-656, and no ocelot.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
// (3-1 is LISTED: built roll by number, the one helper every listed-3-1 test uses (tools/engine/byNumber.ts); its draft row is gone)
import { rollByNumber } from '../../../tools/engine/byNumber.ts';
import { generateAllLevels } from '../worldsData.ts';
import { buildGen2Stage } from './pipeline.ts';
import { kitOf } from './lureHarness.ts';

/** 3-1 (listed): World 3's way down, a tower whose storeys alternate their way (the toy is laid leftward on some) */
const TOWER = '3-1';
rollByNumber(TOWER);

test('the spore span flips with its section: on a leftward storey the cloud still covers its patch (planted RED: patch 956, cloud 356-656)', () => {
  const config = { ...generateAllLevels().find((c) => c.id === TOWER && !c.secret)!, unlocked: true };
  const kit = kitOf(TOWER);
  let flipped = 0;
  for (const seed of [1, 2, 3]) {
    const st = buildGen2Stage({ config, kit, seed, difficulty: 'normal' });
    const stone = st.proto?.cast?.sounds?.[0];
    const patch = st.proto?.cast?.lures?.[0];
    if (!stone || !patch) continue;
    // (the toy's stone is laid left of its patch (t .22 < .30) unless the section was flipped)
    if (stone.x > patch.x) flipped++;
    const cloud = (st.zones ?? []).find((z) => z.kind === 'spore' && Math.abs(z.baseY - patch.y) < 3);
    assert.ok(cloud, `seed ${seed}: no spore cloud on the patch's floor`);
    assert.ok(cloud!.x0 <= patch.x && patch.x <= cloud!.x1, `seed ${seed}: the patch at ${patch.x} is off its cloud ${cloud!.x0}-${cloud!.x1}`);
  }
  assert.ok(flipped > 0, 'no roll of 3-1 laid the toy flipped: the toy proves nothing');
});

/**
 * RING TO CALL (ENG-LURE-d, R-165.502; SKILLS.ringToCall): the first-timer on the call toy (lureHarness.ts built(): 3-2's draft row, one
 * stone, one patch, one ocelot on one floor) plays it in the real engine, every frame recorded. CLEAR: the toy's ocelot is cleared (chased
 * off by the patch) before he passes its round, with no harm on the toy's floor. PLANT: the skill off -> he never rings, and the clear misses.
 */
import { keptFoes } from './pipeline.ts';
import { LISTED } from './listed.ts';
import { packPlan, plantSeedList } from './seedList.ts';
import type { RealPlay } from '../realPlay.ts';
import { built, cfg as lureCfg, DRAFT, onFloor, toyOcelot, W3_OCELOT } from './lureHarness.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, SKILLS, type FirstTimer } from '../../../tools/inspect/firsttimer.ts';
import type { CastPlay } from '../castPlay.ts';

/** the toy plays on its own listed draft row (withTestStage refuses a listed row; another id loses 3-2's level row): the row's kit is
 *  swapped for the toy's for the run and put back after (test-only) */
const LURE_TOY = DRAFT;
// (ENG-31FIX 12-05: the toy is played through the stage loader, which asks the direct registry first; 3-2 has been a direct level since
//  DIRECT-32 (37ec4d761), so every run here played the hand-made 3-2, where the toy's stone and ocelot are not ('rang false cleared -1
//  passed -1'). The rolled row is asked for the way the file's sister toys do (w3Lure.test.ts, w3Noise.test.ts): 3-2 is taken out of
//  the registry for this file's own process, and each run asserts the stage it played is the toy's roll, never the direct level)
import { DIRECT_LEVELS } from '../direct/registry.ts';
delete DIRECT_LEVELS[LURE_TOY];
/**
 * NEAR THE TOY (ENG-THUMB 12-07, the lead's ruling 11:31 AM ET): the toy sits near the end of 3-2's draft row (x ~13,500), and a tier
 * walked the whole row to reach it: the child got to the stone at ~190-210 s of the 240 s cap, so one life lost to the row's own foes
 * before the toy (the dark prowl's ocelot, his one hop-or-walk-on draw at firsttimer.ts:4711) left him short of it and the toy red with
 * nothing of the lure tried (variant B's thumb shifted that draw: child Normal on both Normal toys). The tests check the lure, not his
 * survival over the row: with `near`, he starts on the toy's own entry floor (its section's start), the run's checkpoint with him, and
 * his route picked up from there. The cap and every assertion are as they were.
 */
type Near = { x: number; y: number; when?: (sim: RealPlay) => boolean };
function nearToy(ref: ReturnType<typeof buildGen2Stage>, template: string): Near {
  const sec = ref.gen2.sections.find((q) => q.template === template);
  const floor = sec && ref.platforms.find((q) => Math.abs(q.x - sec.x0) < 2 && q.width >= 200);
  assert.ok(floor, `no ${template} section with a floor at its start`);
  return { x: floor.x + 40, y: floor.y };
}
/** put him at `at` on the run's first frame (or the first frame `at.when` holds), the engine's checkpoint and the bot's route with him */
function startAt(at: Near | null) {
  let done = !at;
  const f = (sim: RealPlay, bot: object) => {
    if (done || (at!.when && !at!.when(sim))) return;
    done = true;
    f.placedAt = sim.t;
    sim.stand(at!.x, at!.y);
    (sim.e as unknown as { checkpoint: Near }).checkpoint = { x: at!.x, y: at!.y };
    (bot as unknown as { prog: { relocate(p: { x: number; y: number }): void } }).prog.relocate(sim.p);
  };
  f.placedAt = -1;
  return f;
}
function callRun(who: FirstTimer, luck = false, near = false) {
  const { st, kit, seed } = built(luck);
  const dict: string[] = [];
  const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
  // (the game builds the setting's own roll from the pinned plan: on Easy the toy stands elsewhere, so it is read off the Easy build)
  const ref = who.setting === 'easy' ? buildGen2Stage({ config: lureCfg, kit, seed, difficulty: 'easy' }) : st;
  const stone = ref.proto!.cast!.sounds![0];
  const e0 = toyOcelot(ref, stone, ref.proto!.cast!.lures![0], luck)!;
  const start = startAt(near ? nearToy(ref, 'w3-lure-toy') : null);
  const row = LISTED[LURE_TOY] as { kit: () => typeof kit }, realKitOf = row.kit;
  row.kit = () => kit;
  return (() => {
    const undo = plantSeedList(LURE_TOY, { dict, seeds: [seed], plans: [packed] });
    try {
      return (() => {
        let rang = false, clearedAt = -1, passedAt = -1, stoneAt = -1;
        const r = firstTimer(LURE_TOY, seed, who, { cap: 240, onFrame(sim: RealPlay, bot: object) {
          start(sim, bot);
          if (stoneAt < 0 && Math.abs(sim.p.x - stone.x) < 60 && Math.abs(sim.p.y - stone.y) < 60) stoneAt = sim.t;
          assert.ok(!(sim.stage as { direct?: boolean }).direct, 'the run played the direct level, not the toy\'s roll');
          const c = (sim.e as unknown as { cast: CastPlay | null }).cast;
          if (!c) return;
          const i = c.sounds.findIndex((q) => Math.abs(q.x - stone.x) < 2);
          if (i >= 0 && c.hums(i)) rang = true;
          const m = (c as unknown as { members: Array<{ e: { id: number }; cleared: boolean }> }).members.find((q) => q.e.id === e0.id);
          if (m?.cleared && clearedAt < 0) clearedAt = sim.t;
          if (passedAt < 0 && sim.p.x > e0.patrolMaxX + 40 && Math.abs(sim.p.y + sim.p.height - (e0.y + (W3_OCELOT.footY ?? 0))) < 60) passedAt = sim.t;
        } });
        const floor = onFloor(ref.platforms, stone.x, stone.y)!;
        const hits = r.harms.filter((h) => h.x >= floor.x - 40 && h.x <= floor.x + floor.width + 40).length;
        return { rang, clearedAt, passedAt, stoneAt, hits, clear: clearedAt >= 0 && (passedAt < 0 || clearedAt <= passedAt) && hits === 0 && passedAt >= 0 };
      })();
    } finally {
      undo();
      row.kit = realKitOf;
    }
  })();
}
const ADULT = { ...FT_ADULT, setting: 'normal' as const };
const fmt = (q: ReturnType<typeof callRun>) => `rang ${q.rang} cleared ${q.clearedAt.toFixed(2)} passed ${q.passedAt.toFixed(2)} hits ${q.hits}`;

test('RING TO CALL: the adult rings the stone as the patch puffs, the ocelot is chased off, he passes unhurt; PLANT skill off -> no ring, no clear', () => {
  const on = callRun(ADULT);
  assert.ok(on.clear && on.rang, `skill on: ${fmt(on)}`);
  const was = SKILLS.ringToCall;
  SKILLS.ringToCall = false;
  try {
    const off = callRun(ADULT);
    assert.ok(!off.rang && !off.clear, `skill off: ${fmt(off)}`);
  } finally {
    SKILLS.ringToCall = was;
  }
});

const TIERS: Array<[string, FirstTimer]> = [['child', FT_CHILD], ['kid', FT_KID], ['adult', FT_ADULT], ['middle', FT_MIDDLE], ['expert', FT_EXPERT]].map(([n, w]) => [n as string, { ...(w as FirstTimer), setting: 'normal' as const }]);
test('RING TO CALL, every tier on Normal, started on the toy\'s floor (the kid\'s thumb never lets go: he rings on the move, then backs off); PLANT skill off -> none clears', () => {
  const on = TIERS.map(([n, w]) => [n, callRun(w, false, true)] as const);
  console.log(`RING TO CALL Normal, near: ${on.map(([n, q]) => `${n} at the stone ${q.stoneAt.toFixed(2)} s`).join(', ')}`);
  const miss = on.filter(([, q]) => !(q.clear && q.rang));
  assert.deepEqual(miss.map(([n, q]) => `${n}: ${fmt(q)}`), []);
  const was = SKILLS.ringToCall;
  SKILLS.ringToCall = false;
  try {
    const clear = TIERS.map(([n, w]) => [n, callRun(w, false, true)] as const).filter(([, q]) => q.clear || q.rang);
    assert.deepEqual(clear.map(([n, q]) => `${n}: ${fmt(q)}`), [], 'skill off: a tier still rang or cleared, so the skill is not what clears it');
  } finally {
    SKILLS.ringToCall = was;
  }
});

const EASY: Array<[string, FirstTimer]> = [['child', FT_CHILD_EASY], ['kid', FT_KID], ['adult', FT_ADULT], ['middle', FT_MIDDLE_EASY], ['expert', FT_EXPERT]].map(([n, w]) => [n as string, { ...(w as FirstTimer), setting: 'easy' as const }]);
test('RING TO CALL, every tier on Easy (the toy read off the Easy build): each RINGS and passes the call unhurt with its ocelot cleared first (a clear by luck, his own hop calling it, is a red: level.md row 6, the lesson is used); PLANT skill off -> none rings', () => {
  const runs = EASY.map(([n, w]) => [n, callRun(w)] as const);
  assert.deepEqual(runs.filter(([, q]) => !(q.clear && q.rang)).map(([n, q]) => `${n}: ${fmt(q)}`), []);
  const was = SKILLS.ringToCall;
  SKILLS.ringToCall = false;
  try {
    assert.deepEqual(EASY.map(([n, w]) => [n, callRun(w)] as const).filter(([, q]) => q.rang).map(([n, q]) => `${n}: ${fmt(q)}`), []);
  } finally {
    SKILLS.ringToCall = was;
  }
});

test("THE CALL's rule, PLANTED: the luck clear (lureHarness.ts luckSection: the toy's prowler's round the whole floor, over the cloud): with the skill off a tier on Easy still clears it, its own hunt of him bringing it in (RED); the toy as laid (ROUND short of the patch's reach) clears none with the skill off", () => {
  // (a never-run plant made live, not a loosening (the lead accepted, 12-02): m wrote it for Normal, never run. Easy, not Normal: ENG-LINE31-o's probe, the luck toy with the skill off, Normal clears 0 of 5 and Easy 2 of 5 (kid 89.20, expert
  //  88.63, no ring): the same clears ENG-LINE31-k logged as :104/:118 reds on the old toy, logs/lureBots-be17056af.txt)
  const was = SKILLS.ringToCall;
  SKILLS.ringToCall = false;
  try {
    const luck = EASY.map(([n, w]) => [n, callRun(w, true)] as const);
    assert.ok(luck.some(([, q]) => q.clear && !q.rang), `the luck toy with the skill off: no tier cleared, so the plant is not live (${luck.map(([n, q]) => `${n}: ${fmt(q)}`).join('; ')})`);
    const laid = EASY.map(([n, w]) => [n, callRun(w)] as const).filter(([, q]) => q.clear);
    assert.deepEqual(laid.map(([n, q]) => `${n}: ${fmt(q)}`), [], 'the toy as laid with the skill off: a tier cleared, so THE CALL\'s rule does not hold on it');
  } finally {
    SKILLS.ringToCall = was;
  }
});

/**
 * BE THE BAIT (ENG-LURE-e, R-165.502; 3-3.md beat 6; SKILLS.baitAndClimb): the first-timer on the bait toy (lureHarness.ts baitBuilt():
 * 3-2's draft row, a ledge 400 px over a landing bank, a root on it, a step down to the ocelot's round with the patch at its near end)
 * plays it in the real engine. CLEAR: the toy's ocelot is chased off by the patch (beatenBy 'lure') within 4 s of his landing on the
 * bank, before he passes its round, with no harm there. PLANT (3-3.md NEW 2: "the skill removed -> ... the clear count misses the goal"):
 * the skill off -> not every tier clears. (A plain walk-off is itself loud: the spec flies a landing at any moment as taken 49% of the
 * time, so with the skill off a tier may still be baited by the luck of its timing; the plant is the count, never one tier.)
 */
import { baitBuilt, BAIT, cfg as baitCfg } from './lureHarness.ts';
import { zoneState } from '../zones.ts';
function baitRun(who: FirstTimer, near: boolean | ((ref: ReturnType<typeof buildGen2Stage>) => Near) = false) {
  const { st, kit, seed } = baitBuilt();
  const dict: string[] = [];
  const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
  const ref = who.setting === 'easy' ? buildGen2Stage({ config: baitCfg, kit, seed, difficulty: 'easy' }) : st;
  const patch = ref.proto!.cast!.lures![0];
  const floor = ref.platforms.find((p) => p.x <= patch.x && p.x + p.width >= patch.x && Math.abs(p.y - patch.y) < 3)!;
  const bank = ref.platforms.find((p) => Math.abs(p.x + p.width - floor.x) < 2 && Math.abs(p.width - BAIT.land) < 2)!;
  const e0 = ref.enemies.find((q) => q.type === 'ocelot' && q.x >= floor.x && q.x <= floor.x + floor.width)!;
  const start = startAt(typeof near === 'function' ? near(ref) : near ? nearToy(ref, 'w3-bait-toy') : null);
  const row = LISTED[LURE_TOY] as { kit: () => typeof kit }, realKitOf = row.kit;
  row.kit = () => kit;
  const undo = plantSeedList(LURE_TOY, { dict, seeds: [seed], plans: [packed] });
  try {
    let landedAt = -1, clearedAt = -1, by = '', passedAt = -1;
    const r = firstTimer(LURE_TOY, seed, who, { cap: 240, onFrame(sim: RealPlay, bot: object) {
      start(sim, bot);
      assert.ok(!(sim.stage as { direct?: boolean }).direct, 'the run played the direct level, not the toy\'s roll');
      const c = (sim.e as unknown as { cast: CastPlay | null }).cast;
      if (!c) return;
      if (landedAt < 0 && sim.p.grounded && sim.p.x >= bank.x && sim.p.x <= bank.x + bank.width && sim.p.y <= bank.y + 2 && sim.p.y >= bank.y - 150) landedAt = sim.t;
      const m = (c as unknown as { members: Array<{ e: { id: number }; cleared: boolean; s: { beatenBy?: string } }> }).members.find((q) => q.e.id === e0.id);
      if (m?.cleared && clearedAt < 0) { clearedAt = sim.t; by = m.s.beatenBy ?? ''; }
      if (passedAt < 0 && sim.p.x > e0.patrolMaxX + 40 && Math.abs(sim.p.y + sim.p.height - (e0.y + (W3_OCELOT.footY ?? 0))) < 60) passedAt = sim.t;
    } });
    const hits = r.harms.filter((h) => h.x >= bank.x - 40 && h.x <= floor.x + floor.width + 40).length;
    const baited = by === 'lure' && landedAt >= 0 && clearedAt >= landedAt && clearedAt - landedAt <= 4;
    return { placedAt: start.placedAt, landedAt, clearedAt, by, passedAt, hits, baited, clear: baited && passedAt >= 0 && clearedAt <= passedAt && hits === 0 };
  } finally {
    undo();
    row.kit = realKitOf;
  }
}
const bfmt = (q: ReturnType<typeof baitRun>) => `landed ${q.landedAt.toFixed(2)} cleared ${q.clearedAt.toFixed(2)} by '${q.by}' passed ${q.passedAt.toFixed(2)} hits ${q.hits}`;
for (const [name, set, near] of [['Normal', TIERS, true], ['Easy', EASY, false]] as const) {
  test(`BAIT AND CLIMB, every tier on ${name}${near ? ", started on the toy's way in" : ''}: he drops loud as the patch glows, the ocelot comes to his landing and the patch sends it home; PLANT (the clear COUNT, the lead's ruling) skill off -> fewer tiers clear than skill on`, () => {
    const on = set.map(([n, w]) => [n, baitRun(w, near)] as const);
    console.log(`BAIT AND CLIMB ${name}${near ? ', near' : ''}: ${on.map(([n, q]) => `${n} landed ${q.landedAt.toFixed(2)} s`).join(', ')}`);
    assert.deepEqual(on.filter(([, q]) => !q.clear).map(([n, q]) => `${n}: ${bfmt(q)}`), []);
    const was = SKILLS.baitAndClimb;
    SKILLS.baitAndClimb = false;
    try {
      const off = set.map(([n, w]) => [n, baitRun(w, near)] as const);
      const count = (rs: typeof on) => rs.filter(([, q]) => q.clear).length;
      assert.ok(count(off) < count(on), `skill off clears ${count(off)} of ${off.length}, skill on ${count(on)}: the count does not miss, so the skill is not what clears it: ${off.map(([n, q]) => `${n}: ${bfmt(q)}`).join('; ')}`);
    } finally {
      SKILLS.baitAndClimb = was;
    }
  });
}

/**
 * FROM THE LIP (ENG-THUMB (ii), the lead's ruling 12-07; firsttimer.ts baitPlan): his middle AT or PAST the bait ledge's edge with his
 * feet still on it is the lip still: he steps back and drops only as the patch glows. Found on the toy started on its own floor: a
 * lift-off that really pressed on put the child's middle 3 px past the edge (x 14300); baitPlan read that as no bait (toEdge < 0 ->
 * null) and the plain route walked him off 12 s before the glow, uncleared and hit. The toy: the child on Normal, stood at the lip
 * with his middle 0-20 px past the edge as the patch goes dark (the glow 3+ s off): each run is baited and clear (the test above's own
 * CLEAR), landing 2 s or more after he is put there (a walk-off lands 0.7-0.8 s after). RED on 00e4971d.
 */
test('BAIT AND CLIMB from the lip: the child on Normal stood with his middle 0-20 px past the ledge\'s edge as the patch goes dark steps back and drops only as it glows (ENG-THUMB ii)', () => {
  const who = { ...FT_CHILD, setting: 'normal' as const };
  const runs = [0, 4, 8, 12, 16, 20].map((past) => [past, baitRun(who, (ref) => {
    // (the ledge: the floor the bait's drop is taken from, BAIT.drop over the landing bank, its edge toward the bank)
    const patch = ref.proto!.cast!.lures![0];
    const floor = ref.platforms.find((p) => p.x <= patch.x && p.x + p.width >= patch.x && Math.abs(p.y - patch.y) < 3 && Math.abs(p.width - BAIT.floor) < 2)!;
    const bank = ref.platforms.find((p) => Math.abs(p.x + p.width - floor.x) < 2 && Math.abs(p.width - BAIT.land) < 2)!;
    const ledge = ref.platforms.filter((p) => p.x + p.width <= bank.x + 2 && Math.abs(bank.y - p.y - BAIT.drop) < 3).sort((a, b) => b.x - a.x)[0];
    assert.ok(ledge, 'no ledge BAIT.drop over the landing bank');
    // (his middle `past` px past the ledge's end: p.x is his left side, 44 px wide), put there as the patch goes dark: its whole dark
    //  spell and its warning still to come before the glow he waits for
    const cloud = (ref.zones ?? []).find((z) => z.kind === 'spore' && z.x0 <= patch.x && patch.x <= z.x1)!;
    assert.ok(cloud, 'no spore cloud over the patch');
    const when = (sim: RealPlay) => {
      const at = zoneState(cloud as never, (sim.e as unknown as { gameTime: number }).gameTime);
      return at.phase === 'idle' && at.u < 0.1;
    };
    return { x: ledge.x + ledge.width - 22 + past, y: ledge.y, when };
  })] as const);
  console.log(`BAIT AND CLIMB from the lip, child Normal: ${runs.map(([k, q]) => `${k} px past: put there ${q.placedAt.toFixed(2)} s, landed ${q.landedAt.toFixed(2)} s`).join(', ')}`);
  // (he waits the dark out: a walk-off lands 0.7-0.8 s after he is put there; the glow is 3.8 s off, his go ~0.6 s before it)
  assert.deepEqual(runs.filter(([, q]) => !q.clear || q.placedAt < 0 || q.landedAt - q.placedAt < 2).map(([k, q]) => `${k} px past: put there ${q.placedAt.toFixed(2)}, ${bfmt(q)}`), []);
});
