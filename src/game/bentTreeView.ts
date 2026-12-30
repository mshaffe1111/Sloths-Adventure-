/**
 * THE LEVEL CHECK ON A LEVEL WHERE TREES THROW HIM (bentTree.ts; levelCheck.ts validateStage hands it over; ENG-STEPFOOT, as swoopView.ts for 8-6): between two of its ledges there is no way but a throw. So each throw is
 * THROWN here by its own rules, with the most a thumb and the breath can give on that tree, and only what comes down on the next ledge is laid as a way he can count on. A ledge too far has none, and the check says so as it
 * does of any gap. What it does not judge: how hard it is, and that no hand is ever left on a tree (bentTree.test.ts NO DEAD ENDS).
 */
import { BENT, BREATH, CROWN, OLD, PINNED, bendFor, landsAt, throwOf, tipAt, type BentTreeRow } from './bentTree.ts';
import type { Platform, Vine } from './types.ts';

/** the furthest this tree can be bent toward a place on that side: his thumb, the breath if it is felt there, its own crook */
function most(r: BentTreeRow, dx: number): number {
  const side = dx > 0 ? -1 : 1, lean = (r.lean ?? 0) * side;
  return r.old ? OLD.gives + OLD.adds + lean : 1 + (r.breath && !r.still ? BREATH.adds : 0) + lean;
}
/** where he is thrown to from the tree `i`: the next tree, a floor he walks on; null: nowhere, or not that far */
export function thrownTo(rows: readonly BentTreeRow[], i: number): { x: number; y: number } | null {
  const r = rows[i], n = rows[i + 1];
  // (a mouth takes who lets go with the breath in, from close by; and coughs him up to the next tree. The last one ends the level)
  if (r.mouth) return Math.abs(r.mouth.x - r.x) < 330 && r.floor - r.mouth.y < 260 ? (r.mouth.cough && n ? { x: n.x, y: n.floor } : null) : null;
  const to = r.land ? { x: r.land.x, y: r.land.floor } : n ? { x: n.x, y: n.floor } : r.goal ? { x: (r.goal.x0 + r.goal.x1) / 2, y: r.goal.floor } : null;
  if (!to) return null;
  const dx = to.x - r.x, up = r.floor - to.y, wide = CROWN.r + (n?.old ? CROWN.old : 0);
  if (r.pinned) { const t = throwOf(r, { k: PINNED.k, side: -1 }), x = landsAt(t.vx, t.up, BENT.tall - up); return x !== null && Math.abs(x - dx) < wide ? to : null; }
  const b = bendFor(r, dx, up, most(r, dx)) ?? bendFor(r, dx - Math.sign(dx) * wide, up, most(r, dx));
  return b ? to : null;
}
export function bentTreeView<S extends { collectibles?: ReadonlyArray<{ x: number; y: number }>; bentTrees?: readonly BentTreeRow[]; platforms: Platform[]; vines?: Vine[]; exitTotemX: number; exitTotemY: number }>(stage: S): S {
  const rows = stage.bentTrees; if (!rows?.length) return stage;
  let id = Math.max(...stage.platforms.map((p) => p.id)) + 1, vine = Math.max(0, ...(stage.vines ?? []).map((v) => v.id)) + 1; const steps: Platform[] = [], ropes: Vine[] = [];
  // (as troopView.ts: something to climb where he is thrown from, as high as where he comes down, and a floor from its top over to there)
  const way = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    ropes.push({ id: vine++, x: from.x, topY: to.y - 40, bottomY: from.y - 10, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' });
    const x0 = Math.min(from.x + 30, to.x), x1 = Math.max(from.x - 30, to.x); steps.push({ id: id++, x: x0, y: to.y, width: x1 - x0, height: 44, type: 'solid', art: 'kit' } as Platform);
  };
  rows.forEach((r, i) => { const to = thrownTo(rows, i); if (to) way({ x: r.x, y: r.floor }, to); });
  // (whoever is taken by the last mouth, or stands at the goal, is done: the floor the stage's end is written on)
  const last = rows[rows.length - 1], end = stage.platforms.find((p) => stage.exitTotemX > p.x - 40 && stage.exitTotemX < p.x + p.width + 40 && p.x > last.x);
  if (end && last.mouth && Math.abs(last.mouth.x - last.x) < 330 && last.floor - last.mouth.y < 260) way({ x: last.x, y: last.floor }, { x: end.x + end.width / 2, y: end.y });
  // (what hangs at a tree's leaves is his who sits in them: it counts from the tree's foot, so it is his where that ledge is reached, and nowhere else)
  const hangs = (c: { x: number; y: number }) => rows.find((r) => Math.hypot(c.x - r.x, c.y - r.floor + BENT.tall + 40) < 70), collectibles = stage.collectibles?.map((c) => { const r = hangs(c); return r ? { ...c, y: r.floor - 60 } : c; });
  return { ...stage, ...(collectibles ? { collectibles } : {}), platforms: [...stage.platforms, ...steps], vines: [...(stage.vines ?? []), ...ropes] };
}
/** a petal at a tree's leaves is his who sits in them (flowerReach.test.ts): the game picks up what lies within 34 px of 20 over his feet, and his feet are on the tip as nobody pulls and no breath is on it. Only where a throw brings him to that tree */
export function onATree(rows: readonly BentTreeRow[], c: { x: number; y: number }): boolean {
  return rows.some((r, i) => { const t = tipAt({ k: Math.abs(r.lean ?? 0), side: (r.lean ?? 0) < 0 ? -1 : 1 }); return Math.hypot(c.x - r.x - t.x, c.y - r.floor - t.y + 20) < 34 && (i === 0 || !!thrownTo(rows, i - 1)); });
}
