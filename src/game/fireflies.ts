/**
 * fireflies — FIREFLIES AND THE POD-LANTERNS (World 6, ENG-W6LIGHTS), one rule told twice: STAND STILL AND THE LIGHT COMES TO YOU.
 *   a bunch    hangs in the air. He brushes through it: it scatters, the place goes a step darker and grayer, and the water it lit goes gray over
 *              BUG.shut s (then the water's own second, waterLight.ts). He stands still: they drift home, one, two, five. Swimming under one is no bump
 *   a lantern  a pod hanging empty. He stands still beside it and Flicker flies over and sits in it: its water clears. He stays there until he is
 *              called to the next, and a fall puts Pokey back where he called him (BACK_MOST px at the most; further, the last root). One whose light
 *              moves (WaterLight.to) floats: it leaves when he is in its light, waits when he falls behind, and comes to whichever bank or root he stands on; each bunch that `dims` it and is
 *              scattered takes a step off its circle, BUMPS of them all of it
 *   a guide    Flicker goes first: always one stop ahead, every stop he has lit stays lit
 *   a settle   he stands still in it: fireflies settle all over him, but for a gap beside his head the size of a hummingbird. Flicker sits in it
 * Nothing listens, nothing runs on a clock over his head, and no light is ever a step: it is water he swims in, or it is only light.
 * A level lays one row a beat (direct/lay.ts Beat.fireflies), checked here (firefliesFaults). Drawing in firefliesArt.ts, run by
 * pieces/firefliesPiece.ts. No stage id, world number or x of its own.
 */
import type { OpenWaterRow } from './openWater.ts';
import type { Platform } from './types.ts';
import type { Zone } from './zones.ts';
import { lightFaults, lightReach, type WaterLight } from './waterLight.ts';

export interface Bunch {
  /** its middle (world px) */
  x: number;
  y: number;
  /** how big a ball it is (px, half). Unset: BUG.r */
  r?: number;
  /** the light on gray water it keeps clear (WaterLight.id): scattered, that water goes gray. One that moves takes the bunch along */
  light?: string;
  /** a floating lantern's light (WaterLight.id): scattered, that circle is a step smaller */
  dims?: string;
}
export interface Lantern {
  /** the pod's middle (world px) */
  x: number;
  y: number;
  /** the light on gray water it is (WaterLight.id). Unset: it only lights the air */
  light?: string;
  /** where he stands to call Flicker to it. Unset: LANTERN.near px either side of it */
  stand?: readonly [number, number];
}
export interface Guide {
  /** Flicker sets off when he is past this x (and short of the last stop) */
  x0: number;
  /** where he goes, one after another: a root's end, and the light on the water under it if it has one */
  stops: ReadonlyArray<{ x: number; y: number; light?: string }>;
}
export interface FirefliesRow {
  bunches?: readonly Bunch[];
  lanterns?: readonly Lantern[];
  guides?: readonly Guide[];
  /** ROOT BARS across his way, that a firefly fits through and a sloth does not: each names a floor block of the beat's own, by its two sides (wall and all,
   *  its top over his reach); its picture is roots with light between them (firefliesArt.ts rootBars) */
  bars?: ReadonlyArray<{ x0: number; x1: number }>;
  /** the dry stretch where they settle on him */
  settle?: { x0: number; x1: number };
}
/** WAIT FOR ME: he who swims on out of a floating lantern's circle, ahead of it, this many times and is put back each time, is shown what to do: Flicker sits still in it and
 *  goes dark for as long as Pokey is ahead of him and still going, and shines, sparks round him, when he waits or falls back beside him. It ends the first time he keeps in the circle `keeps` s. No card, and nothing else changes */
export const RUSH = { times: 3, keeps: 3, fast: 40, ahead: 0.12, over: 0.3, dim: 0.75 } as const;
/** A NIGHT over a beat (direct/lay.ts Beat.nights): how dark it is with every firefly at home (0..NIGHT.most; Easy NIGHT.easy of it); each scattered bunch
 *  adds NIGHT.step. A beat with none has no dark of its own (its `dark` row says it, and another piece how deep; the lights are cut in that) */
export interface NightRow { night: number }
/** a beat's row as the stage carries it (`barsAt`: its bars as they stand, set by layBars) */
export interface FirefliesLaid extends FirefliesRow { night?: number; x0: number; x1: number; barsAt?: Array<{ x: number; w: number; top: number; foot: number }> }

export const BUG = {
  /** a bunch: half its size (Easy: this share of it), how many */
  r: 52, easyR: 0.8, n: 5,
  /** he has been still this long (s) when the first sets off home */
  still: { normal: 0.45, easy: 0.32 },
  /** when each sets off after that (s): one, two, five. And how long each is on its way */
  home: [0, 0.3, 0.7, 0.76, 0.82], fly: 0.55, easy: 0.7,
  /** scattered, its water goes gray over this long (s), and clears over this long as they are home */
  shut: 1.2, clear: 0.45,
  /** further than this from him (px) a scattered bunch goes home by itself */
  far: 900,
} as const;
export const LANTERN = {
  near: 110,
  /** he stands no further under or over it than this (px) */
  reach: 260,
  /** Flicker leans toward an empty one from this far (px), and never further out from Pokey than this: he is the hint, so he stays in the picture */
  see: 360, lean: 96,
  /** and he comes along to it from the pod he sits in while Pokey is still this far off (px) */
  come: 640,
  /** where the water he lights is just past the lip, it hangs no further back from that lip than this (px): he stands there and sees it whole on an upright phone */
  lip: 130,
  /** he flies this fast (px/s), never longer than `most` nor shorter than `least` s */
  speed: 620, least: 0.45, most: 1.1,
  /** its water clears over (s), and goes gray after he has left it over (s) */
  open: 0.6, shut: 1.2,
} as const;
/** a floating one waits when he is this share of its circle behind its middle; a bump takes this much of its circle; this many are all of it */
/** (`even`: a light's row counts its quickest at half as much again as its mean; a floating one goes evenly, just under that) */
export const FLOAT = { even: 1.4, behind: 0.5, /** he is this share of its circle ahead of its middle: it hurries after him, this much faster */ ahead: 0.25, hurry: 1.6, /** and this much faster it comes to him on a bank or a root */ back: 2.6, bump: 0.25, bumps: 3 } as const;
/** where a floating light goes to be of use to one who stands dry at `x` on a bank or root from `a` to `z`: just off its lip on the way on (`on`), so he drops
 *  into it from there, never off its own way (`x0` to `to`) */
export const comesTo = (a: number, z: number, r: number, x0: number, to: number): number => {
  const on = Math.sign(to - x0), at = on > 0 ? z + r * 0.6 : a - r * 0.6;
  return Math.max(Math.min(x0, to), Math.min(Math.max(x0, to), at));
};
/** a fall puts him back to Flicker from no further than this (px) */
export const BACK_MOST = 900;
/** the dark: the most a level may ask, what a scattered bunch adds, the most there ever is, Easy's share, how far round him bunches count (px) */
export const NIGHT = { most: 0.55, step: 0.2, top: 0.78, easy: 0.8, round: 760 } as const;
/** settled on him: how many, over how long (s); the gap is this wide (px) and Flicker is in it this long after */
export const SETTLE = { n: 24, over: 1.5, gap: 44, then: 0.35 } as const;
/** what a line may wait on (direct/lay.ts Say.on, unless): a scattered bunch is home because he stood still; Flicker has sat down in a pod he was called
 *  to; Flicker sits in the gap */
export const FIREFLIES_MOMENTS = { home: 'fireflies:home', called: 'fireflies:called', gap: 'fireflies:gap' } as const;

/** him as a bunch feels him: a box, upright or stretched out in the water (world px) */
export function hisBox(p: { x: number; y: number; swim?: unknown }): { x0: number; x1: number; y0: number; y1: number } {
  return p.swim ? { x0: p.x - 46, x1: p.x + 46, y0: p.y - SWIM_TOP, y1: p.y - 6 } : { x0: p.x - 19, x1: p.x + 19, y0: p.y - 80, y1: p.y };
}
/** a swimmer's back is this far over his feet; floating (46 under the top) it shows this far over the water */
const SWIM_TOP = 62, BACK_OVER = 16;
/** a bunch's size on this setting (px, half) */
export const ballOf = (b: Pick<Bunch, 'r'>, easy: boolean): number => (b.r ?? BUG.r) * (easy ? BUG.easyR : 1);
/** a ball he can jump has its top no higher over the ground than this, one he walks under its foot no lower (px) */
const OVER_MOST = 140, UNDER_LEAST = 96;
/** does he touch a ball at (x, y), `r` px */
export function brushes(p: { x: number; y: number; swim?: unknown }, x: number, y: number, r: number): boolean {
  const b = hisBox(p), dx = x - Math.max(b.x0, Math.min(b.x1, x)), dy = y - Math.max(b.y0, Math.min(b.y1, y));
  return dx * dx + dy * dy < r * r;
}
/** how far home firefly i of a scattered bunch is (0..1), `s` s after he was still long enough */
export const homeAt = (i: number, s: number, easy: boolean): number => {
  const k = easy ? BUG.easy : 1, u = (s - BUG.home[i] * k) / (BUG.fly * k);
  return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
};
/** the longest he ever waits for a bunch, standing still (s) */
export const waitFor = (easy: boolean): number => BUG.still[easy ? 'easy' : 'normal'] + (BUG.home[BUG.n - 1] + BUG.fly) * (easy ? BUG.easy : 1);
/** where he stands to call Flicker to a lantern */
export const standOf = (l: Lantern): readonly [number, number] => l.stand ?? [l.x - LANTERN.near, l.x + LANTERN.near];
/** how far open a floating light is with this many bumps */
export const bumped = (n: number): number => (n >= FLOAT.bumps ? 0 : 1 - FLOAT.bump * n);
/** how dark it is round him: the row's own, and what is scattered near */
export const nightNow = (night: number, scattered: number, easy: boolean): number => (night + scattered * NIGHT.step >= NIGHT.top ? NIGHT.top : night + scattered * NIGHT.step) * (easy ? NIGHT.easy : 1);

/** the light of that name and the water it is on */
export function lightNamed(water: readonly OpenWaterRow[], id: string): { l: WaterLight; w: OpenWaterRow } | null {
  for (const w of water) for (const l of w.lights ?? []) if (l.id === id) return { l, w };
  return null;
}
/** a night's dark, for the veil (zones.ts 'dark'): its box is the beat's, the whole height of the world */
export const nightZone = (b: { x0: number; x1: number }, height: number): Omit<Zone, 'kind'> =>
  ({ x0: b.x0, x1: b.x1, top: -400, bottom: height + 400, baseY: height, dir: 1, period: 1, warn: 0, active: 1, force: 0, offset: 0, glow: true, night: true, lights: [] });

/** he cannot jump a wall this high (px): over his two jumps */
const BARS_LEAST = 230;
/** the floor blocks the rows call root bars: their own picture from now, no bank of earth. What is wrong, in words */
export function layBars(rows: readonly FirefliesLaid[], platforms: Platform[]): string[] {
  const bad: string[] = [];
  for (const r of rows) for (const b of r.bars ?? []) {
    const name = `the root bars at x ${b.x0}-${b.x1}`, p = platforms.find((q) => q.type === 'solid' && Math.abs(q.x - b.x0) < 1 && Math.abs(q.x + q.width - b.x1) < 1);
    if (!p) { bad.push(`${name}: no floor of the beat stands there with those two sides`); continue; }
    const by = platforms.filter((q) => q !== p && q.type === 'solid' && q.height > 80 && (Math.abs(q.x + q.width - b.x0) < 1 || Math.abs(q.x - b.x1) < 1)).map((q) => q.y), foot = Math.max(...by);
    if (!(b.x1 - b.x0 >= 24 && b.x1 - b.x0 <= 60)) bad.push(`${name} are ${b.x1 - b.x0} px thick: 24 to 60`);
    if (!by.length || foot - p.y < BARS_LEAST) { bad.push(`${name} stand ${by.length ? Math.round(foot - p.y) : 0} px over the ground beside them: ${BARS_LEAST} or more, or he jumps them`); continue; }
    p.art = 'stilt';
    p.bars = true;
    // (the earth runs on under them: the floor before them goes as far as they do)
    const under = platforms.find((q) => q !== p && q.type === 'solid' && Math.abs(q.x + q.width - b.x0) < 1 && Math.abs(q.y - foot) < 1);
    if (under) under.width += b.x1 - b.x0;
    (r.barsAt ??= []).push({ x: (b.x0 + b.x1) / 2, w: b.x1 - b.x0, top: p.y, foot });
  }
  return bad;
}

/** what is wrong with a stage's fireflies, in words (direct/lay.ts throws them); [] when they are right. Judged on the setting it is laid for */
export function firefliesFaults(rows: readonly FirefliesLaid[], water: readonly OpenWaterRow[], platforms: readonly Platform[], easy: boolean, others: readonly string[] = []): string[] {
  const bad: string[] = [], lanterns = rows.flatMap((r) => r.lanterns ?? []), bunches = rows.flatMap((r) => r.bunches ?? []);
  const outs = (w: OpenWaterRow) => platforms.filter((p) => p.type === 'solid' && !p.broken && !p.bed && p.x < w.x1 + 30 && p.x + p.width > w.x0 - 30 && p.y < w.y && p.y >= w.y - 70);
  const dry = (x: number, y: number) => platforms.some((p) => p.type === 'solid' && !p.broken && !p.bed && p.width >= 60 && x >= p.x + 10 && x <= p.x + p.width - 10 && p.y >= y - LANTERN.reach && p.y <= y + LANTERN.reach && !water.some((w) => p.y > w.y && x > w.x0 && x < w.x1));
  const owned = new Map<string, string>();
  const own = (id: string | undefined, name: string) => {
    if (id === undefined) return null;
    const at = lightNamed(water, id);
    if (!at) { bad.push(`${name}: no light called '${id}' on this level's gray water`); return null; }
    if (at.l.open !== undefined || at.l.shut !== undefined) bad.push(`${name}: the light '${id}' opens and shuts by itself; one of his is his alone`);
    if (owned.has(id)) bad.push(`${name}: the light '${id}' is already that of ${owned.get(id)}`);
    owned.set(id, name);
    return at;
  };
  for (const r of rows) {
    if (r.night !== undefined && !(r.night >= 0 && r.night <= NIGHT.most)) bad.push(`the fireflies' night of ${r.night}: 0 to ${NIGHT.most}`);
    for (const b of r.bunches ?? []) {
      const name = `the fireflies at x ${b.x}`, size = b.r ?? BUG.r, over = water.find((w) => b.x > w.x0 && b.x < w.x1 && b.y < w.y + size);
      if (!(size >= 36 && size <= 90)) bad.push(`${name} are a ball ${size} px a side: 36 to 90`);
      if (b.x < r.x0 || b.x > r.x1) bad.push(`${name} are outside their beat (${r.x0}-${r.x1})`);
      // (over water: he swims under it at the top, or it sits plainly in his way and he dives. Between the two he cannot tell)
      if (over) {
        const up = over.y - b.y, least = size + BACK_OVER + 4;
        if (up > size && up < least) bad.push(`${name} hang ${up} px over the water: ${least} or more and he swims under them, ${size} or less and he dives; between the two nobody can tell`);
        if (up < 0) bad.push(`${name} are under the water`);
        if (up <= size && over.bed - over.y < size + 120) bad.push(`${name}: no way under them, the water is only ${over.bed - over.y} px deep there: ${size + 120} or more`);
      } else {
        // (over dry ground there is a way round he can see: over them in a jump, or upright under them)
        const floor = Math.min(...platforms.filter((p) => p.type === 'solid' && !p.broken && b.x >= p.x && b.x <= p.x + p.width && p.y > b.y).map((p) => p.y));
        if (Number.isFinite(floor) && floor - (b.y - size) > OVER_MOST && floor - (b.y + size) < UNDER_LEAST) bad.push(`${name}: no way round them: their top is ${Math.round(floor - (b.y - size))} px over the ground (${OVER_MOST} or less and he jumps them) and their foot ${Math.round(floor - (b.y + size))} (${UNDER_LEAST} or more and he walks under)`);
      }
      const at = own(b.light, name);
      if (at) {
        if (Math.abs(b.x - at.l.x) > at.l.r) bad.push(`${name} are not over their own light at x ${at.l.x}`);
        // (scattered, it goes as a light that folds shut goes: from anywhere in it he gets out in time)
        if (at.l.to === undefined) bad.push(...lightFaults({ ...at.w, lights: [{ ...at.l, open: 4, shut: 2, fold: BUG.shut }] }, water, outs(at.w), easy).map((s) => `${name}, scattered: ${s}`));
      }
      if (b.dims !== undefined) {
        const L = lanterns.find((q) => q.light === b.dims), li = lightNamed(water, b.dims);
        if (!L || !li || li.l.to === undefined) bad.push(`${name}: '${b.dims}' is no floating lantern's light`);
        else { const [a, z] = lightReach(li.l, easy); if (b.x < a || b.x > z) bad.push(`${name} are off the way of the floating lantern they dim (${Math.round(a)}-${Math.round(z)})`); }
      }
    }
    for (const l of r.lanterns ?? []) {
      const name = `the lantern at x ${l.x}`, [a, z] = standOf(l), at = own(l.light, name);
      if (!(z - a >= 80)) bad.push(`${name}: the place to stand by it is ${z - a} px wide, under 80`);
      if (Math.max(Math.abs(a - l.x), Math.abs(z - l.x)) > 400) bad.push(`${name}: he may stand ${Math.round(Math.max(Math.abs(a - l.x), Math.abs(z - l.x)))} px from it, over 400: an upright phone does not show both`);
      let room = 0;
      for (let x = a; x <= z; x += 10) if (dry(x, l.y)) room += 10;
      if (room < 60) bad.push(`${name}: nowhere dry to stand by it (x ${a}-${z}, within ${LANTERN.reach} px of its height)`);
      if (at && at.l.to !== undefined && Math.abs(l.x - at.l.x) > 1) bad.push(`${name} floats: it stands over its own light, at x ${at.l.x}`);
      // (the bank he calls from runs down to its water: the light must reach that lip, or he steps off into the dark beside it)
      if (at) for (const [lip, d] of [[at.w.x0, 1], [at.w.x1, -1]] as const) {
        const by = platforms.filter((p) => p.type === 'solid' && !p.broken && p.x <= lip - d * 6 && p.x + p.width >= lip - d * 6 && p.y < at.w.y && p.y + p.height > at.w.y - 100);
        if (!by.length || by.some((p) => p.y < at.w.y - 100) || !by.some((p) => z > p.x && a < p.x + p.width)) continue;
        if ((lip - l.x) * d > LANTERN.lip) bad.push(`${name} hangs ${Math.round((lip - l.x) * d)} px back from the lip at x ${lip}: over ${LANTERN.lip}, and one who stands at that lip on an upright phone does not see all of it`);
        if (at.l.to !== undefined) continue;
        const [e0, e1] = lightReach(at.l, easy), short = d > 0 ? e0 - lip : lip - e1;
        if (short > -20) bad.push(`${name}: its light ends ${Math.round(short)} px short of the lip at x ${lip}, where he goes in: 20 px past it or more`);
      }
      if (at && Math.abs(l.x - at.l.x) > at.l.r + 340) bad.push(`${name} is ${Math.round(Math.abs(l.x - at.l.x))} px from the water it lights: nobody can tell it is his`);
    }
    for (const g of r.guides ?? []) {
      const name = `Flicker's way from x ${g.x0}`;
      if (!g.stops.length) bad.push(`${name}: no stop`);
      else if (Math.abs(g.stops[0].x - g.x0) > 400) bad.push(`${name}: its first stop is ${Math.round(Math.abs(g.stops[0].x - g.x0))} px on, over 400: an upright phone does not show him go there`);
      g.stops.forEach((s, i) => {
        own(s.light, `${name}, stop ${i + 1}`);
        const q = g.stops[i - 1];
        if (q && Math.hypot(s.x - q.x, s.y - q.y) > 440) bad.push(`${name}: stop ${i + 1} is ${Math.round(Math.hypot(s.x - q.x, s.y - q.y))} px from the one before, over 440: an upright phone does not show it from there`);
      });
    }
    if (r.settle) {
      const s = r.settle;
      if (!(s.x1 - s.x0 >= 200)) bad.push(`the place they settle on him at x ${s.x0} is under 200 px wide`);
      else if (!platforms.some((p) => p.type === 'solid' && !p.bed && p.x <= s.x0 + 40 && p.x + p.width >= s.x1 - 40)) bad.push(`the place they settle on him at x ${s.x0} is not dry ground`);
    }
  }
  // two lanterns he could be standing by at once: Flicker would not know which
  lanterns.forEach((l, i) => lanterns.slice(i + 1).forEach((q) => {
    const [a, b] = standOf(l), [c, d] = standOf(q);
    if (a < d && c < b && Math.abs(l.y - q.y) < LANTERN.reach * 2) bad.push(`the lanterns at x ${l.x} and ${q.x}: he can stand by both at once, and Flicker cannot tell which he means`);
  }));
  // a bunch where he stands to call: he would scatter it as he comes
  for (const b of bunches) for (const l of lanterns) if (Math.hypot(b.x - l.x, b.y - l.y) < (b.r ?? BUG.r) + 50) bad.push(`the fireflies at x ${b.x} are on the lantern at x ${l.x}`);
  // a named light nobody holds stands open for ever: a slip
  for (const w of water) for (const l of w.lights ?? []) if (rows.length && l.id !== undefined && !owned.has(l.id) && !others.includes(l.id)) bad.push(`the light '${l.id}' at x ${l.x} is nobody's: no bunch, lantern or stop names it`);
  return bad;
}
