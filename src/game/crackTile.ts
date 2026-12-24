/**
 * crackTile — A CRACKED TILE (World 7: 7-1's floor, 7-2's ledges in a wall). It holds CRACK.hold s from his first foot on it, whether he stays or goes, and then it
 * falls, whole. Crossed, it was a road and there is a hole behind him; stepped on and BACK, it is a weight, dropped on what lies below. A fallen tile lies where it
 * landed, CRACK.h thick, a floor like any other, and on a stone with a face it is a foot that never leaves (faceStone.ts `weight`): the gate stays open.
 * A WAVE: a row of them laid side by side, where the first one's fall sets off the rest, one after the other, trodden on or not: the road goes behind him as he runs, and he hears it come.
 * It never hurts him: under it, he is lifted on to it. Whole again at every put-back, and where the row says (`home`: a flag). Pure; run by pieces/crackPiece.ts.
 */
import { PHYS } from './physics.ts';
import type { Platform } from './types.ts';

export const CRACK = {
  /** seconds from his first foot on it to its fall: the engine's own crumbling hold (World 7's breath is 2.0: it lands before a face has answered him) */
  hold: 1.1,
  /** how thick it is (px): what it adds to a floor it lies on */
  h: 20,
  /** how it falls (px/s², px/s) */
  g: 1700, most: 1000,
  /** it flies home in this long (s), in the picture only */
  back: 0.5,
  /** the view stays on it this long after it has landed on a face (s): its eyes open */
  seen: 1.1,
  /** he stands this near the row's `home` (px) */
  near: 44,
  /** a wave's tile shivers this long before the wave has come to it (s); a straight run is off every one of them at least this long before it goes (s) */
  shivers: 0.6, spare: 0.2,
  /** upright, while a wave runs and he is on its road, the view keeps so much behind him, and before him (px): the tiles that fall were off its edge */
  behind: 230, before: 150,
  /** how loud a wave's tile goes: full so near him, this much softer (dB) so far off (px) */
  loud: { near: 80, far: 260, soft: 14 },
} as const;

/** one tile: its two ends, its top, and the floor it lands on */
export interface CrackRow {
  x0: number; x1: number; y: number; lands: number;
  /** a ledge in a wall, not a tile in a floor (its look only) and the side its wall is on */
  ledge?: 'left' | 'right';
  /** (s) where a level wants another hold than CRACK.hold */
  hold?: number;
  /** standing here every fallen tile of the row's beat is whole again */
  home?: { x: number; y: number };
  /** it goes with a wave: so long (s) after the tile whose left end is at `of` (the same beat, the same height; that one has no `wave`) has let go, trodden on or not; trodden on it goes
   *  CRACK.hold s after his foot too, whichever is first. Easy never the shorter. Whole again with the rest, and the wave with it */
  wave?: { of: number; after: { normal: number; easy: number } };
}
export interface CrackLaid { /** the wave it is in: the place of its first tile among the stage's, and how long after it */ wave?: { of: number; after: { normal: number; easy: number } }; tile: number; slab: number; y: number; rest: number; hold: number; ledge?: 'left' | 'right'; home?: { x: number; y: number } }

type Ground = { x0: number; x1: number; y: number; thin?: number };
/** what is wrong with a row, in words */
export function crackFaults(c: CrackRow, floors: readonly Ground[]): string[] {
  const out: string[] = [], at = `the cracked tile at x ${c.x0}..${c.x1}, y ${c.y}`;
  if (c.x1 - c.x0 < 60) out.push(`${at}: ${c.x1 - c.x0} px wide is no footing (60)`);
  // (over a hollow no deeper than a step nobody is ever under it; anything deeper has room for him)
  if (c.lands - c.y < CRACK.h * 2 || (c.lands - c.y > 44 && c.lands - c.y < CRACK.h * 2 + 48)) out.push(`${at}: it lands ${c.lands - c.y} px under itself: no room for him under it`);
  if (!floors.some((f) => Math.abs(f.y - c.lands) < 1 && f.x0 <= c.x0 + 1 && f.x1 >= c.x1 - 1)) out.push(`${at}: no floor laid at y ${c.lands} under the whole of it`);
  for (const f of floors) if (f.y > c.y + 1 && f.y < c.lands - 1 && f.x1 > c.x0 + 1 && f.x0 < c.x1 - 1) out.push(`${at}: the floor at y ${f.y} (x ${f.x0}..${f.x1}) is in the way of its fall`);
  if (c.hold !== undefined && !(c.hold >= 0.6)) out.push(`${at}: a hold of ${c.hold} s is a trap, not a tile (0.6)`);
  return out;
}

/** what is wrong with a beat's waves, in words */
export function waveFaults(rows: readonly CrackRow[]): string[] {
  const out: string[] = [];
  for (const c of rows) {
    if (!c.wave) continue;
    const at = `the cracked tile at x ${c.x0}..${c.x1}, y ${c.y}, in a wave`, w = c.wave, first = rows.find((q) => q.x0 === w.of && Math.abs(q.y - c.y) < 1);
    if (!first || first === c) { out.push(`${at}: no other tile of its beat begins at x ${w.of} at its height`); continue; }
    if (first.wave) out.push(`${at}: the first of it (x ${w.of}) is in a wave itself`);
    if (!(w.after.normal > 0 && w.after.easy >= w.after.normal)) out.push(`${at}: after ${w.after.normal} s, Easy ${w.after.easy}: over 0, and Easy never the shorter`);
    const far = (q: CrackRow) => (q.x0 >= first.x0 ? q.x1 - first.x0 : first.x1 - q.x0), way = (q: CrackRow) => Math.sign(q.x0 - first.x0);
    for (const set of ['normal', 'easy'] as const) {
      const next = rows.find((q) => q.wave?.of === w.of && way(q) === way(c) && far(q) > far(c) && !(q.wave.after[set] > w.after[set]));
      if (next) out.push(`${at}: the one beyond it (x ${next.x0}) goes no later (${set})`);
      const spare = (first.hold ?? CRACK.hold) + w.after[set] - far(c) / PHYS.maxRun;
      if (spare < CRACK.spare) out.push(`${at}: a straight run is off it only ${spare.toFixed(2)} s before it goes (${set}): ${CRACK.spare} at the least`);
    }
  }
  return out;
}
/** how near a falling tile sounds, 0..1, by how far off it is (px) */
export const nearness = (far: number): number => Math.max(0, Math.min(1, (CRACK.loud.far - far) / (CRACK.loud.far - CRACK.loud.near)));

/** a tile's two platforms: the one he treads on, and the same tile where it will lie. `asks`: the stones with a face laid under it (their platforms) */
export function layCrack(c: CrackRow, put: (p: Omit<Platform, 'id'>) => Platform, asks: readonly Platform[]): CrackLaid {
  const width = c.x1 - c.x0, hold = c.hold ?? CRACK.hold;
  const tile = put({ x: c.x0, y: c.y, width, height: CRACK.h, type: 'fragile', art: 'kit', hold, ownCrumbs: true } as Omit<Platform, 'id'>);
  // (more than half a face under it, or half of it on the face: it lies on it)
  const on = asks.find((a) => Math.abs(a.y - c.lands) < 1 && Math.min(a.x + a.width, c.x1) - Math.max(a.x, c.x0) >= Math.min(a.width, width) / 2);
  const slab = put({ x: c.x0, y: c.lands - CRACK.h, width, height: CRACK.h, type: 'solid', art: 'kit', broken: true, ...(on ? { weighs: on.id } : {}) } as Omit<Platform, 'id'>);
  return { tile: tile.id, slab: slab.id, y: c.y, rest: c.lands - CRACK.h, hold, ...(c.ledge ? { ledge: c.ledge } : {}), ...(c.home ? { home: c.home } : {}) };
}

/** whole: he may tread on it; fall: on its way; down: it lies there; back: whole again already, its picture still on its way home */
export interface CrackRun { phase: 'whole' | 'fall' | 'down' | 'back'; t: number; y: number; v: number }
export const newCrackRun = (l: Pick<CrackLaid, 'y'>): CrackRun => ({ phase: 'whole', t: 0, y: l.y, v: 0 });
export type CrackEvent = 'falls' | 'lands' | 'home' | null;
/** one fixed step. `gone`: the engine has let it go; `home`: he stands where it is made whole */
export function stepCrack(l: Pick<CrackLaid, 'y' | 'rest'>, r: CrackRun, dt: number, gone: boolean, home: boolean): CrackEvent {
  const go = (phase: CrackRun['phase'], e: CrackEvent): CrackEvent => { r.phase = phase; r.t = 0; return e; };
  r.t += dt;
  // (made whole by a put-back: nothing of it lies below any more)
  if (!gone && (r.phase === 'fall' || r.phase === 'down')) { r.v = 0; return go('back', 'home'); }
  if (r.phase === 'whole' || r.phase === 'back') {
    if (gone) { r.y = l.y; r.v = 0; return go('fall', 'falls'); }
    if (r.phase === 'back' && r.t >= CRACK.back) { r.y = l.y; go('whole', null); }
    return null;
  }
  if (r.phase === 'fall') {
    r.v = Math.min(CRACK.most, r.v + CRACK.g * dt);
    r.y = Math.min(l.rest, r.y + r.v * dt);
    return r.y >= l.rest ? go('down', 'lands') : null;
  }
  return home ? go('back', 'home') : null;
}
