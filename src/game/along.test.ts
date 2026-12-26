/** BRING HER ALONG (pieces/alongPiece.ts; ENG-W5F): 8-5's idea 1 in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { ALONG_WAY as A, MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { AlongPiece } from './pieces/alongPiece.ts';

const toy = () => { const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('along', z), 'normal')), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x); return { sim, p: sim.p, big, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'along') as unknown as AlongPiece }; };

test('he only walks: over the first gap on air, up the step, off it, and still has her at the last edge', () => {
  const { sim, p, big, piece } = toy();
  sim.stand(A.she - 200, big[0].y);
  let air = 0;
  for (let t = 0; t < 24 /* (the firefly has her for three rounds on the way) */ && p.x < big[1].x + big[1].width - 30; t += DT) { sim.frame({ right: true }); if (piece.has === 'hangs') air += DT; }
  assert.equal(piece.has, 'walks');
  assert.ok(air > 0.8 && air < 2, `on air ${air.toFixed(1)} s`);
  assert.ok(!piece.log.some((l) => l.what === 'fell' || l.what === 'push'));
});

test('the last gap: far out and a push gets him over; too early, never, or without her does not', () => {
  // (an ordinary flick: his finger lifts `off` s later, and his leaf stays shut; 99: it stays, and he glides)
  const go = (after: number, her = true, off = 0.1) => {
    const { sim, p, big, piece } = toy(), edge = big[1].x + big[1].width;
    if (her) { piece.m.x = edge - 160; piece.m.y = big[1].y - 128; } else piece.m.x = -9000;
    sim.stand(edge - 200, big[1].y);
    let hung = 0, air = 0, since = 0;
    for (let t = 0; t < 7; t += DT) {
      const pad: Pad = { right: true };
      if (piece.has === 'hangs') { hung += DT; if (hung >= after) pad.press = pad.jump = true; } else if (hung > 0) pad.jump = (since += DT) < off;
      if (!her) { if (p.grounded && p.x > edge - 10 && p.x < edge + 30) { pad.press = pad.jump = true; air = 1; } else if (air) { air++; pad.jump = true; pad.press = air === 13; } }
      sim.frame(pad);
      if (p.grounded && p.x > big[2].x) return true;
      if (piece.log.some((l) => l.what === 'fell')) return false;
    }
    return false;
  };
  for (const s of [1.3, 1.5, 1.7]) for (const off of [0.1, 0.25, 99]) assert.ok(go(s, true, off), `pushed off after ${s} s, the finger down ${off} s`);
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

test('the two petals hang out of reach of his own two hops; over the last gap a push that brings him over has the second (the first hangs over the firefly\'s rounds since 12-26: flyChase.test.ts)', () => {
  // (alone: two hops, from here and there before the edge, the second sooner and later)
  for (const gap of [1] as const) for (const start of [15, 45, 90]) for (let second = 5; second <= 26; second += 7) {
    const { sim, p, big, piece } = toy(), edge = big[gap].x + big[gap].width;
    piece.m.x = -9000; sim.stand(edge - start - 90, big[gap].y);
    let n = -1;
    for (let k = 0; k < 70 && !(n > 3 && p.grounded); k++) { if (n < 0 && p.x > edge - start) n = 0; else if (n >= 0) n++; sim.frame(n < 0 ? { right: true } : { right: true, jump: true, press: n === 0 || n === second }); }
    assert.equal(piece.got[gap], 0, `alone, gap ${gap + 1}, ${start} px before the edge, ${second}`);
  }
  const push = (gap: 1, after: number, off: number, from = 200) => {
    const { sim, p, big, piece } = toy(), edge = big[gap].x + big[gap].width;
    piece.m.x = edge - 160; piece.m.y = big[gap].y - 128; sim.stand(edge - from, big[gap].y);
    let hung = 0, since = 0;
    for (let t = 0; t < 7; t += DT) { const pad: Pad = { right: true }; if (piece.has === 'hangs') { hung += DT; if (hung >= after) pad.press = pad.jump = true; } else if (hung) pad.jump = (since += DT) < off; sim.frame(pad); if (hung && p.grounded && p.x > big[gap + 1].x) return piece.got[gap] > 0; if (piece.log.some((l) => l.what === 'fell')) return null; }
    return null;
  };
  for (const off of [0.1, 0.25, 99]) {
    // (at a walk and at his full pace, as he comes in the level: 12-26, there he swung past under it, however well he pushed off)
    for (const from of [200, 260]) for (const s of [1.1, 1.3, 1.4, 1.5, 1.6]) assert.equal(push(1, s, off, from), true, `last gap, from ${from} px back, pushed off after ${s} s, the finger down ${off} s`);
  }
});

test('he goes on without her: she comes after him, sulking, and never nearer than the edge of his picture; a few steps back and he has her', () => {
  const { sim, p, big, piece } = toy();
  piece.m.x = big[0].x + big[0].width - 60; piece.m.y = big[0].y - 128;
  sim.stand(big[1].x + 60, big[1].y);
  // (as long as he stands by the gap she waits on her side of it)
  for (let k = 0; k < 60; k++) sim.frame({});
  assert.ok(piece.m.x < big[1].x, 'she waits for him');
  let far = 0, near = 9999;
  for (let t = 0; t < 2.2; t += DT) { sim.frame({ right: true }); if (t > 1.2) { far = Math.max(far, p.x - piece.m.x); near = Math.min(near, p.x - piece.m.x); } }
  assert.ok(near > 250 && far < 420, `she is ${near.toFixed(0)} to ${far.toFixed(0)} px behind him`);
  assert.equal(piece.has, 'no');
  for (let k = 0; k < 40; k++) sim.frame({});
  for (let t = 0; t < 2 && piece.has === 'no'; t += DT) sim.frame({ left: true });
  assert.equal(piece.has, 'walks');
});

test('a fall is no way to fetch her: put back he finds her where she was when he left the bank, and nothing is lost', () => {
  const { sim, p, big, piece } = toy(), edge = big[1].x + big[1].width, hp = p.hp;
  // (forward over the last gap without her: she is behind him, and stays there)
  piece.m.x = edge - 520; piece.m.y = big[1].y - 128;
  sim.stand(edge - 150, big[1].y);
  for (let k = 0; k < 30; k++) sim.frame({});
  let was = NaN;
  for (let k = 0; k < 400 && !piece.log.some((l) => l.what === 'fell'); k++) { if (p.grounded) was = piece.home.x; sim.frame({ right: true }); }
  assert.ok(piece.log.some((l) => l.what === 'fell'));
  for (let k = 0; k < 60; k++) sim.frame({});
  assert.ok(p.grounded && p.x > big[1].x && p.hp === hp, 'on the bank he left');
  assert.ok(Math.abs(piece.m.x - was) < 20 && piece.has === 'no', `she is where she was: ${piece.m.x.toFixed(0)}, ${was.toFixed(0)}`);
  // (back toward her over the first gap, and into it: she has not crossed over to him)
  const { sim: s2, p: q, big: b2, piece: e2 } = toy(), side = b2[0].x + b2[0].width - 100;
  e2.m.x = side; e2.m.y = b2[0].y - 128;
  s2.stand(b2[1].x + 90, b2[1].y);
  for (let k = 0; k < 400 && !e2.log.some((l) => l.what === 'fell'); k++) s2.frame({ left: true });
  for (let k = 0; k < 60; k++) s2.frame({});
  assert.ok(q.grounded && q.x > b2[1].x && e2.has === 'no' && e2.m.x < b2[1].x, 'and she has not crossed over to him');
});

test('pushed off over the first gap she waits at its edge, and one ordinary hop back brings him into her reach', () => {
  for (const after of [0.2, 0.5, 0.8]) for (const start of [10, 40, 80]) {
    const { sim, p, big, piece } = toy(), edge = big[0].x + big[0].width;
    piece.m.x = edge - 160; piece.m.y = big[0].y - 128; sim.stand(edge - 200, big[0].y);
    let hung = 0, since = 0;
    for (let t = 0; t < 6 && !(hung && p.grounded && p.x > big[1].x); t += DT) { const pad: Pad = { right: true }; if (piece.has === 'hangs') { hung += DT; if (hung >= after) pad.press = pad.jump = true; } else if (hung) pad.jump = (since += DT) < 0.15; sim.frame(pad); }
    assert.ok(p.grounded && p.x > big[1].x && piece.has === 'no', `over, after ${after} s`);
    for (let k = 0; k < 70; k++) sim.frame({});
    let n = -1;
    for (let k = 0; k < 150 && piece.has === 'no' && !piece.log.some((l) => l.what === 'fell'); k++) { if (n < 0 && p.x < big[1].x + start) n = 0; else if (n >= 0) n++; sim.frame({ left: true, press: n === 0, jump: n >= 0 && n < 5 }); }
    assert.notEqual(piece.has, 'no', `pushed off after ${after} s, one hop ${start} px before the edge; she waits at ${(piece.m.x - edge).toFixed(0)}`);
  }
});
