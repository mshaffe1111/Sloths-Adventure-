/**
 * 7-7's ROOMS WITH EDGES PLAYED by a human hand, on foot (ENG-W6HERD; direct/brinkHarness.ts, toy 7-72): it knows the right rows (rooms77.ts `way`), and gets to every one of
 * them itself: up the vines, off the ledges, under them, over the stones and out of the holes, late and slipping as the shared hand's three do. So a room is FAIR, and every
 * side he must push from can be reached. Whether anybody finds the way is for a person to say.
 * `wrong`: that many pushes at random instead, any stone, any way he can get at it: after each the stones must lie where the rules say (brinkMap.ts pushed), or be back.
 * `on`: in a run of rooms already on (DIRECT-62, heavyHand.ts: the whole of 7-7), its row of the stones' piece, and he before its door.
 *   npx tsx tools/difficulty/brinkHand.ts [--n 10] [--say]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { BRINK_ROOMS, BRINK_TOY, brinkRooms } from '../../src/game/direct/brinkHarness.ts';
import type { BrinkRoom } from '../../src/game/direct/brinkLay.ts';
import type { Way77 } from '../../src/game/direct/rooms77.ts';
import type { RollerPiece } from '../../src/game/pieces/rollerPiece.ts';
import { cellAt, lies } from '../../src/game/roller.ts';
import { pushed, roomMap, route, type Lain, type RoomMap, type Spot } from './brinkMap.ts';
import { HANDS, HABITS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
const F = 1000;
export interface BrinkPlay { done: boolean; seconds: number; laughs: number; rows: number; /** frames he was inside a stone */ inStone: number; /** how often he landed in a hole */ holes: number; /** what he did, and where it stopped */ log: string[] }
export function playBrink(room: BrinkRoom & { way?: readonly Way77[] }, setting: Setting, who: Who, seed: number, wrong = 0, eye?: (sim: RealPlay, w: RollerPiece) => void, held = false, on?: { sim: RealPlay; row: number }): BrinkPlay {
  const sim = on?.sim ?? chairToy(BRINK_TOY, () => brinkRooms([room]), setting), all = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece;
  const piece = on ? ({ rows: [all.rows[on.row]], ways: [all.ways[on.row]], stones: all.stones.filter((q) => q.row === on.row), log: all.log } as unknown as RollerPiece) : all;
  const E = piece.rows[0].edges!, X = E.bounds[0], H = HANDS[who], t0 = sim.t, log: string[] = [], p = sim.p;
  let holes = 0, inHole = false;
  let r = seed * 7919 + 13, slip = 0, inStone = 0;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, out = () => sim.t - t0 > (wrong ? 900 : 240);
  const frame = (pad: Pad) => {
    if (slip <= 0 && rnd() < DT * H.late * 0.25) slip = 0.08 + rnd() * 0.4;
    if (slip > 0) { slip -= DT; if (p.grounded) pad = {}; }
    sim.frame(pad); eye?.(sim, piece);
    const low = p.grounded && p.y > F + 40; if (low && !inHole) holes++; if (p.grounded) inHole = low;
    for (const q of piece.stones) if (!q.plat!.broken && q.plat!.height >= 50 && p.y > q.r.y + 8 && p.y - 40 < q.r.y + q.s.size && p.x + 19 > q.plat!.x + 6 && p.x - 19 < q.plat!.x + q.s.size - 6) inStone++;
  };
  const until = (pad: () => Pad, done: () => boolean, s = 12) => { for (const end = sim.t + s; sim.t < end && !done() && !out(); ) frame(pad()); return done(); };
  const wait = (s: number) => { for (let k = 0; k < s / DT; k++) frame({}); }, see = () => wait(HABITS.see + rnd() * H.late);
  const side = (d: number): Pad => (d > 0 ? { right: true } : { left: true }), quiet = () => piece.stones.every((q) => (q.r.phase === 'sleep' && !(room.slope && q.r.lost < Infinity)) || q.r.phase === 'in');
  const at = (q: RollerPiece['stones'][number]) => [Math.round(q.r.x + q.s.size / 2 - X), Math.round(F - q.r.y - q.s.size)];
  /** (home and asleep in a level floor it is nothing in his way; in a hole it is the hole's floor) */
  const lie = (): Lain[] => piece.stones.filter((q) => !(q.r.phase === 'in' && q.plat!.height < 50 && room.hollow[1] === 0)).map((q) => ({ mid: at(q)[0], up: Math.round(F - q.plat!.y - q.s.size), size: q.s.size }));
  /** steer to x and stop there; in the air too */
  const steer = (x: number): Pad => (Math.abs(x - p.x) < 9 ? {} : side(x - p.x));
  const here = (m: RoomMap): Spot | undefined => { return m.spots.filter((q) => Math.abs(q.up - (F - p.y)) < 12).sort((u, v) => Math.abs(X + u.x - p.x) - Math.abs(X + v.x - p.x))[0]; };
  /** to a spot of the room, step by step over its map */
  const go = (x: number, up: number, last = x): boolean => {
    for (let n = 0; n < 40 && !out(); n++) {
      // (a jump past a vine catches it: up it, if he is going up; else off again the way he was going)
      if (p.climbing) {
        const v = (E.vines ?? []).find((q) => Math.abs(q.x - p.x) < 30), top = v && sim.vines.find((q) => Math.abs(q.x - v.x) < 1)!.topY, rise = v && F - v.top <= up + 100 && F - v.top > F - p.y + 60;
        if (rise) until(() => ({ up: true }), () => p.y <= top! + 5, 8); else frame({ ...side(X + x - p.x), press: true, jump: true });
        until(() => (rise ? {} : side(X + x - p.x)), () => p.grounded && !p.climbing, 1.5); continue;
      }
      // (nudged out to a ledge's very end by a stone that came home: no spot, he steps off)
      const near = piece.stones.find((q) => p.grounded && Math.abs(q.r.y + q.s.size - p.y) < 3 && Math.abs(q.r.x + q.s.size / 2 - p.x) < 52 && cellAt(E, p.x) !== cellAt(E, q.r.x + q.s.size / 2) && !roomMap(room, lie()).spots.some((z) => Math.abs(z.x + X - p.x) < 40 && Math.abs(F - z.up - p.y) < 12));
      if (near) { const d = p.x - near.r.x - near.s.size / 2, y0 = p.y; until(() => side(d), () => p.y > y0 + 20, 1); until(() => ({}), () => p.grounded, 2); }
      const m = roomMap(room, lie(), piece.ways[0].k >= 1), a = here(m), b = m.spots.find((q) => q.x === x && q.up === up);
      if (!a || !b) { log.push(`no spot ${a ? `at ${x},${up}` : `where he is (${Math.round(p.x - X)},${Math.round(F - p.y)})`}`); return false; }
      if (a === b) { until(() => steer(X + last), () => Math.abs(p.x - X - last) < 10 && p.grounded, 3); return true; }
      const step = route(m, a, b)?.[0];
      if (!step) { log.push(`no way from ${a.x},${a.up} to ${b.x},${b.up}, ${lies(E, piece.stones)}`); return false; }
      const to = X + step.to.x, d = Math.sign(step.to.x - a.x), land = () => p.grounded && Math.abs(p.y - F + step.to.up) < 6 && Math.abs(p.x - to) < 24;
      if (step.how === 'vine') {
        const v = X + step.vine!;
        until(() => steer(v), () => Math.abs(p.x - v) < 9, 3);
        if (step.to.up > a.up) { until(() => ({ up: true }), () => p.y <= F - step.to.up + 5, 8); frame({ ...side(to - p.x), press: true, jump: true }); }
        until(() => steer(to), land, 2);
      } else {
        if (step.how === 'hop') { if (Math.abs(step.to.x - a.x) > 80) until(() => side(d), () => (p.x - X - a.x) * d > 24, 2); else until(() => steer(X + a.x), () => Math.abs(p.x - X - a.x) < 22, 2); const end = sim.t + 0.3; frame({ ...side(d), press: true, jump: true }); until(() => ({ ...steer(to), ...(sim.t < end ? { jump: true } : {}) }), () => p.grounded, 1.6); }
        // (`held`: his thumb stays down till he has landed, as a child's does)
        if (held && step.how === 'drop' && step.to.up < a.up - 90) { const y0 = p.y; until(() => side(d), () => p.y > y0 + 6, 2); until(() => side(d), () => p.grounded, 2); }
        until(() => steer(to), land, 1.6);
      }
      wait(0.05);
    }
    return false;
  };
  /** all lie still, and none has a laugh coming */
  const still = () => quiet() && piece.stones.every((z) => !(z.r.lost < Infinity));
  const home = () => piece.stones.some((z) => z.r.phase === 'in');
  let lost = 0;
  see();
  for (let n = 0; n < wrong && !out(); n++) {
    const was = lie(), m = roomMap(room, was), a = here(m); if (!a) { log.push(`WRONG no spot where he is (${Math.round(p.x - X)},${Math.round(F - p.y)})`); break; }
    const can = was.flatMap((z, i) => ([1, -1] as const).flatMap((d) => { const b = m.spots.find((q) => q.x === z.mid - d * 80 && q.up === z.up), next = pushed(room, was, i, d); return b && next && !next.won && route(m, a, b) ? [{ i, d, b, next }] : []; }));
    if (!can.length) {
      // (nothing left but the last push home)
      const home = was.some((_, i) => [1, -1].some((d) => pushed(room, was, i, d)?.won));
      if (!home) log.push(`WRONG nothing he can push, ${lies(E, piece.stones)}, he at ${a.x},${a.up}`);
      return { done: home, seconds: sim.t - t0, laughs: piece.log.filter((e) => e.what === 'laugh').length, rows: n, inStone, holes, log };
    }
    const k = can[Math.floor(rnd() * can.length)], q = piece.stones[k.i], x0 = q.r.x, want = k.next.undone ? was : k.next.stones, laughed = piece.log.filter((e) => e.what === 'laugh').length;
    const came = go(k.b.x, k.b.up, was[k.i].mid - k.d * (q.s.size / 2 + 30));
    // (he leaned on one in passing, long enough: that was a push too)
    until(() => ({}), still, 16); if (home()) break;
    if (JSON.stringify(lie()) !== JSON.stringify(was)) { log.push(`(in passing: ${lies(E, piece.stones)})`); continue; }
    if (!came && ++lost < 4) continue; // (one he brushed was put back meanwhile: again)
    if (!came) { log.push(`WRONG can't get at ${was[k.i].mid},${was[k.i].up}`); break; }
    lost = 0;
    until(() => side(k.d), () => (q.r.x - x0) * k.d > 48 || q.r.phase === 'tip', 9); until(() => ({}), still, 16); until(() => ({}), () => p.grounded, 2);
    const say = `${was[k.i].mid},${was[k.i].up} ${k.d > 0 ? 'right' : 'left'} -> ${at(q)}${k.next.undone ? ' undone' : ''}`;
    if (JSON.stringify(lie()) !== JSON.stringify(want)) { log.push(`WRONG ${say}: ${JSON.stringify(lie())}, not ${JSON.stringify(want)}`); break; }
    if (piece.log.filter((e) => e.what === 'laugh').length - laughed !== (k.next.undone ? 1 : 0)) { log.push(`WRONG ${say}: it laughed ${piece.log.filter((e) => e.what === 'laugh').length - laughed} times`); break; }
    log.push(say);
  }
  if (wrong) return { done: !log.some((l) => l.startsWith('WRONG')), seconds: sim.t - t0, laughs: piece.log.filter((e) => e.what === 'laugh').length, rows: wrong, inStone, holes, log };
  // (his thumb held, he shoves one in passing now and then: he looks again, and does what is next from there)
  const table = held && room.next;
  for (let n = 0; table && n < 20 && !home() && !out(); n++) {
    const key = lies(E, piece.stones), next = table[key]; if (!next) { until(() => ({}), still, 9); if (lies(E, piece.stones) === key && !home()) { log.push(`nothing is next from ${key}`); break; } continue; }
    const q = piece.stones.find((z) => lies(E, [z]) === next[0])!, [mid, up] = at(q), d = next[1];
    if (!go(mid - d * 80, up, mid - d * (q.s.size / 2 + 30))) { until(() => ({}), still, 9); continue; }
    see(); if (lies(E, piece.stones) !== key) continue;
    until(() => side(d), () => (q.r.x + q.s.size / 2 - X - mid) * d > 48 || q.r.phase === 'tip' || q.r.phase === 'fall' || q.r.phase === 'in', 9); until(() => ({}), still, 12); log.push(`${next[0]} ${d > 0 ? 'right' : 'left'} -> ${lies(E, piece.stones)} ${(sim.t - t0).toFixed(0)} s`);
  }
  for (const w of table ? [] : room.way ?? []) {
    const q = piece.stones.find((z) => at(z)[0] === w.mid && at(z)[1] === w.up && !!z.s.little === (w.stone === 'little'));
    if (!q) { log.push(`no ${w.stone} one at ${w.mid},${w.up}`); break; }
    let ok = false;
    for (let n = 0; n < 4 && !ok && !out(); n++) {
      if (!go(w.mid - w.to * 80, w.up, w.mid - w.to * (q.s.size / 2 + 30))) { log.push(`${w.stone} ${w.mid},${w.up}: he can't get behind it (he is at ${Math.round(p.x - X)},${Math.round(F - p.y)})`); continue; }
      see(); ok = until(() => side(w.to), () => q.r.phase === 'tip' || q.r.phase === 'fall' || q.r.phase === 'in', 9);
      until(() => ({}), quiet, 6);
    }
    log.push(`${w.stone} ${w.mid},${w.up} ${w.to > 0 ? 'right' : 'left'} -> ${at(q)} ${ok ? '' : 'NOT'} ${(sim.t - t0).toFixed(0)} s`);
    if (!ok) break;
  }
  if (room.slope) {
    const q = piece.stones.find((z) => z.s.little)!, h = piece.rows[0].hollow!;
    for (let n = 0; n < 5 && q.r.phase !== 'in' && !out(); n++) {
      if (!go(at(q)[0] - 80, at(q)[1])) { log.push('not behind it on the slope'); break; }
      see(); until(() => side(1), () => q.r.loose, 6); wait(rnd() * H.late * 0.5);
      // (one hop over it and down)
      frame({ right: true, press: true, jump: true }); until(() => ({ right: true, jump: true }), () => p.grounded, 1.5); until(() => side(1), () => p.x > h.x + 44, 5); until(() => ({}), quiet, 9);
    }
  }
  const open = until(() => ({}), () => piece.ways[0].k >= 1, 4), done = open && go(room.w + 40, room.out);
  if (open && !done) log.push(`the way is open and he is not out of it (${Math.round(p.x - X)},${Math.round(F - p.y)})`);
  return { done, seconds: sim.t - t0, laughs: piece.log.filter((e) => e.what === 'laugh').length, rows: piece.log.filter((e) => e.what === 'lean').length, inStone, holes, log };
}
async function main() {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 10, say = process.argv.includes('--say'); let bad = 0, all = 0;
  if (!process.argv.includes('--wrong')) for (const room of BRINK_ROOMS) for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const plays = Array.from({ length: n }, (_, k) => playBrink(room, s, who, k + 1)), ok = plays.filter((q) => q.done), mean = (f: (q: BrinkPlay) => number) => (ok.reduce((x, q) => x + f(q), 0) / Math.max(1, ok.length)).toFixed(1);
    all += n; bad += n - ok.length;
    console.log(`room ${room.n.padEnd(5)} ${s.padEnd(6)} ${who.padEnd(8)} out ${ok.length} of ${n}; ${mean((q) => q.seconds)} s; laughs ${mean((q) => q.laughs)}; in a stone ${plays.reduce((x, q) => x + q.inStone, 0)} frames`);
    const fail = plays.find((q) => !q.done); if (fail) console.log(`    ${fail.log.join('\n    ')}`); else if (say) console.log(`    ${plays[0].log.join('\n    ')}`);
  }
  // (a child's thumb stays down till he has landed: what that costs, the holes above all)
  if (!process.argv.includes('--wrong')) for (const room of BRINK_ROOMS) if (!room.slope) {
    const both = [false, true].map((held) => Array.from({ length: n }, (_, k) => playBrink(room, 'normal', 'child', k + 1, 0, undefined, held))), m = (v: BrinkPlay[], f: (q: BrinkPlay) => number) => (v.reduce((x, q) => x + f(q), 0) / v.length).toFixed(1);
    all += n; bad += both[1].filter((q) => !q.done).length;
    console.log(`room ${room.n.padEnd(5)} normal child, his thumb held through every drop: out ${both[1].filter((q) => q.done).length} of ${n}; ${m(both[1], (q) => q.seconds)} s (${m(both[0], (q) => q.seconds)}); lands in a hole ${m(both[1], (q) => q.holes)} times (${m(both[0], (q) => q.holes)})`);
    const f = both[1].find((q) => !q.done); if (f) console.log(`    ${f.log.slice(-4).join('\n    ')}`);
  }
  for (const room of BRINK_ROOMS) if (!room.slope) for (const s of ['normal', 'easy'] as const) {
    const plays = Array.from({ length: n }, (_, k) => playBrink(room, s, (['sure', 'ordinary', 'child'] as const)[k % 3], k + 1, 12)), ok = plays.filter((q) => q.done);
    all += n; bad += n - ok.length;
    console.log(`room ${room.n.padEnd(5)} ${s.padEnd(6)} twelve pushes at random: as the rules say ${ok.length} of ${n}; undone ${ok.reduce((x, q) => x + q.laughs, 0)}; in a stone ${plays.reduce((x, q) => x + q.inStone, 0)} frames`);
    for (const f of plays.filter((q) => !q.done).slice(0, 2)) console.log(`    ${f.log.slice(-3).join('\n    ')}`);
  }
  console.log(`brinkHand: ${all} plays, ${bad} not out`); if (bad) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
