/**
 * lampsboot — 9-4 FOR THE DRAW CHECK (ENG-W9FIRE): the check sets him down along the road, where no lamp is lit yet, and would count a black picture. With this every lamp behind him burns, so it counts the lit road, the dark
 * before him and what comes out of it: PERF_BOOT=/tools/engine/lampsboot.ts DRAWCHECK_SCENARIOS=9-55 node tools/perf/drawcheck.mjs
 */
interface Road { kind: string; t: number; row: { stands: Array<{ edge: number }> }; runs: Array<{ done: boolean; lit: number[] }> }
const w = window as unknown as { __perf?: { engine(): { player: { x: number }; pieces: Road[] } | null } };
const light = () => {
  const e = w.__perf?.engine?.(), R = e?.pieces?.find((q) => q.kind === 'lampRoad');
  if (e && R) R.row.stands.forEach((s, i) => { if (s.edge < e.player.x + 40 && !R.runs[i].done) { R.runs[i].done = true; R.runs[i].lit = R.runs[i].lit.map(() => Math.max(0.01, R.t - 2)); } });
  requestAnimationFrame(light);
};
requestAnimationFrame(light);
