import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import { BONUS_FIND, FINDS, FIND_BY_ID, FIND_STAGE, FIND_STAGE_IN, allFound, findForStage, findStage, parseFinds, stageFinds, withFind, type FindKind } from './finds.ts';
import type { PatienceSpot } from './patience.ts';
import { PLAIN_FINDS } from './plainFindArt.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { validateStage } from './levelCheck.ts';
import { plainFindFaults, type PlainStage } from './plainFindRule.ts';
import { BAY, type DugHall } from './dugHall.ts';
import { mudDug } from './softMud.ts';
import { swimsTo } from './swimsTo.ts';
import { stageAt } from './tide.ts';
import { crestsOf } from './swoop.ts';
import { flownFaults } from './swoopShadow.ts';

const levels = generateAllLevels();

test('every find is well formed', () => {
  assert.equal(new Set(FINDS.map((f) => f.id)).size, FINDS.length, 'ids are unique');
  for (const f of FINDS) {
    assert.equal(f.id, `w${f.world}_${f.kind}`, `${f.id} is named for its world and kind`);
    assert.ok(f.world >= 1 && f.world <= 10);
    assert.ok(f.pages.length >= 1, `${f.id} has a page`);
    assert.ok(f.title.length > 0 && f.hint.length > 0);
    if (f.kind === 'book') for (const p of f.pages) assert.ok(p.photo && p.caption, `${f.id}: every book page has a photo and a caption`);
    if (f.kind === 'keepsake') assert.ok(f.icon, `${f.id} has an icon`);
    if (f.kind === 'note') assert.ok(f.paper, `${f.id} has a paper`);
  }
});

test('finds never share a stage with a boss or the Thorn Gate', () => {
  for (const mini of Object.values(FIND_STAGE)) {
    assert.ok(mini >= 1 && mini <= 9, 'not the boss stage');
    assert.notEqual(mini, 7, 'stage 7 hides the Thorn Gate in World 7');
  }
  assert.equal(new Set(Object.values(FIND_STAGE)).size, Object.keys(FIND_STAGE).length, 'a different stage for each kind');
  for (const [w, kinds] of Object.entries(FIND_STAGE_IN)) {
    const at = Object.keys(FIND_STAGE).map((k) => findStage(Number(w), k as FindKind));
    assert.equal(new Set(at).size, at.length, `world ${w}: a different stage for each kind`);
    // (the Thorn Gate is World 7's stage 7 and no other world's: World 5's note is on 5-7, the lead's ruling 12-22. The bear lies in 7-7 beside it by the lead's ruling, 12-24: the gate
    //  stands early on the walk to room 2, the bear on its shelf at the rest, so neither is taken for the other)
    for (const [k, m] of Object.entries(kinds)) assert.ok(m! >= 1 && m! <= 9 && (!(Number(w) === 7 && m === 7) || k === 'keepsake'), `world ${w}: not the boss or the Thorn Gate`);
  }
});

test('each find sits in its own stage, on ground the player can reach, clear of the start and exit', () => {
  for (const l of levels) {
    const expected = findForStage(l.worldIndex, l.miniIndex);
    const stage = generateStage(l);
    // (every find the stage lays, from every source: a find to touch, or a patience spot that gives it as it opens, finds.ts stageFinds)
    const here = stageFinds(stage);
    if (!expected) {
      assert.equal(here.length, 0, `${l.id} should hide nothing`);
      continue;
    }
    assert.equal(here.length, 1, `${l.id} hides exactly one find`);
    const f = here[0];
    assert.equal(f.findId, expected.id);
    const res = validateStage(stage);
    assert.equal(res.ok, true, `${l.id} still passes the validator: ${res.errors.slice(0, 2).join('; ')}`);
    if (f.spot !== undefined) {
      // given by a patience spot (lay.ts PatienceRow.find): a note, given by a bud with its words as Dot reads them (no bell to touch,
      // so no fern hides it), its pad on ground the player can reach, clear of the start and exit like any find
      const q = (stage as unknown as { proto: { w4: { patience: PatienceSpot[] } } }).proto.w4.patience[f.spot];
      assert.equal(expected.kind, 'note', `${l.id}: only a note is given by a spot`);
      assert.ok(q.kind === 'bud' && q.say, `${l.id}: a bud with its words gives it`);
      assert.ok(q.platformId !== undefined && res.reachableIds.includes(q.platformId), `${l.id}: the bud's pad is reachable`);
      const mid = (q.x0 + q.x1) / 2;
      assert.ok(Math.abs(mid - stage.spawnX) > 320 && Math.abs(mid - stage.exitTotemX) > 320, `${l.id}: away from the start and the exit`);
      continue;
    }
    const c = f.c!;
    // (or it lies in plain sight as itself, with a picture of its own: plainFindArt.ts, the lead, 12-23)
    const plain = (c as { plain?: boolean }).plain === true;
    if (plain) assert.ok(PLAIN_FINDS[expected.id], `${l.id}: in plain sight, so it needs a picture of its own`);
    // (or it lies in the rock of a hall he digs, and is there only for him who dug to it: 7-6's ribbon, the lead's ruling, 12-24, 'best where only a digger finds it'. No floor to ask for: where it
    //  comes to lie is his own doing. That he sees it in the picture, may leave it, digs to it, fetches it and gets out, by touch, on both settings: dugFinds.test.ts)
    if (plain && c.hidden) {
      const halls = (stage as unknown as { dug?: DugHall[] }).dug ?? [], own = halls.filter((h) => h.falls?.prize === expected.id);
      assert.deepEqual([own.length, own[0]?.finds?.at(-1)], [1, (c as { id: number }).id], `${l.id}: one hall of the stage has it in its rock`);
      assert.ok(own[0].x0 > stage.spawnX + 320 && own[0].x0 + 9 * BAY.w < stage.exitTotemX - 320, `${l.id}: away from the start and the exit`);
      continue;
    }
    const inWater = !!stage.openWater?.some((w) => c.x > w.x0 && c.x < w.x1 && c.y > w.y && c.y < w.bed);
    // (on dry ground, the lead's second ruling of 12-23, 6-5's rattle: every rule below but the fern's)
    if (plain && inWater) {
      // (A RULE ADDED FOR ONE FIND, the lead's design ruling, 12-23: 6-6's feather lies in plain sight, for there the danger hides it and not a fern. It proves more
      //  than a ferned one, on both settings: plainFindRule.ts. That it is fetched from the flag and brought to the light is played in directLevel66.test.ts)
      for (const s of ['normal', 'easy'] as const) {
        const st = generateStage(l, s), own = stageFinds(st)[0].c!;
        assert.equal(own.hidden, false, `${l.id} ${s}: no fern, and none said`);
        assert.deepEqual(plainFindFaults(st as unknown as PlainStage, own, s === 'easy'), [], `${l.id} ${s}`);
      }
      continue;
    }
    // (or it hangs on a dead top over a wood he flies across: 8-6's map, the lead's ruling, 12-25, 'it hangs caught on the dead top … where he lands and looks around'. No floor: the level check flies
    //  him up there by the level's own rules, swoopView.ts, and `res` above is that check; that landing there gives it him is directLevel86.test.ts's)
    const tops = plain && stage.swoop ? crestsOf(stage.swoop).filter((q) => q.holds === expected.id) : [];
    if (tops.length) {
      const m = { x: tops[0].x + tops[0].mast![0], y: tops[0].y - tops[0].mast![1] };
      assert.ok(tops.length === 1 && Math.abs(c.x - m.x) < 60 && Math.abs(c.y - m.y) < 80, `${l.id}: it hangs by the place where he lands`);
      assert.deepEqual(flownFaults(stage.swoop!), [], `${l.id}: he gets up there`);
      assert.ok(m.x - stage.spawnX > 320 && stage.exitTotemX - m.x > 320, `${l.id}: away from the start and the exit`);
      continue;
    }
    assert.equal(c.hidden, !plain && expected.kind !== 'note' && expected.kind !== 'snail', `${l.id}: a fern hides it, unless it is a note, the snail or in plain sight`);
    const plat = stage.platforms.find((p) => p.type === 'solid' && c.x >= p.x && c.x <= p.x + p.width && Math.abs(p.y - (c.y + 26)) < 1);
    assert.ok(plat, `${l.id}: the find stands on a solid platform`);
    // (or he swims to it, once all that opens its water is done: 6-7's letter lies at the bottom of the mill's pool, and directLevel67.test.ts has him fetch it. The check's floors are
    //  those he stands on, never a bed)
    const swum = plat!.bed && swimsTo(stageAt(mudDug(stage), () => true))(c.x, c.y);
    assert.ok(res.reachableIds.includes(plat!.id) || swum, `${l.id}: the platform is reachable`);
    // (320 px away, whichever way: in a tower the door stands straight over what lies far below it, 7-8's album; the lead, 12-24)
    assert.ok(Math.hypot(c.x - stage.spawnX, c.y - stage.spawnY) > 320 && Math.hypot(c.x - stage.exitTotemX, c.y - stage.exitTotemY) > 320, `${l.id}: away from the start and the exit`);
  }
});

test('random layouts still place the find almost every time and stay beatable', () => {
  const sample = levels.filter((l) => findForStage(l.worldIndex, l.miniIndex)).filter((_, i) => i % 3 === 0);
  let placed = 0;
  try {
    for (const l of sample) {
      setLayoutVariant(11);
      const stage = generateStage(l);
      assert.equal(validateStage(stage).ok, true, l.id);
      if (stageFinds(stage).length) placed++;
    }
  } finally {
    setLayoutVariant(null);
  }
  assert.ok(placed >= sample.length * 0.9, `placed ${placed} of ${sample.length}`);
});

test("a stage's finds come from every source the engine lays one: a find to touch, and a patience spot that gives one (stageFinds)", () => {
  const bell = { type: 'find', findId: 'w1_note' };
  const st = { collectibles: [{ type: 'seed' }, bell], proto: { w4: { patience: [{ kind: 'bud' }, { kind: 'bud', find: 'w4_note' }] } } };
  assert.deepEqual(stageFinds(st), [{ findId: 'w1_note', c: bell }, { findId: 'w4_note', spot: 1 }]);
  assert.deepEqual(stageFinds({ collectibles: [{ type: 'seed' }] }), [], 'none: no find, no World 4 pieces');
});

test('what has been found is read back safely', () => {
  assert.deepEqual(parseFinds(null), []);
  assert.deepEqual(parseFinds('not json'), []);
  assert.deepEqual(parseFinds(JSON.stringify({ v: 2, found: ['w1_note'] })), []);
  assert.deepEqual(parseFinds(JSON.stringify({ v: 1, found: ['w1_note', 'w1_note', 'nope', 7] })), ['w1_note']);
  assert.deepEqual(withFind([], 'w1_book'), ['w1_book']);
  assert.deepEqual(withFind(['w1_book'], 'w1_book'), ['w1_book']);
  assert.deepEqual(withFind([], 'nope'), []);
  assert.ok(FIND_BY_ID['w2_keepsake']);
});

test('the bonus token opens only when all 30 are found, and is never stored or hidden in a stage', () => {
  assert.equal(FINDS.length, 30);
  assert.equal(allFound([]), false);
  assert.equal(allFound(FINDS.slice(1).map((f) => f.id)), false);
  assert.equal(allFound(FINDS.map((f) => f.id)), true);
  assert.equal(FIND_BY_ID[BONUS_FIND.id], BONUS_FIND, 'the reader can look it up');
  assert.equal(FINDS.some((f) => f.id === BONUS_FIND.id), false, 'it is not one of the hidden finds');
  assert.deepEqual(withFind([], BONUS_FIND.id), [], 'it is never added to the found list');
  assert.deepEqual(parseFinds(JSON.stringify({ v: 1, found: [BONUS_FIND.id, 'w1_note'] })), ['w1_note']);
  for (let w = 1; w <= 10; w++) for (let m = 1; m <= 10; m++) assert.notEqual(findForStage(w, m)?.id, BONUS_FIND.id);
});

test('exactly four finds in the whole game lie in plain sight by the mark, each by a ruling of the lead\'s: 6-5\'s rattle, 6-6\'s feather, 7-7\'s bear and 8-6\'s map (12-25). The next one needs a ruling of its own', () => {
  for (const s of ['normal', 'easy'] as const) {
    const marked = levels.flatMap((l) => stageFinds(generateStage(l, s)).filter((f) => { const c = f.c as { plain?: true; hidden?: boolean } | undefined; return c?.plain && !c.hidden /* (in a hall's rock is not in plain sight) */; }).map((f) => `${l.id} ${f.findId}`));
    assert.deepEqual(marked, ['6-5 w6_keepsake', '6-6 w6_pocket', '7-7 w7_keepsake', '8-6 w8_pocket'], s);
  }
});

test('planted: the mark on a find on dry ground, in lit water, too far from the light, out of sight, or by the door is refused, each for its own reason', () => {
  for (const s of ['normal', 'easy'] as const) {
    const easy = s === 'easy', st = generateStage(levels.find((l) => l.id === '6-6' && !l.secret)!, s) as unknown as PlainStage, c = stageFinds(st as never)[0].c! as unknown as { x: number; y: number };
    const w = st.openWater!.find((q) => c.x > q.x0 && c.x < q.x1)!, faults = (at: { x: number; y: number }, on: PlainStage = st) => plainFindFaults(on, at, easy);
    assert.deepEqual(faults(c), [], s);
    const one = (bad: string[], why: RegExp, what: string) => { assert.ok(bad.some((q) => why.test(q)), `${s}: ${what}: ${bad.join('; ') || 'nothing said'}`); };
    one(faults({ x: c.x, y: w.y - 40 }), /not under water/, 'over the water');
    one(faults({ x: st.spawnX + 600, y: 740 }), /not under water/, 'on dry ground');
    one(faults({ x: w.lights![0].x, y: c.y }), /nothing endangers him/, 'in the light');
    one(faults(c, { ...st, openWater: st.openWater!.map((q) => (q === w ? { ...q, kind: 'clear' as const, lights: undefined } : q)) }), /nothing endangers him/, 'in clear water');
    one(faults(c, { ...st, openWater: st.openWater!.map((q) => (q === w ? { ...q, lights: [{ ...q.lights![0], r: 200 }] } : q)) }), /from the light and back/, 'far from the light');
    one(faults(c, { ...st, openWater: st.openWater!.map((q) => (q === w ? { ...q, lights: [] } : q)) }), /for ever/, 'with no light at all');
    one(faults(c, { ...st, platforms: [] }), /does not see it/, 'with nowhere to see it from');
    one(faults({ x: c.x, y: w.bed - 4 }), /does not see it/, 'on the bed');
    one(faults(c, { ...st, exitTotemX: c.x + 200 }), /start or the exit/, 'by the door');
  }
});
