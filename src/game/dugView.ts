/**
 * dugView — WHAT THE LEVEL CHECK SEES of a hall that falls where he dug (7-6; dugHall.ts; ENG-W7DIG; levelCheck.ts validateStage). The check reads a stage standing still, and that
 * hall stands whole till he has dug it in its carving. So here he has dug it, once, and only as he really can: square by square from the edge he comes in at, never through what the
 * carving holds hard (DugFalls.rock), from the square its claw marks are under the short way to its door and to each thing that lies in the rock. Then it falls by its own rule (dugHall.ts `fallen`, the petals by dugFinds.ts);
 * what is left is its rock, and up and down every shaft he can hold on (his own walls: digFalls.test.ts has him out of each hall by touch). A door he cannot dig to leaves the hall
 * whole, its two walls standing, and the way on shut; what lies where he cannot dig stays in the rock: both are faults, and the check says so. A stage with no such hall is handed back as it is.
 */
import { BAY, dugBlocks, dugCols, fallen, leftOf, rockAt, topOf, wholeHall, type Dug, type DugHall } from './dugHall.ts';
import { dugFinds, findAt, seedFind } from './dugFinds.ts';
import type { Collectible, Platform, Vine } from './types.ts';

/** the short way by digging from any square of `from` to `to`, its squares; null: hard rock is in the way */
export function digsTo(h: DugHall, from: ReadonlySet<string>, to: Dug): Dug[] | null {
  const hard = new Set((h.falls?.rock ?? []).map((q) => `${q.x},${q.y}`)), n = dugCols(h), key = (q: Dug) => `${q.x},${q.y}`, came = new Map<string, Dug | null>(), todo: Dug[] = [];
  for (const k of from) { const [x, y] = k.split(',').map(Number); came.set(k, null); todo.push({ x, y }); }
  while (todo.length) {
    const q = todo.shift()!;
    if (q.x === to.x && q.y === to.y) { const out: Dug[] = []; for (let k: Dug | null = q; k; k = came.get(key(k)) ?? null) out.push(k); return out; }
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const t = { x: q.x + dx, y: q.y + dy }; if (t.x >= 0 && t.y >= 0 && t.x < n && t.y < h.rows.length && !hard.has(key(t)) && !came.has(key(t))) { came.set(key(t), q); todo.push(t); } }
  }
  return null;
}

/** this hall dug to its door and to each of `lies`, and fallen: null when its door is not to be dug to. `got`: which of them he came to */
export function dugThrough(h: DugHall, lies: readonly Dug[] = []): { hall: DugHall; got: boolean[] } | null {
  const f = h.falls!, been = new Map<string, Dug>([0, 1].map((x) => [`${x},0`, { x, y: 0 }]));
  const go = (to: Dug) => { const way = digsTo(h, new Set(been.keys()), to); way?.forEach((q) => been.set(`${q.x},${q.y}`, q)); return !!way; };
  if (!go({ x: f.door.c, y: f.door.r })) return null;
  const got = lies.map(go), g = fallen({ ...h, rows: wholeHall(dugCols(h), h.rows.length - 1), falls: { ...f, squares: [...been.values()].filter((q) => q.y > 0) } });
  return g.opened ? null : { hall: g.hall, got };
}

export function dugView<S extends { platforms: Platform[]; vines: Vine[]; collectibles: Collectible[]; dug?: readonly DugHall[] }>(stage: S): S {
  if (!stage.dug?.some((h) => h.falls)) return stage;
  let platforms = stage.platforms, id = 1 + Math.max(0, ...platforms.map((p) => p.id), ...stage.vines.map((v) => v.id));
  const vines = [...stage.vines], moved = new Map<number, { x: number; y: number }>();
  for (const h of stage.dug) {
    const f = h.falls, lies = [...(f?.seedsAt ?? []), ...(f?.prizeAt ? [f.prizeAt] : [])], d = f && dugThrough(h, lies);
    if (!f || !d) continue;
    // its blocks, its lumps and the wall behind the carving are gone; the wall at its far side stays
    const own = new Set([...(h.blocks ?? []), ...(h.lumps ?? []), ...(h.shut ? [h.shut[0]] : [])]), one = platforms.find((p) => h.blocks?.includes(p.id));
    platforms = [...platforms.filter((p) => !own.has(p.id)), ...dugBlocks(d.hall).map((b) => ({ ...one, id: id++, x: b.x, y: b.y, width: b.w, height: b.h, type: 'solid', broken: false }) as Platform)];
    // up and down each shaft of two rows and more, a wall of it in his hands
    for (let c = 0; c < dugCols(h); c++) for (let r = 0; r < d.hall.rows.length; r++) {
      if (rockAt(d.hall, c, r)) continue;
      let e = r; while (e + 1 < d.hall.rows.length && !rockAt(d.hall, c, e + 1)) e++;
      if (e > r) vines.push({ id: id++, x: leftOf(h, c) + BAY.w / 2, topY: r ? topOf(h, r) : h.y - 20, bottomY: topOf(h, e + 1) - 10, swaySpeed: 0, swayPhase: 0 });
      r = e;
    }
    const n = f.finds ?? 0, ids = h.finds ?? [];
    dugFinds(d.hall, n, f.prizeAt && d.got.at(-1) ? seedFind(d.hall, f.prizeAt) : undefined).forEach((q, k) => moved.set(ids[k], findAt(h, q)));
    lies.forEach((q, k) => { if (d.got[k]) moved.set(ids[n + k], findAt(h, seedFind(d.hall, q))); });
  }
  return { ...stage, platforms, vines, collectibles: stage.collectibles.map((c) => (moved.has(c.id) ? { ...c, ...moved.get(c.id)!, hidden: c.type === 'find' ? false : undefined } : c)) };
}

/** the walls of its halls that stand (dugHall.ts SHUT), for the check to go round and never through: of a hall dug through the one at its far side, of one he cannot dig through both. Read off the view (`dugView`) */
export function dugWalls(view: { platforms: readonly Platform[]; dug?: readonly DugHall[] }): Array<{ x: number; width: number; top: number; bottom: number }> {
  return (view.dug ?? []).flatMap((h) => (h.shut ?? []).flatMap((id) => view.platforms.filter((p) => p.id === id && !p.broken).map((p) => ({ x: p.x, width: p.width, top: p.y, bottom: p.y + p.height }))));
}
