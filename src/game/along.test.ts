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

test('the petals hang higher than his own two hops, and she throws him to them', () => {
  for (const her of [true, false]) {
    let best = 0;
    for (let second = 6; second <= 26; second += 4) {
      const { sim, p, big, piece } = toy(), x = piece.m.row.petals![0].x;
      piece.m.x = her ? x : -9000; piece.m.y = big[0].y - 128;
      sim.stand(x, big[0].y);
      for (let k = 0; k < 12; k++) sim.frame({});
      for (let k = 0; k < 45; k++) sim.frame({ press: k === 0 || (!her && k === second), jump: true });
      best = Math.max(best, piece.got[0]);
      assert.ok(p.x > x - 60 && p.x < x + 60);
    }
    assert.equal(best > 0, her, her ? 'off her' : 'alone');
  }
});

test('never a dead end: without her he falls at the last gap twice, loses nothing, and then she comes by herself', () => {
  const { sim, p, big, piece } = toy(), edge = big[1].x + big[1].width, hp = p.hp;
  piece.m.x = 300; piece.m.y = big[0].y - 128;
  sim.stand(edge - 150, big[1].y);
  for (let k = 0, on = true; k < 700 && !piece.log.some((l) => l.what === 'comes'); k++) { if (p.grounded && p.x < edge - 60 && k % 20 === 0) on = false; else on = true; sim.frame(on ? { right: true } : {}); }
  assert.ok(piece.log.some((l) => l.what === 'comes'));
  assert.equal(p.hp, hp);
  for (let k = 0; k < 90 && piece.m.mode !== 'wait' && piece.has === 'no'; k++) sim.frame({});
  assert.ok(Math.abs(piece.m.x - p.x) < 140, 'she is with him');
});
