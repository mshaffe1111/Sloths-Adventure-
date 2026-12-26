/**
 * theV — SOMEBODY UNDER THE GRAY (World 6, ENG-W6A): he is never seen out of it. A V on the water keeps step with Pokey, a beat behind, slow to turn; it
 * stops when he stops; a small cough; then it runs in under him: rings for a second (ringsUp.ts, the world's one warning), a dark shape under them with
 * two eyes looking up, and a spear, straight up and down again. The spear is HIS: nobody may take it for a thing that grows.
 *   reach    how high the spear comes over the water, one height for the whole stretch. Bark under it is wet and barnacled, bark over it dry
 *   mud      thick under a root: he cannot get in there, and stands at the empty end nearest; what is over the mud he cannot reach
 *   fruit    knocked into the gray, he hurries to it and eats, for as long as the level says; the burp is the sign that he is back
 *   hang     hanging still, Pokey's toes tuck up and the spear stops an inch short of them; creeping, it reaches him
 *   light    he never comes into lit water (waterLight.ts): he paces its edge
 *   cross    where the level says he is cross, two spears one after the other (Easy: never)
 * Being had costs what the gray costs; put back, Pokey is left alone till he moves: nobody loses a second heart for standing still. Nothing here is a clock: out of his reach Pokey may stand for ever.
 * A level lays rows (direct/lay.ts Beat.theV). Rules here, the running piece in pieces/theVPiece.ts, pictures in theVArt.ts. No stage id, world number or x.
 */
import type { OpenWaterRow } from './openWater.ts';
import { HIM, MOVED, RINGS, RISERS, type RingsRow, type RingsTimes } from './ringsUp.ts';
import type { ClawRoot } from './clawRoot.ts';
import { HANG_DROP, ROPE_SAG } from './rope.ts';
import type { Platform, Rope } from './types.ts';
import { lightReach } from './waterLight.ts';

export const V = {
  /** his stroll and his hurry to a fruit (px/s), how he gathers speed (px/s²), how long he takes to turn round (s): a run (285) leaves him behind */
  speed: 165, hurry: 300, acc: 520, turn: 0.4,
  /** between two pokes he keeps this far behind him (px); then he RUNS IN, this long before (s): the ripples come to the spot, and the rings after them */
  aside: 84, runIn: 0.5,
  /** he pokes from this near (px), standing still, and never sooner than this after Pokey came into the stretch or was put back (s) */
  at: 24, first: 1.4,
  /** under one who creeps he aims this far ahead (s): the spear takes a moment to rise */
  lead: 0.3,
  /** had and put back, Pokey is left alone till he has gone this far from there (px), or jumped */
  moved: MOVED,
  /** the rest between two pokes (s), and where he can see it will not reach */
  pause: { normal: 1.1, easy: 1.9 }, dry: 3.2,
  /** a poke that had nobody: he sulks this long (s), inside the pause; he only looks it, nothing he does comes sooner or later for it */
  sulkFor: 1,
  /** cross: the second spear comes up this long after the first is gone (s) */
  again: 1.2,
  /** a fruit: how long he eats it (s; Easy that much longer), and the burp */
  eat: 6, easyEat: 1.4, burp: 0.9,
  /** a prod at somebody else: its rings (s) and how high (px) */
  prodRings: 0.6, prodHigh: 30, prods: 2,
  /** the fruit he gives back: up, held out, down again (s), its point this high over the ground Pokey stands on (px: his ear), and how near he must stand (px).
   *  `ahead`: once Pokey is this near the place (px) he leaves whatever he is at and goes to wait there: come too late, he gave it to nobody (DIRECT-62) */
  give: { up: 1, hold: 1.6, down: 1.5, ear: 66, near: 60, farthest: 200, ahead: 900 },
  /** walking along with him for this long (s), then both of them stopped this long: he noticed; and then he leaves him this long before the first poke */
  along: 0.4, both: 0.3, after: 1.8,
  /** the first poke of all waits for that this long (s), for one who only stands there */
  notice: 4,
} as const;
/** his toes under the root he hangs from (px): creeping, and tucked up (heroRope.ts drawRopeTuck draws them there); and how long he must be still (s) */
export const TOES = { down: 94, up: 70, still: 0.1 } as const;
/** he stands this far off the end of the mud, so what is over it is out of his spear's way (px) */
export const MUD_OFF = RISERS.spear.half + HIM.half + 8;
/** bark this far over his reach is dry (px); between the two it would say neither */
export const DRY = 14;
export const REACH_LEAST = 36, REACH_MOST = 90;
/** a wet root needs room for a step aside (px); mud under it wide enough to stand over */
export const WET_LEAST = 2 * (RISERS.spear.half + HIM.half + 24), MUD_LEAST = 60;

export interface VRow {
  /** the stretch of gray he strolls in */
  x0: number;
  x1: number;
  /** how high his spear comes over the water (px) */
  reach: number;
  /** thick mud under the water: he cannot get in there */
  mud?: ReadonlyArray<{ x0: number; x1: number }>;
  /** a fruit hanging over the gray, its middle `up` px over the water: a punch or a kick knocks it in; `bump`: so does his body as he flies into it, in the arc of a jump */
  fruit?: ReadonlyArray<{ x: number; up: number; bump?: true }>;
  /** how long one keeps him busy (s, Normal). Unset: V.eat */
  eat?: number;
  /** Pokey has met him on a level before: he comes to his first poke after V.first, and never waits to be noticed first (V.notice, V.after: a short crossing was over
   *  before it, 6-9). His rings are as ever */
  known?: true;
  /** he is cross from here to here: two in a row */
  cross?: readonly [number, number];
  /** somebody else he prods, once Pokey is past `from`: twice (or `times`), and he gives up and goes. A piece that moves says where (TheVPiece.prodAt) */
  prods?: { name: string; x: number; from: number; times?: number };
  /** once, on dry ground by the water's edge at x (its top at `floor`): the spear rises slowly beside Pokey's ear with a fruit on it, waits, and sinks. It
   *  never hurts. Then he is gone. `near`: how far on to the land from x Pokey may stand for it (px, unset 60): he who leaps on to the bank lands further in */
  gives?: { x: number; floor: number; ahead?: number; near?: number };
}
/** the moments a line may wait on (direct/lay.ts Say.on) */
/** Dot's help when his spear has had Pokey a few times as he hung there: it is an inch short of one who hangs still (elsewhere: RINGS_HELP) */
export const V_HELP = "Hang still. He's an inch short.";
/** does Pokey stand, at x, where he may be given it: by the place, or up to `near` further on to the land */
export const givenAt = (r: VRow, x: number): boolean => { const g = r.gives!, in1 = (x - g.x) * (g.x >= r.x1 ? 1 : -1); return in1 > -V.give.near && in1 < (g.near ?? V.give.near); };
export const V_MOMENTS = { seen: 'v:seen', dry: 'v:dry', mud: 'v:mud', eats: 'v:eats', burp: 'v:burp', short: 'v:short', lit: 'v:lit', gone: 'v:gone', stops: 'v:stops', gives: 'v:gives' } as const;

/** a poke's times on this setting (ringsUp.ts ringsAt reads them); `every` is not used: he pokes when he is ready */
export const pokeTimes = (easy: boolean): RingsTimes => ({ rings: RINGS.rings * (easy ? RINGS.easy : 1), every: Infinity, turn: 0, up: RINGS.rise + RINGS.hang + RINGS.drop });
/** where he stands for a Pokey at px: under him, but never in the mud nor out of his stretch. `was`: where he is, so he does not dither between two ends */
export function standFor(r: VRow, px: number, was: number): number {
  let x = Math.max(r.x0 + 12, Math.min(r.x1 - 12, px));
  for (const m of r.mud ?? []) {
    if (x <= m.x0 - MUD_OFF || x >= m.x1 + MUD_OFF) continue;
    const l = m.x0 - MUD_OFF, q = m.x1 + MUD_OFF, okL = l >= r.x0 + 12, okR = q <= r.x1 - 12, mid = (l + q) / 2 + (was <= l + 1 ? 20 : was >= q - 1 ? -20 : 0);
    x = okL && (!okR || px < mid) ? l : okR ? q : x;
  }
  return x;
}
export const inMud = (r: VRow, x: number): boolean => (r.mud ?? []).some((m) => x >= m.x0 && x <= m.x1);
/** a top this far over the water: in his reach, or dry */
export const barkOf = (r: VRow, up: number): 'wet' | 'dry' => (up < r.reach ? 'wet' : 'dry');
/** what he hangs from, `up` over the water at its ends and `sag` lower in the middle (a rope's; a marked root's underside has none): out of reach however
 *  he hangs, only when he hangs still, or never */
export function hangOf(reach: number, up: number, sag: number = ROPE_SAG): 'clear' | 'still' | 'never' {
  if (up - sag - TOES.down >= reach + 6) return 'clear';
  return up - TOES.down <= reach - 4 && up - sag - TOES.up >= reach + 8 ? 'still' : 'never';
}

/** a fruit his body knocks in: how near its middle his body comes (px a side, and over his feet from here to here); how high over the ledge he leaps from, and how far out, it may hang */
export const BUMP = { side: 34, low: -14, top: 104, high: 200, far: 260 } as const;
/** what is wrong with a stage's rows, in words (direct/lay.ts throws them); [] when they are right. Judged on the setting it is laid for */
export function vFaults(rows: readonly VRow[], water: readonly OpenWaterRow[], platforms: readonly Platform[], ropes: readonly Rope[], rings: readonly RingsRow[], easy: boolean, claws: readonly ClawRoot[] = []): string[] {
  const bad: string[] = [];
  rows.forEach((r, i) => {
    const name = `the V at x ${r.x0}-${r.x1}`, w = water.find((q) => q.kind === 'gray' && r.x0 >= q.x0 && r.x1 <= q.x1);
    if (!(r.x1 - r.x0 >= 200)) bad.push(`${name}: under 200 px to stroll in`);
    if (!w) { bad.push(`${name}: it is not all in one gray water`); return; }
    if (!(r.reach >= REACH_LEAST && r.reach <= REACH_MOST)) bad.push(`${name}: his spear reaches ${r.reach} px over the water: ${REACH_LEAST} to ${REACH_MOST}`);
    for (const q of rows.slice(i + 1)) if (q.x0 < r.x1 && q.x1 > r.x0) bad.push(`${name} is on the V at x ${q.x0}-${q.x1}: there is one of him`);
    for (const q of rings) { const at = typeof q.at === 'string' ? [q.x0!, q.x1!] : typeof q.at === 'number' ? [q.at, q.at] : [Math.min(...q.at), Math.max(...q.at)]; if (at[0] < r.x1 + 60 && at[1] > r.x0 - 60) bad.push(`${name}: rings at x ${at[0]} too: two warnings on beats of their own on one water`); }
    if (r.eat !== undefined && !(r.eat >= 3 && r.eat <= 14)) bad.push(`${name}: he eats for ${r.eat} s: 3 to 14`);
    if (r.cross && !(r.cross[0] >= r.x0 && r.cross[1] <= r.x1 && r.cross[1] - r.cross[0] >= 60)) bad.push(`${name}: cross from x ${r.cross[0]} to ${r.cross[1]}, not 60 px or more of his stretch`);
    const mud = r.mud ?? [];
    for (const m of mud) {
      if (!(m.x1 - m.x0 >= MUD_LEAST)) bad.push(`${name}: the mud at x ${m.x0} is under ${MUD_LEAST} px wide: nowhere over it to stand`);
      if (m.x0 < r.x0 || m.x1 > r.x1) bad.push(`${name}: the mud at x ${m.x0} is not in his stretch`);
      if (m.x0 - MUD_OFF < r.x0 + 12 && m.x1 + MUD_OFF > r.x1 - 12) bad.push(`${name}: the mud at x ${m.x0} leaves him nowhere to stand`);
      for (const q of mud) if (q !== m && q.x0 >= m.x0 && q.x0 - m.x1 < 2 * MUD_OFF + 20) bad.push(`${name}: the mud at x ${m.x0} and ${q.x0}: no room for him between them`);
    }
    // the tops he walks on over it: dry, or wet with room to step aside (it rings where he stands, so he reads it from there) or mud to stand over
    const tops = platforms.filter((p) => p.type === 'solid' && !p.broken && !p.bed && p.y < w.y && p.x < r.x1 && p.x + p.width > r.x0);
    const overMud = (p: Platform) => mud.some((m) => Math.min(m.x1, p.x + p.width) - Math.max(m.x0, p.x) >= MUD_LEAST);
    for (const p of tops) {
      const up = w.y - p.y, at = `the root at x ${p.x}`;
      if (up >= r.reach && up < r.reach + DRY) bad.push(`${name}: ${at} is ${up} px over the water, his reach ${r.reach}: under it, or ${DRY} px over it, or its bark says neither`);
      if (up >= r.reach) continue;
      if (p.width < WET_LEAST && !overMud(p)) bad.push(`${name}: ${at} is wet and ${p.width} px wide, under ${WET_LEAST}: nowhere on it to step out of the way`);
    }
    for (const q of ropes) {
      if (q.x0 >= r.x1 || q.x1 <= r.x0 || q.y > w.y) continue;
      const up = w.y - q.y;
      if (up < 400 && hangOf(r.reach, up) === 'never') bad.push(`${name}: the root he hangs from at x ${q.x0} is ${Math.round(up)} px over the water: ${r.reach + TOES.down - 4} (hanging still, it falls an inch short) or ${r.reach + TOES.down + ROPE_SAG + 6} and more (clear of it)`);
    }
    for (const q of claws) {
      if (q.x0 >= r.x1 || q.x1 <= r.x0 || q.y > w.y) continue;
      const up = w.y - q.y - q.thick;
      if (up < 400 && hangOf(r.reach, up, 0) === 'never') bad.push(`${name}: under the marked root at x ${q.x0} his hands are ${Math.round(up)} px over the water: ${r.reach + TOES.up + 8} to ${r.reach + TOES.down - 4} (hanging still, it falls an inch short) or ${r.reach + TOES.down + 6} and more (clear of it)`);
    }
    for (const f of r.fruit ?? []) {
      const at = `the fruit at x ${f.x}`;
      if (f.x < r.x0 + 20 || f.x > r.x1 - 20) bad.push(`${name}: ${at} is not over his stretch`);
      if (inMud(r, f.x)) bad.push(`${name}: ${at} would fall on the mud`);
      if ((w.lights ?? []).some((l) => { const [a, b] = lightReach(l, easy); return f.x > a - 30 && f.x < b + 30; })) bad.push(`${name}: ${at} would fall in the light, where he never goes`);
      if (tops.some((p) => f.x > p.x - 16 && f.x < p.x + p.width + 16 && w.y - p.y < f.up)) bad.push(`${name}: ${at} would land on a root, not in the water`);
      // (from a root's top, or hanging: his fist is 40 px over his feet, his feet HANG_DROP under his hands)
      const near = (x0: number, x1: number, feet: number) => Math.abs(feet + 40 - f.up) < 45 && f.x > x0 - 85 && f.x < x1 + 85;
      // (or, `bump`, in the arc of a leap from a ledge near it: over his feet there, no higher than his head at the top of it)
      if (f.bump && platforms.some((p) => p.type === 'solid' && !p.bed && f.up > w.y - p.y + 10 && f.up < w.y - p.y + BUMP.high && f.x > p.x - BUMP.far && f.x < p.x + p.width + BUMP.far)) continue;
      if (!platforms.some((p) => p.type === 'solid' && !p.bed && near(p.x, p.x + p.width, w.y - p.y)) && !claws.some((q) => near(q.x0, q.x1, w.y - q.y - q.thick - HANG_DROP)) && !ropes.some((q) => near(q.x0, q.x1, w.y - q.y - HANG_DROP))) bad.push(`${name}: ${at} hangs ${f.up} px over the water: no root near it to knock it down from`);
    }
    if (r.gives) {
      const g = r.gives, off = Math.max(r.x0 - g.x, g.x - r.x1), at = `${name}: he gives the fruit back at x ${g.x}`;
      if (!(off >= 0 && off <= V.give.near)) bad.push(`${at}, not on the bank within ${V.give.near} px of his stretch`);
      if (!platforms.some((p) => p.type === 'solid' && Math.abs(p.y - g.floor) < 1 && g.x >= p.x && g.x <= p.x + p.width)) bad.push(`${at}, where no ground lies at y ${g.floor}`);
      if (g.near !== undefined && !(g.near >= V.give.near && g.near <= V.give.farthest)) bad.push(`${at}, to one who stands up to ${g.near} px from it: ${V.give.near} to ${V.give.farthest}`);
      if (w.y - g.floor + V.give.ear > RISERS.spear.tall - 10) bad.push(`${at}, ${w.y - g.floor} px over the water: over ${RISERS.spear.tall - 10 - V.give.ear}, longer than his spear`);
    }
    if (r.prods && !((r.prods.times ?? V.prods) >= 1 && r.prods.x >= r.x0 && r.prods.x <= r.x1)) bad.push(`${name}: he prods '${r.prods.name}' at x ${r.prods.x}, not in his stretch`);
  });
  return bad;
}
