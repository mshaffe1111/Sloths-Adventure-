/**
 * softMud — SOFT MUD he digs through (World 6; ENG-W6MUD): push against it and keep on, three scoops, a lump gone each time, then open.
 *   wall    fills a way from its floor to a roof (or is too high to jump): he walks into it, from either side
 *   mound   a heap on the floor: he walks into it, or hops over it
 *   plug    fills a hole in a floor: he stands on it and holds down
 * What is dug stays dug, after a fall too; only a new start of the level makes it whole. Letting go is always allowed and nothing is lost: the
 * scoop he was at waits for him. It never hurts. It tells itself by shape: round, wet, bubbling; nothing hard in the game is.
 * It may HOLD something: a petal (his at a touch, it shows in the mud), a spoon or a packed lunch (it hops out; he takes it), a very cross crab
 * (it walks off). A line, or another piece (the tide), waits on the moment `open:<id>` (mudOpen): it comes once and stays.
 * A level lays rows (direct/lay.ts Beat.digs). The rules here, the piece in pieces/mudPiece.ts, the pictures in mudArt.ts. No stage id,
 * world number or x of its own.
 */
import { DOUBLE_RISE, FORGIVE, JUMP_RISE, WALL_H } from './physics.ts';
import type { Platform } from './types.ts';

export type DigKind = 'wall' | 'mound' | 'plug';
export const DIG_HOLDS = ['petal', 'spoon', 'lunch', 'crab'] as const;
export type DigHolds = (typeof DIG_HOLDS)[number];

export interface DigRow {
  /** its name: what another piece or a line calls it by */
  id: string;
  kind: DigKind;
  x0: number;
  x1: number;
  /** its top, and its foot: the floor it stands on (a plug: its underside) */
  top: number;
  floor: number;
  holds?: DigHolds;
  /** the spoon he dug up goes here, on the table at the one chair, `top` px over that floor (0: on the floor): with it in his bag he comes by, and it hops over and
   *  lies there for good. He never took it: the place stays empty. It is only seen: nothing to take */
  lies?: { x: number; floor: number; top?: number };
  /** he digs under water too, swimming against it (a plug: swimming down on it). A level that needs this one shut once the sea is over it says so: then it bulges
   *  and bubbles under his push, and holds. On foot he digs it as any */
  stays?: true;
  /** a wall, once it is dug and wholly under clear water: the day's last light falls through its hole, a shaft leaning up out of it to this side (mudArt.ts HOLE_LIGHT) */
  light?: 'left' | 'right';
}
/** a row laid: its platform's id */
export interface Dig extends DigRow { plat: number }

/** scoops; one scoop's pushing (s, and Easy's) */
export const DIG = { lumps: 3, each: 0.42, easy: 0.34 } as const;
/** a wall and a mound: how thick (px); a plug: how wide, how deep */
export const DIG_THICK = [60, 180] as const, PLUG_WIDE = [76, 200] as const, PLUG_DEEP = [45, 150] as const;
/** a wall with no roof over it is this high at least: over his two jumps and the lip's hoist */
export const WALL_OVER = Math.ceil(DOUBLE_RISE + FORGIVE.normal.mantle + 12);
/** a mound is this high at the most: under his one jump */
export const MOUND_UNDER = Math.floor(JUMP_RISE - 8);
/** floor to stand on by each side it is dug from; between two of them; room under a plug, and the furthest it may drop him */
export const DIG_STAND = 50, DIG_APART = 60, PLUG_ROOM = 110, PLUG_DROP = 900;

/** does a swimmer find it here: he swims at (x, y), his nose `reach` ahead, thumb `steer`, `down` held; the box is its platform's. The way he pushes, or 0 */
export function swimPush(b: { x: number; y: number }, reach: number, steer: number, down: boolean, body: { up: number; foot: number }, box: { x: number; y: number; width: number; height: number }, plug: boolean): -1 | 0 | 1 | 2 {
  if (plug) return down && b.x > box.x - 12 && b.x < box.x + box.width + 12 && Math.abs(b.y - body.foot - box.y) < 5 ? 2 : 0;
  if (steer === 0 || b.y - body.foot <= box.y + 2 || b.y - body.up >= box.y + box.height - 2) return 0;
  const gap = steer > 0 ? box.x - (b.x + reach) : b.x - reach - (box.x + box.width);
  return gap > -6 && gap < 6 ? (steer > 0 ? 1 : -1) : 0;
}
/** a table's height at the most, for what lies on one (px) */
export const TABLE = 130;
/** the moment one is open, for a line that waits on it (direct/lay.ts Say.on); and the moment he has taken what it held */
export const mudOpen = (id: string): string => `open:${id}`;
/** the moment of its FIRST scoop: a line that says 'dig' is done then */
export const mudDigging = (id: string): string => `dug:${id}`;
export const mudFound = (id: string): string => `found:${id}`;
/** every moment these beats' rows publish */
export const mudMoments = (beats: ReadonlyArray<{ digs?: readonly DigRow[] }>): string[] =>
  beats.flatMap((b) => (b.digs ?? []).flatMap((d) => [mudDigging(d.id), mudOpen(d.id), ...(d.holds === 'spoon' || d.holds === 'lunch' ? [mudFound(d.id)] : [])]));

/** the platform a row is laid as: solid while it is shut */
export const digPlatform = (r: DigRow, id: number): Platform => ({ id, x: r.x0, y: r.top, width: r.x1 - r.x0, height: r.floor - r.top, type: 'solid', art: 'kit', mud: { push: 0 } });

/** what a scoop from that side leaves: the way he pushes (1 right, -1 left, 2 down) */
export function scooped(p: { x: number; y: number; width: number; height: number }, row: DigRow, push: -1 | 1 | 2): void {
  if (push === 2) { const d = (row.floor - row.top) / DIG.lumps; p.y += d; p.height -= d; return; }
  const d = (row.x1 - row.x0) / DIG.lumps;
  if (push === 1) p.x += d;
  p.width -= d;
}

/** how strongly the light stands in a dug hole now (0..1): none till the water's top is over the hole's, then in over this many px of it */
export const LIGHT_IN = 60;
export function holeLit(row: DigRow, left: number, water: ReadonlyArray<{ kind: string; x0: number; x1: number; y: number }>): { k: number; top: number } | null {
  if (!row.light || left > 0) return null;
  const w = water.find((q) => q.kind === 'clear' && q.x0 <= row.x0 && q.x1 >= row.x1 && q.y < row.top);
  return w ? { k: Math.min(1, (row.top - w.y) / LIGHT_IN), top: w.y } : null;
}

/** the stage with all its mud dug, for whoever asks where he can get to (levelCheck.ts): any heap can be dug, from either side, at any time, and never comes back */
export function mudDug<S extends { platforms: Platform[]; softMud?: readonly Dig[] }>(stage: S): S {
  return stage.softMud?.length ? { ...stage, platforms: stage.platforms.filter((p) => !p.mud), softMud: undefined } : stage;
}

/** the stage with these heaps dug and the others whole, for a way laid in legs (tools/inspect/tideWay.ts): on foot he may dig any he comes to, but once the
 *  water is in he swims only through what he has dug */
export function mudLeft<S extends { platforms: Platform[]; softMud?: readonly Dig[] }>(stage: S, dug: ReadonlySet<string>): S {
  if (!stage.softMud?.length) return stage;
  const gone = new Set(stage.softMud.filter((d) => dug.has(d.id)).map((d) => d.plat));
  return { ...stage, platforms: stage.platforms.filter((p) => !gone.has(p.id)) };
}
/** the heaps a way (his feet, in order) goes through: these he digs as he goes */
export function mudOnWay(rows: readonly DigRow[], pts: ReadonlyArray<{ x: number; y: number }>): string[] {
  return rows.filter((r) => pts.some((b, i) => {
    const a = pts[Math.max(0, i - 1)], lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    if (r.kind === 'plug') return hi > r.x0 && lo < r.x1 && y0 <= r.top + 6 && y1 >= r.floor - 6;
    // (his height as he passes its middle: over it he hopped)
    const m = (r.x0 + r.x1) / 2;
    if (!(lo <= m && hi >= m)) return false;
    const y = hi === lo ? b.y : a.y + ((b.y - a.y) * (m - a.x)) / (b.x - a.x);
    return y > r.top + 8 && y <= r.floor + 6;
  })).map((r) => r.id);
}

export interface MudWorld {
  platforms: readonly Platform[];
  /** where he can come back to: the start, the flags; and the way out */
  stands: ReadonlyArray<{ x: number; y: number; what: string }>;
  /** the open water's rows: a plug may drop him in one */
  water: ReadonlyArray<{ kind: string; x0: number; x1: number; y: number }>;
}
/** what is wrong with a level's mud, in words (direct/lay.ts throws them); [] when it is right */
export function mudFaults(rows: readonly DigRow[], w: MudWorld): string[] {
  const bad: string[] = [];
  const hard = w.platforms.filter((p) => p.type === 'solid' && !p.broken && !p.mud);
  /** is there hard floor at this height all the way from a to b */
  const floorAll = (a: number, b: number, y: number) => {
    let x = a;
    for (let n = 0; n < 40 && x < b - 0.5; n++) {
      const q = hard.filter((p) => Math.abs(p.y - y) < 1.5 && p.x <= x + 0.5 && p.x + p.width > x + 0.5).sort((c, d) => d.x + d.width - c.x - c.width)[0];
      if (!q) return false;
      x = q.x + q.width;
    }
    return x >= b - 0.5;
  };
  rows.forEach((r, i) => {
    const name = `the mud '${r.id}' (${r.kind}, x ${r.x0}-${r.x1})`, wide = r.x1 - r.x0, high = r.floor - r.top;
    if (!r.id) bad.push(`${name} has no id`);
    if (rows.findIndex((q) => q.id === r.id) < i) bad.push(`${name}: its id is used twice`);
    if (!(wide > 0 && high > 0)) { bad.push(`${name}: x1 is over x0, and its floor under its top`); return; }
    if (r.light !== undefined && (r.kind !== 'wall' || (r.light !== 'left' && r.light !== 'right'))) bad.push(`${name}: light '${r.light}': 'left' or 'right', and only in a wall's hole`);
    if (r.lies) {
      if (r.holds !== 'spoon') bad.push(`${name} holds no spoon to lie anywhere`);
      if (!hard.some((p) => r.lies!.x >= p.x + 20 && r.lies!.x <= p.x + p.width - 20 && Math.abs(p.y - r.lies!.floor) < 1.5)) bad.push(`${name}: its spoon lies at x ${r.lies.x}, on no firm floor at y ${r.lies.floor}`);
      if (!((r.lies.top ?? 0) >= 0 && (r.lies.top ?? 0) <= TABLE)) bad.push(`${name}: its table is ${r.lies.top} px high: 0 to ${TABLE}`);
    }
    if (r.holds !== undefined && !DIG_HOLDS.includes(r.holds)) bad.push(`${name} holds '${r.holds}': ${DIG_HOLDS.join(', ')}`);
    for (const p of hard) if (p.x < r.x1 - 1 && p.x + p.width > r.x0 + 1 && p.y < r.floor - 1.5 && p.y + p.height > r.top + 1.5) { bad.push(`${name} has something hard in it (at x ${Math.round(p.x)}, y ${Math.round(p.y)}): opened, it would still be shut`); break; }
    if (r.kind === 'plug') {
      if (!(wide >= PLUG_WIDE[0] && wide <= PLUG_WIDE[1])) bad.push(`${name} is ${wide} px wide: ${PLUG_WIDE[0]} to ${PLUG_WIDE[1]}`);
      if (!(high >= PLUG_DEEP[0] && high <= PLUG_DEEP[1])) bad.push(`${name} is ${high} px deep: ${PLUG_DEEP[0]} to ${PLUG_DEEP[1]}, or he could not hop out of it half dug`);
      if (!floorAll(r.x0 - DIG_STAND, r.x0, r.top) || !floorAll(r.x1, r.x1 + DIG_STAND, r.top)) bad.push(`${name}: the floor beside it is not level with its top, ${DIG_STAND} px on both sides`);
      // (what is under it, over its whole width: floor, or water he can be in)
      for (const x of [r.x0 + 12, (r.x0 + r.x1) / 2, r.x1 - 12]) {
        const under = hard.filter((p) => p.x <= x && p.x + p.width >= x && p.y >= r.floor - 1).map((p) => p.y), wet = w.water.filter((q) => q.x0 <= x && q.x1 >= x && q.y >= r.floor - 1);
        const y = Math.min(...under, ...wet.map((q) => q.y));
        if (!(y < Infinity)) { bad.push(`${name}: nothing under it at x ${Math.round(x)}: he would dig himself into a fall`); break; }
        if (wet.some((q) => q.y === y && q.kind === 'gray')) { bad.push(`${name}: gray water under it: he would dig himself into a heart lost`); break; }
        if (y - r.floor < PLUG_ROOM) { bad.push(`${name}: ${Math.round(y - r.floor)} px of room under it, under ${PLUG_ROOM}`); break; }
        if (y - r.top > PLUG_DROP) { bad.push(`${name} drops him ${Math.round(y - r.top)} px: ${PLUG_DROP} at the most`); break; }
      }
    } else {
      if (!(wide >= DIG_THICK[0] && wide <= DIG_THICK[1])) bad.push(`${name} is ${wide} px thick: ${DIG_THICK[0]} to ${DIG_THICK[1]}`);
      if (!floorAll(r.x0 - DIG_STAND, r.x1 + DIG_STAND, r.floor)) bad.push(`${name}: no level floor under it and ${DIG_STAND} px on both sides of it, to dig from and to come out on`);
      const roof = hard.some((p) => p.x <= r.x0 + 1 && p.x + p.width >= r.x1 - 1 && p.y < r.top && Math.abs(p.y + p.height - r.top) <= 4);
      if (r.kind === 'wall' && !roof && high < WALL_OVER) bad.push(`${name} is ${high} px high with no roof on it: he jumps over it. A roof, or ${WALL_OVER} px`);
      if (r.kind === 'wall' && high < 100) bad.push(`${name} is ${high} px high: under 100 he could not stand in the hole`);
      if (r.kind === 'mound' && !(high >= WALL_H + 4 && high <= MOUND_UNDER)) bad.push(`${name} is ${high} px high: ${WALL_H + 4} to ${MOUND_UNDER}, one hop`);
    }
    for (const q of rows.slice(i + 1)) if (q.x0 < r.x1 + DIG_APART && q.x1 > r.x0 - DIG_APART && q.top < r.floor + 20 && q.floor > r.top - 20) bad.push(`${name} is under ${DIG_APART} px from the mud '${q.id}': no room to stand between them`);
    // (a level taken up again at a flag has its mud whole: he must never come back inside it)
    for (const s of w.stands) if (s.x > r.x0 - 24 && s.x < r.x1 + 24 && s.y > r.top - 1 && s.y - 89 < r.floor) bad.push(`${name} is on ${s.what} at x ${s.x}`);
  });
  return bad;
}
