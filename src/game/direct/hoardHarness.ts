/**
 * 9-9 ON ITS TOY PAGE (World 9; ENG-W5D): `window.__play('9-89')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The level itself is level99.ts; `hoardLayout`: its
 * second room by itself, WHICH TWO?, as it was first played.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { H99, HOARD_MAP, S99, level99, two, type Way99 } from './level99.ts';
import type { HoardRow } from '../twoHands.ts';
export const HOARD_TOY = '9-89';
export { H99, HOARD_MAP };
/** 9-9 in its paint (ART-W6): the same rooms, a house: nothing grows in it, nothing hangs or drifts in its air */
export const HOARD_PAINT_TOY = '9-87';
/** what tells of him, each once: where, in its room */
const HIS: Record<string, NonNullable<HoardRow['his']>> = {
  'which two': [{ n: 'bed', x: 560, y: H99.floor }], 'it works without him': [{ n: 'drawing', x: (S99.pipe.pipe + S99.pipe.end) / 2 + 20, y: H99.floor - 190 }], 'all three': [{ n: 'cooled', x: S99.three.stick, y: H99.floor - 150 }],
};
export const hoardPaintLayout = (s: Setting, way: Way99 = 'whole'): DirectLayout => { const { gray: _gray, ...l } = level99(s, way); const beats = l.beats.map((b) => ({ ...b, ...(b.hoard && HIS[b.name] ? { hoard: { ...b.hoard, his: HIS[b.name].map((q) => ({ ...q, x: q.x + b.x0 })) } } : {}), floors: b.floors?.map((f) => (f.thin !== undefined && (f.thin <= 40 || b.hoard?.pipes?.some((q) => q.x0 === f.x0 && q.top === f.y && f.y > 800 /* (a pipe on the floor draws itself; a wall with a slit under it is rock) */)) || f.x1 - f.x0 <= 30 ? { ...f, kit: true as const } /* (boards and beams: hoardPaint.ts paintHouse) */ : f)) })); return { ...l, beats, lean: true as const, grows: [], bareAir: true as const, clearNight: true as const }; };
export function hoardLayout(s: Setting, way: Way99 | 'alone' = 'alone'): DirectLayout {
  if (way !== 'alone') return level99(s, way);
  const r = two(false);
  return { width: r.long, height: H99.floor + 220, spawn: { x: H99.start, floor: H99.loft }, exit: { x: 3150, floor: H99.ledge }, gray: true, beats: [{ name: 'which two', x0: 0, x1: r.long, climbs: r.climbs, floors: r.floors, hot: [], hoard: r.hoard! }] };
}
