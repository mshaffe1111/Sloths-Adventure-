/** 7-8's tower painted (towerWalls.ts, waysArt.ts paintTower; ENG-W6LEAF, 12-24): what the paint says must be what the level is */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layout78, towerRow } from './direct/level78.ts';
import { WALL_PARTS } from './towerWalls.ts';
import { hidesFloors, type WaterCover } from './protoArt.ts';
import { OPEN_WATER_PIECE } from './pieces/openWaterPiece.ts';
import { layDirect } from './direct/lay.ts';
import { WAYS_TOY } from './direct/waysHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { WAYS_PIECE } from './pieces/waysPiece.ts';

const SETTINGS = ['normal', 'easy'] as const;
/** how far each thing to see reaches from its place: left, up, right, down (px; measured in its picture) */
const REACH = { flag: (dir: number) => (dir < 0 ? [86, 2, 3, 47] : [3, 2, 86, 47]), nest: () => [45, 83, 46, 3], crack: () => [23, 54, 26, 53], marks: () => [3, 157, 205, 1] } as const;

test('EVERY FLOOR IS CARVED AT ITS OWN LENGTH: no floor of 7-8, on either setting, is a stone drawn out or cut off', () => {
  for (const s of SETTINGS) {
    const r = towerRow(s), mid = 760; let n = 0;
    for (const f of layout78(s).beats[0].floors!) { if (f.thin !== 24) continue; const w = f.x1 - f.x0, side = (f.x0 + f.x1) / 2 < mid ? 'W' : 'C'; n++; assert.ok(WALL_PARTS[`${side}${w}a`], `${s}: a floor ${w} long ${side === 'W' ? 'outside' : 'inside'} at x ${f.x0} has no stone of its own`); assert.equal(WALL_PARTS[`${side}${w}a`][6], w + 12); }
    assert.ok(n > 60 && r.sights!.length === 5);
  }
});
test('every part lies whole in its picture, at one and a half px a px', () => {
  for (const [n, p] of Object.entries(WALL_PARTS)) { assert.ok(p[0] >= 0 && p[1] >= 0 && p[0] + p[2] <= 1600 && p[1] + p[3] <= 4096, n); assert.ok(Math.abs(p[2] / p[6] - 1.5) < 0.05 && Math.abs(p[3] / p[7] - 1.5) < 0.05, `${n}: ${p}`); }
});
test('WHAT THERE IS TO SEE STANDS CLEAR: no flag, nest, crack or mark touches a floor, a stone, a knocking place or a face, on either setting; all of it is in the tower, and each flag streams the way the wind at its height blows', () => {
  for (const s of SETTINGS) {
    const r = towerRow(s), floors = layout78(s).beats[0].floors!.filter((f) => f.thin === 24);
    const boxes = [...floors.map((f) => ['a floor', f.x0, f.y - 2, f.x1, f.y + 24] as const), ...r.stones.map((q) => ['a stone', q.x0, q.y, q.x1, q.y + 30] as const), ...r.stones.map((q) => { const x = q.spot.looks > 0 ? q.x1 : q.x0; return ['a knocking place', x - 17, q.spot.floor - 70, x + 17, q.spot.floor - 16] as const; }), ...r.treads.map((q) => ['a face', q.x0 - 8, q.floor - 6, q.x1 + 8, q.floor + 52] as const)];
    for (const q of r.sights!) {
      const [l, u, w, d] = REACH[q.what](q.dir ?? 1), a = q.x - l, b = q.y - u, c = q.x + w, e = q.y + d;
      for (const [n, x0, y0, x1, y1] of boxes) assert.ok(c <= x0 || a >= x1 || e <= y0 || b >= y1, `${s}: the ${q.what} at ${q.x}, ${q.y} touches ${n} at ${x0}-${x1}, ${y0}`);
      if (q.what === 'flag') { const near = [...r.winds!].sort((m, n) => Math.abs(m.floor - 90 - q.y) - Math.abs(n.floor - 90 - q.y))[0]; assert.equal(near.dir, q.dir, `the flag at ${q.y} streams against the wind at ${near.floor}`); } else assert.ok(a > 780 && c < 1080, `the ${q.what} is not on the wall inside`);
    }
  }
});
test('NO LEDGE IS EVER LEFT OUT UNDER WATER: a tower that paints its own floors hides the engine\'s; a gray water that fills the whole view, deep under its top, does not (floors stand in front of it)', () => {
  const at = (piece: { covers?(h: never, out: WaterCover[]): void }, x: number, y: number): boolean => { const out: WaterCover[] = []; piece.covers!({ view: { x, y, w: 390, h: 700, zoom: 1 }, t: 0, easy: false } as never, out); (at as { n?: number }).n = out.length; return hidesFloors(out, x, y, 390, 700); };
  const gray = OPEN_WATER_PIECE.start({ openWater: [{ kind: 'gray', x0: 0, x1: 4000, y: 500, bed: 3000 }], platforms: [], hazards: [] } as never, { easy: false } as never)!;
  assert.equal(at(gray, 1500, 1200), false); assert.ok((at as { n?: number }).n! >= 1, 'the water is there, and says that it hides the backdrop');
  const st = layDirect(threadFixtureLevel(WAYS_TOY), layout78('normal'), 'normal') as unknown as { ways: ReturnType<typeof towerRow>[] }, r = st.ways[0], tower = WAYS_PIECE.start(st as never, { easy: false } as never)!;
  tower.step!(1 / 30, new Proxy({ platforms: (st as unknown as { platforms: unknown[] }).platforms, view: { x: 0, y: 0, w: 390, h: 700, zoom: 1 }, t: 0, easy: false, standingOnId: -1, player: { x: r.x0 - 100, y: r.foot, vx: 0, vy: 0, grounded: true, facing: 1 } } as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : () => null) }) as never);
  assert.equal(at(tower, r.x0 - 60, r.foot - 3000), true); assert.equal(at(tower, r.x1 + 400, r.foot - 3000), false);
  const c: WaterCover = { x0: 0, x1: 400, top: 0, foot: 800, floors: true };
  assert.equal(hidesFloors([c], 0, 0, 400, 800), true); for (const v of [[-1, 0, 400, 800], [1, 0, 400, 800], [0, -1, 400, 800], [0, 1, 400, 800]] as const) assert.equal(hidesFloors([c], v[0], v[1], v[2], v[3]), false, `${v}: a strip of it is open`);
});
test('A PAINTED LEVEL IS NOT GRAY: the gray look paints its flat floors and its paper flags over all of it (DIRECT-56 could not find a flag)', () => { for (const s of SETTINGS) assert.ok(!layout78(s).gray, s); });
