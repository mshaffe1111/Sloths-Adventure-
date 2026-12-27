/**
 * A ROOM WITH EDGES AS A MAP (ENG-W6HERD; brinkHarness.ts BrinkRoom): every place he can stand while its stones lie so, a cell each, and how he gets from one to the next:
 * walk, hop (he jumps 97 px: up one stone, out of one hole, over one hole; never over both), drop, or a vine. For the hand (tools/difficulty/brinkHand.ts), for the level check (sleeperView.ts) and for the question no solver of the
 * stones asks: is there an arrangement in which HE is stuck?
 */
import type { BrinkRoom } from './direct/brinkLay.ts';

export interface Lain { mid: number; up: number; size: number }
export interface Spot { x: number; up: number }
export interface Step { to: Spot; how: 'walk' | 'hop' | 'drop' | 'vine'; vine?: number }
export interface RoomMap { spots: Spot[]; next: Map<Spot, Step[]> }
const CELL = 80, TALL = 90, RISE = 92;
/** `open`: the wall at its far end is down */
export function roomMap(room: BrinkRoom, stones: readonly Lain[], open = false): RoomMap {
  // what is solid over a column: [bottom, top]
  const walls = (x: number): Array<[number, number]> => [
    ...(x < 0 ? [[-9999, room.enter] as [number, number]] : x > room.w ? [[-9999, room.out] as [number, number]] : []),
    ...room.floors.filter((f) => x > f[0] && x < f[1]).map((f) => [f[3] ? f[2] - f[3] : -9999, f[2]] as [number, number]),
    ...stones.filter((s) => Math.abs(s.mid - x) < CELL / 2).map((s) => [s.up, s.up + s.size] as [number, number]),
  ];
  const slope = (x: number) => { const s = room.slope; return s && x > s[0] && x < s[1] ? s[2] + ((s[3] - s[2]) * (x - s[0])) / (s[1] - s[0]) : undefined; };
  const cols: number[] = []; for (let x = -CELL / 2; x < room.w + (open ? CELL : 0); x += CELL) cols.push(x);
  const all = new Map(cols.map((x) => { const w = walls(x), y = slope(x); if (y !== undefined) w.push([-9999, y]); return [x, w]; }));
  /** nothing solid in this column between these heights */
  const free = (x: number, lo: number, hi: number) => (all.get(x) ?? []).every(([a, b]) => b <= lo + 0.5 || a >= hi - 0.5);
  const spots = cols.flatMap((x) => all.get(x)!.map(([, top]) => ({ x, up: top })).filter((s, i, v) => free(x, s.up, s.up + TALL) && v.findIndex((q) => q.up === s.up) === i));
  const next = new Map<Spot, Step[]>(spots.map((s) => [s, []]));
  for (const a of spots) for (const b of spots) {
    if (a === b) continue;
    const d = Math.abs(b.x - a.x) / CELL, rise = b.up - a.up, out = next.get(a)!, mid = (a.x + b.x) / 2;
    if (d === 1) {
      if (Math.abs(rise) <= 30) out.push({ to: b, how: 'walk' });
      else if (rise > 0 && rise <= RISE) { if (free(a.x, a.up, a.up + rise + TALL)) out.push({ to: b, how: 'hop' }); }
      else if (rise < 0 && free(b.x, b.up, a.up + TALL)) out.push({ to: b, how: 'drop' });
    } else if (d === 2 && Math.abs(rise) <= RISE && Math.min(rise, 0) > -30 && free(mid, a.up, a.up + 97 + TALL) && free(a.x, a.up, a.up + 97 + TALL) && free(b.x, b.up, Math.max(a.up, b.up) + TALL)) out.push({ to: b, how: 'hop' });
    for (const [x, ledge, bottom] of room.vines ?? []) {
      // (up it, off any floor it hangs over, and off its top on to the ledge beside it or the back of a stone there)
      const top = ledge + 84, on = Math.abs(a.x - x) <= CELL / 2 + 1 && a.up >= bottom - 30 && a.up < ledge - 60, col = cols.find((c) => Math.abs(c - x) <= CELL / 2)!;
      if (on && b.up >= ledge && b.up <= top && Math.abs(b.x - x) <= CELL && b.x !== col && free(col, a.up, top)) out.push({ to: b, how: 'vine', vine: x });
    }
  }
  return { spots, next };
}
export function route(m: RoomMap, a: Spot, b: Spot): Step[] | undefined {
  const from = new Map<Spot, { by: Spot; step: Step } | null>([[a, null]]), q = [a];
  for (let at = q.shift(); at; at = q.shift()) {
    if (at === b) { const out: Step[] = []; for (let c: Spot = b; from.get(c); c = from.get(c)!.by) out.unshift(from.get(c)!.step); return out; }
    for (const s of m.next.get(at)!) if (!from.has(s.to)) { from.set(s.to, { by: at, step: s }); q.push(s.to); }
  }
  return undefined;
}
export const lain = (v: readonly Lain[], little: number) => v.map((s, i) => `${i === little ? 'L' : 'S'}${s.mid},${s.up}`).sort().join(' ');
/** stone `i` pushed one cell on: where it lies then, whether that spoils the room (undone), or is the little one home; undefined: it can't move */
export function pushed(room: BrinkRoom, stones: readonly Lain[], i: number, d: number, turned = false): { stones: Lain[]; undone: boolean; won: boolean } | undefined {
  const z = stones[i], to = z.mid + d * CELL, others = stones.filter((_, n) => n !== i), little = room.stones.findIndex((s) => s.little);
  if (to < 0 || to > room.w || others.some((o) => o.mid === z.mid && Math.abs(o.up - z.up - z.size) < 3)) return undefined;
  const there = [...room.floors.filter((f) => to > f[0] && to < f[1]).map((f) => [f[3] ? f[2] - f[3] : -9999, f[2]]), ...others.filter((o) => o.mid === to).map((o) => [o.up, o.up + o.size])];
  if (there.some(([a, b]) => b > z.up + 3 && a < z.up + z.size - 3)) return undefined;
  const up = Math.max(...there.map(([, b]) => b).filter((b) => b <= z.up + 3)), next = stones.map((o, n) => (n === i ? { ...o, mid: to, up } : o)), won = i === little && to === room.hollow[0] && up === room.hollow[1];
  // (where it runs by itself it rolls on till it falls, or something stops it)
  if (room.runs && !won && up === z.up) { const on = pushed(room, next, i, d, turned) ?? (!turned && (to + d * CELL < 0 || to + d * CELL > room.w) ? pushed(room, next, i, -d, true) : undefined); if (on) return on; }
  return { stones: next, won, undone: !won && !!room.keeps && !room.keeps.includes(lain(next, little)) };
}
type State = { stones: Lain[]; him: Spot };
/** the first way through a room: how its stones lie after each push, the last with the little one home; undefined: there is none. He starts at `him` (unset: in its door) */
export function through(room: BrinkRoom, him: Spot = { x: -CELL / 2, up: room.enter }): Lain[][] | undefined {
  const little = room.stones.findIndex((s) => s.little), key = (q: State) => `${lain(q.stones, little)} | ${q.him.x},${q.him.up}`, start: State = { stones: room.stones.map(({ mid, up, size }) => ({ mid, up, size })), him };
  const by = new Map<string, { from: State; push: boolean } | null>([[key(start), null]]), q = [start], maps = new Map<string, RoomMap>();
  const add = (to: State, from: State, push: boolean) => { const k = key(to); if (!by.has(k)) { by.set(k, { from, push }); q.push(to); } };
  for (let s = q.shift(); s; s = q.shift()) {
    const k = lain(s.stones, little), m = maps.get(k) ?? roomMap(room, s.stones), at = m.spots.find((z) => z.x === s.him.x && z.up === s.him.up); maps.set(k, m);
    if (!at) continue;
    for (const step of m.next.get(at)!) add({ stones: s.stones, him: step.to }, s, false);
    for (const [i, z] of s.stones.entries()) for (const d of [1, -1]) {
      const p = at.up === z.up && at.x === z.mid - d * CELL ? pushed(room, s.stones, i, d) : undefined;
      if (!p || p.undone) continue;
      if (p.won) { const out = [p.stones]; for (let c: State = s, b = by.get(key(c)); ; c = b.from, b = by.get(key(c))) { if (!b) { out.unshift(c.stones); return out; } if (b.push) out.unshift(c.stones); } }
      add({ stones: p.stones, him: { x: z.mid, up: at.up } }, s, true);
    }
  }
  return undefined;
}
export interface Stuck { /** the stones, and where he stands */ at: string; /** he can walk out by the door he came in, and have the room again */ door: boolean }
/**
 * EVERY arrangement `keeps` allows, with him in every place he can come to in it: can it still be done from there? What it returns is where he is stuck. (A push that leaves
 * `keeps` is undone, so it is none.) The slope room has no such question: one stone, one way.
 */
export function stuckIn(room: BrinkRoom): { seen: number; stuck: Stuck[] } {
  const little = room.stones.findIndex((s) => s.little);
  const say = (v: readonly Lain[]) => lain(v, little), key = (q: State) => `${say(q.stones)} | he ${q.him.x},${q.him.up}`;
  const start: State = { stones: room.stones.map((s) => ({ mid: s.mid, up: s.up, size: s.size })), him: { x: -CELL / 2, up: room.enter } };
  const seen = new Map<string, State>([[key(start), start]]), back = new Map<string, string[]>(), won: string[] = [], q = [start], WON = 'won';
  const add = (from: string, to: State | null) => {
    const k = to ? key(to) : WON; back.set(k, [...(back.get(k) ?? []), from]);
    if (!to) { if (!won.length) won.push(WON); } else if (!seen.has(k)) { seen.set(k, to); q.push(to); }
  };
  for (let s = q.shift(); s; s = q.shift()) {
    const k = key(s), m = roomMap(room, s.stones), him = m.spots.find((z) => z.x === s.him.x && z.up === s.him.up);
    if (!him) continue;
    for (const step of m.next.get(him)!) add(k, { stones: s.stones, him: step.to });
    for (const [i, z] of s.stones.entries()) for (const d of [1, -1]) {
      if (him.up !== z.up || him.x !== z.mid - d * CELL) continue;
      const q = pushed(room, s.stones, i, d);
      if (!q || q.undone) continue;
      if (q.won) { add(k, null); continue; }
      const stones = q.stones;
      add(k, { stones, him: { x: z.mid, up: him.up } }); // (he has gone after it: where it lay)
    }
  }
  const good = new Set<string>(won), line = [...won]; for (let k = line.pop(); k; k = line.pop()) for (const f of back.get(k) ?? []) if (!good.has(f)) { good.add(f); line.push(f); }
  const stuck = [...seen].filter(([k]) => !good.has(k)).map(([k, s]) => { const m = roomMap(room, s.stones), a = m.spots.find((z) => z.x === s.him.x && z.up === s.him.up), door = m.spots.find((z) => z.x === -CELL / 2 && z.up === room.enter); return { at: k, door: !!(a && door && route(m, a, door)) }; });
  return { seen: seen.size, stuck };
}
