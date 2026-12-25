/**
 * waterLight — LIGHT CLEARS GRAY WATER (World 6, ENG-W6A): gray is clear, to its bed, and safe to swim, wherever a light falls on it. He swims out of
 * the light: rings round him, and a second to get back in or out of the water (Easy two), then what the gray costs. The light may stand still, move
 * there and back, or open and shut (a leaf in the roof, a firefly). IT NEVER MAKES ANYTHING SOLID: it is water he swims in, and it goes from under him.
 *   who gets the second   a swimmer, and one who leapt out of the water and has touched nothing dry since. One who falls into the dark from the dry pays
 *                         at once, as at any gray
 *   who comes up there    nobody: what is lit is safe, and a place in it does not ring (pieces/ringsPiece.ts asks)
 * It changes openWater.ts's own limit: gray may meet clear where he can swim in both (`swimsGray`), and he swims from one into the other.
 * A level lays lights on its gray row (OpenWaterRow.lights). Rules here, drawing in waterLightArt.ts, run by pieces/openWaterPiece.ts. No stage id,
 * world number or x of its own.
 */
import type { OpenWaterRow } from './openWater.ts';

export interface WaterLight {
  /** where it falls on the water: its middle */
  x: number;
  /** half its width on the water (px, Normal; Easy LIGHT.easyR times that) */
  r: number;
  /** its picture: a leaf in the roof that folds open, or a firefly; 'roof': another piece draws what it comes from, only the shaft and the water are drawn here; 'none': the water alone. Unset: a firefly where it moves, else a leaf */
  from?: 'leaf' | 'firefly' | 'roof' | 'none';
  /** how high over the water it hangs (px). Unset: LIGHT.leafUp or LIGHT.flyUp */
  up?: number;
  /** it moves: to this x and back, in `secs` a way (Easy a quarter longer), resting `wait` s at each end */
  to?: number;
  secs?: number;
  wait?: number;
  /** it opens and shuts: open this long (s), folding shut over `fold` s, shut this long, folding open again */
  open?: number;
  shut?: number;
  fold?: number;
  /** a name another piece drives it by (OpenWaterPiece.drive) */
  id?: string;
}

export const LIGHT = {
  /** out of the light and still in the water: this long (s) */
  grace: { normal: 1, easy: 2 },
  /** and one who leapt out of the light has this much of it left when he comes down in the dark (s), however long he was in the air */
  down: 0.5,
  easyR: 1.2,
  easySecs: 1.25,
  /** how wide its scalloped top thins out over at each side (px); and how far past `r` still counts as lit, a kindness (and it is drawn that far) */
  soft: 54,
  kind: 14,
  wait: 1.6,
  fold: 1.2,
  leafUp: 370,
  flyUp: 120,
} as const;
/** the least a light may be to swim in, and the most one that moves may be, so all of it shows on an upright phone (px, half its width) */
export const LIGHT_LEAST = 100, LIGHT_MOVES_MOST = 200;
/** a moving light is never faster than this (px/s): well under his swim (OPEN_FEEL.base, 255). And one that shuts takes at least this long (s) */
export const LIGHT_SPEED = 150, FOLD_LEAST = 0.8;
/** a swimmer's speed for "can he get there in time" (px/s): under his real one */
export const REACH_SPEED = 210;

/** a light now: its middle, half its lit width (0: shut) and how far open it is (0..1) */
export interface LitNow { x: number; r: number; k: number }
export function lightNow(l: WaterLight, t: number, easy: boolean, out: LitNow = { x: 0, r: 0, k: 0 }): LitNow {
  out.x = l.x;
  out.k = 1;
  if (l.to !== undefined) {
    const go = (l.secs ?? 4) * (easy ? LIGHT.easySecs : 1), wait = l.wait ?? LIGHT.wait, lap = 2 * (go + wait), s = ((t % lap) + lap) % lap;
    // (it sets off and stops softly)
    const ease = (u: number) => u * u * (3 - 2 * u);
    const u = s < wait ? 0 : s < wait + go ? ease((s - wait) / go) : s < 2 * wait + go ? 1 : 1 - ease((s - 2 * wait - go) / go);
    out.x = l.x + (l.to - l.x) * u;
  }
  if (l.open !== undefined || l.shut !== undefined) {
    const open = l.open ?? 4, shut = l.shut ?? 2, fold = l.fold ?? LIGHT.fold, lap = open + shut + 2 * fold, s = ((t % lap) + lap) % lap;
    out.k = s < open ? 1 : s < open + fold ? 1 - (s - open) / fold : s < open + fold + shut ? 0 : (s - open - fold - shut) / fold;
  }
  out.r = l.r * (easy ? LIGHT.easyR : 1) * out.k;
  return out;
}
/** everywhere it ever falls: from, to (px) */
export function lightReach(l: WaterLight, easy: boolean): [number, number] {
  const r = l.r * (easy ? LIGHT.easyR : 1);
  return [Math.min(l.x, l.to ?? l.x) - r, Math.max(l.x, l.to ?? l.x) + r];
}
/** can he swim in this gray: a light falls on it, or it meets clear water */
export const swimsGray = (r: OpenWaterRow, rows: readonly OpenWaterRow[]): boolean => r.kind === 'gray' && (!!r.lights?.length || rows.some((q) => q.kind === 'clear' && meets(r, q)));
/** two waters with nothing between them */
export const meets = (a: OpenWaterRow, b: OpenWaterRow): boolean => Math.abs(a.x1 - b.x0) < 1 || Math.abs(a.x0 - b.x1) < 1;

/** what is wrong with a gray row's lights, in words; `outs`: the tops he can climb out onto from it (openWater.ts waysOut), on this setting */
export function lightFaults(r: OpenWaterRow, rows: readonly OpenWaterRow[], outs: ReadonlyArray<{ x: number; width: number }>, easy: boolean): string[] {
  const bad: string[] = [], grace = easy ? LIGHT.grace.easy : LIGHT.grace.normal;
  // (dry wood or clear water within `d` px of x)
  const near = (x: number) => Math.min(...outs.map((p) => (x < p.x ? p.x - x : x > p.x + p.width ? x - p.x - p.width : 0)), ...rows.filter((q) => q.kind === 'clear' && meets(r, q)).map((q) => (x < q.x0 ? q.x0 - x : x > q.x1 ? x - q.x1 : 0)));
  for (const l of r.lights ?? []) {
    const name = `the light on the gray at x ${l.x}`, moves = l.to !== undefined, shuts = l.open !== undefined || l.shut !== undefined;
    if (!(l.r >= LIGHT_LEAST)) bad.push(`${name} is ${l.r} px a side: under ${LIGHT_LEAST} he cannot swim in it`);
    if (l.x < r.x0 || l.x > r.x1 || (l.to !== undefined && (l.to < r.x0 || l.to > r.x1))) bad.push(`${name} leaves its water (${r.x0}-${r.x1})`);
    if (moves) {
      if (l.r > LIGHT_MOVES_MOST) bad.push(`${name} moves and is ${l.r} px a side: over ${LIGHT_MOVES_MOST} an upright phone does not show all of it`);
      // (its quickest, half way: one and a half times its mean)
      const v = (Math.abs(l.to! - l.x) / (l.secs ?? 4)) * 1.5;
      if (v > LIGHT_SPEED) bad.push(`${name} moves at up to ${Math.round(v)} px/s, over ${LIGHT_SPEED}: he could not stay in it with ease`);
      for (const x of [l.x, l.to!]) { const d = near(x); if (d > l.r + REACH_SPEED * grace * 0.7) bad.push(`${name}: where it rests at x ${x} the nearest way out is ${Math.round(d)} px off, too far to reach from its edge in ${grace} s`); }
    }
    if (shuts && (l.fold ?? LIGHT.fold) < FOLD_LEAST) bad.push(`${name} folds shut in ${l.fold} s: ${FOLD_LEAST} or more, or he does not see it go`);
    if (!moves) {
      // (one that shuts: from anywhere in it he gets out in the time it takes to go, and the second after. One that stays: from its edge, in that second)
      const secs = shuts ? (l.fold ?? LIGHT.fold) + grace : grace, reach = REACH_SPEED * secs;
      const [a, b] = lightReach(l, easy);
      if (shuts) { for (let x = Math.max(a, r.x0); x <= Math.min(b, r.x1); x += 20) { const d = near(x); if (d > reach) { bad.push(`${name} shuts, and from x ${Math.round(x)} the nearest way out is ${Math.round(d)} px off: over the ${Math.round(reach)} he can swim before the gray has him`); break; } } }
      else if (Math.min(near(Math.max(a, r.x0)), near(Math.min(b, r.x1)), near(l.x)) > reach * 0.7) bad.push(`${name}: no way out of the water within ${Math.round(reach * 0.7)} px of its edge`);
    }
  }
  return bad;
}
