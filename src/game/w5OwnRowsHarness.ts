import type { generateStage } from './stageGenerator.ts';
import { validateStage } from './levelCheck.ts';

/** WORLD 5's OWN THINGS IN A HAND-MADE LEVEL (the lead's ruling, 12-22: the test learns World 5's own rows and gets stricter): each beat row
 *  (direct/lay.ts Beat) that lays one, and the kind it stands for. Any of them makes the level World 5's (HAND_KINDS), and EVERY one its data
 *  lays is built and reachable, one for one (w5Faults), so a piece that is declared and lost, or laid where he never comes, is red. A new
 *  piece of World 5 cannot be missed here: w5OwnRows.test.ts holds this list and W5_OTHER to the lists lay.ts builds */
export const W5_ROWS: Readonly<Record<string, { kind: string; built: string }>> = {
  softBeds: { kind: 'soft bed', built: 'beds' }, trolleys: { kind: 'trolley', built: 'trolleys' }, chairs: { kind: 'chair', built: 'followers' },
  dining: { kind: 'dining', built: 'dining' }, pads: { kind: 'leaf pad', built: 'web' }, silkLines: { kind: 'silk line', built: 'web' },
};
/** what else lay.ts builds for World 5, and why none of it makes a level World 5's by itself: dressing, a find, a hop or a bounce any world
 *  has under another look, the light */
export const W5_OTHER = ['light', 'stumps', 'props', 'shy', 'carvings', 'tables', 'firefly', 'cushions', 'blooms'];
export type W5Built = {
  beds?: Array<{ x: number; y: number }>; trolleys?: Array<{ x0: number; x1: number; y: number }>; followers?: Array<{ x0: number; x1: number; y: number }>;
  dining?: Array<{ x0: number; x1: number; y: number; up: number; id?: number }>;
  web?: { groups?: Array<{ pads: Array<{ x: number; y: number; plat: number }> }>; silk?: Array<{ x: number; bottom: number }> };
};
/** World 5's own things of a BUILT stage, by beat row: one entry for each the data asks for, and whether he can come to it (validateStage's
 *  reachableIds): a bed by its soft floor; a trolley and a stretch of chairs by a hard floor along the whole of it; a dining piece and every
 *  leaf by its own floor; a silk line by a floor within a jump of its foot */
export function w5Laid(s: ReturnType<typeof generateStage>): Array<{ row: string; at: string; reached: boolean }> {
  const w = (s as { proto?: { w5?: W5Built } }).proto?.w5 ?? {};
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
    ...(w.trolleys ?? []).map((q) => ({ row: 'trolleys', at: `${q.x0}..${q.x1}`, reached: along(q) })),
    ...(w.followers ?? []).map((q) => ({ row: 'chairs', at: `${q.x0}..${q.x1}`, reached: along(q) })),
    ...(w.dining ?? []).map((q) => ({ row: 'dining', at: `${q.x0}..${q.x1}`, reached: reach.has(q.id as number) })),
    ...(w.web?.groups ?? []).map((g) => ({ row: 'pads', at: `${g.pads[0].x}..${g.pads[g.pads.length - 1].x}`, reached: g.pads.every((p) => reach.has(p.plat)) })),
    ...(w.web?.silk ?? []).map((q) => ({ row: 'silkLines', at: `${q.x}`, reached: plats.some((p) => q.x > p.x - 320 && q.x < p.x + p.width + 320 && Math.abs(p.y - q.bottom) <= 320) })),
  ];
}
/** what is wrong with World 5's own things in a hand-made level's built stage: none laid at all, one its data lays and the stage has not, or
 *  one he never comes to */
export function w5Faults(id: string, beats: ReadonlyArray<object>, s: ReturnType<typeof generateStage>): string[] {
  const got = w5Laid(s), out: string[] = [];
  if (!got.some((q) => q.reached)) out.push(`${id}: hand-made, lays none of World 5's kinds (${Object.values(W5_ROWS).map((r) => r.kind).join(', ')}) built and reachable`);
  for (const [row, { kind }] of Object.entries(W5_ROWS)) {
    const want = beats.reduce((n: number, b) => n + ((b as Record<string, unknown[] | undefined>)[row]?.length ?? 0), 0);
    const mine = got.filter((q) => q.row === row);
    if (mine.length !== want) out.push(`${id}: its data lays ${want} ${row} (${kind}), its stage has ${mine.length}`);
    for (const q of mine) if (!q.reached) out.push(`${id}: the ${kind} at ${q.at} is never reached`);
  }
  return out;
}
