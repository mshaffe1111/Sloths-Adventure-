/**
 * tide — WATER TO A MARK (World 6, ENG-W6TIDE): a body of water that rises or sinks to a mark, and stays there, because HE did something: dug a plug
 * open, turned a wheel, climbed. Never on a clock. Near him or far away; he can swim it while it moves; it lifts what floats and sets it down again.
 *   marks     `from`, then each move's `to`: a height, or 'dry'. A move happens once, in the order written, and lasts through a fall
 *   gray      a tide may begin gray; a move `clear`s it from the top down. While it is gray it rises only as he climbs (`follows`), and rests when he does
 *   mud       a move may bring mud after him through the clear (openWater.ts MudRow, its own rules)
 *   floats    rafts, barrels, canoes, boats: floors that ride its top, and lie where they lay when it has gone
 * It is laid as one of the stage's open waters (openWater.ts), standing at its highest mark; pieces/tidePiece.ts moves that row and nothing in the water's
 * own files knows. Rules here, drawing in tideArt.ts. No stage id, world number or x of its own.
 */
import type { GeneratedStage } from './stageGenerator.ts';
import { MUD_MAX, OPEN_FEEL, WAY_OUT, waysOut, type MudRow, type OpenWaterRow } from './openWater.ts';
import { SWIM, SWIM_BODY } from './swim.ts';
import type { Platform } from './types.ts';
import type { StiltDecor } from './w6StiltArt.ts';

/** what he did: dug this plug open (another piece's `host.moment('open:<id>')`), turned this wheel, turned `n` of these wheels, or stood, hung or climbed over `above` between two x */
export type TideWhen =
  | { open: string; /** where he stands as it opens (feet), for the check and the bots */ at: { x: number; floor: number } }
  | { wheel: string }
  | { wheels: readonly string[]; n: number }
  | { above: number; x0: number; x1: number };

export interface TideMove {
  when: TideWhen;
  /** the mark it goes to: the water's top, or 'dry'. Unset: it stays (a move that only clears it, or brings the mud) */
  to?: number | 'dry';
  /** px/s, TIDE.speed unset; a long way goes faster by itself, so nobody waits over TIDE.longest s */
  speed?: number;
  /** a gray one goes clear from its top down to this y ('bed': all of it) */
  clear?: number | 'bed';
  /** the gray comes after him through it from here on (openWater.ts) */
  mud?: MudRow;
  /** where a lost life puts him from now on: needed when his flags so far go under */
  back?: { x: number; floor: number };
  /** he cannot see it from where he does it: the picture goes there once (its middle), sees it begin, and comes back (lookAlong.ts). A wheel has its own pipe for that */
  shows?: { x: number; y: number };
  /** where it pours in, for the eye: the hole he dug. `carries`: and it takes HIM along, if he stands within TIDE.sweeps.near of it: this far from `x` on its side, in
   *  TIDE.sweeps.secs, whatever his thumb does; then he is his own again (6-4: a child who does not turn round sees water, not the rock he dug in) */
  gush?: { x: number; y: number; dir: -1 | 1; carries?: number };
}
export type FloatKind = 'raft' | 'barrel' | 'canoe' | 'boat';
export interface TideFloat { kind: FloatKind; /** its left end */ x: number; w: number; /** the floor it lies on when no water is under it */ on: number }
/** A MAST that lies along the ground while the water is out, a floor to walk on, and stands up on its foot as it comes: its nest is a floor then, `long` px over the foot */
export interface MastRow { /** its foot */ x: number; floor: number; long: number; /** the way its head lies from the foot */ lies: -1 | 1; /** its nest, across */ w: number; /** the water's top as it begins to stand; unset, just over its foot. Lower, where a float lies under it and would come up into it */ wakes?: number }
export interface TideRow {
  id: string;
  x0: number;
  x1: number;
  /** its deepest floor */
  bed: number;
  /** where its top stands as the level starts */
  from: number | 'dry';
  /** it begins gray */
  gray?: true;
  moves: readonly TideMove[];
  /** its gray rises when he has climbed higher, this far under the highest he has stood or held, never over `top`; it rests when he rests */
  follows?: { gap: number; top: number };
  floats?: readonly TideFloat[];
  masts?: readonly MastRow[];
  petals?: ReadonlyArray<readonly [number, number]>;
  dress?: readonly StiltDecor[];
  fish?: number;
}
/** a stage's tide: the row, which of its open waters it is, and its floats' floors (platform ids, in the row's order) */
export interface TideLaid extends TideRow { water: number; floatIds: number[]; /** its masts' floors: lying, and the nest */ mastIds?: Array<[number, number]> }

export const TIDE = {
  /** the pour that carries him (TideMove.gush `carries`): he stands this near to it (px), and it has him this long (s) */
  sweeps: { near: 320, secs: 1.2 },
  /** how fast it moves (px/s), and the most; no move takes longer than this (s); it sets off and stops over this long (s) */
  speed: 130, most: 210, longest: 5, ease: 0.45,
  /** gray going clear: how fast the clear comes down (px/s), and how deep it must be to swim in (px) */
  clears: 170, swims: 150,
  /** its first `swims` px go clear this fast (px/s): one who leaps in the moment it clears lands in clear water */
  clearsFirst: 700,
  /** gray that follows him up: how fast at the most (px/s), and the least it stays under him (px; Easy this much more) */
  follow: 80, gap: 300, easyGap: 90,
  /** he fell back or was put back, and it stands nearer under him than this part of its gap: it goes down with him to the whole gap, this fast (px/s) */
  near: 0.5, sinks: 260,
  /** it never comes nearer to the flag he goes back to than this (px) */
  flag: 90,
} as const;
/** the picture's way to a move that `shows`: there, on it, and home (s); 2.5 in all (the lead: it never keeps his hands from him for long) */
export const TIDE_LOOK = { go: 0.6, hold: 1.4, back: 0.5 } as const;
/** where its row stands while it is dry: far under everything */
export const DRY = 100000;
/** a float: how high its deck stands off what it lies on, and off the water afloat (px); `h`: how far down its side goes, for a swimmer to come up against (SIDE) */
export const FLOATS: Record<FloatKind, { h: number; lies: number; free: number; least: number }> = {
  raft: { h: 50, lies: 28, free: 16, least: 110 },
  barrel: { h: 68, lies: 58, free: 34, least: 66 },
  canoe: { h: 56, lies: 40, free: 22, least: 150 },
  boat: { h: 72, lies: 66, free: 38, least: 180 },
};
/** a side he climbs out by goes this far down under the water's top at the least (px): one who comes a hand's breadth deeper swims in under a shallower one, and is held down by it instead of climbing it */
export const SIDE = 16;
/** the tops he can climb out onto at a mark: openWater.ts waysOut, their sides deep enough to stop him */
export const climbsOut = (r: OpenWaterRow, platforms: readonly Platform[]): Platform[] => waysOut(r, platforms).filter((p) => p.y + p.height >= r.y + SIDE);

/** a mast: how thick it lies and its nest is (px); it begins to stand with this much water over its foot, and stands once the water has come this much higher; its length, its nest */
export const MAST = { thick: 34, nest: 26, from: 24, swing: 126, long: [160, 520], w: [96, 200], /** its nest is this far over the water at the most, unless a hop from something reaches it */ leap: 130 } as const;
/** how far up a mast stands with the water's top at y: 0 it lies, 1 it stands */
export const mastUp = (m: MastRow, y: number): number => Math.max(0, Math.min(1, ((m.wakes ?? m.floor - MAST.from) - y) / MAST.swing));
/** how far round it has swung (radians: 0 it lies): it sets off and stops heavily */
export const mastTurn = (up: number): number => (Math.PI / 2) * up * up * (3 - 2 * up);
/** its two floors */
export const mastFloors = (m: MastRow): { lying: { x: number; y: number; width: number; height: number }; nest: { x: number; y: number; width: number; height: number } } => ({
  lying: { x: m.lies > 0 ? m.x : m.x - m.long, y: m.floor - MAST.thick, width: m.long, height: MAST.thick },
  nest: { x: m.x - m.w / 2, y: m.floor - m.long, width: m.w, height: MAST.nest },
});

/** the moment a wheel is turned (what a tide and a line may wait on), and a plug is dug open: the one word shared with the soft mud */
export const wheelTurned = (id: string): string => `wheel:${id}`;
export const isOpen = (id: string): string => `open:${id}`;
/** a move sets off; and it has come to rest */
export const tideMoves = (id: string, k: number): string => `tide:${id}:${k}`;
export const tideRests = (id: string, k: number): string => `tide:${id}:${k}:rest`;
const climbed = (id: string, k: number): string => `tide:${id}:${k}:climbed`;
/** every moment the tides of some beats can bring, for a line that waits on one (direct/lay.ts MOMENT_NAMERS) */
export const tideMomentNames = (rows: readonly TideRow[]): string[] => rows.flatMap((r) => r.moves.flatMap((m, k) => [tideMoves(r.id, k), tideRests(r.id, k), ...('open' in m.when ? [isOpen(m.when.open)] : [])]));

/** has what move `k` waits on been done? `had`: the stage's moments; an `above` is one of the tide's own, noted by the piece */
export function whenDone(id: string, k: number, w: TideWhen, had: (name: string) => boolean): boolean {
  if ('open' in w) return had(isOpen(w.open));
  if ('wheel' in w) return had(wheelTurned(w.wheel));
  if ('wheels' in w) return w.wheels.filter((q) => had(wheelTurned(q))).length >= w.n;
  return had(climbed(id, k));
}
export const climbedName = climbed;

/** the row's top at its highest mark: where the stage's open water is laid */
export function topMark(r: TideRow): number {
  const ys = [r.from, ...r.moves.map((m) => m.to), r.follows?.top].filter((y): y is number => typeof y === 'number');
  if (!ys.length) throw new Error(`tide '${r.id}' never has any water in it`);
  return Math.min(...ys);
}
/** and at its lowest: its bed's own depth when it goes dry */
export const lowMark = (r: TideRow): number => Math.max(...[r.from, ...r.moves.map((m) => m.to)].flatMap((y) => (y === undefined ? [] : [y === 'dry' ? r.bed : y])));
/** the open water it is laid as */
export const rowOf = (r: TideRow): OpenWaterRow => ({
  kind: r.gray && !r.moves.some((m) => m.clear !== undefined) ? 'gray' : 'clear', x0: r.x0, x1: r.x1, y: topMark(r), bed: r.bed, fish: r.fish ?? 0,
  ...(r.petals ? { petals: r.petals } : {}), ...(r.dress ? { dress: r.dress } : {}),
});
/** a float's deck with the water's top at y */
export const deckAt = (f: TideFloat, y: number): number => Math.min(f.on - FLOATS[f.kind].lies, y - FLOATS[f.kind].free);

/** A PUDDLE in a tide's own stretch: gray, all of it inside. It costs while the water is out; once the water's top is over it, it is gone. The top and a mark lie this far apart (px) */
export const PUDDLE = 40;
export const isPuddle = (q: Pick<OpenWaterRow, 'kind' | 'x0' | 'x1'>, r: Pick<TideRow, 'x0' | 'x1'>): boolean => q.kind === 'gray' && q.x0 >= r.x0 && q.x1 <= r.x1;
/** mud that starts in the middle of a water starts this far behind the point that wakes it (px): out of the picture, whichever way the phone is held */
export const MUD_BEHIND = 560;

/** how a tide stands once its first `n` moves are done */
export interface TideMark { y: number; gray: boolean; /** clear down to here */ clear: number; mud?: MudRow }
export function markAfter(r: TideRow, n: number): TideMark {
  const s: TideMark = { y: r.from === 'dry' ? DRY : r.from, gray: !!r.gray, clear: r.gray ? -Infinity : r.bed };
  for (const m of r.moves.slice(0, n)) {
    if (m.to !== undefined) s.y = m.to === 'dry' ? DRY : m.to;
    if (m.clear !== undefined) { s.clear = m.clear === 'bed' ? r.bed : m.clear; s.gray = false; }
    if (m.mud) s.mud = m.mud;
  }
  return s;
}
/** how fast a move goes over `d` px */
export const speedOf = (m: TideMove, d: number): number => Math.min(TIDE.most, Math.max(m.speed ?? TIDE.speed, d / (TIDE.longest - TIDE.ease)));

/** the stage as it stands after some moments (`had`): each tide's water at its mark, its floats on it. For the check, the bots and the tests */
export function stageAt<S extends Pick<GeneratedStage, 'platforms' | 'openWater' | 'tides' | 'thorns'>>(stage: S, had: (name: string) => boolean): S {
  if (!stage.tides?.length && !stage.thorns?.length) return stage;
  const water: OpenWaterRow[] = [], floats = new Map<number, number>(), masts = new Map<number, boolean>(), gone: Array<{ x0: number; x1: number; y: number }> = [], dry: TideLaid[] = [];
  const now = (t: TideLaid): TideMark => { let n = 0; while (n < t.moves.length && whenDone(t.id, n, t.moves[n].when, had)) n++; return markAfter(t, n); };
  stage.openWater?.forEach((w, i) => {
    const t = stage.tides?.find((q) => q.water === i);
    if (!t) {
      // (a puddle under a tide's top is gone; one that lies there is no floor to walk on)
      const over = stage.tides?.find((q) => isPuddle(w, q));
      if (over && now(over).y <= w.y) return;
      if (over) gone.push({ x0: w.x0, x1: w.x1, y: w.y });
      water.push(w);
      return;
    }
    const s = now(t), row = rowOf(t);
    t.floats?.forEach((f, k) => floats.set(t.floatIds[k], deckAt(f, s.y)));
    t.masts?.forEach((m, k) => { const u = mastUp(m, s.y); masts.set(t.mastIds![k][0], u > 0); masts.set(t.mastIds![k][1], u < 1); });
    if (s.y === DRY) { dry.push(t); return; }
    if (s.gray) gone.push({ x0: t.x0, x1: t.x1, y: s.y });
    water.push({ ...row, kind: s.gray ? 'gray' : 'clear', y: s.y, bed: Math.min(t.bed, s.clear), ...(s.mud ? { mud: s.mud } : {}) });
  });
  return {
    ...stage, openWater: water, tides: undefined,
    platforms: stage.platforms.filter((p) => !stage.thorns?.some((h) => Math.abs(p.y - h.floor) < 2 && p.x < h.x1 && p.x + p.width > h.x0)).filter((p) => !gone.some((g) => p.y > g.y && p.x >= g.x0 - 1 && p.x + p.width <= g.x1 + 1)).map((p) => {
      const y = floats.get(p.id);
      if (y !== undefined) return { ...p, y };
      if (masts.has(p.id)) return { ...p, broken: masts.get(p.id) };
      return p.bed && dry.some((t) => p.x < t.x1 && p.x + p.width > t.x0) ? { ...p, bed: undefined } : p;
    }),
  };
}

// ───────────── the check, in words
const CELL = 20;
/** the water he can swim to at a mark: a grid over it, each cell the number of its room (0: solid, or too tight for him) */
export function swimRooms(r: Pick<TideRow, 'x0' | 'x1'>, y: number, bed: number, platforms: readonly Platform[]): { cols: number; rows: number; room: Int16Array; n: number; at: (c: number, k: number) => [number, number] } {
  const cols = Math.max(1, Math.floor((r.x1 - r.x0) / CELL)), rows = Math.max(1, Math.floor((bed - y) / CELL)), room = new Int16Array(cols * rows).fill(-1);
  const at = (c: number, k: number): [number, number] => [r.x0 + (c + 0.5) * CELL, y + (k + 0.5) * CELL];
  const solid = platforms.filter((p) => p.type === 'solid' && !p.broken && p.x < r.x1 && p.x + p.width > r.x0 && p.y < bed && p.y + p.height > y - SWIM_BODY.up);
  // (a cell is where the middle of his body may be: he is 38 px across and 48 px tall, lying in it)
  const half = SWIM.half, up = (SWIM_BODY.up - SWIM_BODY.foot) / 2;
  for (let c = 0; c < cols; c++) for (let k = 0; k < rows; k++) {
    const [x, q] = at(c, k);
    if (solid.some((p) => x + half > p.x + 6 && x - half < p.x + p.width - 6 && q + up > p.y + 6 && q - up < p.y + p.height - 6)) room[c * rows + k] = 0;
  }
  let n = 0;
  for (let i = 0; i < room.length; i++) {
    if (room[i] !== -1) continue;
    n++;
    const todo = [i];
    room[i] = n;
    while (todo.length) {
      const j = todo.pop()!, c = Math.floor(j / rows), k = j % rows;
      for (const [dc, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = c + dc, b = k + dk;
        if (a < 0 || a >= cols || b < 0 || b >= rows || room[a * rows + b] !== -1) continue;
        room[a * rows + b] = n;
        todo.push(a * rows + b);
      }
    }
  }
  return { cols, rows, room, n, at };
}
/** from one of its tops he gets to the other by a hop or a drop: up no more than `up`, over a gap no wider than `gap` */
const HOP = { up: 100, gap: 110 } as const;
const hops = (a: Platform, b: Platform): boolean => a.y - b.y <= HOP.up && Math.max(b.x - a.x - a.width, a.x - b.x - b.width) <= HOP.gap;

/** what is wrong with a stage's tides, in words (direct/lay.ts throws them); [] when they are right. `platforms`: all laid, the floats too */
export function tideFaults(rows: readonly TideLaid[], platforms: readonly Platform[], flags: ReadonlyArray<{ x: number; y: number }>, wheels: readonly string[], easy: boolean, waters: readonly OpenWaterRow[] = [], world: { width: number; height: number } = { width: Infinity, height: Infinity }): string[] {
  const bad: string[] = [];
  // (soft mud holds nothing and shuts nothing: he digs it away)
  const mine = new Set(rows.flatMap((r) => [...r.floatIds, ...(r.mastIds ?? []).flat()])), still = platforms.filter((p) => !mine.has(p.id) && p.type === 'solid' && !p.broken && !p.mud);
  /** what floats, and the masts, with this tide's top at y; another tide's as they lie */
  const masts = new Set(rows.flatMap((r) => (r.mastIds ?? []).flat()));
  const moved = (r: TideLaid, y: number): Platform[] => [
    ...platforms.filter((p) => mine.has(p.id) && !masts.has(p.id)).map((p) => { const k = r.floatIds.indexOf(p.id); return k < 0 ? p : { ...p, y: deckAt(r.floats![k], y) }; }),
    ...(r.masts ?? []).flatMap((m, k) => { const u = mastUp(m, y), id = u === 0 ? r.mastIds![k][0] : u === 1 ? r.mastIds![k][1] : -1; return platforms.filter((p) => p.id === id).map((p) => ({ ...p, broken: false })); }),
  ];
  for (const [i, r] of rows.entries()) {
    const name = `tide '${r.id}'`;
    if (rows.findIndex((q) => q.id === r.id) !== i) bad.push(`${name}: its id is used twice`);
    // (a lit gray's pictures are baked for its depth: one that moves would bake them all again every frame, and keep each; REL-51)
    if (waters[r.water]?.lights?.length) bad.push(`${name} has lights on its own water: lay them on a water that stays`);
    if (!r.moves.length && !r.follows) bad.push(`${name} never moves: lay it as plain water`);
    if (typeof r.from === 'number' && r.from >= r.bed) bad.push(`${name} starts at ${r.from}, under its bed ${r.bed}: say 'dry'`);
    if (r.x0 < 0 || r.x1 > world.width || r.bed > world.height) bad.push(`${name} runs out of the world`);
    if ((r as { lights?: unknown }).lights) bad.push(`${name} has \`lights\`: a gray that moves would be baked anew every frame. Light on still water only`);
    if (!(r.x1 - r.x0 >= 240)) bad.push(`${name} is ${r.x1 - r.x0} px wide: 240 or more`);
    waters.forEach((q, j) => {
      if (j === r.water || q.x0 > r.x1 || q.x1 < r.x0) return;
      if (isPuddle(q, r)) {
        for (let n = 0; n <= r.moves.length; n++) { const s = markAfter(r, n); if (s.y !== DRY && Math.abs(s.y - q.y) < PUDDLE) bad.push(`${name} at its mark ${s.y} stands ${Math.round(Math.abs(s.y - q.y))} px from the top of the puddle at x ${q.x0}-${q.x1}: ${PUDDLE} or more over it, or under it, so it is plain which it is`); }
        if (r.gray) bad.push(`${name} is gray and has a puddle of gray in it at x ${q.x0}-${q.x1}: nobody could tell them apart`);
        return;
      }
      bad.push(`${name} meets the water at x ${q.x0}-${q.x1}: a bank between them, for its top moves and theirs does not (a gray puddle lying wholly in its stretch may stay: gone once the water is over it)`);
    });
    for (const [end, x] of [['left', r.x0 - 6], ['right', r.x1 + 6]] as const) if (x > 0 && x < world.width && !still.some((p) => p.x <= x && p.x + p.width >= x && p.y < topMark(r) && p.y + p.height > r.bed - 2)) bad.push(`${name} has nothing to hold it at its ${end} end, from its highest mark to its bed`);
    for (let x = r.x0 + 30; x < r.x1 - 30; x += 60) if (!still.some((p) => p.x <= x && p.x + p.width >= x && p.y <= r.bed + 1 && p.y > topMark(r) && p.y + p.height > r.bed)) { bad.push(`${name} has no bed at x ${x}`); break; }
    // ── what he does
    for (const [k, m] of r.moves.entries()) {
      const at = `${name}, move ${k + 1}`, w = m.when, was = markAfter(r, k), now = markAfter(r, k + 1);
      // (one that followed him up stands at the end of that by now, not where it began)
      if (r.follows && was.gray && was.y !== DRY) was.y = Math.min(was.y, r.follows.top);
      if ('wheel' in w && !wheels.includes(w.wheel)) bad.push(`${at} waits on wheel '${w.wheel}', which this level does not lay`);
      if ('wheels' in w) {
        for (const q of w.wheels) if (!wheels.includes(q)) bad.push(`${at} waits on wheel '${q}', which this level does not lay`);
        if (!(w.n >= 1 && w.n <= w.wheels.length)) bad.push(`${at} waits for ${w.n} of ${w.wheels.length} wheels`);
      }
      if (m.to === undefined && m.clear === undefined && !m.mud) bad.push(`${at} changes nothing`);
      if (m.gush?.carries !== undefined) { const to = m.gush.x + m.gush.dir * m.gush.carries; if (!(m.gush.carries > 0) || to < r.x0 + 40 || to > r.x1 - 40) bad.push(`${at}: its pour carries him to x ${Math.round(to)}: over 0 px, and inside its own water`); }
      if (typeof m.to === 'number' && m.to >= r.bed) bad.push(`${at}: its mark ${m.to} is under its bed ${r.bed}: say 'dry'`);
      if (typeof m.to === 'number' && typeof was.y === 'number' && Math.abs(m.to - was.y) < 40) bad.push(`${at} moves the water ${Math.abs(m.to - was.y)} px: under 40 nobody sees it`);
      const from = Math.min(was.y, r.bed), d = Math.abs(from - Math.min(now.y, r.bed));
      if (d / TIDE.most > TIDE.longest) bad.push(`${at} moves the water ${Math.round(d)} px: over ${TIDE.most * TIDE.longest} he waits more than ${TIDE.longest} s`);
      if (m.speed !== undefined && !(m.speed >= 60 && m.speed <= TIDE.most)) bad.push(`${at}: ${m.speed} px/s: 60 to ${TIDE.most}`);
      if (was.gray && m.to !== undefined && m.clear === undefined && Math.min(now.y, r.bed) < from) bad.push(`${at} raises gray water: gray rises only as he climbs (\`follows\`), or it could have him where he stands. Or \`clear\` it in the same move: it is clear before it stirs`);
      if (m.clear !== undefined && !was.gray && was.clear >= r.bed) bad.push(`${at} clears water that is clear`);
      if (typeof m.clear === 'number' && m.clear - now.y < TIDE.swims) bad.push(`${at} clears it ${Math.round(m.clear - now.y)} px deep: under ${TIDE.swims} he cannot swim in it`);
      if (m.shows && ('wheel' in w || 'wheels' in w)) bad.push(`${at} \`shows\` a place, and a wheel's own pipe shows it already: say it on the wheel`);
      if (m.shows && (m.shows.x < r.x0 || m.shows.x > r.x1)) bad.push(`${at} shows x ${m.shows.x}, which is not in its water`);
      if (now.y === DRY) { if (m.mud) bad.push(`${at}: mud in no water`); if (was.y === DRY && m.to !== undefined) bad.push(`${at}: it is dry already`); }
      // ── a flag under the water puts him back where he cannot stand
      if (m.back && !still.some((p) => Math.abs(p.y - m.back!.floor) < 2 && m.back!.x > p.x + 20 && m.back!.x < p.x + p.width - 20)) bad.push(`${at}: no floor under its \`back\` at x ${m.back.x}`);
      const later = r.moves.slice(k).map((_, j) => markAfter(r, k + 1 + j).y), high = Math.min(...later);
      if (m.back && m.back.x > r.x0 && m.back.x < r.x1 && m.back.floor > high) bad.push(`${at}: its \`back\` at x ${m.back.x} is under the water's mark ${high}`);
      const drowned = flags.find((f) => f.x > r.x0 && f.x < r.x1 && f.y > now.y + 8 && !(f.y > was.y + 8));
      if (drowned && !m.back) bad.push(`${at} puts the flag at x ${drowned.x} under water: give the move a \`back\`, a dry place he goes back to`);
    }
    if (r.follows) {
      const f = r.follows, gap = f.gap + (easy ? TIDE.easyGap : 0);
      if (!r.gray) bad.push(`${name} follows him and is not gray: clear water needs no such care, give it a mark`);
      if (r.from === 'dry') bad.push(`${name} follows him from 'dry': give it a height to start at`);
      if (f.gap < TIDE.gap) bad.push(`${name} follows ${f.gap} px under him: under ${TIDE.gap} a miss of one hold is a fall into it`);
      if (typeof r.from === 'number' && f.top >= r.from) bad.push(`${name} follows him to ${f.top}, no higher than it starts`);
      const first = r.moves.findIndex((m) => m.clear !== undefined);
      if (r.moves.some((m, k) => m.to !== undefined && (first < 0 || k < first))) bad.push(`${name} follows him and has a mark while it is gray: one or the other`);
      for (const q of still) if (typeof r.from === 'number' && q.height < 60 && q.x < r.x1 && q.x + q.width > r.x0 && q.y > r.from - TIDE.flag / 2 && q.y < r.from) bad.push(`${name} starts ${Math.round(r.from - q.y)} px under the ledge at x ${Math.round(q.x)}: ${TIDE.flag / 2} or more`);
      // (it never comes over the flag he goes back to: so what it can reach is up to the flags on his way up)
      const high = Math.min(...flags.filter((q) => q.x > r.x0 && q.x < r.x1).map((q) => q.y), Infinity);
      if (high !== Infinity && high + TIDE.flag > f.top + 1) bad.push(`${name} follows him to ${f.top}, but it stays ${TIDE.flag} px under his last flag, and the highest in it stands at ${high}: a flag higher up, or \`top\` ${high + TIDE.flag}`);
      if (gap > 700) bad.push(`${name} follows ${gap} px under him: over 700 a phone never shows it`);
    }
    // ── what floats
    for (const [k, f] of (r.floats ?? []).entries()) {
      const at = `${name}: the ${f.kind} at x ${f.x}`, F = FLOATS[f.kind], x1 = f.x + f.w;
      if (f.w < F.least) bad.push(`${at} is ${f.w} px wide: ${F.least} or more`);
      if (f.x < r.x0 + 6 || x1 > r.x1 - 6) bad.push(`${at} leaves its water`);
      if (!still.some((p) => Math.abs(p.y - f.on) < 2 && p.x <= f.x + 10 && p.x + p.width >= x1 - 10)) bad.push(`${at} lies on no floor at ${f.on}`);
      const high = deckAt(f, topMark(r)), low = f.on - F.lies;
      const roof = still.find((p) => p.x < x1 && p.x + p.width > f.x && p.y < low && p.y + p.height > high - 110);
      if (roof) bad.push(`${at} rises to ${Math.round(high)}, under the roof at x ${Math.round(roof.x)} (its underside ${Math.round(roof.y + roof.height)}): it would press him against it`);
      for (const q of r.floats!.slice(k + 1)) if (q.x < x1 && q.x + q.w > f.x) bad.push(`${at} and the ${q.kind} at x ${q.x} float into one another`);
    }
    // ── its masts
    for (const m of r.masts ?? []) {
      const at = `${name}: the mast at x ${m.x}`, { lying: l, nest: n } = mastFloors(m), x1 = l.x + l.width;
      if (!(m.long >= MAST.long[0] && m.long <= MAST.long[1])) bad.push(`${at} is ${m.long} px long: ${MAST.long[0]} to ${MAST.long[1]}`);
      if (!(m.w >= MAST.w[0] && m.w <= MAST.w[1])) bad.push(`${at}: its nest is ${m.w} px wide: ${MAST.w[0]} to ${MAST.w[1]}`);
      if (Math.min(l.x, n.x) < r.x0 || Math.max(x1, n.x + n.width) > r.x1) bad.push(`${at} leaves its water`);
      if (!still.some((p) => Math.abs(p.y - m.floor) < 2 && m.x > p.x + 4 && m.x < p.x + p.width - 4)) bad.push(`${at} has no floor under its foot at ${m.floor}`);
      const hit = still.find((p) => p.x < Math.max(x1, n.x + n.width) - 2 && p.x + p.width > Math.min(l.x, n.x) + 2 && p.y < l.y - 2 && p.y + p.height > n.y - 110 && (p.x < n.x + n.width || p.y > n.y - m.w / 2) && (p.x + p.width > n.x || p.y > n.y - m.w / 2));
      if (hit) bad.push(`${at} stands up through what is at x ${Math.round(hit.x)}, y ${Math.round(hit.y)}, or its nest has no room over it (110 px)`);
      if (m.wakes !== undefined && m.wakes < m.floor - MAST.from) bad.push(`${at} wakes at ${m.wakes}, later than of itself (${m.floor - MAST.from}): leave it out`);
      // (a float under it: clear of it dry, and the mast up and away before the water brings the float to it)
      for (const q of r.floats ?? []) {
        const near = m.lies > 0 ? q.x - m.x : m.x - q.x - q.w, far = near + q.w;
        if (far <= 0 || near >= m.long) continue;
        for (let y = r.bed; y > topMark(r); y -= 6) {
          const turn = mastTurn(mastUp(m, y)), d = Math.max(0, near);
          if (turn < 1.5 && d < m.long * Math.cos(turn) && deckAt(q, y) < m.floor - d * Math.tan(turn)) { bad.push(`${at} lies over the ${q.kind} at x ${q.x}, which comes up into it as the water stands at ${Math.round(y)}: \`wakes\` sooner (while the water stands lower: a greater y), or the ${q.kind} elsewhere`); break; }
        }
      }
      const marks = Array.from({ length: r.moves.length + 1 }, (_, k) => markAfter(r, k)), up = marks.map((s) => mastUp(m, s.y));
      up.forEach((u, k) => { if (u > 0 && u < 1) bad.push(`${at} stands half up at the mark ${marks[k].y}: it swings from ${m.wakes ?? m.floor - MAST.from} to ${(m.wakes ?? m.floor - MAST.from) - MAST.swing}, and a mark lies outside that`); });
      if (!up.includes(1)) bad.push(`${at} never stands: no mark is as high as ${(m.wakes ?? m.floor - MAST.from) - MAST.swing}`);
      up.forEach((u, k) => {
        if (u < 1) return;
        const over = marks[k].y - n.y, box = { x: n.x, width: n.width, y: n.y } as Platform;
        const from = [...still, ...platforms.filter((p) => r.floatIds.includes(p.id)).map((p) => ({ ...p, y: deckAt(r.floats![r.floatIds.indexOf(p.id)], marks[k].y) }))];
        if (over < 20) bad.push(`${at}: its nest stands ${Math.round(over)} px over the mark ${marks[k].y}: 20 or more`);
        else if (over > MAST.leap && !from.some((p) => p.y > n.y && hops(p, box))) bad.push(`${at}: its nest stands ${Math.round(over)} px over the mark ${marks[k].y}, over ${MAST.leap}, and nothing beside it is a hop away (${HOP.up} px up, ${HOP.gap} across)`);
      });
    }
    // ── at every mark: no water he cannot get out of
    for (let n = 0; n <= r.moves.length; n++) {
      const s = markAfter(r, n);
      if (s.y === DRY || s.gray) continue;
      const at = `${name} at its mark ${s.y}`, bed = Math.min(r.bed, s.clear), floats = moved(r, s.y);
      const all = [...still, ...floats], row = { ...rowOf(r), kind: 'clear' as const, y: s.y }, outs = climbsOut(row, all), g = swimRooms(r, s.y, bed, all);
      const deep = r.bed - s.y;
      if (deep < SWIM.minDepth) bad.push(`${at} is ${Math.round(deep)} px deep: under ${SWIM.minDepth} it is a wade, not a swim`);
      const ways = new Set<number>();
      for (const p of outs) for (const x of [p.x - SWIM.half - 4, p.x + p.width + SWIM.half + 4]) {
        // (the side of it he swims into: in the water, or the bank's own at the body's end)
        const c = Math.floor((x - r.x0) / CELL);
        for (const q of [c, c - 1, c + 1]) if (q >= 0 && q < g.cols) for (let k = 0; k < Math.min(3, g.rows); k++) { const v = g.room[q * g.rows + k]; if (v > 0) ways.add(v); }
      }
      for (let v = 1; v <= g.n; v++) {
        if (ways.has(v)) continue;
        const i0 = g.room.indexOf(v), size = g.room.reduce((a, q) => a + (q === v ? 1 : 0), 0);
        if (size < 6) continue;
        const thin = waysOut(row, all).find((p) => !outs.includes(p) && p.x < r.x1 && p.x + p.width > r.x0);
        const [x, y] = g.at(Math.floor(i0 / g.rows), i0 % g.rows), top = Array.from({ length: g.cols }, (_, c) => g.room[c * g.rows]).includes(v);
        bad.push(`${at}: ${top ? `no bank or float he can climb onto (none within ${SWIM.climbOut} px over the water)` : 'a room it fills to the roof, with no way out'} from x ${Math.round(x)}, y ${Math.round(y)}${thin ? `. (The one at x ${Math.round(thin.x)} goes only ${Math.round(thin.y + thin.height - s.y)} px down into the water: under ${SIDE} he swims under it)` : ''}`);
      }
      if (s.mud) {
        // (openWater.ts's own rules for mud, at this mark; the roots ahead of it are this mark's ways out)
        const v = s.mud.speed ?? 85, swim = (OPEN_FEEL.base + OPEN_FEEL.top) / 2, dir = s.mud.from === 'left' ? 1 : -1;
        if (v > swim * MUD_MAX) bad.push(`${at}: its mud comes at ${v} px/s, over ${Math.round(swim * MUD_MAX)}`);
        if (s.mud.at < r.x0 || s.mud.at > r.x1) bad.push(`${at}: its mud's point ${s.mud.at} is not in it`);
        if (s.mud.start !== undefined) {
          const back = (s.mud.at - s.mud.start) * dir;
          if (s.mud.start < r.x0 || s.mud.start > r.x1) bad.push(`${at}: its mud starts at x ${s.mud.start}, which is not in it`);
          else if (back < MUD_BEHIND) bad.push(`${at}: its mud starts ${Math.round(back)} px behind its point: ${MUD_BEHIND} or more, or he sees it come from nowhere`);
        }
        for (let x = s.mud.at; x > r.x0 && x < r.x1; x += dir * 40) {
          const d = Math.min(...outs.map((p) => (dir > 0 ? (p.x + p.width < x ? Infinity : Math.max(0, p.x - x)) : p.x > x ? Infinity : Math.max(0, x - p.x - p.width))));
          if (d > WAY_OUT) { bad.push(`${at}: at x ${Math.round(x)} the next way out ahead of the mud is ${Math.round(d)} px off, over ${WAY_OUT}`); break; }
        }
      }
    }
    // ── sinking: every floor it leaves him on has a way up
    for (let n = 0; n < r.moves.length; n++) {
      const was = markAfter(r, n), now = markAfter(r, n + 1);
      if (!(now.y > was.y) || was.gray) continue;
      const tops = [...still, ...moved(r, now.y)];
      const left = tops.filter((p) => p.x < r.x1 && p.x + p.width > r.x0 && p.y > was.y && p.y <= Math.min(now.y, r.bed + 1));
      // (out: a floor that was dry before, or the water still there)
      const out = new Set(tops.filter((p) => p.y <= was.y || (now.y < r.bed && p.y >= now.y - SWIM.climbOut && p.y < now.y + 40)));
      for (let more = true; more; ) { more = false; for (const p of left) if (!out.has(p) && [...out].some((q) => hops(p, q))) { out.add(p); more = true; } }
      const lost = left.find((p) => !out.has(p));
      if (lost) bad.push(`${name}, move ${n + 1} leaves him on the floor at x ${Math.round(lost.x)}, y ${Math.round(lost.y)}, with no way up (a hop of ${HOP.up} px, a gap of ${HOP.gap})`);
    }
  }
  return bad;
}
