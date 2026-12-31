/** THE GENERAL'S LIGHT TURNS WITHOUT A FRAME THAT MAKES IT ALL (10-10, round three; W8-PITCH-2, 12-31): each kept look's rage is made with its calm, while the level starts; the turn itself makes none (lairKit.ts `calm`) */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillTurn, fillTurnBox, fillTurnRect, unitLine } from './lairKit.ts';

const page = () => { let n = 0; const c = new Proxy({ globalAlpha: 1 } as Record<string | symbol, unknown>, { get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' ? () => { n++; return { addColorStop() {} }; } : () => {}), set: (o, k, v) => { o[k] = v; return true; } }) as unknown as CanvasRenderingContext2D; return { c, made: () => { const q = n; n = 0; return q; } }; };
test('calm first: both looks are made then, once; the whole turn to rage and back makes none', () => {
  const { c, made } = page(), own = {}, make = (w: 0 | 1) => unitLine(c, [[0, w ? 'red' : 'blue'], [1, 'black']]);
  const all = (k: number) => { fillTurnRect(c, own, 1, k, make, 0, 0, 9, 9); fillTurnBox(c, own, 2, k, make, 0, 0, 9, 9, 0, 9); fillTurn(c, own, 3, k, make, 0, 0, 0, 9); };
  all(0); assert.equal(made(), 6); for (let i = 0; i <= 60; i++) all(i / 60); for (let i = 60; i >= 0; i--) all(i / 60); assert.equal(made(), 0);
});
test('a lair met in its rage makes only that, and the calm when it is wanted', () => {
  const { c, made } = page(), own = {}, make = (w: 0 | 1) => unitLine(c, [[0, w ? 'red' : 'blue'], [1, 'black']]); fillTurnRect(c, own, 1, 1, make, 0, 0, 9, 9); assert.equal(made(), 1); fillTurnRect(c, own, 1, 0, make, 0, 0, 9, 9); assert.equal(made(), 1);
});
