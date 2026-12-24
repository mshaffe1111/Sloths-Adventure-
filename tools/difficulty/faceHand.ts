/**
 * THE FACE TOY PLAYED TO ITS END by a human hand (ENG-W7FACE): the shared hand's three (tools/difficulty/hand.ts HANDS: sure, ordinary, child: each thing
 * he does comes late by a random bit, and now and then he goes without looking), on the real engine, at every breath the toy tries.
 *   npx tsx tools/difficulty/faceHand.ts [--n 40] [--say]
 * It knows the rule, so it proves the toy FAIR (it can be done, at every length, by late thumbs). It says nothing about whether a child understands it.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { FACE_ROW as T, FACE_TOY, THREE, faceToyLayout } from '../../src/game/direct/faceHarness.ts';
import { BREATH_TRY, tryBreath } from '../../src/game/faceStone.ts';
import { FaceWatch } from '../../src/game/faceWatch.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import { HANDS, HABITS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
export const NAMES = ['stone 1', 'stone 2', 'face A', 'face B'];
export interface Play { done: boolean; seconds: number; /** asks of 2 and A over the one each needs */ extra: number; drops: number; watch: FaceWatch; /** B's stone came level with A's top this long after he got there (s; - before) */ gap: number | null; /** frames his body was in a rising stone's, and where */ inStone: number; where: string[] }
export function toySim(setting: Setting, breath: number): { sim: RealPlay; piece: FacePiece } {
  tryBreath(setting, breath);
  const sim = chairToy(FACE_TOY, faceToyLayout, setting);
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'face') as unknown as FacePiece };
}

export function play(setting: Setting, breath: number, who: Who, seed: number, cap = 300, eye?: (sim: RealPlay, piece: FacePiece) => void): Play {
  const { sim, piece } = toySim(setting, breath), H = HANDS[who], watch = new FaceWatch(), F = T.floor, half = 60;
  let r = seed * 7919 + 13;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  const on = () => sim.e.standingOnId as number, t0 = sim.t, out = () => sim.t - t0 > cap;
  const stones = piece.rows.map((l) => sim.platforms.find((q) => q.id === l.stone)!);
  let air = 0, second = false, bump = -1, inStone = 0, topAt = -1, gap: number | null = null, drops = 0;
  const where: string[] = [];
  const frame = (pad: Pad) => {
    sim.frame(pad);
    watch.step(piece, sim.p, on(), sim.platforms, sim.t);
    eye?.(sim, piece);
    for (const s of stones) if (sim.p.y > s.y + 8 && sim.p.y - 40 < s.y + s.height && sim.p.x + 19 > s.x + 6 && sim.p.x - 19 < s.x + s.width - 6) { inStone++; where.push(`stone at ${s.x} top ${Math.round(s.y)}: he is at ${Math.round(sim.p.x)},${Math.round(sim.p.y)} vx ${Math.round(sim.p.vx)} vy ${Math.round(sim.p.vy)} ${sim.p.grounded ? `on ${on()}` : 'in the air'}`); }
    if (topAt < 0 && piece.runs[2].phase === 'rest' && on() === piece.rows[2].stone) topAt = sim.t;
    if (gap === null && piece.runs[3].up >= T.tall && topAt >= 0) gap = sim.t - topAt;
  };
  const wait = (s: number) => { for (let k = 0; k < s / DT; k++) frame({}); };
  const see = () => wait(HABITS.see + rnd() * H.late);
  /** go this way until `done`, hopping what stands in his way (two jumps for a high one, never at one he cannot get over) */
  const go = (d: 1 | -1, done: () => boolean, s = 12) => {
    bump = -1;
    for (const end = sim.t + s; sim.t < end && !out(); ) {
      if (done()) return true;
      const p = sim.p, pad: Pad = d > 0 ? { right: true } : { left: true };
      const block = sim.platforms.find((q) => !q.broken && (q.height >= 50 || (d > 0 && q.id === piece.rows[3].ask)) && p.y > q.y + 6 && p.y - 48 < q.y + q.height && (d > 0 ? q.x >= p.x : q.x + q.width <= p.x) && (d > 0 ? q.x - p.x : p.x - q.x - q.width) < 70);
      if (p.grounded) {
        air = 0; second = false;
        if (block && p.y - block.y < 160) {
          if (bump < 0) bump = rnd() * H.late * HABITS.flick;
          bump -= DT;
          if (bump < 0) { pad.press = pad.jump = true; bump = -1; }
        } else bump = -1;
      } else {
        air += DT;
        // (a flick held as long as his are; the second one only when he comes down short of its top)
        pad.jump = second || air < HABITS.hold;
        if (!second && block && p.y - block.y > 8 && p.y - block.y < 160 && p.vy > (p.y - block.y > 60 ? -40 : 60)) { pad.press = true; second = true; }
      }
      frame(pad);
    }
    return done();
  };
  const stood = (id: number) => () => on() === id;
  const settle = (x: number) => { go(sim.p.x < x ? 1 : -1, () => (sim.p.grounded && Math.abs(sim.p.x - x) < 14), 3); };
  // 1: on to the slab; it lifts him; off along the ledge
  go(1, stood(piece.rows[0].ask));
  see();
  go(1, () => sim.p.x > T.one + half + 60, breath + 8);
  // 2: ask, see where, hop the stones, on to it; if it has gone without him, wait, go back and ask again
  for (let k = 0; k < 8 && sim.p.x < T.two + T.lift + half + 20 && !out(); k++) {
    // (back for another try: he turns round on the face itself, coming on to it from the far side)
    go(k ? -1 : 1, stood(piece.rows[1].ask));
    see();
    if (go(1, stood(piece.rows[1].stone), 4)) {
      settle(T.two + T.lift);
      for (let s = 0; s < 8 && piece.runs[1].phase !== 'rest' && on() === piece.rows[1].stone; s += DT) frame({});
      see();
      go(1, () => sim.p.x > T.two + T.lift + half + 30 && sim.p.y < F - 200, 1.5);
    }
    for (let s = 0; s < 12 && sim.p.x < T.two + T.lift + half && piece.runs[1].phase !== 'shut'; s += DT) frame({});
  }
  // 3: A, up on B, A's lift; at the top he looks for B's; across; to the way out
  const past = () => sim.p.x > THREE.far + 10 && sim.p.y < F - T.high + 20;
  for (let k = 0; !past() && !out(); k++) {
    topAt = -1; gap = null;
    // (back for another try he goes straight home to A, over a sleeping B, and asks as soon as he is there)
    go(k ? -1 : 1, stood(piece.rows[2].ask));
    // (up on B: he means to stand on it, so his thumb comes off over it)
    //  (run past in front of it, he turns round for it once)
    for (let t = 0; t < 2 && on() !== piece.rows[3].ask; t++) {
      if (t) go(-1, () => sim.p.x < T.three + T.b - 60 && sim.p.grounded, 2);
      go(1, () => on() === piece.rows[3].ask || (!sim.p.grounded && sim.p.x > T.three + T.b - 30) || sim.p.x > T.three + T.b + 60, 5);
      for (let s = 0; s < 1 && !sim.p.grounded; s += DT) frame({});
    }
    see();
    if (go(1, stood(piece.rows[2].stone), 4)) {
      settle(THREE.a);
      for (let s = 0; s < 8 && piece.runs[2].phase !== 'rest' && on() === piece.rows[2].stone; s += DT) frame({});
      // (now and then he goes without looking)
      if (rnd() >= 1 / H.early) for (let s = 0; s < 1.9 && piece.runs[3].up < T.tall - 70; s += DT) frame({});
      see();
      go(1, () => on() === piece.rows[3].stone || past(), 3);
      settle(THREE.b);
      for (let s = 0; s < 10 && on() === piece.rows[3].stone && !['rest', 'shut'].includes(piece.runs[3].phase); s += DT) frame({});
      if (piece.runs[3].phase === 'rest') { see(); go(1, past, 1.6); }
    }
    if (past()) break;
    // (behind the wall: B's stone at rest under him. Up the step, back over the wall)
    if (sim.p.x > THREE.wall) {
      // (B's stone, if it is up, stands between him and home: that one he has to wait for)
      for (let s = 0; s < 14 && piece.runs[3].phase !== 'shut'; s += DT) frame({});
      drops++;
      go(1, () => sim.p.grounded && sim.p.x > THREE.far && sim.p.y < F - 100, 4);
      // (off the step's edge with a jump, the second at its top, till he is over the wall)
      for (let tries = 0; tries < 4 && sim.p.x > THREE.wall - 10 && !out(); tries++) {
        if (tries) go(1, () => sim.p.grounded && sim.p.x > THREE.far && sim.p.y < F - 100, 4);
        see();
        go(-1, () => sim.p.x < THREE.far + 20, 1);
        frame({ left: true, press: true, jump: true });
        const beat = 0.3 + (rnd() - 0.5) * H.late;
        for (let s = 0, two = false; s < 2.5 && !(s > 0.2 && sim.p.grounded) && sim.p.x > THREE.wall - 40; s += DT) {
          const press = !two && s > beat;
          if (press) two = true;
          frame({ left: true, jump: true, press });
        }
      }
      go(-1, () => sim.p.x < THREE.wall - 10, 3);
    }
  }
  const done = go(1, () => sim.p.x > T.exit - 30 && sim.p.y < F - T.high + 20, 6);
  if (done) watch.ended = sim.t;
  return { done, seconds: sim.t - t0, extra: watch.asks.filter((a) => a.row === 1).length + watch.asks.filter((a) => a.row === 2).length - 2, drops, watch, gap, inStone, where };
}

async function main() {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const n = Number(arg('n', '40')), say = process.argv.includes('--say');
  let bad = 0, all = 0;
  for (const s of ['normal', 'easy'] as const) for (const b of BREATH_TRY[s]) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const plays = Array.from({ length: n }, (_, i) => play(s, b, who, i + 1)), ok = plays.filter((q) => q.done), first = plays.filter((q) => q.done && !q.extra), gaps = plays.flatMap((q) => (q.gap === null ? [] : [q.gap])).sort((x, y) => x - y);
    const mean = (v: number[]) => (v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN), a = plays.flatMap((q) => q.watch.asks);
    // (how long he waited on the answering stone before it moved, and how often it had gone, or was going, before he got there)
    const w = (row: number) => { const r = a.filter((q) => q.row === row), v = r.filter((q) => q.waited !== null); return `${v.length ? `${mean(v.map((q) => q.waited!)).toFixed(1)} s` : '-'} (${r.length - v.length} of ${r.length} too late for the start)`; };
    all += n; bad += n - ok.length;
    console.log(`${s.padEnd(6)} ${b.toFixed(1)} s  ${who.padEnd(8)} to the end ${ok.length} of ${n}, no ask wasted ${first.length}, dropped behind the wall ${plays.filter((q) => q.drops).length}, inside a stone ${plays.reduce((x, q) => x + q.inStone, 0)} frames; ${mean(ok.map((q) => q.seconds)).toFixed(0)} s, the longest ${Math.max(0, ...ok.map((q) => q.seconds)).toFixed(0)}; at the lift he waits: stone 2 ${w(1)}, A ${w(2)}; B's stone level ${gaps.length ? `${gaps[0].toFixed(1)} to ${gaps.at(-1)!.toFixed(1)}` : '-'} s after he is up`);
    if (say) for (const l of plays[0].watch.say(NAMES)) console.log(`    ${l}`);
    if (say) for (const q of plays.filter((z) => !z.done).slice(0, 1)) console.log('    NOT DONE:', q.watch.say(NAMES).join('\n      '));
  }
  console.log(`faceHand: ${all} plays, ${bad} not to the end`);
  if (bad) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
