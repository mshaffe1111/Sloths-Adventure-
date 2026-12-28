/**
 * 9-2 "RISING HEAT" (World 9; ENG-W5G, painted by ART-W6; reference/qa-reports/ENG-W92/LEVEL.md): every hole lets the heat in. He knocks a pale floor over his head to pieces and climbs through, and the heat follows
 * up the hole; three holes one over the other are a chimney, and it throws him through a roof he could never reach. Each chimney asks one new thing of that one rule, and somebody lives up there who likes it warm.
 * The layout is the painted one the builder keeps (riseHarness.ts risePaintLayout); here it is the level, with Dot's one line and World 9's note. Both settings lie the same: what is kinder on Easy is in the rule (riseHeat.ts).
 *   What opens the end: the shrine, with nothing counted.
 *   The note lies in the middle of the floor under the ocelot's window: he sees it from below all the while, his way up goes by at its left end, and nothing hurts him there. (Not at its right end: there the ocelot's shadow falls.)
 */
import { RISE_MOMENTS } from '../pieces/risePiece.ts';
import { RISE, riseYs } from '../riseHeat.ts';
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { risePaintLayout } from './riseHarness.ts';

export const WORDS_92 = { goal: 'Break the pale floor, climb through. The heat follows up every\u00a0hole.', end: 'up, hole by\u00a0hole', dot: 'Every hole lets the heat in!', rest: 'I\'m a small bird. That was a large oven. Write that down.' } as const;
/** how far from the shaft's left wall the note lies (px) */
const IN = 1.6 * RISE.w;
export function layout92(s: Setting): DirectLayout {
  const l = risePaintLayout('level', s), [b] = l.beats, row = b.rises![0], ys = riseYs(row);
  return { ...l, beats: [{ ...b,
    finds: [{ id: 'w9_note', x: row.x + IN, floor: ys[row.seat! - 1] }],
    // (it goes with his first hole: he is to look up, and nothing lies over what comes down)
    says: [{ x: l.spawn.x, text: WORDS_92.dot, teach: true, unless: RISE_MOMENTS.hole, band: [ys[0] - 10, ys[0] + 120] /* (a line's band is asked of his box's foot, a body lower than where he stands) */ }] }] };
}
export const LEVEL_92: DirectLevel = { id: '9-2', layouts: [{ normal: layout92('normal'), easy: layout92('easy') }] };
