/** 7-5's HALL IN PAINT (hallStone.ts, sentryHall.ts; SCOUT-W6, 12-24): looks only, each picture as big as the thing it stands for, and no wall lies over a hole like a bridge. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GATE_75, HALL_PARTS, HALL_URL, loadHall } from './hallStone.ts';
import { dentsOf, HEAVY, plateRoom } from './heavyHall.ts';
import { SLAB } from './slabRow.ts';
import { GALLERY, galleryWall } from './sentryHall.ts';
import { hall75Layout, MARKS_75 } from './direct/hall75Harness.ts';
import { standsOver } from './courtWall.ts';
import type { Platform } from './types.ts';

const box = (n: string) => { const p = HALL_PARTS[n]; assert.equal(p?.length, 8, n); return { x0: p[4], y0: p[5], x1: p[4] + p[6], y1: p[5] + p[7] }; };
test('every part the hall asks for is in the picture, and the picture is there and small', () => {
  for (const n of ['niche', 'nicheLit', 'doorway', 'gate75', 'jaw75', 'light75', 'eye75', 'lid75', 'brow75', 'plate1', 'plate2', 'plate3', 'plate1On', 'plate2On', 'plate3On', 'pit', 'heavyA', 'heavyB', 'heavyAOpen', 'heavyBOpen', 'letter', 'ledge', 'window', 'dust1', 'dust2', 'dust3', 'crown', 'parcel']) box(n);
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
