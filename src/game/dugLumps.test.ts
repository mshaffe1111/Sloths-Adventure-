/** WHAT FELL LIES IN HIS WAY (dugLumps.ts, ENG-W7DIG): where it lies, that it is a hop and no wall, and that no lump ever shuts a road. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DUG_ROW } from './direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { BAY, fallen, leftOf, rockAt, thinAt, thinKey, thinOf, topOf, wholeHall, type Dug, type DugHall } from './dugHall.ts';
import { dugLumps, flats, longestBare, LOOKS, LUMP, lumpBox, mostLumps, type Lump } from './dugLumps.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { DigGame } from './pictures/dig.ts';
import { digHand, type Kind } from '../../tools/difficulty/digHand.ts';

const HAND = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } } as const;
type Piece = { kind: string };
/** one of the three carvings dug on the engine, and its hall fallen */
function dug(kind: string, way: Kind, who: 'sure' | 'ordinary' | 'child', seed: number, set: 'normal' | 'easy' = 'normal') {
  const r = chairToy(DIG_TOY, (s) => digHallLayout(s, kind, seed), set), find = <X,>(k: string) => (r.e.pieces as Piece[]).find((q) => q.kind === k) as unknown as X, W = find<PicturePiece>('picture'), H = find<DugHallPiece>('dugHall');
  for (let i = 0; i < 300 && r.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) r.frame({ right: true });
  for (let i = 0; i < 150 && !W.run?.full; i++) r.frame({});
  const g = (W.run as unknown as { game: { game: DigGame } }).game.game, hand = digHand(g, who, seed, way);
  for (let i = 0; i < 240 * 30 && !g.done; i++) { const w = hand(DT); r.frame(w ? HAND[w] : {}); }
  for (let i = 0; i < 500 && H.mode !== 'open'; i++) r.frame({});
  return { r, H, h: H.hall, ok: g.done && H.mode === 'open' };
}
const tunnel = (cols: number, rows: readonly string[], door = { c: cols - 1, r: rows.length - 1 }): DugHall => ({ x0: 0, y: 0, rows: ['.'.repeat(cols), ...rows], falls: { door } });

test('where they lie: on a flat stretch over three squares, so that he never goes more than three with nothing in his way; one is enough up to seven', () => {
  // (a shaft at each end, a tunnel of `n` squares between them; the door at its right end is a row further down, out of the way)
  const long = (n: number) => { const h = tunnel(n + 2, ['.' + '#'.repeat(n) + '.', '.'.repeat(n + 2), '.' + '#'.repeat(n) + '.', '.' + '#'.repeat(n + 1)], { c: 0, r: 4 }); return { h, L: dugLumps(h) }; };
  assert.deepEqual([1, 2, 3].map((n) => long(n).L.length), [0, 0, 0]);
  for (const [n, k] of [[4, 1], [5, 1], [7, 1], [8, 2], [11, 2]] as const) { const { h, L } = long(n); assert.equal(L.length, k, `${n} squares`); assert.ok(longestBare(h, L) <= LUMP.every, `${n}: ${longestBare(h, L)} bare`); }
  assert.deepEqual(long(5).L.map((q) => q.c), [3], 'in the middle of it');
  assert.ok(LUMP.up >= 30 && LUMP.up <= 45);
});

test('where they never lie: by a wall, on a crust, under a drop, on the heap, in the way out, on a petal; and never the same look twice running', () => {
  let halls = 0, lumps = 0, bare = 0, long = 0;
  for (let s = 1; s <= 400; s++) {
    // (any dig at all, not only ones a carving would let him make)
    let q = s * 7919 + 1; const rnd = (n: number) => ((q = (Math.imul(q, 1664525) + 1013904223) >>> 0) >>> 8) % n;
    const cols = 9, rows = 9, sq = new Map<number, Dug>(), door = { c: 7, r: 7 };
    let x = 1 + rnd(3), y = 1; const put = () => sq.set(y * cols + x, { x, y });
    put(); while (y < 3 + rnd(4)) { y++; put(); }
    for (let k = 0; k < 12; k++) { const to = rnd(3) ? { x: rnd(cols), y } : { x, y: 1 + rnd(rows - 1) }; while (x !== to.x || y !== to.y) { x += Math.sign(to.x - x); y += Math.sign(to.y - y); put(); } }
    while (x !== door.c) { x += Math.sign(door.c - x); put(); } while (y !== door.r) { y += Math.sign(door.r - y); put(); }
    const f = fallen({ x0: 0, y: 0, rows: wholeHall(cols, rows), falls: { squares: [...sq.values()], door, cracks: true } } as DugHall), h = f.hall, thin = new Set(thinOf(h)), petal = { c: rnd(cols), r: 1 + rnd(rows) }, L = dugLumps(h, [petal], s);
    halls++; lumps += L.length;
    assert.ok(L.length <= mostLumps(h));
    L.forEach((l, i) => {
      const at = `seed ${s}, ${l.c},${l.r}\n${h.rows.join('\n')}`;
      assert.ok(!rockAt(h, l.c, l.r) && rockAt(h, l.c, l.r + 1), `it lies on a floor: ${at}`);
      assert.ok(!rockAt(h, l.c - 1, l.r) && !rockAt(h, l.c + 1, l.r), `by a wall: ${at}`);
      { let k = l.r - 1; while (k > 0 && !rockAt(h, l.c, k)) { for (const d of [-1, 1]) assert.ok(rockAt(h, l.c + d, k) || !rockAt(h, l.c + d, k + 1), `a floor ends over it: ${at}`); k--; } assert.ok(k > 0, `open to the hall: ${at}`); if (!rockAt(h, l.c, l.r - 1)) assert.ok(!rockAt(h, l.c - 1, l.r - 1) && !rockAt(h, l.c + 1, l.r - 1), `his hop would take a wall: ${at}`); }
      assert.ok(!thin.has(thinKey(h, l.c, l.r + 1)), `on a crust: ${at}`);
      assert.ok(!(l.r === h.out && l.c >= door.c) && !h.rubble?.some((k) => k.x === l.c && k.y === l.r + 1) && !(l.c === petal.c && l.r === petal.r), at);
      assert.ok(LOOKS.includes(l.look) && (!i || L[i - 1].look !== l.look), 'another look each time');
      assert.equal(L.filter((k) => k.c === l.c && k.r === l.r).length, 1);
      const b = lumpBox(h, l); assert.ok(b.x > leftOf(h, l.c) + 100 && b.x + b.w < leftOf(h, l.c + 1) - 100 && b.y + b.h === topOf(h, l.r + 1));
    });
    const n = longestBare(h, L); if (n > LUMP.every) { long++; bare = Math.max(bare, n); }
  }
  assert.ok(lumps > halls * 0.5, `${lumps} in ${halls} halls`);
  assert.ok(long < halls * 0.6, `${long} of ${halls} halls keep a longer bare stretch (the longest ${bare}): nowhere on it may one lie`);
});

test('a lump is a hop and no wall: held right he stops at it; one short flick takes him on, from either side, in every look', () => {
  const seen = new Set<string>();
  for (let seed = 1; seed < 20 && seen.size < 8; seed++) for (const kind of ['dig-second', 'dig-deep'] as const) for (const set of ['normal', 'easy'] as const) {
    const { r, H, h, ok } = dug(kind, 'neat', 'ordinary', seed, set); if (!ok) continue;
    for (const l of H.lumps) for (const d of [1, -1] as const) {
      const b = lumpBox(h, l), way: Pad = d > 0 ? { right: true } : { left: true }, over = () => (d > 0 ? r.p.x > b.x + b.w + 20 : r.p.x < b.x - 20);
      r.stand(d > 0 ? b.x - 110 : b.x + b.w + 110, b.y + b.h); r.frame({});
      for (let i = 0; i < 40; i++) r.frame(way);
      assert.ok(!over() && Math.abs(r.p.y - b.y - b.h) < 1, `${l.look}: he runs into it (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}; it is at ${b.x})`);
      // (a flick is down for a tenth of a second; or the thumb stays up on the glass, and he does not take the tunnel's roof by it)
      const held = seed % 2 ? 3 : 45;
      for (let i = 0; i < 45 && !over(); i++) { r.frame(i === 0 ? { ...way, press: true, jump: true, up: true } : i < held ? { ...way, jump: true, up: true } : way); assert.ok(!r.p.hanging && !r.p.climbing, `${l.look}: he hangs from the roof`); }
      assert.ok(over() && r.p.hp === r.e.player.hp, `${l.look} from ${d > 0 ? 'the left' : 'the right'}: one flick takes him over (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
      seen.add(`${l.look} ${d}`); seen.add(`${held}`);
    }
  }
  assert.equal(seen.size, 8, [...seen].join(', '));
});

test('put back, they lie where they lay; before the hall has fallen there are none', () => {
  const r = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig-second', 1), 'normal'), H = (r.e.pieces as Piece[]).find((q) => q.kind === 'dugHall') as unknown as DugHallPiece;
  assert.equal(H.lumps.length, 0); assert.ok(H.hall.lumps!.every((id) => r.platforms.find((q) => q.id === id)!.broken));
  const q = dug('dig-second', 'short', 'ordinary', 1), was = JSON.stringify(q.H.lumps); assert.ok(q.H.lumps.length > 0);
  const now = () => q.h.lumps!.map((id) => q.r.platforms.find((k) => k.id === id)!).filter((k) => !k.broken).length;
  assert.equal(now(), q.H.lumps.length); q.H.respawn(); assert.equal(JSON.stringify(q.H.lumps), was); assert.equal(now(), q.H.lumps.length);
});

test('a crust that comes down on one breaks it, and he lands on a bare floor; put back, both are whole', () => {
  let found = 0;
  for (let seed = 1; seed < 12 && found < 3; seed++) for (const kind of ['dig-second', 'dig-deep'] as const) {
    const { r, H, h, ok } = dug(kind, 'neat', 'ordinary', seed); if (!ok) continue;
    for (const [k, q] of H.thin) {
      const { c, r: row } = thinAt(h, k); let to = row + 1; while (!rockAt(h, c, to)) to++;
      const i = H.lumps.findIndex((l) => l.c === c && l.r === to - 1); if (i < 0 || q.gone) continue;
      const lump = r.platforms.find((p) => p.id === h.lumps![i])!; assert.equal(lump.broken, false);
      r.stand(leftOf(h, c) + BAY.w / 2, topOf(h, row)); for (let f = 0; f < 200; f++) r.frame({});
      assert.ok(q.gone && lump.broken && H.lumps[i].gone); assert.ok(r.p.grounded && Math.abs(r.p.y - topOf(h, to)) < 1, `he stands on the floor under it (${r.p.y.toFixed(0)}, ${topOf(h, to)})`);
      H.respawn(); assert.ok(!lump.broken && !H.lumps[i].gone); found++; break;
    }
  }
  assert.ok(found >= 3, `${found}`);
});
