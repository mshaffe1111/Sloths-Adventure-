/**
 * HIS FOOTPRINTS (footprints.ts, pieces/footprintsPiece.ts; ENG-W6MUD), on the real engine and the soft mud's toy (6-90):
 *   where he stepped   one a step along the floor, none where he was in the air, none on the way back over them; they point the way he first went
 *   they stay          after a fall; and a new start of the level is smooth
 *   what is drawn      only what the screen shows, however far he has walked
 *   the rows           only in their stretch and at their height; a bad row is refused, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SOFT_MUD_TOY, softMudToyLayout } from './direct/softMudHarness.ts';
import { newTrail, PRINT, tread, type PrintRow } from './footprints.ts';
import type { FootprintsPiece } from './pieces/footprintsPiece.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import { setDifficulty } from './difficulty.ts';

const lay = (prints: PrintRow[] = [{ x0: 0, x1: 5400 }]) => (): DirectLayout => { const L = softMudToyLayout('normal'); L.beats[0].prints = prints; return L; };
function onToy<R>(fn: () => R, L = lay()): R {
  setDifficulty('normal');
  DIRECT_LEVELS[SOFT_MUD_TOY] = { id: SOFT_MUD_TOY, layouts: [{ normal: L(), easy: L() }] };
  try { return withFixtureConfig(threadFixtureLevel(SOFT_MUD_TOY), fn); } finally { delete DIRECT_LEVELS[SOFT_MUD_TOY]; }
}
const eng = (r: RealPlay) => r.e as unknown as { pieces: StagePiece[]; pieceHost: PieceHost; respawnAtCheckpoint(why: string): void };
const pieceOf = (r: RealPlay) => eng(r).pieces.find((q) => q.kind === 'prints') as unknown as FootprintsPiece;
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
const start = () => { const r = new RealPlay(SOFT_MUD_TOY, 1); r.safe = false; run(r, 10, {}); return r; };
const marks = (d: FootprintsPiece) => d.trails.flatMap((t) => [...t.way].flatMap((w, i) => (w ? [{ x: t.floor.x + t.x[i], way: w }] : [])));

test('a print where he really stepped, one a step, none in the air; back over them they still point the way out; a fall leaves them, a new start is smooth', () => {
  onToy(() => {
    const r = start(), d = pieceOf(r), feet: number[] = [r.p.x], air: number[] = [];
    const look = () => { if (r.p.grounded) feet.push(r.p.x); else air.push(r.p.x); };
    run(r, 45, { right: true }, look);
    run(r, 1, { right: true, press: true, jump: true }, look); run(r, 14, { right: true, jump: true }, look);
    run(r, 24, { right: true }, look);
    const m = marks(d);
    assert.ok(m.length > 6, `${m.length} prints`);
    for (const q of m) { assert.ok(feet.some((x) => Math.abs(x - q.x) < 0.6), `a print at ${q.x} where no foot of his was`); assert.equal(q.way, 1); }
    const a = air[2], b = air[air.length - 3];
    assert.ok(b - a > 60 && !m.some((q) => q.x > a && q.x < b), 'none under his jump');
    // back the way he came: the old ones stand as they were
    run(r, 40, { left: true });
    const back = marks(d);
    for (const q of m) assert.ok(back.some((k) => k.x === q.x && k.way === 1), 'the way out is kept');
    eng(r).respawnAtCheckpoint('hurt'); run(r, 60, {});
    assert.ok(marks(d).length >= back.length, 'a fall leaves them');
    assert.ok(marks(pieceOf(start())).length <= 1, 'a new start is smooth, but for where he stands');
  });
});

test('standing, turning and pacing on one spot adds nothing; a floor never holds more than a step each', () => {
  onToy(() => {
    const r = start(), d = pieceOf(r);
    run(r, 200, {});
    const n = marks(d).length;
    for (let i = 0; i < 12; i++) { run(r, 3, { left: true }); run(r, 3, { right: true }); }
    assert.ok(marks(d).length <= n + 2, `${n} -> ${marks(d).length}`);
  });
  const t = newTrail({ id: 1, x: 100, y: 0, width: 360, height: 40, type: 'solid' });
  for (let k = 0; k < 9; k++) for (let x = 100; x < 460; x += 3) tread(t, x, k % 2 ? 1 : -1);
  assert.equal([...t.way].filter(Boolean).length, 360 / PRINT.step);
  assert.ok([...t.way].every((w) => w === -1), 'the first way there stays');
  assert.equal(tread(t, 99, 1), false); assert.equal(tread(t, 460, 1), false);
});

test('only what the screen shows is drawn, however long the trail', () => {
  onToy(() => {
    const r = start(), d = pieceOf(r), floor = eng(r).pieceHost.platforms.find((p) => p.width >= 2000)!, t = newTrail(floor);
    for (let x = floor.x; x < floor.x + floor.width; x += 4) tread(t, x, 1);
    d.trails.push(t);
    const drawn: number[] = [], ctx = { drawImage: (...a: number[]) => { drawn.push(a[1]); }, save() {}, restore() {}, translate() {}, scale() {} } as unknown as CanvasRenderingContext2D;
    const real = eng(r).pieceHost, at = (x: number, y: number) => { drawn.length = 0; d.draw(ctx, 'front', { ...real, platforms: real.platforms, view: { x, y, w: 844, h: 390, zoom: 0.72 } } as unknown as PieceHost); return drawn.length; };
    const wide = 844 / 0.72, n = at(floor.x + 200, floor.y - 300);
    assert.ok(n > 10 && n <= Math.ceil((wide + 40) / PRINT.step) + 1, `${n} drawn`); assert.ok(drawn.every((x) => x > floor.x + 150 && x < floor.x + 200 + wide + 30));
    assert.equal(at(floor.x + 200, floor.y - 3000), 0, 'far over it: none');
  });
});

test('only in its stretch and at its height; a bad row is refused as the level is laid, in words', () => {
  onToy(() => { const r = start(), d = pieceOf(r); run(r, 60, { right: true }); const m = marks(d); assert.ok(m.length && m.every((q) => q.x >= 300 && q.x <= 380), JSON.stringify(m)); }, lay([{ x0: 300, x1: 380 }]));
  onToy(() => { const r = start(), d = pieceOf(r); run(r, 60, { right: true }); assert.equal(marks(d).length, 0); }, lay([{ x0: 0, x1: 5400, y0: 900 }]));
  const bad = (p: PrintRow) => () => layDirect(threadFixtureLevel(SOFT_MUD_TOY), lay([p])(), 'normal');
  assert.throws(bad({ x0: 400, x1: 300 }), /run out of the level/);
  assert.throws(bad({ x0: 0, x1: 9000 }), /run out of the level/);
  assert.throws(bad({ x0: 100, x1: 500, y1: 200 }), /no firm floor there between y - and 200/);
});
