/**
 * 5-1 "Don't Sit" (direct/level51.ts): the level as laid; the lead's words verbatim, each in one place (Dot's and Pokey's lines, the row, the
 * journal, the clue, the table's card, the pieces' two lines); the design's order; nothing on it costs a heart; one plain jump is enough for
 * all of it, played in the real engine from the glide to the shrine, every line said once and in order; the soft ground beside the way; the
 * three stumps; Easy never harder; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { CARD_51, LEVEL_51, LINE_IDS_51, LINES_51, MARKS_51, Y51 } from './direct/level51.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { JUMP_RISE } from './physics.ts';
import { HOP_PROP, STUMP, TROLLEY, W5_TEACH, type W5Extras } from './w5Kit.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-1')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_51.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };

/** the lead's words for 5-1, verbatim (reference/design/v2/w5-words-51.md and the brief, 12-22): the one place a test holds them */
const WORDS = {
  land: "Bark is safe. Soft isn't. That's the rule.",
  tree: "Don't sit. All right, Meeca.",
  shy: 'They close when we get near. Rude.',
  two: "Another one. They've been talking.",
  light: 'Is something following us?',
  lightDot: 'Just the evening. Keep walking.',
  end: "It's set for two.",
  endDot: "We're not staying.",
} as const;
const WHO: Record<keyof typeof WORDS, 'Dot' | 'Pokey'> = { land: 'Dot', tree: 'Pokey', shy: 'Dot', two: 'Dot', light: 'Pokey', lightDot: 'Dot', end: 'Pokey', endDot: 'Dot' };
const ROW = ['sprint', "Don't Sit", 'Meeca cut a rule in the bark. Stroll on, and mind the cushions.'];
/** the old 5-1's lines (the words file: "gone from 5-1") */
const GONE = ['The loveliest place on the road.', 'She carved it with a hairpin. So resourceful.', "Very polite. That's what makes it scary.", 'Petals up high. Take them on the run.', 'Wide gap! Flick up again midair.', 'Those were guests. They sat down.', 'Nearly through the garden.', 'Tall stump! Flick up again midair.'];

test('the registry: 5-1 is its hand-made file on both settings, the same stage on every build; its row, journal, clue and card as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-1 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
    // (the shrine alone opens the exit: a goal of 1)
    assert.equal(withGoals(st).config.targetCount, 1, s);
    assert.deepEqual(all(s, 'tables').map((t) => t.card), ['Do sit.']);
  }
  assert.equal(CARD_51, 'Do sit.');
  assert.deepEqual([stageSpec(5, 1)?.type, stageSpec(5, 1)?.name, stageSpec(5, 1)?.desc], ROW);
  // (the live 5-2 gave its name up, until its own new level lands)
  assert.deepEqual([stageSpec(5, 2)?.type, stageSpec(5, 2)?.name, stageSpec(5, 2)?.desc], ['stealth', 'Quiet, Please', 'Sleeping spiders and grabby chairs. Stay hidden and keep moving.']);
  assert.equal(STAGE_LINES['5-1'], "Everything here is soft, and I'm not to sit on any of it. Typical.");
  assert.equal(STAGE_CLUES['5-1'].title, 'A Carving');
});

test("the words, verbatim, each held in one place; the old 5-1's lines are gone; the bloom's and the trolley's lines are the lead's", () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    const mine = rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]);
    assert.deepEqual(mine.map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_51[k], '5-1', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_51[k], WORDS[k]);
    assert.ok(WORDS[k].split(/\s+/).length <= 8, WORDS[k]);
  }
  for (const t of GONE) assert.ok(!rows.some((r) => r[1] === '5-1' && (r[4] === t || r[5] === t)), `'${t}' is still a 5-1 line`);
  assert.deepEqual([...new Set(rows.filter((r) => r[1] === '5-1').map((r) => r[0]))].filter((id) => id.startsWith('say.') || id.startsWith('hint.')).sort(), Object.values(LINE_IDS_51).sort());
  assert.equal(W5_TEACH.bloom, 'A bouncy bloom! Land on it to cross.');
  assert.equal(W5_TEACH.trolley, 'How polite. Flick up and hop over it.');
  for (const s of SETTINGS) {
    const want = (Object.keys(WORDS) as Array<keyof typeof WORDS>).map((k) => [WORDS[k], WHO[k]]);
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story]), want, `${s}: the lines in road order, by their speaker`);
    const st = generateStage(cfg(), s) as unknown as { proto: { hints: Array<{ text: string }> } };
    assert.deepEqual(st.proto.hints.map((h) => h.text), want.map(([t]) => t), `${s}: nothing else is laid to be said`);
  }
});

/** the ground over x: every floor there (a bough or a ledge over the road is a second road) */
const over = (s: Setting, x: number) => all(s, 'floors').filter((q) => x >= q.x0 && x < q.x1);
const roadY = (s: Setting, x: number) => Math.max(...over(s, x).map((q) => q.y));

test("the design's order: the glide, the roots and the tree, the orchids under their bough, the hops and the dip, the step up, the rug, the stumps, the old tree, the bed beside the way, the ponds, the trolleys, the stairs of evening, the table", () => {
  for (const s of SETTINGS) {
    const M = MARKS_51[s];
    assert.equal(L(s).arrive, 'glide');
    assert.deepEqual(all(s, 'carvings').map((c) => [c.x, c.warn]), [[M.tree.x, 'sit']]);
    const way = [M.read.x, M.tree.x, M.shy[0], M.shy[3], M.hops[0], M.dip[0], M.steps[0], M.steps[1], M.rug.x, M.stumps.road.x, M.stumps.vine.x, M.old.x, M.bed.x, M.ponds[0].x0, M.ponds[1].x0, M.trolleys[0].x0, M.trolleys[1].x0, M.trolleys[2].x0, M.evening.x, M.dusk, M.stumps.dusk.x, M.exit.x, M.table.x];
    for (let i = 1; i < way.length; i++) assert.ok(way[i] > way[i - 1], `${s}: place ${i} at ${way[i]} is not past ${way[i - 1]}`);
    // (he reads the carving from a root over the tree's own ground, and over the meadow he came from)
    assert.ok(M.read.y < M.tree.y && M.read.y < Y51.land, `${s}: read from above`);
    // (the first soft thing on the road comes after the hops on hard ones; the second and third stumps are off the road, over it)
    assert.ok(M.stumps.vine.y < roadY(s, M.stumps.vine.x) - 200 && all(s, 'climbs').some((c) => c.top === M.stumps.vine.y), `${s}: the second stump up a vine`);
    assert.ok(M.stumps.dusk.y < roadY(s, M.stumps.dusk.x) - 100, `${s}: the third stump over the road`);
    // (the second pond's bank is higher than the road it is left from; the two trolleys' terraces step down; a bough goes over the first)
    assert.ok(M.ponds[1].far < M.ponds[1].y && M.ponds[0].far === M.ponds[0].y, `${s}: the second pond lifts`);
    assert.equal(M.trolleys[2].y - M.trolleys[1].y, 30, `${s}: the trolleys step down`);
    assert.ok(M.over[0] < M.trolleys[0].x0 - 180 && M.over[1] > M.trolleys[0].x1 + 180, `${s}: the bough over the first trolley`);
    // (a child who waits sees it: a whole stretch, home included, on an upright screen from the bark beside it)
    for (const t of M.trolleys) assert.ok(t.x1 - t.x0 <= 300, `${s}: a stretch of ${t.x1 - t.x0} px`);
    // (he ends on the broad stump, the table past it)
    assert.ok(M.exit.y === M.end[2] && M.exit.x > M.end[0] && M.exit.x < M.end[1] && M.table.x > M.end[1] && M.table.x - M.exit.x < 200, `${s}: the end`);
  }
});

test('the ground (the lead, 12-22): never flat with one road for more than 900 px past the landing, under 35% of the way on one height with one road; the stairs of evening only go down, no two in a row the same length', () => {
  for (const s of SETTINGS) {
    const M = MARKS_51[s];
    const share = new Map<number, number>();
    let run = 0, last = NaN;
    for (let x = 0; x < M.exit.x; x += 10) {
      const here = over(s, x);
      if (here.length !== 1) { run = 0; last = NaN; continue; }
      const y = here[0].y;
      share.set(y, (share.get(y) ?? 0) + 10);
      run = y === last ? run + 10 : 0;
      last = y;
      if (x > 1300) assert.ok(run <= 900, `${s}: flat with one road for ${run} px, up to x ${x}`);
    }
    for (const [y, px] of share) assert.ok(px < 0.35 * M.exit.x, `${s}: ${px} px at y ${y}`);
    assert.ok(M.stairs.length >= 12 && M.stairs[0].y > M.evening.y, `${s}: the stairs`);
    for (let i = 1; i < M.stairs.length; i++) assert.ok(M.stairs[i].y > M.stairs[i - 1].y && M.stairs[i].x - M.stairs[i - 1].x !== (M.stairs[i - 1].x - (M.stairs[i - 2]?.x ?? 0)), `${s}: stair ${i}`);
  }
});

test('gold to dusk: gold from the first step, dusk on the stairs of evening, and the firefly not before it', () => {
  for (const s of SETTINGS) {
    const M = MARKS_51[s];
    assert.deepEqual(L(s).light, [{ x: 0, mood: 'gold' }, { x: M.dusk, mood: 'dusk' }]);
    assert.ok(M.dusk > M.stairs[0].x && M.dusk < M.stairs[4].x);
    assert.deepEqual(L(s).beats.filter((b) => b.firefly).map((b) => b.firefly), [{ x: M.dusk, when: 'light:dusk' }]);
  }
});

test('nothing on it costs a heart: no creature, no wind, no rock, every pond a teaching pool; no floor under the water line; no soft ground on the road but the rugs he hops', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s) as unknown as { enemies: unknown[]; zones?: unknown[]; platforms: Array<{ x: number; y: number; width: number; soft?: boolean; type: string }>; proto: { w4?: unknown; cast?: unknown } };
    assert.equal(st.enemies.length, 0);
    assert.equal((st.zones ?? []).length, 0);
    assert.ok(!st.proto.w4 && !st.proto.cast);
    const M = MARKS_51[s];
    assert.deepEqual(all(s, 'softWater').map((w) => [w.x0, w.x1]), M.ponds.map((p) => [p.x0, p.x1]), `${s}: each pond a teaching pool`);
    // (every gap in the ground is a pond: no other water, no pit)
    const ground = all(s, 'floors').filter((q) => !q.thin).sort((a, b) => a.x0 - b.x0);
    for (let i = 1, x = ground[0].x1; i < ground.length; i++) {
      if (ground[i].x0 > x) assert.ok(M.ponds.some((p) => p.x0 === x && p.x1 === ground[i].x0), `${s}: a gap at ${x}..${ground[i].x0} that is no pond`);
      x = Math.max(x, ground[i].x1);
    }
    // (a floor under the ponds' water line would be water to the engine: 12-22, two runs lost a life in a dip laid at 1035)
    for (const q of all(s, 'floors')) assert.ok(q.y <= Y51.water, `${s}: a floor at ${q.y}, under the water`);
    // (soft: the rugs he hops, the trolleys' seats, and the beds down beside the way, each under a bark road that needs neither)
    assert.deepEqual(all(s, 'softBeds').map((b) => [b.kind, b.x, b.floor]), [['mossBed', M.moss.x, M.dip[2]], ['bolster', M.bed.x, M.hollow[2]]]);
    for (const b of [M.moss, M.bed]) assert.ok(over(s, b.x).some((q) => q.thin && q.y < b.y - 140), `${s}: no bark road over the bed at ${b.x}`);
    assert.ok(all(s, 'props').filter((p) => p.kind === 'rug').length === 3 && !all(s, 'floors').some((q) => q.soft));
    assert.ok(HOP_PROP.rug.w < 180, 'a rug is under one plain jump long');
  }
});

/**
 * a player with ONE jump: he holds right, gives one full jump at a face or a prop ahead and at the end of his floor, and climbs a vine that
 * stands against a wall one jump cannot climb. Returns the run at the shrine (or where it stopped)
 */
function oneJump(s: Setting): { sim: RealPlay; reached: boolean; doubles: number } {
  const sim = new RealPlay('5-1', 1);
  sim.safe = false;
  const M = MARKS_51[s];
  let hold = 0, doubles = 0;
  for (let i = 0; i < 30 * 400 && sim.p.x < M.exit.x - 30; i++) {
    const p = sim.p;
    if (p.climbing) { sim.frame({ up: true }); continue; }
    const vine = sim.vines.find((v) => Math.abs(v.x - p.x) < 16 && Math.abs(v.bottomY - p.y) < 4 && sim.platforms.some((q) => q.height > 60 && Math.abs(q.x - v.x - 24) < 2 && q.y < p.y - 120));
    if (vine && p.grounded) { sim.frame({ up: true, press: true, jump: true }); continue; }
    const face = sim.platforms.some((q) => !q.broken && q.type === 'solid' && q.x - p.x > 0 && q.x - p.x < 62 && q.y < p.y - 20 && q.y >= p.y - JUMP_RISE && q.y + q.height > p.y - 4);
    const floor = sim.platforms.some((q) => !q.broken && Math.abs(q.y - p.y) < 3 && q.x <= p.x + 14 && q.x + q.width >= p.x + 14);
    const press = p.grounded && hold <= 0 && (face || !floor);
    if (press) hold = 9;
    sim.frame({ right: true, press, jump: hold > 0 });
    hold--;
    if (sim.p.isDoubleJumping) doubles++;
  }
  return { sim, reached: sim.p.x >= M.exit.x - 40, doubles };
}

test('played: one plain jump at a time takes him from the glide to the shrine on both settings, no second jump, no heart lost; every line is said once, in order, each before the thing after it', () => {
  for (const s of SETTINGS) played(s, () => {
    const { sim, reached, doubles } = oneJump(s);
    assert.ok(reached, `${s}: stopped at x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)}`);
    assert.equal(doubles, 0);
    assert.equal((sim.e as unknown as { statHeartsLost: number }).statHeartsLost, 0, `${s}: a heart lost`);
    assert.equal(sim.p.hp, sim.p.maxHp);
    const M = MARKS_51[s];
    const road: string[] = Object.values(WORDS);
    assert.deepEqual(sim.said.map((q) => q.text).filter((t) => road.includes(t)), road, `${s}: the level's lines`);
    const at = (t: string) => { const q = sim.said.filter((z) => z.text === t); assert.equal(q.length, 1, `${s}: '${t}' said ${q.length} times`); return q[0].x; };
    // (the pieces' own lines, each before its thing is within reach; the first screen's line only once he has landed)
    assert.ok(at(WORDS.land) >= 300, `${s}: spoken before he landed`);
    assert.ok(at(W5_TEACH.stump) < M.stumps.road.x - 300);
    assert.ok(at(W5_TEACH.bloom) < M.ponds[0].x0 - 100);
    assert.ok(at(W5_TEACH.trolley) < M.trolleys[0].x1 && at(W5_TEACH.trolley) > M.ponds[1].x1);
    assert.ok(at(WORDS.shy) <= M.shy[0] && at(WORDS.two) < M.trolleys[1].x0 && at(WORDS.two) > M.trolleys[0].x1);
    assert.ok(at(WORDS.light) >= M.dusk && at(WORDS.endDot) < M.end[0]);
    // (the bonus things he strolled past cost nothing: nobody sat him)
    assert.equal(sim.e.w5.held, false);
  });
});

test("the soft bed beside the way: over the gap he never touches it; dropped in, he lands on bark, his eyes droop on the bolster and Dot says the rule before he can sit; stopped, he sits; he steps out at the far end", () => {
  for (const s of SETTINGS) played(s, () => {
    const M = MARKS_51[s];
    const [x0, , low] = M.hollow;
    // (the gap is one plain jump wide, and right under it is bark)
    const bough = all(s, 'floors').find((q) => q.thin && q.x0 > x0 && q.x0 < x0 + 200)!;
    assert.ok(bough.x0 - x0 <= 130, `${s}: the gap ${bough.x0 - x0}`);
    assert.ok(bough.x0 <= M.bed.x - 140, `${s}: the landing under the gap is on the bolster`);
    const sim = new RealPlay('5-1', 1);
    sim.safe = false;
    sim.stand(x0 + 50, low);
    for (let i = 0; i < 60 && sim.p.x < M.bed.x - 40; i++) sim.frame({ right: true, press: i === 8, jump: i >= 8 && i < 16 });
    let told = -1, sat = -1;
    for (let i = 0; i < 60; i++) {
      sim.frame();
      if (told < 0 && sim.said.some((q) => q.text === W5_TEACH.soft)) told = sim.t;
      if (sat < 0 && sim.e.w5.held) sat = sim.t;
    }
    assert.ok(told > 0 && sat > 0 && told <= sat, `${s}: told ${told}, sat ${sat}`);
    assert.equal(sim.p.hp, sim.p.maxHp, `${s}: sitting costs no heart`);
    // (free again: a wiggle on Normal, by himself on Easy; then on over it and up the two steps, one plain jump each)
    for (let k = 0; k < 200 && sim.e.w5.held; k++) sim.frame(s === 'easy' ? {} : k % 6 < 3 ? { left: true } : { right: true });
    assert.equal(sim.e.w5.held, false, `${s}: still held`);
    let hold = 0;
    for (let i = 0; i < 30 * 12 && !(sim.p.grounded && sim.p.y < low - 180); i++) {
      const p = sim.p;
      const face = sim.platforms.some((q) => q.type === 'solid' && q.height > 30 && q.x - p.x > -4 && q.x - p.x < 62 && q.y < p.y - 20 && q.y > p.y - JUMP_RISE);
      const press = p.grounded && hold <= 0 && face;
      if (press) hold = 9;
      sim.frame({ right: true, press, jump: hold > 0 });
      hold--;
      assert.ok(!sim.p.isDoubleJumping);
    }
    assert.ok(sim.p.y < low - 180, `${s}: never stepped out (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`);
  });
});

test('stand to find: each of the three stumps gives up its petal to a player who stands still by it; the road goes on without any of them', () => {
  for (const s of SETTINGS) played(s, () => {
    const st = generateStage(cfg(), s) as unknown as { proto: { w5: W5Extras } };
    const stumps = (st.proto.w5 as unknown as { stumps: Array<{ x: number; y: number; id: string; petalId: number }> }).stumps;
    assert.deepEqual(stumps.map((q) => q.id), ['road', 'vine', 'dusk']);
    for (const q of stumps) {
      const sim = new RealPlay('5-1', 1);
      sim.stand(q.x - STUMP.reach + 10, q.y);
      sim.frame({ right: true });
      const petal = () => sim.collectibles.find((c) => c.id === q.petalId)!;
      assert.ok(!petal().collected, `${s}: '${q.id}': its petal was his before he stood still`);
      sim.wait(2.5);
      for (let i = 0; i < 24; i++) sim.frame({ right: i < 14, left: i >= 14 });
      assert.ok(petal().collected, `${s}: the '${q.id}' stump's petal`);
    }
  });
});

test('flags: at most 2,260 px apart, the last within 2,000 of the shrine, one within 700 px before the second pond; a trail of 90 to 130 petals', () => {
  for (const s of SETTINGS) {
    const M = MARKS_51[s];
    let prev = 0;
    for (const q of M.flags) { assert.ok(q.x - prev <= 2260, `${s}: ${prev} -> ${q.x}`); prev = q.x; }
    assert.ok(M.exit.x - prev < 2000);
    const mid = M.ponds[1].x0 + 170;
    assert.ok(M.flags.some((q) => q.x < mid && mid - q.x <= 700), `${s}: no flag near the second pond`);
    const n = all(s, 'petals').reduce((t, p) => t + p.n, 0);
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
  }
});

test('Easy is never harder: the same road, flags, stumps and ponds; fewer props, more bark at the trolleys\' ends, a heart by every flag', () => {
  const n = L('normal'), e = L('easy');
  assert.deepEqual([e.width, e.exit], [n.width, n.exit]);
  for (const k of ['floors', 'flags', 'climbs', 'stumps', 'blooms', 'softWater', 'softBeds', 'says', 'shyOrchids'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  const key = (p: { kind: string; x: number }) => `${p.kind}@${p.x}`;
  const np = all('normal', 'props').map(key), ep = all('easy', 'props').map(key);
  assert.ok(ep.length < np.length && ep.every((q) => np.includes(q)));
  const nt = all('normal', 'trolleys'), et = all('easy', 'trolleys');
  assert.equal(et.length, nt.length);
  nt.forEach((t, i) => assert.ok(et[i].x0 > t.x0 && et[i].x1 < t.x1 && et[i].x1 - et[i].x0 >= TROLLEY.minStretch));
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => h.floor === f.floor && Math.abs(h.x - f.x) <= 100), `a heart by the flag at ${f.x}`);
  assert.ok(all('easy', 'hearts').length >= all('normal', 'hearts').length);
});

test("the game's own checks pass on both settings: the level check, and every petal kept by the petal rules", () => {
  for (const s of SETTINGS) {
    let st = withGoals(generateStage(cfg(), s));
    if (s === 'easy') st = easyStage(st);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 3).join('; ')}`);
    assert.deepEqual(pickupCheck(st), [], s);
  }
});
