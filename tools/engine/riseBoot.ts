/**
 * riseBoot — 9-2 FOR THE DRAW CHECK (ART-W6): the check sets him down on a floor, and there no hole is open, nothing blows and the ocelot is not there: it would count an empty shaft. With this the two floors he stands between have a hole in one
 * line that blows, the four under them one each, and the ocelot sits in the roof over him; in the last chimney the fire burns: PERF_BOOT=/tools/engine/riseBoot.ts PERF_SPOT_AT=$(npx tsx tools/engine/riseBoot.ts) DRAWCHECK_SCENARIOS=9-92 node tools/perf/drawcheck.mjs
 */
import { riseLayout } from '../../src/game/direct/riseHarness.ts';
import { riseYs } from '../../src/game/riseHeat.ts';
interface Piece { kind: string; flare: unknown; ys: number[]; at: number; run: { holes: number[]; since: number; brisk: number; last: number }; cat: Record<string, unknown>; midX(c: number): number; row: { floors: Array<{ cells: string }> } }
if (typeof window !== 'undefined') {
  const w = window as unknown as { __perf?: { engine(): { player: { x: number; y: number }; pieces: Piece[] } | null } }; let on = -1;
  const set = () => {
    const e = w.__perf?.engine?.(), H = e?.pieces?.find((q) => q.kind === 'rise');
    if (e && H) { const f = H.ys.findIndex((y) => Math.abs(y - e.player.y) < 30); if (f > 0 && f !== on) on = f; if (on > 0) { for (let g = 1; g < H.ys.length; g++) H.run.holes[g] = g > on || g < on - 7 ? -1 : g >= on - 1 ? 2 : (g * 2) % 3; Object.assign(H.run, { since: 9, last: 2 }); H.flare = on >= 40 && on < H.ys.length - 2 ? { c: 2, top: on + 1, t: 0.4, burns: true } : null; if (on + 1 < H.ys.length) Object.assign(H.cat, { phase: 'lid', t: 1, c: 0, x: H.midX(0), y: H.ys[on + 1] + 26 }); } }
    requestAnimationFrame(set);
  };
  requestAnimationFrame(set);
} else { const row = riseLayout('level').beats[0].rises![0], ys = riseYs(row); console.log([0, 3, 7, 12, 15, 20, 24, 30, 33, 36, 41, ys.length - 1].map((f) => `${row.x + 200}:${ys[f]}`).join(',')); }
