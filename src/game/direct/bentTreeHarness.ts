/**
 * THE BENT TREES in gray (ENG-STEPFOOT; bentTree.ts): `?fixture=bent`, and the toy's page (toy/BentToyApp.tsx). In no world's list.
 *   'first'  ten seconds of it: one tree, two ledges, a drop between
 *   'level'  9-7's sketch: up the mountain from tree to tree, each ledge out of any jump's reach. How far; nearly all the way; then the mountain breathes; a ledge no thumb
 *            alone can throw him to; and the mouth it breathes through, close by: there he lets go WITH it, as it draws in
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { BentTreeRow } from '../bentTree.ts';

export const BENT_TOY = '9-81', BENT_WORDS = { name: 'The Bent Tree', description: 'Pull, and let go.' } as const;
const F = 900;
export const BENT_ROW = { floor: F, tree: 520, far: 580, near: { at: 215, w: 100 }, door: { at: 470, w: 130 } } as const;
/** each step: where the next tree stands (to the left: minus) and how much higher, and whether the breath is felt from there on */
export const STEPS = [
  { dx: 165, up: 260 }, // not all the way
  { dx: 260, up: 260, breath: true }, // nearly all the way; and up there the mountain breathes
  { dx: 250, up: 260, breath: true }, // any moment will do, each with its own pull
  { dx: 310, up: 450, breath: true, back: 118, old: true, front: 410 }, // no thumb alone; and up there stands an old tree: his own ledge reaches under the way on, so a short throw costs nothing
  { dx: 330, up: 455, breath: true, back: 96 }, // held bent as the breath begins, and only then
] as const;
/** a tree's ledge: this far out to the side it is pulled to (the leaf that marks his last pull lies on it), this far to the other */
export const LEDGE = { back: 158, front: 72 } as const;
export const LEVEL = { far: 380, start: 1500, foot: 4000, /** and the mouth, from the last tree: this near, any throw gets there. It has to be let go of WITH the breath, not against it */ mouth: { dx: 285, up: 235 } } as const;
/** the sketch's trees, the ground up */
export function bentLevelTrees(): BentTreeRow[] {
  const L = LEVEL, rows: BentTreeRow[] = [{ x: L.start, floor: L.foot, far: L.far, ledge: { x0: L.start - 200, x1: L.start + 80 } }];
  for (const s of STEPS) { const b = rows[rows.length - 1], x = b.x + s.dx; rows.push({ x, floor: b.floor - s.up, far: L.far, ledge: { x0: x - ('back' in s ? s.back : LEDGE.back), x1: x + ('front' in s ? s.front : LEDGE.front) }, ...('breath' in s ? { breath: true as const } : {}), ...('old' in s ? { old: true as const } : {}) }); }
  const e = rows[rows.length - 1];
  e.day = true;
  const m = { x: e.x + L.mouth.dx, y: e.floor - L.mouth.up }, cough = { x: m.x + 66, y: m.y - 820 };
  e.mouth = { ...m, cough };
  // (whoever sleeps there answers: it coughs him out, over the whole day; he hops down onto his feet, and it is done)
  rows.push({ x: m.x - 800, floor: cough.y + 330, far: L.far, ledge: { x0: m.x - 960, x1: m.x - 700 }, rest: true });
  return rows;
}
/** THE COUGH and what comes after it, by themselves: the last tree under the mouth, thrown out through a smaller hole over the whole day, and two trees up there where he sleeps badly */
const ROUGH_STEPS = [{ dx: 330, up: 510 }, { dx: 320, up: 510 }] as const;
function roughTrees(x: number, floor: number): BentTreeRow[] {
  const ledge = (at: number) => ({ x0: at - 96, x1: at + LEDGE.front }), rows: BentTreeRow[] = [{ x, floor, far: LEVEL.far, breath: 'rough', risk: true, flag: true, ledge: { x0: x - 170, x1: x + LEDGE.front } }];
  for (const s of ROUGH_STEPS.slice(0, 1)) { const b = rows[rows.length - 1], at = b.x + s.dx; rows.push({ x: at, floor: b.floor - s.up, far: LEVEL.far, breath: 'rough', risk: true, ledge: ledge(at) }); }
  const e = rows[rows.length - 1], g = ROUGH_STEPS[1];
  e.goal = { x0: e.x + g.dx - 96, x1: e.x + g.dx + 90, floor: e.floor - g.up };
  return rows;
}
/** three old trees in a row, one breath for each; and the still one */
function rowTrees(x: number, floor: number, only: boolean): BentTreeRow[] {
  const rows: BentTreeRow[] = [], at = (dx: number, up: number, more: Partial<BentTreeRow>, back: number = LEDGE.back, front: number = LEDGE.front) => { const b = rows[rows.length - 1], q = b ? { x: b.x + dx, floor: b.floor - up } : { x, floor }; rows.push({ ...q, far: LEVEL.far, breath: 'row', ledge: { x0: q.x - back, x1: q.x + front }, ...more }); };
  if (!only) { at(0, 0, { old: true, flag: true, risk: true }); at(330, 455, { old: true, risk: true }, 100); at(330, 455, { old: true, risk: true }, 100); }
  at(330, 455, { still: { table: 215 }, flag: true }, 100, 445);
  const e = rows[rows.length - 1]; e.goal = { x0: e.x + 165 - 80, x1: e.x + 165 + 80, floor: e.floor - 260 };
  return rows;
}
function coughRows(): BentTreeRow[] {
  const x = 2600, floor = 3000, m = { x: x + LEVEL.mouth.dx, y: floor - LEVEL.mouth.up }, c = { x: m.x + 66, y: m.y - 820 }, up = roughTrees(m.x - 800, c.y + 330);
  up[0].day = true;
  return [{ x, floor, far: LEVEL.far, breath: true, ledge: { x0: x - 300, x1: x + LEDGE.front }, mouth: { ...m, cough: c } }, ...up];
}
/**
 * THE WHOLE OF 9-7 IN GRAY (reference/design/v2/w9-7-plan.md): eighteen trees. THE FIRST HALF STANDS BY ITSELF (lowerTrees), so that it can change without the second: that only asks where
 * the first mouth is.
 */
type Step = { dx: number; up: number; back?: number; front?: number } & Partial<BentTreeRow>;
function laid(x: number, floor: number, first: Partial<BentTreeRow>, steps: readonly Step[]): BentTreeRow[] {
  const rows: BentTreeRow[] = [];
  [{ dx: 0, up: 0, ...first } as Step, ...steps].forEach(({ dx, up, back, front, ...more }, i, all) => {
    const b = rows[rows.length - 1], at = b ? b.x + dx : x, left = (all[i + 1]?.dx ?? 1) < 0, long = back ?? LEDGE.back, short = front ?? LEDGE.front;
    rows.push({ x: at, floor: b ? b.floor - up : floor, far: LEVEL.far, ledge: left ? { x0: at - short, x1: at + long } : { x0: at - long, x1: at + short }, ...more });
  });
  return rows;
}
/** the slope, and the snore up to the first mouth */
function lowerTrees(x: number, floor: number): BentTreeRow[] {
  const rows = laid(x, floor, { flag: true }, [
    { dx: 165, up: 260 }, { dx: 260, up: 260 }, // not all the way; nearly
    { dx: -230, up: 280 }, { dx: 250, up: 260, breath: true }, // the other side; and a breath begins, any moment will do
    { dx: 250, up: 260, breath: true, flag: true }, // WAIT FOR THE WIND
    { dx: 310, up: 450, breath: true, old: true, back: 118, front: 410 }, // BE THERE BEFORE IT
    { dx: 330, up: 455, breath: true, back: 96 }, // thin again, and old again: he reads the trunk himself
    { dx: 310, up: 450, breath: true, old: true, back: 118, front: 410 },
    { dx: 330, up: 455, breath: true, back: 118, flag: true }, // the mouth: GO WITH IT
  ]), e = rows[rows.length - 1];
  e.mouth = { x: e.x + LEVEL.mouth.dx, y: e.floor - LEVEL.mouth.up };
  return rows;
}
/** close to the sleeper: from where the cough of the mouth `m` sets him down */
function upperTrees(m: { x: number; y: number }): BentTreeRow[] {
  const rough = { breath: 'rough', risk: true } as const, row = { breath: 'row', old: true, risk: true, back: 100 } as const;
  const rows = laid(m.x - 1660, m.y - 490, { ...rough, flag: true, day: true }, [
    { dx: 330, up: 510, back: 96, ...rough }, // short, short, LONG
    { dx: 320, up: 510, ...row }, { dx: 330, up: 455, ...row }, { dx: 330, up: 455, ...row }, // one breath for each
    { dx: 330, up: 455, breath: 'row', still: { table: 215 }, flag: true, back: 100, front: 445 }, // none at all
    { dx: 165, up: 260, breath: true, back: 80 }, { dx: 250, up: 260, breath: true }, // it breathes again; and the last mouth
  ]), e = rows[rows.length - 1];
  e.mouth = { x: e.x + LEVEL.mouth.dx, y: e.floor - LEVEL.mouth.up };
  return rows;
}
export function wholeTrees(): BentTreeRow[] {
  const low = lowerTrees(1500, 7700), m = low[low.length - 1].mouth!;
  m.cough = { x: m.x + 66, y: m.y - 820 };
  return [...low, ...upperTrees(m)];
}
export function bentToyLayout(_s: Setting, way: string = 'level'): DirectLayout {
  if (way === 'whole') {
    const rows = wholeTrees(), first = rows[0], e = rows.find((q) => q.mouth)!, width = e.mouth!.x + 700, foot = first.floor;
    return {
      width, height: foot + 500, spawn: { x: first.x - 260, floor: foot }, exit: { x: width - 60, floor: e.floor }, gray: true, endsSelf: true,
      beats: [{
        name: 'vent riding, whole', x0: 0, x1: width,
        floors: [{ x0: 0, x1: first.ledge!.x1, y: foot, style: 'moss_stone' }, ...rows.slice(1).map((q) => ({ ...q.ledge!, y: q.floor, thin: 44, style: 'moss_stone' as const })), { x0: width - 160, x1: width, y: e.floor, thin: 44, style: 'moss_stone' }],
        flags: rows.filter((q) => q.flag).slice(1).map((q) => ({ x: q.x - 66, floor: q.floor })),
        bentTrees: rows,
      }],
    };
  }
  if (way === 'cough' || way === 'rough' || way === 'row' || way === 'still') {
    const rows = way === 'cough' ? coughRows() : way === 'rough' ? roughTrees(1500, 2600) : rowTrees(1000, 2900, way === 'still'), e = rows[rows.length - 1], first = rows[0], width = way === 'cough' ? first.mouth!.x + 700 : 3000, stone = (q: { x0: number; x1: number }, y: number) => ({ ...q, y, thin: 44, style: 'moss_stone' as const });
    first.ledge = { x0: first.x - 300, x1: first.still ? first.ledge!.x1 : first.x + LEDGE.front };
    return {
      width, height: first.floor + 700, spawn: { x: first.x - 230, floor: first.floor }, exit: { x: width - 60, floor: first.floor }, gray: true, endsSelf: true,
      beats: [{ name: 'the cough', x0: 0, x1: width, floors: [...rows.map((q) => stone(q.ledge!, q.floor)), stone(e.goal!, e.goal!.floor), stone({ x0: width - 160, x1: width }, first.floor)], bentTrees: rows }],
    };
  }
  if (way === 'level') {
    const rows = bentLevelTrees(), e = rows.find((q) => q.mouth)!, width = e.mouth!.x + 700, stone = (x0: number, x1: number, y: number) => ({ x0, x1, y, thin: 44, style: 'moss_stone' as const });
    return {
      width, height: LEVEL.foot + 500, spawn: { x: LEVEL.start - 260, floor: LEVEL.foot }, exit: { x: width - 60, floor: e.floor }, gray: true, endsSelf: true,
      beats: [{
        name: 'from tree to tree', x0: 0, x1: width,
        floors: [{ x0: 0, x1: rows[0].ledge!.x1, y: LEVEL.foot, style: 'moss_stone' }, ...rows.slice(1).map((r) => stone(r.ledge!.x0, r.ledge!.x1, r.floor)), stone(width - 160, width, e.floor)],
        bentTrees: rows,
      }],
    };
  }
  const T = BENT_ROW, ledge = (q: { at: number; w: number }) => ({ x0: T.tree + q.at - q.w / 2, x1: T.tree + q.at + q.w / 2, y: F, thin: 40, style: 'moss_stone' as const });
  return {
    width: 1700, height: 1400, spawn: { x: 330, floor: F }, exit: { x: 1640, floor: F }, gray: true, endsSelf: true,
    beats: [{
      name: 'one tree, two ledges', x0: 0, x1: 1700,
      floors: [{ x0: 0, x1: T.tree + 60, y: F, style: 'moss_stone' }, ledge(T.near), ledge(T.door), { x0: 1560, x1: 1700, y: F, style: 'moss_stone' }],
      bentTrees: [{ x: T.tree, floor: F, far: T.far, ledge: { x0: T.tree - 170, x1: T.tree + 60 }, goal: { x0: T.tree + T.door.at - T.door.w / 2 - 20, x1: T.tree + T.door.at + T.door.w / 2 + 20, floor: F } }],
    }],
  };
}
