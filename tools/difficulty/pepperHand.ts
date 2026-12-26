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
/** a place that wants a tree: its soft earth, the ground's height and that of what he must get up to (px over the ground), and from where on he is there */
const CLIMBS = [
  { bed: LAST, up: 0, to: T.wall, past: T.top[0] },
  { bed: T.one.bed, up: T.one.up, to: T.two.up, past: T.two.rest[0] },
  { bed: T.two.bed, up: T.two.up, to: T.three.up, past: T.two.gorge[1] },
  { bed: T.three.bed, up: T.three.up, to: T.four.up, past: T.four.rest[0] },
  { bed: T.four.bed, up: T.four.up, to: T.four.wall, past: T.four.shelf[0] },
] as const;
/** plays from the start to the door, or `cap` s; `beds`: the beds of the wide field it means to plant in (0 to 2). `slow`: it stands so long (s) at every flag, as one who looks */
export function playPepper(s: Setting, beds: readonly number[] = [0, 1, 2], cap = 300, onFrame?: (sim: RealPlay, k: StickPiece) => void): { sim: RealPlay; k: StickPiece; won: boolean; t: number } {
  const { sim, k } = pepperToy(s), done = new Set<number>(), t0 = sim.t;
  let seen = -1, goal = 0;
  const frame = (pad: Pad) => { sim.frame(pad); onFrame?.(sim, k); };
  while (!pepperWon(sim) && sim.t - t0 < cap) {
    const p = sim.p, x = p.x, on = k.run.on, up = T.y - p.y, falls = p.vy > 0;
    // no stick: to the nearest place there is one, and wait there
    if (k.splash < 0 && (!k.run.has || (!on && p.grounded && k.run.left < 4 && !(x > T.top[0] && x < T.restR[0])))) {
      const at = [...(k.row.stands ?? []), ...k.trees].filter((q) => Math.abs(q.y - p.y) < 60).map((q) => q.x).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
      if (at === undefined || Math.abs(at - x) < 16) frame({}); else frame({ right: at > x, left: at < x });
      continue;
    }
    if (!on && p.grounded) {
      if (k.splash >= 0) { frame(x < T.exit - 6 ? { right: true } : x > T.exit + 6 ? { left: true } : {}); continue; }
      frame({ right: true, press: true, jump: true }); continue;
    }
    const to = (at: number, room = 28): Pad => ({ jump: true, right: at - x > room, left: at - x < -room });
    // the high step: deep from the ground before it
    if (x > T.step[0] - 200 && x < T.step[0] && up < T.step[2]) { frame({ jump: true, down: falls, right: x <= T.step[0] - 60 }); continue; }
    // the rock behind the bellies: only the last belly takes him up there
    if (x > T.bellies[2] - 40 && x < T.rest[0] && up < T.rest[2]) { frame(up > 150 ? { jump: true, right: true } : to(T.bellies[2], 12)); continue; }
    // the sleepers: from a full one on to the next; from an empty one up and down over him till he is full
    if (x > T.sleepers[0][0] - 60 && x < T.hotS[1]) {
      const n = k.log.length, last = k.log.at(-1);
      if (n !== seen && last && (last.what === 'belly' || last.what === 'paws' || last.what === 'lands')) {
        seen = n;
        const i = T.sleepers.reduce((a, q, m) => (Math.abs(q[0] - x) < Math.abs(T.sleepers[a][0] - x) ? m : a), 0);
        goal = last.what === 'belly' ? i + 1 : last.what === 'paws' ? i : Math.max(0, T.sleepers.findIndex((q) => q[0] > x - 40));
      }
      if (goal >= T.sleepers.length) frame({ jump: true, right: up > 160 }); else frame(to(T.sleepers[goal][0], 24));
      continue;
    }
    // on the shelf: up and down over him who breathes there till he is full
    if (x > T.four.shelf[0] && x < T.peak[0] && up > T.four.wall - 4 && up < T.peak[2]) { frame(k.log.at(-1)?.what === 'belly' ? { jump: true, right: up > T.peak[2] - 20 } : to(T.four.sleeper[0], 12)); continue; }
    // under the rock: on from an empty one, up and down over him while he is full
    if (x > T.hotU[0] - 40 && x < T.roofU[1] && up > T.wall - 20) {
      const i = T.sleepersU.findLastIndex((q) => q[0] < x + 130), last = k.log.at(-1);
      if (i < 0) frame({ jump: true, right: true }); else if (last?.what === 'paws') frame({ jump: true, right: true }); else frame(to(T.sleepersU[i][0], 20));
      continue;
    }
    const bed = T.beds.findIndex((b) => x > b[0] + 10 && x < b[1] - 24);
    if (bed >= 0 && bed < T.beds.length - 1 && beds.includes(bed) && !done.has(bed) && falls) { frame({ jump: true, down: true }); if (!k.run.on) done.add(bed); continue; }
    // down in the gorge: a tree there too, and from its crown up the far side
    const g = T.two.gorge, gt = k.trees.find((q) => q.plat !== null && q.x > g[0] && q.x < g[1]);
    if (x > g[0] && x < g[1] && up < T.three.up && (gt || up < T.two.up)) {
      if (!gt) frame({ ...to((g[0] + g[1]) / 2, 40), down: falls });
      else { const crown = up > T.two.up - T.two.deep + gt.h - 6; frame(crown ? { jump: true, down: falls, right: !falls } : { ...to(gt.x, 20), down: falls && Math.abs(gt.x - x) < gt.w / 2 }); }
      continue;
    }
    // a place that wants a tree: in with the stick, up on the crown, deep off it, over
    const c = CLIMBS.find((q) => x > q.bed[0] - 20 && x < q.past && up > q.up - 20 && up < q.to + 260);
    if (c) {
      const tree = k.trees.find((q) => q.plat !== null && q.x > c.bed[0] - 40 && q.x < c.bed[1] + 40 && q.h + 232 > c.to - c.up + 14), foot = T.y - c.up, over = up > c.to - 4;
      if (!tree) {
        // (in the free earth furthest from the trees that are too small)
        const free = Array.from({ length: 12 }, (_, i) => c.bed[0] + 12 + (i * (c.bed[1] - c.bed[0] - 40)) / 11).filter((q) => !k.trees.some((t) => Math.abs(t.y - (T.y - c.up)) < 30 && Math.abs(t.x - q) < t.w / 2 + 14)), spot = free.length === 12 ? (c.bed[0] + c.bed[1]) / 2 : free.at(-1)! > c.bed[1] - 60 ? free.at(-1)! : (free[0] ?? c.bed[0]);
        frame({ ...to(Math.max(spot, c.bed[0] + 26), 10), down: falls && x > c.bed[0] + 6 && Math.abs(spot - x) < 34 }); continue;
      }
      const above = p.y < foot - tree.h + 6, at = Math.min(tree.x + (p.y < foot - tree.h - 6 ? tree.w / 2 - 20 : 20), c.past - 24), far = c.past - c.bed[1] > 60;
      frame({ jump: true, down: falls && !over && k.run.air > 0.2, right: over || (above && !falls && p.vy > (far ? -900 : -300)) || at - x > 12, left: !over && !(above && !falls) && at - x < -12 }); continue;
    }
    // belly to belly, and into the basin
    if (x > T.peak[1]) { const was = k.log.filter((l) => l.what === 'belly').at(-1)?.x ?? 0; frame({ jump: true, right: ((k.row.bellies ?? []).find((q) => !q.size && q.x > Math.max(T.peak[1], was + 80))?.x ?? T.basin) - x > 28 }); continue; }
    frame({ right: true, jump: true });
  }
  return { sim, k, won: pepperWon(sim), t: sim.t - t0 };
}
