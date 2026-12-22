import type { generateStage } from './stageGenerator.ts';
import { validateStage } from './levelCheck.ts';

/** WORLD 5's OWN THINGS IN A HAND-MADE LEVEL (the lead's ruling, 12-22: the test learns World 5's own rows and gets stricter): each beat row
 *  (direct/lay.ts Beat) that lays one, and the kind it stands for. Any of them makes the level World 5's (HAND_KINDS), and EVERY one its data
 *  lays is built and reachable, one for one (w5Faults), so a piece that is declared and lost, or laid where he never comes, is red. A new
 *  piece of World 5 cannot be missed here: w5OwnRows.test.ts holds this list and W5_OTHER to the lists lay.ts builds */
export const W5_ROWS: Readonly<Record<string, { kind: string; built: string; /** how many things one row of it lays (1 when not given) */ n?: (r: never) => number }>> = {
  softBeds: { kind: 'soft bed', built: 'beds' }, trolleys: { kind: 'trolley', built: 'trolleys' }, chairs: { kind: 'chair', built: 'followers' },
  dining: { kind: 'dining', built: 'dining' }, pads: { kind: 'leaf pad', built: 'web' }, silkLines: { kind: 'silk line', built: 'web' },
  cream: { kind: 'cream', built: 'feast' }, jellies: { kind: 'jelly bridge', built: 'feast' }, cookies: { kind: 'cookie', built: 'feast', n: (r: { n?: number }) => r.n ?? 1 },
  cookieDrops: { kind: 'cookie drop', built: 'feast' }, beetles: { kind: 'sleeping beetle', built: 'feast' },
  posts: { kind: 'orchid post', built: 'dare' }, steam: { kind: 'teapot steam', built: 'dare' },
  cloths: { kind: 'long cloth', built: 'rude', n: (r: object) => ('floor' in r ? 1 : 0) }, butlers2: { kind: 'rude butler', built: 'rude' }, trayButlers: { kind: 'butler with a tray', built: 'butlers' },
  moons: { kind: 'moonflower', built: 'moons' }, rooms: { kind: 'one-screen room', built: 'rooms' },
  thirsty: { kind: 'thirsty flower', built: 'rude' }, tugs: { kind: 'tug', built: 'rude' },
  basketRows: { kind: 'basket', built: 'dare', n: (r: { baskets: unknown[] }) => r.baskets.length },
};
/** what else lay.ts builds for World 5, and why none of it makes a level World 5's by itself: dressing, a find, a hop or a bounce any world
 *  has under another look (the feast's cubes, sniffed cakes, ribbons, cloths, far table and icing too: W5_FEAST_OTHER; the camp's tagged pots and sleepers), the light, a painted figure (scenery), and `known`, the lessons a level leaves unsaid */
export const W5_OTHER = ['known', 'figures', 'light', 'lights', 'stumps', 'props', 'shy', 'carvings', 'tables', 'firefly', 'cushions', 'blooms'];
/** the feast's built lists (w5Feast.ts FeastRow) that hold World 5's own things, and the rest of them */
export const W5_FEAST_OWN = ['cream', 'bridges', 'cookies', 'drops', 'beetles'], W5_FEAST_OTHER = ['cubes', 'sniffs', 'ribbons', 'cloths', 'far', 'icing'];
export type W5Built = {
  rude?: import('./w5Rude.ts').RudeRows; moons?: import('./w5Moon.ts').Moon[]; rooms?: import('./w5Rooms.ts').RoomsRow;
  feast?: import('./w5Feast.ts').FeastRow;
  beds?: Array<{ x: number; y: number }>; trolleys?: Array<{ x0: number; x1: number; y: number; rail?: unknown }>; followers?: Array<{ x0: number; x1: number; y: number }>;
  dining?: Array<{ x0: number; x1: number; y: number; up: number; id?: number }>;
  butlers?: Array<{ x: number; y: number }>;
  web?: { groups?: Array<{ pads: Array<{ x: number; y: number; plat: number }> }>; silk?: Array<{ x: number; bottom: number }> };
};
/** World 5's own things of a BUILT stage, by beat row: one entry for each the data asks for, and whether he can come to it (validateStage's
 *  reachableIds): a bed by its soft floor; a trolley and a stretch of chairs by a hard floor along the whole of it
 *  (one on a silk rail over a gap: at both ends of its run); a dining piece and every
 *  leaf by its own floor; a silk line by a floor within a jump of its foot */
export function w5Laid(s: ReturnType<typeof generateStage>): Array<{ row: string; at: string; reached: boolean }> {
  const w = (s as { proto?: { w5?: W5Built } }).proto?.w5 ?? {};
  const f = w.feast, d = s.dare, g = w.rude;
  const floorAt = (x: number, y: number) => plats.some((p) => Math.abs(p.y - y) < 1 && x >= p.x && x <= p.x + p.width);
  const reach = new Set(validateStage(s).reachableIds);
  const plats = s.platforms.filter((p) => reach.has(p.id));
  const along = (q: { x0: number; x1: number; y: number }) => {
    const on = plats.filter((p) => Math.abs(p.y - q.y) < 1 && !p.soft && p.x < q.x1 && p.x + p.width > q.x0).sort((a, b) => a.x - b.x);
    let x = q.x0;
    for (const p of on) if (p.x <= x + 1) x = Math.max(x, p.x + p.width);
    return x >= q.x1 - 1;
  };
  return [
    ...(w.beds ?? []).map((q) => ({ row: 'softBeds', at: `${q.x}`, reached: plats.some((p) => !!p.soft && q.x > p.x && q.x < p.x + p.width && p.y <= q.y && p.y > q.y - 120) })),
    ...(w.trolleys ?? []).map((q) => ({ row: 'trolleys', at: `${q.x0}..${q.x1}`, reached: q.rail ? floorAt(q.x0, q.y) && floorAt(q.x1, q.y) : along(q) })),
    ...(w.followers ?? []).map((q) => ({ row: 'chairs', at: `${q.x0}..${q.x1}`, reached: along(q) })),
    ...(w.dining ?? []).map((q) => ({ row: 'dining', at: `${q.x0}..${q.x1}`, reached: reach.has(q.id as number) })),
    ...(w.web?.groups ?? []).map((g) => ({ row: 'pads', at: `${g.pads[0].x}..${g.pads[g.pads.length - 1].x}`, reached: g.pads.every((p) => reach.has(p.plat)) })),
    ...(w.web?.silk ?? []).map((q) => ({ row: 'silkLines', at: `${q.x}`, reached: plats.some((p) => q.x > p.x - 320 && q.x < p.x + p.width + 320 && Math.abs(p.y - q.bottom) <= 320) })),
    ...(f?.cream ?? []).map((q) => ({ row: 'cream', at: `${q.x0}..${q.x1}`, reached: plats.some((p) => !!p.soft && Math.abs(p.y - q.y) <= 40 && p.x < q.x1 && p.x + p.width > q.x0) })),
    ...(f?.bridges ?? []).map((q) => ({ row: 'jellies', at: `${q.x0}`, reached: q.ids.every((i) => reach.has(i)) })),
    ...(f?.cookies ?? []).filter((q) => !f!.drops.some((d) => d.cookie === q.id)).map((q) => ({ row: 'cookies', at: `${q.x}`, reached: reach.has(q.id) })),
    ...(f?.drops ?? []).map((q) => ({ row: 'cookieDrops', at: `${q.x0}..${q.x1}`, reached: reach.has(q.cookie) && reach.has(q.jelly) })),
    ...(f?.beetles ?? []).map((q) => ({ row: 'beetles', at: `${q.x}`, reached: reach.has(q.id) })),
    ...(g?.cloths ?? []).map((q) => ({ row: 'cloths', at: `${q.x0}..${q.x1}`, reached: along(q) })),
    // (a butler over a trolley's rail pours on the ride, over the gap: reached by a rail on his height that runs under him, both its banks reached)
    ...(g?.pourers ?? []).map((q) => { const x = (q.x0 + q.x1) / 2, r = (w.trolleys ?? []).filter((k) => k.rail && Math.abs(k.y - q.y) < 1 && k.x0 < x && k.x1 > x); return { row: 'butlers2', at: `${x}`, reached: q.rail ? r.some((k) => floorAt(k.x0, k.y) && floorAt(k.x1, k.y)) : floorAt(x, q.y) }; }),
    ...(g?.cuppers ?? []).map((q) => ({ row: 'butlers2', at: `${q.x}`, reached: floorAt(q.x, q.y) })),
    ...(w.butlers ?? []).map((q) => ({ row: 'trayButlers', at: `${q.x}`, reached: floorAt(q.x, q.y) })),
    ...(g?.thirsty ?? []).map((q) => ({ row: 'thirsty', at: `${q.x}`, reached: floorAt(q.x, q.y) })),
    ...(g?.tugs ?? []).map((q) => ({ row: 'tugs', at: `${q.x}`, reached: floorAt(q.x, q.y) })),
    // (a flower's steps come and go; the level check counts each as there, one place a step: comesAndGoes.ts asIfThere)
    ...(w.moons ?? []).map((q) => ({ row: 'moons', at: `${q.x}`, reached: q.steps.every((k) => reach.has((k.bark ?? k.petal) as number)) })),
    ...(w.rooms?.rooms ?? []).map((q) => ({ row: 'rooms', at: `${q.x0}..${q.x1}`, reached: floorAt(q.door.x, q.door.floor) && floorAt(q.out.x, q.out.floor) })),
    ...(d?.posts ?? []).map((q) => ({ row: 'posts', at: `${q.x}`, reached: plats.some((p) => Math.abs(p.y - q.y) < 1 && q.x >= p.x && q.x <= p.x + p.width) })),
    ...(d?.steams ?? []).map((q) => ({ row: 'steam', at: `${q.x}`, reached: plats.some((p) => Math.abs(p.y - q.floor) < 1 && q.x >= p.x && q.x <= p.x + p.width) })),
    ...(d?.baskets ?? []).map((q) => ({ row: 'basketRows', at: `${q.x}`, reached: reach.has(q.id) })),
  ];
}
/** what is wrong with World 5's own things in a hand-made level's built stage: none laid at all, one its data lays and the stage has not, or
 *  one he never comes to */
export function w5Faults(id: string, beats: ReadonlyArray<object>, s: ReturnType<typeof generateStage>): string[] {
  const got = w5Laid(s), out: string[] = [];
  if (!got.some((q) => q.reached)) out.push(`${id}: hand-made, lays none of World 5's kinds (${Object.values(W5_ROWS).map((r) => r.kind).join(', ')}) built and reachable`);
  for (const [row, { kind, n }] of Object.entries(W5_ROWS)) {
    const want = beats.reduce((m: number, b) => m + ((b as Record<string, never[] | undefined>)[row] ?? []).reduce((k: number, r) => k + (n?.(r) ?? 1), 0), 0);
    const mine = got.filter((q) => q.row === row);
    if (mine.length !== want) out.push(`${id}: its data lays ${want} ${row} (${kind}), its stage has ${mine.length}`);
    for (const q of mine) if (!q.reached) out.push(`${id}: the ${kind} at ${q.at} is never reached`);
  }
  return out;
}
