/**
 * PEPPER AIR IN GRAY (9-1; ENG-W6LEAF; stick.ts, pieces/stickPiece.ts; reference/design/v2/w9-picks.md): `window.__play('9-91')` or `?fixture=bounce`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. `bounceToyLayout`: the bounce alone on cool ground (is it a joy, and is there more to do than hold?). `pepperLayout`: the whole
 * level (level91.ts).
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { pepperLayout } from './level91.ts';
export { PEPPER, pepperLayout } from './level91.ts';

export const BOUNCE_TOY = '9-91';
/** the same in its paint (ART-W6; pepperPaintLayout): a number of its own, so the gray one stays gray */
export const PEPPER_PAINT_TOY = '9-92';
const Y = 900;
const f = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: Y - up, style: 'moss_stone' }), thin = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: Y - up, style: 'moss_stone', thin: 24 });
export function bounceToyLayout(_s: Setting): DirectLayout {
  return {
    width: 4300, height: 1200, spawn: { x: 140, floor: Y }, exit: { x: 4100, floor: Y }, gray: true, stick: { soft: [] },
    beats: [{
      name: 'the bounce', x0: 0, x1: 4300,
      // a flat; three steps a bounce takes; a high one only a deep bounce takes; stones to come down on; a gap to clear; a high shelf
      floors: [f(0, 1200), f(1200, 1420, 90), f(1420, 1640, 180), f(1640, 1960), thin(1960 + 60, 2200, 215), f(1960, 2400), f(2520, 2570, 20), f(2700, 2750, 20), f(2880, 2930, 20), f(3060, 4300), thin(3300, 3420, 210), thin(3480, 3600, 390)],
      petals: [{ x: 420, floor: Y - 100, n: 4, apart: 100 }, { x: 2060, floor: Y - 215, n: 2, apart: 60 }, { x: 3510, floor: Y - 390, n: 2, apart: 50 }],
    }],
  };
}

/** a rock he flies under goes on up out of the picture, so far (px): its top in sight, with flowers on it, it hung in the air (a rock does not float: Matt's rule) */
const SKYWARD = 900;
/** ... and in World 9's paint: the pink dawn, its black columns, ART-W6's stick, trees and hot plates (w9Paint.ts) */
export const pepperPaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = pepperLayout(s); return { ...l, lean: true as const, travel: { far: 0.05, mid: 0.2, near: 0.42, /* (upright the volcano stands in the picture from the first step to the pool; it came at 85 s: READ-1) */ up: { far: 0.0095, from: 0.55 } }, beats: l.beats.map((b) => ({ ...b, floors: b.floors?.map((q) => (q.roof ? { ...q, y: q.y - SKYWARD, thin: q.thin! + SKYWARD } : q)) })) }; };
