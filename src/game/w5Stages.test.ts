import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProtoStage, G, HAND_STAGES, STAGE_SECONDS, stageSeconds } from './protoStage.ts';
import { validateStage } from './levelCheck.ts';
import { reachJump } from './physics.ts';
import { PAST_SHRINE } from './rules.ts';
import { findForStage } from './finds.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { w5Live } from './w5FindHarness.ts';
import { ORCHID, orchidAt, orchidFair, TABLE_CARD, type W5Extras } from './w5Kit.ts';
import { W5_HINTS } from './w5Lines.ts';
import { type W5Info } from './w5Stages.ts';
import { w5BackdropStem } from './w5Backdrop.ts';
import { W5_FRAMES } from './w5PropsData.ts';
import { stageSpec } from './stagePlan.ts';

const SEEDS = Array.from({ length: 16 }, (_, i) => 1 + i * 37);
type Built = ReturnType<typeof buildProtoStage> & { w5info: W5Info };
const build = (id: '5-5', s: number) => buildProtoStage(levelConfig(id), s, HAND_STAGES[id]) as Built;
const w5 = (st: Built) => st.proto.w5 as W5Extras;

// (5-5 is the one stage w5Stages.ts still builds, 12-22: 5-1 to 5-4 are direct levels. Its rolls, flags, jumps and light: w5Stage55.test.ts; every
//  gap and high road it lays is flown here as the old 5-2's and 5-3's were)
test('5-5: every jump is makeable with room to spare, every drop is a soft pit, and the high roads have a step under them', () => {
  assert.equal(HAND_STAGES['5-5'], '5-5');
  for (const s of SEEDS) {
    const st = build('5-5', s);
    for (const g of st.w5info.gaps) {
      assert.ok(g.far - g.edge <= reachJump(0, g.double) * (g.double ? 0.82 : 0.95), `seed ${s}: a ${g.far - g.edge} px gap`);
      // the floor of the pit: soft, with a step back up
      assert.ok(st.platforms.some((p) => p.y > G && p.x <= g.edge && p.x + p.width >= g.far), `seed ${s}: no floor under the gap at ${g.edge}`);
    }
    for (const h of st.w5info.highRoads) {
      const step = st.platforms.find((p) => p.id === h.step)!;
      const road = st.platforms.find((p) => p.id === h.road)!;
      assert.ok(G - step.y <= 95 && step.y - road.y <= 95, `seed ${s}: the road is more than a jump above its step`);
      // ground right under the whole road: a slip off it is a hop down, never a fall
      assert.ok(st.platforms.some((p) => p.y === G && p.x <= road.x && p.x + p.width >= road.x + road.width), `seed ${s}: open air under the high road`);
    }
  }
});

// (the old 5-1's opening went with it, 12-22: its carving and its table are the direct level's, directLevel51.test.ts. What else it showed
//  is still met in the stages after it: soft chairs, the guests who sat, awake spiders)
test('the soft chairs, the guests who sat and the awake jumping spiders are still met in 5-5, and the table card keeps its words', () => {
  const all = SEEDS.map((s) => build('5-5', s));
  assert.ok(all.some((st) => (w5(st).chairs ?? []).some((c) => !c.wrapped)), 'a soft chair (on some layouts only)');
  assert.ok(all.some((st) => (w5(st).chairs ?? []).some((c) => c.wrapped)), 'the guests');
  for (const st of all) assert.ok(st.enemies.every((e) => e.type === 'spider') && w5(st).spiders!.some((sp) => !sp.doze), 'an awake spider');
  assert.equal(TABLE_CARD, 'Do sit. The pot is warm. It is always warm.');
  assert.equal(findForStage(5, 1), null);
});

// (the old 5-2 went the same way, 12-22: its threads and sleepers are met in 5-5, its cakes where w5Live finds them, the Butler in 5-7 and 5-9 (w5Play.test.ts
//  w5Live), and Pell's note is on the direct level's last tabletop, directLevel52.test.ts)
test("the threads and their sleeping spiders are met in 5-5, the cakes in a live stage: sleepers within the hum of a thread, every cake on a floor, none in the first stretch", () => {
  let sleepersMet = 0;
  for (const s of SEEDS) {
    const b = build('5-5', s), x = w5(b);
    assert.ok((x.threads ?? []).length >= 1, `seed ${s}: ${(x.threads ?? []).length} threads`);
    for (const sp of (x.spiders ?? []).filter((q) => q.doze)) {
      const e = b.enemies.find((q) => q.id === sp.id)!;
      if (x.threads!.some((t) => t.x1 < e.x && e.x - t.x0 < 680)) sleepersMet++;
    }
    assert.ok(x.threads![0].x0 > 1500, `seed ${s}: met before his first line`);
  }
  assert.ok(sleepersMet >= 5, `${sleepersMet} sleepers`);
  const c0 = w5Live('cakes', (q) => (q.cakes ?? []).length >= 1), sim = new RealPlay(c0.id, c0.seed), cakes = (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5.cakes!;
  for (const c of cakes) assert.ok(sim.platforms.some((p) => Math.abs(p.y - (c.y + 34)) < 1 && p.x <= c.x && p.x + p.width >= c.x), `${c0.id}: a cake over nothing at ${c.x}`);
  assert.ok(Math.min(...cakes.map((c) => c.x)) > 1500, 'met before his first line');
});

