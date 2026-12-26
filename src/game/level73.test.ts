/** 7-3 "The Hollow Crowns" (direct/level73.ts, DIRECT-61): what the level promises, held on both settings */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layout73, MARKS_73, WORDS_73 } from './direct/level73.ts';
import { CROWNS_TOY } from './direct/level73.ts';
import { CHAIR } from './chairWall.ts';
import { DOT_HINTS } from './finds.ts';
import { busiestScreen, PER_SCREEN } from './petals.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { RealPlay } from './realPlay.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { ChairWallPiece } from './pieces/chairWallPiece.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const all = <K extends keyof DirectLayout['beats'][number]>(s: Setting, k: K) => layout73(s).beats.flatMap((b) => (b[k] ?? []) as never[]) as Array<NonNullable<DirectLayout['beats'][number][K]> extends Array<infer Q> ? Q : never>;
const FIVE = [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0], [2, 0, 4, 1, 3], [1, 4, 0, 3, 2], [3, 1, 2, 4, 0], [0, 4, 1, 3, 2]];
/** the level with his order given, no carving to play */
const sim = (s: Setting, order: number[]): RealPlay => chairToy(CROWNS_TOY, (q) => { const L = layout73(q); for (const b of L.beats) { delete b.pictures; delete b.lookAlong; b.chairWalls = b.chairWalls?.map((w) => ({ ...w, from: w.from.map((_, i) => (i ? [0, 1, 2, 3, 4] : order)), shows: undefined })); } return L; }, s);

test('ten chairs and the eleventh: the five he meets alone are the five of the second carving, each once; one plain chair, and it is the last', () => {
  for (const s of SETTINGS) {
    const lone = all(s, 'loneChairs'), fallen = all(s, 'fallenChairs');
    assert.deepEqual([...lone.filter((c) => c.animal !== null), ...fallen].map((c) => c.animal).sort(), [5, 6, 7, 8, 9]);
    assert.deepEqual(lone.filter((c) => c.animal === null).map((c) => c.x), [MARKS_73[s].eleventh.x]);
    assert.deepEqual(all(s, 'chairWalls').map((w) => [w.mode, w.way ?? 'up', w.from.length]), [['stays', 'up', 1], ['goes', 'down', 1], ['asks', 'up', 2]]);
  }
});

test('the first chair that leaves him, the toucan\'s, stands over a dry dip, and nobody gets over it but by that chair: too wide to jump, its far side too high to climb, a step back up on the near side; every other one stands over water, and there is no ground between the flag and the bank', () => {
  for (const s of SETTINGS) {
    const M = MARKS_73[s], floors = all(s, 'floors'), toucan = all(s, 'loneChairs').find((c) => c.animal === 7)!, under = floors.find((f) => f.x0 < toucan.x && f.x1 > toucan.x)!, [d0, d1] = M.dip;
    assert.ok(toucan.x < M.edge && under.y - M.terrace >= 230, 'its far side is over his double jump, the landing help and all'); assert.ok(under.y - toucan.y <= 140 && toucan.y - M.terrace <= 120, 'from the floor on to the chair, and from the chair up'); assert.ok(floors.some((f) => f.x0 === d0 && f.x1 < toucan.x - 60 && f.y - M.terrace <= 120), 'the step back up');
    for (const from of [110, 60, 25]) for (let k = 5; k < 22; k += 2) {
      const r = sim(s, FIVE[0]); r.useRealInput(); r.stand(d0 - from, M.terrace); for (let i = 0; i < 4; i++) r.frame({});
      const seat = (r.stage as unknown as { loneChairs: Array<{ animal: number | null; seat: number }> }).loneChairs.find((c) => c.animal === 7)!.seat; let air = 0, on = false, over = false;
      for (let f = 0; f < 240 && !over; f++) { const g = r.p.grounded; on ||= g && r.standingOn === seat; air = g ? 0 : air + 1; const press = g ? r.p.x > d0 - 30 && f % 3 === 0 : air === k; r.frame({ right: true, press, jump: press || r.p.vy < 0 }); over = r.p.grounded && r.p.x > d1 - 10 && r.p.y < M.terrace + 5; }
      assert.ok(!over || on, `${s}: over the dip without the toucan (from ${from}, second jump after ${k})`);
    }
    for (const c of [M.frog, M.elephant, M.monkey]) assert.ok(all(s, 'water').some((w) => w.kind === 'gray' && w.x0 < c.x && w.x1 > c.x));
    assert.ok(!floors.some((f) => f.x1 > M.edge && f.x0 < M.bank - 10 && f.y < M.court + 40), 'no floor over the water');
  }
});

test('three flags: before each carving, and where the ground ends; a put-back never costs him a carving or the channel again', () => {
  for (const s of SETTINGS) { const M = MARKS_73[s]; assert.deepEqual(all(s, 'flags').map((f) => f.x), [700, M.edge - 110, M.bank + 106]); assert.ok(M.bank + 106 < M.second - 134, 'he is put back out of the carving\'s reach');
    // (the third clear between the gate and the carving's picture: the painted flag is about 60 wide)
    const g = all(s, 'floors').find((q) => q.stone === 'gate')!; assert.ok(M.bank + 106 > g.x1 + 10 && M.bank + 106 + 60 < M.second - 108, 'pole and cloth stand free'); }
});

test('the snail: one find, on the sill between the two fives, off the way up, under nothing that moves, far from flag, door and carving; the hint is the lead\'s', () => {
  assert.equal(DOT_HINTS.w7_snail, 'The Hollow Crowns. Ten chairs, and not one is for him.');
  for (const s of SETTINGS) {
    const M = MARKS_73[s], f = all(s, 'finds'); assert.deepEqual(f.map((q) => [q.id, q.floor]), [['w7_snail', M.terrace]]);
    const x = f[0].x, L = layout73(s), seats = [0, 1, 2, 3, 4].map((c) => M.ten + (c + 0.5) * CHAIR.col);
    assert.ok(x > Math.max(...seats) + CHAIR.w / 2 - 4 && x < M.ten + 284, 'beside the last column of seats, before the shaft\'s wall');
    for (const q of [...all(s, 'flags').map((k) => [k.x, k.floor]), [L.exit.x, L.exit.floor], ...all(s, 'pictures').map((k) => [k.x, k.floor])]) assert.ok(Math.hypot(q[0] - x, q[1] - M.terrace) > 200, `${q}`);
    // (from the first seat over it, and from where he lands on the sill, he does not take it by chance)
    assert.ok(Math.hypot(x - Math.max(...seats), 80 - 6) > 40 && x - (M.ten + 125) > 100);
  }
});

test('the lead\'s words, one place each', () => {
  assert.deepEqual(WORDS_73, { name: 'The Hollow Crowns', goal: 'Give everybody back their chair.', court: "That's this court. That's me.", first: 'First one in, first one up.', next: 'Who did I sit down next?' });
  for (const s of SETTINGS) assert.deepEqual([all(s, 'says').map((q) => [q.text, q.story]), all(s, 'words').map((q) => q.word)], [[[WORDS_73.court, 'Pokey'], [WORDS_73.first, 'Pokey'], [WORDS_73.next, 'Pokey']], ['STEP.']]);
});

test('a thumb that never looks, holding right and jumping from the flag, ends in the water at least 9 times of 10; on Normal it is a heart, on Easy none, and he is back at the flag', () => {
  for (const s of SETTINGS) {
    const M = MARKS_73[s]; let wet = 0, n = 0;
    for (const o of FIVE) for (let k = 0; k < 6; k++) {
      const r = sim(s, o); r.useRealInput(); r.safe = false; r.stand(M.edge - 90, M.terrace); for (let i = 0; i < 6; i++) r.frame({});
      const hp = r.p.hp!; let air = 0, last = r.p.x, back = false;
      for (let f = 0; f < 400 && !back && !(r.p.grounded && r.p.x > M.bank - 12 && r.p.y > M.court - 10); f++) { const g = r.p.grounded; air = g ? 0 : air + 1; const press = g ? f % 3 === 0 : air === 10 + k; r.frame({ right: true, press, jump: press || r.p.vy < 0 }); back = r.p.x < last - 200; last = r.p.x; }
      n++; if (back) { wet++; assert.ok(Math.abs(r.p.x - (M.edge - 110)) < 40, `back at ${r.p.x}`); assert.equal(hp - r.p.hp!, s === 'easy' ? 0 : 1, `${s}: ${hp} to ${r.p.hp}`); }
    }
    assert.ok(wet >= n * 0.9, `${s}: ${wet} of ${n} in the water`);
  }
});

// (12-24: carved in stone, the terrace's end was no ground any more to be set back on, and whoever missed came back before the dip. A test that begins on it never saw that: he comes the way he comes)
test('a miss in the channel costs the way back to the terrace\'s end and no further, though he has stood on the terrace before the dip', () => {
  for (const s of SETTINGS) {
    const M = MARKS_73[s], r = sim(s, FIVE[0]); r.safe = false;
    for (const x of [M.dip[0] - 100, M.edge - 60]) { r.stand(x, M.terrace); for (let i = 0; i < 12; i++) r.frame({}); }
    r.stand(M.frog.x, M.frog.y); let low = 0; for (let i = 0; i < 260 && !(low > M.court && r.p.grounded); i++) { r.frame({}); low = Math.max(low, r.p.y); }
    assert.ok(low > M.court, 'he has been in the water'); assert.ok(r.p.x > M.dip[1] && r.p.y === M.terrace, `${s}: back at ${r.p.x}, ${r.p.y}`);
  }
});

// (the ones he left hanging on the way down can be in one picture with those that lie under the ten; both as they really hang and lie, not where the lay parks them)
test('never more than six petals in one picture', () => {
  for (const s of SETTINGS) for (const o of FIVE) {
    const r = sim(s, o), M = MARKS_73[s], w = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece; r.safe = false;
    r.stand(M.ten - 60, M.court); for (let i = 0; i < 60; i++) r.frame({});
    // (his order is given here, so the ten's do not fall: they lie evenly along the wall's foot, chairWallPiece.ts loose())
    const hang = w.walls[1].petals.flatMap((q) => (q && !q.collected ? [{ x: q.x, y: q.y }] : [])), n = all(s, 'chairWalls').find((q) => q.x === M.ten)!.shakes!; assert.deepEqual([hang.length, n], [3, 3]);
    const P = [...hang, ...Array.from({ length: n }, (_, k) => ({ x: M.ten + ((k + 0.5) * CHAIR.cols * CHAIR.col) / n, y: M.court - 30 })), ...all(s, 'petals').map((q) => ({ x: q.x, y: q.floor - 34 }))];
    const b = busiestScreen(P); assert.ok(b.n <= PER_SCREEN, `${s} ${o}: ${b.n} at ${b.x}, ${b.y}`);
  }
});

test('back at the flag everybody sits again, and his order is kept', () => {
  const r = sim('normal', FIVE[2]), M = MARKS_73.normal, w = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece;
  r.safe = false; r.stand(M.frog.x, M.frog.y); for (let i = 0; i < 150; i++) r.frame({});
  assert.ok(r.p.x < M.edge, 'the frog has gone from under him, and he is back');
  for (let i = 0; i < 30; i++) r.frame({});
  assert.ok(w.walls[1].seats.every((q) => !q.broken)); assert.deepEqual(w.walls[1].run.order, FIVE[2]);
});

test('nothing lies over the open carving: the page hides the hearts and the goal, and a card waits, from the moment it opens till he is out of it (ENG-W7DIG c0b5d03d2)', () => {
  const root = document.documentElement as unknown as { dataset?: Record<string, string> }, had = root.dataset; root.dataset ??= {};
  try {
    const r = chairToy(CROWNS_TOY, (s) => layout73(s), 'normal'), e = r.e as unknown as { guideView(o: object): { storyPanel?: boolean }; pieces: Array<{ kind: string }> }, pic = e.pieces.find((q) => q.kind === 'picture') as unknown as { run: unknown };
    const told = () => [root.dataset!.pictureOpen === '1', !!e.guideView({}).storyPanel];
    r.stand(820, MARKS_73.normal.court); assert.deepEqual(told(), [false, false]);
    for (let f = 0; f < 200 && !pic.run; f++) r.frame({});
    assert.ok(pic.run); assert.deepEqual(told(), [true, true]);
    for (let f = 0; f < 200 && pic.run; f++) r.frame(f < 40 ? {} : { down: true });
    assert.ok(!pic.run, 'he is out'); assert.deepEqual(told(), [false, false]);
  } finally { if (had) root.dataset = had; else delete root.dataset; }
});

test('nobody flies past his own stair: from the monkey, whatever the rhythm of two jumps to the right, he meets one of his five or the water (the gate; READ-1 flew over it, both ways up)', () => {
  for (const s of SETTINGS) {
    const M = MARKS_73[s]; let past = 0, n = 0;
    for (const o of FIVE) for (let k = 5; k < 21; k += 3) {
      const r = sim(s, o); r.useRealInput(); r.safe = false; r.stand(M.monkey.x, M.monkey.y); for (let i = 0; i < 6; i++) r.frame({});
      const w = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'chairWall') as unknown as ChairWallPiece; let met = false, dry = false, last = r.p.x;
      for (let f = 0; f < 200 && !dry && !met; f++) { met = r.p.grounded && w.walls[1].laid.seats.includes(r.standingOn); const press = f === 0 || f === k; r.frame({ right: true, press, jump: press || r.p.vy < 0 }); if (r.p.x < last - 200) break; last = r.p.x; dry = r.p.grounded && r.p.x > M.bank - 24 && r.p.y > M.court - 10; }
      n++; if (dry && !met) past++;
    }
    assert.ok(past <= n * 0.02, `${s}: ${past} of ${n} past all five`);
  }
});
