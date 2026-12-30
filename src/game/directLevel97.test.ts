/** 9-7, Vent Riding, IN ITS PLACE IN THE GAME (direct/level97.ts, direct/world9.ts; ENG-STEPFOOT): the painted level under its own number, played to its end; its card, its words, its sky, its pictures. How it plays: bentTree.test.ts */
import './headlessDom.ts';
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { handRun } from '../../tools/inspect/wayHands.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { setDifficulty } from './difficulty.ts';
import { LEVEL_97, TREE_WORDS, WORDS_97 } from './direct/level97.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { outAt } from './bentPaint.ts';
import { onATree } from './bentTreeView.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { validateStage } from './levelCheck.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { generateStage } from './stageGenerator.ts';
import type { BentTreePiece } from './pieces/bentTreePiece.ts';

const ID = '9-7', SETS = ['normal', 'easy'] as const;
for (const s of SETS) test(`${s}: the game lays the painted level, whole, nothing gray and nobody of the old one; the level check has nothing against it; two hands play it to its end and no heart is lost`, { timeout: 180_000 }, () => {
  assert.equal(DIRECT_LEVELS[ID], LEVEL_97); setDifficulty(s); const st = generateStage(levelConfig(ID), s);
  assert.deepEqual([st.gray, st.enemies.length, st.vines.length, st.bentTrees!.length], [undefined, 0, 0, 29]); assert.deepEqual(validateStage(st).errors, []);
  assert.ok(!st.collectibles.some((q) => q.type === 'exit_totem' && !st.endsSelf)); assert.ok(st.collectibles.filter((q) => q.type === 'flower').length >= 29);
  for (const w of ['quick', 'typical'] as const) { const q = handRun(ID, s, w); assert.ok(q.out, `${w}: ${q.at}`); assert.equal(q.hearts, 0, w); }
  setDifficulty('normal');
});
test('its card, its goal, its map word, its sky, its clue; no clock', () => {
  const c = levelConfig(ID); assert.deepEqual([c.name, c.description, c.timeLimit, c.travel], [WORDS_97.name, WORDS_97.description, 0, 'right']); assert.equal(goalInfo(c).line.replace('\u00a0', ' '), `This stage: ${WORDS_97.end}`);
  assert.deepEqual(c.map, { word: 'Bent trees', icon: 'glide' }); assert.equal(stageBackdropStem(ID), 'w9dusk'); assert.equal(STAGE_CLUES[ID].title, 'The Mountain Breathes');
});
test('every line of the level stands in her list, and none that nobody says; what she says of the trees is eight words at the most', () => {
  assert.deepEqual(DOT_LINES.filter((q) => q[1] === ID).map((q) => q[4]).sort(), [WORDS_97.dot, WORDS_97.flicker, ...TREE_WORDS].sort());
  const code = fs.readFileSync(new URL('./pieces/bentTreePiece.ts', import.meta.url), 'utf8').match(/get line\(\)[\s\S]*?\n {2}}\n/)![0]; assert.deepEqual([...new Set([...code.matchAll(/'([A-Z][^']+[!.])'/g)].map((q) => q[1]))].sort(), [...TREE_WORDS].sort());
  for (const w of TREE_WORDS) assert.ok(w.split(' ').length <= 8, w);
});
test('both lines of the way are heard in the game, each where it belongs: Dot before the first sleeper, Flicker on the back of the second; neither while he only stands there, and she is done before he is at the tree', () => {
  for (const s of SETS) {
    setDifficulty(s); const r = new RealPlay(ID, 1), P = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece, first = P.rows[0];
    for (let k = 0; k < 60; k++) r.frame({}); assert.ok(!r.said.some((q) => q.text === WORDS_97.dot || q.text === WORDS_97.flicker), 'not while he only stands there');
    let x = 0, hop = -99, n = 0; for (; n < 30 * 25 && P.state !== 'on'; n++) { const stuck = Math.abs(r.p.x - x) < 1; x = r.p.x; if (stuck && r.p.grounded && n - hop > 14) hop = n; r.frame({ right: true, press: n === hop, jump: n - hop < 9 }); }
    const at = (t: string) => r.said.find((q) => q.text === t); assert.ok(at(WORDS_97.dot) && at(WORDS_97.flicker), `${s}: ${r.said.map((q) => `${q.text} @${Math.round(q.x)}`).join(' | ')}`);
    assert.ok(at(WORDS_97.dot)!.x < 540, `${at(WORDS_97.dot)!.x}`); assert.ok(at(WORDS_97.flicker)!.x > 940 && at(WORDS_97.flicker)!.x < 1410, `${at(WORDS_97.flicker)!.x}`); assert.equal(P.at, first);
  }
  setDifficulty('normal');
});
test('every picture of its own is on the list the level waits for, on both settings', () => {
  const L = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }; for (const at of [0, 1]) { const has = L.levels[ID][at].map((i) => L.files[i]); for (const f of ['w9/w9-bent.webp', 'w9/ground-ash.webp', 'backdrops/w9dusk-far.webp', 'pickups/petal.webp'] /* (Dot's own picture is there since the title: she speaks in every level) */) assert.ok(has.includes(f), `${f}, ${at ? 'Easy' : 'Normal'}`); }
});
test("what she says of the trees is said in the GAME, by her, not only on the toy's page: the pull as he sits in the first tree, the cure after two misses, both things at the bed that wants the wind with his first look at it; and it goes as he has done it", () => {
  setDifficulty('normal'); const r = new RealPlay(ID, 1), P = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece, R = P.rows, heard = (t: string) => r.said.filter((q) => q.text === t).length;
  const put = (i: number) => { P.respawn((r.e as unknown as { pieceHost: never }).pieceHost); Object.assign(r.p, { x: R[i].x, y: R[i].floor, vx: 0, vy: 0, grounded: true }); for (let k = 0; k < 60 && !(P.at === R[i] && P.state === 'on'); k++) r.frame({}); for (let k = 0; k < 5; k++) r.frame({}); };
  let id = 1; const pull = (px: number) => { const n = P.shots.length; P.thumb.down(++id, 300, 300, 0); P.thumb.move(id, 300 - px, 300); r.frame({}); P.thumb.up(id, 900); for (let k = 0; k < 120 && P.shots.length === n; k++) r.frame({}); for (let k = 0; k < 40 && P.state !== 'on'; k++) r.frame({}); };
  put(0); assert.equal(heard('Pull back... and let go!'), 1, r.said.map((q) => q.text).join(' | ')); pull(52); assert.ok(R.indexOf(P.at!) === 1, `on tree ${R.indexOf(P.at!) + 1}`); for (let k = 0; k < 5; k++) r.frame({}); assert.ok(r.passed.some((q) => q.text === 'Pull back... and let go!'), 'done, and gone');
  put(1); pull(30); pull(30); for (let k = 0; k < 5; k++) r.frame({}); assert.equal(heard('A little further back...'), 1, r.said.map((q) => q.text).join(' | '));
  put(R.map((q) => !!q.bed).lastIndexOf(true)); assert.equal(heard('Softly... and wait for the wind.'), 1);
});
test('every petal at a tree is his who sits in it, by the rule the reach test asks; one moved off its leaves is not, nor one at a tree nobody is thrown to', () => {
  const st = generateStage(levelConfig(ID), 'normal'), rows = st.bentTrees!, own = st.collectibles.filter((q) => q.type === 'flower' && q.own); assert.ok(own.length >= 24, `${own.length}`);
  for (const c of own) { assert.ok(onATree(rows, c), `${c.x}, ${c.y}`); assert.ok(!onATree(rows, { x: c.x + 50, y: c.y }) && !onATree(rows, { x: c.x, y: c.y - 40 }), 'moved off'); }
  const i = rows.findIndex((r) => own.some((c) => Math.abs(c.x - r.x) < 40 && r.floor - c.y > 200 && r.floor - c.y < 230) && rows.indexOf(r) > 2), c = own.find((q) => Math.abs(q.x - rows[i].x) < 40 && rows[i].floor - q.y < 230 && rows[i].floor > q.y)!; assert.ok(!onATree(rows.map((r, k) => (k === i - 1 ? { ...r, far: 60 } : r)), c), 'the tree before it throws nobody there');
});
test("no rock of the lower mountain stands behind the last walk's table or the trees after it", () => {
  const rows = generateStage(levelConfig(ID), 'normal').bentTrees!, m = rows.find((r) => r.mouth?.cough)!.mouth!, i = rows.findIndex((r) => r.still);
  for (const r of rows.slice(i)) { const dy = r.floor - m.y; if (dy > -4700) assert.ok(m.x + outAt(dy) > r.x + 800, `tree ${rows.indexOf(r) + 1}: the rock begins ${Math.round(m.x + outAt(dy) - r.x)} px on`); }
});
test("the look back over the day is his alone: the flag he lands by is his at once, its CHECKPOINT! waits till the view is back; at every other flag it comes as ever; and the level asks for its own words only", () => {
  setDifficulty('normal'); const r = new RealPlay(ID, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; pieceHost: never; addFloatingText(t: string, ...a: unknown[]): void; checkpoint: { x: number } | null }, P = e.pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece, R = P.rows, i = R.findIndex((q) => q.mouth?.cough), words: Array<{ t: string; far: number }> = [];
  assert.equal(P.ownWords, true); const add = e.addFloatingText.bind(e); e.addFloatingText = (t, ...a) => { words.push({ t, far: (P as unknown as { far_: number }).far_ }); add(t, ...a); }; const said = () => words.filter((q) => q.t === 'CHECKPOINT!');
  const put = (k: number) => { P.respawn(e.pieceHost); Object.assign(r.p, { x: R[k].x, y: R[k].floor, vx: 0, vy: 0, grounded: true }); for (let n = 0; n < 60 && !(P.at === R[k] && P.state === 'on'); n++) r.frame({}); for (let n = 0; n < 10; n++) r.frame({}); };
  put(R.findIndex((q, k) => k > 0 && q.flag && !q.pinned)); assert.equal(said().length, 1, 'a flag among the first trees'); put(i); words.length = 0;
  P.thumb.down(2, 300, 300, 0); P.thumb.move(2, 240, 300); for (let n = 0; n < 200 && (P as unknown as { wind: number }).wind > -0.45; n++) r.frame({}); P.thumb.up(2, 900);
  for (let n = 0; n < 400 && !(P.at === R[i + 1] && P.state === 'on'); n++) r.frame({}); assert.equal(P.at, R[i + 1]);
  // (he touches the flag as the tree sways down with him, a moment sooner or later: here at once, while the day still lies open)
  const f = r.stage.checkpoints!.find((q) => Math.abs(q.x - R[i + 1].x) < 70 && Math.abs(q.y - R[i + 1].floor) < 60)!; assert.ok(f && (P as unknown as { far_: number }).far_ > 0.5); (e as unknown as { flagWord: object | null }).flagWord ??= { x: f.x, y: f.y - 90 };
  for (let n = 0; n < 200; n++) r.frame({}); assert.equal(said().length, 1, 'and then it comes');
  assert.ok(said().every((q) => q.far <= 0.02), JSON.stringify(said()));
});
