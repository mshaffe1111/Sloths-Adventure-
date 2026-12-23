/**
 * THE COURT'S WALL CLIMBED BY A HUMAN HAND (ENG-W6MUD): the shared hand's three (hand.ts HANDS: each thing he does comes late by a random bit, and now and then
 * he goes without looking), on the real engine, on any order. He looks at the next chair, goes when it is out, and flicks again in the air for a far one.
 *   npx tsx tools/difficulty/courtHand.ts [--n 40] [--wall 0|1|2]
 * It knows the rule, so it proves the wall FAIR. It says nothing about whether a child understands it.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { COURT_TOY, COURT_TOY_ROW as T, courtToyLayout } from '../../src/game/direct/courtHarness.ts';
import { COURT, colX, seatY, sillY } from '../../src/game/courtWall.ts';
import type { CourtPiece } from '../../src/game/pieces/courtPiece.ts';
import { HABITS, HANDS, type Who } from './hand.ts';

export type Setting = 'normal' | 'easy';
export const NEAREST = [2, 1, 3, 0, 4], ACROSS = [0, 1, 2, 3, 4], BACK = [4, 3, 2, 1, 0], WIDEST = [0, 4, 1, 3, 2];
export interface Climb { done: boolean; seconds: number; /** off the wall, and from which chair he was going for which */ falls: number[]; /** he came down on a chair further up than the one he went for */ skips: number; /** the longest he stood and waited for a chair (s) */ waited: number }

export function courtSim(setting: Setting, lists: readonly (readonly number[])[]): { sim: RealPlay; piece: CourtPiece } {
  const sim = chairToy(COURT_TOY, (s) => courtToyLayout(s, lists), setting);
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'court') as unknown as CourtPiece };
}
/** put him before wall `i` (the terrace before it, or the court) */
export function before(sim: RealPlay, i: number) { const x = i ? T.walls[i] - 240 : T.walls[0] - 240, y = i ? T.floors[i] : T.floors[0] + T.step; sim.stand(x, y); for (let k = 0; k < 10; k++) sim.frame({}); }

export function climb(setting: Setting, lists: readonly (readonly number[])[], i: number, who: Who, seed: number, o: { cap?: number; tries?: number; eye?: (sim: RealPlay, piece: CourtPiece) => void } = {}): Climb {
  const { sim, piece } = courtSim(setting, lists), r = piece.rows[i], H = HANDS[who], order = r.lists.flatMap((_, f) => lists[f] ?? lists[0]), n = order.length;
  let q = seed * 7919 + 13, waited = 0;
  const rnd = () => (q = (Math.imul(q, 1664525) + 1013904223) >>> 0) / 4294967296, t0 = sim.t, cap = o.cap ?? 120, out = () => sim.t - t0 > cap, falls: number[] = [];
  let skips = 0;
  const frame = (pad: Pad) => { sim.frame(pad); o.eye?.(sim, piece); };
  before(sim, i);
  /** the ledges he goes for, one after another: chairs, and a sill after every fifth */
  const aims = order.flatMap((c, k) => [{ x: colX(r, c), y: seatY(r, k), id: r.seats[k], chair: k, w: COURT.seat }, ...((k + 1) % COURT.five ? [] : [{ x: r.x, y: sillY(r, Math.floor(k / COURT.five)), id: r.sills[Math.floor(k / COURT.five)], chair: -1, w: COURT.sill }])]);
  const step = r.floor, here = () => sim.e.standingOnId as number;
  /** to the doorstep: along the floor, over the channel's lip with a hop */
  const toStep = () => {
    for (const end = sim.t + 20; sim.t < end && !out(); ) {
      const p = sim.p, d = r.x - p.x;
      if (p.grounded && Math.abs(p.y - step) < 3 && Math.abs(d) < 30) return true;
      // (the first chair stands over the doorstep, and he has come up on to it straight away)
      if (p.grounded && here() === aims[0].id) return true;
      const pad: Pad = d > 0 ? { right: true } : { left: true };
      if (p.grounded && Math.abs(p.y - step) >= 3 && Math.abs(d) < 110) pad.press = pad.jump = true;
      else if (p.grounded && Math.abs(p.y - step) < 3 && Math.abs(d) > 60 && Math.abs(d) < 215) pad.press = pad.jump = true;
      else if (!p.grounded) { pad.jump = true; if (Math.abs(d) < 14) { delete pad.left; delete pad.right; } }
      frame(pad);
    }
    return false;
  };
  const wait = (s: number) => { for (let k = 0; k < s / DT; k++) frame({}); };
  for (let k = 0; !out(); ) {
    if (k === 0 && !toStep()) break;
    if (k === 0 && here() === aims[0].id) { k = 1; continue; }
    const a = aims[k], from = sim.p.x;
    // he looks: the chair is there; then he goes, a little late. Now and then he goes as soon as he has landed
    const blind = rnd() < 1 / H.early, w0 = sim.t;
    let gone = false;
    if (blind) wait(HABITS.stood);
    else {
      while (a.chair >= 0 && piece.runs[i].chairs[a.chair].out < 1 && !out()) { const id = here(); frame({}); if (sim.p.grounded && here() !== id && sim.p.y > (k ? aims[k - 1].y : step) + 20) { gone = true; break; } if (!sim.p.grounded && sim.p.y > (k ? aims[k - 1].y : step) + 30) { gone = true; break; } }
      waited = Math.max(waited, sim.t - w0);
      if (!gone) wait(HABITS.see + rnd() * H.late);
    }
    // a hop: a far one he takes from his seat's near edge, with a second flick at its top
    const far = Math.abs(a.x - from) - a.w / 2 - (k ? COURT.seat / 2 : 0) > 60, edge = (k ? aims[k - 1].x : r.x) + Math.sign(a.x - from) * ((k ? aims[k - 1].w : COURT.sill) / 2 - 10);
    if (far && !gone) for (let s = 0; s < 0.6 && sim.p.grounded && (edge - sim.p.x) * Math.sign(a.x - from) > 0; s += DT) frame(a.x > from ? { right: true } : { left: true });
    const twice = 0.26 + rnd() * H.late * 0.4;
    let air = 0, second = false, first = true;
    for (let s = 0; s < 3 && !gone; s += DT) {
      // (he lets go before he is over it: he goes on a little)
      const p = sim.p, d = a.x - p.x - (first ? 0 : p.vx * 0.12), pad: Pad = {};
      if (!first && p.grounded && s > 0.1) break;
      if (Math.abs(d) > 10 || Math.sign(d) !== Math.sign(p.vx)) { if (Math.abs(d) > 6) { if (d > 0) pad.right = true; else pad.left = true; } }
      if (first) { pad.press = pad.jump = true; first = false; } else { air += DT; pad.jump = air < HABITS.hold + 0.15 || (second && air < twice + 0.2); if (far && !second && air > twice) { pad.press = true; second = true; } }
      frame(pad);
    }
    // (over the last sill straight on to what it leads to: he is up)
    const top = sillY(r, r.lists.length - 1), up = sim.p.grounded && Math.abs(sim.p.y - top) < 2;
    if (up) return { done: true, seconds: sim.t - t0, falls, skips, waited };
    if (here() === a.id) {
      // (his feet go to the middle of it)
      for (let s = 0; s < 0.5 && Math.abs(sim.p.x - a.x) > 12 && sim.p.grounded; s += DT) frame(sim.p.x < a.x ? { right: true } : { left: true });
      if (++k === aims.length) return { done: true, seconds: sim.t - t0, falls, skips, waited };
      continue;
    }
    // (short: is he still on one of them, or on another ledge of the wall?)
    for (let s = 0; s < 3 && !sim.p.grounded; s += DT) frame({});
    wait(0.3);
    const on = aims.findIndex((z) => z.id === here());
    if (on >= 0) { if (on < k) falls.push(a.chair); else skips++; if (falls.length > 60) break; k = on + 1; continue; }
    falls.push(a.chair); k = 0;
    if (o.tries && falls.length >= o.tries) break;
  }
  return { done: false, seconds: sim.t - t0, falls, skips, waited };
}

function main() {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const n = Number(arg('n', '30')), walls = arg('wall', '0,1,2').split(',').map(Number), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
  for (const i of walls) for (const s of ['normal', 'easy'] as const) for (const [name, l] of [['nearest first', NEAREST], ['left to right', ACROSS], ['the widest', WIDEST]] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = Array.from({ length: n }, (_, k) => climb(s, [l, l], i, who, k + 1)), ok = q.filter((z) => z.done);
    console.log(`wall ${i + 1} ${s.padEnd(6)} ${name.padEnd(13)} ${who.padEnd(8)} up ${ok.length} of ${n}; off the wall ${mean(q.map((z) => z.falls.length)).toFixed(2)} times, a chair passed over ${mean(q.map((z) => z.skips)).toFixed(2)}; ${mean(ok.map((z) => z.seconds)).toFixed(0)} s; most waited ${Math.max(...q.map((z) => z.waited)).toFixed(1)} s`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
