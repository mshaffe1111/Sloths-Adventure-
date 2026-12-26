/**
 * jackfruit — THE JACKFRUIT (World 6; ENG-W6MUD): a joke in two halves, levels apart.
 *   up     a springy root by the way with a jackfruit on its tip: he steps on it, and off the top of the picture it goes, whistling
 *   down   much later: a whistle, louder and lower, a shadow on the ground, and the same fruit lands and stays. Never on him: he stands where it
 *          would come down, and it comes down beside him
 * Each once, when he comes; it hurts nobody and nothing waits on it. A line waits on JACK_UP or JACK_DOWN.
 * A level lays rows (direct/lay.ts Beat.jackfruit); pieces/jackfruitPiece.ts runs and draws them. No stage id, world number or x of its own.
 */
import type { Platform } from './types.ts';

export interface JackRow { x: number; floor: number; way: 'up' | 'down' }
/** the moments, for a line that waits on one */
export const JACK_UP = 'jackfruit:up', JACK_DOWN = 'jackfruit:down';
export const jackMoments = (beats: ReadonlyArray<{ jackfruit?: readonly JackRow[] }>): string[] =>
  beats.flatMap((b) => (b.jackfruit ?? []).map((j) => (j.way === 'up' ? JACK_UP : JACK_DOWN)));

/**
 * `on`: how near the root's middle his feet count as on it (px); `bend`: it gives, then throws (s); `v`: how fast the fruit goes up (px/s);
 * `see`: he is this near and the whistle begins (px); `whistle`: how long it is heard before it lands (s; Easy longer); `fall`: the last of that
 * is the fall itself (s); `clear`: it lands at least this far from him (px); `root`, `fruit`: their drawn sizes, the root's tip past its middle
 */
export const JACK = { on: 34, bend: 0.2, v: 1050, see: 230, whistle: 2, easy: 1.4, fall: 0.42, clear: 84, root: { w: 132, h: 40, tip: 50 }, fruit: { w: 60, h: 78 } } as const;

/** where it lands: its place, or the nearest clear of him on the same floor */
export function landsAt(row: JackRow, hisX: number, platforms: readonly Platform[]): number {
  if (Math.abs(hisX - row.x) >= JACK.clear) return row.x;
  const f = platforms.find((p) => p.type === 'solid' && !p.broken && Math.abs(p.y - row.floor) < 1.5 && row.x >= p.x && row.x <= p.x + p.width);
  const all = [hisX + JACK.clear, hisX - JACK.clear].filter((x) => !f || (x > f.x + 30 && x < f.x + f.width - 30)).sort((a, b) => Math.abs(a - row.x) - Math.abs(b - row.x));
  return all[0] ?? row.x;
}

/** what is wrong with a level's jackfruit, in words (direct/lay.ts throws them); [] when they are right */
export function jackFaults(rows: readonly JackRow[], platforms: readonly Platform[]): string[] {
  const bad: string[] = [];
  for (const r of rows) {
    const name = `the jackfruit ${r.way} at x ${r.x}`, room = r.way === 'up' ? JACK.root.w / 2 + 10 : JACK.clear * 2 + 30;
    if (r.way !== 'up' && r.way !== 'down') { bad.push(`the jackfruit at x ${r.x}: its way is 'up' or 'down'`); continue; }
    if (!platforms.some((p) => p.type === 'solid' && !p.broken && !p.mud && Math.abs(p.y - r.floor) < 1.5 && r.x - room >= p.x && r.x + room <= p.x + p.width)) bad.push(`${name}: no floor at y ${r.floor} for ${room} px on both sides of it`);
    // (its way through the air: nothing hard over it as far up as a phone shows)
    const x0 = r.way === 'up' ? r.x : r.x - JACK.clear * 2, x1 = r.way === 'up' ? r.x + JACK.root.tip + 40 : r.x + JACK.clear * 2;
    const roof = platforms.find((p) => p.type === 'solid' && !p.broken && p.x < x1 && p.x + p.width > x0 && p.y + p.height <= r.floor - 20 && p.y > r.floor - 700);
    if (roof) bad.push(`${name}: something is over it (at x ${Math.round(roof.x)}, y ${Math.round(roof.y)}): it goes through the open sky`);
    if (rows.filter((q) => q.way === r.way && Math.abs(q.x - r.x) < 600).length > 1) bad.push(`${name}: another one within 600 px: it is a joke told once`);
  }
  return bad;
}
