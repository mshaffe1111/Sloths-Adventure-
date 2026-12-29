/**
 * canopyboot — 9-3 FOR THE DRAW CHECK (ENG-W9FIRE): the check sets him down along the way, and there no insect is where it would be by then, no leaf is open and no bark black: it would count empty places. With this the insect
 * he is set down on is at that step of its ride, the rain begins, and the branches are as black as they get: PERF_BOOT=/tools/engine/canopyboot.ts PERF_SPOT_AT=... DRAWCHECK_SCENARIOS=9-53 node tools/perf/drawcheck.mjs
 * (the spots: `canopySpots`, `npx tsx tools/engine/canopyspots.ts` prints them)
 */
import { STICK } from '../../src/game/stickInsect.ts';
interface Run { phase: string; t: number; k: number; won: number; part: 0 | 1; dx: number; base: number; lift: number; off: number }
interface Row { steps: string[]; next?: { x: number; steps: string[] } }
interface Piece { kind: string; runs: Run[]; rows: Row[]; roots: Array<{ x0: number; x1: number }>; bark: Array<Array<{ x0: number; x1: number; black: boolean }>>; rain: unknown[][]; marks: Array<Array<{ at: number; side: 1 | -1; t: number }>>; mine: Map<unknown, number>; send(i: number, k: number, host: unknown): void }
const w = window as unknown as { __perf?: { engine(): { player: { x: number }; pieces: Piece[]; pieceHost: unknown } | null } };
const home = new Map<Run, number>();
let at = -9999, ride = -1;
const set = () => {
  const e = w.__perf?.engine?.(), K = e?.pieces?.find((q) => q.kind === 'stickInsect'), B = e?.pieces?.find((q) => q.kind === 'emberBranch');
  if (e && K && B && Math.abs(e.player.x - at) > 100) {
    at = e.player.x; ride = -1;
    K.runs.forEach((s, i) => {
      if (!home.has(s)) home.set(s, K.roots[i].x0 - s.dx);
      const h = home.get(s)!, r = K.rows[i]; if (!r.steps.length) return;
      for (const part of [0, 1] as const) { const steps = part ? r.next?.steps ?? [] : r.steps, base = part && r.next ? r.next.x - h : 0, k = Math.round((at - h - base - 150) / STICK.stride); if (k >= 0 && k < steps.length) Object.assign(s, { phase: 'waits', t: 0, k, won: k, part, base, dx: base + k * STICK.stride, lift: 0, off: 0 }), (ride = i), (K.marks[i] = Array.from({ length: STICK.marks.most }, (_, q) => ({ at: 30 + 34 * q, side: q % 3 ? 1 as const : -1 as const, t: 0.4 }))); }
    });
    // (every other piece near him black: where an ember has rolled)
    for (const list of B.bark) list.forEach((b, i) => { if (Math.abs(b.x0 - at) < 700 && i && i < list.length - 1) b.black = i % 3 !== 0; });
  }
  // (the check holds him in the air, so nothing would come: it waits for him. It is made to stay, and what this step brings comes again as soon as it is over)
  if (e && K && ride >= 0) { const s = K.runs[ride]; Object.assign(s, { phase: 'waits', t: 0, off: 0 }); for (const q of K.marks[ride]) q.t = 0.4; if (!K.rain[ride].length && ![...K.mine.values()].includes(ride)) K.send(ride, s.k, e.pieceHost); }
  requestAnimationFrame(set);
};
requestAnimationFrame(set);
