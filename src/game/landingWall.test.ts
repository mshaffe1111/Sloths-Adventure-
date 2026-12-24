/**
 * THE LANDING HELP AND A WALL ON THE LEDGE (ENG-W6HERD, 12-23; found in 7-7's room 4, a gap whose far edge is the foot of a gate). A jump that falls a few px short is set on to the
 * ledge (physics.ts FORGIVE.landPx). It did not ask what stands there: set 4 to 8 px into a wall right at the edge, he was inside it, and from inside a wall is no wall: he walked
 * through. Now such a jump is just short. Every other landing is as it was.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { SET_STEP, setInWall } from './physics.ts';
import { setDifficulty } from './difficulty.ts';
import type { Platform } from './types.ts';

const G = 2000, EDGE = 1000;
const solid = (id: number, x: number, w: number, y = G, h = 300): Platform => ({ id, x, y, width: w, height: h, type: 'solid' });
/** one game, a ledge at EDGE with `more` on it; he comes down toward it (`d` 1: from its left), `short` px from it, `up` over it, falling at `vy`, his thumb held: how far he gets, does he stand */
function place(d: 1 | -1, more: Platform[], stage: string) {
  const r = new RealPlay(stage, 1); r.bare([d > 0 ? solid(1, EDGE, 600, G, 4000) : solid(1, EDGE - 600, 600, G, 4000), ...more, solid(9, EDGE - d * 400 - 60, 120, G - 400, 60)]);
  return (short: number, up: number, vy: number) => {
    r.stand(EDGE - d * 400, G - 400); r.frame({});
    Object.assign(r.p, { x: EDGE - d * short, y: G - up, vx: d * 285, vy, grounded: false }); let past = -Infinity, stood = false;
    for (let k = 0; k < 9; k++) { r.frame(d > 0 ? { right: true } : { left: true }); past = Math.max(past, (r.p.x - EDGE) * d); if (r.p.grounded && Math.abs(r.p.y - G) < 1) stood = true; }
    return { past, stood };
  };
}
const SWEEP: Array<[number, number, number]> = []; for (let short = 20; short < 50; short += 2) for (let up = 4; up < 60; up += 6) for (const vy of [300, 600, 900]) SWEEP.push([short, up, vy]);

for (const s of ['normal', 'easy'] as const) for (const stage of ['1-1', '4-3']) test(`${s}, ${stage}: a wall right at the edge of a ledge is a wall to a jump that falls short of it, from either side; broken, he lands there`, () => {
  setDifficulty(s);
  try {
    let landed = 0;
    for (const d of [1, -1] as const) {
      const wall = d > 0 ? solid(2, EDGE, 26, G - 290, 290) : solid(2, EDGE - 26, 26, G - 290, 290), shut = place(d, [wall], stage), open = place(d, [{ ...wall, broken: true }], stage), none = place(d, [], stage);
      for (const [short, up, vy] of SWEEP) {
        const q = shut(short, up, vy);
        assert.ok(q.past <= -19 + 2.01, `${d > 0 ? 'left' : 'right'}, ${short} short, ${up} up, ${vy}: he is ${(q.past + 19).toFixed(1)} px into the wall`);
        const o = open(short, up, vy), n = none(short, up, vy); assert.deepEqual(o, n, `${short} short, ${up} up, ${vy}: the wall is down, and it is not as without one`); if (o.stood) landed++;
      }
    }
    assert.ok(landed > 40, `with the wall down the ledge takes him as ever: ${landed}`);
  } finally { setDifficulty('normal'); }
});

test('the question itself: from beside it into a wall, yes; into a low step (5-1\'s seats), a wall that is down, one he stands in already, or beside one, no', () => {
  const ask = (more: Partial<Platform>, x = EDGE - 21, to = EDGE - 11) => setInWall([solid(1, EDGE, 600), { ...solid(2, EDGE, 26, G - 290, 290), ...more }], x, to, G, 60, 26);
  assert.equal(ask({}), true); assert.equal(ask({ y: G - 60, height: 60 }), true);
  for (const h of [28, 32, SET_STEP]) assert.equal(ask({ y: G - h, height: 370 }), false, `${h} px`);
  assert.equal(ask({ broken: true }), false); assert.equal(ask({}, EDGE - 12), false); assert.equal(ask({ x: EDGE + 10 }), false); assert.equal(ask({ type: 'log' as Platform['type'] }), false);
});

test('a wall that leaves him room to stand at the edge takes no landing away, nor does a step or a crate there', () => {
  for (const [what, more] of [['a wall 26 px in', solid(2, EDGE + 26, 26, G - 290, 290)], ['a wall high over his head', solid(2, EDGE, 26, G - 400, 200)], ['a crate', solid(2, EDGE, 40, G - 30, 30)]] as const) {
    const none = place(1, [], '4-3'), some = place(1, [more], '4-3');
    let same = 0; for (const [short, up, vy] of SWEEP) { const bare = none(short, up, vy).stood, q = some(short, up, vy); if (bare && q.stood) same++; else if (bare && what !== 'a crate') assert.fail(`${what}: ${short} short, ${up} up, ${vy}: he landed there without it`); }
    assert.ok(same > 10 || what === 'a crate', `${what}: ${same}`);
  }
});
