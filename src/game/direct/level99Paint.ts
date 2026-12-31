/** 9-9, THE DRAKE'S HOARD, IN ITS PAINT (ART-W6's paint, ENG-W6MUD's rooms): level99.ts's seven rooms, and what makes a house of them. */
import type { HoardRow } from '../twoHands.ts';
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { H99, S99, level99, type Way99 } from './level99.ts';

/** what tells of him, each once: where, in its room */
const HIS: Record<string, NonNullable<HoardRow['his']>> = {
  'which two': [{ n: 'bed', x: 560, y: H99.floor }], 'it works without him': [{ n: 'drawing', x: (S99.pipe.pipe + S99.pipe.end) / 2 + 20, y: H99.floor - 190 }], 'all three': [{ n: 'cooled', x: S99.three.stick, y: H99.floor - 150 }],
};
/** nothing grows in it, nothing hangs or drifts in its air */
export const hoardPaintLayout = (s: Setting, way: Way99 = 'whole'): DirectLayout => { const { gray: _gray, ...l } = level99(s, way); const beats = l.beats.map((b, i) => ({ ...b, ...(i ? {} : { fireflies: {} }) /* (Flicker rides on the strap: who is not in the picture is not heard, speaker.ts) */, ...(b.hoard && HIS[b.name] ? { hoard: { ...b.hoard, his: HIS[b.name].map((q) => ({ ...q, x: q.x + b.x0 })) } } : {}), floors: b.floors?.map((f) => (f.thin !== undefined && (f.thin <= 40 || b.hoard?.pipes?.some((q) => q.x0 === f.x0 && q.top === f.y && f.y > 800 /* (a pipe on the floor draws itself; a wall with a slit under it is rock) */)) || f.x1 - f.x0 <= 30 ? { ...f, kit: true as const } /* (boards and beams: hoardPaint.ts paintHouse) */ : f)) })); return { ...l, beats, lean: true as const, grows: [], bareAir: true as const, clearNight: true as const }; };
export const LEVEL_99: DirectLevel = { id: '9-9', layouts: [{ normal: hoardPaintLayout('normal'), easy: hoardPaintLayout('easy') }] };
