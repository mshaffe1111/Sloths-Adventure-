/**
 * THE CLIMBING STONES PLAYED TO THE TOP by a human hand (ENG-W6LEAF; climbStones.ts): the shared hand's three (hand.ts HANDS: each thing he does comes late by a
 * random bit), on the real engine with its real camera. It WAITS for a stone that is not out yet, on whatever it stands on, and hops when it has seen it.
 *   npx tsx tools/difficulty/climbHand.ts [--n 40] [--three] [--wide]          (--wide: a phone held sideways)
 * It knows the rule, so it says whether late thumbs have the time; never whether a child understands it.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { CLIMB_THREE, CLIMB_TOY, climbPlaces, climbToyLayout, type ClimbToy } from '../../src/game/direct/climbStonesHarness.ts';
import type { ClimbStonesPiece } from '../../src/game/pieces/climbStonesPiece.ts';
import { HABITS, HANDS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
/** `fell`: off a hop; `dropped`: his stone went from under him while he waited or was late; `waited`: seconds a stone held its breath for its next place to be seen */
export interface ClimbPlay { done: boolean; seconds: number; fell: number; dropped: number; waited: number; spare: number[]; /** the longest he stood waiting for a stone that was not out yet (s) */ still: number }
export function climbSim(s: Setting, what: ClimbToy = 'one', wide = false): { sim: RealPlay; piece: ClimbStonesPiece } {
  const sim = chairToy(what === 'three' ? CLIMB_THREE : CLIMB_TOY, (q) => climbToyLayout(q, what), s), e = sim.e as unknown as Record<string, unknown> & { resizeCanvas?: () => void };
  // (the rule looks at his screen: the real camera runs, on a phone's own size)
  delete e.updateCamera;
  e.viewCssW = wide ? 844 : 390; e.viewCssH = wide ? 390 : 844;
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece };
}

export function play(setting: Setting, who: Who, seed: number, what: ClimbToy = 'one', wide = false, cap = 300, eye?: (sim: RealPlay, piece: ClimbStonesPiece) => void): ClimbPlay {
  const { sim, piece } = climbSim(setting, what, wide), H = HANDS[who], P = climbPlaces(what), row = piece.rows[0], o: ClimbPlay = { done: false, seconds: 0, fell: 0, dropped: 0, waited: 0, spare: [], still: 0 };
  let r = seed * 7919 + 13;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, t0 = sim.t, out = () => sim.t - t0 > cap, top = P.floors[P.floors.length - 1];
  const frame = (pad: Pad) => { sim.frame(pad); eye?.(sim, piece); };
  for (; !out(); ) {
    if (!sim.p.grounded) { frame({}); continue; }
    if (sim.p.y <= top + 3) break;
    // the lowest thing over his head that is his to take: the next stone's place, or a floor
    const feet = sim.p.y, i = row.ids.indexOf(sim.standingOn), mine = i >= 0 ? piece.runs[0][i] : null;
    const n = P.places.findIndex((q) => q.y < feet - 8), floor = P.floors.filter((y) => y < feet - 8)[0], stone = n >= 0 && P.places[n].y > floor ? n : -1;
    const y = stone >= 0 ? P.places[stone].y : floor, mid = stone >= 0 ? P.places[stone].x : sim.p.x;
    const run = () => piece.runs[0][stone % 3], ready = () => stone < 0 || (run().phase === 'rest' && run().at === Math.floor(stone / 3));
    // he goes where he can hop from, and waits there till it is out
    const lo = i >= 0 ? row.stones[i].places[mine!.at].x - 34 : mid - 62, hi = i >= 0 ? lo + 68 : mid + 62, stand = Math.max(lo, Math.min(hi, sim.p.x < mid ? mid - 62 : mid + 62));
    if (stone >= 0) for (let q = 0; q < 60 && sim.p.grounded && Math.abs(sim.p.x - stand) > 9; q++) frame(sim.p.x < stand ? { right: true } : { left: true });
    const w0 = sim.t;
    while (sim.p.grounded && !ready() && !out()) frame({});
    o.still = Math.max(o.still, sim.t - w0);
    for (let q = 0, w = HABITS.see + rnd() * H.late; q < w / DT && sim.p.grounded; q++) frame({});
    if (!sim.p.grounded) { o.dropped++; while (!sim.p.grounded && !out()) frame({}); continue; }
    if (mine) o.spare.push(mine.phase === 'breath' ? mine.hold - mine.t : 9);
    // one hop (82 px: no second), steered on to it
    frame({ right: sim.p.x < mid - 10, left: sim.p.x > mid + 10, press: true, jump: true });
    for (let air = 0; !sim.p.grounded && air < 3 && !out(); air += DT) { const to = sim.p.x + sim.p.vx * 0.12; frame({ right: to < mid - 10, left: to > mid + 10, jump: air < HABITS.hold }); }
    if (sim.p.y > y + 3) o.fell++;
  }
  o.done = sim.p.y <= top + 3 && !out();
  o.seconds = sim.t - t0;
  o.waited = piece.waited;
  return o;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const n = Number(process.argv[process.argv.indexOf('--n') + 1]) || 40, what: ClimbToy = process.argv.includes('--three') ? 'three' : 'one', wide = process.argv.includes('--wide');
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => play(s, who, k + 1, what, wide)), sum = (f: (p: ClimbPlay) => number) => all.reduce((a, p) => a + f(p), 0);
    const spare = all.flatMap((p) => p.spare).filter((q) => q < 9).sort((a, b) => a - b), m = (q: number) => (spare[Math.floor(q * (spare.length - 1))] ?? NaN).toFixed(2);
    console.log(`${s.padEnd(6)} ${who.padEnd(8)} to the top ${sum((p) => +p.done)}/${n}  ${(sum((p) => p.seconds) / n).toFixed(1)} s  a play: fell ${(sum((p) => p.fell) / n).toFixed(2)}, his stone went from under him ${(sum((p) => p.dropped) / n).toFixed(2)}  left on his stone as he hopped: worst ${m(0)} tenth ${m(0.1)} middle ${m(0.5)}  longest wait for a stone ${Math.max(...all.map((p) => p.still)).toFixed(2)} s, for the eyes ${(sum((p) => p.waited) / n).toFixed(2)} s`);
  }
}
