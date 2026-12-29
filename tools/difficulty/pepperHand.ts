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
    /** (it looks: Dot has said it once, so it mostly lets be; and once it has knocked its head, a rock over it is a rock) */
    const rock = (k.row.roofs ?? []).some((q) => p.x > q.x0 - 330 && p.x < q.x1 + 30 && p.y > q.y && p.y < q.y + 600);
    if (kind !== 'never' && k.run.on && !(rock && rnd() < (k.bumps.length ? 0.99 : 0.85)) && rnd() < (stuck ? 0.05 : 0.006)) pull = 0.1;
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
/**
 * THE BLIND THUMB (READ-1, 12-28): held to the right, a pull every so many seconds, and it never looks. Where he stands (put back, or his stick gone) it lifts after a second and flicks again: more it does not do.
 * On Normal it may not reach the door; `phase`: when its first pull comes (s)
 */
export function blindPepper(s: Setting, every: number, phase = 0, cap = 300): { won: boolean; t: number; x: number; far: number; k: StickPiece } {
  const { sim, k } = pepperToy(s), t0 = sim.t; let next = phase + every, pull = 0, still = 0, was = sim.p.x, far = 0;
  while (!pepperWon(sim) && sim.t - t0 < cap) {
    const p = sim.p; far = Math.max(far, p.x);
    still = p.grounded && !k.run.on && Math.abs(p.x - was) < 1 ? still + 1 : 0; was = p.x;
    if (sim.t - t0 > next) { next += every; pull = 3; }
    if (still > 30 && still < 34) sim.frame({}); else sim.frame({ right: true, jump: true, press: still === 34 || (p.grounded && !k.run.on && k.run.has && still < 30), down: pull-- > 0 });
    if (still > 34) still = 0;
  }
  return { won: pepperWon(sim), t: sim.t - t0, x: sim.p.x, far, k };
}
/**
 * THE ORDINARY HAND (READ-1, 12-28, on ac3cefe145): it holds on to the right, and where it gets no further for `waits` s it pulls, and again each time so long after. It knows nothing of a rock or of who comes. My child pulled
 * at random, and less under a rock: so the engine said 32 of 32, and this hand was knocked eleven times. `knocks`: where, for each
 */
export function ordinaryPepper(s: Setting, waits = 1, seed = 1, cap = 300): { won: boolean; t: number; x: number; knocks: number[]; k: StickPiece } {
  const { sim, k } = pepperToy(s), t0 = sim.t; let far = sim.p.x, farAt = t0, pull = 0, stood = 0, a = seed * 7919 + 13; const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; let wait = waits * (0.85 + 0.3 * rnd());
  while (!pepperWon(sim) && sim.t - t0 < cap) {
    const p = sim.p; if (Math.abs(p.x - far) > 24) { far = p.x; farAt = sim.t; }
    if (sim.t - farAt > wait) { farAt = sim.t; pull = 3; wait = waits * (0.85 + 0.3 * rnd()); }
    // (off his stick: he flicks again, as anybody does)
    stood = p.grounded && !k.run.on && !k.holdsHim() ? stood + 1 : 0;
    const see = !k.run.has && k.splash < 0 ? [...(k.row.stands ?? []), ...k.trees].filter((q) => Math.abs(q.x - p.x) < 420 && Math.abs(q.y - p.y) < 80).map((q) => q.x).sort((u, v) => Math.abs(u - p.x) - Math.abs(v - p.x))[0] : undefined;
    sim.frame({ right: see === undefined || see > p.x + 10, left: see !== undefined && see < p.x - 10, jump: k.run.has, press: k.run.has && stood > 3 && stood % 12 === 4, down: pull-- > 0 });
  }
  return { won: pepperWon(sim), t: sim.t - t0, x: sim.p.x, knocks: k.bumps.filter((b) => b.sends).map((b) => Math.round(b.x)), k };
}
/** a place that wants a tree: its soft earth, the ground's height and that of what he must get up to (px over the ground), and from where on he is there */
const CLIMBS = [
  { bed: LAST, up: 0, to: T.wall, past: T.top[0] },
  { bed: T.two.bed, up: T.two.up, to: T.pillar.up, past: T.two.gorge[1] },
  { bed: T.four.bed, up: T.four.up, to: T.four.wall, past: T.four.shelf[0] },
] as const;
/** plays from the start to the door, or `cap` s; `beds`: the beds of the wide field it means to plant in (0 to 2). `late`: his thumb does what he sees so many frames after it (a sure hand 5, 0.17 s; an ordinary one 9, 0.3 s) */
export function playPepper(s: Setting, beds: readonly number[] = [0, 1, 2], cap = 300, onFrame?: (sim: RealPlay, k: StickPiece) => void, late = 0): { sim: RealPlay; k: StickPiece; won: boolean; t: number } {
  const { sim, k } = pepperToy(s), done = new Set<number>(), t0 = sim.t;
  let seen = -1, goal = 0;
  const todo: Pad[] = Array.from({ length: late }, () => ({})), /** (who is late knows it, and pulls that much higher over him: without it, it pulled just after each landing for good) */ ahead = late * 16, frame = (pad: Pad) => { todo.push(pad); sim.frame(todo.shift()!); onFrame?.(sim, k); };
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
    if (x > T.stepB[0] - 140 && x < T.stepB[0] && up > T.restB[2] - 20 && up < T.stepB[2]) { frame({ jump: true, down: falls, right: x <= T.stepB[0] - 60 || p.vy < -200 }); continue; }
    if (x > T.step[0] - 200 && x < T.step[0] && up < T.step[2]) { frame({ jump: true, down: falls, right: x <= T.step[0] - 60 }); continue; }
    // the rock behind the bellies: only the last belly takes him up there
    if (x > T.bellies[2] - 40 && x < T.rest[0] && up < T.rest[2]) { frame(up > 150 ? { jump: true, right: true } : to(T.bellies[2], 12)); continue; }
    // those who breathe: from a full one on to the next; from an empty one up and down over him till he is full. Two against each other: to and fro, till one throws high enough for the rock behind them
    const breath = [{ at: T.sleepers, up: 0, to: T.restB[2], x1: T.hotS[1] }, { at: T.pair, up: 0, to: T.restS[2], x1: T.hotP[1] }, { at: T.three.pair, up: T.three.up, to: T.four.up, x1: T.three.hot[1] }].find((q) => x > q.at[0][0] - 130 && x < q.x1 && up > q.up - 20);
    if (breath) {
      const n = k.log.length, last = k.log.at(-1), xs = breath.at.map((q) => q[0]), near = xs.reduce((a, q, m) => (Math.abs(q - x) < Math.abs(xs[a] - x) ? m : a), 0);
      if (n !== seen && last && (last.what === 'belly' || last.what === 'paws' || last.what === 'lands')) {
        seen = n;
        goal = last.what === 'belly' ? (breath.at === T.sleepers ? (near ? 9 : 1) : breath.to ? (near === 1 && last.n! + 53 > breath.to - breath.up + 6 ? 9 : 1 - near) : near + 1) : last.what === 'paws' ? near : Math.max(0, xs.findIndex((q) => q > x - 40));
      }
      if (goal >= xs.length) frame({ jump: true, right: !breath.to || up > breath.to - 20 }); else frame(to(xs[goal], 24));
      continue;
    }
    // under a low rock: no push. On the little one, till she lies at the wall, and off her over it. (Behind the first of them a big one, and a push on him over the wall)
    const low = [{ q: T.under1, up: T.pillar.up }].find((o) => x > o.q.rock[0] - 60 && x < o.q.wall[0] + 4 && up > o.up - 20 && up < o.q.wall[2] + 200);
    if (low) {
      const o = k.big[k.row.bellies!.findIndex((b) => b.x === low.q.lies)], there = o.x > low.q.to - 4, aim = o.t >= 0 ? o.to : o.x;
      frame(there && (late || (p.vy < 0 && up > low.up + 60)) ? { jump: true, right: true } : up > low.q.wall[2] - 4 ? { jump: true, right: true } : to(aim, 12)); continue;
    }
    // (the second: right held, no push, from one little one to the next)
    if (x > T.under2.rock[0] - 60 && x < T.under2.rock[1] + 20 && up > T.under2.floor[2] - 20 && up < T.under2.floor[2] + 240) { frame({ jump: true, right: true }); continue; }
    if (x > T.under1.hot[0] - 10 && x < T.three.rest[0] && up > T.pillar.up - 20 && up < T.three.up) { const c = k.big[k.row.bellies!.findIndex((b) => b.x === T.under1.big)].x; frame({ ...(k.log.at(-1)?.what === 'belly' && p.vy < 0 && up > T.three.up - 60 - (k.log.at(-1)!.n! > 330 ? ahead * 5 : 0) ? { jump: true, right: true } : to(c, 12)), down: falls && up < T.pillar.up + 160 + ahead && Math.abs(c - x) < 60 }); continue; }
    // on the shelf: up and down over him who breathes there till he is full
    if (x > T.four.shelf[0] && x < T.peak[0] && up > T.four.wall - 4 && up < T.peak[2]) { frame(k.log.at(-1)?.what === 'belly' ? { jump: true, right: up > T.peak[2] - 20 } : to(T.four.sleeper[0], 12)); continue; }
    // the gap behind it (on Normal), and the step on the last rock: pushed in, as at the gap and the rock in the field
    if (s !== 'easy' && x > T.gapU[0] - 110 && x < T.gapU[0] && up > T.wall - 20 && up < T.wall + 60) { frame({ jump: true, right: true, down: falls }); continue; }
    if (s !== 'easy' && x > T.crest[0] - 200 && x < T.crest[0] && up > T.rock[2] - 20 && up < T.crest[2]) { frame({ jump: true, down: falls, right: x < T.crest[0] - 60 || up > T.crest[2] - 6 || p.vy < -200 }); continue; }
    // under the rock: on from an empty one, up and down over him while he is full
    if (x > T.hotU[0] - 40 && x < T.restU[0] && up > T.wall - 20 && up < T.restU[2]) {
      const c = T.sleepersU[2][0], end = k.log.at(-1);
      if (x > T.roofU[1] + 20) { frame(end?.what === 'belly' && end.x > c - 90 && p.vy < 0 ? { jump: true, right: true } : to(c, 14)); continue; }
      const i = T.sleepersU.findLastIndex((q) => q[0] < x + 130), last = k.log.at(-1);
      if (i < 0) frame({ jump: true, right: true }); else if (last?.what === 'paws') frame({ jump: true, right: true }); else frame(to(T.sleepersU[i][0], 20));
      continue;
    }
    // he has to be fetched: on him, the thumb to the wall as he is landed on, and down on him again; at the wall up over it
    if (x > T.one.hot[0] - 20 && x < T.two.rest[0] && up > T.one.up - 20 && up < T.two.up + 300) {
      const o = k.big[k.row.bellies!.findIndex((q) => q.rolls)], there = o.x > T.one.to - 4, aim = o.t >= 0 ? o.to : o.x;
      frame(there && !falls ? { jump: true, right: true } : falls && up < T.one.up + 110 && Math.abs(aim - x) < 50 ? { jump: true, right: true } : to(aim, 16)); continue;
    }
    // somebody lies on the earth before the wall: with a tree near him he goes there; he waits for that on its crown
    const wait = k.trees.find((q) => q.x > T.beds[2][0] - 20 && q.x < T.beds[2][1] + 20), lies = k.big[k.row.bellies!.findIndex((q) => q.x === T.inWay)];
    if (wait && lies.x > T.beds[3][0] && !lies.snug && x > wait.x - 60 && x < T.beds[3][0] && up < 400) { frame(to(wait.x, 20)); continue; }
    // the rock across the field, and the gap: deep, right before them
    if (x > T.block[0] - 200 && x < T.block[0] && up < T.block[2]) { frame({ jump: true, down: falls, right: x < T.block[0] - 60 || up > T.block[2] - 6 || p.vy < -200 }); continue; }
    if (x > T.gap[0] - 90 && x < T.gap[0] && up < T.wall + 60) { frame({ jump: true, right: true, down: falls }); continue; }
    const bed = T.beds.findIndex((b) => x > b[0] + 10 && x < b[1] - 24);
    if (bed >= 0 && bed < T.beds.length - 1 && beds.includes(bed) && !done.has(bed) && falls) { frame({ jump: true, down: true }); if (!k.run.on) done.add(bed); continue; }
    // down in the gorge: a tree there too, and from its crown up the far side
    const pit = [{ g: T.gap, up: T.wall, deep: T.gapDeep, to: T.wall }, { g: s === 'easy' ? [0, 0] : T.gapU, up: T.wall, deep: T.gapDeep, to: T.wall }, { g: T.two.gorge, up: T.two.up, deep: T.two.deep, to: T.pillar.up }].find((q) => x > q.g[0] && x < q.g[1]);
    const gt = pit && k.trees.find((q) => q.plat !== null && q.x > pit.g[0] && q.x < pit.g[1]);
    if (pit && up < pit.to && (gt || up < pit.up)) {
      if (!gt) frame({ ...to((pit.g[0] + pit.g[1]) / 2, 40), down: falls });
      else { const crown = up > pit.up - pit.deep + gt.h - 6; frame(crown ? { jump: true, down: falls, right: !falls } : { ...to(gt.x, 20), down: falls && Math.abs(gt.x - x) < gt.w / 2 }); }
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
    if (x > T.peak[1]) {
      const all = (k.row.bellies ?? []).map((q, n) => ({ x: k.big[n].x, size: q.size })).filter((q) => !q.size && q.x > T.peak[1]).map((q) => q.x).sort((a, b) => a - b), last = k.log.filter((l) => l.what === 'belly').at(-1), was = last?.x ?? 0;
      // (the third takes him up on the rock: on him again and again till he is over it)
      if (x < T.rock[0] && x > T.steps[2][0] && up < T.rock[2]) { frame(p.vy < 0 && Math.abs(was - all[2]) < 72 ? { jump: true, right: true } : to(all[2], 14)); continue; }
      const aim = x >= T.rock[0] - 20 && was < T.rock[0] ? all[3] : all.find((q) => q > Math.max(T.peak[1], was + 80)) ?? T.basin;
      frame(to(aim, 28)); continue;
    }
    frame({ right: true, jump: true });
  }
  return { sim, k, won: pepperWon(sim), t: sim.t - t0 };
}
