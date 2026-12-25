/**
 * A HAND THAT PLAYS PEPPER AIR (direct/stickHarness.ts; ENG-W6LEAF): one thumb, as a phone hears it: it goes one way, it is on the glass or not, it pulls down. `plan`: at which beds it plants.
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { BOUNCE_TOY, PEPPER as T, pepperLayout } from '../../src/game/direct/stickHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import type { StickPiece } from '../../src/game/pieces/stickPiece.ts';

const LAST = T.beds[T.beds.length - 1];
const pepperWon = (sim: RealPlay): boolean => { const e = sim.e as unknown as { exitTotemReached?: boolean; isGameOver?: boolean }; return !!(e.exitTotemReached || e.isGameOver); };
export const pepperToy = (s: Setting) => { const sim = chairToy(BOUNCE_TOY, pepperLayout, s); return { sim, k: (sim.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'stick') as unknown as StickPiece }; };
/**
 * A CHILD WHO WAS TOLD NOTHING BUT THE ONE LINE (nobody says "plant"): it holds right and stays on the glass; where it gets no further it pulls down now and then, as a thumb will; `lifts`: it lets go now and
 * then for no reason; `never`: it only ever holds. Does it find the tree by itself? `trees`: when each grew
 */
export function childPepper(s: Setting, seed: number, kind: 'child' | 'never' | 'lifts', cap = 240): { won: boolean; t: number; trees: number[]; reds: number; x: number; k: StickPiece } {
  const { sim, k } = pepperToy(s); let a = seed * 7919 + 13; const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
  const t0 = sim.t, trees: number[] = []; let far = 0, farAt = sim.t, off = 0, pull = 0, back = 0;
  while (!pepperWon(sim) && sim.t - t0 < cap) {
    const p = sim.p, t = sim.t;
    if (p.x > far + 30) { far = p.x; farAt = t; }
    const stuck = t - farAt > 3;
    if (kind === 'lifts' && off <= 0 && rnd() < 0.012) off = 0.3 + rnd() * 0.5;
    if (kind !== 'never' && k.run.on && rnd() < (stuck ? 0.05 : 0.006)) pull = 0.1;
    if (stuck && back <= 0 && rnd() < 0.012) back = 0.4 + rnd() * 1.2;
    off -= 1 / 30; pull -= 1 / 30; back -= 1 / 30;
    // (no stick in its hands: it goes to one it can see)
    const see = !k.run.has && k.splash < 0 ? [...(k.row.stands ?? []).map((q) => q.x), ...k.trees.map((q) => q.x)].filter((q) => Math.abs(q - p.x) < 420).sort((u, v) => Math.abs(u - p.x) - Math.abs(v - p.x))[0] : undefined;
    const right = see !== undefined ? see > p.x + 10 : back <= 0, left = see !== undefined ? see < p.x - 10 : back > 0;
    if (off > 0) sim.frame({});
    else sim.frame({ right, left, jump: k.run.has || p.vy < 0, press: p.grounded && !k.run.on && (k.run.has || rnd() < 0.1), down: pull > 0 });
    if (k.trees.length > trees.length) trees.push(+(sim.t - t0).toFixed(1));
  }
  return { won: pepperWon(sim), t: +(sim.t - t0).toFixed(1), trees, reds: k.log.filter((l) => l.what === 'red').length, x: Math.round(sim.p.x), k };
}
/** plays from the start to the door, or `cap` s; `beds`: the beds it means to plant in (0 to 2) */
export function playPepper(s: Setting, beds: readonly number[] = [0, 1, 2], cap = 200, onFrame?: (sim: RealPlay, k: StickPiece) => void): { sim: RealPlay; k: StickPiece; won: boolean; t: number } {
  const { sim, k } = pepperToy(s), done = new Set<number>(), t0 = sim.t;
  const frame = (pad: Pad) => { sim.frame(pad); onFrame?.(sim, k); };
  while (!pepperWon(sim) && sim.t - t0 < cap) {
    const p = sim.p, x = p.x, on = k.run.on;
    // no stick: to the nearest place there is one, and wait there
    if (k.splash < 0 && (!k.run.has || (!on && p.grounded && k.run.left < 4))) {
      const at = [...(k.row.stands ?? []).map((q) => q.x), ...k.trees.map((q) => q.x)].sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
      if (at === undefined || Math.abs(at - x) < 16) frame({}); else frame({ right: at > x, left: at < x });
      continue;
    }
    if (!on && p.grounded) {
      // (up on a flat top, on foot)
      if (k.splash >= 0) { frame(x < T.exit - 6 ? { right: true } : x > T.exit + 6 ? { left: true } : {}); continue; }
      frame({ right: true, press: true, jump: true }); continue;
    }
    const falls = p.vy > 0, bed = T.beds.findIndex((b) => x > b[0] + 10 && x < b[1] - 24), want = bed >= 0 && beds.includes(bed) && !done.has(bed), wall = x > LAST[0] - 40 && x < T.top[0];
    if (want && falls) { frame({ jump: true, down: true }); if (!k.run.on) done.add(bed); continue; }
    // belly to belly: he steers to the next one, up the shelves and down again, and into the basin
    if (x > T.top[0]) {
      const was = k.log.filter((l) => l.what === 'belly').at(-1)?.x ?? 0, to = (k.row.bellies ?? []).find((q) => !q.size && q.x > Math.max(T.top[0], was + 80))?.x ?? T.basin, d = to - x;
      const shelf = T.shelves.find((q) => x > q[0] && x < q[1]), next = shelf && p.y > T.y - shelf[2] - 262;
      frame({ jump: true, right: next ? d > 28 : d > 28 || (!!shelf && !next), left: next ? d < -28 && !falls : false }); continue;
    }
    // at the last tree: up on its crown, and deep off it
    const tree = k.trees.find((q) => q.plat !== null && q.x > LAST[0]);
    if (wall && tree) {
      const above = p.y < tree.y - tree.h + 6, over = p.y < T.y - T.wall + 4, d = tree.x - x;
      const pull = falls && !over && k.run.air > 0.2;
      frame({ jump: true, down: pull, right: over || (above && !falls && p.vy > -300) || (!above && d > 10), left: !over && !above && d < -10 });
      continue;
    }
    // the high step: deep from the ground before it
    if (x > T.step[0] - 200 && x < T.step[0] && p.y > T.y - T.step[2]) { const near = x > T.step[0] - 60; frame({ jump: true, down: falls, right: !near }); continue; }
    // the rock behind the bellies: only the last belly takes him up there
    if (x > T.bellies[2] - 40 && x < T.rest[0] && p.y > T.y - T.rest[2]) { const d = T.bellies[2] - x, high = p.y < T.y - 150; frame({ jump: true, right: high || d > 12, left: !high && d < -12 }); continue; }
    if (wall && x > LAST[1] - 60) { frame({ jump: true, left: x > LAST[1] - 40 }); continue; }
    frame({ right: true, jump: true });
  }
  return { sim, k, won: pepperWon(sim), t: sim.t - t0 };
}
