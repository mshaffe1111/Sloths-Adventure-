/**
 * THE FIST TOY PLAYED TO ITS END by a human hand (ENG-W6LEAF; fistVine.ts): the shared hand's three (tools/difficulty/hand.ts HANDS: each thing he does comes
 * late by a random bit), on the real engine: he treads on the toe, looks, hops to the sill under the vine, WAITS, and takes the vine once he has seen it down.
 *   npx tsx tools/difficulty/fistHand.ts [--n 40] [--plain]
 * It knows the rule, so it says whether late thumbs have the time; never whether a child understands it, nor whether waiting on a cracked sill is a thrill.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { FIST_TOY, fistPlaces, fistToyLayout } from '../../src/game/direct/fistHarness.ts';
import type { FistVinePiece } from '../../src/game/pieces/fistVinePiece.ts';
import { HABITS, HANDS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
/** `back`: put-backs at each fist; `late`: of those, he stood under his vine and the sill went first; `spare`: seconds the sill still had as he took the vine */
export interface FistPlay { done: boolean; seconds: number; back: number[]; late: number[]; spare: number[] }
export const fistSim = (s: Setting, plain = false): { sim: RealPlay; piece: FistVinePiece } => {
  const sim = chairToy(FIST_TOY, (q) => fistToyLayout(q, plain), s);
  return { sim, piece: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'fistVine') as unknown as FistVinePiece };
};

export function play(setting: Setting, who: Who, seed: number, plain = false, cap = 240): FistPlay {
  const { sim, piece } = fistSim(setting, plain), P = fistPlaces(setting), H = HANDS[who], o: FistPlay = { done: false, seconds: 0, back: [0, 0, 0], late: [0, 0, 0], spare: [] };
  let r = seed * 7919 + 13;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, t0 = sim.t, out = () => sim.t - t0 > cap;
  const wait = (s: number, pad: Pad = {}) => { for (let k = 0; k < s / DT; k++) sim.frame(pad); };
  const see = () => wait(HABITS.see + rnd() * H.late);
  for (let i = 0; i < 3 && !out(); ) {
    const row = P.rows[i], [c0, c1] = row.crack, sill = P.sills[i][1], floor = row.toe.floor, run = piece.runs[i], fell = () => sim.p.y > floor + 110;
    // (put back past the toe, or beside it: he goes to it from where he is)
    if (run.phase === 'rolled') {
      const d = sim.p.x < row.toe.x ? 1 : -1;
      for (let k = 0; k < 200 && (run.phase as string) === 'rolled' && !fell(); k++) sim.frame(d > 0 ? { right: true } : { left: true });
      see();
    }
    // to the edge, and over: one jump for the hop, two for the gap
    const edge = sill - 14 - rnd() * H.late * HABITS.off;
    for (let k = 0; k < 200 && sim.p.x < edge && !fell(); k++) sim.frame({ right: true });
    sim.frame({ right: true, press: true, jump: true });
    const two = c0 - sill > HABITS.hop;
    let air = 0, since = 0, again = false;
    const mid = (c0 + c1) / 2;
    while (!sim.p.grounded && !fell() && air < 3) {
      air += DT; since += DT;
      // (steered on to its middle; a flick is held as long as his are, never on into a leaf)
      const to = sim.p.x + sim.p.vx * 0.12, pad: Pad = { right: to < mid - 10, left: to > mid + 16, jump: since < HABITS.hold };
      if (two && !again && sim.p.vy > -40) { pad.press = pad.jump = true; again = true; since = 0; }
      sim.frame(pad);
    }
    const slab = sim.platforms.find((q) => q.id === sim.standingOn), under = !fell();
    // he stands under it till he has seen it down
    let got = false;
    while (under && !fell() && !out() && (run.phase === 'breath' || run.phase === 'fall')) sim.frame({});
    if (under && !fell()) {
      see();
      if (!fell() && sim.p.grounded) {
        for (let k = 0; k < 30 && sim.p.x < c1 - 20; k++) sim.frame({ right: true });
        sim.frame({ right: true, up: true, press: true, jump: true });
        for (let k = 0; k < 40 && !sim.p.climbing && !fell(); k++) sim.frame({ right: sim.p.x < row.vine.x - 6, up: true, jump: true });
      }
      got = !!sim.p.climbing;
      if (got) o.spare.push(slab?.fragileTimer !== undefined && !slab.broken ? slab.fragileTimer : slab?.type === 'solid' ? 9 : 0);
    }
    if (got) {
      // (up it, leaning on to the next sill near its top, as a thumb does: the vine's own vault puts him over; steered down on to it)
      const to = P.sills[i + 1][0] + 45;
      for (let k = 0; k < 240 && !(sim.p.grounded && sim.p.y < floor - 200) && !fell(); k++) {
        const at = sim.p.x + sim.p.vx * 0.12, near = sim.p.y < row.vine.top + 60;
        sim.frame({ up: sim.p.climbing, right: near && at < to, left: !sim.p.climbing && at > to + 40 });
      }
      if (sim.p.grounded && sim.p.y < floor - 200) { i++; continue; }
    }
    // he fell: the price puts him back on the last plain sill
    o.back[i]++;
    if (under && !got) o.late[i]++;
    for (let k = 0; k < 150 && !(sim.p.grounded && sim.p.y <= floor + 2); k++) sim.frame({});
    see();
  }
  o.done = sim.p.y < P.top + 4 && !out();
  o.seconds = sim.t - t0;
  return o;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const n = Number(process.argv[process.argv.indexOf('--n') + 1]) || 40, plain = process.argv.includes('--plain');
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => play(s, who, k + 1, plain)), sum = (f: (p: FistPlay) => number) => all.reduce((a, p) => a + f(p), 0);
    const spare = all.flatMap((p) => p.spare).sort((a, b) => a - b), m = (q: number) => (spare[Math.floor(q * (spare.length - 1))] ?? NaN).toFixed(2);
    console.log(`${s.padEnd(6)} ${who.padEnd(8)} to the top ${sum((p) => +p.done)}/${n}  ${(sum((p) => p.seconds) / n).toFixed(1)} s  put back a play at each ${[0, 1, 2].map((i) => (sum((p) => p.back[i]) / n).toFixed(2)).join(' ')}  of those the sill went first ${[0, 1, 2].map((i) => (sum((p) => p.late[i]) / n).toFixed(2)).join(' ')}  the sill's seconds left as he took it: worst ${m(0)} tenth ${m(0.1)} middle ${m(0.5)}`);
  }
}
