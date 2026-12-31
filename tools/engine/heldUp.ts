/**
 * WHAT HOLDS THIS UP? (the lead, 12-23; by Matt's ruling of 11-07, STAGE-RULES "What may float"): "If it looks like it can be a platform, it can float. If it looks
 * like it's a skinny little object, like a branch or a rope or vine, it needs to be attached to something. If it's a rock or something that should be fastened to
 * the ground ... or is just used as decoration, it doesn't float." Three kinds, so:
 *   SKINNY   a floor drawn as a branch, a climb, a claw's root: held at an end, or RED
 *   GROUNDED a flag, a post, a stump, a door, a table, a lamp: a floor under its foot, or RED
 *   PLATFORM a log, a ledge, an island of earth: on open air it is printed ("floats, allowed"), never RED
 * It reads the laid stage's data, no picture: what a painted piece draws for its own holding (a pad's silk, a basket's rope) it takes on that piece's word, and
 * it names every row it does not know, so that a new piece is never passed in silence. Pure; heldcheck.ts runs it.
 */
import type { Platform, Vine } from '../../src/game/types.ts';
import { inLimb, type Limb } from '../../src/game/limbLine.ts';
import { woodOf, type HomeRow } from '../../src/game/homeFlowers.ts';
import { doorOf } from '../../src/game/dream.ts';

export type Kind = 'skinny' | 'grounded' | 'platform';
export interface Held { kind: Kind; what: string; x: number; y: number; by: string | null }
interface Spot { x: number; y: number }
type Row = Record<string, unknown>;
/** World 6's claw root as the stage has it (clawRoot.ts, ENG-W6A): `trunk` goes up out of the picture; `feet` says where an end arches down to, a floor or the water (`wet`) */
interface ClawRootRow { x0: number; x1: number; y: number; trunk?: { x0: number; x1: number }; feet?: ReadonlyArray<{ x: number; y: number; wet?: boolean }>;
  /** (ENG-W6CLAW) the ends that grow out of a stilt or a wall beside them, as the engine worked them out: looked for here again */
  grown?: ReadonlyArray<{ x: number; on: string }>;
  /** (ENG-W9FIRE) it is a stick insect (stickInsect.ts): it hangs by its own long legs from the leaves over it. So there have to be leaves: solid, over most of it, no further up than its legs reach; or it is up in them, where he does not see it yet */
  alive?: boolean }
/** a great upright root behind him: up out of the picture or into a floor, or `bare` */
interface StiltRow { x: number; w: number; top: number; foot: number; bare?: boolean }
export interface HeldStage {
  config: { id: string; levelHeight: number; worldIndex?: number };
  platforms: Platform[]; vines?: Vine[]; checkpoints?: Array<Spot & { post?: boolean }>; exitTotemX?: number; exitTotemY?: number; flips?: ReadonlyArray<{ out?: { x: number; y: number } }>;
  dare?: { posts?: Spot[]; steams?: Array<{ x: number; floor: number }> } | null; proto?: unknown; limbs?: Limb[]; /** 8-4's roads: their piece paints the trunks he climbs and slim trees under his landings (homeFlowers.ts woodOf) */ homeFlowers?: HomeRow[]; clawRoots?: ClawRootRow[]; stiltRoots?: StiltRow[];
}

/** a floor's end touches what it grows from when it is this near (px); a foot stands on a top this near; a body this deep is a bank, not another shelf */
const TOUCH = 12, FOOT = 6, BANK = 60;
/** how far up a stick insect's legs reach (px): its highest leaves in the game are 250 over it */
const LEGS = 270;
/** World 5's rows (proto.w5), each with what stands there and which of its numbers is its foot. Rows that are no thing in the world, or draw what holds them, say so */
const STANDS: Record<string, readonly [string, 'y' | 'floor']> = { stumps: ['a stump', 'y'], beds: ['a moss bed', 'y'], shy: ['a shy orchid', 'y'], lights: ['a light', 'y'], tables: ['a table', 'y'], moons: ['a moonflower', 'y'], followers: ['a follower', 'y'],
  props: ['a thing set down', 'y'], blooms: ['a bloom', 'y'], cushions: ['a cushion', 'y'], figures: ['a figure', 'y'], dining: ['a table or chair', 'y'] };
const OWN: Record<string, string> = { light: 'the light row', lightFoot: 'the light row', known: 'a list of words', web: 'its pads hang by their own silk', feast: 'its cakes and cookies draw their own stands', rude: 'its cloths, butlers and pots draw their own', trolleys: 'a rail of its own', firefly: 'it flies', storeys: 'a setting' };

/** what holds a floor up, in words, or null: nothing the data can see */
export function holderOf(p: Platform, all: readonly Platform[], vines: readonly Vine[], foot: number, seen: ReadonlySet<number> = new Set(), limbs: readonly Limb[] = [], wood: ReturnType<typeof woodOf> = []): string | null {
  const end = p.y + p.height, over = (q: Platform) => q !== p && !seen.has(q.id) && Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x) > 0;
  if (end >= foot - 2) return 'the bed';
  if (p.hung) return 'silk from above';
  if (p.art === 'limb') return "the great tree's limb (checked as it is laid, limbLine.ts)";
  // (a dead bough on the great tree stands on a twig drawn to it: 5-7)
  if (limbs.some((l) => [0.15, 0.5, 0.85].some((u) => inLimb(l, p.x + p.width * u, end, TOUCH)))) return "a limb of the great tree under it";
  // (it grows out of a trunk as broad as the piece paints it, that comes up to it from below, or goes on past it: 8-4)
  const grows = wood.find((w) => w.x0 <= p.x + p.width + TOUCH && w.x1 >= p.x - TOUCH && w.top <= end + TOUCH && w.foot > end + TOUCH);
  if (grows) return `the trunk it grows from (x ${Math.round((grows.x0 + grows.x1) / 2)})`;
  if (p.art === 'stilt' || p.art === 'stumps') return 'its own legs';
  if (p.art) return `its own picture (${p.art})`;
  const on = new Set([...seen, p.id]);
  // (it rests on another: that one's top at its foot, or its foot sunk in the other's body; and the other is held itself)
  for (const q of all) if (over(q) && q.y >= p.y + 1 && q.y <= end + TOUCH && q.y + q.height >= end - 1 && holderOf(q, all, vines, foot, on, limbs, wood)) return `the floor under it (x ${Math.round(q.x)}, y ${Math.round(q.y)})`;
  // (an end grown to a bank's side, or a trunk he climbs that goes up past it)
  for (const q of all) {
    if (q === p || seen.has(q.id) || q.height < BANK || p.y < q.y - 2 || p.y > q.y + q.height) continue;
    if ((Math.abs(q.x + q.width - p.x) <= TOUCH || Math.abs(p.x + p.width - q.x) <= TOUCH || (over(q) && (p.x < q.x || p.x + p.width > q.x + q.width))) && holderOf(q, all, vines, foot, on, limbs, wood)) return `the bank beside it (x ${Math.round(q.x)}, y ${Math.round(q.y)})`;
  }
  const trunk = vines.find((v) => v.vineType !== 'swing_liana' && v.x >= p.x - TOUCH && v.x <= p.x + p.width + TOUCH && v.topY <= p.y + 4 && v.bottomY >= p.y);
  return trunk ? `the trunk he climbs (x ${Math.round(trunk.x)})` : null;
}

/** what a climb hangs from or stands on, or null */
export function climbHolder(v: Vine, all: readonly Platform[]): string | null {
  const by = (y: number, up: number, down: number) => all.find((p) => v.x >= p.x - 70 && v.x <= p.x + p.width + 70 && y >= p.y - up && y <= p.y + Math.max(p.height, 0) + down);
  const top = by(v.topY, 80, 20), low = all.find((p) => v.x >= p.x - TOUCH && v.x <= p.x + p.width + TOUCH && Math.abs(p.y - v.bottomY) <= 40);
  return top ? `the ledge at its top (y ${Math.round(top.y)})` : low ? `the floor at its foot (y ${Math.round(low.y)})` : null;
}

/** drawn as a bough: the data's word 'branch', but not in World 5, whose kit draws every thin floor as one thick mossy log (5-3's nine, looked at 12-23; the lead) */
const bough = (p: Platform, world?: number): boolean => p.style === 'branch' && !p.art && world !== 5;

/** everything the stage holds, each with what holds it; and the rows this check has never heard of */
export function heldUp(st: HeldStage): { all: Held[]; unknown: string[] } {
  const all: Held[] = [], unknown: string[] = [], P = st.platforms, V = st.vines ?? [], foot = st.config.levelHeight, wood = st.homeFlowers ? woodOf(st.homeFlowers, V) : [];
  for (const p of P) all.push({ kind: bough(p, st.config.worldIndex) ? 'skinny' : 'platform', what: bough(p, st.config.worldIndex) ? 'a bough' : p.height >= 90 ? 'an island of earth' : 'a log or ledge', x: Math.round(p.x), y: Math.round(p.y), by: holderOf(p, P, V, foot, undefined, st.limbs, wood) });
  for (const v of V) if (v.vineType !== 'swing_liana') all.push({ kind: 'skinny', what: 'a climb', x: Math.round(v.x), y: Math.round(v.topY), by: climbHolder(v, P) });
  for (const r of st.clawRoots ?? []) {
    const down = r.feet?.find((f) => f.wet || P.some((p) => f.x >= p.x - TOUCH && f.x <= p.x + p.width + TOUCH && f.y >= p.y - TOUCH && f.y <= p.y + p.height));
    const grown = r.grown?.find((g) => (g.on === 'wall' ? P.some((p) => p.type === 'solid' && p.height >= BANK && Math.min(Math.abs(p.x - g.x), Math.abs(p.x + p.width - g.x)) <= 1 && p.y <= r.y + TOUCH && p.y + p.height >= r.y)
      : st.stiltRoots?.some((s) => Math.abs(s.x - g.x) <= 1 && !s.bare && s.top <= r.y && s.foot >= r.y)));
    const over = r.alive ? P.filter((p) => p.type === 'solid' && p.y < r.y - 60 && p.y + p.height >= r.y - LEGS).reduce((n, p) => n + Math.max(0, Math.min(p.x + p.width, r.x1) - Math.max(p.x, r.x0)), 0) : 0;
    all.push({ kind: 'skinny', what: "a claw's root", x: Math.round(r.x0), y: Math.round(r.y), by: r.trunk ? 'its trunk, up out of the picture' : down ? (down.wet ? 'its foot in the water' : 'its foot on a floor') : grown ? (grown.on === 'wall' ? 'the wall it grows out of' : 'the stilt it grows out of') : over > (r.x1 - r.x0) * 0.6 ? 'its own legs, in the leaves over it' : null });
  }
  for (const s of st.stiltRoots ?? []) all.push({ kind: 'skinny', what: 'a stilt', x: Math.round(s.x), y: Math.round(s.top), by: s.bare ? null : 'its top, out of the picture or in a floor' });
  const stands = (what: string, x: number, y: number) => { const p = P.find((q) => x >= q.x - TOUCH && x <= q.x + q.width + TOUCH && Math.abs(q.y - y) <= FOOT); all.push({ kind: 'grounded', what, x: Math.round(x), y: Math.round(y), by: p ? 'the floor under it' : null }); };
  for (const c of st.checkpoints ?? []) if (!c.post) stands('a flag', c.x, c.y);
  const door = doorOf(st); // (a dream level's is away while he sleeps: judged where it stands)
  // (9-5 has no shrine: it ends on the ledge over its last wall, which its piece draws; flipStep.ts `out`, ENG-W5H)
  const ledge = st.flips?.at(-1)?.out;
  if (door !== undefined && st.exitTotemY !== undefined && !(ledge && Math.abs(ledge.x - door) <= FOOT && Math.abs(ledge.y - st.exitTotemY) <= FOOT)) stands('the shrine', door, st.exitTotemY);
  for (const q of st.dare?.posts ?? []) stands('a golden post', q.x, q.y);
  for (const q of st.dare?.steams ?? []) stands('a steaming pot', q.x, q.floor);
  const w5 = ((st.proto as { w5?: Row } | null | undefined)?.w5 ?? {}) as Row;
  for (const [k, v] of Object.entries(w5)) {
    if (v === undefined || v === null || v === false || (Array.isArray(v) && !v.length)) continue;
    if (k === 'rooms') { for (const r of (v as { rooms: Array<{ id: string; door?: { x: number; floor: number }; out?: { x: number; floor: number } }> }).rooms) for (const d of [r.door, r.out]) if (d) stands(`a door of '${r.id}'`, d.x, d.floor); continue; }
    // (words cut in a trunk of its own)
    if (k === 'carvings') { for (const c of v as Array<{ x: number; y: number; trunk?: { ground: number } }>) if (c.trunk) stands('a carved trunk', c.x, c.trunk.ground); continue; }
    if (OWN[k]) continue;
    if (!STANDS[k] || !Array.isArray(v)) { unknown.push(`w5.${k}`); continue; }
    for (const q of v as Row[]) { const x = Number(q.x ?? (Number(q.x0) + Number(q.x1)) / 2), y = Number(q[STANDS[k][1]]); if (Number.isFinite(x) && Number.isFinite(y)) stands(STANDS[k][0], x, y); else unknown.push(`w5.${k} (no place)`); }
  }
  return { all, unknown };
}

/** RED: skinny with nothing holding it, grounded with no floor. Never a platform (Matt, 11-07) */
export const reds = (r: { all: readonly Held[] }): Held[] => r.all.filter((h) => h.by === null && h.kind !== 'platform');
