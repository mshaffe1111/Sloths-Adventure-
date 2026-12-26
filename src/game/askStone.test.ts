/** 7-1's STONES IN PAINT (askStone.ts, courtWall.ts; SCOUT-W6, 12-24): looks only. Nothing he can touch moves, no plain stone shows a crack, no line hangs in the air. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ASK_AT, ASK_PARTS, ASKS_URL, loadAsks } from './askStone.ts';
import { lineBacks, unwalled, wallStones, WALL_STONES } from './courtWall.ts';
import { FACE } from './faceStone.ts';
import { FACE_PARTS } from './faceArt.ts';
import { afarFaults, AFAR_PARTS, AFAR_URL, seesAfar } from './pieces/afarPiece.ts';
import { build71, isCourt71, Y71 } from './direct/level71.ts';
import type { Platform } from './types.ts';

const BOTH = ['normal', 'easy'] as const;
test('every part the game asks for is in the picture, and the picture is there and small', () => {
  const parts = ['ask', 'askBrow', 'askCheek', 'askEye', 'askLid', 'pupil', 'askCalm', 'askOh', 'course', 'gate', 'gateBrow', 'gateEye', 'gateLid', 'tileA', 'tileB', 'tileAOpen', 'tileBOpen', 'bracket', 'grooveH', 'grooveV', 'lightH', 'lightV', 'spark', 'puff', 'gritA', 'gritB',
    'door', 'doorBrow', 'doorCheek', 'doorLid', 'doorEye', 'doorPupil', 'doorJaw', 'toe', 'lipTop', ...WALL_STONES.flatMap(([w, n]) => Array.from({ length: n }, (_, i) => `b${w}${'abc'[i]}`))];
  for (const n of parts) assert.equal(ASK_PARTS[n]?.length, 8, n);
  assert.ok(fs.statSync(new URL(ASKS_URL)).size < 200 * 1024); assert.equal(loadAsks(), false, 'and until it is in, the drawn ones stand');
});
test('the painted face is the drawn one: its block as deep, its eyes where they were', () => {
  assert.equal(ASK_AT.h, FACE.h); assert.equal(ASK_AT.eyeX, FACE_PARTS.eyeX); assert.equal(ASK_AT.eyeY, FACE_PARTS.eyeY);
  const [, , , , x, y, w] = ASK_PARTS.ask; assert.ok(x <= -58 && x + w >= 58 && y <= 1, 'as wide as the stone he stands on, its top at its top');
  const [, , , , tx, ty, tw, th] = ASK_PARTS.tileA; assert.ok(tx >= -1 && tx < 5 && tx + tw <= 121 && ty >= -2 && ty + th <= 23, `the tile's box ${[tx, ty, tw, th]}`);
});
test('a wall is laid whole: its stones fill it from side to side and top to foot, none a sliver, no joint over a joint', () => {
  for (const [w, h] of [[18, 250], [26, 180], [36, 420], [50, 510], [60, 460], [70, 100], [100, 90], [240, 120], [690, 90], [1250, 50]]) for (let seed = 1; seed < 30; seed++) {
    const st = wallStones(w, h, seed), rows = [...new Set(st.map((q) => q.y))]; let was: number[] = [];
    for (const y of rows) {
      const row = st.filter((q) => q.y === y); assert.ok(Math.abs(row.reduce((n, q) => n + q.w, 0) - w) < 1e-6, `${w}x${h}`); assert.ok(row.every((q) => q.w >= Math.min(w, 30) && q.w <= 160 && ASK_PARTS[q.n]), `${w}x${h}, seed ${seed}: ${row.map((q) => Math.round(q.w))}`);
      const joints = row.slice(1).map((q) => q.x); assert.ok(joints.every((x) => was.every((q) => Math.abs(q - x) > 3)), `${w}x${h}, seed ${seed}: a joint over a joint`); was = joints;
    }
    assert.ok(Math.abs(rows.length * st[0].h - h) < 1e-6);
  }
});
test('the ground\'s painter never sees a wall of court stone, and gets the very same list where there is none', () => {
  const p = (id: number, stone?: 'court') => ({ id, x: id * 100, y: 0, width: 50, height: 100, type: 'solid', style: 'moss_stone', ...(stone ? { stone } : {}) }) as Platform;
  const plain = [p(1), p(2)], some = [p(1), p(2, 'court')]; assert.equal(unwalled(plain), plain); assert.deepEqual(unwalled(some).map((q) => q.id), [1]); assert.equal(unwalled(some), unwalled(some), 'no new list a frame');
});
test('7-1: the paint names walls and changes no box; every post over a gate is one, and every low stone he hops (its boulder was a third lower than its box: he stood on air); no ground is', () => {
  for (const s of BOTH) {
    const L = build71(s), floors = L.beats.flatMap((b) => b.floors ?? []), court = floors.filter((f) => f.stone === 'court'), gates = L.beats.flatMap((b) => b.faces ?? []).filter((f) => f.answer?.gate);
    assert.ok(court.length >= 20 && court.every((f) => f.thin && isCourt71(f)));
    for (const g of gates) { const x = g.answer!.x, top = g.answer!.floor - g.answer!.gate!; const over = floors.filter((f) => f.x0 < x && f.x1 > x && f.y < top && Math.abs(f.y + (f.thin ?? 0) - top) < 3); assert.ok(over.length && over.every((f) => f.stone === 'court'), `${s}: the stone over the gate at ${x}`); }
    for (const f of floors) if (f.y === Y71.ground && !f.thin) assert.equal(f.stone, undefined); else if (f.thin === 50 && f.x1 - f.x0 <= 40) assert.equal(f.stone, 'court', `${s}: the low stone at ${f.x0}`);
  }
});
test('no line of light hangs in the air: where it crosses open air an old wall stands behind it, and only there', () => {
  const L = build71('normal'), solids = L.beats.flatMap((b) => b.floors ?? []).map((f, i) => ({ id: i, x: f.x0, y: f.y, width: f.x1 - f.x0, height: f.thin ?? L.height - f.y, type: 'solid' }) as Platform);
  const lines = L.beats.flatMap((b) => b.faces ?? []).map((f) => f.groove!), backs = lineBacks(lines, solids); let air = 0;
  for (const pts of lines) for (let i = 1; i < pts.length; i++) for (let u = 0; u <= 1; u += 0.02) {
    const x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * u, y = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u;
    const near = (d: number) => solids.some((p) => p.x - d <= x && p.x + p.width + d >= x && p.y - d <= y && p.y + p.height + d >= y); if (near(32)) continue;
    air++; assert.ok(backs.some((q) => q.x <= x && q.x + q.w >= x && q.y <= y && q.y + q.h >= y), `${x}, ${y}`);
  }
  assert.ok(air > 50 && backs.length < 30, `${air}, ${backs.length}`); assert.equal(lineBacks([[{ x: 60, y: 1900 }, { x: 900, y: 1900 }]], solids).length, 0, 'none in the ground');
});

test('7-1 stands without its gray, and what stands far off in it is painted: the face asleep where he runs along the light, the window with the chairs only from the quiet end', () => {
  for (const s of BOTH) {
    const L = build71(s), far = L.beats.flatMap((b) => b.afar ?? []); assert.equal(L.gray, undefined); assert.deepEqual(far.map((q) => q.what), ['sleeper', 'chairs']);
    for (const q of far) { assert.deepEqual(afarFaults(q), []); assert.equal(AFAR_PARTS[q.what]?.length, 8, q.what); }
    const [face, win] = far; assert.ok(seesAfar(face, face.x, Y71.ground)); assert.ok(!seesAfar(face, 600, Y71.ground)); assert.ok(seesAfar(win, win.x, Y71.last)); assert.ok(!seesAfar(win, win.x, Y71.top), 'not from the hard road under it');
  }
  assert.ok(fs.statSync(new URL(AFAR_URL)).size < 80 * 1024);
});
