/** 7-2 "Brown Vines" (DIRECT-52; direct/level72.ts): it lays on both settings; both ways up every storey; each hop is one he can do; the crux cannot be skipped; and Easy asks no more than Normal */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_WALL, flight72, GROUND_72, layout72, places72, SECOND_WALL, SILLS_72, STARTS_72, WALL_72, WALL_TOY_72, type Storey, type WallAt } from './direct/level72.ts';
import { STONE } from './climbStones.ts';
import { layDirect } from './direct/lay.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';

/** what a tapped hop clears with room to spare (px; he rises 97); how far a hop with a flick to the side carries him while he rises 82, let go of (measured by touch, 12-23); how far he may
 *  stand from a stone's middle; half his body where a wall stops him */
const EASY_HOP = 85, GLIDE = 132, TOE = 11, BODY = 19;
const walls = (s: 'normal' | 'easy'): Array<[string, readonly Storey[], WallAt]> => { const P = places72(s); return [['first', FIRST_WALL, P.A], ['second', SECOND_WALL, P.B]]; };
const BOTH = ['normal', 'easy'] as const;

test('it lays on both settings, from every start: every place of every stone, three noses, nothing refused', () => {
  const places = [...FIRST_WALL, ...SECOND_WALL].reduce((a, q) => a + q.stones.length, 0);
  for (const s of BOTH) {
    const st = buildThreadFixtureStage(threadFixtureLevel(WALL_TOY_72), s);
    assert.equal(st.climbStones!.flatMap((c) => c.stones).reduce((a, q) => a + q.places.length, 0), places);
    assert.equal(st.noses!.length, 3);
    for (const from of STARTS_72) layDirect(threadFixtureLevel(WALL_TOY_72), layout72(s, from), s);
  }
});

test('the stair: a foothold half way up every rise beside the open end of the beam over it, every step one easy hop, and out at the plank by the next door', () => {
  for (const [name, storeys, W] of walls('normal')) storeys.forEach((s, k) => {
    if (!s.beams) return;
    const at = `${name} wall, storey ${k + 1}`, beams = W.beams.filter((b) => b.k === k), pegs = W.pegs.filter((q) => q.k === k);
    assert.equal(s.beams % 2, 1, `${at}: an odd number of beams, or the stair ends at the far side`);
    [...beams.map((b) => b.y), W.ys[k + 1]].forEach((y, i) => {
      const from = i ? beams[i - 1].y : W.ys[k], q = pegs[i], over = beams[i];
      assert.ok(from - q.y <= EASY_HOP && q.y - y <= EASY_HOP, `${at}, rise ${i + 1}: ${from - q.y} and ${q.y - y}`);
      if (over) assert.ok(q.x + WALL_72.peg / 2 <= over.x0 || q.x - WALL_72.peg / 2 >= over.x1, `${at}, rise ${i + 1}: the beam lies over its foothold`);
    });
  });
});

test('the stones: from each to the next one hop up, and a plain flick from its middle comes down on it: he glides on in the air, so in the middle of the shaft they stand a real hop apart', () => {
  for (const [name, storeys, W] of walls('normal')) storeys.forEach((s, k) => {
    if (!s.stones.length || s.nose) return;
    const hs = [0, ...s.stones.map((q) => q[1]), s.h];
    for (let i = 1; i < hs.length; i++) assert.ok(hs[i] - hs[i - 1] <= EASY_HOP && hs[i] > hs[i - 1], `${name} wall, storey ${k + 1}, hop ${i}: ${hs[i] - hs[i - 1]} px`);
    for (let i = 1; i < s.stones.length; i++) {
      const [a] = s.stones[i - 1], [b] = s.stones[i], d = Math.sign(b - a), lands = Math.max(BODY, Math.min(WALL_72.shaft - BODY, a + d * GLIDE));
      assert.ok(Math.abs(lands - b) <= STONE.w / 2 + TOE, `${name} wall, storey ${k + 1}, stone ${i} to ${i + 1}: a flick from ${a} comes down at ${lands}, the stone is at ${b}`);
    }
    assert.ok(W.x1 - W.x0 === WALL_72.shaft);
  });
});

test('the crux: sneezed up he comes over the stone he asked, and never up to the next', () => {
  const s = SECOND_WALL[SECOND_WALL.length - 2], [asked, next, , caught] = s.stones.map((q) => q[1]);
  assert.ok(s.nose!.up >= caught + 40 && s.nose!.up <= next - 15, `thrown to ${s.nose!.up}: ${caught} and ${next}`);
  assert.ok(caught - s.nose!.over > 200, 'nor does a double hop off the nose reach it');
  // (the stone he treads on below is the one that comes out over the nose: three places on)
  assert.equal(s.stones.findIndex((q) => q[1] === caught) - s.stones.findIndex((q) => q[1] === asked), 3);
});

test('outside: six sills; Easy has them wider and nearer; under them the garden, and the way back up at its end', () => {
  assert.ok(SILLS_72.easy.w > SILLS_72.normal.w && SILLS_72.easy.gap < SILLS_72.normal.gap);
  for (const s of BOTH) {
    const P = places72(s), L = layout72(s), out = L.beats.find((b) => b.name === 'outside')!;
    assert.equal(P.sills.length, 6);
    assert.ok(out.floors!.some((f) => f.x0 === P.out && f.x1 === P.inB && f.y === P.yA + GROUND_72.garden && f.thin === undefined), 'the garden lies under all of it');
    assert.ok(out.climbs!.some((c) => c.x > P.sills[5].x1 && c.x < P.inB && c.bottom >= P.yA + GROUND_72.garden - 60 && c.top <= P.yA), 'a vine up to the second wall');
  }
});

test('what a miss costs: nothing on the first wall; from the second on one heart, on every storey of it (missFloors)', () => {
  for (const s of BOTH) {
    const P = places72(s), rows = layout72(s).beats.flatMap((b) => (b.missFloors ?? []).map((m) => ({ ...m, beat: b.name })));
    assert.deepEqual(rows.map((m) => m.y), P.B.ys.slice(0, -1));
    assert.ok(rows.every((m) => m.beat === 'the second wall' && m.x0 === P.B.x0 && m.x1 === P.B.x1));
  }
});

test('the last picture: nine seconds at most, up past both noses and the great water slowly enough to know them again', () => {
  for (const s of BOTH) {
    const P = places72(s), way = flight72(P), up = way.slice(-3), [low, high] = up;
    assert.ok(way[way.length - 1].t <= 9, `${way[way.length - 1].t} s`);
    for (const n of layout72(s).beats.flatMap((b) => b.noses ?? []).filter((q) => q.x > P.B.x0)) assert.ok(n.y < low.y && n.y > high.y && Math.abs(n.x - low.x) < 180, `the nose at ${n.y}: passed on the way up`);
    assert.ok((low.y - high.y) / (high.t - low.t) < 1500, `${Math.round((low.y - high.y) / (high.t - low.t))} px a second`);
  }
});
