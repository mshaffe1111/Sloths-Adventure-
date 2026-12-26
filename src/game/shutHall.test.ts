/**
 * THE CARVING IS THE ONLY WAY ON (READ-1 ran past both pictures of 7-6 on a held thumb and lost his flags with it; the lead, 12-23; dugHall.ts SHUT, ENG-W7DIG). The whole level on the engine, from the flag
 * before each picture: right held, and right with every kind of jump, two hundred tries each; and after the dig, over the top.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_76, level76Layout, MARKS_76 } from './direct/level76.ts';
import { BAY, SHUT } from './dugHall.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { Pad } from './realPlay.ts';

const open = (s: 'normal' | 'easy' = 'normal') => {
  const r = chairToy(LEVEL_76, level76Layout, s), of = (k: string) => (r.e.pieces as Array<{ kind: string }>).filter((q) => q.kind === k);
  return { r, halls: of('dugHall') as unknown as DugHallPiece[], pics: of('picture')[0] as unknown as PicturePiece, flag: () => (r.e as unknown as { checkpoint: { x: number } | null }).checkpoint };
};

test('right held and nothing else, but for one hop over the lintel that lies in the empty hall, from the first step: it takes him to the wall behind the picture and into it, at its own flag; so from the flag before each of the three', () => {
  for (const s of ['normal', 'easy'] as const) for (const k of [0, 1, 2]) {
    const { r, halls, pics, flag } = open(s), h = halls[k].hall;
    if (k) r.stand(h.x0 - 200, h.y);
    // (the lintel, level76.ts S76.fallen: he comes to a stand at it)
    let f = 0, hops = 0; for (; f < 12 * 30 && !pics.run; f++) { const hop = !k && f > 10 && r.p.grounded && r.p.vx < 1 && r.p.x < h.x0 - 300; if (hop) hops++; r.frame({ right: true, press: hop, jump: hop }); }
    assert.equal(hops, k ? 0 : 1);
    assert.ok(pics.run, `${s}, picture ${k + 1}: he is in it (${(r.p.x - h.x0).toFixed(0)} px into the hall)`);
    assert.ok(r.p.x < h.x0 + SHUT.at && r.p.x > h.x0); assert.equal(pics.runs.at(-1)!.wall, k);
    assert.ok(Math.abs(flag()!.x - (h.x0 - 90)) < 60, `his flag is the one before it (${flag()?.x}, ${h.x0 - 90})`);
  }
});

test('right with jumps, two hundred tries from each picture: nobody is past it while its hall stands', () => {
  let top = 0, went = 0;
  for (const k of [0, 1, 2]) for (let seed = 1; seed <= 200; seed++) {
    const { r, halls, pics } = seed % 4 === 1 ? (kept[k] = open(seed % 8 === 1 ? 'normal' : 'easy')) : kept[k], h = halls[k].hall;
    let q = seed * 7919 + k * 31; const rnd = () => ((q = (Math.imul(q, 1664525) + 1013904223) >>> 0) >>> 8) / 0x1000000;
    if (pics.run) { (r.e as unknown as { closePicture(): void }).closePicture(); pics.run = null; pics.walls[k].stood = null; }
    r.stand(h.x0 - 60 + rnd() * 300, h.y); r.p.vx = r.p.vy = 0; r.p.hanging = r.p.climbing = false; r.frame({});
    // (a hop, a high one, a second in the air, the leaf held open, a kick, a turn back and a run up)
    let hold = 0, back = 0;
    for (let f = 0; f < 5 * 30 && !pics.run; f++) {
      const press = rnd() < 0.12; if (press) hold = 1 + Math.floor(rnd() * 40); if (rnd() < 0.01) back = 12;
      const pad: Pad = { right: back <= 0, left: back > 0, press, jump: press || hold > 0, ...(rnd() < 0.03 ? { kick: 1 as const } : {}), ...(rnd() < 0.05 ? { punch: true } : {}) }; hold--; back--;
      r.frame(pad); top = Math.max(top, h.y - r.p.y);
      assert.ok(r.p.x < h.x0 + SHUT.at, `picture ${k + 1}, try ${seed}: past the wall at ${(r.p.x - h.x0).toFixed(0)}, ${(h.y - r.p.y).toFixed(0)} up`);
    }
    if (pics.run) went++;
  }
  assert.ok(top > 170, `he did leap (${top.toFixed(0)} px)`); assert.ok(top < SHUT.high - 200, `and the wall is far higher (${top.toFixed(0)})`); assert.ok(went > 10, `${went} of 600 ended in the picture`);
});
const kept: Array<ReturnType<typeof open>> = [];

test('the hall fallen, the wall behind the picture is gone, and the one at its far side stands: over the top is no way on either', () => {
  const { r, halls, pics } = open(), H = halls[0], h = H.hall, [near, far] = h.shut!.map((id) => r.platforms.find((q) => q.id === id)!), y = h.y;
  assert.ok(!near.broken && !far.broken);
  pics.walls[0].done = true;
  H.give([1, 2, 3, 4].map((c) => ({ x: 7, y: c }))); r.stand(h.x0 + 160, y);
  for (let f = 0; f < 400 && H.mode !== 'open'; f++) r.frame({});
  assert.equal(H.mode, 'open'); assert.ok(near.broken && !far.broken);
  r.stand(h.x0 + 8.4 * BAY.w, y); let hold = 0;
  for (let f = 0; f < 300; f++) { const press = f % 26 === 0 || f % 26 === 11; if (press) hold = 20; r.frame({ right: true, press, jump: hold-- > 0 }); assert.ok(r.p.x < h.x0 + 9 * BAY.w, `over it at ${r.p.x.toFixed(0)}`); }
  assert.equal(MARKS_76.normal.halls.length, 3);
});
