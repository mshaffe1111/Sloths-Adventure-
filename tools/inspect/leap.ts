/**
 * THE FULL LEAP's reach (ENG-W5H 12-22): a running jump, a second jump at the top of it, the leaf held to the far side. FLOWN on the real engine
 * (Normal; tools/engine/w5hleap.ts's toy, 20 px steps of the gap): the widest gap (px, lip to lip) that is crossed with the second press 0.30, 0.40 and
 * 0.47 s after the first, by how far the far side is over the near one (px; minus is under). Past the table's ends it is not claimed.
 */
const FLOWN: ReadonlyArray<readonly [up: number, gap: number]> = [[-200, 660], [-146, 640], [-100, 640], [-50, 620], [0, 580], [30, 520], [60, 460], [80, 420], [100, 360], [125, 320], [140, 280]];
export function leapReach(up: number): number {
  if (up < FLOWN[0][0] || up > FLOWN[FLOWN.length - 1][0]) return 0;
  const i = Math.max(1, FLOWN.findIndex(([u]) => u >= up)), [u0, g0] = FLOWN[i - 1], [u1, g1] = FLOWN[i];
  return g0 + ((g1 - g0) * (up - u0)) / (u1 - u0);
}
export const leapable = (gap: number, up: number): boolean => gap <= leapReach(up);

interface Pt { x: number; y: number }
interface Carriers {
  moons?: ReadonlyArray<{ steps: ReadonlyArray<Pt & { w: number }> }>;
  web?: { groups?: ReadonlyArray<{ pads: readonly Pt[]; from?: { by: string; x: number }; to?: { by: string; x: number } }>; silk?: ReadonlyArray<{ x: number }> };
}
/** a gap narrower than this is a jump's, never a leap's (px, lip to lip) */
export const LEAST = 200;
/** a place this near a lip is a plain hop from it (px, its middle to the lip; and up or down) */
const NEAR = { x: 170, y: 110 };
/** World 5's rows that never take him over a gap: what he looks at, walks past or is told, and the two kinds read by their sets below. EVERY OTHER kind
 *  does, a kind not yet thought of too: a leap wrongly held back is seen at once (he waits), a leap wrongly offered flies him past the piece */
const NO_WAY = new Set(['moons', 'web', 'rooms', 'props', 'beds', 'light', 'lights', 'firefly', 'figures', 'butlers', 'stumps', 'carvings', 'tables']);
/** how far over and under the lips a piece in the gap still carries him (px) */
const BAND = { over: 420, under: 330 };
/** every place a row names, however deep: an x or a stretch x0..x1, with its height where it has one */
function places(q: unknown, out: Array<{ x0: number; x1: number; y?: number }> = []): Array<{ x0: number; x1: number; y?: number }> {
  if (!q || typeof q !== 'object') return out;
  const r = q as Record<string, unknown>, n = (k: string) => (typeof r[k] === 'number' ? (r[k] as number) : undefined);
  const x0 = n('x0') ?? n('x'), x1 = n('x1') ?? n('x');
  if (x0 !== undefined && x1 !== undefined) out.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y: n('y') ?? n('floor') });
  for (const v of Object.values(r)) places(v, out);
  return out;
}
/**
 * Is there an EASIER WAY over the gap from lip `a` to lip `b`, one that comes and goes or has yet to open (ENG-W5JOIN's finds, 12-22: over a shut leaf
 * web, then past a trolley on its rail, the leap read as the way on)? He waits for it. World 5's pieces, by the stage's own rows:
 *   leaf groups, moon steps   one of a set's places a hop from the near lip and one a hop from the far lip (or the set starts or ends at a line hung in
 *                             the gap). A set that only leads up to the near lip (5-9's last room) is no way over
 *   everything else           (a trolley on its rail, a drawer, a bloom, a jelly, a chair) anything of it in the gap, but for NO_WAY's kinds; and steam
 *   a basket                  a thin floor hung in the gap at the lips' own height
 *   the ground itself         floors at that height going on past a lip (he stands on a low table), so that no open stretch is as wide as a leap
 */
export function carriedOver(stage: unknown, a: Pt, b: Pt): boolean {
  const st = stage as { proto?: { w5?: Carriers }; updrafts?: ReadonlyArray<{ x0: number; x1: number; top: number; bottom: number }>; platforms?: ReadonlyArray<{ x: number; y: number; width: number; height: number; broken?: boolean }> };
  const lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x), top = Math.min(a.y, b.y), low = Math.max(a.y, b.y);
  const inGap = (x: number) => x > lo && x < hi;
  if ((st.updrafts ?? []).some((q) => q.x0 < hi && q.x1 > lo && q.top < low + BAND.under && q.bottom > top - BAND.over)) return true;
  if ((st.platforms ?? []).some((q) => !q.broken && q.height < 50 && q.x > lo + 20 && q.x + q.width < hi - 20 && q.y > top - NEAR.y && q.y < low + 40)) return true;
  let from0 = lo, open = 0;
  for (const q of (st.platforms ?? []).filter((c) => !c.broken && c.x < hi && c.x + c.width > lo && c.y > top - NEAR.y && c.y < low + 40).sort((c, d) => c.x - d.x)) { open = Math.max(open, q.x - from0); from0 = Math.max(from0, q.x + q.width); }
  if (Math.max(open, hi - from0) < LEAST) return true;
  const w5 = st.proto?.w5;
  if (!w5) return false;
  for (const [kind, rows] of Object.entries(w5)) {
    if (!NO_WAY.has(kind) && places(rows).some((q) => q.x0 < hi && q.x1 > lo && (q.y === undefined || (q.y > top - BAND.over && q.y < low + BAND.under)))) return true;
  }
  const near = (q: Pt, lip: Pt) => Math.abs(q.x - lip.x) <= NEAR.x && Math.abs(q.y - lip.y) <= NEAR.y;
  const sets = [...(w5.moons ?? []).map((m) => ({ at: m.steps as readonly Pt[], off: false, line: false })), ...(w5.web?.groups ?? []).map((g) => ({ at: g.pads, off: g.from?.by === 'liana' && inGap(g.from.x), line: g.to?.by === 'liana' && inGap(g.to.x) }))];
  if ((w5.web?.silk ?? []).some((q) => inGap(q.x))) return true;
  // (sets that follow each other over the same gap are one way over)
  const over = sets.filter((s) => s.at.some((q) => inGap(q.x))), from = over.some((s) => s.off || s.at.some((q) => near(q, a))), to = over.some((s) => s.line || s.at.some((q) => near(q, b)));
  return from && to;
}
/** Does anything tall stand in the gap from lip `a` to lip `b`, at the leap's height? Then it is no gap he leaps (the tracer's rule and the bots') */
export function tallBetween(floors: ReadonlyArray<{ x: number; y: number; width: number; height: number; broken?: boolean }>, a: Pt, b: Pt): boolean {
  const lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x), top = Math.min(a.y, b.y);
  return floors.some((c) => !c.broken && c.height >= 50 && c.x < hi && c.x + c.width > lo && c.y < top - 40 && c.y + c.height > top - 160);
}
