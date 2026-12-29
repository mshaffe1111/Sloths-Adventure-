/** 9-9's TAP UNDER A THUMB THAT SLIDES (touchGestures.ts slidTap, StagePiece.tapSlides; ENG-W6MUD), through the whole touch chain (touchRig.ts): it lands and slides 0 to 40 px, any way. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TouchRig, stroke } from './touchRig.ts';
import { onChairToy } from './direct/chairsToy.ts';
import { HOARD_TOY, hoardLayout } from './direct/hoardHarness.ts';
import { S99 } from './direct/level99.ts';
import type { HoardsPiece } from './pieces/twoHandsPiece.ts';

const X = S99.at.boards + S99.boards.hole, F = S99.floor, LID = 1;
const rig = (way: 'boards' | 'door' = 'boards', W = 390) => { const t = onChairToy(HOARD_TOY, (s) => hoardLayout(s, way), 'normal', () => new TouchRig(HOARD_TOY, 1, W)); t.run(200); return { t, r: t.r, q: (t.r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'twoHands') as unknown as HoardsPiece }; };
/** what came of one short touch at the hole, the lid in his hand */
const touch = (side: number, land: number, total: number, dir: number, d: number) => {
  const { t, r, q } = rig(), it = q.rooms[4].it, a = (dir * Math.PI) / 4, x = 390 * side, to = [x + d * Math.cos(a), 500 + d * Math.sin(a)] as const;
  r.stand(X, F); { Object.assign(it.things[LID], { is: 'held', free: false }); it.held.push(LID); }
  t.run(200); const x0 = r.p.x; t.said.length = 0;
  t.push(stroke(1, [[0, x, 500], [land, ...to], [total, ...to]])); let hop = false; t.run(700, () => { hop ||= !r.p.grounded; });
  return it.things[LID].is === 'in' ? 'tap' : it.things[LID].is !== 'held' ? 'down' : hop ? 'hop' : Math.abs(r.p.x - x0) > 4 ? 'step' : 'nothing';
};
test('NOTHING FALLS BETWEEN: a short touch is the tap, or a step, or a hop, from 0 to 40 px in all eight directions, on both halves of the glass; down it is always the tap, and up to 14 px whichever way', () => {
  for (const side of [0.32, 0.75]) for (const [land, total] of [[60, 250], [40, 120], [120, 350]]) for (let dir = 0; dir < 8; dir++) for (let d = 0; d <= 40; d += 2) {
    const was = touch(side, land, total, dir, d), at = `half ${side}, ${land} of ${total} ms, direction ${dir}, ${d} px: ${was}`;
    assert.notEqual(was, 'nothing', at); assert.notEqual(was, 'down', at);
    if (d < 14 || dir === 2) assert.equal(was, 'tap', at);
  }
});
test('... only where a tap is worth something: with empty hands and nothing to take out the same touch is what it is on every level, nothing', () => {
  const { t, r, q } = rig(); r.stand(S99.at.boards + 100, S99.ledge); t.run(100); assert.equal(t.input.tapSlides, false);
  const it = q.rooms[4].it; Object.assign(it.things[LID], { is: 'held', free: false }); it.held.push(LID); t.run(100); assert.equal(t.input.tapSlides, true, 'the piece says so, the engine passes it on (engine.ts, one line)');
  t.input.clearAll(); assert.equal(t.input.tapSlides, false, 'and it does not outlive the stage');
  const b = rig(); b.r.stand(S99.at.boards + 100, S99.ledge); b.t.run(100); b.t.said.length = 0; b.t.push(stroke(1, [[0, 292, 500], [60, 292, 530], [250, 292, 530]])); b.t.run(600);
  assert.deepEqual(b.t.words().filter((w) => /punch|jump|kick/.test(w)), []);
});
test('a knock slides too, and the page', () => {
  const { t, r } = rig('door'), V = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'visit') as unknown as { it: { page: string; count: { knocks: number }; row: { door: { x: number } } } };
  r.stand(V.it.row.door.x - 70, S99.ledge); t.run(400); t.push(stroke(1, [[0, 292, 500], [60, 292, 532], [240, 292, 532]])); t.run(600);
  assert.ok(V.it.count.knocks === 1 || V.it.page === 'in', JSON.stringify(V.it.count));
});
test('the page wires it as this rig does (components/TouchController.tsx)', () => assert.match(fs.readFileSync(new URL('../components/TouchController.tsx', import.meta.url), 'utf8'), /tapSlides: \(\) => inputEngine\.tapSlides/));
test('A THUMB THAT ONLY LIES THERE puts nothing down: it rests, creeps up to 14 px, lifts after 0.7 to 4 s; and two hands full stay full', () => {
  for (const ms of [700, 1500, 4000]) for (const [dx, dy] of [[0, 0], [10, 0], [-10, 4], [0, 14], [0, -14]]) for (const side of [0.32, 0.75]) {
    const { t, r, q } = rig(), it = q.rooms[4].it; for (const i of [0, 1]) { Object.assign(it.things[i], { is: 'held', free: false }); it.held.push(i); }
    r.stand(S99.at.boards + 100, S99.ledge); t.run(200); t.push(stroke(1, [[0, 390 * side, 500], [ms, 390 * side + dx, 500 + dy]])); t.run(ms + 900);
    assert.equal(it.held.length, 2, `${ms} ms, ${dx}, ${dy}, half ${side}`); assert.ok(Math.abs(r.p.x - S99.at.boards - 100) < 30);
  }
});
test('A CHILD\'S TAP lands, slides up to 28 px to a side, down or slantwise down, and lies there a fifth to a third of a second: it is the tap, and he has not run off with the thing; a push of 40 px sends him off at once', () => {
  for (const side of [0.32, 0.75]) for (const total of [200, 280, 345]) for (const dir of [0, 1, 2, 3, 4]) for (const d of [12, 20, 28]) assert.equal(touch(side, 40, total, dir, d), 'tap', `half ${side}, ${total} ms, direction ${dir}, ${d} px`);
  const { t, r } = rig(); r.stand(S99.at.boards + 100, S99.ledge); const it = ((r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'twoHands') as unknown as HoardsPiece).rooms[4].it; Object.assign(it.things[LID], { is: 'held', free: false }); it.held.push(LID); t.run(200);
  const x0 = r.p.x; t.push(stroke(1, [[0, 125, 500], [60, 165, 500], [900, 165, 500]])); t.run(200); assert.ok(r.p.x > x0 + 12, `${(r.p.x - x0).toFixed(0)} px after 0.2 s`);
  // (a small push that stays is a push too, a moment later)
  t.run(1500); const x1 = r.p.x; t.push(stroke(1, [[0, 125, 500], [60, 147, 500], [900, 147, 500]])); t.run(600); assert.ok(r.p.x > x1 + 60, `${(r.p.x - x1).toFixed(0)} px after 0.6 s`);
});
