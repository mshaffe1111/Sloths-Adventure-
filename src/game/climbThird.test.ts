/** 7-2's first third as a toy (DIRECT-52; direct/thirdHarness.ts): it lays on both settings, each storey has both ways up, and no rise of the stair asks for more than one easy hop */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STOREYS, THIRD, THIRD_TOY, thirdPlaces } from './direct/thirdHarness.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';

/** what a tapped hop clears with room to spare (px; he rises 97) */
const EASY_HOP = 85;
const P = thirdPlaces();

test('it lays on both settings: three stones with all their places, one nose, and nothing refused', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = buildThreadFixtureStage(threadFixtureLevel(THIRD_TOY), s);
    assert.equal(st.climbStones?.length, 1);
    assert.equal(st.climbStones![0].stones.reduce((a, q) => a + q.places.length, 0), STOREYS.reduce((a, q) => a + q.stones.length, 0), 'every place is laid');
    assert.equal(st.noses?.length, 1);
  }
});

test('the stair: a foothold half way up every rise, an open end over it, every step one easy hop; it leads from the door to the plank by the next door', () => {
  STOREYS.forEach((s, k) => {
    if (!s.beams) return;
    assert.equal(s.beams % 2, 1, `storey ${k + 1}: an odd number of beams, or the stair ends at the far side`);
    const beams = P.beams.filter((b) => b.k === k), pegs = P.pegs.filter((q) => q.y < P.ys[k] && q.y > P.ys[k + 1]).sort((a, b) => b.y - a.y);
    assert.equal(pegs.length, beams.length + 1);
    [...beams.map((b) => b.y), P.ys[k + 1]].forEach((y, i) => {
      const from = i ? beams[i - 1].y : P.ys[k], q = pegs[i];
      assert.ok(from - q.y <= EASY_HOP && q.y - y <= EASY_HOP, `storey ${k + 1}, rise ${i + 1}: ${from - q.y} and ${q.y - y}`);
      const over = beams[i];
      if (over) assert.ok(q.x + THIRD.peg / 2 <= over.x0 || q.x - THIRD.peg / 2 >= over.x1, `storey ${k + 1}, rise ${i + 1}: the beam lies over its foothold`);
    });
  });
});

test('the stones: from each to the next, and from the last to the floor over it, one hop', () => {
  let at = 0;
  STOREYS.forEach((s, k) => {
    if (!s.stones.length) return;
    const ys = [P.ys[k], ...s.stones.map((_, i) => P.places[at + i].y), P.ys[k + 1]];
    at += s.stones.length;
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i - 1] - ys[i] <= EASY_HOP && ys[i - 1] > ys[i], `storey ${k + 1}, hop ${i}: ${ys[i - 1] - ys[i]} px`);
  });
});
