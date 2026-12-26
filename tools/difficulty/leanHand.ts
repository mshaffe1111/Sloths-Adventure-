/**
 * THE LEAN TOY PLAYED TO ITS END by a human hand (ENG-W6HERD; direct/leanHarness.ts): the shared hand's three (hand.ts HANDS: each thing he does comes late by a
 * random bit, and his thumb slips off now and then), on the real engine.
 *   npx tsx tools/difficulty/leanHand.ts [--n 30] [--say]
 * It knows the way, so it proves the toy FAIR. Whether a breath a row feels like leaning is for a person to say.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { CATCH_ROOMS, CATCH_TOY, catchToyLayout, roomX, LEAN_ROW as T, LEAN_TOY, leanToyLayout } from '../../src/game/direct/leanHarness.ts';
import { sayLean, type LeanSay } from '../../src/game/leanWatch.ts';
import type { RollerPiece } from '../../src/game/pieces/rollerPiece.ts';
import { HANDS, HABITS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
export interface LeanPlay { done: boolean; seconds: number; say: LeanSay; /** frames his body was inside a stone he should bump into */ inStone: number; /** the catch: how long he stood waiting in its way each time (s) */ waits: number[] }
export function leanSim(setting: Setting, caught = false, from = 0): { sim: RealPlay; piece: RollerPiece } {
  const sim = caught ? chairToy(CATCH_TOY, (s) => catchToyLayout(s, from), setting) : chairToy(LEAN_TOY, leanToyLayout, setting);
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece };
}
/** the thumb of one player on one toy */
function hand(setting: Setting, who: Who, seed: number, caught: boolean, eye?: (sim: RealPlay, w: RollerPiece) => void, from = 0) {
  const { sim, piece } = leanSim(setting, caught, from), H = HANDS[who], [little, big] = piece.stones, t0 = sim.t, cap = 240;
  let r = seed * 7919 + 13, inStone = 0, slip = 0;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, out = () => sim.t - t0 > cap;
  const frame = (pad: Pad) => {
    // (his thumb slips off for a moment, now and then: more of a child's)
    if (slip <= 0 && rnd() < DT * H.late * 0.25) slip = 0.08 + rnd() * 0.4;
    if (slip > 0) { slip -= DT; if (sim.p.grounded) pad = {}; }
    sim.frame(pad);
    eye?.(sim, piece);
    for (const q of piece.stones) if (!q.plat!.broken && sim.p.y > q.r.y + 8 && sim.p.y - 40 < q.r.y + q.s.size && sim.p.x + 19 > q.plat!.x + 6 && sim.p.x - 19 < q.plat!.x + q.s.size - 6) inStone++;
  };
  const wait = (s: number) => { for (let k = 0; k < s / DT; k++) frame({}); }, see = () => wait(HABITS.see + rnd() * H.late);
  const until = (pad: () => Pad, done: () => boolean, s = 12) => { for (const end = sim.t + s; sim.t < end && !done() && !out(); ) frame(pad()); return done(); };
  const lean = (d: 1 | -1, done: () => boolean, s = 14) => until(() => (d > 0 ? { right: true } : { left: true }), done, s);
  /** over a stone to its other side: a hop at it, steering to a place beside it */
  const over = (q: typeof little, d: 1 | -1) => {
    const past = () => (d > 0 ? sim.p.x > q.r.x + q.s.size + 16 : sim.p.x < q.r.x - 16) && sim.p.grounded, k = (): Pad => (d > 0 ? { right: true } : { left: true });
    const near = () => sim.p.grounded && sim.p.y > q.r.y + 8 && (d > 0 ? q.r.x - sim.p.x > 0 && q.r.x - sim.p.x < 44 : sim.p.x > q.r.x + q.s.size && sim.p.x - q.r.x - q.s.size < 44);
    const goal = d > 0 ? q.r.x + q.s.size + 32 : q.r.x - 30;
    for (let n = 0; n < 6 && !past() && !out(); n++) {
      // (from up on the ledge he walks out over its head; from the floor, a hop)
      until(k, () => near() || past(), 6);
      if (past()) break;
      frame({ ...k(), press: true, jump: true });
      const hold = sim.t + 0.16;
      until(() => ({ ...((goal - sim.p.x) * d > 40 ? k() : {}), ...(sim.t < hold ? { jump: true } : {}) }), () => sim.p.grounded, 2);
      until(k, past, 0.4);
    }
    return past();
  };
  const end = (done: boolean): LeanPlay => ({ done, seconds: sim.t - t0, say: sayLean(piece, done ? sim.t : null), inStone, waits: [...piece.waits] });
  return { sim, piece, H, little, big, rnd, out, frame, wait, see, until, lean, over, end };
}
/** `wrong`: he leans on the little one first, in the room */
export function playLean(setting: Setting, who: Who, seed: number, wrong: boolean, eye?: (sim: RealPlay, w: RollerPiece) => void): LeanPlay {
  const { sim, little, big, out, see, until, lean, over, end } = hand(setting, who, seed, false, eye);
  lean(1, () => little.r.phase === 'fall' || little.r.phase === 'bed', 20);
  until(() => ({}), () => little.r.phase === 'sleep', 3);
  see();
  if (wrong) {
    // (down behind it, his shoulder to it: into the big one it goes)
    until(() => ({ right: true }), () => sim.p.y > T.floor - 4 && sim.p.grounded, 3);
    if (sim.p.x > little.r.x) over(little, -1);
    lean(1, () => little.r.phase === 'wake', 12);
    until(() => ({}), () => little.r.phase === 'sleep', 8);
    see();
  }
  for (let n = 0; n < 6 && big.r.phase !== 'in' && !out(); n++) {
    if (sim.p.x < little.r.x + little.s.size) over(little, 1);
    if (sim.p.x > big.r.x) over(big, -1);
    lean(1, () => big.r.phase === 'in' || big.r.phase === 'wake');
    until(() => ({}), () => big.r.phase === 'sleep' || big.r.phase === 'in', 6);
  }
  see();
  for (let n = 0; n < 6 && little.r.phase !== 'in' && !out(); n++) {
    if (sim.p.x > little.r.x) over(little, -1);
    lean(1, () => little.r.phase === 'in' || little.r.phase === 'wake');
    until(() => ({}), () => little.r.phase === 'sleep' || little.r.phase === 'in', 8);
  }
  over(little, 1);
  const done = lean(1, () => sim.p.x > T.exit - 40, 8);
  return end(done);
}
/** shove and catch, room by room. `late`: the first time in each room he does not go to catch it. `from`, `to`: these rooms only */
export function playCatch(setting: Setting, who: Who, seed: number, late: boolean, eye?: (sim: RealPlay, w: RollerPiece) => void, from = 0, to = CATCH_ROOMS.length - 1): LeanPlay & { /** two at once: the big one lay in the hole this long before the little one got there (s) */ hole: number[] } {
  const { sim, piece, H, rnd, out, see, until, lean, over, wait, end } = hand(setting, who, seed, true, (a, b) => { eye?.(a, b); look(); }, from);
  const quiet = (q: typeof piece.stones[number]) => q.r.phase === 'sleep' || q.r.phase === 'in', hole: number[] = [];
  let look = () => {};
  /** his shoulder to it till it has felt him, and off */
  const shove = (q: typeof piece.stones[number], d: 1 | -1) => lean(d, () => q.r.phase === 'think' || q.r.phase === 'no', 4);
  /** to a place, and stand */
  const stand = (x: number) => { for (let n = 0; n < 4 && Math.abs(sim.p.x - x) > 9 && !out(); n++) { hopTo(x); wait(0.2); } };
  /** run there, over whatever stands higher in his way */
  const hopTo = (x: number) => {
    const d = sim.p.x < x ? 1 : -1, k = (): Pad => (d > 0 ? { right: true } : { left: true });
    let held = 0;
    until(() => {
      const p = sim.p, block = sim.platforms.some((q) => !q.broken && q.type === 'solid' && q.height >= 50 && p.y > q.y + 8 && p.y - 40 < q.y + q.height && (d > 0 ? q.x - p.x > 0 && q.x - p.x < 48 : p.x - q.x - q.width > 0 && p.x - q.x - q.width < 48));
      const open = !sim.platforms.some((q) => !q.broken && q.type === 'solid' && q.x < p.x + d * 34 && q.x + q.width > p.x + d * 34 && q.y > p.y - 10 && q.y < p.y + 30);
      if (p.grounded && (block || (open && Math.abs(x - p.x) > 60))) { held = 0.18; return { ...k(), press: true, jump: true }; }
      held -= DT;
      return { ...k(), ...(held > 0 ? { jump: true } : {}) };
    }, () => (x - sim.p.x) * d < 14 && sim.p.grounded, 7);
  };
  for (const [i, room] of CATCH_ROOMS.entries()) {
    if (i < from || i > to) continue;
    const X = roomX(i), L = piece.stones.find((q) => q.row === i && q.s.id === 'little')!, B = piece.stones.find((q) => q.row === i && q.s.id === 'big'), home = () => quiet(L) && piece.ways[i].k + piece.ways[i].t > 0;
    const two = room.of === 'big';
    let filled = -1, over_ = false;
    look = () => { if (!two || !B || over_) return; if (filled < 0 && B.r.phase === 'in') filled = sim.t; if (filled > 0 && L.r.phase === 'roll' && L.r.x + 26 >= X + room.hole![0]) { hole.push(sim.t - filled); over_ = true; } };
    see();
    if (room.rest !== undefined && B) for (let n = 0; n < 4 && Math.abs(B.r.x - X - 320) > 4 && !out(); n++) { hopTo(X + 595); see(); shove(B, -1); until(() => ({}), () => quiet(B), 9); }
    for (let n = 0; n < 6 && !home() && !out(); n++) {
      const lazy = late && n === 0 && room.n !== '1';
      hopTo(L.r.x - 34); see();
      shove(L, 1);
      if (!lazy) {
        wait(rnd() * H.late);
        if (two && B && B.r.phase === 'sleep') { hopTo(B.r.x - 72); wait(rnd() * H.late); shove(B, 1); wait(rnd() * H.late); }
        // (his place: behind the hollow, a little nearer than the middle of it)
        if (room.stand !== undefined) { if (!two) over(L, 1); stand(X + room.stand); }
      }
      until(() => ({}), () => quiet(L), 14);
      if (n > 3) see();
    }
    until(() => ({}), () => piece.ways[i].k >= 1, 6);
    look = () => {};
    if (i === to && to !== CATCH_ROOMS.length - 1) return { ...end(piece.ways[i].k >= 1), hole };
    hopTo(X + room.w + 80);
  }
  return { ...end(lean(1, () => sim.p.x > roomX(CATCH_ROOMS.length - 1) + CATCH_ROOMS[CATCH_ROOMS.length - 1].w + 220, 8)), hole };
}

async function main() {
  const at = process.argv.indexOf('--n'), n = at > 0 ? Number(process.argv[at + 1]) : 30, say = process.argv.includes('--say');
  let bad = 0, all = 0;
  const mean = (v: number[]) => (v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN);
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const plays = Array.from({ length: n }, (_, k) => playLean(s, who, k + 1, k % 2 === 1)), ok = plays.filter((q) => q.done);
    all += n; bad += n - ok.length;
    console.log(`${s.padEnd(6)} ${who.padEnd(8)} to the end ${ok.length} of ${n}; ${mean(ok.map((q) => q.seconds)).toFixed(0)} s; rows ${mean(ok.map((q) => q.say.rows)).toFixed(1)}; let go too soon ${mean(ok.map((q) => q.say.let)).toFixed(1)}; leaning through breaths ${mean(ok.map((q) => q.say.still)).toFixed(1)} s, rolling ${mean(ok.map((q) => q.say.rolling)).toFixed(1)} s, 1 to ${(mean(ok.map((q) => q.say.rolling)) / mean(ok.map((q) => q.say.still))).toFixed(1)}; laughed at ${plays.filter((q) => q.say.laughs).length}; inside a stone ${plays.reduce((x, q) => x + q.inStone, 0)} frames`);
    if (say) console.log(plays[0].say.lines.map((l) => `    ${l}`).join('\n'));
    for (const q of plays.filter((z) => !z.done).slice(0, 1)) console.log(`    NOT DONE:\n      ${q.say.lines.join('\n      ')}`);
  }
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const plays = Array.from({ length: n }, (_, k) => playCatch(s, who, k + 1, k % 2 === 1)), ok = plays.filter((q) => q.done), waits = ok.flatMap((q) => q.waits).sort((x, y) => x - y);
    all += n; bad += n - ok.length;
    console.log(`CATCH ${s.padEnd(6)} ${who.padEnd(8)} to the end ${ok.length} of ${n}; ${mean(ok.map((q) => q.seconds)).toFixed(0)} s; shoves ${mean(ok.map((q) => q.say.rows)).toFixed(1)}; stood waiting for it ${mean(waits).toFixed(1)} s a catch (${waits[0]?.toFixed(1)} to ${waits.at(-1)?.toFixed(1)}); two at once, the hole filled ${mean(ok.flatMap((q) => q.hole)).toFixed(1)} s before the little one (least ${Math.min(...ok.flatMap((q) => q.hole)).toFixed(1)}); laughed at ${plays.filter((q) => q.say.laughs).length}; inside a stone ${plays.reduce((x, q) => x + q.inStone, 0)} frames`);
    for (const q of plays.filter((z) => !z.done).slice(0, 1)) console.log(`    NOT DONE:\n      ${q.say.lines.join('\n      ')}`);
  }
  // (each room by itself, tried properly the first time: what he has to spare, and how long he stands with nothing to do)
  const say3 = (v: number[]) => (v.length ? `${mean(v).toFixed(1)} s (${Math.min(...v).toFixed(1)} to ${Math.max(...v).toFixed(1)})` : '-');
  for (const s of ['normal', 'easy'] as const) for (const [i, room] of CATCH_ROOMS.entries()) for (const who of ['sure', 'child'] as const) {
    const plays = Array.from({ length: n }, (_, k) => playCatch(s, who, k + 1, false, undefined, i, i)), clean = plays.filter((q) => q.done && !q.say.laughs);
    all += n; bad += plays.filter((q) => !q.done).length;
    console.log(`ROOM ${room.n.padEnd(2)} ${s.padEnd(6)} ${who.padEnd(5)} right first time ${clean.length} of ${n}; ${mean(clean.map((q) => q.seconds)).toFixed(0)} s; there before it, standing: ${say3(clean.flatMap((q) => q.waits.slice(0, 1)))}; the hole filled before it: ${say3(clean.flatMap((q) => q.hole.slice(0, 1)))}`);
  }
  console.log(`leanHand: ${all} plays, ${bad} not to the end`);
  if (bad) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
