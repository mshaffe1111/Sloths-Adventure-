/**
 * WAYSEE (tools/inspect/waysee.ts; Matt, 12-23, of 4-9: "Dont know where to climb"): from where he leaves a foothold, is the next one in the picture, or a thing that
 * leads to it? Its rule, on a bare floor with footholds planted: one in sight, one far off with nothing by the way (BLIND, the plant this tool is for), the same with
 * a petal on his way, with another way in sight, one up under the HUD; round 4-9's tower, what has gone round the side; and the road itself: a slip down and back is no step.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from './engine.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { circ, type SpireSpec } from './spire/spire.ts';
import type { Collectible, Platform } from './types.ts';
import { lookAt, settled, shortest, type Look, type Step } from '../../tools/inspect/waysee.ts';

type Eng = { platforms: Platform[]; spire: SpireSpec | null; updateCamera: (dt: number) => void };
const P = (id: number, x: number, y: number, width: number): Platform => ({ id, x, y, width, height: 40, type: 'solid', style: 'moss_stone' }) as Platform;
function bare(id: string, plats: Platform[]): RealPlay {
  setDifficulty('normal');
  const sim = new RealPlay(id, 1), e = sim.e as unknown as Eng;
  e.updateCamera = (GameEngine.prototype as unknown as Eng).updateCamera.bind(sim.e);
  settled(sim);
  e.platforms = plats;
  return sim;
}
const step = (a: Platform, b: Platform): Step => {
  const from = { x: b.x > a.x ? a.x + a.width - 10 : a.x + 10, y: a.y }, to = { x: b.x > a.x ? b.x + 20 : b.x + b.width - 20, y: b.y };
  return { a: { kind: 'floor', id: a.id }, b: { kind: 'floor', id: b.id }, from, to, way: Array.from({ length: 9 }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / 10, y: from.y - 60 })), plays: 1 };
};
const both = (sim: RealPlay, s: Step, petals: Collectible[] = [], others: Step[] = []): Array<Look['verdict']> => (['upright', 'sideways'] as const).map((q) => lookAt(sim, s, petals, q, others).verdict);

test('the next foothold in sight is ok; PLANTED, a leap at nothing is BLIND both ways up; a petal on the way leads; another way in sight', () => {
  const a = P(1, 2000, 800, 600), near = P(2, 2700, 760, 200), far = P(3, 4000, 800, 300), low = P(4, 2640, 860, 120), sim = bare('5-1', [a, near, far, low]);
  assert.deepEqual(both(sim, step(a, near)), ['ok', 'ok']);
  assert.deepEqual(both(sim, step(a, far)), ['BLIND', 'BLIND']);
  const petal = { id: 9, type: 'flower', x: 2740, y: 710 } as Collectible;
  assert.deepEqual(both(sim, step(a, far), [petal]), ['led', 'led']);
  assert.deepEqual(both(sim, step(a, far), [{ ...petal, y: 300 }]), ['BLIND', 'BLIND'], 'a petal that is not on his way leads nowhere');
  assert.deepEqual(both(sim, step(a, far), [], [step(a, low)]), ['other', 'other']);
});

test("a foothold up under the HUD's band is not blind, and not ok; one over the picture's top is blind", () => {
  const a = P(1, 2000, 1500, 600), sim = bare('5-1', [a]), at = (up: number) => { const b = P(2, 2300, 1500 - up, 160); (sim.e as unknown as Eng).platforms = [a, b]; const s = step(a, b); return lookAt(sim, { ...s, from: { x: 2280, y: 1500 }, way: [] }, [], 'sideways').verdict; };
  const seen = Array.from({ length: 40 }, (_, i) => at(60 + i * 15)), order = seen.filter((v, i) => v !== seen[i - 1]);
  assert.deepEqual(order, ['ok', 'hud', 'BLIND'], 'higher and higher');
});

test("round a tower: a ledge a quarter of the way round shows, one past the side only its stub, one behind nothing; and what comes round from the other side is no sign", () => {
  const sim = bare('4-9', []), e = sim.e as unknown as Eng, C = circ(e.spire!), a = P(1, 20000, 1320, 200), from = 20190;
  const at = (turn: number, width = C / 10) => { const b = P(2, from + turn * C, 1320, width); e.platforms = [a, b]; return both(sim, { ...step(a, b), way: [] }); };
  assert.deepEqual([at(0.1), at(0.27), at(0.5), at(0.72)], [['ok', 'ok'], ['edge', 'edge'], ['BLIND', 'BLIND'], ['BLIND', 'BLIND']]);
});

test('the road: the fewest steps from the first hold to the last; a slip and the climb back, and a look about, are left out', () => {
  const [a, b, c, d] = [P(1, 0, 900, 100), P(2, 200, 800, 100), P(3, 400, 900, 100), P(4, 400, 700, 100)];
  const S = [step(a, b), step(b, c), step(c, a), step(a, b), step(b, d)];
  assert.deepEqual(shortest(S).map((s) => [s.a.id, s.b.id]), [[1, 2], [2, 4]]);
  assert.deepEqual(shortest([]), []);
});
