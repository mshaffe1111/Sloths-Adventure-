/**
 * basketLight — THE LIGHT THAT SHINES ONE WAY (basketRow.ts LunchRow.sweep; ENG-W6BASKET, asked for by DIRECT-65, 12-23): an otter whose lamp lights one side
 * of him, for so long, and then goes over to the other. Its warning is the one they all have: his ears go up. In the lit part, out of a basket or moving,
 * he is caught; behind him it is dark, and AT HIS FEET it is dark both ways. The rule alone, plain and pure; pieces/basketPiece.ts runs it and draws it.
 */
import { PHYS } from './physics.ts';
import type { Platform } from './types.ts';

export interface SweepRow {
  /** how far his light lies on the ground from him (px) */
  reach: number;
  /** how long it stays on one side (s, Normal; Easy LIGHT.easy as long) */
  hold: number;
  /** which side each lights first: 1 right, -1 left. Unset: the left, toward him who comes */
  first?: ReadonlyArray<1 | -1>;
  /** each starts so long after the row does (s, Normal) */
  late?: readonly number[];
}
/** dark at his feet, this far each side of him (px); the going over (s); the ears before it (s); Easy's share of the hold; the row's clock runs from this far off, and the view holds him and an otter this far ahead (px) */
export const LIGHT = { feet: 34, over: 0.35, ears: { normal: 0.7, easy: 1 }, easy: 1.15, comes: 700, view: 640, reach: [140, 340], hold: [1, 2.4], /** the longest anybody who does right may have to stand in one place for it (s) */ wait: { normal: 3, easy: 3.6 } } as const;

/** a floor's top less than this over his feet, or under them, has his light on it (px) */
export const LIES = { over: 62, under: 240 } as const;
export interface LightNow { /** the side it lights; 0 while it goes over */ lit: 1 | -1 | 0; /** the side it comes from, and how far over it is (0..1; 1: there) */ side: 1 | -1; over: number; /** the ears, how long they have been up (s), or -1 */ ears: number }
export const lightPeriod = (s: SweepRow, easy: boolean): number => 2 * (s.hold * (easy ? LIGHT.easy : 1) + LIGHT.over);
/** otter `i`'s light, `c` seconds on the row's clock */
export function lightAt(s: SweepRow, i: number, c: number, easy: boolean): LightNow {
  const hold = s.hold * (easy ? LIGHT.easy : 1), one = hold + LIGHT.over, P = 2 * one, q = (((c - (s.late?.[i] ?? 0) * (easy ? LIGHT.easy : 1)) % P) + P) % P, half = q < one ? 0 : 1, t = q - half * one;
  const side = ((s.first?.[i] ?? -1) * (half ? -1 : 1)) as 1 | -1, ears = LIGHT.ears[easy ? 'easy' : 'normal'];
  if (t >= hold) return { lit: 0, side: -side as 1 | -1, over: (t - hold) / LIGHT.over, ears: -1 };
  return { lit: side, side, over: 1, ears: t >= hold - ears ? t - (hold - ears) : -1 };
}
/** is x in this light: on its side, past his feet, within its reach */
export const inLight = (s: SweepRow, at: number, now: LightNow, x: number): boolean => now.lit !== 0 && (x - at) * now.lit > LIGHT.feet && (x - at) * now.lit < s.reach;
/** WHAT HIS LIGHT LIES ON, right and left of him to its full reach: the top of each floor under it, the highest where two are; and where there is none, the
 *  water's top, faint. He stands at (at, y); a floor over his lamp gets none of it, one far below neither (px) */
export interface LitSpan { x0: number; x1: number; y: number; wet?: true }
export function litSpans(platforms: readonly Platform[], water: ReadonlyArray<{ x0: number; x1: number; y: number }>, at: number, y: number, reach: number): LitSpan[] {
  const out: LitSpan[] = [], tops = platforms.filter((p) => !p.broken && !p.bed && p.type !== 'bouncy' && p.y > y - LIES.over && p.y < y + LIES.under), pools = water.filter((w) => w.y > y - LIES.over && w.y < y + LIES.under);
  for (const [a, b] of [[at - reach, at - LIGHT.feet], [at + LIGHT.feet, at + reach]]) {
    const cuts = [...new Set([a, b, ...[...tops.flatMap((p) => [p.x, p.x + p.width]), ...pools.flatMap((w) => [w.x0, w.x1])].filter((x) => x > a && x < b)])].sort((m, n) => m - n);
    for (let i = 1; i < cuts.length; i++) {
      const m = (cuts[i - 1] + cuts[i]) / 2, f = tops.filter((p) => p.x <= m && p.x + p.width >= m).sort((p, q) => p.y - q.y)[0], w = f ? undefined : pools.find((q) => q.x0 <= m && q.x1 >= m), top = f?.y ?? w?.y;
      if (top === undefined) continue;
      const last = out[out.length - 1];
      if (last && last.x1 === cuts[i - 1] && last.y === top && !last.wet === !w) last.x1 = cuts[i]; else out.push({ x0: cuts[i - 1], x1: cuts[i], y: top, ...(w ? { wet: true as const } : {}) });
    }
  }
  return out;
}
/** the places nobody ever lights: at each one's feet, and out of every reach */
export const darkAt = (s: SweepRow, otters: readonly number[], x: number): boolean => otters.every((o) => Math.abs(x - o) <= LIGHT.feet || Math.abs(x - o) >= s.reach);
/** from x, going right at `v` from now (`c`): does he get to the next place that is always dark with no light on him, `room` seconds to the good either way */
export function clearRun(s: SweepRow, otters: readonly number[], c: number, x: number, v: number, easy: boolean, room = 0): boolean {
  let was = darkAt(s, otters, x), t = 0;
  for (let at = x; t < 9; t += 1 / 30, at += v / 30) {
    const dark = darkAt(s, otters, at);
    if (dark && !was) return true;
    if (!dark) { was = false; for (const d of [-room, 0, room]) if (otters.some((o, i) => inLight(s, o, lightAt(s, i, c + t + d, easy), at))) return false; }
    else if (at > otters[otters.length - 1] + s.reach) return true;
  }
  return false;
}
/** the longest anybody who does right stands in one dark place, whenever he comes (s); Infinity: there is no way through */
export function longestWait(s: SweepRow, otters: readonly number[], easy: boolean): number {
  const P = lightPeriod(s, easy), v = PHYS.maxRun * 0.8, last = otters[otters.length - 1] + s.reach, step = 0.1;
  // (the places he may stand: before it all, and at each one's feet; from each, whenever he goes)
  const spots = [otters[0] - s.reach, ...otters];
  let worst = 0;
  for (let c0 = 0; c0 < P; c0 += step) {
    let c = c0;
    for (const x of spots) {
      let w = 0;
      while (w <= 2 * P && !clearRun(s, otters, c + w, x, v, easy, 0.12)) w += step;
      if (w > 2 * P) return Infinity;
      worst = Math.max(worst, w); c += w;
      const next = spots.find((q) => q > x) ?? last;
      c += (next - x) / v;
    }
  }
  return worst;
}
/** what is wrong with it, in words */
export function sweepFaults(name: string, s: SweepRow, otters: readonly number[], x0: number, x1: number, easy: boolean): string[] {
  const bad: string[] = [], [a, b] = LIGHT.reach, [h0, h1] = LIGHT.hold, n = otters.length;
  if (!(s.reach >= a && s.reach <= b)) bad.push(`${name}: a light ${s.reach} px long: ${a} to ${b}`);
  if (!(s.hold >= h0 && s.hold <= h1)) bad.push(`${name}: a light ${s.hold} s on a side: ${h0} to ${h1}`);
  for (const [k, q] of [['first', s.first], ['late', s.late]] as const) if (q && q.length !== n) bad.push(`${name}: \`${k}\` has ${q.length} for ${n} otters`);
  if (otters.some((x, i) => i > 0 && x - otters[i - 1] < 2 * LIGHT.feet + 60)) bad.push(`${name}: two of them stand under ${2 * LIGHT.feet + 60} px apart, in from the left`);
  if (n && !(x0 <= otters[0] - s.reach - 20 && x0 >= otters[0] - s.reach - 260)) bad.push(`${name}: the stretch begins at x ${x0}: ${s.reach + 20} to ${s.reach + 260} px before the first otter, in the dark: he is put back there`);
  if (n && !(x1 >= otters[n - 1] + s.reach)) bad.push(`${name}: the stretch ends at x ${x1}, inside the last light (${otters[n - 1] + s.reach})`);
  if (bad.length || !n) return bad;
  const w = longestWait(s, otters, easy), most = LIGHT.wait[easy ? 'easy' : 'normal'];
  if (!(w <= most)) bad.push(`${name}: on ${easy ? 'Easy' : 'Normal'} ${w === Infinity ? 'there is no way through the lights' : `he may have to stand ${w.toFixed(1)} s in one place for them: ${most} at the most`}`);
  return bad;
}
