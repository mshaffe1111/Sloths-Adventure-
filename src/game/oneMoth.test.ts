/** ONE MOTH ALL THROUGH (pieces/oneMothPiece.ts; ENG-W5F) in 8-5's gray toy, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { OneMothPiece } from './pieces/oneMothPiece.ts';

const toy = () => { const sim = chairToy(MOTH_TOY, (z) => mothLayout('whole', z), 'normal'), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x); return { sim, p: sim.p, big, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as OneMothPiece }; };

test('on every bank the one moth is in the part he is in, there within a second, and nobody else is seen; he goes back, and so does she', () => {
  const { sim, p, big, piece } = toy();
  // (bank -> part: before the first gap; the two banks of the walk with her; before the cliff; on top of it)
  const parts = [0, 1, 1, 2, 3];
  for (const k of [0, 1, 2, 3, 4, 3, 1, 0, 4]) {
    const q = big[k];
    piece.leg.leaves();
    sim.stand(q.x + (k === 1 || k === 2 ? 90 : q.width - 330), q.y);
    let there = NaN;
    for (let t = 0; t < 1.6; t += DT) {
      sim.frame({});
      assert.ok(piece.legs.filter((z) => !z.quiet).length === 1, 'one moth');
      const m = piece.her();
      if (Number.isNaN(there) && piece.at === parts[k] && Math.abs(m.x - p.x) < 1100 && (m.mode === 'wait' || m.mode === 'held')) there = t;
    }
    assert.equal(piece.at, parts[k], `bank ${k}`);
    assert.ok(there <= 1.2, `bank ${k}: there after ${there.toFixed(1)} s`);
  }
});

test('she is crosser from part to part, and what he said in one part is not heard in the next', () => {
  const { piece } = toy(), moods = piece.legs.map((_, i) => piece.her(i).mood ?? 0);
  assert.ok(moods.every((q, i) => !i || q > moods[i - 1]), moods.join(' '));
  for (const q of piece.legs) { (q as unknown as { said: unknown }).said = { text: 'Sorry!', t: 0 }; q.leaves(); assert.equal((q as unknown as { said: unknown }).said, null); }
});
