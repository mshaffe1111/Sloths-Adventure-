/**
 * eagleBoot — 4-10 ANEW FOR THE DRAW CHECK (ENG-W5G): the check only sets him down, and there no wind blows yet. With this it is round two at its fullest: two winds, all three chimes, one ringing, her shadow on the ground, she over him, the nest:
 * PERF_BOOT=/tools/engine/eagleBoot.ts PERF_SPOT_AT=$(npx tsx tools/engine/eagleBoot.ts) DRAWCHECK_SCENARIOS=4-77 node tools/perf/drawcheck.mjs
 */
import type { Sky } from '../../src/game/whosHigher.ts';
interface Piece { g?: { part: string; rounds: Array<{ S?: Sky }> } }
/** (EAGLE_SKY's, direct/eagleHarness.ts: brought in here before the game's entry, that file kept the game from ever starting) */
const FLOOR = 1100, L = [170, 450, 730];
if (typeof window !== 'undefined') {
  const w = window as unknown as { __perf?: { engine(): { pieces: Piece[] } | null } };
  const set = () => {
    const S = w.__perf?.engine?.()?.pieces?.find((q) => q.g?.rounds?.[0]?.S)?.g?.rounds[0].S;
    if (S) { S.round = 1; if (S.winds.length !== 2) { S.winds.length = 0; for (const lane of [0, 1]) S.winds.push({ x: L[lane], t: 1, lasts: 9, top: 340, lane }); } for (const q of S.winds) q.t = 1; S.rings = { lane: 2, other: -1, t: 0.3 }; S.mark = { x: 560, fixed: true }; }
    requestAnimationFrame(set);
  };
  requestAnimationFrame(set);
} else console.log(L.map((x) => `${x + 40}:${FLOOR}`).join(','));
