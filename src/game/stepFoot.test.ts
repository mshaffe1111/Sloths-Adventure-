/**
 * The foot of a step (ENG-STEPFOOT, 2026-12-22): a floor's lip fades out onto the earth behind it, and under a higher bank's undercut face
 * there was none, so every step of 60 or more showed the backdrop as a square hole at its foot, in all ten worlds; and on tall steps the
 * face stands back further than the lip ran. Red on db5991b36. The same, in painted pixels: node tools/engine/stepfoot.mjs
 *   npx tsx --test src/game/stepFoot.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUND_FRAMES } from './groundAtlasData.ts';
import { lipShadeRows } from './groundPaint.ts';
import { LIP_UNDER, bankOpen, insideOutline, setKitWorld, soilOutline, type BankOpen } from './protoArt.ts';
import { stepFeet } from '../../tools/engine/stepFoot.ts';
import type { Platform } from './types.ts';

const P = (x: number, x1: number, y: number): Platform => ({ id: x, x, y, width: x1 - x, height: 400, type: 'solid', style: 'earth' }) as unknown as Platform;
const WORLDS = Object.keys(GROUND_FRAMES).map(Number);
const HEIGHTS = Array.from({ length: 35 }, (_v, i) => 60 + i * 10);
function sweep(w: number, plant?: (o: BankOpen) => BankOpen) {
  // (a plant is read on every fifth height: it need only be caught)
  let feet = 0, open = 0, worst = '';
  for (const h of plant ? HEIGHTS.filter((_h, i) => i % 5 === 4) : HEIGHTS) for (const width of [137, 520]) for (const at of [0, 1111, 2345]) {
    const x0 = at + 400, x1 = x0 + width;
    for (const f of stepFeet(w, [P(at - 900, x0, 1000), P(x0, x1, 1000 - h), P(x1, x1 + 1400, 1000)], 60, plant)) {
      feet++;
      if (f.open) { open++; worst ||= `step ${h}, ${f.side} side, bank ${width} wide: ${f.open} sq units`; }
    }
  }
  return { feet, open, worst };
}

test('at the foot of every step of 60 to 400, in every world, nothing between the higher bank\'s soil and the floor\'s lip shows the backdrop', () => {
  assert.equal(WORLDS.length, 10);
  const bad: string[] = [];
  for (const w of WORLDS) {
    const r = sweep(w);
    assert.ok(r.feet >= 200, `world ${w}: ${r.feet} feet read`);
    if (r.open) bad.push(`world ${w}: ${r.open} of ${r.feet} feet, ${r.worst}`);
  }
  assert.deepEqual(bad, []);
});

test('planted: the floor\'s earth not run on under the bank, or the lip and earth run on only 60, opens feet again', () => {
  for (const w of WORLDS) assert.ok(sweep(w, (o) => ({ ...o, footL: undefined, footR: undefined })).open > 0, `world ${w}: no earth under the lip is caught`);
  const short = WORLDS.filter((w) => sweep(w, (o) => ({ ...o, underL: Math.min(60, o.underL ?? 0), underR: Math.min(60, o.underR ?? 0) })).open > 0);
  assert.ok(short.length >= 8, `a run of only 60 is caught in worlds ${short}`);
});

test('in every world a bank\'s soil starts where its lip is still solid: no see-through line under the turf (World 5\'s fades from 2 under its line)', () => {
  for (const w of WORLDS) {
    setKitWorld(w);
    const p = P(0, 900, 1000), { pts } = soilOutline(w, p, bankOpen(p, [p])!.open, 1400);
    const top = Math.min(...pts.map((q) => q[1]));
    assert.ok(top >= 1000 && top <= lipShadeRows(w, 1000)![1] - 1, `world ${w}: the soil starts at ${top - 1000}, its lip fades from ${(lipShadeRows(w, 1000)![1] - 1000).toFixed(1)}`);
    assert.ok(w === 5 ? top < 1006 : top === 1006, `world ${w}: its soil starts at ${top - 1000}`);
  }
});

test('beside a bank hung over open space (3-1, 4-2) a floor\'s earth does not run on into the air under it, and its lip no further than LIP_UNDER', () => {
  setKitWorld(3);
  const floor = { ...P(400, 1000, 900), height: 90 }, deep = P(0, 3000, 2400);
  const hung = { ...P(1000, 1300, 300), height: 90 }, wall = { ...P(1000, 1300, 300), height: 1400 };
  const at = (q: Platform, banks: Platform[]) => ({ q: bankOpen(q, banks)!.open, p: bankOpen(floor, banks)!.open });
  const h = at(hung, [floor, deep, hung]);
  assert.equal(h.q.underside, true, 'it hangs');
  assert.equal(h.p.footR, undefined);
  assert.ok(h.p.underR! <= LIP_UNDER);
  // (the same bank down to its floor: the earth runs on, as far as its face stands back)
  const w = at(wall, [floor, wall]);
  assert.ok(w.p.footR! > floor.y + 24 && w.p.underR! > LIP_UNDER, `earth to ${w.p.footR}, ${w.p.underR} in`);
});

test('a floor laid 2 in under the banks beside it is their step down: no slit between its straight side and their faces (5-9\'s jelly floor)', () => {
  for (const w of WORLDS) for (const under of [0, 2]) {
    const [L, R, f] = [P(0, 540, 700), P(740, 1400, 460), P(540 - under, 740 + under, 890)].map((q) => ({ ...q, height: 1500 - q.y }));
    const feet = stepFeet(w, [L, R, f], 60);
    assert.equal(bankOpen(L, [L, R, f])!.open.rightStep, 890, `world ${w}, ${under} under: the bank on its left steps down to it`);
    assert.ok(feet.length >= 1 && feet.every((q) => q.open === 0), `world ${w}, ${under} under: ${JSON.stringify(feet)}`);
    // (from the floor's top down the two soils leave nothing between them)
    const deep = 1500, a = soilOutline(w, L, bankOpen(L, [L, R, f])!.open, deep).pts, b = soilOutline(w, f, bankOpen(f, [L, R, f])!.open, deep).pts;
    for (let y = 900; y < 1480; y += 20) for (let x = 440; x < 560; x += 2) assert.ok(insideOutline(a, x, y) || insideOutline(b, x, y) || y < 940, `world ${w}, ${under} under: a slit at ${x},${y}`);
  }
});
