/** the bent tree (bentTree.ts, ENG-STEPFOOT): its one rule, and that nobody is stuck on it, in the real engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BENT, landsAt, pullOf, throwOf, tipAt, type BentTreeRow } from './bentTree.ts';
import { chairToy } from './direct/chairsToy.ts';
import { BENT_ROW as T, BENT_TOY, bentToyLayout } from './direct/bentTreeHarness.ts';
import type { BentTreePiece } from './pieces/bentTreePiece.ts';

const row: BentTreeRow = { x: 0, floor: 0, far: T.far };
const lands = (dx: number, dy: number) => { const t = throwOf(row, pullOf(dx, dy, 1)!); return landsAt(t.vx, t.up, BENT.tall); };

test('twice as far bent is twice as far thrown, whichever way back the thumb pulled, and to either side alike', () => {
  for (const deg of [10, 45, 80]) for (const k of [0.25, 0.5, 1]) {
    const len = BENT.dead + k * (BENT.pull - BENT.dead), a = (deg * Math.PI) / 180, x = lands(-Math.cos(a) * len, Math.sin(a) * len);
    assert.ok(Math.abs(x - T.far * k) < 8, `${deg} deg, bend ${k}: ${x.toFixed(0)}, not ${T.far * k}`);
    assert.ok(Math.abs(x + lands(Math.cos(a) * len, Math.sin(a) * len)) < 1, 'the other side');
  }
});
test('a little further bent is seen: the tip goes as evenly as the throw', () => {
  for (let k = 0; k < 1; k += 0.1) { const a = tipAt(k, -1), b = tipAt(k + 0.1, -1); assert.ok(Math.hypot(b.x - a.x, b.y - a.y) > 15); }
});
const toy = () => {
  const sim = chairToy(BENT_TOY, (s) => bentToyLayout(s), 'normal'), e = sim.e as unknown as { pieces: Array<{ kind: string }>; player: { x: number; y: number; hp: number; grounded: boolean } }, P = e.pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece;
  const until = (f: () => boolean, n: number, what: string) => { while (!f() && n-- > 0) sim.frame(); assert.ok(f(), `${what}: ${P.state} at ${Math.round(e.player.x)},${Math.round(e.player.y)}`); };
  const walk = (d: 1 | -1) => { let n = 200; while (P.state !== 'on' && n-- > 0) sim.frame({ right: d > 0, left: d < 0 }); assert.equal(P.state, 'on', 'he walks to the tree and is on it'); };
  const pull = (dx: number, dy: number) => { const n = P.shots.length; P.thumb.down(1, 200, 300, 0); P.thumb.move(1, 200 + dx, 300 + dy); sim.frame(); P.thumb.up(1, 400); until(() => P.shots.length > n, 200, 'he comes down'); return P.shots[n]; };
  return { e, P, sim, until, walk, pull };
};
test('played: too short he falls, and is on the same tree again for nothing; further he stands on the far ledge', () => {
  const t = toy(), hp = t.e.player.hp;
  t.walk(1);
  assert.ok(t.pull(-64, 64).fell, 'short');
  t.until(() => t.P.state === 'on', 20, 'back on the tree');
  assert.equal(t.e.player.hp, hp);
  const s = t.pull(-86, 86);
  assert.ok(!s.fell && Math.abs(s.x - T.door.at) < T.door.w / 2 + 20, `at ${s.x}`);
});
test('played: pulled the wrong way he is thrown back over his own ground, and walks to the tree again; a tap throws nobody', () => {
  const t = toy();
  t.walk(1);
  assert.ok(!t.pull(60, 60).fell);
  t.walk(1);
  t.P.thumb.down(1, 200, 300, 0); t.P.thumb.up(1, 90);
  for (let i = 0; i < 20; i++) t.sim.frame();
  assert.equal(t.P.state, 'on');
});
