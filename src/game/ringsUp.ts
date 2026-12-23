/**
 * ringsUp — RINGS, THEN UP (World 6's one warning, ENG-W6A): rings spread on gray water for about a second, then something comes straight up
 * at that place, hangs a moment, and drops back. Rings mean up, all world long: learned once, it is the same whatever comes.
 *   where    a place (x), several that take turns, or 'him': where he stood when the rings began, on a root in the gray
 *   what     a picture's name (RISERS): what comes up is only its picture, its width and how high it goes; the rule is one rule
 *   when     nothing starts before he is near enough to see it on a phone held upright (SEE), and then it goes round while he is there
 * ONE MISTAKE, ONE PRICE: it has him in the air, he pays what the gray under it costs (a heart and the way back to his last root; Easy: only the
 * way back) and never the hit and the water both; on his feet, a heart, and he stays where he stands.
 * A level lays rows (direct/lay.ts Beat.rings). The rules and the times here; the piece in pieces/ringsPiece.ts, its pictures in ringsArt.ts.
 * No stage id, world number or x of its own.
 */
import type { OpenWaterRow } from './openWater.ts';
import type { Platform } from './types.ts';

/** what can come up: `half` its width that hurts (px, a side), `tall` its picture, `high` how far over the water its top hangs, `pole`: it reaches down into the water */
export const RISERS = {
  spear: { half: 8, tall: 200, high: 165, pole: true },
  otter: { half: 20, tall: 104, high: 178, pole: false },
  fish: { half: 32, tall: 112, high: 196, pole: false },
  /** in the fish's place, on its times: dark, long, its mouth open */
  piranha: { half: 26, tall: 114, high: 196, pole: false },
} as const;
export type Riser = keyof typeof RISERS;

/** the times (s): the rings, and Easy's share of them; up, hanging, down; the least quiet water after it; its beat, and Easy's share */
export const RINGS = { rings: 1, easy: 1.5, rise: 0.2, hang: 0.5, drop: 0.32, quiet: 0.9, every: 3.4, easyEvery: 1.3, first: 0.35 } as const;
/** he is this near a place (px across) and the row starts: an upright phone shows him that far ahead; this far off, it waits for him again */
export const SEE = 230, GONE = 640;
/** two warnings on one spot start at least this far apart (s): one says move, the next says stop, and he has to have read the first */
export const APART = { normal: 1.2, easy: 2 } as const;
/** the least and the most rings may take (s) */
export const RINGS_LEAST = 0.8, RINGS_MOST = 3;
/** the rings, what comes up and a dry place to read them from fit an upright phone: this wide and this high (px) */
export const READ_BOX = { w: 440, h: 450 } as const;
/** hit where he stands, or put back: what comes out of the gray leaves him alone there till he has gone this far (px), or jumped. Standing still at any put-back
 *  place costs nothing, however long (the lead, 12-23) */
export const MOVED = 24;
/** him, for a riser: half his width and his height, a little kind (his picture is 89 tall) */
export const HIM = { half: 13, tall: 76 } as const;
/** a warning on one spot: this much wider than what comes up, each side (his own width) */
const SPOT = 30;
/** it is a danger only once it is this far out of the water (px) */
const OUT = 14;
/** the moment one has come up and gone back in his sight, for a line that waits on it (direct/lay.ts Say.on) */
export const RINGS_SEEN = 'rings:seen';

export interface RingsRow {
  /** where: one place, several that take turns (in this order), 'him': under the root in the gray he stands on as the rings begin, or 'herd': the water between
   *  the last two backs of a herd (neighbours.ts), going along with them, and only while both hold */
  at: number | readonly number[] | 'him' | 'herd';
  /** at 'herd': which of the level's herds (unset: the first) */
  herd?: number;
  /** 'him' and 'herd' only: it follows him, or them, between these */
  x0?: number;
  x1?: number;
  /** what comes up */
  up: Riser;
  /** how long the rings spread (s, Normal; Easy half as long again) */
  rings?: number;
  /** its beat (s, Normal; Easy 1.3 times that): from one place's rings to the same place's next */
  every?: number;
  /** several places: from one's rings to the next one's (s, on the same beat). Unset: evenly through the beat */
  turn?: number;
  /** how far over the water its top hangs (px). Unset: its picture's own */
  high?: number;
  /** it starts when he is this near (px). Unset: SEE, the edge of an upright phone; further, and it goes round already as he comes to it. Not for 'him' */
  from?: number;
}

export interface RingsTimes { rings: number; every: number; turn: number; up: number }
/** Dot's help when what comes up here has sent him back a few times, or its gray water has (StagePiece.helpFor) */
export const RINGS_HELP = 'Watch for rings. Then go.';
/** its place moves: with him, or with a herd */
export const follows = (r: RingsRow): boolean => typeof r.at === 'string';
export const placesOf = (r: RingsRow): readonly number[] => (typeof r.at === 'string' ? [] : typeof r.at === 'number' ? [r.at] : r.at);
export const highOf = (r: RingsRow): number => r.high ?? RISERS[r.up].high;
/** a row's times on this setting: `up` from the last ring to back under */
export function ringsTimes(r: RingsRow, easy: boolean): RingsTimes {
  const every = (r.every ?? RINGS.every) * (easy ? RINGS.easyEvery : 1), n = Math.max(1, placesOf(r).length);
  return { rings: (r.rings ?? RINGS.rings) * (easy ? RINGS.easy : 1), every, turn: r.turn !== undefined ? r.turn * (easy ? RINGS.easyEvery : 1) : every / n, up: RINGS.rise + RINGS.hang + RINGS.drop };
}

export type RingsPhase = 'quiet' | 'rings' | 'rise' | 'hang' | 'drop';
/** `s` seconds after a place's rings began: what it is doing, how far through (0..1), how far its top is over the water (px, 0: under) */
export function ringsAt(s: number, t: RingsTimes, high: number): { phase: RingsPhase; u: number; top: number } {
  if (s < 0) return { phase: 'quiet', u: 0, top: 0 };
  if (s < t.rings) return { phase: 'rings', u: s / t.rings, top: 0 };
  let q = s - t.rings;
  if (q < RINGS.rise) { const u = q / RINGS.rise; return { phase: 'rise', u, top: high * (1 - (1 - u) * (1 - u)) }; }
  q -= RINGS.rise;
  if (q < RINGS.hang) { const u = q / RINGS.hang; return { phase: 'hang', u, top: high + 5 * Math.sin(u * Math.PI) }; }
  q -= RINGS.hang;
  if (q < RINGS.drop) { const u = q / RINGS.drop; return { phase: 'drop', u, top: high * (1 - u * u) }; }
  return { phase: 'quiet', u: 1, top: 0 };
}
/** has it him: his feet at (px, py), it at x with its top `top` over the water at y */
export function ringsHit(up: Riser, x: number, y: number, top: number, px: number, py: number): boolean {
  if (top < OUT) return false;
  const k = RISERS[up], head = y - top, foot = k.pole ? y : Math.min(y, head + k.tall);
  return Math.abs(px - x) < k.half + HIM.half && py > head + 6 && py - HIM.tall < foot;
}

/** the gray water a place stands in, its picture clear of both ends, or none */
export const grayAt = (water: readonly OpenWaterRow[], x: number, half: number): OpenWaterRow | undefined => water.find((w) => w.kind === 'gray' && x - half >= w.x0 && x + half <= w.x1);
/** a root he stands on in this gray (his feet at y): the ones a row may follow him over */
export const rootOf = (w: OpenWaterRow, x: number): { x0: number; x1: number; up: number } | undefined => w.roots?.find((q) => x >= q.x0 && x <= q.x1);

/** what is wrong with a stage's rings, in words (direct/lay.ts throws them); [] when they are right. Judged on the setting it is laid for */
export function ringsFaults(rows: readonly RingsRow[], water: readonly OpenWaterRow[], platforms: readonly Platform[], easy: boolean, herds = 0): string[] {
  const bad: string[] = [], apart = easy ? APART.easy : APART.normal, on = easy ? 'Easy' : 'Normal';
  const s2 = (n: number) => `${+n.toFixed(2)} s`;
  interface Spot { row: number; x0: number; x1: number; name: string }
  const spots: Spot[] = [];
  // (all the places anything comes up at, for "is he safe where he reads it from")
  const dangers = rows.flatMap((r) => (RISERS[r.up] ? placesOf(r).map((x) => ({ x, half: RISERS[r.up].half + HIM.half + 6 })) : []));
  rows.forEach((r, i) => {
    const k = RISERS[r.up], places = placesOf(r), name = r.at === 'him' ? `the rings under him (${r.up}, x ${r.x0}-${r.x1})` : r.at === 'herd' ? `the rings in the herd's gap (${r.up}, x ${r.x0}-${r.x1})` : `the rings at x ${places.join(', ')} (${r.up})`;
    if (!k) { bad.push(`${name}: no picture called '${r.up}' (${Object.keys(RISERS).join(', ')})`); return; }
    const t = ringsTimes(r, easy), high = highOf(r), reach = k.half + SPOT;
    if (!((r.rings ?? RINGS.rings) >= RINGS_LEAST && (r.rings ?? RINGS.rings) <= RINGS_MOST)) bad.push(`${name}: rings for ${r.rings} s: ${RINGS_LEAST} to ${RINGS_MOST}`);
    if (r.from !== undefined && (r.at === 'him' || !(r.from >= SEE && r.from <= 900))) bad.push(`${name}: it starts from ${r.from} px off: ${SEE} to 900, and never the one that follows him`);
    if (!(high >= 60 && high <= 300)) bad.push(`${name}: it hangs ${high} px over the water: 60 to 300`);
    const quiet = t.every - t.rings - t.up;
    if (quiet < RINGS.quiet - 1e-6) bad.push(`${name}: on ${on} its beat of ${s2(t.every)} leaves ${s2(Math.max(0, quiet))} of quiet water after it, under ${RINGS.quiet}: no time to cross`);
    if (follows(r)) {
      if (!(r.x0 !== undefined && r.x1 !== undefined && r.x1 > r.x0)) { bad.push(`${name}: say where it follows him: x0 and x1`); return; }
      if (r.at === 'herd') { if (!water.some((q) => q.kind === 'gray' && q.x0 <= r.x0! && q.x1 >= r.x1!)) bad.push(`${name}: not all in one gray water`); if (!((r.herd ?? 0) < herds)) bad.push(`${name}: the level has ${herds} herds`); return; }
      const w = water.find((q) => q.kind === 'gray' && q.x0 < r.x1! && q.x1 > r.x0!), roots = (w?.roots ?? []).filter((q) => q.x1 > r.x0! && q.x0 < r.x1!);
      if (!w) bad.push(`${name}: no gray water there`);
      else if (!roots.length) bad.push(`${name}: no root in the gray there to stand on`);
      // (told to move, he can: a step to one side on the same root, whatever part of it he stood on)
      for (const q of roots) if (q.x1 - q.x0 < 2 * (k.half + HIM.half + 24)) bad.push(`${name}: the root at x ${q.x0} is ${q.x1 - q.x0} px wide, under ${2 * (k.half + HIM.half + 24)}: nowhere on it to step out of the way`);
      for (const q of spots) if (q.x1 + reach > r.x0! && q.x0 - reach < r.x1!) bad.push(`${name} can come on the spot of ${q.name}: two warnings on one spot, on beats of their own. Keep them ${Math.round(reach)} px apart or make it one row`);
      spots.push({ row: i, x0: r.x0!, x1: r.x1!, name });
      return;
    }
    if (!places.length) bad.push(`${name}: no place`);
    places.forEach((x, a) => {
      const w = grayAt(water, x, k.half);
      if (!w) { bad.push(`${name}: at x ${x} there is no gray water wide enough for it to come up through (${k.half * 2} px)`); return; }
      // two warnings on one spot, the row's own places
      for (let b = a + 1; b < places.length; b++) {
        if (Math.abs(places[b] - x) >= 2 * k.half + SPOT * 2) continue;
        const d = (((b - a) * t.turn) % t.every + t.every) % t.every, gap = Math.min(d, t.every - d);
        if (gap < apart - 1e-6) bad.push(`${name}: two warnings on one spot, at x ${x} and ${places[b]}, start ${s2(gap)} apart: ${apart} s or more on ${on}`);
      }
      // a dry place to read it from
      const top = w.y - high - 8, foot = w.y + 16, side = Math.max(k.half, 40);
      const ok = platforms.some((p) => {
        if (p.type !== 'solid' || p.broken || (p.bed && p.tide !== 'out') /* (the sea is out: its floors are dry ground to read it from; ENG-W6TIDE) */ || p.width < 60 || p.y >= w.y || p.y + p.height <= w.y - 200) return false;
        for (let sx = p.x + 24; sx <= p.x + p.width - 24; sx += 8) {
          if (dangers.some((q) => Math.abs(q.x - sx) < q.half)) continue;
          if (Math.max(sx + 30, x + side) - Math.min(sx - 30, x - side) > READ_BOX.w) continue;
          if (Math.max(p.y + 10, foot) - Math.min(p.y - 95, top) <= READ_BOX.h) return true;
        }
        return false;
      });
      if (!ok) bad.push(`${name}: at x ${x} there is no safe dry place to read it from inside ${READ_BOX.w} by ${READ_BOX.h} px, what an upright phone shows`);
      for (const q of spots) if (q.row !== i && q.x1 + reach > x && q.x0 - reach < x) bad.push(`${name} comes on the spot of ${q.name}: two warnings on one spot, on beats of their own. Make it one row`);
    });
    for (const x of places) spots.push({ row: i, x0: x - k.half, x1: x + k.half, name });
  });
  return bad;
}
