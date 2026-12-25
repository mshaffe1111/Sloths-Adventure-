/**
 * THE SLOW COAL ALONE, on ten seconds of gray ground (ENG-W9FIRE; tapCoal.ts, pieces/tapCoalPiece.ts): is tapping it back a joy the third time? A toy HARNESS (generalitycheck.ts exempts *Harness.ts):
 * it names its id. `window.__play('9-94')` or `?fixture=coal`, DEV only; in no world's list. `six`: six, the last three beside him, the last one stays in the lamp; `on`: it never ends.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { TapCoalRow } from '../tapCoal.ts';

export const COAL_TOY = '9-94';
export const COAL_WORDS = { name: 'The Slow Coal', description: 'Somebody rolls it back.' } as const;
export const COAL_AT = { floor: 1000, x: 640, spawn: 260, width: 1500 } as const;
export const coalRow = (x: number, floor: number, more: Partial<TapCoalRow> = {}): TapCoalRow => ({ x, floor, from: { x: x + 290, up: 150 }, n: 6, beside: 3, lamp: { x: x + 150, up: 205 }, ...more });
export function coalLayout(on = false): DirectLayout {
  const C = COAL_AT;
  return {
    width: C.width, height: C.floor + 400, spawn: { x: C.spawn, floor: C.floor }, exit: { x: C.width - 120, floor: C.floor }, gray: true,
    beats: [{ name: 'the slow coal', x0: 0, x1: C.width, floors: [{ x0: 0, x1: C.width, y: C.floor, style: 'moss_stone' }], tapCoals: [coalRow(C.x, C.floor, on ? { lamp: undefined, n: 9999, beside: 0 } : {})] }],
  };
}
export const coalToyLayout = (_s: Setting): DirectLayout => coalLayout();
