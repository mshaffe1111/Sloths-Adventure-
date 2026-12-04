/**
 * 3-1's TEST brick w3-31-thorn-gaps (beat 4 'Xg1>', reference/design/3-1.md :26 "a dark floor with two gaps (thorns in them)") lays BOTH
 * its gaps as hurt places on the REAL row (level.md rule 23, buildStage, never a toy): on Normal each gap is a hollow with World 3's
 * thorn bed (hurtFloor.art 'w3-thorn', a heart), on Easy the same hollow with moss (hurtLooks.easy 'w3-moss', soft). KIT-W3a box z, the
 * commit that puts `hurt: true` on the gaps (the lead's ruling 11-28 on box o's PUSHBACK: in the commit that merges R-165.604 (a)).
 * PLANT: `hurt: true` taken off either gap -> fewer than 2 hurt hollows inside the brick -> red.
 *   npx tsx --test src/game/gen2/worlds/w3ThornGaps31.test.ts
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31, w3ThornGaps31 } from './w3.ts';

type Hole = { pit?: string; x: number; y: number; width: number; floorArt?: string };
type Fall = { x0: number; x1: number; soft?: boolean };


test("w3-31-thorn-gaps declares both its gaps as hurt jump places", () => {
  const gaps = w3ThornGaps31.pieces.filter((p) => p.place.kind === 'jump');
  assert.equal(gaps.length, 2, 'two gaps');
  for (const p of gaps) assert.ok(p.place.kind === 'jump' && p.place.hurt === true, `gap '${p.key}' is not a hurt place`);
});

test("on the real row both gaps build as hurt hollows: thorns (a heart) on Normal, moss (soft) on Easy", () => {
  const counts: string[] = [];
  for (const seed of [1, 2]) for (const [d, art, soft] of [['normal', 'w3-thorn', false], ['easy', 'w3-moss', true]] as const) {
    const st = buildStage(STAGE_31, seed, d);
    // (a DOWN tower stacks its storeys, so a brick's x span holds other storeys' hollows too (box aa: with the combine's gap hurt, the
    // test brick's x span held 3 on Normal 1, one 2,800 px lower). The brick's own storey is its route leg's (leg i is section i): from
    // its entry/exit height to 200 px under the lower one (a built hollow's top sits 147-170 px under its banks on seeds 1-2, boxaa/hurtin.txt))
    const secs = st.gen2!.sections as Array<{ template: string; x0: number; x1: number }>, legs = st.gen2!.tower?.route?.legs ?? [];
    assert.equal(legs.length, secs.length, `${d} ${seed}: one route leg per section`);
    const i = secs.findIndex((s) => s.template === w3ThornGaps31.id), sec = secs[i], leg = legs[i];
    const yTop = leg ? Math.min(leg.entry.y, leg.exit.y) : NaN, yBot = leg ? Math.max(leg.entry.y, leg.exit.y) + 200 : NaN;
    assert.ok(sec, `${d} ${seed}: the test brick is laid`);
    const holes = (st.platforms as Hole[]).filter((p) => p.pit === 'hurt' && p.x >= sec.x0 - 1 && p.x + p.width <= sec.x1 + 1 && p.y >= yTop && p.y <= yBot);
    counts.push(`${d} ${seed}: ${holes.length} hurt hollows in x [${Math.round(sec.x0)}, ${Math.round(sec.x1)}] y [${Math.round(yTop)}, ${Math.round(yBot)}] ${holes.map((h) => `${Math.round(h.x)}+${Math.round(h.width)} y${Math.round(h.y)} ${h.floorArt}`).join(', ')}`);
    assert.equal(holes.length, 2, `${d} ${seed}: ${holes.length} hurt hollows inside the test brick (want both gaps)`);
    for (const h of holes) {
      assert.equal(h.floorArt, art, `${d} ${seed}: the hollow at x ${Math.round(h.x)} paints ${h.floorArt}`);
      const z = ((st.heartFalls ?? []) as Fall[]).find((q) => q.x0 === h.x && q.x1 === h.x + h.width);
      assert.ok(z && !!z.soft === soft, `${d} ${seed}: the hollow at x ${Math.round(h.x)} has zone ${JSON.stringify(z)} (want soft ${soft})`);
    }
  }
  console.log(`THORNGAPS31 counts: ${counts.length} builds\n  ${counts.join('\n  ')}`);
});

// ENG-THORN (12-04). PLANTED RED on 8b9b7279a: (B) the brick showed no thorn before asking one (no `show` piece, no lesson) and the taught
// rule read x on a way down, so every Normal roll carried 'hazard.untaught ... within 1300 px of the spawn (x 140)' and 3-1 Normal had no
// clean roll; (A) each bed lay between banks stretched to pillars on a bare block nothing paints.
test("the brick RE-SHOWS the thorns: its first bank is the showing piece, the built row carries where it ends, and no roll is refused 'hazard.untaught'", () => {
  assert.equal(w3ThornGaps31.teaches, 'thorns');
  assert.equal(w3ThornGaps31.pieces[0].key, 'show');
  assert.equal(w3ThornGaps31.entry.piece, 'show');
  for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
    const st = buildStage(STAGE_31, seed, d);
    assert.deepEqual((st.gen2!.errors ?? []).filter((e: string) => /hazard\.untaught/.test(e)), [], `${d} ${seed}`);
    if (d !== 'normal') continue;
    // (the showing piece is the bank the first gap is jumped from: the first bed begins where it ends)
    const H = st.gen2!.hurt as { lesson: string; shown?: number; show?: { x0: number; x1: number; y: number } };
    assert.equal(H.lesson, 'thorns');
    const beds = (st.platforms as Hole[]).filter((p) => p.pit === 'hurt' && Math.abs(p.x - (H.shown ?? NaN)) <= 1);
    assert.equal(beds.length, 1, `${d} ${seed}: the showing piece ends at x ${H.shown}; the beds start at ${(st.platforms as Hole[]).filter((p) => p.pit === 'hurt').map((p) => p.x)}`);
    assert.deepEqual(H.show && [H.show.x1, H.show.y < beds[0].y], [H.shown, true], `${d} ${seed}: a way down carries the showing piece's span and top ${JSON.stringify(H.show)}`);
  }
});

test('each bed of the brick lies on a painted shelf with a lip either side, under banks left as banks (never stretched down to the bed as pillars)', async () => {
  const { paintedPlatforms } = await import('../../protoArt.ts');
  const { HURT_BASE_LIP } = await import('../pipeline.ts');
  const { w3Manifest } = await import('./w3.ts');
  const bankH = w3Manifest().ground.bankH;
  type P = { id: number; pit?: string; type: string; style?: string; x: number; y: number; width: number; height: number };
  for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
    const st = buildStage(STAGE_31, seed, d), all = st.platforms as P[], painted = paintedPlatforms(st.platforms);
    const beds = all.filter((p) => p.pit === 'hurt');
    assert.ok(beds.length >= 2, `${d} ${seed}: ${beds.length} beds`);
    for (const h of beds) {
      assert.ok(painted.has(h.id), `${d} ${seed}: the bed at x ${h.x} y ${h.y} is a ${h.height} px ${h.style} piece nothing paints`);
      for (const [a, b] of [[h.x - HURT_BASE_LIP, h.x], [h.x + h.width, h.x + h.width + HURT_BASE_LIP]] as const)
        assert.ok(all.some((q) => q !== h && q.type === 'solid' && painted.has(q.id) && q.x <= a + 2 && q.x + q.width >= b - 2 && Math.abs(q.y - h.y) <= 2), `${d} ${seed}: no painted lip at x ${a}..${b} beside the bed at y ${h.y}`);
      // (its own lips: a way down stacks storeys, so a bank storeys above can share the bed's edge; the bed lies 150-170 px under its lips)
      const banks = all.filter((q) => q.style === 'moss_stone' && q.y < h.y && h.y - q.y <= 200 && (Math.abs(q.x + q.width - h.x) < 3 || Math.abs(q.x - h.x - h.width) < 3));
      assert.equal(banks.length, 2, `${d} ${seed}: the bed at x ${h.x} has ${banks.length} banks at its lips`);
      for (const q of banks) assert.equal(q.height, bankH, `${d} ${seed}: the bank at x ${q.x} y ${q.y} is ${q.height} px tall (a bank is ${bankH})`);
    }
  }
});

// ENG-THORN (12-04): THE ROLL CAN BE FINISHED. The list builder's finish probe (tools/engine/finishProbe.ts, the real engine from the
// start; seedlist.ts holds every listed seed to it) on the roll that showed the fault. PLANTED RED on 8ff568bf: 'no way to the exit
// (easy): 40 pieces reached with the climb down, the lowest the floor at y 2846 (piece #25)': the thorn storey's turn vine stopped on
// the second bed's lip, run on to the wall.
test("the thorn storey's way on stays open: the finish probe reaches the exit on seed 14, both settings, and the turn's vine never stops on a bed's lip", async () => {
  const { finishVerdict } = await import('../../../../tools/engine/finishProbe.ts');
  const { keptFoes } = await import('../pipeline.ts');
  const { generateAllLevels } = await import('../../worldsData.ts');
  const cfg = { ...generateAllLevels().find((l) => l.id === STAGE_31)!, unlocked: true };
  const n = buildStage(STAGE_31, 14, 'normal');
  const replay = { seed: n.gen2!.seed, rerolls: n.gen2!.rerolls, plan: n.gen2!.plan, foes: [...keptFoes(n)] };
  for (const d of ['normal', 'easy'] as const) {
    const st = d === 'normal' ? n : buildStage(STAGE_31, 14, d);
    assert.deepEqual(st.gen2!.errors ?? [], [], `${d}: the roll lays cleanly`);
    type P = { pit?: string; type: string; x: number; y: number; width: number };
    const all = st.platforms as P[];
    // (no vine's foot stands on wood that is level with a hurt bed and touches it: a lip, or a lip run on)
    for (const v of (st.vines ?? []) as Array<{ x: number; bottomY: number; vineType?: string }>) {
      const foot = all.find((q) => q.type === 'solid' && Math.abs(q.y - v.bottomY) <= 1 && v.x > q.x && v.x < q.x + q.width);
      const bed = foot && all.find((h) => h.pit === 'hurt' && Math.abs(h.y - foot.y) <= 1 && (Math.abs(h.x + h.width - foot.x) <= 2 || Math.abs(foot.x + foot.width - h.x) <= 2));
      assert.ok(!bed, `${d}: the vine at x ${Math.round(v.x)} stops at y ${v.bottomY} on the wood x ${foot?.x}..${(foot?.x ?? 0) + (foot?.width ?? 0)}, which touches the hurt bed at x ${bed?.x}`);
    }
    assert.deepEqual(finishVerdict(cfg, replay as never, d).refuse, [], `${d}: the finish probe`);
  }
});

// ENG-THORN (12-04): A HURT BED'S LIP IS NEVER RUN ON. Play's first layout (the stand-in's plan, the game's own build with no list in
// memory). PLANTED RED on b08378bc (the hand-on fix alone): 'easy: the vine at x 1154 stops at y 2827 on the wood x 882..1242, which
// touches the hurt bed at x 783': the lip run on to 38 px from the wall, a shelf between the bed and the wall under the turn's vine.
test("Play's first layout: no vine's foot stands on wood that touches a hurt bed", async () => {
  const { generateStage, setLayoutVariant } = await import('../../stageGenerator.ts');
  const { easyStage } = await import('../../easyMode.ts');
  const { withGoals } = await import('../../goals.ts');
  const { generateAllLevels } = await import('../../worldsData.ts');
  const c = { ...generateAllLevels().find((l) => l.id === STAGE_31 && !l.secret)!, unlocked: true };
  type P = { pit?: string; type: string; x: number; y: number; width: number };
  for (const d of ['normal', 'easy'] as const) {
    setLayoutVariant(1);
    let st: { platforms: P[]; vines?: Array<{ x: number; bottomY: number }> };
    try { st = (d === 'easy' ? easyStage(withGoals(generateStage(c, 'easy'))) : withGoals(generateStage(c, 'normal'))) as never; } finally { setLayoutVariant(null); }
    const all = st.platforms, touches = (q: P, h: P) => Math.abs(h.y - q.y) <= 1 && (Math.abs(h.x + h.width - q.x) <= 2 || Math.abs(q.x + q.width - h.x) <= 2);
    const beds = all.filter((h) => h.pit === 'hurt');
    assert.ok(beds.length >= 2, `${d}: ${beds.length} beds`);
    for (const v of st.vines ?? []) {
      const foot = all.find((q) => q.type === 'solid' && Math.abs(q.y - v.bottomY) <= 1 && v.x > q.x && v.x < q.x + q.width);
      const bed = foot && beds.find((h) => h !== foot && touches(foot, h));
      assert.ok(!bed, `${d}: the vine at x ${Math.round(v.x)} stops at y ${v.bottomY} on the wood x ${foot?.x}..${(foot?.x ?? 0) + (foot?.width ?? 0)}, which touches the hurt bed at x ${bed?.x}`);
    }
  }
});
