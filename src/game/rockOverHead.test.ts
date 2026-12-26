/** ITS ROCK STOPS HIS HEAD (READ-2 went through a tunnel's roof, 12-23; dugHallPiece.ts rock, ENG-W7DIG): any thumb at all in any dug hall, and he is never inside the rock of it. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DUG_ROW } from './direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { BAY, colAt, dugCols, leftOf, rockAt, rowAt, topOf } from './dugHall.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { DigGame } from './pictures/dig.ts';
import { digHand } from '../../tools/difficulty/digHand.ts';

const HAND = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } } as const;
function dug(kind: string, seed: number, set: 'normal' | 'easy') {
  const r = chairToy(DIG_TOY, (s) => digHallLayout(s, kind, seed), set), find = <X,>(k: string) => (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k) as unknown as X, W = find<PicturePiece>('picture'), H = find<DugHallPiece>('dugHall');
  for (let i = 0; i < 300 && r.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) r.frame({ right: true });
  for (let i = 0; i < 150 && !W.run?.full; i++) r.frame({});
  const g = (W.run as unknown as { game: { game: DigGame } }).game.game, hand = digHand(g, 'ordinary', seed, 'neat');
  for (let i = 0; i < 240 * 30 && !g.done; i++) { const w = hand(DT); r.frame(w ? HAND[w] : {}); }
  for (let i = 0; i < 500 && H.mode !== 'open'; i++) r.frame({});
  assert.equal(H.mode, 'open'); r.useRealInput(); return { r, H, h: H.hall };
}

test('six halls, 200 starts in each, eight seconds of any thumb: his body is never in the rock', () => {
  let tries = 0, hops = 0;
  for (const kind of ['dig-short', 'dig-second', 'dig-deep']) for (const set of ['normal', 'easy'] as const) {
    const { r, h, H } = dug(kind, set === 'easy' ? 2 : 1, set), floors: Array<[number, number]> = [];
    for (let c = 0; c < dugCols(h); c++) for (let k = 1; k < h.rows.length; k++) if (!rockAt(h, c, k) && rockAt(h, c, k + 1)) floors.push([c, k]);
    for (let t = 1; t <= 200; t++) {
      let q = t * 104729 + kind.length * 31; const rnd = () => ((q = (Math.imul(q, 1664525) + 1013904223) >>> 0) >>> 8) / 0x1000000;
      H.respawn();
      const [c, k] = floors[Math.floor(rnd() * floors.length)], x = Math.max(leftOf(h, c) + 24, Math.min(leftOf(h, c + 1) - 24, leftOf(h, c) + rnd() * BAY.w));
      Object.assign(r.p, { hanging: false, climbing: false, vx: 0, vy: 0 }); r.stand(x, topOf(h, k + 1)); r.frame({});
      let pad: Pad = {}, n = 0;
      for (let f = 0; f < 8 * 30; f++) {
        if (n-- <= 0) { n = 1 + Math.floor(rnd() * 18); const d = rnd(), press = rnd() < 0.45; if (press) hops++; pad = { ...(rnd() < 0.75 ? (rnd() < 0.5 ? { left: true } : { right: true }) : {}), ...(d < 0.25 ? { down: true } : d < 0.5 ? { up: true } : {}), ...(press ? { press: true, jump: true } : {}) }; }
        r.frame(pad); pad = { ...pad, press: false };
        // (his body, from his knees to his chin, as the walls hold him)
        const p = r.p; if (p.dugHold) continue;
        for (const up of [30, 70]) { const a = colAt(h, p.x), b = rowAt(h, p.y - up); if (a >= 0 && a < dugCols(h) && b > 0 && b < h.rows.length) assert.ok(!rockAt(h, a, b), `${kind} ${set}, try ${t}, ${(f / 30).toFixed(1)} s: in the rock at column ${a}, row ${b}\n${h.rows.join('\n')}`); }
      }
      tries++;
    }
  }
  assert.ok(tries === 1200 && hops > 5000);
});

test('under a tunnel\'s roof a hop is a hop: he bumps his head, comes down where he was, and two jumps are no more', () => {
  const { r, h } = dug('dig-second', 1, 'normal'); let n = 0;
  for (let k = 2; k < h.rows.length; k++) for (let c = 1; c < dugCols(h) - 1; c++) if (!rockAt(h, c, k) && rockAt(h, c, k + 1) && rockAt(h, c, k - 1)) {
    const y = topOf(h, k + 1); Object.assign(r.p, { hanging: false, climbing: false, vx: 0, vy: 0 }); r.stand(leftOf(h, c) + 90, y); r.frame({}); let top = y;
    for (let f = 0; f < 40; f++) { r.frame({ right: f < 20, press: f === 0 || f === 8, jump: f < 20 }); top = Math.min(top, r.p.y); }
    assert.ok(y - top < 60 && y - top > 40, `${(y - top).toFixed(0)} up`); n++;
  }
  assert.ok(n > 3);
});
