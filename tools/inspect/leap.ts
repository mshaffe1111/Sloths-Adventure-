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
/** a place this near a lip is a plain hop from it (px, its middle to the lip; and up or down) */
const NEAR = { x: 170, y: 110 };
/**
 * Is there an EASIER WAY over the gap from lip `a` to lip `b`, one that comes and goes (ENG-W5JOIN's find, 12-22: over a shut leaf web the leap read as
 * the way on, and the bots flew past the web)? World 5's leaf groups and moon steps, by the stage's own rows: one of a set's places a hop from the near
 * lip and one a hop from the far lip (or the set starts or ends at a line hung in the gap): he waits for those. A set that only leads up to the near lip (5-9's
 * last room) is no way over.
 */
export function carriedOver(stage: unknown, a: Pt, b: Pt): boolean {
  const w5 = (stage as { proto?: { w5?: Carriers } }).proto?.w5;
  if (!w5) return false;
  const near = (q: Pt, lip: Pt) => Math.abs(q.x - lip.x) <= NEAR.x && Math.abs(q.y - lip.y) <= NEAR.y;
  const inGap = (x: number) => x > Math.min(a.x, b.x) && x < Math.max(a.x, b.x);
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
