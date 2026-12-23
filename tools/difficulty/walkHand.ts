/**
 * THE SLEEPWALK PLAYED BY A HUMAN HAND (8-1's walk; tools/difficulty/hand.ts HANDS): the road round the tall tree, on the real engine. He sees a hole when
 * it is SEE s ahead of him, and means to tap as he comes to its last light; his tap is late by a random bit, now and then he taps for no reason or not
 * at all. A miss sets him down, he goes back to the bloom and lets go again.   npx tsx tools/difficulty/walkHand.ts [--n 60]
 * The habits are GUESSES. It says how many tries a late thumb costs, not whether a child understands the hop.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { TREE as T, WALK_TOY, walkToyLayout } from '../../src/game/direct/walkHarness.ts';
import { WALK } from '../../src/game/sleepWalk.ts';
import type { SleepPiece } from '../../src/game/pieces/sleepPiece.ts';
import { HANDS, type Who } from './hand.ts';

/** he means to tap this far before the hole (px of road); a tap for nothing, a hole he sleeps through himself: one in this many holes */
const AIM: Record<Who, number> = { sure: 30, ordinary: 40, child: 55 }, WILD: Record<Who, number> = { sure: 60, ordinary: 25, child: 9 }, MISS: Record<Who, number> = { sure: 80, ordinary: 30, child: 12 };
export function play(setting: 'normal' | 'easy', who: Who, seed: number, cap = 300) {
  const sim = chairToy(WALK_TOY, walkToyLayout, setting), piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece, g = (sim.e as unknown as { input: { touchesDown: number; touchesBegun: number } }).input;
  let r = seed * 7919 + 13, due = Infinity, hole = -2;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, t0 = sim.t, late = HANDS[who].late, road = piece.rows[0].road!;
  for (; !piece.night && sim.t - t0 < cap; ) {
    const w = piece.walks[0], p = sim.p;
    if (w) {
      g.touchesDown = 0;
      const i = w.air >= 0 ? hole : road.holes.findIndex((h) => w.s < h.b - WALK.foot);
      if (w.phase === 'walk' && i >= 0 && i !== hole && w.s >= road.holes[i].a - AIM[who] - 40) {
        hole = i;
        const until = Math.max(0, road.holes[i].a - AIM[who] - w.s) / WALK.speed;
        due = rnd() < 1 / MISS[who] && !w.marks ? Infinity : rnd() < 1 / WILD[who] ? sim.t : sim.t + until + (rnd() - 0.35) * late;
      }
      if (w.marks && due === Infinity) due = sim.t + 0.3 + rnd() * late;
      if (sim.t >= due) { g.touchesBegun++; due = Infinity; if (road.holes[hole] && w.s + WALK.hop.px < road.holes[hole].a + 5) hole = -2; }
      sim.frame({});
      if (!piece.walks[0]) { hole = -2; due = Infinity; }
      continue;
    }
    // (back to the bloom, a finger down, then off)
    const x = T.bloom - 56;
    if (p.y > 1004) { g.touchesDown = 1; const wall = p.grounded && Math.abs(p.vx) < 5; sim.frame({ left: true, press: wall, jump: wall || p.vy < 0 }); }
    else if (Math.abs(p.x - x) > 14) { if (!g.touchesDown) { g.touchesDown = 1; g.touchesBegun++; } sim.frame(p.x < x ? { right: true } : { left: true }); }
    else { g.touchesDown = 0; sim.frame({}); }
  }
  const at = piece.walkLog.filter((q) => q.what === 'miss').map((q) => road.holes.findIndex((h) => q.s < h.b) + 1), misses = at.length;
  return { done: piece.night, seconds: sim.t - t0, misses, at };
}
function main() {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 60;
  let bad = 0;
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = Array.from({ length: n }, (_, k) => play(s, who, k + 1)), holes = [1, 2, 3, 4, 5].map((h) => q.reduce((x, z) => x + z.at.filter((v) => v === h).length, 0));
    bad += q.filter((z) => !z.done).length;
    console.log(`${s.padEnd(6)} ${who.padEnd(8)} to the top ${q.filter((z) => z.done).length} of ${n}; misses a play ${(q.reduce((x, z) => x + z.misses, 0) / n).toFixed(2)}, at most ${Math.max(...q.map((z) => z.misses))}, by hole ${holes.join(' ')}; ${(q.reduce((x, z) => x + z.seconds, 0) / n).toFixed(0)} s, the longest ${Math.max(...q.map((z) => z.seconds)).toFixed(0)}`);
  }
  console.log(`walkHand: ${6 * n} plays, ${bad} not to the top`);
  if (bad) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
