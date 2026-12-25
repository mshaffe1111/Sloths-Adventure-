/** the bent tree (bentTree.ts, ENG-STEPFOOT): its one rule, and that nobody is stuck on it, in the real engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BENT, BREATH, BREATH_ROUND, bendFor, breathAt, landsAt, pullOf, throwOf, tipAt, withBreath, type BentTreeRow } from './bentTree.ts';
import { chairToy } from './direct/chairsToy.ts';
import { BENT_ROW as T, BENT_TOY, bentLevelTrees, bentToyLayout } from './direct/bentTreeHarness.ts';
import type { Setting } from './direct/lay.ts';
import type { BentTreePiece } from './pieces/bentTreePiece.ts';

const row: BentTreeRow = { x: 0, floor: 0, far: T.far };
const lands = (dx: number, dy: number) => { const t = throwOf(row, pullOf(dx, dy, 1)!); return landsAt(t.vx, t.up, BENT.tall)!; };

test('twice as far bent is twice as far thrown, whichever way back the thumb pulled, and to either side alike', () => {
  for (const deg of [10, 45, 80]) for (const k of [0.25, 0.5, 1]) {
    const len = BENT.dead + k * (BENT.pull - BENT.dead), a = (deg * Math.PI) / 180, x = lands(-Math.cos(a) * len, Math.sin(a) * len);
    assert.ok(Math.abs(x - T.far * k) < 8, `${deg} deg, bend ${k}: ${x.toFixed(0)}, not ${T.far * k}`);
    assert.ok(Math.abs(x + lands(Math.cos(a) * len, Math.sin(a) * len)) < 1, 'the other side');
  }
});
test('a little further bent is seen: the tip goes as evenly as the throw', () => {
  for (let k = 0; k < 1; k += 0.1) { const a = tipAt({ k, side: -1 }), b = tipAt({ k: k + 0.1, side: -1 }); assert.ok(Math.hypot(b.x - a.x, b.y - a.y) > 13); }
});
const toy = (way = 'first', setting: Setting = 'normal') => {
  const sim = chairToy(BENT_TOY, (s) => bentToyLayout(s, way), setting), e = sim.e as unknown as { pieces: Array<{ kind: string }>; player: { x: number; y: number; hp: number; grounded: boolean } }, P = e.pieces.find((q) => q.kind === 'bentTree') as unknown as BentTreePiece;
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
test('the breath bends the tree the way it blows, and adds to his pull: out throws him further right than any thumb, in further left; against his pull it takes from it', () => {
  const full = { k: 1, side: -1 as const };
  assert.ok(Math.abs(withBreath(full, 1).k - 1 - BREATH.adds) < 1e-9 && withBreath(full, 1).side === -1);
  assert.ok(Math.abs(withBreath({ k: 1, side: 1 }, -1).k - 1 - BREATH.adds) < 1e-9);
  assert.ok(withBreath(full, -1).k < 0.6);
  let out = 0; for (let t = 0; t < BREATH_ROUND; t += 0.01) out += breathAt(t);
  assert.ok(Math.abs(out) < 0.5, 'as much in as out');
});
/** the ledge after tree `i` */
const nextOf = (i: number) => { const rows = bentLevelTrees(), r = rows[i], n = rows[i + 1]; return { r, dx: (n ? n.x : (r.goal!.x0 + r.goal!.x1) / 2) - r.x, up: r.floor - (n ? n.floor : r.goal!.floor) }; };
for (const setting of ['normal', 'easy'] as const) {
  test(`played, ${setting}: the whole way up, each throw let go at the bend it needs, waiting for the breath where no thumb is enough; and the mouth takes him in`, () => {
    const t = toy('level', setting), n = bentLevelTrees().length;
    t.walk(1);
    for (let i = 0; i < n; i++) {
      const { r, dx, up } = nextOf(i), mid = bendFor(r, dx, up)!, /* (a ledge a full pull gets onto, if not to its middle) */ want = { ...mid, k: bendFor(r, dx - Math.sign(dx) * 60, up)!.k < 0.95 ? Math.min(mid.k, 0.97) : mid.k }, side = Math.sign(-dx) as -1 | 1;
      t.until(() => t.P.state === 'on' && t.P.at!.x === r.x, 120, `on tree ${i + 1}`);
      // (the thumb pulls as far as the bend still wants with the breath of this moment, and lets go when that is a thumb's pull)
      let k = 9; t.P.thumb.down(1, 300, 300, 0);
      for (let f = 0; f < 300; f++) { k = want.k - (r.breath ? BREATH.adds * breathAt((t.sim.e as unknown as { gameTime: number }).gameTime + 1 / 30) * -side : 0); if (k <= 1 && k > 0.1) break; t.P.thumb.move(1, 300 + side * 150, 300); t.sim.frame(); }
      assert.ok(k <= 1, `tree ${i + 1}: never`);
      t.P.thumb.move(1, 300 + side * (BENT.dead + k * (BENT.pull - BENT.dead)), 300); t.P.thumb.up(1, 900);
      const was = t.P.shots.length; t.until(() => t.P.shots.length > was, 200, 'down');
      const s = t.P.shots[was]; assert.ok(!s.fell && Math.abs(s.y + up) < 3 && Math.abs(s.k - want.k) < 0.08, `tree ${i + 1}: bend ${s.k.toFixed(2)}, came down at ${s.x},${s.y}, not ${dx},${-up}`);
    }
    t.until(() => t.P.ends(), 120, 'in');
  });
}
test('no jump, double jump or leaf gets him up a step, on Easy, from the lip or the middle', () => {
  const t = toy('level', 'easy'), p = t.e.player as unknown as { x: number; y: number; vx: number; vy: number; grounded: boolean }, r = bentLevelTrees()[0], n = bentLevelTrees()[1];
  let top = 0;
  for (const at of [r.ledge!.x1 - 4, r.ledge!.x1 - 40, r.x - 120]) for (const second of [6, 9, 12, 15]) {
    Object.assign(p, { x: at, y: r.floor, vx: 0, vy: 0, grounded: true });
    for (let i = 0; i < 70; i++) { t.sim.frame({ right: i > 0, press: i === 0 || i === second, jump: i !== second - 1 }); top = Math.max(top, r.floor - p.y); if (t.P.state !== 'off') break; assert.ok(!(p.grounded && Math.abs(p.y - n.floor) < 40), `up there from ${at}, second at ${second}`); }
    t.P.respawn((t.sim.e as unknown as { pieceHost: never }).pieceHost);
  }
  console.log('# highest', Math.round(top)); assert.ok(top > 90, `he did jump (${Math.round(top)})`);
  assert.ok(top < 230, `${Math.round(top)} px`);
});
test('a full pull alone falls short of the ledge that wants the breath, and he is on the same tree again', () => {
  const { r, dx, up } = nextOf(3);
  assert.ok(bendFor(r, dx - 100, up)!.k > 1.08);
});
