import { HANG_DROP, HAND_REACH, ROPE_GRAB, ROPE_SLIDE, ROPE_SPEED } from './rope.ts';

/**
 * THE CLAW (World 6's fourth piece; reference/design/v2/w6-plan.md): a sloth is as happy under a branch as on it. On a root a level MARKS
 * (never on every floor) he rolls round to its underside and hangs, creeps along it, comes back on top at the same x, goes round a round end
 * in one move, and takes hold of it out of a fall or a glide. Pure rules: the engine feeds them once a frame and applies what they say.
 *
 * On top he is on an ordinary floor and nothing here moves him, until his thumb has been down for `press`. Never against his wish: a thumb
 * held down, or steering out past the end, is not caught; and the thumb that rolled him under never lets him drop (only a fresh one does).
 */
export const CLAW = {
  /** a thumb down this long on top rolls him under (s); a quicker one is the duck it is on any floor */
  press: 0.2,
  /** round to the underside, and back on top (s) */
  roll: 0.34,
  /** [ENG-W9FIRE] ... on a branch a tap flips him on: quicker, and quickest as it begins (Matt, 12-28: "it's not reactive enough") */
  flip: 0.17,
  /** round a round end (s) */
  round: 0.46,
  /** how fast he creeps under it (px/s), unless the row says */
  speed: ROPE_SPEED,
  /** on top, this near a round end (px), he goes under by that end */
  near: 44,
  /** round an end his body swings out this far from the root's own end (px) */
  out: 20,
  /** at an end that is not round he hangs no nearer to its tip than this (px): his hands are on wood, not beside it */
  tip: 22,
  /** hands this far over / under the underside take hold (px), and out past an end this far */
  over: 12,
  under: 30,
  past: ROPE_GRAB,
  /** [ENG-W9FIRE] UP BY A TAP where he cannot stand (a stump stands there, or the bark is gone): on the nearest place he can, up to so far off (px), going over to it at least this fast (px/s). Nothing so near: he bumps his head, so long, so high (s, px). A tap is never
   *  dead (READ-2 and the lead, 12-28: five taps under a stump, none did anything; and up through a hole he came down in the same fire) */
  beside: 118, goes: 620, bump: 0.24, bumps: 11,
  /** after a hop off, this long before he may take hold of the same root again (s). After a drop he chose: not until he has stood, or held something else */
  again: 0.4,
  /** [ENG-W9FIRE] he lets go of a branch onto what lies no further under his feet than this (px); walking on at its end over another branch he does so after this (s) */
  lets: 240, ends: 0.12, /** a tap before he is on it, for what comes along it, is kept so long at the most (s), and only while that is still to come */ later: 2,
} as const;

/** what a line may teach of it (Say.does): under it, back up on top, round its end, taken from the air (`claw-below`: and he had hopped up to it, from footing lower than its underside), let go of one to the next */
export type ClawMove = 'claw-under' | 'claw-up' | 'claw-round' | 'claw-catch' | 'claw-below' | 'claw-next';

/** one marked root, as the level's row lays it */
export interface ClawRoot {
  id: number;
  x0: number;
  x1: number;
  /** its top, and how thick it is (px) */
  y: number;
  thick: number;
  /** he may roll under it and back */
  roll?: true;
  /** the floors its top is laid as: where nothing stands on it (clawTops). Unset: one floor, `id`, from end to end */
  tops?: ReadonlyArray<{ id: number; x0: number; x1: number }>;
  /** [ENG-W9FIRE] A TAP flips him, over or under, and is never a punch on it (World 9's branches); and its top is laid in pieces about so wide (px), each its own floor: one may fall off (emberBranch.ts) */
  tap?: true;
  slice?: number;
  /** [ENG-W9FIRE] it is somebody (stickInsect.ts): it holds itself up, may move, and is drawn by its own piece */
  alive?: true;
  /** he may take hold of it from the air */
  catch?: true;
  /** the ends he can go round */
  round?: 'left' | 'right' | 'both';
  speed?: number;
  /** old stumps standing on it, x0 to x1 and this high (px): solid, so his way on is underneath. `broken` (worked out, treeUp): a tall one with a marked root over it */
  stumps?: ReadonlyArray<{ x0: number; x1: number; up: number; broken?: true }>;
  /** what holds it up, always one of these (nothing floats): it arches down at an end into the ground or the water there, or hangs from a living
   *  trunk that goes up out of the picture (solid too: no way past on top). `from` and `trunk` may both be given */
  from?: 'left' | 'right' | 'both';
  trunk?: { x0: number; x1: number };
  /** [ENG-W9FIRE] now, while he plays: it is hidden, or on its way: nothing to catch (one that is somebody, stickInsect.ts) */
  off?: boolean;
  /** or, high in a climb, that end GROWS OUT of what stands right beside it: a stilt (StiltRoot), or the side of a big solid root or a bank. Nothing solid is
   *  added over or under it, so it cuts no storey */
  grows?: 'left' | 'right' | 'both';
  /** what each grown end is fastened to (worked out, clawGrown) */
  grown?: ReadonlyArray<{ end: -1 | 1; x: number; w: number; on: 'stilt' | 'wall' }>;
  /** where its arching ends come down (worked out as it is laid, clawFeet): the end, the foot, and whether it goes into water there */
  feet?: ReadonlyArray<{ end: -1 | 1; x: number; y: number; wet: boolean }>;
  /** its trunk's stilt roots (worked out too, clawStilts): how far along the trunk's foot each leaves it (0..1), where it stands, and the top of the water
   *  it goes down through (`clear`: seen on to the bottom). Drawn behind him; nothing to touch */
  stilts?: ReadonlyArray<{ u: number; x: number; y: number; water?: { y: number; clear: boolean; tide?: number } }>;
}

/** what a level writes: a root and what he may do on it */
export type ClawRootRow = Omit<ClawRoot, 'id' | 'thick' | 'feet' | 'stilts' | 'tops' | 'grown'> & { /** how thick it is (px), CLAW_THICK unless said */ thick?: number };
export const CLAW_THICK = 38;

/** what a level writes for A STILT: one of the great upright roots of the mangrove, drawn behind him, solid nowhere. `x` its middle, `w` how thick (64 px). It runs on up out of
 *  the picture, or into a floor: then `top` is anywhere in that floor. A bare end in the open sky is refused (the lead, 11:36 AM, 12-23) */
export interface StiltRow { x: number; top?: number; w?: number }
/** as laid: `foot`, the lowest ground or water's bed under it (`water` it goes down through first), or on down out of the world; `bare`: its top is in the open. `tide`: that water
 *  moves (tide.ts): it is this one of the stage's open waters, and the picture asks it where it stands (DIRECT-68, 12-23: laid at the highest mark, 6-8's stilts ended in the air) */
export interface StiltRoot { x: number; w: number; top: number; foot: number; onto: boolean; water?: { y: number; clear: boolean; tide?: number }; bare: boolean; /** the earth it stands before that hangs clear over the ground, at its left, its middle and its right: each one's top and foot (earthFoot) */ earth?: ReadonlyArray<ReadonlyArray<readonly [number, number]>> }
/** how far beside a stilt there must be earth too for it to stand before it (px): a bank's painted face leans back that far under its lip */
const BESIDE = 24;
/** where the earth ends that a stilt stands before as the water's top is at `y`: there is no water between him and the wood till then. Undefined: open water there, on one side at the least */
export function earthFoot(earth: StiltRoot['earth'], y: number): number | undefined {
  if (!earth) return undefined;
  let low = Infinity;
  for (const at of earth) { const s = at.find(([top, foot]) => top < y && foot > y); if (!s) return undefined; low = Math.min(low, s[1]); }
  return low;
}
const OUT_OF_SIGHT = -900;
/** a stage's water as its roots stand in it: one that moves (`tide`, its place in the stage's open waters) is given at its LOWEST mark, so nothing hangs in the air when it is out */
export interface ClawWater { kind?: string; x0: number; x1: number; y: number; bed?: number; tide?: number }
export function layStilts(rows: readonly StiltRow[], platforms: readonly StiltBox[], water: ReadonlyArray<ClawWater>, bottom: number): StiltRoot[] {
  return rows.map(({ x, top = OUT_OF_SIGHT, w = 64 }) => {
    const at = platforms.filter((q) => q.art !== 'claw' && x >= q.x && x <= q.x + q.width), pool = water.find((q) => x > q.x0 && x < q.x1 && q.y > top);
    const low = Math.max(-Infinity, pool?.bed ?? -Infinity, ...at.filter((q) => q.y > top + 40).map((q) => q.y)), onto = low > -Infinity;
    const earth = pool ? [x - w / 2 - BESIDE, x, x + w / 2 + BESIDE].map((c) => platforms.filter((q) => q.art !== 'claw' && c >= q.x && c <= q.x + q.width && q.height >= 90 && q.y > top && q.y + q.height < low - 40).map((q) => [q.y, q.y + q.height] as const)) : [];
    return { x, w, top, foot: onto ? low : bottom + 80, onto, ...(pool ? { water: { y: pool.y, clear: pool.kind === 'clear', ...(pool.tide !== undefined ? { tide: pool.tide } : {}) } } : {}), bare: top > OUT_OF_SIGHT && !at.some((q) => q.y <= top && q.y + q.height >= top - 6), ...(earth.length && earth.every((q) => q.length) ? { earth } : {}) };
  });
}
type StiltBox = Box & { type?: string; art?: string };
/** how far a grown end may be from what holds it (px), how much of a stilt must stand over and under the root, and how tall a wall is */
const GROW = { gap: 16, over: 60, wall: 90, wallGap: 24, in: 40 } as const;
export function clawGrown(r: ClawRoot, stilts: readonly StiltRoot[], platforms: readonly StiltBox[]): NonNullable<ClawRoot['grown']> {
  const out: Array<{ end: -1 | 1; x: number; w: number; on: 'stilt' | 'wall' }> = [];
  for (const end of [-1, 1] as const) {
    if (r.grows !== 'both' && r.grows !== (end < 0 ? 'left' : 'right')) continue;
    const ex = end < 0 ? r.x0 : r.x1, low = r.y + r.thick;
    const s = stilts.find((q) => Math.abs(q.x - ex) <= q.w / 2 + GROW.gap && q.top + GROW.over <= r.y && q.foot >= low + GROW.over);
    if (s) { out.push({ end, x: s.x, w: s.w, on: 'stilt' }); continue; }
    const wall = platforms.find((q) => q.type === 'solid' && q.art !== 'claw' && q.height >= GROW.wall && q.y <= r.y + 4 && q.y + q.height >= low && ((d) => d >= -GROW.in && d <= GROW.wallGap)(end < 0 ? ex - q.x - q.width : q.x - ex));
    if (wall) out.push({ end, x: end < 0 ? wall.x + wall.width : wall.x, w: 0, on: 'wall' });
  }
  return out;
}
/** a stump taller than this is a tree to him (his best jump rises 186 px, Easy): wood and picture both go on up, into the first storey over it, or out of the picture
 *  as a trunk does (the lead, 11:58 AM, 12-23: a fall from above never lands inside a tree) */
export const TREE_TALL = 200, TREE_TOP = -600;
export function treeUp(r: Pick<ClawRoot, 'y'>, q: { x0: number; x1: number; up: number }, platforms: readonly StiltBox[]): { up: number; broken?: true } {
  if (q.up <= TREE_TALL) return { up: q.up };
  const over = platforms.filter((p) => p.type === 'solid' && p.x < q.x1 && p.x + p.width > q.x0 && p.y + p.height <= r.y - TREE_TALL).sort((a, b) => b.y + b.height - a.y - a.height)[0];
  // (under another marked root it would stand where he hangs: there it is broken off as high as it was laid, and his way over it stays open; 6-8, DIRECT-68)
  if (over?.art === 'claw') return { up: q.up, broken: true };
  return { up: r.y - Math.max(TREE_TOP, over ? over.y + over.height : TREE_TOP) };
}
/** a stilt no root should hang from, in words */
export const stiltFaults = (rows: readonly StiltRoot[]): string[] => rows.flatMap((s) => [
  ...(s.bare ? [`the stilt at x ${Math.round(s.x)}: its top, y ${Math.round(s.top)}, is bare in the open: leave \`top\` out and it runs up out of the picture, or bring it up into a floor`] : []),
  ...(s.w < 36 || s.w > 150 ? [`the stilt at x ${Math.round(s.x)}: ${s.w} px thick: 36 to 150`] : []), ...(s.foot - s.top < 200 ? [`the stilt at x ${Math.round(s.x)}: ${Math.round(s.foot - s.top)} px from its top to the ground: 200 or more`] : []),
]);

/** where he can stand on it: its top but for what stands on it. (A floor run on under a tree let Easy's kinder landing put him inside the wood, 12-23) */
export function clawTops(r: Pick<ClawRoot, 'x0' | 'x1' | 'stumps' | 'trunk' | 'slice'>): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let x = r.x0;
  for (const q of [...(r.stumps ?? []), ...(r.trunk ? [r.trunk] : [])].sort((a, b) => a.x0 - b.x0)) { if (q.x0 - x >= 24) out.push([x, q.x0]); x = Math.max(x, q.x1); }
  if (r.x1 - x >= 24) out.push([x, r.x1]);
  if (r.slice) return out.flatMap(([a, b]) => { const n = Math.max(1, Math.round((b - a) / r.slice!)); return Array.from({ length: n }, (_, i): [number, number] => [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]); });
  return out;
}
/** is this floor one of its tops? */
export const isTop = (r: Pick<ClawRoot, 'id' | 'tops'>, id: number): boolean => (r.tops ? r.tops.some((t) => t.id === id) : r.id === id);

/** the deepest an arching end reaches down for its foot (px), and how far out it goes for it, for a drop of this much */
const ARCH = { most: 420, out: (drop: number) => Math.round(34 + Math.min(60, drop * 0.25)) } as const;
type Box = { id: number; x: number; y: number; width: number; height: number };
/** where each arching end of `r` comes down: on the first floor under it, or into the water; an end with neither has no foot (clawRootFaults refuses it) */
export function clawFeet(r: ClawRoot, platforms: readonly Box[], water: ReadonlyArray<{ x0: number; x1: number; y: number }>): NonNullable<ClawRoot['feet']> {
  const out: Array<{ end: -1 | 1; x: number; y: number; wet: boolean }> = [];
  for (const end of [-1, 1] as const) {
    if (r.from !== 'both' && r.from !== (end < 0 ? 'left' : 'right')) continue;
    for (const near of [ARCH.out(60), ARCH.out(400)]) {
      const x = (end < 0 ? r.x0 : r.x1) + end * near;
      const floor = Math.min(...platforms.filter((q) => !isTop(r, q.id) && x >= q.x && x <= q.x + q.width && q.y > r.y + 20).map((q) => q.y));
      const wet = Math.min(...water.filter((w) => x > w.x0 && x < w.x1 && w.y > r.y).map((w) => w.y)), y = Math.min(floor, wet);
      if (y - r.y > ARCH.most) continue;
      out.push({ end, x, y, wet: wet < floor });
      break;
    }
  }
  return out;
}

/** the trunk's stilt roots: one out at each side, the rest between, each down to the first ground under it, through any water; no ground: on down out of sight */
export function clawStilts(r: ClawRoot, platforms: readonly Box[], water: ReadonlyArray<ClawWater>): NonNullable<ClawRoot['stilts']> {
  if (!r.trunk) return [];
  const { x0, x1 } = r.trunk, w = x1 - x0, n = w > 150 ? 5 : 4, low = r.y + r.thick;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1), x = Math.round(x0 - 62 + u * (w + 124) + (i % 2 ? 9 : -7));
    const pool = water.find((q) => x > q.x0 && x < q.x1 && q.y > r.y);
    const y = Math.min(low + 900, pool?.bed ?? Infinity, ...platforms.filter((q) => !isTop(r, q.id) && x >= q.x && x <= q.x + q.width && q.y > low).map((q) => q.y));
    return { u, x, y, ...(pool && y > pool.y ? { water: { y: pool.y, clear: pool.kind === 'clear', ...(pool.tide !== undefined ? { tide: pool.tide } : {}) } } : {}) };
  });
}

/** a row he could not use as it says, in words: too short to hang on, nothing marked, no room to hang under it, or a thing on it that down is already for */
export function clawRootFaults(rows: readonly ClawRoot[], platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number; height: number }>, things: ReadonlyArray<{ what: string; x0: number; x1: number; y: number }> = []): string[] {
  const out: string[] = [];
  for (const r of rows) {
    const at = `the claw root at x ${Math.round(r.x0)}`;
    if (r.x1 - r.x0 < 60) out.push(`${at}: ${Math.round(r.x1 - r.x0)} px long, under 60`);
    if (!r.from && !r.trunk && !r.grows && !r.alive) out.push(`${at}: held up by nothing: say \`from\` (it arches down at that end), \`trunk\`, or \`grows\` (out of a stilt or a big root beside it)`);
    for (const end of [-1, 1] as const) if (r.grows === 'both' || r.grows === (end < 0 ? 'left' : 'right')) {
      const side = end < 0 ? 'left' : 'right';
      if (!r.grown?.some((g) => g.end === end)) out.push(`${at}: its ${side} end (x ${Math.round(end < 0 ? r.x0 : r.x1)}) grows out of nothing: no stilt there with ${GROW.over} px of it over and under the root, and no solid side ${GROW.wall} px tall or more within ${GROW.wallGap} px`);
      if (roundsAt(r, end)) out.push(`${at}: its ${side} end cannot both grow out of something and be round`);
      if (r.from === 'both' || r.from === side) out.push(`${at}: its ${side} end cannot both grow out of something and arch down`);
    }
    const ends = r.from === 'both' ? 2 : r.from ? 1 : 0;
    if ((r.feet?.length ?? 0) < ends) out.push(`${at}: it arches down at its ${r.from === 'both' ? 'ends' : `${r.from} end`} onto nothing: no floor or water within ${ARCH.most} px under it there`);
    for (const f of r.feet ?? []) if (r.round === 'both' || r.round === (f.end < 0 ? 'left' : 'right')) out.push(`${at}: its ${f.end < 0 ? 'left' : 'right'} end cannot both arch down and be round`);
    if (r.trunk && (r.trunk.x0 < r.x0 || r.trunk.x1 > r.x1 || r.trunk.x1 - r.trunk.x0 < 60)) out.push(`${at}: its trunk at x ${Math.round(r.trunk.x0)} to ${Math.round(r.trunk.x1)}: on the root, 60 px wide or more`);
    if (!r.roll && !r.catch) out.push(`${at}: he may neither roll under it nor catch it: lay a floor`);
    for (const q of r.stumps ?? []) if (q.x0 < r.x0 || q.x1 > r.x1 || q.x1 - q.x0 < 40 || q.up < 40) out.push(`${at}: its stump at x ${Math.round(q.x0)} to ${Math.round(q.x1)}, ${q.up} high: on the root, 40 px wide and high or more`);
    if (r.round && !r.roll) out.push(`${at}: round at an end, but he may not roll under it`);
    const top = r.y + r.thick, low = top + HANG_DROP + 6;
    const hit = platforms.find((q) => !isTop(r, q.id) && q.x < r.x1 && q.x + q.width > r.x0 && q.y < low && q.y + q.height > top);
    // (down there already means something else, or he comes back to life there: the thumb must mean one thing on it)
    for (const q of things) if (Math.abs(q.y - r.y) < 4 && q.x0 < r.x1 && q.x1 > r.x0) out.push(`${at}: ${q.what} at x ${Math.round(q.x0)} stands on it: down there must only roll him under`);
    if (hit) out.push(`${at}: no room to hang: a floor at y ${Math.round(hit.y)} is ${Math.round(hit.y - top)} px under it, ${HANG_DROP + 6} wanted`);
  }
  return out;
}

/** what his thumbs say this frame */
export interface ClawPad {
  dir: -1 | 0 | 1;
  down: boolean;
  /** a jump asked for this frame, and the way its flick leaned (0: straight up) */
  jump: boolean;
  lean: -1 | 0 | 1;
}

export interface ClawState {
  root: number;
  /** 'under': he hangs and creeps. 'roll': straight round, at one x. 'round': round an end */
  mode: 'under' | 'roll' | 'round';
  /** which way a roll or a round goes: -1 up onto the top, 1 down to the underside */
  to: -1 | 1;
  /** how far through it (0 to 1) */
  u: number;
  /** the end he goes round */
  end: -1 | 1;
  x: number;
  /** the thumb has been off "down" since he came: from now on down lets go */
  fresh: boolean;
  /** [ENG-W9FIRE] where its left end was a step ago: one that moves takes him with it */
  at?: number;
  /** [ENG-W9FIRE] going up beside what stands over him: from where, to where, and for how long (s) */
  aside?: { from: number; to: number; s: number };
  /** [ENG-W9FIRE] how long since he bumped his head (s) */
  bump?: number;
}

export type ClawEvent = 'top' | 'drop' | 'hop' | 'bump' | null;
export interface ClawPlace { x: number; y: number; vx: number; event: ClawEvent; /** 'hop': the way he goes */ hop: -1 | 0 | 1 }

const ease = (u: number): number => u * u * (3 - 2 * u);
const underY = (r: ClawRoot): number => r.y + r.thick + HANG_DROP;
export const roundsAt = (r: ClawRoot, end: -1 | 1): boolean => r.round === 'both' || r.round === (end < 0 ? 'left' : 'right');

/** the reach of his hands along its underside: up to a round end, a little short of any other */
export const clawSpan = (r: ClawRoot): readonly [number, number] => [r.x0 + (roundsAt(r, -1) ? 0 : CLAW.tip), r.x1 - (roundsAt(r, 1) ? 0 : CLAW.tip)];

/** where his feet are, `u` of the way from the top (0) to the underside (1) of `r`: straight round at `x`, or round an `end` */
export function clawPlace(r: ClawRoot, mode: ClawState['mode'], u: number, x: number, end: -1 | 1, to: -1 | 1 = 1): { x: number; y: number } {
  if (mode === 'under') return { x, y: underY(r) };
  const v = Math.max(0, Math.min(1, u)), k = r.tap && mode === 'roll' ? (to > 0 ? 1 - (1 - v) ** 2.2 : v ** 2.2) : ease(v);
  const y = r.y + (underY(r) - r.y) * k;
  if (mode === 'roll') return { x, y };
  return { x: (end < 0 ? r.x0 : r.x1) + end * CLAW.out * Math.sin(k * Math.PI), y };
}

/** standing on top with the thumb down for `held` s: does he go under now, and how? */
export function clawUnder(r: ClawRoot, x: number, held: number): ClawState | null {
  if (!r.roll || held < CLAW.press || x < r.x0 || x > r.x1) return null;
  const end: -1 | 1 = x - r.x0 < r.x1 - x ? -1 : 1, edge = end < 0 ? r.x0 : r.x1;
  if (roundsAt(r, end) && Math.abs(x - edge) <= CLAW.near) return { root: r.id, mode: 'round', to: 1, u: 0, end, x, fresh: false };
  return { root: r.id, mode: 'roll', to: 1, u: 0, end, x, fresh: false };
}

/** [ENG-W9FIRE] a tap on a branch that takes one: straight round to the other side, now */
export const clawTap = (r: ClawRoot, x: number): ClawState => ({ root: r.id, mode: 'roll', to: 1, u: 0, end: 1, x: Math.max(r.x0, Math.min(r.x1, x)), fresh: false });

/** in the air: his feet were at `from`, are at `to`. Does he take hold? */
export function clawCatch(r: ClawRoot, from: { x: number; y: number }, to: { x: number; y: number }, pad: Pick<ClawPad, 'dir' | 'down'>): ClawState | null {
  if (!r.catch || pad.down || to.x < r.x0 - CLAW.past || to.x > r.x1 + CLAW.past) return null;
  // (steering out past the end he is over: he means to go by)
  if ((to.x > r.x1 && pad.dir > 0) || (to.x < r.x0 && pad.dir < 0)) return null;
  const at = r.y + r.thick, a = from.y - HAND_REACH, b = to.y - HAND_REACH;
  // (the band his hands reach in, swept from the frame before: a fast fall steps right over it)
  if (Math.max(a, b) < at - CLAW.over || Math.min(a, b) > at + CLAW.under) return null;
  return { root: r.id, mode: 'under', to: 1, u: 1, end: to.x > (r.x0 + r.x1) / 2 ? 1 : -1, x: to.x, fresh: !pad.down };
}

/** the nearest place to `x` along it where he can stand on top, first to the side he wants (`dir`); null: none near enough */
export function clawBeside(r: ClawRoot, x: number, dir: -1 | 0 | 1, room: (x: number) => boolean): number | null {
  for (let d = 0; d <= CLAW.beside; d += 2) for (const w of dir < 0 ? [-1, 1] : [1, -1]) { const q = x + w * d; if (q >= r.x0 && q <= r.x1 && room(q)) return q; }
  return null;
}
/** one frame of holding on. Changes `s`; says where his feet are, and whether he left it. `room`: can he stand on top at x (nothing stands there)? */
export function clawStep(r: ClawRoot, s: ClawState, pad: ClawPad, dt: number, room: (x: number) => boolean = () => true): ClawPlace {
  if (!pad.down) s.fresh = true;
  if (s.bump !== undefined && (s.mode !== 'under' || (s.bump += dt) >= CLAW.bump)) s.bump = undefined;
  const place = (event: ClawEvent, vx = 0, hop: -1 | 0 | 1 = 0): ClawPlace => { const q = clawPlace(r, s.mode, s.u, s.x, s.end, s.to); return { x: q.x, y: q.y - (s.bump === undefined ? 0 : CLAW.bumps * Math.sin((Math.PI * s.bump) / CLAW.bump)), vx, event, hop }; };
  if (s.mode !== 'under') {
    s.u += (s.to * dt) / (s.aside?.s ?? (s.mode === 'roll' ? (r.tap ? CLAW.flip : CLAW.roll) : CLAW.round));
    // (beside it first, then up: he comes round where he will stand)
    if (s.aside) { s.x = s.aside.from + (s.aside.to - s.aside.from) * ease(Math.min(1, (1 - s.u) * 1.5)); if (s.u <= 0) { s.x = s.aside.to; s.aside = undefined; } }
    if (s.to > 0 && s.u >= 1) {
      if (s.mode === 'round') s.x = s.end < 0 ? r.x0 : r.x1;
      Object.assign(s, { mode: 'under', u: 1 });
      return place(null);
    }
    if (s.to < 0 && s.u <= 0) {
      s.u = 0;
      return place('top');
    }
    return place(null);
  }
  if (pad.jump) {
    if (pad.lean !== 0 || !r.roll) return place('hop', 0, pad.lean);
    // (back on top at the same x: caught out past an end, onto the end. Where something stands on it he stays as he is)
    const x = Math.max(r.x0, Math.min(r.x1, s.x));
    if (r.tap) {
      const on = clawBeside(r, x, pad.dir, room); if (on === null) { s.bump = 0; return place('bump'); }
      Object.assign(s, { mode: 'roll', to: -1, u: 1, x, aside: Math.abs(on - x) < 3 ? undefined : { from: x, to: on, s: Math.max(CLAW.flip, Math.abs(on - x) / CLAW.goes) } }); if (!s.aside) s.x = on;
      s.u -= dt / (s.aside ? (s as { aside: { s: number } }).aside.s : CLAW.flip); if (s.aside) s.x = (s as { aside: { from: number; to: number } }).aside.from; // (it begins with the press, not a step after it)
    } else if (room(x)) Object.assign(s, { mode: 'roll', to: -1, u: 1, x });
    return place(null);
  }
  if (pad.down && s.fresh) return place('drop');
  const v = pad.dir * (r.speed ?? CLAW.speed), was = s.x, [lo, hi] = clawSpan(r);
  s.x += v * dt;
  // (caught out past an end he comes onto it at a hand's slide, never a jump)
  if (was < lo) s.x = Math.min(lo, was + ROPE_SLIDE * dt);
  else if (was > hi) s.x = Math.max(hi, was - ROPE_SLIDE * dt);
  else if (s.x <= lo || s.x >= hi) {
    const end: -1 | 1 = s.x <= lo ? -1 : 1;
    s.x = end < 0 ? lo : hi;
    // (past a round end: up its side and on; any other end he holds on at)
    if (pad.dir === end && roundsAt(r, end) && room(s.x)) Object.assign(s, { mode: 'round', to: -1, u: 1, end });
  }
  return place(null, (s.x - was) / dt);
}
