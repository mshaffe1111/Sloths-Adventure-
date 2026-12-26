/**
 * 7-1's BEATS 1 TO 7 PLAYED BY A HUMAN HAND (ENG-STEPFOOT): the shared hand's three (hand.ts HANDS), on the real engine, in the toy of direct/openDoorHarness.ts. It knows the rule: it says
 * how long each beat takes and what is to spare at each gate, not whether a child understands it.
 *   npx tsx tools/difficulty/openDoorHand.ts [--n 40]
 */
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { OPEN_DOOR_TOY, openDoorLayout, SEVEN } from '../../src/game/direct/openDoorHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import type { PieceHost } from '../../src/game/stagePiece.types.ts';
import type { GreatDoorPiece } from '../../src/game/pieces/greatDoorPiece.ts';
import { crackSim, Hand, type Seen } from './crackHand.ts';
import { EIGHT } from '../../src/game/direct/crackHarness.ts';
import { HANDS, HABITS, type Who } from './hand.ts';
import { lipHasRoom } from '../../src/game/physics.ts';

export interface SeenSeven extends Seen { door: GreatDoorPiece }
export function sevenSim(setting: Setting): SeenSeven {
  const sim = chairToy(OPEN_DOOR_TOY, openDoorLayout, setting), of = (k: string) => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k);
  return { sim, face: of('face') as unknown as FacePiece, crack: of('crack') as unknown as CrackPiece, door: of('greatDoor') as unknown as GreatDoorPiece };
}
/** the rows of the toy's faces, by beat */
export const ROWS = { two: 0, five: 1, far: 2, near: 3, seven: 4 } as const;

export class Runner extends Hand {
  /** along the row to x, hopping what stands in his way a little late; false: he got no further */
  run(x: number, cap = 14): boolean {
    let slow = -1, air = 0, second = false;
    const d = x > this.p.x ? 1 : -1;
    for (const end = this.s.sim.t + cap; this.s.sim.t < end; ) {
      const p = this.p;
      if (p.grounded && (d > 0 ? p.x >= x : p.x <= x)) return true;
      const pad: Pad = d > 0 ? { right: true } : { left: true };
      const wall = this.s.sim.platforms.find((q) => !q.broken && q.height >= 50 && q.type === 'solid' && p.y > q.y + 6 && p.y - 48 < q.y + q.height && (d > 0 ? q.x >= p.x && q.x - p.x < 84 : q.x + q.width <= p.x && p.x - q.x - q.width < 84) && p.y - q.y < 172
        // (not a door or a gate: something stands on that, there is no way up it)
        && lipHasRoom(this.s.sim.platforms, q, d > 0 ? -1 : 1, 48));
      if (p.grounded) {
        air = 0; second = false;
        if (wall) { if (slow < 0) slow = this.rnd() * this.late * HABITS.flick * 0.5; slow -= DT; if (slow < 0) pad.press = pad.jump = true; } else slow = -1;
      } else {
        air += DT;
        pad.jump = second || air < HABITS.hold;
        if (!second && wall && p.y - wall.y > 4 && p.vy > -40) { pad.press = pad.jump = true; second = true; }
      }
      this.frame(pad);
    }
    return false;
  }
}

export interface Seven { done: boolean; at: string; seconds: number; hurt: number; /** s to spare at each gate (under 0: too late) */ spare: Record<string, number>; beats: number[] }
export function playSeven(setting: Setting, who: Who, seed: number, eye?: (s: SeenSeven) => void): Seven {
  const s = sevenSim(setting), h = new Runner(s, HANDS[who].late, seed, eye && (() => eye(s))), { sim } = s, T = SEVEN, spare: Record<string, number> = {}, beats: number[] = [], t0 = sim.t;
  const end = (at: string, done = false): Seven => ({ done, at: `${at} (x ${Math.round(sim.p.x)}, ${Math.round(T.floor - sim.p.y)} up)`, seconds: sim.t - t0, hurt: h.hurt, spare, beats });
  const beat = () => { beats.push(sim.t - t0); };
  /** through this gate: how much longer he would have fitted as he came under it */
  const through = (row: number, name: string, gate: number, to: number): boolean => {
    const run = s.face.runs[row], l = s.face.rows[row];
    if (!h.run(gate - 60)) return false;
    const came = sim.t;
    if (!h.wait(10, () => run.up >= 94)) return false;
    const waited = sim.t - came, left = run.phase === 'move' ? l.gate!.rest + 0.9 : run.phase === 'rest' ? l.gate!.rest - run.t + 0.9 : 0.9 - run.t;
    spare[name] = left + waited;
    return h.run(to);
  };
  // 1: on to the doorstep; nothing; the petal; the yawn behind him, seen late; in
  if (!h.run(T.one.toe)) return end('the doorstep');
  h.see();
  h.run(T.one.petal);
  if (!h.wait(8, () => s.door.runs[0].phase === 'awake')) return end('the door');
  h.see();
  if (!h.run(T.one.door + 190)) return end('the mouth');
  beat();
  // 2
  if (!h.hop(face2(sim, s)) ) return end('the face on its block');
  h.wait(h.rnd() * h.late);
  if (!through(ROWS.two, '2', T.two.gate, T.two.gate + 90)) return end('gate 2');
  beat();
  // 3: on to the crack, he feels it shiver, off it on to the plain one
  h.run((T.three.crack[0] + T.three.crack[1]) / 2);
  h.wait(h.rnd() * h.late);
  if (!h.run(T.three.crack[1] + 60)) return end('the crack');
  beat();
  // 4: rests on the plain one
  if (!h.run((T.four.tiles[2] + T.four.tiles[3]) / 2)) return end('the shaft');
  h.see();
  if (!h.run(T.four.tiles[4] + 60)) return end('the shaft, its far side');
  if (sim.p.y > T.floor + 2) return end('down the shaft');
  beat();
  // 5
  h.run(T.five.face);
  h.wait(h.rnd() * h.late);
  if (!through(ROWS.five, '5', T.five.gate, T.five.gate + 90)) return end('gate 5');
  beat();
  // 6: past the far one's block, the near one first, back for the far one, and go
  if (!h.hop(block(sim, T.six.near))) return end('the near gate\'s face');
  h.wait(h.rnd() * h.late);
  if (!h.hop(block(sim, T.six.far))) return end('the far gate\'s face');
  h.wait(h.rnd() * h.late);
  if (!through(ROWS.near, '6 near', T.six.nearGate, T.six.nearGate + 70)) return end('gate 6, the near one');
  if (!through(ROWS.far, '6 far', T.six.farGate, T.six.farGate + 60)) return end('gate 6, the far one');
  beat();
  // 7: over the crack at a run; it lands; the gate stays
  if (!h.run(T.seven.gate - 60)) return end('the crossing');
  if (!h.wait(10, () => s.face.runs[ROWS.seven].phase === 'rest')) return end('gate 7');
  h.wait(4);
  if (s.face.runs[ROWS.seven].up < 94) return end('gate 7 did not stay');
  if (!h.run(T.exit - 60)) return end('the way out');
  beat();
  return end('out', true);
}
/** CHEATS: from every standing place in [x0, x1], every take-off run and second flick: does he come to stand past x `past` with nothing asked? The first few that do, and how many were tried */
export function overUnasked(s: Seen, floor: number, from: ReadonlyArray<{ x0: number; x1: number; up: number }>, past: number, step = 12, by = 2): { tries: number; over: string[]; asked: number } {
  const { sim } = s, over: string[] = [], d = past > from[0].x0 ? 1 : -1, pad: Pad = d > 0 ? { right: true } : { left: true };
  let tries = 0, asked = 0;
  for (const { x0, x1, up } of from) for (let x = x0; x <= x1; x += step) for (let run = 0; run <= 12; run += 4) for (let again = 3; again < 32; again += by) for (const duck of [false, true]) {
    tries++;
    s.face.respawn((sim.e as unknown as { pieceHost: PieceHost }).pieceHost);
    sim.stand(x, floor - up);
    for (let k = 0; k < 90; k++) {
      sim.frame(k < run ? pad : { ...pad, jump: !(duck && k > again + 14), press: k === run || k === run + again });
      // (he trod on a face after all: that is asking)
      if (s.face.runs.some((r) => r.phase !== 'shut')) { asked++; break; }
      if ((sim.p.x - past) * d > 0) { if (over.length < 5) over.push(`from ${Math.round(x)}, ${up} up, ${run} frames' run, again at ${again}`); break; }
      if (sim.p.grounded && k > run + 8 && Math.abs(sim.p.vx) < 1) break;
    }
  }
  return { tries, over, asked };
}
const block = (sim: RealPlay, x: number) => sim.platforms.find((q) => Math.abs(q.x + q.width / 2 - x) < 2 && q.y === SEVEN.floor - SEVEN.up)!;
const face2 = (sim: RealPlay, _s: SeenSeven) => block(sim, SEVEN.two.face);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const at = process.argv.indexOf('--n'), n = at > 0 ? Number(process.argv[at + 1]) : 40, mid = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
  const T = SEVEN;
  if (process.argv.includes('--cheat')) for (const setting of ['normal', 'easy'] as const) {
    const say = (name: string, q: ReturnType<typeof overUnasked>) => console.log(`${setting}, ${name}: ${q.over.length} of ${q.tries} tries get over unasked (${q.asked} trod on a face) ${q.over.join('; ')}`);
    say('gate 2', overUnasked(sevenSim(setting), T.floor, [{ x0: 1240, x1: 1460, up: 0 }, ...T.two.hops.map((x) => ({ x0: x - 12, x1: x + 12, up: T.two.hopH }))], T.two.gate + 60));
    say('gate 5', overUnasked(sevenSim(setting), T.floor, [{ x0: 3300, x1: 3560, up: 0 }, { x0: 3245, x1: 3275, up: 56 }], T.five.gate + 60));
    say('gate 6, the near one', overUnasked(sevenSim(setting), T.floor, [{ x0: 4070, x1: 4262, up: 0 }, { x0: T.six.near - 40, x1: T.six.near + 40, up: T.up }], T.six.nearGate + 60));
    say('gate 6, the far one', overUnasked(sevenSim(setting), T.floor, [{ x0: 4660, x1: 4862, up: 0 }, { x0: 4625, x1: 4655, up: 56 }], T.six.farGate + 60));
    say('gate 7', overUnasked(sevenSim(setting), T.floor, [{ x0: 5210, x1: 5400, up: 0 }], T.seven.gate + 60));
    say('beat 8\'s gate', overUnasked(crackSim(setting), EIGHT.floor - 7 * EIGHT.step, [{ x0: 800, x1: 980, up: 0 }], EIGHT.gate + 60));
    say('back out from between the two (he must be able to)', overUnasked(sevenSim(setting), T.floor, [{ x0: T.six.out[0] + 4, x1: T.six.out[1] - 4, up: 100 }], T.six.nearGate - 60));
  }
  else  for (const setting of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => playSeven(setting, who, k + 1)), ok = all.filter((q) => q.done), no: Record<string, number> = {};
    for (const q of all) if (!q.done) { const w = q.at.split(' (')[0]; no[w] = (no[w] ?? 0) + 1; }
    const names = ['2', '5', '6 near', '6 far'];
    console.log(`${setting}, a ${who} hand, ${n} plays: ${ok.length} to the end, ${ok.length ? mid(ok.map((q) => q.seconds)).toFixed(0) : '-'} s in the middle (by beat ${ok.length ? ok[0].beats.map((b, i, a) => (b - (a[i - 1] ?? 0)).toFixed(0)).join(', ') : '-'}); to spare at the gates, the least and the middle: ${names.map((k) => { const v = all.map((q) => q.spare[k]).filter((x) => x !== undefined); return v.length ? `${k}: ${Math.min(...v).toFixed(1)} / ${mid(v).toFixed(1)}` : `${k}: -`; }).join(', ')}; the others end at ${JSON.stringify(no)}; hurt ${all.reduce((m, q) => m + q.hurt, 0)}`);
  }
}
