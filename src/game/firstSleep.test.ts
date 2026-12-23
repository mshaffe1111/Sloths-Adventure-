/** THE FIRST SLEEP AND THE FIRST LETTING GO (8-1's beats 1 to 3; direct/walkHarness.ts firstToyLayout), on the real engine */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { FIRST as K, FIRST_TOY, firstToyLayout } from './direct/walkHarness.ts';
import type { Setting } from './direct/lay.ts';
import type { SleepPiece } from './pieces/sleepPiece.ts';

function toy(s: Setting = 'normal') {
  const sim = chairToy(FIRST_TOY, firstToyLayout, s), e = sim.e as unknown as { pieces: Array<{ kind: string }>; revealUntil: number; input: { touchesDown: number; touchesBegun: number }; pieceHost: { say(t: string, who?: string): void } };
  const piece = e.pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece, said: string[] = [];
  e.pieceHost.say = (t, who) => { said.push(`${who}: ${t}`); };
  const until = (fn: () => boolean, cap: number, pad: () => object = () => ({})) => { const t0 = sim.t; while (!fn() && sim.t - t0 < cap) sim.frame(pad()); assert.ok(fn(), `not within ${cap} s: x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)}, ${piece.runs.map((r) => r.phase)}`); };
  const down = () => { e.input.touchesDown = 1; e.input.touchesBegun++; }, off = () => { e.input.touchesDown = 0; };
  /** lets go by the second bloom */
  const second = () => { off(); Object.assign(sim.p, { x: K.two - 50, y: 1000, vx: 0, vy: 0, grounded: true }); down(); sim.frame({}); off(); };
  return { sim, e, piece, said, until, down, off, second };
}

for (const s of ['normal', 'easy'] as const) test(`${s}: nobody touches anything: he sees the evening first, then sleeps, and wakes on the far side`, () => {
  const t = toy(s); let first = -1;
  t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18, () => { if (first < 0 && t.piece.runs[0].count > 0) first = t.sim.t; return {}; });
  assert.ok(first >= 2.4 && first < 2.8, `the bloom answers at ${first.toFixed(2)} s: the start card's opening takes the first`);
  assert.ok(t.sim.t < 17 && t.sim.p.grounded && Math.abs(t.sim.p.y - 1000) < 2, t.sim.t.toFixed(1));
  assert.deepEqual(t.said, []);
});

test('no tip may come in over it, from the first moment to the far side', () => {
  const t = toy(); let open = 0;
  t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18, () => { if (t.sim.t > 0.1 && t.e.revealUntil < t.sim.t - 2 * DT) open++; return {}; });
  assert.equal(open, 0);
});

test('a child who grabs at once runs past, is led back, and goes over all the same; no word is said at the first', () => {
  const t = toy(); t.down();
  t.until(() => t.sim.p.y > 1200 && t.sim.p.grounded, 6, () => ({ right: true }));
  t.until(() => !!t.piece.guides, 5);
  // (back up the three steps, a jump each)
  t.until(() => t.sim.p.y < 1002 && t.sim.p.grounded && t.sim.p.x < K.edge1, 14, () => ({ left: true, press: t.sim.p.grounded && Math.abs(t.sim.p.vx) < 20, jump: true }));
  t.until(() => Math.abs(t.sim.p.x - K.one) < 40, 3, () => (t.sim.p.x > K.one ? { left: true } : { right: true }));
  t.off(); t.until(() => t.sim.p.x > K.far1 && t.piece.runs[0].phase === 'awake', 18);
  assert.deepEqual(t.said, []);
});

test('at the second Dot has one word for whoever jumped at it, once, and none for one who missed a hole on its road', () => {
  const t = toy(), into = () => { Object.assign(t.sim.p, { x: K.edge2 + 500, y: 1100, vx: 0, vy: 0, grounded: false }); t.until(() => t.sim.p.grounded && t.sim.p.y > 1200, 3); for (let i = 0; i < 6; i++) t.sim.frame({}); };
  t.down(); into(); into();
  assert.deepEqual(t.said, ["Dot: They won't sit for anybody who's awake. I've tried."]);
  const u = toy(); u.second(); u.until(() => u.piece.walks[1]?.marks === true, 16); u.e.input.touchesBegun++;
  u.until(() => u.piece.walkLog.some((q) => q.what === 'down'), 12); for (let i = 0; i < 60; i++) u.sim.frame({});
  assert.deepEqual(u.said, []);
});

test('a miss: he looks back the way he has to go; and on the same road again he waits at every hole up to the one he missed, no further', () => {
  const t = toy(), road = t.piece.rows[1].road!, walk = () => t.piece.walks[1];
  t.second(); t.until(() => walk()?.marks === true, 16); t.e.input.touchesBegun++;
  t.until(() => t.piece.walkLog.some((q) => q.what === 'miss'), 6);
  assert.ok(t.piece.walkLog.find((q) => q.what === 'miss')!.s < road.holes[1].b, 'he waits at the first only');
  t.until(() => !walk(), 6); assert.equal(t.sim.p.facing, -1);
  t.second(); t.until(() => walk()?.marks === true, 16); t.e.input.touchesBegun++; t.sim.frame({});
  t.until(() => walk()?.marks === true, 6); assert.ok(Math.abs(walk()!.s - road.holes[1].a) < 8, 'now at the second');
  t.e.input.touchesBegun++; t.sim.frame({});
  t.until(() => t.piece.walkLog.filter((q) => q.what === 'miss').length === 2, 6); assert.ok(t.piece.walkLog.at(-1)!.s > road.holes[2].a - 1, 'not at the third');
});
