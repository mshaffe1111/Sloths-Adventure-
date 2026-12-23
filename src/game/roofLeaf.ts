/**
 * roofLeaf — THE ROOF LEAF (World 6, ENG-W6LEAF): a vine that sinks a little under his weight and folds a leaf as big as a house open; noon falls in and
 * the gray under it goes clear (waterLight.ts, driven by id). He may hang and look for ever: nothing here runs on a clock over his head.
 * While a leaf opens its vine KEEPS him (under a second): an eager second flick let him go in the dark, into the gray (the bots found it, 6-82).
 *   'light'   once he has hung on it, it opens and stays open
 *   'heavy'   it swings slowly shut once he has let go, never while he hangs; caught again it opens again. The light goes out from BEHIND him: its near
 *             edge comes after him and the last of it lies at `last`, by the way out of the water, so a swimmer is always going the right way
 *   'stuck'   it opens halfway and sticks; whoever is in `pull` comes, one after another, and the whole roof opens and stays open. He hangs all the
 *             while; his flicks are TUGS: the leaf jerks, and the next one comes the sooner
 *   'shut'    it never opens. When the stuck one has gone, every other leaf in the level is open for good; this one shakes and holds, the dark still under it
 * and WHO SITS IN THE DARK (`InDark`): somebody who is there all along, two sleepy eyes in the dark, seen when a light falls on them. Never a floor.
 * The vine is a liana that hangs still (Vine.roof): caught and let go of as any liana is (engine.ts, physics.ts). Rules here, drawing in roofLeafArt.ts,
 * run by pieces/roofLeafPiece.ts. No stage id, world number or x of its own.
 */
import { DOUBLE_RISE, airStep, canGrabSwing, JUMP_RISE, SWING, timedLaunch, type AirBody } from './physics.ts';
import { glideBrake, glideStep, newGlide } from './glide.ts';
import { LIGHT, REACH_SPEED, type WaterLight } from './waterLight.ts';
import { waysOut, type OpenWaterRow } from './openWater.ts';
import type { Platform, Vine } from './types.ts';

export type LeafKind = 'light' | 'heavy' | 'stuck' | 'shut';
/** whoever may sit in the dark or come to pull (the pictures: roofLeafArt.ts WHO_FRAMES) */
export const WHO = ['turtle', 'heron', 'calf', 'manatee', 'firefly', 'otter', 'otterBasket'] as const;
/** they who may only sit there, never pull: the otter off his stump, still blushing, who looks away; and one with a basket, who holds his breath, cheeks out (ENG-W6BASKET's own pictures, basketArt.ts) */
export const ONLY_SIT: readonly Who[] = ['otter', 'otterBasket'];
export type Who = (typeof WHO)[number];

/** one roof leaf, as a level writes it (Beat.roofLeaves) */
export interface RoofLeafRow {
  /** its vine, before anybody hangs on it: the x of its line, where it comes out of the roof, and its foot (y) */
  vine: { x: number; top: number; foot: number };
  /** where its noon falls (of one that stays shut: would fall), on gray water: the middle, half its width (px, Normal; Easy a fifth wider), and where the last of it lies as it shuts
   *  (an x; unset: its end away from the vine) */
  light: { x: number; r: number; last?: number };
  kind: LeafKind;
  /** its name, for a line about this one leaf (ROOF_MOMENTS) */
  id?: string;
  /** he does not come to it from the vine before it, but from the wood under it: that leap is then not checked, and nobody may be led to try it */
  fresh?: true;
  /** heavy: how long it takes to shut (s, Normal; Easy ROOF.easy times that). Unset: ROOF.shuts */
  shuts?: number;
  /** stuck: who comes to pull, in order. The last one pulls it open */
  pull?: readonly Who[];
}
/** somebody who sits in the dark: at x, feet or shell at y */
export interface InDark { who: Who; x: number; y: number; /** looks left (unset: right) */ left?: true }
/** a leaf as the stage carries it: the vine it hangs on and the light it drives, by id */
export interface RoofLeaf extends RoofLeafRow { vineId: number; lightId: string; last: number; waterY: number }

export const ROOF = {
  /** he hangs: open in this long (s); the vine sinks this far (px), quicker than the leaf opens; the one that sticks, this far when it goes */
  open: 0.9, sink: 46, sinkBy: 0.55, haul: 74,
  /** let go: it stays this long (s; Easy), then takes this long to shut; Easy this many times it */
  hold: 0.5, easyHold: 0.8, shuts: 3.2, easy: 1.4,
  /** the least and the most a row may say (s) */
  shutsLeast: 2.4, shutsMost: 6,
  /** it sticks this far open, and gives this much at a tug, for this long (s) */
  half: 0.5, jerk: 0.07, jerkFor: 0.35,
  /** while the leaf opens the vine keeps him: a flick before this far open is an eager thumb's and does nothing, one after it lets go when it is open */
  keeps: 0.6,
} as const;
/** the pull together: the first comes this long after it sticks, each next one this long after the one before, the last one pulls this long after she has it,
 *  and the roof is open this long after that (s). A tug takes this much off the wait for the next */
export const PULL = { first: 0.9, each: 0.85, takes: 0.7, opens: 1.3, tug: 0.3 } as const;
/** the wood the heron and the turtle dig their feet into: behind the vine (the side away from its light), from `near` to `far` px off it, at most `up` px over the water */
export const HAUL_ROOM = { near: 56, far: 220, up: 70 } as const;
/**
 * the moments a leaf publishes, each once, for a line that waits on one or is over with it (direct/lay.ts Say.on, Say.unless): he has it open; he has flown
 * from one that was; a heavy one has shut again; the last one stuck; the whole roof is open; the one that stays shut shakes, he by it, all the rest open. Of a leaf with an `id`, its own too: 'roof:flew:<id>'
 */
export const ROOF_MOMENTS = { open: 'roof:open', flew: 'roof:flew', shut: 'roof:shut', stuck: 'roof:stuck', noon: 'roof:noon', stays: 'roof:stays' } as const;
export const roofMomentNames = (beats: ReadonlyArray<{ roofLeaves?: readonly RoofLeafRow[] }>): string[] => {
  const rows = beats.flatMap((b) => b.roofLeaves ?? []), all = Object.values(ROOF_MOMENTS);
  return rows.length ? [...all, ...rows.flatMap((r) => (r.id ? all.map((m) => `${m}:${r.id}`) : []))] : [];
};

/** how a leaf is now */
export interface LeafNow {
  /** how far open, 0 to 1 */
  k: number;
  /** he has hung on it */
  touched: boolean;
  /** since he let go (s) */
  since: number;
  /** stuck: since it stuck (s, a tug adds to it), NaN before; open for good */
  pullT: number;
  done: boolean;
  /** since his last tug (s) */
  tugT: number;
}
export const leafNew = (): LeafNow => ({ k: 0, touched: false, since: 0, pullT: NaN, done: false, tugT: 9 });
/** back at his flag: a light one he opened stays open, a heavy one is shut, the whole roof stays open */
export function leafBack(s: LeafNow, kind: LeafKind): void {
  if ((kind === 'light' && s.touched) || s.done) { s.k = 1; return; }
  Object.assign(s, leafNew());
}
export const shutsIn = (r: Pick<RoofLeafRow, 'shuts'>, easy: boolean): number => (r.shuts ?? ROOF.shuts) * (easy ? ROOF.easy : 1);
export const holdsFor = (easy: boolean): number => (easy ? ROOF.easyHold : ROOF.hold);
/** when the n-th of `of` pullers has hold of it, and when the roof starts to go (s since it stuck) */
export const pullAt = (n: number): number => PULL.first + n * PULL.each;
export const goesAt = (of: number): number => pullAt(of - 1) + PULL.takes;

/** a leaf a step on; `hung`: he hangs on its vine */
export function leafStep(s: LeafNow, r: RoofLeafRow, hung: boolean, dt: number, easy: boolean): void {
  s.tugT += dt;
  if (hung) { s.touched = true; s.since = 0; } else s.since += dt;
  const up = (to: number, by: number) => { s.k = Math.min(to, s.k + dt / by); };
  const down = () => { if (s.since > holdsFor(easy)) s.k = Math.max(0, s.k - dt / shutsIn(r, easy)); };
  if (r.kind === 'shut') return;
  if (s.done) { up(1, ROOF.open); return; }
  if (r.kind === 'light') { if (s.touched) up(1, ROOF.open); return; }
  if (r.kind === 'heavy') { if (hung) up(1, ROOF.open); else down(); return; }
  if (Number.isNaN(s.pullT)) {
    if (!hung) { down(); return; }
    up(ROOF.half, ROOF.open);
    if (s.k >= ROOF.half) s.pullT = 0;
    return;
  }
  s.pullT += dt;
  const go = goesAt(r.pull?.length ?? 1);
  if (s.pullT < go) return;
  up(1, PULL.opens / (1 - ROOF.half));
  if (s.k >= 1) s.done = true;
}
/** the pull together is on: he hangs, and his flicks are tugs */
export const holds = (s: LeafNow): boolean => !Number.isNaN(s.pullT) && !s.done;
export function tug(s: LeafNow): void {
  if (s.tugT < ROOF.jerkFor) return;
  s.tugT = 0;
  s.pullT += PULL.tug;
}
/** how far a tug has the leaf jerked open past where it is, now */
export const jerk = (s: LeafNow): number => (s.tugT < ROOF.jerkFor && holds(s) ? ROOF.jerk * Math.sin((s.tugT / ROOF.jerkFor) * Math.PI) : 0);
/** how far its vine has sunk (px) */
export function sunk(s: LeafNow, kind: LeafKind): number {
  const u = Math.min(1, s.k / ROOF.sinkBy), soft = u * u * (3 - 2 * u);
  const more = kind === 'stuck' ? Math.max(0, (s.k - ROOF.half) / (1 - ROOF.half)) * (ROOF.haul - ROOF.sink) : 0;
  return soft * ROOF.sink + more + jerk(s) * 160;
}
/** where its light falls now: the middle and how far open the light is. As it shuts it draws in on `last`, never on its own middle; as it opens, out from it */
export function leafLight(r: Pick<RoofLeaf, 'light' | 'last'>, k: number, out: { x: number; k: number } = { x: 0, k: 0 }): { x: number; k: number } {
  out.k = Math.max(0, Math.min(1, k));
  out.x = r.light.x + (r.last - r.light.x) * (1 - out.k);
  return out;
}
/** the light it lays on the gray row under it */
export const lightOf = (r: RoofLeaf): WaterLight => ({ x: r.light.x, r: r.light.r, id: r.lightId, from: 'roof', up: r.waterY - r.vine.top });
/** the vine it hangs on, as the engine's vine list takes it */
export const vineOf = (r: RoofLeafRow, id: number): Vine => ({ id, x: r.vine.x, topY: r.vine.top, bottomY: r.vine.foot, swaySpeed: 1, swayPhase: 0, vineType: 'swing_liana', isSwingingVine: true, swingAmp: 0, roof: { holds: false, tugs: 0 } });
/** where the last of its light lies: as the row says, else its end away from the vine; never past its water's end */
export const lastOf = (r: RoofLeafRow, w?: OpenWaterRow): number => r.light.last ?? Math.max(w?.x0 ?? -Infinity, Math.min(w?.x1 ?? Infinity, r.light.x + (r.light.x < r.vine.x ? -1 : 1) * r.light.r));

const DT = 1 / 30;
/** his flight off a vine that hangs still, let go of at (0, 0) toward +x with his feet there: where his feet are, a step a point. `leaf`: his thumb stays on the glass */
export function letGo(leaf: boolean, secs = 3): Array<{ x: number; y: number }> {
  const l = timedLaunch({ angle: 0, omega: 0, len: 150, amp: 0 }, 1), b: AirBody = { x: 0, y: 0, vx: l.vx, vy: l.vy }, g = newGlide(), out: Array<{ x: number; y: number }> = [];
  for (let t = 0; t < secs; t += DT) {
    airStep(b, DT, 1, leaf);
    // (the engine brakes him before it moves him: what airStep has moved him too far down is given back)
    const vy = glideBrake(b.vy, glideStep(g, { has: true, airborne: true, held: leaf, vy: b.vy }, DT), DT);
    b.y -= (b.vy - vy) * DT;
    b.vy = vy;
    out.push({ x: b.x, y: b.y });
  }
  return out;
}
/** the highest and lowest his feet hang on a vine once it has sunk (y) */
export const hangs = (r: RoofLeafRow): [number, number] => [r.vine.top + ROOF.sink + SWING.minLen, r.vine.foot + ROOF.sink];
/** the vine as he meets it, nobody on it */
const met = (r: RoofLeafRow) => ({ x: r.vine.x, topY: r.vine.top, bottomY: r.vine.foot, swingAmp: 0 });
/**
 * does he catch vine b from vine a, letting go anywhere in the lower half of his hold on a: with the leaf, or without. It says no about 40 px before the
 * hand begins to miss (tools/difficulty/leafHand.ts --sweep): there it is a cliff, from nearly always to hardly ever inside 40 px
 */
export function catches(a: RoofLeafRow, b: RoofLeafRow, leaf: boolean): boolean {
  const dir = Math.sign(b.vine.x - a.vine.x) || 1, [hi, lo] = hangs(a), v = met(b), way = letGo(leaf);
  return [lo, (hi + lo) / 2].every((y0) => way.some((q) => canGrabSwing(a.vine.x + dir * q.x, y0 + q.y, v)));
}

/** what is wrong with a stage's roof leaves and whoever sits in its dark, in words; [] when it is right */
export function roofFaults(leaves: readonly RoofLeaf[], sits: readonly InDark[], water: readonly OpenWaterRow[], platforms: readonly Platform[], easy: boolean): string[] {
  const bad: string[] = [], solid = platforms.filter((p) => p.type === 'solid' && !p.broken), rAt = (r: RoofLeafRow) => r.light.r * (easy ? LIGHT.easyR : 1), grace = easy ? LIGHT.grace.easy : LIGHT.grace.normal;
  const line = [...leaves].sort((a, b) => a.vine.x - b.vine.x);
  for (const r of leaves) {
    const { x, top, foot } = r.vine, name = `the roof leaf at x ${x}`, deep = r.kind === 'stuck' ? ROOF.haul : ROOF.sink, w = water.find((q) => q.kind === 'gray' && r.light.x > q.x0 && r.light.x < q.x1);
    if (!['light', 'heavy', 'stuck', 'shut'].includes(r.kind)) bad.push(`${name}: a leaf is light, heavy, stuck or shut, not '${r.kind}'`);
    if (foot - top < SWING.minLen + 60) bad.push(`${name}: its vine is ${foot - top} px long, under ${SWING.minLen + 60}: he has no room to hang on it`);
    if (!w) { bad.push(`${name}: no gray water where its light falls (x ${r.light.x})`); continue; }
    if (r.last < r.light.x - r.light.r - 1 || r.last > r.light.x + r.light.r + 1) bad.push(`${name}: the last of its light (x ${r.last}) is outside it`);
    // (hung on, he is clear of the water, and of any floor: one closer sets him down on it, physics.ts swingLanding)
    const wet = water.find((q) => x > q.x0 && x < q.x1);
    if (wet && foot + deep > wet.y - 10) bad.push(`${name}: hung on, its foot is ${Math.round(foot + deep - wet.y)} px past the water's top: 10 px or more over it`);
    const under = solid.filter((p) => x > p.x - 12 && x < p.x + p.width + 12 && p.y > top).sort((a, b) => a.y - b.y)[0];
    if (under && under.y - foot - deep < 24) bad.push(`${name}: hung on, his feet come within ${Math.round(under.y - foot - deep)} px of the floor under it: 24 or more, or it sets him down`);
    // (somewhere to take it from: a floor a jump under its foot, or the vine before it)
    const from = solid.some((p) => { const d = Math.max(0, p.x - x, x - p.x - p.width); return d < 190 && p.y - foot - 30 < (d < 60 ? DOUBLE_RISE : JUMP_RISE) - 12 && p.y > top; });
    if (r.kind !== 'shut' && !from && !line.some((a) => a !== r && a.kind !== 'shut' && catches(a, r, true))) bad.push(`${name}: he can take its vine from no floor and from no other leaf's vine`);
    // (the vine before it over the same water, its light toward this one: he will fly from that to this, whatever wood lies under it)
    const way = (a: RoofLeafRow) => (a.light.x < a.vine.x ? -1 : 1), before = r.fresh || r.kind === 'shut' ? undefined : leaves.filter((a) => a !== r && a.kind !== 'shut' && a.light.x > w.x0 && a.light.x < w.x1 && (x - a.vine.x) * way(a) > 0).sort((a, b) => Math.abs(x - a.vine.x) - Math.abs(x - b.vine.x))[0];
    if (before && !catches(before, r, true)) bad.push(`${name}: he cannot fly to its vine from the one before it, at x ${before.vine.x}: ${Math.abs(x - before.vine.x)} px apart and its foot ${foot - before.vine.foot} px lower. Nearer, or lower (LEVEL-BUILDER.md, the table); or fresh: true, if he takes it from the wood under it`);
    if (r.kind !== 'stuck' && r.pull) bad.push(`${name}: only a leaf that sticks has anybody to pull it`);
    if (r.kind === 'stuck' && !(r.pull && r.pull.length >= 2 && r.pull.length <= 6)) bad.push(`${name}: a leaf that sticks needs 2 to 6 to pull it: with one it is no help, with more he waits too long`);
    for (const who of r.pull ?? []) if (!WHO.includes(who) || ONLY_SIT.includes(who)) bad.push(`${name}: nobody is called '${who}' who pulls (${WHO.filter((q) => !ONLY_SIT.includes(q)).join(', ')})`);
    if (r.kind === 'stuck') {
      const back = r.light.x < x ? 1 : -1, [a, b] = [x + back * HAUL_ROOM.near, x + back * HAUL_ROOM.far].sort((p, q) => p - q);
      if (!solid.some((p) => p.x <= a && p.x + p.width >= b && p.y < w.y && w.y - p.y <= HAUL_ROOM.up)) bad.push(`${name}: they who pull have nowhere to stand: a root or a bank behind its vine, from x ${a} to ${b}, at most ${HAUL_ROOM.up} px over the water`);
    }
    if (r.kind !== 'heavy') { if (r.shuts !== undefined) bad.push(`${name}: only a heavy one shuts`); continue; }
    const shuts = r.shuts ?? ROOF.shuts;
    if (!(shuts >= ROOF.shutsLeast && shuts <= ROOF.shutsMost)) bad.push(`${name} shuts in ${shuts} s: ${ROOF.shutsLeast} to ${ROOF.shutsMost}`);
    // (let go of, and down in its light, anywhere he may come down in it: he swims to a way out before the dark has had him its second)
    const out = waysOut(w, platforms), R = rAt(r), dir = r.light.x < x ? -1 : 1;
    search: for (const v of [0, 150, 300]) for (const t0 of [0.5, 1, 1.5, 2]) {
      const x0 = x + dir * v * t0;
      const open = (t: number) => 1 - Math.max(0, Math.min(1, (t - holdsFor(easy)) / shutsIn(r, easy)));
      const lit = (q: number, t: number) => { const l = leafLight(r, open(t)); return Math.abs(q - l.x) <= R * l.k; };
      if (x0 < w.x0 || x0 > w.x1 || !lit(x0, t0)) continue;
      const far = (p: Platform) => (x0 < p.x ? p.x - x0 : x0 > p.x + p.width ? x0 - p.x - p.width : 0), p = [...out].sort((a, b) => far(a) - far(b))[0];
      // (he goes for the nearest, or for the one the light draws in on)
      const off = (q: Platform) => Math.max(0, q.x - r.last, r.last - q.x - q.width), goals = [p, [...out].sort((a, b) => off(a) - off(b))[0]].filter(Boolean);
      const safe = goals.some((g) => {
        let q = x0, dark = 0;
        for (let t = t0; t < 30; t += 0.05) {
          if (q >= g.x && q <= g.x + g.width) return true;
          q += Math.sign(g.x + g.width / 2 - q) * REACH_SPEED * 0.05;
          dark = lit(q, t) ? 0 : dark + 0.05;
          if (dark > grace) return false;
        }
        return false;
      });
      if (!safe) { bad.push(`${name} shuts, and one who comes down at x ${Math.round(x0)} cannot swim out of the gray in time: a root or a bank nearer the last of its light (x ${Math.round(r.last)}), or a slower leaf`); break search; }
    }
  }
  leaves.forEach((r, i) => { if (r.id && leaves.some((q, k) => k < i && q.id === r.id)) bad.push(`two roof leaves are called '${r.id}'`); });
  if (leaves.filter((r) => r.kind === 'stuck').length > 1) bad.push('two leaves that stick: the whole roof opens once');
  if (leaves.some((r) => r.kind === 'shut') && !leaves.some((r) => r.kind === 'stuck')) bad.push('a leaf that stays shut when all the others open needs one that sticks, or nothing ever opens them all');
  if (leaves.filter((r) => r.kind === 'shut').length > 1) bad.push('two leaves that stay shut: all but ONE');
  for (let i = 1; i < line.length; i++) if (line[i].vine.x - line[i - 1].vine.x < 150) bad.push(`the roof leaves at x ${line[i - 1].vine.x} and ${line[i].vine.x}: their vines are under 150 px apart, and he catches the wrong one`);
  for (const s of sits) {
    if (!WHO.includes(s.who)) bad.push(`somebody in the dark at x ${s.x}: nobody is called '${s.who}' (${WHO.join(', ')})`);
    const seen = leaves.some((r) => r.kind !== 'shut' && Math.abs(s.x - r.light.x) < r.light.r) || water.some((w) => w.lights?.some((l) => s.x > Math.min(l.x, l.to ?? l.x) - l.r && s.x < Math.max(l.x, l.to ?? l.x) + l.r));
    if (!seen) bad.push(`the ${s.who} in the dark at x ${s.x}: no light ever falls there, so nobody ever sees it`);
  }
  return bad;
}
