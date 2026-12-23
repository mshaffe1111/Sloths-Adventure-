/** THE CLAW's rules (clawRoot.ts), each with the wish it must respect */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAW, clawCatch, clawStep, clawUnder, type ClawPad, type ClawRoot, type ClawState } from './clawRoot.ts';
import { HAND_REACH, HANG_DROP } from './rope.ts';
import { jumpEdges } from './stageMetrics.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';

const DT = 1 / 30;
const R: ClawRoot = { id: 1, x0: 1000, x1: 1400, y: 500, thick: 40, roll: true, catch: true, round: 'right' };
const pad = (o: Partial<ClawPad> = {}): ClawPad => ({ dir: 0, down: false, jump: false, lean: 0, ...o });
/** plays `pads` frame by frame; every place he was at */
const play = (r: ClawRoot, s: ClawState, n: number, at: (i: number) => ClawPad) => {
  const out = [];
  for (let i = 0; i < n; i++) { const q = clawStep(r, s, at(i), DT); out.push(q); if (q.event) break; }
  return out;
};
const under = (x = 1200): ClawState => ({ root: 1, mode: 'under', to: 1, u: 1, end: 1, x, fresh: true });

test('a quick duck stays a duck; a thumb held down rolls him under, at the same x', () => {
  assert.equal(clawUnder(R, 1200, CLAW.press - 0.01), null);
  const s = clawUnder(R, 1200, CLAW.press)!;
  assert.equal(s.mode, 'roll');
  const at = play(R, s, 20, () => pad({ down: true })).at(-1)!;
  assert.deepEqual([at.x, at.y, at.event], [1200, 540 + HANG_DROP, null]);
});
test('a root that is not marked for it never rolls him', () => assert.equal(clawUnder({ ...R, roll: undefined }, 1200, 2), null));
test('the thumb that rolled him under never drops him, however long it stays; a fresh one does', () => {
  const s = clawUnder(R, 1200, CLAW.press)!;
  assert.equal(play(R, s, 300, () => pad({ down: true })).at(-1)!.event, null);
  assert.equal(play(R, s, 3, (i) => pad({ down: i > 0 })).at(-1)!.event, 'drop');
});
test('a straight flick up puts him back on top at the same x; a leaning one hops him off that way', () => {
  const top = play(R, under(1234), 60, (i) => pad({ jump: i === 0 })).at(-1)!;
  assert.deepEqual([top.x, top.y, top.event], [1234, 500, 'top']);
  const hop = play(R, under(), 2, () => pad({ jump: true, lean: -1 })).at(-1)!;
  assert.deepEqual([hop.event, hop.hop], ['hop', -1]);
});
test('creeping past a round end goes up its side and onto the top in one move, no jump in it', () => {
  const p = play(R, under(1390), 90, () => pad({ dir: 1 }));
  assert.equal(p.at(-1)!.event, 'top');
  assert.ok(p.every((q, i) => !i || Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) < 20), 'the furthest he moves in a frame');
  assert.ok(Math.max(...p.map((q) => q.x)) > R.x1 + 10, 'out round the side');
});
test('near a round end, down takes him under by that end; steering back he creeps on with no stop', () => {
  const s = clawUnder(R, 1380, CLAW.press)!;
  assert.equal(s.mode, 'round');
  const p = play(R, s, 40, () => pad({ down: true, dir: -1 }));
  assert.equal(p.at(-1)!.event, null);
  assert.ok(p.at(-1)!.x < R.x1 - 60);
});
test('an end that is not round: he holds on there, his hands on wood, not at its very tip', () => {
  const p = play(R, under(1060), 60, () => pad({ dir: -1 }));
  assert.deepEqual([p.at(-1)!.event, p.at(-1)!.x], [null, R.x0 + CLAW.tip]);
});
test('falling or gliding past the underside or the end he takes hold, at any speed of fall', () => {
  const hands = 540 + HAND_REACH;
  for (const v of [125, 400, 950]) for (const x of [1200, R.x1 + 30]) {
    let y = hands - 200, got: ClawState | null = null;
    for (let i = 0; i < 90 && !got; i++) { got = clawCatch(R, { x, y }, { x, y: y + v * DT }, pad()); y += v * DT; }
    assert.ok(got, `at ${v} px/s, x ${x}`);
  }
});
test('never against his wish: down held, or steering out past the end, and he goes by', () => {
  const y = 540 + HAND_REACH, from = (x: number) => ({ x, y: y - 10 }), to = (x: number) => ({ x, y });
  assert.equal(clawCatch(R, from(1200), to(1200), pad({ down: true })), null);
  assert.equal(clawCatch(R, from(1420), to(1420), pad({ dir: 1 })), null);
  assert.ok(clawCatch(R, from(1420), to(1420), pad({ dir: -1 })));
  assert.equal(clawCatch({ ...R, catch: undefined }, from(1200), to(1200), pad()), null);
});
test('caught out past an end he slides onto it, never a jump', () => {
  const s = clawCatch(R, { x: 1430, y: 600 }, { x: 1430, y: 612 }, pad())!;
  const p = play(R, s, 10, () => pad());
  assert.equal(p.at(-1)!.x, R.x1);
  assert.ok(p.every((q, i) => Math.abs(q.x - (i ? p[i - 1].x : 1430)) <= 14.1));
});

test('two floors of one marked root, a tree between them, are no gap to leap: jumpEdges leaves the pair out, and nothing else (DIRECT-62)', () => {
  const top = (id: number, x: number, w: number) => ({ id, x, y: 600, width: w, height: 38, type: 'solid' }) as unknown as Platform;
  const a = top(1, 0, 200), b = top(2, 290, 200), c = top(3, 640, 200);
  const stage = (roots: unknown[]) => ({ platforms: [a, b, c], clawRoots: roots }) as unknown as GeneratedStage;
  const pairs = (s: GeneratedStage) => jumpEdges(s).map((j) => `${j.from.id}-${j.to.id}`).join(' ');
  assert.equal(pairs(stage([])), '1-2 2-3');
  assert.equal(pairs(stage([{ id: 1, tops: [{ id: 1, x0: 0, x1: 200 }, { id: 2, x0: 290, x1: 490 }] }])), '2-3');
  // (and the tops of two stumps on it, high over it, 6-2)
  const S = [top(1, 0, 600), { ...top(2, 100, 80), y: 300, height: 300 }, { ...top(3, 324, 80), y: 300, height: 300 }] as Platform[], root = { id: 1, y: 600, stumps: [{ x0: 100, x1: 180, up: 300 }, { x0: 324, x1: 404, up: 300 }] };
  const leaps = (r: unknown[]) => jumpEdges({ platforms: S, clawRoots: r } as unknown as GeneratedStage).filter((j) => j.from.id === 2 && j.to.id === 3).length;
  assert.deepEqual([leaps([]), leaps([root])], [1, 0]);
});
