/**
 * The way-down trunk RISES out of its floor (R-165.663, the lead's ruling (a), BUILD A, RISE 110): going down a tower, the trunk that
 * is a storey's way down stands TOWER.rise px over the floor it passes, so its shape says "this goes down past the floor's end". The
 * floor stays whole. In the real engine: standing on that floor where the climbable trunk passes his feet and goes on below, straight
 * down climbs it all the way to its foot (until 12-03 down did that only at a trunk's very top, engine.ts downAtTop's `topY + 14`, so
 * a risen trunk could not be climbed down from the floor). The other way, nothing else moves: down on plain floor, down beside a trunk
 * that stands ON the floor (it does not go on below), and down in a bush do exactly what they did.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';

const G = 2000;
const FLOOR = 1600;
const RISE = 110;
/** the way-down trunk: its top RISE over the floor, its foot on the ground below */
const TRUNK = { id: 7, x: 600, topY: FLOOR - RISE, bottomY: G, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' } as const;
/** a trunk standing ON the floor going up (it does not go on below his feet) */
const UP = { id: 8, x: 1000, topY: FLOOR - 400, bottomY: FLOOR, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' } as const;
/** the ground, and the floor the trunk passes (whole, wall to wall of the toy) */
function rig(): RealPlay {
  const r = new RealPlay('1-1', 1);
  r.bare(
    [{ id: 1, x: 0, y: G, width: 20000, height: 300, type: 'solid' }, { id: 2, x: 300, y: FLOOR, width: 900, height: 26, type: 'solid' }] as never,
    [{ ...TRUNK }, { ...UP }] as never,
  );
  return r;
}
const hold = (r: RealPlay, s: number) => { for (let i = 0; i < Math.round(s * 30); i++) r.frame({ down: true }); };

test('standing on the floor where a risen way-down trunk passes his feet, straight down climbs it all the way to its foot', () => {
  for (const dx of [-20, 0, 20]) {
    const r = rig();
    r.stand(TRUNK.x + dx, FLOOR);
    r.wait(0.3);
    assert.ok(Math.abs(r.p.y - FLOOR) < 2 && r.p.grounded, `dx ${dx}: he stands on the floor (y ${r.p.y.toFixed(0)})`);
    hold(r, 1);
    assert.ok(r.p.climbing || r.p.y > FLOOR + 60, `dx ${dx}: down on the floor took hold of the trunk (y ${r.p.y.toFixed(0)}, climbing ${r.p.climbing})`);
    hold(r, 4);
    assert.ok(Math.abs(r.p.y - G) < 8, `dx ${dx}: climbed down to its foot (y ${r.p.y.toFixed(0)}, ground ${G})`);
    assert.ok(Math.abs(r.p.x - TRUNK.x) < 60, `dx ${dx}: down the trunk (x ${r.p.x.toFixed(0)})`);
  }
});

test('the other way: down on plain floor and down beside a trunk standing on the floor leave him standing on it, as before', () => {
  for (const [what, x] of [['plain floor', 800], ['a trunk standing on the floor (goes up only)', UP.x + 10]] as const) {
    const r = rig();
    r.stand(x, FLOOR);
    r.wait(0.3);
    hold(r, 2);
    assert.ok(!r.p.climbing && Math.abs(r.p.y - FLOOR) < 2, `${what}: he still stands on the floor (y ${r.p.y.toFixed(0)}, climbing ${r.p.climbing})`);
  }
});

test('the other way: a flush way-down trunk (its top level with his floor) is climbed down from its top as before', () => {
  const r = new RealPlay('1-1', 1);
  r.bare(
    [{ id: 1, x: 0, y: G, width: 20000, height: 300, type: 'solid' }, { id: 2, x: 300, y: FLOOR, width: 900, height: 26, type: 'solid' }] as never,
    [{ ...TRUNK, topY: FLOOR }] as never,
  );
  r.stand(TRUNK.x + 20, FLOOR);
  r.wait(0.3);
  hold(r, 5);
  assert.ok(Math.abs(r.p.y - G) < 8, `climbed down to its foot (y ${r.p.y.toFixed(0)})`);
});

test('climbing UP a risen way-down trunk, straight up at its top vaults him off onto the floor it rises out of (towerVaults)', () => {
  for (const [what, floorX, floorW] of [['floor both sides', 300, 900], ['floor ending 26 px past the trunk', 300, TRUNK.x + 26 - 300]] as const) {
    const r = new RealPlay('1-1', 1);
    r.bare(
      [{ id: 1, x: 0, y: G, width: 20000, height: 300, type: 'solid' }, { id: 2, x: floorX, y: FLOOR, width: floorW, height: 26, type: 'solid' }] as never,
      [{ ...TRUNK, risen: RISE }] as never,
    );
    r.climb(r.e.vines[0], FLOOR + 200);
    for (let i = 0; i < 150 && (r.p.climbing || !r.p.grounded); i++) r.frame({ up: true });
    r.wait(0.5);
    assert.ok(r.p.grounded && Math.abs(r.p.y - FLOOR) < 2, `${what}: he lands on the floor (y ${r.p.y.toFixed(0)}, x ${r.p.x.toFixed(0)}, grounded ${r.p.grounded})`);
  }
});
