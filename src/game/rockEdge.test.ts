/**
 * HE NEVER DROPS INTO A ROCK THROUGH ITS EDGE (ENG-BOTS2, 12-27: 9-1, the rock at x 10605, and at one way of coming down in 228 at most rocks of the live levels). Falling fast, his feet went from over the
 * top to more than the hoist's 26 px under it in one step; a few px over the end he was not on the top, and as he had not been wholly outside the step before, its side was no wall to him either: with the
 * thumb pressed back toward it he went in, down through it, and lost a life. Now he is put on top or stays outside. Who comes down there and does not press in falls as he always did
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform } from './types.ts';

/** 9-1's rock at x 10605 (its size), alone in the world */
const ROCK = (): Platform => ({ id: 1, x: 1000, y: 1000, width: 270, height: 940, type: 'solid', style: 'moss_stone' }) as Platform;
interface Seen { into: string[]; ways: number; top: number; outside: number }
function comeDown(r: RealPlay, q: Platform, speeds: readonly number[] = [900]): Seen {
  const got: Seen = { into: [], ways: 0, top: 0, outside: 0 }, p = r.p;
  for (const side of [-1, 1] as const) for (let at = -48; at <= -12; at += 2) for (const vx of [-268, -150, -60, 0]) for (const vy of speeds) for (const wait of [0, 2, 4, 8]) {
    const end = side < 0 ? q.x : q.x + q.width; r.fly(end - side * at, q.y - 60, -side * vx, vy); got.ways++; let is = 'outside';
    for (let i = 0; i < 26; i++) { r.frame((i < wait) === (side < 0) ? { left: true } : { right: true }); if (p.grounded) { is = 'top'; break; } const deep = side < 0 ? p.x - q.x : q.x + q.width - p.x; if (deep > 0 && p.y > q.y + 30) { is = 'in'; break; } }
    if (is === 'in') got.into.push(`side ${side}, from ${at}, vx ${vx}, vy ${vy}, pressed in after ${wait} frames: x ${Math.round(p.x)}, ${Math.round(p.y - q.y)} under the top`); else if (is === 'top') got.top++; else got.outside++;
  }
  return got;
}
/** he stands at the very end, takes a step out over it and presses back at once: he falls slowly (4-10's pillars) */
function stepBack(r: RealPlay, q: Platform): string[] {
  const p = r.p, into: string[] = [];
  for (const side of [-1, 1] as const) for (let at = -10; at <= 4; at++) for (let out = 1; out <= 10; out++) {
    r.stand((side < 0 ? q.x : q.x + q.width) - side * at, q.y); r.frame({}); r.frame({}); if (!p.grounded) continue;
    for (let i = 0; i < 26; i++) { r.frame((i < out) === (side < 0) ? { left: true } : { right: true }); const deep = side < 0 ? p.x - q.x : q.x + q.width - p.x; if (deep > 0 && p.y > q.y + 30) { into.push(`side ${side}, from ${at}, ${out} frames out`); break; } }
  }
  return into;
}

// (both ways the walls are asked: with the step help, as in the generated and the World 5 levels, and without it, as in Dot's nights)
for (const help of [true, false]) test(`a rock takes nobody in at its edge, however he comes down (${help ? 'with' : 'without'} the step help)`, () => {
  const r = new RealPlay('4-3', 1), q = ROCK(); r.bare([q]); (r.e as { stepHelp?: boolean }).stepHelp = help; const got = comeDown(r, q, [500, 650, 800, 900, 950]);
  assert.deepEqual(got.into, []); assert.deepEqual(stepBack(r, q), []); assert.ok(got.top > 100 && got.outside > 100, `on top ${got.top}, outside ${got.outside} of ${got.ways}: the ways reach both`);
});

test('a jump that comes down just over the end, still going on, is set on top as ever: the seven moments of 1-1\'s recorded plays', () => {
  const r = new RealPlay('4-3', 1), q = ROCK(); r.bare([q]); const p = r.p;
  // [his middle before the left end (px), his feet over the top (px), his speed on, his fall (px/s)], one step before he lands: child 17 and 19, middle Normal 16, Easy 10 and 33, expert 49 and 59
  for (const [before, above, vx, vy] of [[15.69, 1.3, 285, 940], [16.76, 4.5, 268, 862], [15.81, 3.7, 268, 857], [15.74, 2, 268, 808], [15.92, 1.8, 285, 789], [16.03, 5.3, 268, 950], [16.29, 0.3, 268, 714]] as const) for (const side of [-1, 1] as const) {
    r.fly((side < 0 ? q.x : q.x + q.width) + side * before, q.y - above, -side * vx, vy); r.frame(side < 0 ? { right: true } : { left: true }); assert.ok(p.grounded && p.y === q.y, `side ${side}, falling ${vy}, ${before} px before the end: ${Math.round(p.y - q.y)} px under the top`);
  }
});

test('who comes down over the end and does not press in falls just as he did: nothing pushes him', () => {
  const r = new RealPlay('4-3', 1), q = ROCK(); r.bare([q]); const p = r.p;
  for (const over of [3, 4, 5, 6, 7]) { r.fly(q.x - 19 + over, q.y - 5, 0, 950); const x = p.x; for (let i = 0; i < 12; i++) r.frame({}); assert.ok(Math.abs(p.x - x) < 0.01 && p.y > q.y + 200, `${over} px over the end: he fell from x ${x} to ${p.x}`); }
});

test('the harness: a life lost ends the play and says so (realPlay.ts FELL)', () => {
  const r = new RealPlay('4-3', 1), q = ROCK(); r.bare([q]); (r.e.currentStage as { config: { levelHeight: number } }).config.levelHeight = 1500; r.fly(300, 1200, 0, 900); let n = 0;
  assert.throws(() => { for (; n < 1200; n++) r.frame({}); }, /FELL: he lost a life/); assert.ok(r.died && r.fell && n < 1100, `after ${n} frames`);
  r.stand(q.x + 100, q.y); assert.equal(r.fell, null); for (let i = 0; i < 120; i++) r.frame({}); assert.ok(r.p.grounded);
});
