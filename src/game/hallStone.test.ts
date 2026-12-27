/** 7-5's HALL IN PAINT (hallStone.ts, sentryHall.ts; SCOUT-W6, 12-24): looks only, each picture as big as the thing it stands for, and no wall lies over a hole like a bridge. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GATE_75, HALL_PARTS, HALL_URL, hallDustLay, loadHall } from './hallStone.ts';
import { dentsOf, HEAVY, plateRoom } from './heavyHall.ts';
import { PartSheet } from './partSheet.ts';
import { STONE_PRINT } from './stonePrints.ts';
import { SLAB } from './slabRow.ts';
import { GALLERY, galleryWall } from './sentryHall.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from './direct/hall75Harness.ts';
import { standsOver } from './courtWall.ts';
import { PIECE_LAYERS, type PieceHost, type StagePiece } from './stagePiece.types.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { Platform } from './types.ts';

const box = (n: string) => { const p = HALL_PARTS[n]; assert.equal(p?.length, 8, n); return { x0: p[4], y0: p[5], x1: p[4] + p[6], y1: p[5] + p[7] }; };
test('every part the hall asks for is in the picture, and the picture is there and small', () => {
  for (const n of ['niche', 'nicheLit', 'doorway', 'gate75', 'jaw75', 'light75', 'eye75', 'lid75', 'brow75', 'plate1', 'plate2', 'plate3', 'plate1On', 'plate2On', 'plate3On', 'pit', 'heavyA', 'heavyB', 'heavyAOpen', 'heavyBOpen', 'letter', 'ledge', 'window', 'dust1', 'dust2', 'dust3', 'crown', 'parcel', 'dustLay', 'footWalk', 'footStand', 'beam', 'round', 'sandLow', 'arm', 'sandA', 'sandB', 'mote']) box(n);
  assert.ok(fs.statSync(new URL(HALL_URL)).size < 200 * 1024); assert.equal(loadHall(), false, 'and until it is in, the drawn ones stand');
});
test('each plate is as wide as the plate he steps on, for one, two and three', () => {
  for (const n of [1, 2, 3] as const) { const b = box(`plate${n}`), w = 12 + 46 * n; assert.ok(Math.abs(b.x0) <= 3 && Math.abs(b.x1 - w) <= 3, `${n}: ${b.x0} to ${b.x1}, the plate ${w}`); assert.ok(dentsOf(n).every((d) => d > 0 && d < w) && plateRoom(n) <= w + 1); }
  for (const s of ['normal', 'easy'] as const) for (const d of MARKS_75[s].doors) assert.equal(d.plate.x1 - d.plate.x0, 12 + 46 * d.wants);
});
test('the tile, its pit, the lettered stone, the niche and the face are the size of what they stand for', () => {
  const t = box('heavyA'); assert.ok(Math.abs(t.y0) <= 2 && Math.abs(t.y1 - HEAVY.thick) <= 3 && t.x0 >= -1 && t.x1 <= 111); assert.ok(box('pit').y1 >= HEAVY.deep);
  const l = box('letter'); assert.ok(Math.abs(l.x1 - l.x0 - SLAB.wide) <= 8 && l.y1 >= SLAB.high);
  const n = box('niche'); assert.ok(n.x1 - n.x0 >= GALLERY.wide && n.y0 <= -GALLERY.high && n.y1 <= 7); const g = box('gate75'); assert.ok(g.x1 - g.x0 <= GATE_75.w + 8 && Math.abs(g.y0 + GATE_75.h) <= 6);
});
test('the dust lies end to end without a gap, wherever it begins; a print is as long as a stone foot; the round window is as big as the ring a friend is seen in', () => {
  const d = box('dustLay'); assert.deepEqual([d.x0, d.x1], [0, 360]); assert.ok(d.y1 <= 33, 'and stays on the floor\'s face');
  const laid: Array<[number, number]> = [], g = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...a: number[]) => { laid.push([a[5], a[5] + a[7]]); } } as unknown as CanvasRenderingContext2D;
  const load = PartSheet.prototype.load, cut = PartSheet.prototype.cut; PartSheet.prototype.load = () => true; PartSheet.prototype.cut = () => ({}) as HTMLCanvasElement;
  try { assert.ok(hallDustLay(g, 15447, 15808, 1000, () => 1)); } finally { PartSheet.prototype.load = load; PartSheet.prototype.cut = cut; }
  assert.equal(laid[0][0], 15447); for (let i = 1; i < laid.length; i++) assert.ok(laid[i][0] <= laid[i - 1][1] + 1e-6, `a gap at ${laid[i - 1][1]}`); assert.ok(laid.at(-1)![1] >= 15808);
  const f = box('footWalk'); assert.ok(Math.abs(f.x1 - f.x0 - STONE_PRINT.long) <= 4, `${f.x1 - f.x0}`); const r = box('round'); assert.ok(r.x0 >= -34 && r.x1 <= 46 && r.y0 >= -34 && r.y1 <= 38);
});
test('the wall behind the niches runs from doorway to doorway and past them, and goes down into the dark: no edge of it lies at the height of a floor', () => {
  for (const s of ['normal', 'easy'] as const) for (const w of MARKS_75[s].ways) {
    const q = galleryWall({ ...w } as Parameters<typeof galleryWall>[0]); assert.ok(q.x < w.x0 - 40 && q.x + q.w > w.x1 + 40); assert.ok(q.y <= w.floor - GALLERY.high - 7 && q.y + q.h >= w.floor + 100, 'its foot far under the floor');
    assert.ok(q.gone && q.dark !== undefined && q.y + q.dark < w.floor, 'and it darkens from over the floor down');
  }
});

test('7-5 stands without its gray, and its fallen wall is old court wall as far as the ground it goes down into, on both settings; no box is another for it', () => {
  for (const s of ['normal', 'easy'] as const) {
    const L = hall75Layout(s), floors = L.beats.flatMap((b) => b.floors ?? []), court = floors.filter((f) => f.stone === 'court'); assert.equal(L.gray, undefined);
    assert.equal(court.length, MARKS_75[s].walls.length); assert.ok(court.length > 0);
    const all = floors.map((f, i) => ({ id: i, x: f.x0, y: f.y, width: f.x1 - f.x0, height: f.thin ?? L.height - f.y, type: 'solid', style: f.style, ...(f.stone ? { stone: f.stone } : {}) }) as Platform);
    for (const q of MARKS_75[s].walls) { const p = all.find((f) => f.stone === 'court' && f.x === q.x)!; assert.equal(p.width, 70); assert.equal(p.y, 1000 - q.up); assert.equal(p.height, L.height - p.y); assert.equal(standsOver(p, all), q.up, 'seen down to the floor'); }
  }
});

test('the arches and the faces are drawn on the wall layer, before the flags, the finds and the hearts; over those only what lies in his way', () => {
  const had = DIRECT_LEVELS[HALL75_TOY]; DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
  try { withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
    const r = new RealPlay(HALL75_TOY, 1), P = (r.e as unknown as { pieces: StagePiece[]; pieceHost: PieceHost }), put = PartSheet.prototype.put, load = PartSheet.prototype.load, across = PartSheet.prototype.putAcross, down = PartSheet.prototype.putDown;
    const by: Record<string, Set<string>> = {}; let on = ''; const note = (_g: unknown, n: string) => { (by[on] ??= new Set()).add(n); };
    Object.assign(PartSheet.prototype, { load: () => true, put: note, putAcross: note, putDown: note });
    try { const host = { ...P.pieceHost, t: 1, view: { x: 0, y: 0, w: 30000, h: 1500, zoom: 1 } } as PieceHost, g = document.createElement('canvas').getContext('2d')!; for (const layer of PIECE_LAYERS) { on = layer; for (const q of P.pieces) if (q.kind === 'sentry' && q.layers.includes(layer)) q.draw?.(g, layer, host); } }
    finally { Object.assign(PartSheet.prototype, { load, put, putAcross: across, putDown: down }); }
    for (const n of ['niche', 'doorway', 'gate75', 'jaw75', 'brow75']) { assert.ok(by.wall?.has(n), `${n} on 'wall'`); for (const l of PIECE_LAYERS) if (l !== 'wall') assert.ok(!by[l]?.has(n), `${n} on '${l}'`); }
    assert.ok(by.world?.has('pit') && by.world.has('plate1'));
  }); } finally { if (had) DIRECT_LEVELS[HALL75_TOY] = had; else delete DIRECT_LEVELS[HALL75_TOY]; }
});
