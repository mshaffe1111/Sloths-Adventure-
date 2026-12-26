/** THE FOOT OF WHAT STANDS OR HANGS IN WATER (READ-1's three finds of 12-23; the lead: "nothing stands on nothing"): a post's wood under the water, a trunk before hanging earth, a hung root's tip */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { woodRuns } from './postInWater.ts';
import { earthFoot, layStilts } from './clawRoot.ts';
import { setKitWorld, setOpenWaterBanks, soilOutline } from './protoArt.ts';
import { blades } from './w6Stilt.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import type { Platform } from './types.ts';

const at = (id: number, x: number, y: number, width: number, height: number): Platform => ({ id, x, y, width, height, type: 'solid' }) as unknown as Platform;

test('a post in the water has wood as deep as it is asked for, with no gap, whichever way the water crosses it; every other length is laid upside down, so the grain runs on', () => {
  for (const [from, to] of [[40, 160], [300, 420], [360, 480], [500, 900]]) {
    const runs = woodRuns(371, from, to), own = 371 * 0.975;
    assert.ok(to <= own || runs.at(-1)!.y + runs.at(-1)!.h >= to, `${from} to ${to}`);
    runs.forEach((r, i) => { if (i) { assert.ok(Math.abs(r.y - runs[i - 1].y - runs[i - 1].h) < 0.01); assert.notEqual(r.over, runs[i - 1].over); } });
    if (to > own && from < own) assert.ok(Math.abs(runs[0].y - own) < 0.01, 'from its own sawn foot on');
  }
});

test('a trunk before a bank that hangs into the water is dry as far as that earth goes, on both sides of it; in the open, or with earth on one side only, it is wet from the water\'s top', () => {
  const ground = at(1, 0, 2600, 4000, 300), bank = at(2, 1000, 1500, 600, 190), deep = at(3, 700, 1628, 300, 218);
  const [open, before, both, side] = layStilts([{ x: 300, w: 64 }, { x: 1300, w: 64 }, { x: 985, w: 64 }, { x: 1590, w: 64 }], [ground, bank, deep], [{ kind: 'clear', x0: 0, x1: 4000, y: 1650, bed: 2600 }], 2900);
  assert.equal(earthFoot(open.earth, 1650), undefined);
  assert.equal(earthFoot(before.earth, 1650), 1690);
  assert.equal(earthFoot(both.earth, 1650), 1690, 'the shallower of the two');
  assert.equal(earthFoot(side.earth, 1650), undefined);
  assert.equal(earthFoot(before.earth, 2000), undefined, 'the water has gone down under it');
});

test('a slim root hanging in open water grows thin to a tip under the wood he meets; one that stands on a channel\'s planks goes down to them; without open water it is as it was', () => {
  const root = at(1, 4230, 600, 60, 1285), stand = at(2, 6000, 1000, 80, 224), planks = at(3, 5600, 1224, 900, 30), open = { left: true, right: true, underside: true } as never;
  const across = (p: Platform, y: number): number => { const { pts } = soilOutline(6, p, open, 0), xs: number[] = []; pts.forEach(([x, q], i) => { const [a, b] = pts[(i + 1) % pts.length]; if ((q > y) !== (b > y)) xs.push(x + ((a - x) * (y - q)) / (b - q)); }); return xs.length ? Math.max(...xs) - Math.min(...xs) : 0; };
  setKitWorld(6);
  try {
    setOpenWaterBanks(true, [root, stand, planks]);
    const foot = 1885, wide = across(root, foot - 80);
    assert.ok(wide > 30);
    assert.ok(across(root, foot - 2) > wide * 0.4, 'most of the wood he meets is there to be seen at its foot');
    assert.ok(across(root, foot + 26) < wide * 0.45 && across(root, foot + 26) > 0, 'thin under it');
    assert.equal(across(root, foot + 40), 0);
    assert.ok(across(stand, 1223) >= across(stand, 1180) - 2, 'whole to the planks');
    setOpenWaterBanks(false);
    assert.equal(across(root, foot + 20), 0, 'planted: the round stub of before ends at its foot');
  } finally { setOpenWaterBanks(false); }
});

test('a thin post that holds boards is drawn before the great trunks, so it passes behind them, and the boards it holds after them', () => {
  const at = (id: string) => PIECE_KINDS.findIndex((k) => k.id === id);
  assert.ok(at('boardPosts') >= 0 && at('boardPosts') < at('clawRoot') && at('clawRoot') < at('boards'));
});
test('the blades before a foot in the grass stand side by side over its whole width, none higher than the grass', () => {
  for (const seed of [0, 137, 900]) {
    const all = blades(212, seed);
    assert.ok(all[0].x - all[0].half <= 0 && all.at(-1)!.x + all.at(-1)!.half >= 212);
    all.forEach((b, i) => { assert.ok(b.up > 0.4 && b.up <= 1); if (i) assert.ok(b.x - b.half < all[i - 1].x + all[i - 1].half, 'no gap between two'); });
  }
});
