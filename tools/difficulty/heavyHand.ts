/**
 * 7-7 WHOLE, PLAYED ON FOOT FROM THE FIRST DOOR TO THE LAST (DIRECT-62; direct/heavyHarness.ts, toy 7-57) by ENG-W6HERD's hand (brinkHand.ts), which knows the right rows. So it says
 * that the whole can be walked in one go, and how long that takes; whether anybody finds the way is for a person to say.
 *   npx tsx tools/difficulty/heavyHand.ts [--n 4]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { HEAVY_ROOMS, HEAVY_TOY, heavyLayout } from '../../src/game/direct/heavyHarness.ts';
import type { RollerPiece } from '../../src/game/pieces/rollerPiece.ts';
import { playBrink } from './brinkHand.ts';
import type { Who } from './hand.ts';

export interface HeavyPlay { done: boolean; seconds: number; laughs: number; /** when each room's door is behind him (s) */ at: number[]; hp: number; log: string[] }
export function playHeavy(setting: 'normal' | 'easy', who: Who, seed: number): HeavyPlay {
  const sim = chairToy(HEAVY_TOY, (s) => heavyLayout(s), setting), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece;
  const at: number[] = [], log: string[] = [], p = sim.p;
  // (to the right; a step in his way, he hops up)
  const walk = (x: number) => { for (let end = sim.t + 14, was = p.x, k = 1, hop = 0; sim.t < end && p.x < x; k++) { if (k % 8 === 0) { if (p.x - was < 4 && p.grounded) hop = 10; was = p.x; } sim.frame({ right: true, ...(hop ? { jump: true, press: hop === 10 } : {}) }); hop = Math.max(0, hop - 1); } return p.x >= x; };
  for (const [i, room] of HEAVY_ROOMS.entries()) {
    if (!walk(piece.rows[i].edges!.bounds[0] - 44)) { log.push(`he does not get to room ${room.n} (x ${Math.round(p.x)})`); break; }
    for (let k = 0; k < 10; k++) sim.frame({});
    const q = playBrink(room, setting, who, seed * 10 + i, 0, undefined, false, { sim, row: i });
    if (!q.done) { log.push(`room ${room.n}:`, ...q.log); break; }
    at.push(sim.t);
  }
  const done = at.length === HEAVY_ROOMS.length; const home = done && walk(heavyLayout(setting).exit.x);
  return { done: home, seconds: sim.t, laughs: piece.log.filter((e) => e.what === 'laugh').length, at, hp: p.hp, log };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 4; let bad = 0;
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const v = Array.from({ length: n }, (_, k) => playHeavy(s, who, k + 1)), ok = v.filter((q) => q.done), mean = (f: (q: HeavyPlay) => number) => ok.reduce((x, q) => x + f(q), 0) / Math.max(1, ok.length);
    bad += n - ok.length;
    console.log(`${s.padEnd(6)} ${who.padEnd(8)} out ${ok.length} of ${n}; ${mean((q) => q.seconds).toFixed(0)} s; laughs ${mean((q) => q.laughs).toFixed(1)}; each room done at ${HEAVY_ROOMS.map((r, k) => `${r.n} ${mean((q) => q.at[k]).toFixed(0)}`).join(', ')}`);
    for (const f of v.filter((q) => !q.done).slice(0, 1)) console.log(`    ${f.log.join('\n    ')} (at ${f.seconds.toFixed(0)} s)`);
  }
  if (bad) process.exitCode = 1;
}
