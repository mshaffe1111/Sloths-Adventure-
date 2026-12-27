/** A STONE WITH A LETTER IN IT (slabRow.ts, pieces/slabPiece.ts; ENG-W7SENTRY), on the real engine at 30 frames and its toy (7-77): DIRECT-63's first beat of 7-5, ruled by the lead 12-23. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HALL5, SLAB_TOY, slabToyLayout } from './direct/slabHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { layDirect } from './direct/lay.ts';
import { CUTS, SLAB, type SlabRow } from './slabRow.ts';
import type { SlabPiece } from './pieces/slabPiece.ts';

const BOTH = ['normal', 'easy'] as const;
function onToy<R>(s: (typeof BOTH)[number], fn: (r: RealPlay, k: SlabPiece, had: (m: string) => boolean) => R): R {
  setDifficulty(s); DIRECT_LEVELS[SLAB_TOY] = { id: SLAB_TOY, layouts: [{ normal: slabToyLayout('normal'), easy: slabToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(SLAB_TOY), () => { const r = new RealPlay(SLAB_TOY, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; moments: string[] }; r.safe = false; return fn(r, e.pieces.find((q) => q.kind === 'slab') as unknown as SlabPiece, (m) => e.moments.includes(m)); }); } finally { delete DIRECT_LEVELS[SLAB_TOY]; setDifficulty('normal'); }
}

test('HE SPELLS IT WITH HIS FEET: he runs down the hall and each stone loses its dust as he comes onto it, in 0.6 s; nothing stops him, nothing moves, nothing hurts', () => {
  for (const s of BOTH) onToy(s, (r, k, had) => {
    const hp = r.p.hp, words: string[] = ['']; let j = 0, slow = 0; for (let i = 0; i < 10; i++) r.frame({}); assert.equal(k.word, '');
    for (let i = 0; i < 400 && r.p.x < 2400; i++) {
      const lip = r.p.grounded && HALL5.edges.some(([a]) => a - r.p.x < 26 && a - r.p.x > -4); if (lip) j = 10; r.frame({ right: true, press: lip, jump: j-- > 0 }); if (i > 15 && r.p.grounded && r.p.vx < 200) slow++;
      if (r.p.grounded) assert.equal(r.p.y, HALL5.floor, 'plain stone never moves'); if (k.word !== words[words.length - 1]) words.push(k.word);
      for (const q of k.slabs) { const over = r.p.x - (q.row.x - SLAB.wide / 2); if (over < 0) assert.ok(Number.isNaN(q.t), `${q.row.letter} at ${q.row.x} before he is there`); if (over > 20 && r.p.grounded) assert.ok(!Number.isNaN(q.t), `${q.row.letter} at ${q.row.x}, he at ${r.p.x.toFixed(0)}`); }
    }
    assert.deepEqual(words, ['', 'F', 'FL', 'FLO', 'FLOO', 'FLOOR']); assert.equal(slow, 0, 'he never slows down'); assert.ok(had('slab:1') && had('slab:5') && had('slabs:all')); assert.equal(r.p.hp, hp);
    // (0.6 s, by the clock)
    assert.ok(k.slabs.every((q) => q.out === 1)); assert.equal(SLAB.runs, 0.6);
  });
});

test('Only his step does it: not a hop over it, not his standing beside it; and clean is clean, after a lost try too', () => {
  onToy('normal', (r, k) => {
    const s = k.slabs[1], to = (x: number, y: number) => { Object.assign(r.p, { x, y, vx: 0, vy: 0, grounded: y === HALL5.floor }); }; to(s.row.x - 125, HALL5.floor); for (let i = 0; i < 20; i++) r.frame({}); assert.ok(Number.isNaN(s.t), 'beside it');
    to(s.row.x, HALL5.floor - 90); r.frame({}); assert.ok(Number.isNaN(s.t), 'in the air over it'); for (let i = 0; i < 25; i++) r.frame({}); assert.ok(s.out > 0.5, 'and down on it'); for (let i = 0; i < 20; i++) r.frame({}); const t = s.t; assert.equal(s.out, 1);
    to(60, HALL5.floor); (k as unknown as { respawn?: (h: unknown) => void }).respawn?.(null); for (let i = 0; i < 10; i++) r.frame({}); assert.ok(s.out === 1 && s.t > t, 'after a put-back it is clean still'); assert.equal(k.word, 'L');
  });
});

test('every letter of the alphabet can be cut, inside its frame', () => { for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { assert.ok(CUTS[l]?.length, l); for (const L of CUTS[l]) { assert.ok(L.length > 1, l); for (const [a, b] of L) assert.ok(a >= 0 && a <= 4 && b >= 0 && b <= 6, l); } } assert.equal(Object.keys(CUTS).length, 26); });

test('a bad row throws, in words', () => {
  const bad = (f: (r: SlabRow[]) => void, say: RegExp) => { const L = structuredClone(slabToyLayout('normal')); f(L.beats[0].slabs!); assert.throws(() => layDirect(threadFixtureLevel(SLAB_TOY), L, 'normal'), say); };
  for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(SLAB_TOY), slabToyLayout(s), s));
  bad((r) => { r[0].letter = 'fl'; }, /one letter, A to Z/); bad((r) => { r[1].x = 960; }, /no floor under all 220 px/); bad((r) => { r[1].x = r[0].x + 230; }, /under 250 px from it/); bad((r) => { r[2].floor += 30; }, /no floor under all 220 px/);
  const L = structuredClone(slabToyLayout('normal')); L.beats[0].floors![0].thin = 60; assert.throws(() => layDirect(threadFixtureLevel(SLAB_TOY), L, 'normal'), /its floor is 60 px deep: 130 or more/);
});
