/**
 * STONE THAT HANGS IN THE AIR (ENG-W6MUD, the lead, 12-24): Matt's rule: "if it's a rock or something that should be fastened, it doesn't float"; what looks like a platform may. Draw check and paintcheck
 * passed a whole house over a gap in 7-6 and a wall that ended 120 px over its floor: neither asks what a thing rests on. This does, of any level as it is laid: from the ground outward, whatever touches
 * what is held is held (it lies on it, stands beside it, hangs under it). What is never reached rests on nothing. A slab that floats holds nothing, nor does a tile that breaks.
 * Pure: boxes in, names out (hangcheck.ts builds the levels and prints them; hang.test.ts plants the faults). It sees the lay, not the paint: what a piece paints on or off a box is the eye's.
 */
import type { Platform } from '../../src/game/types.ts';

export const HANG = {
  /** touching: so near (px) */ near: 6,
  /** one lies on the other, or stands beside it, over at least so much (px), or half of the smaller */ lap: 12,
  /** it looks like a platform: no thicker than this, and so many times as wide as thick. That may float */ thin: 42, flat: 1.6,
  /** ... but longer than this (px) it is a roof or a bridge of stone, not a step */ long: 420,
  /** stone no thicker than this carries no more than so many times its own size: a wall on it stands on air (7-2, SCOUT-W6's find by eye) */ weak: 30, carries: 6,
  /** a heavy thing (at least so high) whose foot stands out over air at one end by more than `out`, or is a bridge of more than `span` (px), says so too, whatever holds its other end. (7-6's house stands 600 wide over its pit, a column at each end: the lead's yes, 12-24) */ heavy: 60, out: 200, span: 620,
} as const;
export type Look = 'rock' | 'skinny' | 'long slab' | 'slab of a word' | 'vine';
export interface Box { id: string; x: number; y: number; w: number; h: number; /** it holds what touches it */ holds: boolean; /** it is held of itself: ground, a column, a room's wall */ held?: string; /** what it is, for the list */ name: string; look?: Look }
export interface Hang { id: string; name: string; look: Look; x: number; y: number; w: number; h: number; /** it touches held stone, but only stone too thin for it */ thin?: true; /** it is held at one end or at its side, but so many px of its foot stand over air (x from, to) */ over?: readonly [number, number]; /** how far under it the next thing is, and what (px; Infinity: nothing) */ gap: number; under: string }

/** how a box looks, if that is a thing that may not float; undefined: a platform */
export function lookOf(w: number, h: number): Look | undefined {
  if (h > 2 * w) return 'skinny';
  if (h > HANG.thin || w < HANG.flat * h) return 'rock';
  return w > HANG.long ? 'long slab' : undefined;
}
const lap = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0);
export function touch(a: Box, b: Box): boolean {
  const x = lap(a.x, a.x + a.w, b.x, b.x + b.w), y = lap(a.y, a.y + a.h, b.y, b.y + b.h), N = HANG.near, over = (l: number, m: number, n: number) => l >= Math.min(HANG.lap, m / 2, n / 2);
  if (x < -N || y < -N) return false;
  // (one in the other, one on the other, one beside the other)
  return (x > N && y > N) || (y <= N && over(x, a.w, b.w)) || (x <= N && over(y, a.h, b.h));
}
/** can `q` carry `b`? */
const carries = (q: Box, b: Box) => !!q.held || Math.min(q.w, q.h) > HANG.weak || q.h > q.w || b.w * b.h <= HANG.carries * q.w * q.h;
function reach(all: readonly Box[], strong: boolean): Set<Box> {
  const held = new Set(all.filter((q) => q.held)), next = [...held];
  // (by x, so that each asks only its neighbours)
  const by = [...all].sort((a, b) => a.x - b.x), widest = Math.max(0, ...all.map((q) => q.w));
  const first = (x: number) => { let a = 0, b = by.length; while (a < b) { const m = (a + b) >> 1; if (by[m].x < x) a = m + 1; else b = m; } return a; };
  for (;;) {
    // (on thin stone, but with a pillar under the thin stone where it stands: that carries it)
    if (!next.length && strong) { const b = all.find((q) => !held.has(q) && !!q.look && stands(q, [...held], q).length > 0); if (b) { held.add(b); next.push(b); } }
    if (!next.length) break;
    const q = next.pop()!; if (!q.holds && !q.held) continue;
    for (let i = first(q.x - widest - HANG.near); i < by.length && by[i].x <= q.x + q.w + HANG.near; i++) { const b = by[i]; if (!held.has(b) && touch(q, b) && (!strong || carries(q, b))) { held.add(b); next.push(b); } }
  }
  return held;
}
type Run = [number, number];
const join = (l: Run[]): Run[] => { const o: Run[] = []; for (const [a, b] of l.sort((p, q) => p[0] - q[0])) { const e = o[o.length - 1]; if (e && a <= e[1] + HANG.near) e[1] = Math.max(e[1], b); else o.push([a, b]); } return o; };
/** where a thing's foot stands on something (px runs): stone too thin to carry it only hands on what is under itself */
function stands(q: Box, all: readonly Box[], heavy: Box, deep = 0): Run[] {
  const foot = q.y + q.h, on: Run[] = [];
  for (const b of all) {
    if (b === q || b === heavy || (!b.holds && !b.held)) continue; const x0 = Math.max(q.x, b.x), x1 = Math.min(q.x + q.w, b.x + b.w);
    if (x1 - x0 < 1 || b.y > foot + HANG.near || b.y + b.h <= foot + HANG.near) continue;
    if (carries(b, heavy) || deep > 4) on.push([x0, x1]); else for (const [a, c] of stands(b, all, heavy, deep + 1)) { const m = Math.max(a, x0), n = Math.min(c, x1); if (n > m) on.push([m, n]); }
  }
  return join(on);
}
/** the widest stretch of its foot over air that a heavy thing may not have; undefined: it stands well */
export function overAir(q: Box, all: readonly Box[]): Run | undefined {
  if (q.held || !q.look || q.h < HANG.heavy) return undefined;
  if (all.some((b) => b.held === 'a painted room' && touch(b, q))) return undefined; // (how its foot is drawn is that piece's)
  const on = stands(q, all, q), x1 = q.x + q.w; if (!on.length) return q.w > HANG.out ? [q.x, x1] : undefined;
  const free: Array<[Run, number]> = [[[q.x, on[0][0]], HANG.out], [[on[on.length - 1][1], x1], HANG.out], ...on.slice(1).map((r, i): [Run, number] => [[on[i][1], r[0]], HANG.span])];
  return free.filter(([r, most]) => r[1] - r[0] > most).sort((a, b) => b[0][1] - b[0][0] - a[0][1] + a[0][0])[0]?.[0];
}
/** everything that may not float and is held by nothing, or only by stone too thin for it; the largest first. (A creeper may hang from a slab that floats) */
export function hanging(all: readonly Box[]): Hang[] {
  const held = reach(all, true), touched = reach(all, false);
  return all.map((q) => ({ q, over: held.has(q) ? overAir(q, all) : undefined })).filter(({ q, over }) => q.look && (over || !held.has(q)) && !(q.look === 'vine' && all.some((b) => b !== q && b.holds && touch(b, q)))).map(({ q, over }) => {
    const below = all.filter((b) => b !== q && b.y >= q.y + q.h - HANG.near && lap(q.x, q.x + q.w, b.x, b.x + b.w) > 4).sort((a, b) => a.y - b.y)[0];
    return { id: q.id, name: q.name, look: q.look!, x: Math.round(q.x), y: Math.round(q.y), w: Math.round(q.w), h: Math.round(q.h), ...(over ? { over: [Math.round(over[0]), Math.round(over[1])] as const } : touched.has(q) ? { thin: true as const } : {}), gap: below ? Math.round(below.y - q.y - q.h) : Infinity, under: below?.name ?? 'nothing' };
  }).sort((a, b) => b.w * b.h - a.w * a.h);
}
/** a platform's own box. `runsOn`: the ground's painter draws its soil on down out of sight; `foot`: the world's lowest px */
export function boxOf(p: Platform, foot: number, runsOn = false): Box | null {
  if (p.broken || p.art === 'hidden') return null;
  // (it goes down out of sight, or up: the world's top is y 0 and the view never goes past it. A 'gate' is an arch painted with its two legs, courtStone.ts)
  const moves = p.type !== 'solid' && p.type !== 'fragile', deep = runsOn || p.y + p.height >= foot - 60, up = p.y <= 0 && p.height > 200;
  const name = p.type === 'fragile' ? 'tile' : moves ? `${p.type} piece` : p.stone ? `${p.stone} stone` : p.art ? `${p.art} block` : p.style ?? 'block';
  return { id: String(p.id), x: p.x, y: p.y, w: p.width, h: p.height, holds: !moves && p.type !== 'fragile', ...(deep ? { held: 'ground' } : up ? { held: 'the world\'s top' } : p.stone === 'gate' ? { held: 'its own legs' } : {}), name, ...(moves || p.type === 'fragile' ? {} : { look: lookOf(p.width, p.height) }) };
}
interface Rows {
  platforms: Platform[];
  houses?: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number; legs: readonly number[]; foot: number; deep?: true }>;
  words?: ReadonlyArray<{ word: string; x: number; y: number }>;
  heads?: ReadonlyArray<{ house: { left: number; right: number; top: number; lip: { y: number } } }>;
  ways?: ReadonlyArray<{ x0: number; x1: number; top: number; foot: number }>;
  golemHalls?: ReadonlyArray<{ x: number; y: number; walls: ReadonlyArray<readonly [number, number, number, number]> }>;
  dug?: ReadonlyArray<{ x0: number; y: number; rows: readonly string[] }>;
  vines?: ReadonlyArray<{ id: number; x: number; topY: number; bottomY: number }>;
  wallWater?: ReadonlyArray<{ x0: number; x1: number; top: number; bottom: number; stone?: readonly [number, number] }>;
  exitTotemX?: number; exitTotemY?: number;
  rollers?: ReadonlyArray<{ ids?: Readonly<Record<string, number>>; gateId?: number }>;
}
/** all of a stage as it is laid. `runsOn`: the platforms whose soil goes on down (hangcheck.ts asks the painter). A room that one piece paints whole (7-4's house, 7-8's tower, 7-9's halls) holds what lies in it:
 *  its own walls and floors are the piece's, and a box says nothing of how they are drawn */
export function boxesOf(st: Rows, runsOn: ReadonlySet<number>, column: (v: never) => boolean = () => false): { boxes: Box[]; rooms: string[] } {
  const foot = Math.max(0, ...st.platforms.map((p) => p.y + p.height)), rolls = new Set((st.rollers ?? []).flatMap((r) => [...Object.values(r.ids ?? {}), ...(r.gateId === undefined ? [] : [r.gateId])])), boxes: Box[] = [], rooms: string[] = [];
  for (const p of st.platforms) { const b = boxOf(p, foot, runsOn.has(p.id)); if (b) boxes.push(rolls.has(p.id) ? { ...b, look: undefined, holds: false } : b); }
  // (a stone let into the ground beside it goes down as far as that does: 7-6's sunk posts)
  for (const b of boxes) if (!b.held && b.holds && b.h >= HANG.heavy && boxes.some((g) => g.held === 'ground' && Math.abs(g.y + g.h - b.y - b.h) <= HANG.near && touch(g, b))) b.held = 'ground';
  const room = (name: string, x0: number, y0: number, x1: number, y1: number) => { rooms.push(name); boxes.push({ id: name, x: x0, y: y0, w: x1 - x0, h: y1 - y0, holds: true, held: 'a painted room', name }); };
  st.heads?.forEach((q, i) => room(`house ${i + 1}`, q.house.left, q.house.top, q.house.right, q.house.lip.y));
  st.ways?.forEach((q, i) => room(`tower ${i + 1}`, q.x0, q.top, q.x1, q.foot));
  st.golemHalls?.forEach((q, i) => { const W = q.walls; if (W.length) room(`hall ${i + 1}`, q.x + Math.min(...W.map((r) => r[0])), q.y + Math.min(...W.map((r) => r[1])), q.x + Math.max(...W.map((r) => r[2])), q.y + Math.max(...W.map((r) => r[3]))); });
  st.houses?.forEach((q, i) => {
    if (q.y1 > q.y0 + 1) boxes.push({ id: `building ${i + 1}`, x: q.x0, y: q.y0, w: q.x1 - q.x0, h: q.y1 - q.y0, holds: true, name: 'painted building', look: 'rock' });
    q.legs.forEach((x, k) => boxes.push({ id: `column ${i + 1}.${k + 1}`, x: x - 16, y: q.y1, w: 32, h: q.foot - q.y1, holds: true, ...(q.deep ? { held: 'a pit' } : {}), name: 'painted column', look: 'skinny' }));
  });
  // (a hall he digs is rock till he has dug it, 320 by 140 a square: dugHall.ts BAY)
  st.dug?.forEach((q, i) => { const w = 320 * Math.max(...q.rows.map((r) => r.length)); boxes.push({ id: `dug ${i + 1}`, x: q.x0, y: q.y, w, h: 140 * (q.rows.length - 1), holds: true, held: 'ground', name: 'rock to dig' }); });
  // (the way out stands on its floor and carries what lies on it: 7-1's word)
  if (st.exitTotemX !== undefined && st.exitTotemY !== undefined) boxes.push({ id: 'way out', x: st.exitTotemX - 70, y: st.exitTotemY - 190, w: 140, h: 190, holds: true, name: 'the way out' });
  // (the old wall behind a stair and its water, wallWater.ts: what lies before it is let into it; it has to stand itself)
  st.wallWater?.forEach((q, i) => { if (q.stone) boxes.push({ id: `old wall ${i + 1}`, x: q.x0 - q.stone[0], y: q.top, w: q.x1 - q.x0 + q.stone[0] + q.stone[1], h: q.bottom - q.top, holds: true, name: 'the old wall behind', look: 'rock' }); });
  // (a way up: a stone column from top to foot, climbStone.ts, or a creeper that hangs by its top, thrown over the end of a slab up to a hand beside it (7-7). A stage without one box of its own has them drawn by its piece)
  if (boxes.some((b) => b.look && b.held !== 'ground')) st.vines?.forEach((q) => { const c = column(q as never); boxes.push({ id: `vine ${q.id}`, x: q.x - (c ? 20 : 30), y: q.topY, w: c ? 40 : 60, h: c ? q.bottomY - q.topY : Math.min(24, q.bottomY - q.topY), holds: c, name: c ? `vine ${q.id}'s column` : `vine ${q.id}'s top`, look: c ? 'skinny' : 'vine' }); });
  // (a slab with a word: as wide as its letters, litWordArt.ts, near enough)
  // (on a gate's lintel it is part of the gate, whatever step the gate stands on: 7-5's stands on one that floats, as a step may)
  st.words?.forEach((q) => { const w = 46 * q.word.length + 52, gate = st.exitTotemX !== undefined && st.exitTotemY !== undefined && Math.abs(q.x - st.exitTotemX) < 20 && q.y > st.exitTotemY - 200 && q.y < st.exitTotemY; boxes.push({ id: `word ${q.word}`, x: q.x - w / 2, y: q.y - 45, w, h: 90, holds: false, ...(gate ? { held: 'the way out' } : {}), name: `the slab ${q.word}`, look: 'slab of a word' }); });
  return { boxes, rooms };
}
