/** 9-2 in its place (direct/level92.ts): that it is the painted level and nothing else, its words, its note off the shortest way, the balcony its line belongs to, and that the level check knows the way up. How it plays: riseHeat.test.ts, riseRooms.test.ts (ENG-W5G) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { handRun } from '../../tools/inspect/wayHands.ts';
import { layout92, LEVEL_92, WORDS_92 } from './direct/level92.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { risePaintLayout } from './direct/riseHarness.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { DOT_HINTS } from './finds.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { seenAfter } from './pieces/index.ts';
import type { RisePiece } from './pieces/risePiece.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { RISE, riseYs, type RiseRow } from './riseHeat.ts';
import { risePetals, riseRides } from './riseReach.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { generateStage } from './stageGenerator.ts';
import type { StagePiece } from './stagePiece.types.ts';
import { stageLine } from './wayside.ts';

const ID = '9-2', SETS = ['normal', 'easy'] as const, words = (s: string) => s.split(/[\s\u00a0]+/).length;
const rowOf = (s: 'normal' | 'easy') => LEVEL_92.layouts[0][s].beats[0].rises![0];
for (const s of SETS) test(`${s}: the level is the painted one, whole, with no gray left and nobody of the old climb in it; the level check has nothing against it`, () => {
  assert.equal(DIRECT_LEVELS[ID], LEVEL_92);
  const st = generateStage(levelConfig(ID), s), v = validateStage(st); assert.equal(st.gray, undefined); assert.equal(st.rises?.length, 1); assert.deepEqual([st.enemies.length, st.vines.length], [0, 0]); assert.deepEqual(v.errors, []);
  assert.deepEqual(st.collectibles.map((q) => q.findId ?? q.type).sort(), ['exit_totem', 'w9_note']);
  const l = LEVEL_92.layouts[0][s], own = { ...l, beats: l.beats.map(({ finds: _f, says: _s, ...b }) => b) }; assert.deepEqual(JSON.parse(JSON.stringify(own)), JSON.parse(JSON.stringify(risePaintLayout('level', s))));
});
test('its words: the card, the goal, the map, the sky; Dot has two lines and both stand in her list to the letter', () => {
  const c = levelConfig(ID); assert.deepEqual([c.objectiveType, c.travel, c.description, c.map?.word], ['sprint', 'up', WORDS_92.goal, 'Hole by hole']); assert.equal(goalInfo(c).line, `This stage: ${WORDS_92.end}`); assert.equal(stageBackdropStem(ID), 'w9noon');
  assert.ok(words(WORDS_92.dot) <= 8 && words(WORDS_92.rest) <= 12); assert.equal(stageLine(9, 2)!.text, WORDS_92.rest); assert.deepEqual(DOT_LINES.filter((q) => q[1] === ID).map((q) => q[4]), [WORDS_92.dot, WORDS_92.rest]);
});
test("her line about the oven belongs to the balcony: every floor out there lies in its place, both settings, and nothing of the shaft's inside", () => {
  const at = stageLine(9, 2)!.at as { x0: number; x1: number; y0: number; y1: number };
  for (const s of SETS) {
    const row = rowOf(s), ys = riseYs(row), out = LEVEL_92.layouts[0][s].beats[0].floors!.filter((q) => q.x1 < row.x && q.y <= ys[row.rest!] && q.y >= ys[row.rest!] - 90); assert.equal(out.length, 3, 'the balcony and its two stairs');
    for (const q of out) assert.ok(q.y >= at.y0 && q.y <= at.y1 && Math.min(q.x1, at.x1) - Math.max(q.x0, at.x0) > 50, JSON.stringify(q)); assert.ok(at.x1 < row.x && at.y1 === ys[row.rest!] && at.y0 === ys[row.rest!] - 90);
  }
});
/** a play in its place, that he stands on floor f at x in, as if he had come there */
const open = (s: 'normal' | 'easy', f: number, x: number) => { setDifficulty(s); const r = new RealPlay(ID, 1), R = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'rise') as unknown as RisePiece; for (let k = 0; k < 10; k++) r.frame({}); Object.assign(r.p, { x, y: R.ys[f], vx: 0, vy: 0, grounded: true }); for (let k = 0; k < 6; k++) r.frame({}); return { r, R, got: () => !(r.e as unknown as { collectibles: Array<{ findId?: string; collected?: boolean }> }).collectibles.some((q) => q.findId === 'w9_note' && !q.collected) }; };
test("World 9's note lies under the ocelot's window: he walks to it on the floor there and has it by touching it, no heart lost, and may stand by it as long as he likes and still gets on", () => {
  for (const s of SETS) {
    const row = rowOf(s), F = row.seat! - 1, note = LEVEL_92.layouts[0][s].beats[0].finds![0]; assert.equal(note.floor, riseYs(row)[F]); assert.equal(seenAfter((new RealPlay(ID, 1).e as unknown as { pieces: StagePiece[] }).pieces), 'world', 'and is drawn over the wall behind it'); assert.ok(/^tp+$/.test(row.floors[F - 1].cells), 'the only way through that floor is at its left end'); assert.ok(note.x > row.x + RISE.w + 60 && note.x < row.x + 2 * RISE.w - 30, 'and the note stands off it, on black rock, clear of where the shadow falls');
    const { r, R, got } = open(s, F, row.x + 70), hp = r.p.hp; assert.ok(!got(), 'from where he comes up he has to walk to it');
    for (let k = 0; k < 30 * 5 && !got(); k++) r.frame({ right: true }); assert.ok(got(), s); assert.equal(R.at, F);
    for (let k = 0; k < 30 * 20; k++) r.frame({}); assert.equal(r.p.hp, hp); assert.ok(R.at === F || R.at === F - 1, `after 20 s by it he is on floor ${R.at}`);
    // (nobody is shut in there: he walks to and fro, hops, and is down again under it, where the line begins)
    let low = R.at; for (let k = 0; k < 30 * 30 && low === F; k++) { r.frame({ left: k % 120 < 60, right: k % 120 >= 60, jump: k % 40 < 4, press: k % 40 === 0 }); low = Math.min(low, R.at); } assert.ok(low < F, 'and on: down to the line');
  }
  setDifficulty('normal');
});
test('it is off the shortest way: a sure hand goes from the start to the door, both settings, and never has it; and its hint says where, not what to do', () => {
  for (const s of SETS) { let has = false; const q = handRun(ID, s, 'quick', 1, (r) => { has ||= !(r.e as unknown as { collectibles: Array<{ findId?: string; collected?: boolean }> }).collectibles.some((c) => c.findId === 'w9_note' && !c.collected); }); assert.ok(q.out, q.at); assert.equal(q.hearts, 0); assert.equal(has, false); }
  assert.match(DOT_HINTS.w9_note, /^Rising Heat\. .*window/); setDifficulty('normal');
});
test("Dot's line is said to whoever stands where he came in, both settings, once he has arrived; and not to one who has made his hole first (it was laid, and never said: the toy page has a line of its own)", () => {
  type Said = { proto: { hints: Array<{ text: string; shown?: boolean }> }; arriving: unknown; pieceHost: { moment(n: string): void } };
  for (const s of SETS) for (const first of [false, true]) { setDifficulty(s); const r = new RealPlay(ID, 1), e = r.e as unknown as Said, line = e.proto.hints.find((q) => q.text === WORDS_92.dot)!; if (first) e.pieceHost.moment('rise:hole'); for (let k = 0; k < 300 && (e.arriving || k < 30); k++) r.frame({}); assert.equal(!!line.shown, !first, `${s}, ${first ? 'his hole first' : 'he stands'}`); }
  setDifficulty('normal');
  const say = layout92('normal').beats[0].says![0]; assert.equal(say.text, WORDS_92.dot); assert.equal(say.unless, 'rise:hole'); assert.ok(say.x <= LEVEL_92.layouts[0].normal.spawn.x);
});
test('planted: the way up is the row\'s: a floor of plain rock, or a high roof with no line under it, leads nowhere, and the level check says so', () => {
  const st = generateStage(levelConfig(ID), 'normal'), laid = st.rises![0], ground = st.platforms, up = (row: RiseRow) => riseRides([{ ...laid, row }], ground), high = (id: number) => ground.find((q) => q.id === id)!.y, has = (all: Array<[number, number]>, f: number) => all.some(([a, to]) => high(to) < high(a) && laid.ids[f - 1].some((q) => q.mid === to));
  assert.ok(has(up(laid.row), 2) && has(up(laid.row), 3));
  const but = (f: number, cells: string): RiseRow => ({ ...laid.row, floors: laid.row.floors.map((q, i) => (i === f - 1 ? { ...q, cells } : q)) });
  assert.ok(!has(up(but(2, 'ppp')), 3), 'no line, no throw'); assert.ok(validateStage({ ...st, rises: [{ ...laid, row: but(2, 'ppp') }] } as typeof st).errors.some((q) => /exit/.test(q)), 'and the door is out of reach');
});
test('its petals: a sure hand meets one in every chimney the row promises them in', () => {
  for (const s of SETS) { const had = new Set<number>(); handRun(ID, s, 'quick', 1, (r) => { for (const q of (r.e as unknown as { pieces: Array<{ kind: string; log?: Array<{ what: string; f: number }> }> }).pieces.find((k) => k.kind === 'rise')!.log!.slice(-9)) if (q.what === 'petal') had.add(q.f); });
    const row = rowOf(s), sure = new Set(risePetals(row).map((q) => q.roof)); assert.equal(sure.size, 12, s); assert.deepEqual([...sure].filter((f) => !had.has(f)), [], `${s}: promised and not met`);
    // (one more there may be: under the friend's roof, if his line still stands as the friend goes through it. Nobody can count on that, so the row does not promise it)
    assert.deepEqual([...had].filter((f) => !sure.has(f) && f !== row.friend!.f + 1), [], `${s}: met, and no word of it`); }
  setDifficulty('normal');
});

test('BLACK ROCK OVER HIS HEAD ANSWERS (12-31): butted from the floor under it, every solid roof in reach knocks once and lets go a puff of dust where his head was, and no crumbs; no word', () => {
  const r = new RealPlay('9-2', 1), e = r.e as unknown as { pieces: unknown[]; spawnJumpDust(x: number, y: number, s?: number): void }, R = (e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'rise') as unknown as RisePiece, row = R.laid.row;
  const at: Array<[number, number]> = [], was = e.spawnJumpDust.bind(e); let asked = 0; e.spawnJumpDust = (x, y, s) => { at.push([x, y]); was(x, y, s); }; const k = R as unknown as { looked: Set<number>; bits: unknown[]; log: Array<{ what: string }> }; R.ys.forEach((_, f) => k.looked.add(f));
  for (const [f, c] of [[9, 1], [9, 2], [10, 0], [23, 0], [23, 1], [23, 2], [24, 0], [40, 0]]) {
    assert.equal(row.floors[f].cells[c], 'p'); r.stand(row.x + (c + 0.5) * RISE.w, R.ys[f]); R.at = f; R.run.holes.fill(-1); for (let i = 0; i < 10; i++) r.frame({});
    const roof = R.ys[f + 1] + RISE.thick, n = k.log.length, bits = k.bits.length; at.length = 0; r.frame({ press: true, jump: true }); for (let i = 0; i < 12; i++) { r.frame({ jump: i < 6 }); assert.ok(k.bits.length <= bits, 'no crumbs'); }
    assert.equal(k.log.slice(n).filter((q) => q.what === 'bump').length, 1, `floor ${f} at ${c}: one knock`); const up = at.filter(([x, y]) => Math.abs(x - r.p.x) < 30 && y > roof && y < roof + 30); assert.equal(up.length, 2, `floor ${f} at ${c}: dust ${JSON.stringify(at)}`); asked++;
  }
  assert.equal(asked, 8);
});
