/**
 * THE BENT TREES in gray (ENG-STEPFOOT; bentTree.ts): `?fixture=bent`, and the toy's page (toy/BentToyApp.tsx). In no world's list.
 *   'first'  ten seconds of it: one tree, two ledges, a drop between
 *   'level'  9-7's sketch: up the mountain from tree to tree, each ledge out of any jump's reach. How far; nearly all the way; then the mountain breathes; a ledge no thumb
 *            alone can throw him to; and the mouth it breathes through, close by: there he lets go WITH it, as it draws in
 */
import { TERRACES } from '../bentPaint.ts';
import { PETAL_UP, type DirectLayout, type Setting } from './lay.ts';
import { BENT, type BentTreeRow } from '../bentTree.ts';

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
 * THE WHOLE OF 9-7 IN GRAY (reference/design/v2/w9-7-plan.md): twenty-nine trees and three walks. THE FIRST HALF STANDS BY ITSELF (lowerTrees), so that it can change without the second: that only
 * asks where the first mouth is. What he walks on is each half's `ground`.
 */
type Step = { dx: number; up: number; back?: number; front?: number } & Partial<BentTreeRow>;
interface Ground { x0: number; x1: number; y: number; thin?: number }
interface Half { rows: BentTreeRow[]; ground: Ground[]; flags: Array<{ x: number; floor: number }> }
function laid(x: number, floor: number, first: Partial<BentTreeRow>, steps: readonly Step[]): BentTreeRow[] {
  const rows: BentTreeRow[] = [];
  [{ dx: 0, up: 0, ...first } as Step, ...steps].forEach(({ dx, up, back, front, ...more }, i, all) => {
    const b = rows[rows.length - 1], at = b ? b.x + dx : x, left = (all[i + 1]?.dx ?? 1) < 0, long = back ?? LEDGE.back, short = front ?? LEDGE.front;
    rows.push({ x: at, floor: b ? b.floor - up : floor, far: LEVEL.far, ledge: left ? { x0: at - short, x1: at + long } : { x0: at - long, x1: at + short }, ...more });
  });
  return rows;
}
const ledges = (rows: readonly BentTreeRow[]): Ground[] => rows.map((q) => ({ ...q.ledge!, y: q.floor, thin: 44 }));
/** a walk: from where he lands to the next tree, `ups` the steps in it (how far along, how wide, how high) */
const walk = (x0: number, x1: number, y: number, ups: ReadonlyArray<readonly [at: number, w: number, h: number]>): Ground[] => [{ x0, x1, y, thin: 60 }, ...ups.map(([at, w, h]) => ({ x0: x0 + at, x1: x0 + at + w, y: y - h, thin: h }))];
/** the slope, and the snore, up to the first mouth */
function lowerTrees(x: number, floor: number): Half {
  // WALK 1, at the mountain's foot: 9-6's hunters, asleep. Whoever lies is a step: a small one, a big one, and one by a high ledge. One hop is enough everywhere, on all three walks: nobody is told of a second
  const S = [{ x0: x - 1560, x1: x - 1340, h: 72 }, { x0: x - 1160, x1: x - 840, h: 88 }, { x0: x - 690, x1: x - 460, h: 84 }].map((q) => ({ ...q, floor }));
  const rows = laid(x, floor, { flag: true, sleepers: S }, [
    { dx: 165, up: 260 }, { dx: 260, up: 260 }, // not all the way; nearly
    { dx: -230, up: 280 }, { dx: 200, up: 260, lean: -LEAN }, // the other side, and back, onto a CROOKED one: it is half bent already, and a small pull goes far
    { dx: 250, up: 260, lean: LEAN }, // and crooked the other way, to the left: the same small pull, with the other hand's side
    { dx: -250, up: 300, breath: true }, // a breath begins, and any moment will do
    { dx: 200, up: 260, breath: true, flag: true }, // WAIT FOR THE WIND
    { dx: 310, up: 450, breath: true, old: true, back: 118, front: 410 }, // BE THERE BEFORE IT
    { dx: 330, up: 455, breath: true, back: 96 }, // thin again; and from it to the left: the wind that helps is the other one
    { dx: -310, up: 450, breath: true, back: 118 }, { dx: 165, up: 260, breath: true, lean: LEAN }, // and near: now the wind is too much. The next one is crooked the other way: it takes thumb and wind for a middling throw
    { dx: 230, up: 330, breath: true, back: 118 },
    { dx: 310, up: 450, breath: true, old: true, back: 118, front: 410 },
  ]), up = rows[rows.length - 1], W = { x: up.x + 330, floor: up.floor - 455 };
  up.land = W;
  // WALK 2, before the mouth: over two who sleep on top of each other, and at its end somebody asleep on a tree
  const P = W.x + 1100, [pin, last] = laid(P, W.floor, { breath: true, pinned: true, flag: true, sleepers: [{ x0: W.x + 284, x1: W.x + 614, floor: W.floor, h: 84 }, { x0: W.x + 354, x1: W.x + 544, floor: W.floor - 84, h: 84 }] }, [{ dx: 330, up: 455, breath: true, back: 118, flag: true }]);
  last.mouth = { x: last.x + LEVEL.mouth.dx, y: last.floor - LEVEL.mouth.up };
  const all = [...rows, pin, last];
  return {
    rows: all,
    ground: [{ x0: 0, x1: rows[0].ledge!.x1, y: floor }, ...S.map((q) => ({ x0: q.x0, x1: q.x1, y: floor - q.h, thin: q.h })), { x0: x - 470, x1: x - 350, y: floor - 168, thin: 168 }, ...ledges(rows.slice(1)), ...walk(W.x - 96, P + LEDGE.front, W.floor, [[380, 330, 84], [450, 190, 168]]), ...ledges([last])],
    flags: [{ x: x - 240, floor }, /* (the first walk's end) */ ...all.filter((q) => q.flag && !q.pinned).slice(1).map((q) => ({ x: q.x + 48, floor: q.floor })), { x: W.x + 90, floor: W.floor }],
  };
}
/** close to the sleeper: from where the cough of the mouth `m` sets him down */
function upperTrees(m: { x: number; y: number }): Half {
  const rough = { breath: 'rough', risk: true } as const, row = { breath: 'row', old: true, risk: true, back: 100 } as const;
  const rows = laid(m.x - 2300, m.y - 490, { ...rough, flag: true, day: true }, [
    // (no two in a row ask the same of his thumb: another side, another bend or another moment at every tree)
    { dx: 330, up: 510, back: 96, ...rough }, // short, short, LONG
    { dx: -300, up: 450, back: 96, ...rough, risk: undefined }, // and after the long one it draws in: to the left (a miss at the next, or at the last before the walk, costs a breath and no tree: every hand fell there once, and it only made the way long)
    { dx: 200, up: 260, ...rough, lean: LEAN }, // near: between them. And this one has grown the wrong way: it takes the thumb AND the long breath for a middling throw
    { dx: 250, up: 350, ...row, back: 118, flag: true }, // OLD: held before it draws in, to the left
    { dx: -310, up: 450, ...row, old: undefined, risk: undefined, bed: true }, // somebody's bed: softly
    { dx: 200, up: 260, ...row, risk: undefined }, // OLD: held before it breathes out, to the right (missed, he stays on it: thrown back onto the bed, an impatient thumb lost half a minute between the two)
    { dx: 330, up: 455, ...row, old: undefined, risk: undefined }, // and thin: wait for the long one
  ]), up = rows[rows.length - 1], W = { x: up.x + 330, floor: up.floor - 455, guide: true as const, look: up.x + 330 + CREST };
  up.land = W;
  // WALK 3: the one of smoke goes ahead of him, up and down; on the crest it stands and looks out, where the far mountain smokes as the one inside snores; and it sits down at its table. There stands the still tree: none at all
  const [still, ...rest] = laid(W.x + 3500, W.floor, { breath: 'row', still: { table: 215 }, flag: true, back: 100, front: 445 } as Partial<BentTreeRow>, [
    { dx: 165, up: 260, breath: true, back: 80 }, { dx: 330, up: 455, breath: true, back: 96, flag: true }, { dx: 165, up: 260, breath: true, back: 118, bed: true, slim: true }, { dx: 310, up: 450, breath: true, back: 118 }, // it breathes again: the wind; near; somebody's bed: softly, and then wait for the wind; and the last mouth
  ]), e = rest[rest.length - 1];
  e.mouth = { x: e.x + LEVEL.mouth.dx, y: e.floor - LEVEL.mouth.up, light: true };
  const all = [...rows, still, ...rest];
  return {
    rows: all,
    ground: [...ledges(rows), ...walk(W.x - 100, still.x + 445, W.floor, [[400, 220, 84], [780, 200, 84], [980, 200, 168], [1420, 210, 84], [1880, 200, 84], [2080, 200, 168], [2280, 200, 168], [2480, 200, 84], [3000, 190, 84]]), ...ledges(rest)],
    flags: [...all.filter((q) => q.flag && !q.still).map((q) => ({ x: q.x + 48, floor: q.floor })), { x: W.x + 60, floor: W.floor }, { x: W.x + 1190, floor: W.floor }, /* (long before the crest: no word stands in the look from there) */ { x: still.x - 130, floor: still.floor }],
  };
}
/** the crest of the third walk, from where he lands: the middle of its top */
const CREST = 2270;
/** how far a crooked tree leans */
const LEAN = 0.3;
/** both halves, the cough between them */
export function wholeLevel(): Half {
  const low = lowerTrees(2100, 12800), m = low.rows[low.rows.length - 1].mouth!;
  m.cough = { x: m.x + 66, y: m.y - 820 };
  const up = upperTrees(m);
  return { rows: [...low.rows, ...up.rows], ground: [...low.ground, ...up.ground], /* in the order he meets them (flagsMet): up, and on every walk to the right */ flags: [...low.flags, ...up.flags].sort((a, b) => b.floor - a.floor || a.x - b.x) };
}
/**
 * THE PETALS: each lies where a good shot comes to its end, at the brow of the next tree's leaves. So it shows him no curve before he has tried, and praises him as he gets there (however he does: whoever is on the
 * tree has it, none is ever lost). On the walks, over the backs and the steps he hops onto. Never more than six in a picture (bentTree.test.ts)
 */
export function bentPetals(W: Half): Array<{ x: number; floor: number; n: number; own?: true }> {
  const out: Array<{ x: number; y: number; own?: true }> = [];
  W.rows.forEach((r, i) => { const b = W.rows[i - 1]; if (!b || b.mouth || b.land || r.pinned || r.still) return; out.push({ x: r.x - 12 * Math.sign(r.x - b.x) + BENT.out * (r.lean ?? 0), y: r.floor - BENT.tall + BENT.dip * Math.abs(r.lean ?? 0) - 46, own: true }); });
  for (const q of W.ground) if ((q.thin ?? 0) > 60) { const over = W.ground.find((z) => z !== q && (z.thin ?? 0) > q.thin! && z.x0 < q.x1 && z.x1 > q.x0); if (!over) out.push({ x: (q.x0 + q.x1) / 2, y: q.y - PETAL_UP - 8 }); }
  return out.map((q) => ({ x: Math.round(q.x), floor: Math.round(q.y + PETAL_UP), n: 1, ...(q.own ? { own: true as const } : {}) }));
}
export const wholeTrees = (): BentTreeRow[] => wholeLevel().rows;
export function bentToyLayout(_s: Setting, way: string = 'level'): DirectLayout {
  if (way === 'whole') {
    const W = wholeLevel(), first = W.rows[0], e = W.rows[W.rows.length - 1], width = e.mouth!.x + 700;
    return {
      width, height: first.floor + 500, spawn: { x: 260, floor: first.floor }, exit: { x: width - 60, floor: e.floor }, gray: true, endsSelf: true, flagsMet: true, /* (his way winds up over itself: by x the flags higher up, further left, were never his) */
      beats: [{ name: 'vent riding, whole', x0: 0, x1: width, floors: [...W.ground, { x0: width - 160, x1: width, y: e.floor, thin: 44 }].map((q) => ({ ...q, style: 'moss_stone' as const })), flags: W.flags, petals: bentPetals(W), bentTrees: W.rows }],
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
/** ... and in its paint (ART-W6; bentPaint.ts), under a number of its own, so the gray one stays gray */
export const BENT_PAINT_TOY = '9-82';
export const bentPaintLayout = (s: Setting, way = 'whole'): DirectLayout => { const { gray: _gray, ...l } = bentToyLayout(s, way); return { ...l, lean: true as const, /* (the two long terraces and their steps are drawn by bentPaint.ts: 60 thick, the engine took them for ground, ran rock down under them to the foot of the view and hid the sky behind it) */ beats: l.beats.map((b) => ({ ...b, floors: b.floors?.map((q) => (q.thin === 60 ? { ...q, thin: 44, kit: true as const } : q.thin && q.thin > 60 && (q.x0 > TERRACES || q.thin < 100) ? { ...q, kit: true as const } : q)) })) }; };
