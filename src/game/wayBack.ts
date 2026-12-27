/**
 * wayBack — IS THERE A WAY BACK? (ENG-W6HERD, the lead 12-24, after DIRECT-64 stood in 6-7's pocket: 270 px down between two walls, for good.) The level check walks the ROAD: every jump on
 * it he makes each time. This asks the other thing: of every floor he can come to, by the road or by falling off it, is there a way to the door (or to what opens it)?
 *
 *   coming there   by the map's own links. A fall needs air as well: up over his take-off as high as he jumps, and from there on down. (The road lets a fall go through every floor between
 *                  if no wall is near, and round a wall by rising again from under it: generous where it asks what he can reach.)
 *   leaving it     anything counts, on the generous side: a link of the map, his furthest flight, a vine, a line or warm air over it, water, an end he walks off into nothing (that puts
 *                  him back at a flag). So what is named here he leaves by no move the map knows of.
 *
 * What it does NOT know: anything played for (a wall he has to open there, what a piece does as he comes), and time. What it names is to be stood in: tools/engine/stuckcheck.ts, then the page.
 */
import { airWorld, type AirWorld } from './airPath.ts';
import { FACE } from './brow.ts';
import { CHAIR } from './chairWall.ts';
import { ROOM } from './w5Rooms.ts';
import type { Platform, Vine } from './types.ts';

export interface WayBackMap {
  plats: readonly Platform[]; adj: ReadonlyMap<string, Iterable<string>>; key: (p: Platform) => string; start: string;
  /** a floor's two ends; one that is never where it is laid; one with room over it to stand */
  ext: (p: Platform) => [number, number]; goes: (p: Platform) => boolean; room: (p: Platform) => boolean;
  /** his furthest flight from one to the other, nothing asked but air; is there air for a fall from one to the other */
  flies: (a: Platform, b: Platform) => boolean; falls: (a: Platform, b: Platform) => boolean;
  /** he can walk off it into nothing */
  off: (p: Platform) => boolean;
  /** how high over a floor a thing may hang that he still takes hold of (px) */
  hold: number; waterY: number;
  stage: { vines: readonly Vine[]; ropes?: ReadonlyArray<{ x0: number; x1: number; y: number }>; updrafts?: ReadonlyArray<{ x0: number; x1: number; top: number; bottom: number }>; openWater?: ReadonlyArray<{ x0: number; x1: number; y: number }>; links?: ReadonlyArray<{ from: number; to: number }>; proto?: unknown;
    golemBrow?: { x: number; y: number }; loneChairs?: ReadonlyArray<{ x: number; y: number; animal: unknown; down?: number }>; twoBodies?: { x: number; floor: number } };
}
/** a floor with no way back, and the one he falls from (null: none that has one leads there) */
export interface Held { p: Platform; from: Platform | null }

/**
 * WHAT NO FALL GOES THROUGH though the map lets it, by name, each with who proves it. `bottom`: nothing under it is come to from it or from over it, and no
 * fall goes past it on its way elsewhere (`airOf` lays its foot, and a room's sides, into the air: out of one of 5-9's rooms he drifted 900 px along under the rock into a pit nobody can get into).
 *   World 5's rooms   under their foot he is back at their door, and their sides hold him but for the door out (w5Rooms.ts roomSides)
 *   the great face    keeps him on it, off its ends too (brow.ts; 7-9): the shaft beside it is for its body
 *   his own chair     fills its shaft, goes down with him in it and stays down for good (chairWall.ts stepHis; 7-3)
 */
export interface Kept { x0: number; x1: number; bottom: number; /** walls to him: x, from, to */ sides?: ReadonlyArray<readonly [number, number, number]> }
interface Room { x0: number; x1: number; top: number; bottom: number; door: { x: number }; out: { x: number; floor: number; up?: true } }
/** its sides hold him, all but the door out at its height (roomSides) */
const sidesOf = (r: Room): Kept['sides'] => {
  const right = r.out.x >= r.door.x, [shut, open] = right ? [r.x0, r.x1] : [r.x1, r.x0], foot = r.bottom + ROOM.under;
  return [[shut, r.top, foot], ...(r.out.up ? [[open, r.top, foot] as const] : [[open, r.top, r.out.floor - ROOM.doorHigh] as const, [open, r.out.floor + 10, foot] as const])];
};
export function keeps(stage: WayBackMap['stage']): Kept[] {
  const w5 = (stage.proto as { w5?: { rooms?: { rooms?: readonly Room[] } } } | undefined)?.w5?.rooms?.rooms ?? [], b = stage.golemBrow;
  return [...w5.map((r) => ({ x0: r.x0, x1: r.x1, bottom: r.bottom, sides: sidesOf(r) })), ...(b ? [{ x0: b.x - FACE.hall / 2, x1: b.x + FACE.hall / 2, bottom: b.y }] : []), ...(stage.loneChairs ?? []).filter((c) => c.animal === null && c.down !== undefined).map((c) => ({ x0: c.x - CHAIR.w / 2, x1: c.x + CHAIR.w / 2, bottom: c.y + c.down! }))];
}

/** the air a FALL is asked in. A thin floor holds him from inside, too: with no lid at its underside he rose into one from beside it, where a wall's top lies under it, and fell out below. And what keeps him */
export function airOf(w: AirWorld, stage: WayBackMap['stage'], plats: readonly Platform[]): AirWorld {
  const box = (x: number, y: number, width: number, height: number) => ({ id: -1, x, y, width, height, type: 'solid' }) as Platform, all = keeps(stage);
  return { ...airWorld({ ...w, lids: [...w.lids, ...w.lids.filter((p) => p.height > 8 && p.height < 50).map((p) => ({ ...p, y: p.y + p.height - 1 })), ...all.map((k) => box(k.x0, k.bottom + 40, k.x1 - k.x0, 1))],
    walls: [...w.walls, ...all.flatMap((k) => (k.sides ?? []).filter(([, a, b]) => b > a).map(([x, a, b]) => box(x - 1, a, 2, b - a)))] }, plats), id: undefined, falls: true };
}

/** his body's height: under it a step down is no fall */
const BODY = 48;

export function noWayBack(m: WayBackMap, goals: readonly string[]): Held[] {
  const { plats, adj, key, ext, stage } = m, at = new Map(plats.map((p) => [key(p), p]));
  // (a floor right under another has no place to stand on: no way leads over it. The road's walk lets it pass, and got out of 6-7's pocket through the rock)
  const buried = new Set(plats.filter((p) => !m.goes(p) && !m.room(p)).map(key)), back = new Map<string, string[]>();
  for (const [a, to] of adj) if (!buried.has(a)) for (const b of to) if (!buried.has(b)) { const l = back.get(b); if (l) l.push(a); else back.set(b, [a]); }
  const ok = new Set(goals), todo = [...ok], free = (k: string) => { if (!ok.has(k)) { ok.add(k); todo.push(k); } };
  const spread = () => { while (todo.length) for (const a of back.get(todo.pop()!) ?? []) free(a); };
  spread();

  // WHERE HE COMES. A link the level lays itself (a slide, a door) is no flight
  const laid = new Set((stage.links ?? []).map((l) => `${l.from}>${l.to}`)), rooms = keeps(stage);
  const caught = (a: Platform, b: Platform) => rooms.some((r) => a.y <= r.bottom && b.y > r.bottom + 40 && ext(b)[0] < r.x1 && ext(b)[1] > r.x0);
  /** everything he comes to from these, off no floor he cannot stand on; `air`: a fall is asked for it */
  const comes = (from: Iterable<string>, air: boolean): Set<string> => {
    const met = new Set(from), wait: Array<[Platform, Platform]> = [];
    const go = (k0: string) => { met.add(k0); for (const run = [k0]; run.length; ) { const k = run.pop()!, a = at.get(k); for (const n of adj.get(k) ?? []) {
      const b = at.get(n); if (met.has(n)) continue;
      if (a && b && b.y > a.y + BODY && !laid.has(`${a.id}>${b.id}`)) { if (caught(a, b) || buried.has(k)) continue; if (air && !m.goes(a) && !m.goes(b)) { wait.push([a, b]); continue; } }
      met.add(n); run.push(n);
    } } };
    for (const k of [...met]) go(k);
    for (const [a, b] of wait) if (!met.has(key(b)) && m.falls(a, b)) go(key(b));
    return met;
  };
  const near = comes([m.start], false);
  let open = plats.filter((p) => near.has(key(p)) && !ok.has(key(p)) && p.type === 'solid' && !m.goes(p) && !buried.has(key(p)));
  if (!open.length) return [];

  // WHERE HE GETS AWAY FROM
  const beside = (p: Platform, x0: number, x1: number) => x1 > p.x - 60 && x0 < p.x + p.width + 60, over = (p: Platform, top: number, bottom: number) => top < p.y && bottom > p.y - m.hold;
  const wet = (p: Platform) => { const x = p.x + p.width / 2; return p.y > m.waterY || (stage.openWater ?? []).some((w) => x > w.x0 && x < w.x1 && p.y > w.y + 2); };
  // (the two who sit on their floor hand him up from it, their heads home or not yet: directLevel74.test.ts DOWN THERE BEFORE THE HEADS, twoBodies.test.ts nobody is ever stuck)
  const hung = (p: Platform) => (!!stage.twoBodies && Math.abs(p.y - stage.twoBodies.floor) < 2 && p.x < stage.twoBodies.x && p.x + p.width > stage.twoBodies.x) || stage.vines.some((v) => beside(p, v.x, v.x) && over(p, v.topY, v.bottomY)) || (stage.ropes ?? []).some((r) => beside(p, r.x0, r.x1) && over(p, r.y, r.y)) || (stage.updrafts ?? []).some((u) => beside(p, u.x0, u.x1) && over(p, u.top, u.bottom));
  for (let went = true; went && open.length; ) {
    went = false;
    for (const p of open) if (wet(p) || hung(p) || m.off(p) || plats.some((b) => ok.has(key(b)) && !buried.has(key(b)) && m.flies(p, b))) { free(key(p)); went = true; }
    spread();
    open = open.filter((p) => !ok.has(key(p)));
  }
  if (!open.length) return [];
  // (a road that goes where no fall does, 7-4's down through floors that open under a rolling head, is taken at its word: from every floor of it, only where there is air)
  let met = comes([m.start], true); if (!goals.some((k) => met.has(k))) met = comes([...near].filter((k) => ok.has(k) && !buried.has(k)), true);
  const gap = (a: Platform, b: Platform) => { const [a0, a1] = ext(a), [b0, b1] = ext(b); return Math.max(0, b0 - a1, a0 - b1); };
  return open.filter((p) => met.has(key(p))).map((p) => ({ p, from: plats.filter((a) => a.y < p.y - 8 && met.has(key(a)) && ok.has(key(a)) && [...(adj.get(key(a)) ?? [])].includes(key(p)) && (m.goes(a) || m.falls(a, p))).sort((a, b) => gap(a, p) - gap(b, p) || b.y - a.y)[0] ?? null }));
}

const span = (p: Platform) => `x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)}`;
/** what the check says of them. No list of known ones: no live level has any (6-7 had one, mended the day this was written) */
export const heldFaults = (held: readonly Held[]): string[] => held.map(({ p, from }) => `no way back from the floor ${span(p)}${from ? `: he falls there from the floor ${span(from)}, and` : ':'} nothing leads from it to the door or puts him back`);
