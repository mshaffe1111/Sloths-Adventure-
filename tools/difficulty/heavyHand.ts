/**
 * 7-7 WHOLE, PLAYED ON FOOT FROM THE FIRST DOOR TO THE LAST (DIRECT-62; direct/level77.ts, toy 7-57) by ENG-W6HERD's hand (brinkHand.ts), which knows the right rows. So it says
 * that the whole can be walked in one go, and how long that takes; whether anybody finds the way is for a person to say.
 *   npx tsx tools/difficulty/heavyHand.ts [--n 4]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { HEAVY_ROOMS, HEAVY_TOY, heavyLayout, isRest } from '../../src/game/direct/level77.ts';
import type { BrinkRoom } from '../../src/game/direct/brinkLay.ts';
import type { RollerPiece } from '../../src/game/pieces/rollerPiece.ts';
import { playBrink } from './brinkHand.ts';
import type { Who } from './hand.ts';

/** where he stands to wait for the arms (px past them) */
export const STANDS = { at: 120 };
export interface HeavyPlay { done: boolean; seconds: number; laughs: number; /** when each room's door is behind him (s) */ at: number[]; hp: number; /** he has the bear */ bear: boolean; log: string[] }
/** `bear`: he fetches it, or walks by; `watch`: asked after every step */
export function playHeavy(setting: 'normal' | 'easy', who: Who, seed: number, bear = false, watch?: (p: { x: number; y: number }) => void): HeavyPlay {
  const sim = chairToy(HEAVY_TOY, (s) => heavyLayout(s), setting), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece;
  const at: number[] = [], log: string[] = [], p = sim.p;
  if (watch) { const step = sim.frame.bind(sim); sim.frame = (pad) => { step(pad); watch(p); }; }
  // (to the right; a step in his way, he hops up)
  const walk = (x: number) => { for (let end = sim.t + 14, was = p.x, k = 1, hop = 0; sim.t < end && p.x < x; k++) { if (k % 8 === 0) { if (p.x - was < 4 && p.grounded) hop = 10; was = p.x; } sim.frame({ right: true, ...(hop ? { jump: true, press: hop === 10 } : {}) }); hop = Math.max(0, hop - 1); } return p.x >= x; };
  /** behind the slope: back over it to its other side, his last lean, after it down the long way, over the hands, and wait for them */
  const arms = (i: number) => {
    const s = piece.stones.find((z) => z.row === i)!, a = piece.rows[i].edges!.arms!, o = piece.arms[i]!, till = (pad: () => object, done: () => boolean, cap: number) => { for (const end = sim.t + cap; sim.t < end && !done(); ) sim.frame(pad()); return done(); };
    let held = 0; const over = (d: 1 | -1, near: () => boolean) => () => { held -= 1 / 30; const pad = d > 0 ? { right: true } : { left: true }; if (p.grounded && near() && held <= 0) { held = 0.4; return { ...pad, press: true, jump: true }; } return { ...pad, jump: held > 0.1 }; };
    // (on the way down he jumps for a petal that hangs over it: whoever's thumb is held right has something to do there)
    const high = () => sim.collectibles.some((c) => c.type === 'flower' && !c.collected && c.y < p.y - 80 && c.x - p.x > 30 && c.x - p.x < 110);
    const back = till(over(-1, () => p.x - s.r.x - 26 < 90 && p.x > s.r.x), () => p.x < s.r.x - 30 && p.grounded, 6);
    till(() => ({}), () => Math.abs(p.vx) < 1, 1);
    return back && till(() => ({ right: true }), () => s.r.loose, 9) && till(over(1, () => (p.x > a.x - 160 && p.x < a.x + 40) || high()), () => p.x > a.x + 110 && p.grounded, 20) && till(() => (Math.abs(p.x - a.x - STANDS.at) < 12 ? {} : p.x > a.x + STANDS.at ? { left: true } : { right: true }), () => o.k >= 1, 20);
  };
  const until = (pad: () => object, done: () => boolean, cap: number) => { for (const end = sim.t + cap; sim.t < end && !done(); ) sim.frame(pad()); return done(); };
  const got = () => sim.collectibles.some((c) => c.findId === 'w7_keepsake' && c.collected);
  for (const [i, room] of HEAVY_ROOMS.entries()) {
    if (!walk(piece.rows[i].edges!.bounds[0] - 44)) { log.push(`he does not get to room ${room.n} (x ${Math.round(p.x)})`); break; }
    for (let k = 0; k < 10; k++) sim.frame({});
    if (isRest(room)) {
      if (bear) {
        // (he leans it on before him, to the shelf, gets up on its back, and jumps twice)
        const X = piece.rows[i].edges!.bounds[0], s = piece.stones.find((z) => z.row === i)!, mid = () => s.r.x + s.s.size / 2 - X;
        until(() => ({ right: true }), () => mid() > 516, 20); until(() => ({}), () => s.r.phase === 'sleep', 3);
        const to = (x: number) => (p.x > X + x + 9 ? { left: true } : p.x < X + x - 9 ? { right: true } : {});
        for (let n = 0; n < 5 && !got(); n++) {
          until(() => to(444), () => Math.abs(p.x - X - 444) < 10 && p.grounded && Math.abs(p.vx) < 30, 4);
          let k = 0; until(() => ({ jump: k < 14, press: k++ === 0, ...to(516) }), () => k > 6 && p.grounded, 2);
          if (p.y > 1000 - 70) continue;
          until(() => ({}), () => Math.abs(p.vx) < 5, 1); k = 0;
          until(() => ({ jump: k < 30 && k !== 10, press: k === 0 || k === 11, ...(k++ > 9 ? to(600) : {}) }), () => k > 20 && p.grounded, 3);
          if (p.y < 1000 - 220) until(() => ({ down: true }), got, 2.5);
        }
      }
      if (!walk(piece.rows[i].edges!.bounds[1] + 60)) { log.push(`the rest: he does not get by (x ${Math.round(p.x)})`); break; }
      at.push(sim.t); continue;
    }
    const q = playBrink(room as BrinkRoom, setting, who, seed * 10 + i, 0, undefined, false, { sim, row: i });
    // (the great hand's hollow is right under its fingers: he steps down on to the sleeper's back, where the map has no spot; the wall is down, so he walks on)
    if (!q.done && !(piece.ways[i].k >= 1 && !room.arms && walk(piece.rows[i].edges!.bounds[1] + 40))) { log.push(`room ${room.n}:`, ...q.log); break; }
    if (room.arms && !arms(i)) { log.push(`the arms: he at ${Math.round(p.x - piece.rows[i].edges!.arms!.x)} from them, the stone ${piece.stones.filter((z) => z.row === i)[0].r.phase}`); break; }
    at.push(sim.t);
  }
  const done = at.length === HEAVY_ROOMS.length; const home = done && walk(heavyLayout(setting).exit.x);
  return { done: home, seconds: sim.t, laughs: piece.log.filter((e) => e.what === 'laugh').length, at, hp: p.hp, bear: got(), log };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 4; let bad = 0;
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const v = Array.from({ length: n }, (_, k) => playHeavy(s, who, k + 1, k % 2 === 1)), ok = v.filter((q) => q.done), mean = (f: (q: HeavyPlay) => number) => ok.reduce((x, q) => x + f(q), 0) / Math.max(1, ok.length);
    bad += n - ok.length;
    console.log(`${s.padEnd(6)} ${who.padEnd(8)} out ${ok.length} of ${n}; ${mean((q) => q.seconds).toFixed(0)} s; laughs ${mean((q) => q.laughs).toFixed(1)}; the bear ${ok.filter((q) => q.bear).length} (every other one goes for it); each room done at ${HEAVY_ROOMS.map((r, k) => `${r.n} ${mean((q) => q.at[k]).toFixed(0)}`).join(', ')}`);
    for (const f of v.filter((q) => !q.done).slice(0, 1)) console.log(`    ${f.log.join('\n    ')} (at ${f.seconds.toFixed(0)} s)`);
  }
  if (bad) process.exitCode = 1;
}
