/** BRING HER ALONG (pieces/alongPiece.ts; ENG-W5F): 8-5's idea 1 in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { ALONG_WAY as A, MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { AlongPiece } from './pieces/alongPiece.ts';

const toy = () => { const sim = chairToy(MOTH_TOY, (z) => mothLayout('along', z), 'normal'), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x); return { sim, p: sim.p, big, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'along') as unknown as AlongPiece }; };

test('he only walks: over the first gap on air, up the step, off it, and still has her at the last edge', () => {
  const { sim, p, big, piece } = toy();
  sim.stand(A.she - 200, big[0].y);
  let air = 0;
  for (let t = 0; t < 14 && p.x < big[1].x + big[1].width - 30; t += DT) { sim.frame({ right: true }); if (piece.has === 'hangs') air += DT; }
  assert.equal(piece.has, 'walks');
  assert.ok(air > 0.8 && air < 2, `on air ${air.toFixed(1)} s`);
  assert.ok(!piece.log.some((l) => l.what === 'fell' || l.what === 'push'));
});

test('the last gap: far out and a push gets him over; too early, never, or without her does not', () => {
  const go = (after: number, her = true) => {
    const { sim, p, big, piece } = toy(), edge = big[1].x + big[1].width;
    if (her) { piece.m.x = edge - 160; piece.m.y = big[1].y - 128; } else piece.m.x = -9000;
    sim.stand(edge - 200, big[1].y);
    let hung = 0, air = 0;
    for (let t = 0; t < 7; t += DT) {
      const pad: Pad = { right: true };
      if (piece.has === 'hangs') { hung += DT; if (hung >= after) pad.press = pad.jump = true; } else if (hung > 0) pad.jump = true;
      if (!her) { if (p.grounded && p.x > edge - 10 && p.x < edge + 30) { pad.press = pad.jump = true; air = 1; } else if (air) { air++; pad.jump = true; pad.press = air === 13; } }
      sim.frame(pad);
      if (p.grounded && p.x > big[2].x) return true;
      if (piece.log.some((l) => l.what === 'fell')) return false;
    }
    return false;
  };
  for (const s of [1.3, 1.5, 1.7]) assert.ok(go(s), `pushed off after ${s} s`);
  assert.ok(!go(0.3) && !go(0.7), 'too early');
  assert.ok(!go(99), 'he never pushes');
  assert.ok(!go(0, false), 'without her');
});

test('a flick on the ground pushes her off: she sits, sulks, hovers where she sat, and his hands close again when he walks under her', () => {
  const { sim, p, big, piece } = toy();
  sim.stand(A.she - 100, big[0].y);
  for (let k = 0; k < 14; k++) sim.frame({ right: true });
  for (let k = 0; k < 20; k++) sim.frame({});
  assert.equal(piece.has, 'walks');
  sim.frame({ press: true, jump: true });
  for (let k = 0; k < 6; k++) sim.frame({ jump: true });
  assert.equal(piece.has, 'no');
  for (let k = 0; k < 110; k++) sim.frame({});
  if (piece.has === 'no') { assert.equal(piece.m.mode, 'wait'); assert.ok(Math.abs(piece.m.y - (big[0].y - 128)) < 6); for (let k = 0; k < 120 && piece.has === 'no'; k++) sim.frame(piece.m.x > p.x ? { right: true } : { left: true }); }
  assert.equal(piece.has, 'walks');
});

test('she goes the way he goes: off an edge to the left, too, and he is over on the other side', () => {
  const { sim, p, big, piece } = toy();
  piece.m.x = big[1].x + 120; piece.m.y = big[1].y - 128;
  sim.stand(big[1].x + 220, big[1].y);
  for (let t = 0; t < 5 && !(p.grounded && p.x < big[0].x + big[0].width - 60); t += DT) sim.frame({ left: true });
  assert.ok(p.grounded && piece.has === 'walks' && p.x < big[0].x + big[0].width, `${p.x.toFixed(0)}, ${piece.has}`);
});

test('the two petals hang out of reach of his own two hops, from the edge as from the far bank; over the first gap any push off her has the first, over the last one a push that brings him over has the second', () => {
  // (alone: two hops, from here and there before the edge, the second sooner and later)
  for (const gap of [0, 1] as const) for (const start of [15, 45, 90]) for (let second = 5; second <= 26; second += 7) {
    const { sim, p, big, piece } = toy(), edge = big[gap].x + big[gap].width;
    piece.m.x = -9000; sim.stand(edge - start - 90, big[gap].y);
    let n = -1;
    for (let k = 0; k < 70 && !(n > 3 && p.grounded); k++) { if (n < 0 && p.x > edge - start) n = 0; else if (n >= 0) n++; sim.frame(n < 0 ? { right: true } : { right: true, jump: true, press: n === 0 || n === second }); }
    assert.equal(piece.got[gap], 0, `alone, gap ${gap + 1}, ${start} px before the edge, ${second}`);
  }
  const push = (gap: 0 | 1, after: number) => {
    const { sim, p, big, piece } = toy(), edge = big[gap].x + big[gap].width;
    piece.m.x = edge - 160; piece.m.y = big[gap].y - 128; sim.stand(edge - 200, big[gap].y);
    let hung = 0;
    for (let t = 0; t < 7; t += DT) { const pad: Pad = { right: true }; if (piece.has === 'hangs') { hung += DT; if (hung >= after) pad.press = pad.jump = true; } else if (hung) pad.jump = true; sim.frame(pad); if (hung && p.grounded && p.x > big[gap + 1].x) return piece.got[gap] > 0; if (piece.log.some((l) => l.what === 'fell')) return null; }
    return null;
  };
  for (const s of [0.2, 0.5, 0.8]) assert.equal(push(0, s), true, `first gap, pushed off after ${s} s`);
  for (const s of [1, 1.2, 1.4]) assert.equal(push(1, s), true, `last gap, pushed off after ${s} s`);
});

test('a fall is no way to fetch her: put back he finds her where she was when he left the bank; nothing is lost, and the way back to her is one he can go alone', () => {
  const { sim, p, big, piece } = toy(), edge = big[1].x + big[1].width, hp = p.hp;
  piece.m.x = A.she; piece.m.y = big[0].y - 128;
  // (forward over the last gap without her)
  sim.stand(edge - 150, big[1].y);
  for (let k = 0; k < 400 && !piece.log.some((l) => l.what === 'fell'); k++) sim.frame({ right: true });
  assert.ok(piece.log.some((l) => l.what === 'fell'));
  for (let k = 0; k < 60; k++) sim.frame({});
  assert.ok(p.grounded && p.x > big[1].x && p.hp === hp, 'on the bank he left');
  assert.ok(Math.abs(piece.m.x - A.she) < 20 && piece.has === 'no', `she is where she was: ${piece.m.x.toFixed(0)}`);
  // (back toward her, and into the gap: the same)
  sim.stand(big[1].x + 90, big[1].y);
  for (let k = 0; k < 400 && piece.log.filter((l) => l.what === 'fell').length < 2; k++) sim.frame({ left: true });
  for (let k = 0; k < 60; k++) sim.frame({});
  assert.ok(p.grounded && p.x > big[1].x && Math.abs(piece.m.x - A.she) < 20, 'and she has not crossed over to him');
  // (two hops, and he is with her)
  sim.stand(big[1].x + 200, big[1].y);
  let n = -1;
  for (let k = 0; k < 200 && piece.has === 'no'; k++) { if (n < 0 && p.x < big[1].x + 40) n = 0; else if (n >= 0) n++; sim.frame({ left: true, jump: n >= 0 && n < 40, press: n === 0 || n === 14 }); }
  assert.equal(piece.has, 'walks');
});
