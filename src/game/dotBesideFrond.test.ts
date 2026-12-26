/**
 * ENG-W4MID (the lead 12-20, 6:08 PM): at a frond, Dot waits just over its mark for him; once he stands on its spot she moves beside him
 * at his shoulders, never over his body (w4Play.ts frondDotAt; RED on a base without it by its missing export).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { frondDotAt } from './w4Play.ts';
import type { PatienceSpot } from './patience.ts';

const BODY = { half: 31, height: 89 }, DOT = { half: 40, halfH: 32 };
const F: PatienceSpot = { kind: 'frond', x0: 980, x1: 1100, y: 1500, fill: 4, platformId: 20, dir: 1 };

test("4-3 frond: off its spot she waits over its mark; on it (its ends and middle) she is beside him at his shoulders, never over him", () => {
  const w = frondDotAt(F);
  assert.ok(w.x > F.x0 && w.x < F.x1, 'waiting over the mark');
  for (const x of [F.x0, (F.x0 + F.x1) / 2, F.x1]) {
    const d = frondDotAt(F, { x, feet: F.y }, 1);
    assert.ok(Math.abs(d.x - x) >= BODY.half + DOT.half, `him at ${x}: Dot at ${d.x} is over his body`);
    assert.ok(Math.abs(d.y - (F.y - 58)) <= 12 && Math.abs(d.x - x) <= 90, 'beside him at his shoulders');
  }
  const half = frondDotAt(F, { x: 1040, feet: F.y }, 0.5);
  assert.ok(half.x > w.x && half.x < frondDotAt(F, { x: 1040, feet: F.y }, 1).x, 'she eases over to him');
});
