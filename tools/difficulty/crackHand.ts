/**
 * 7-1's GRAY BEATS PLAYED BY A HUMAN HAND (ENG-STEPFOOT): the shared hand's three (tools/difficulty/hand.ts HANDS: each thing he does comes late by a random bit) on the
 * real engine, in the crack toy (direct/crackHarness.ts). It knows the rule, so it proves the beat FAIR, and that asking with his own foot and running is not: it says
 * nothing about whether a child finds the way.
 *   npx tsx tools/difficulty/crackHand.ts [--n 40]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad, type RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { CRACK_TOY, EIGHT, NINE, crackToyLayout } from '../../src/game/direct/crackHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import type { Platform } from '../../src/game/types.ts';
import { breathNow, GATE } from '../../src/game/faceStone.ts';
import { HANDS, HABITS, type Who } from './hand.ts';

export interface Seen { sim: RealPlay; face: FacePiece; crack: CrackPiece }
export function crackSim(setting: Setting, lay: (s: Setting) => DirectLayout = crackToyLayout): Seen {
  const sim = chairToy(CRACK_TOY, lay, setting), of = (k: string) => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k);
  return { sim, face: of('face') as unknown as FacePiece, crack: of('crack') as unknown as CrackPiece };
}
/** a floor by a place on its top */
export const floorAt = (sim: RealPlay, x: number, y: number): Platform => {
  const q = sim.platforms.find((f) => Math.abs(f.y - y) < 2 && x >= f.x && x <= f.x + f.width);
  if (!q) throw new Error(`no floor at ${x}, ${y}`);
  return q;
};

export class Hand {
  private r: number;
  hurt = 0;
  constructor(readonly s: Seen, readonly late: number, seed: number, private readonly eye?: () => void) { this.r = seed * 7919 + 13; }
  rnd() { return (this.r = (Math.imul(this.r, 1664525) + 1013904223) >>> 0) / 4294967296; }
  get p() { return this.s.sim.p; }
  on() { return this.s.sim.e.standingOnId as number; }
  /** he stands on this floor, or on another whose top is one with it (a wall's under the road's end) */
  isOn(q: Pick<Platform, 'id' | 'x' | 'width' | 'y'>) {
    const id = this.on(), f = id === q.id ? undefined : this.s.sim.platforms.find((k) => k.id === id);
    return id === q.id || (!!f && this.p.grounded && Math.abs(f.y - q.y) < 1 && Math.min(f.x + f.width, q.x + q.width) - Math.max(f.x, q.x) > 1);
  }
  frame(pad: Pad) { const hp = this.p.hp; this.s.sim.frame(pad); if (this.p.hp < hp) this.hurt++; this.eye?.(); }
  wait(t: number, until: () => boolean = () => false) { for (let k = 0; k < t / DT; k++) { if (until()) return true; this.frame({}); } return until(); }
  see() { this.wait(HABITS.see + this.rnd() * this.late); }
  /** along the floor to x, never off its end */
  walk(x: number, near = 10, cap = 12) {
    for (const end = this.s.sim.t + cap; this.s.sim.t < end; ) {
      const d = x - this.p.x;
      if (this.p.grounded && Math.abs(d) <= near) return true;
      this.frame(Math.abs(d) <= near ? {} : d > 0 ? { right: true } : { left: true });
    }
    return false;
  }
  /** one hop on to a floor: from under it straight up, else from where a plain hop reaches it; the second jump as he sees he comes short */
  hop(q: Pick<Platform, 'id' | 'x' | 'width' | 'y'>, cap = 5): boolean {
    let slow = this.rnd() * this.late * HABITS.flick, air = 0, second = false;
    const from = this.s.sim.platforms.find((f) => f.id === this.on());
    for (const end = this.s.sim.t + cap; this.s.sim.t < end; ) {
      const p = this.p, l = q.x + 22, e = q.x + q.width - 22, to = p.x < l ? l : p.x > e ? e : p.x, d = to - p.x, pad: Pad = Math.abs(d) < 6 ? {} : d > 0 ? { right: true } : { left: true };
      if (p.grounded) {
        if (this.isOn(q)) return true;
        if (air > 0) return false;
        const lip = from ? (d > 0 ? from.x + from.width - p.x : p.x - from.x) : 999;
        if (Math.abs(d) <= HABITS.hop || lip < HABITS.edge) { slow -= DT; if (slow < 0) pad.press = pad.jump = true; if (lip < 14 && !pad.press) { delete pad.left; delete pad.right; } }
      } else {
        air += DT;
        pad.jump = second || air < HABITS.hold;
        if (!second && p.y > q.y - 8 && p.vy > -60) { pad.press = pad.jump = true; second = true; }
      }
      this.frame(pad);
    }
    return false;
  }
  /** off the end of whatever he stands on, that way, till he is under y */
  down(y: number, d: 'left' | 'right', cap = 20) {
    for (const end = this.s.sim.t + cap; this.s.sim.t < end && !(this.p.grounded && this.p.y >= y); ) this.frame(this.p.grounded ? { [d]: true } : {});
  }
  /** beat 9's way round: from the under-room, out past its right end, back under it, and up to the flag */
  round(cap = 40): boolean {
    const { sim } = this.s, U = NINE.under, X = (x: number) => NINE.x + x, y0 = EIGHT.floor - 7 * EIGHT.step, at = (x: number, d: number) => floorAt(sim, X(x), y0 + d);
    const t0 = sim.t, low = at(200, U.deep);
    while (sim.t - t0 < cap && this.on() !== low.id) this.frame({ right: true });
    if (!this.walk(X(U.ledges[0][0] + 70), 14, 12) || !this.climb([low, ...U.ledges.map(([x, d]) => at(x + 10, d)), at(-60, 0)], cap)) return false;
    return this.walk(X(NINE.flag), 12, 8);
  }
  /** up a row of floors, from whichever of them he stands on (he fell: again from there) */
  climb(row: ReadonlyArray<Platform>, cap = 40): boolean {
    for (const end = this.s.sim.t + cap; this.s.sim.t < end; ) {
      if (!this.p.grounded) { this.frame({}); continue; }
      // (on none of them: he is on the ground they start from)
      const at = Math.max(0, row.findLastIndex((q) => this.isOn(q)));
      if (at === row.length - 1) return true;
      this.hop(row[at + 1]);
    }
    return false;
  }
}

export interface Eight { /** he asked with his foot and ran: how late he was at the gate (s; under 0: he got through) */ late: number; /** by the tile: through the gate, how long the whole beat took, falls on the way */ through: boolean; seconds: number; hurt: number }
/** beat 8 as the plan has it: asks, runs, comes too late; then the tile, on it and back, and up */
export function playEight(setting: Setting, who: Who, seed: number, eye?: (s: Seen) => void): Eight {
  const s = crackSim(setting), h = new Hand(s, HANDS[who].late, seed, eye && (() => eye(s))), { sim, face } = s, E = EIGHT, F = E.floor, up = (k: number) => F - E.step * k;
  const row = [floorAt(sim, 20, F), ...E.ledges.slice(0, 6).map((x, k) => floorAt(sim, x + 10, up(k + 1))), floorAt(sim, E.way.x0 + 10, up(7))], run = face.runs[0], gate = sim.platforms.find((q) => q.id === face.rows[0].stone)!;
  const t0 = sim.t;
  // the first try: on to the face, and up as fast as he can
  h.walk(E.face, 40);
  for (let k = 0; k < 40 && run.phase === 'shut'; k++) h.frame({});
  let shutAt = NaN, asked = false;
  const watch = () => { if (run.phase !== 'shut') asked = true; if (asked && Number.isNaN(shutAt) && (run.phase === 'back' || run.phase === 'shut') && run.up < 48) shutAt = sim.t; };
  const f = h.frame.bind(h); h.frame = (pad) => { f(pad); watch(); };
  if (!h.climb(row)) return { late: NaN, through: false, seconds: sim.t - t0, hurt: h.hurt };
  h.walk(gate.x - 30, 12, 6);
  const there = sim.t;
  if (Number.isNaN(shutAt)) { h.wait(8, () => !Number.isNaN(shutAt)); }
  const late = there - shutAt;
  // then: down to the tile's height, on to it, and back
  h.see();
  h.down(row[3].y - 4, 'left');
  h.climb(row.slice(0, 4));
  const tile = sim.platforms.find((q) => q.id === s.crack.rows[0].tile)!;
  h.see();
  for (let k = 0; k < 90 && h.on() !== tile.id; k++) h.frame({ right: true });
  h.see();
  h.walk(row[3].x + 70, 12);
  h.wait(8, () => run.phase === 'rest');
  h.see();
  if (!h.climb(row.slice(0, 8))) return { late, through: false, seconds: sim.t - t0, hurt: h.hurt };
  const through = h.walk(E.gate + 70, 20, 10);
  return { late, through, seconds: sim.t - t0, hurt: h.hurt };
}

/** the quickest there is: asks the face running, straight up these ledges without a look, and along: how late he is at the gate (s; under 0: through). NaN: he does not get up that way */
export function fastEight(setting: Setting, ledges: readonly number[], seed: number): number {
  const s = crackSim(setting), h = new Hand(s, 0.05 * (seed % 4), seed), { sim, face } = s, run = face.runs[0], E = EIGHT, F = E.floor, up = (k: number) => F - E.step * k;
  const row = [floorAt(sim, 20, F), ...ledges.map((k) => floorAt(sim, E.ledges[k - 1] + 10, up(k))), floorAt(sim, E.way.x0 + 10, up(7))];
  sim.stand(E.face + 110, F);
  while (run.phase === 'shut') h.frame({ left: true });
  const asked = sim.t;
  if (!h.climb(row, 20)) return NaN;
  for (let k = 0; k < 300 && sim.p.x < E.gate - 42; k++) h.frame({ right: true });
  const easy = setting === 'easy';
  return sim.t - asked - (breathNow(easy) + GATE.opens + GATE.rest[setting] + GATE.sags);
}

export interface Nine { out: boolean; /** where it ended when it did not go: the step, and his place in the room */ at: string; seconds: number; hurt: number }
/** the room's floors by name: S the flag's floor, D the middle road, R behind gate A, W the upper road, and the tiles */
export function nineFloors(sim: RealPlay) {
  const N = NINE, Y = EIGHT.floor - 7 * EIGHT.step, at = (x: number, u: number) => floorAt(sim, N.x + x, Y - u);
  return { S: at(100, 0), D: at(310, N.mid), R: at(490, N.mid), W: at(60, N.high), T1: at(230, 125), T2: at(400, N.mid), T3: at(230, 375), T4: at(550, N.mid) };
}
/** beat 9 in the one order that wins, from the flag */
export function playNine(setting: Setting, who: Who, seed: number, eye?: (s: Seen) => void): Nine {
  const s = crackSim(setting), h = new Hand(s, HANDS[who].late, seed, eye && (() => eye(s))), { sim, face } = s, N = NINE, X = (x: number) => N.x + x, f = nineFloors(sim), t0 = sim.t;
  sim.stand(X(N.flag), f.S.y);
  const end = (at: string, out = false): Nine => ({ out, at: `${at}, at ${Math.round(sim.p.x - N.x)} and ${Math.round(f.S.y - sim.p.y)} up`, seconds: sim.t - t0, hurt: h.hurt });
  // on to a tile, seen to go, and back
  const back = (tile: Platform, d: 'left' | 'right', to: number) => { for (let k = 0; k < 60 && h.on() !== tile.id; k++) h.frame({ [d]: true }); h.wait(h.rnd() * h.late); return h.walk(to, 8, 4); };
  h.walk(X(230), 14);
  if (!h.climb([f.S, f.T1, f.D], 20)) return end('T1');
  h.see();
  if (!back(f.T2, 'right', X(308))) return end('T2 and back');
  if (!h.wait(8, () => face.runs[1].phase === 'rest')) return end('gate A');
  h.see();
  if (!h.hop(f.R)) return end('over the hole and through A');
  h.see();
  if (!back(f.T4, 'right', X(486))) return end('T4 and back');
  if (!h.wait(8, () => face.runs[2].phase === 'rest')) return end('gate B');
  h.see();
  if (!h.hop(f.D)) return end('back over the hole');
  h.see();
  if (!h.climb([f.D, f.T3, f.W], 20)) return end('T3');
  return end('out', h.walk(X(N.exit), 20, 8));
}

/** beat 9 with no tile spent on a face: he drops to face A (or B), asks it with his own foot and runs round: how long after its gate is shut to him he stands before it (s) */
export function runNine(setting: Setting, who: Who, seed: number, which: 'A' | 'B'): number {
  const s = crackSim(setting), h = new Hand(s, HANDS[who].late, seed), { sim, face } = s, N = NINE, f = nineFloors(sim), run = face.runs[which === 'A' ? 1 : 2];
  sim.stand(N.x + (which === 'A' ? N.A : N.B).face - 95, f.S.y);
  let shut = NaN, asked = false;
  const inner = h.frame.bind(h);
  h.frame = (pad) => { inner(pad); if (run.phase !== 'shut') asked = true; if (asked && Number.isNaN(shut) && (run.phase === 'back' || run.phase === 'shut') && run.up < 48) shut = sim.t; };
  if (!h.round() || !h.climb([f.S, f.T1, f.D], 20)) return NaN;
  if (which === 'A') h.walk(N.x + 440, 14, 5); else { if (!h.climb([f.D, f.T3, f.W], 20)) return NaN; h.walk(N.x + N.B.x + 40, 14, 5); }
  const there = sim.t;
  h.wait(9, () => !Number.isNaN(shut));
  return there - shut;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const at = process.argv.indexOf('--n'), n = at > 0 ? Number(process.argv[at + 1]) : 40;
  for (const setting of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => playEight(setting, who, k + 1)), late = all.map((q) => q.late).filter((x) => !Number.isNaN(x)).sort((a, b) => a - b), sec = all.map((q) => q.seconds).sort((a, b) => a - b);
    console.log(`beat 8, ${setting}, a ${who} hand, ${n} plays: by his own foot he is ${late[0]?.toFixed(1)} to ${late.at(-1)?.toFixed(1)} s late at the gate (the middle one ${late[late.length >> 1]?.toFixed(1)}); by the tile ${all.filter((q) => q.through).length} get through, ${sec[n >> 1].toFixed(0)} s in the middle; hurt ${all.reduce((m, q) => m + q.hurt, 0)}`);
  }
  for (const setting of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => playNine(setting, who, k + 1)), sec = all.map((q) => q.seconds).sort((a, b) => a - b), no: Record<string, number> = {};
    for (const q of all) if (!q.out) { const w = q.at.split(', at')[0]; no[w] = (no[w] ?? 0) + 1; }
    console.log(`beat 9, ${setting}, a ${who} hand who knows the way, ${n} plays: ${all.filter((q) => q.out).length} go out at the first try, ${sec[n >> 1].toFixed(0)} s in the middle; the others end at ${JSON.stringify(no)}; hurt ${all.reduce((m, q) => m + q.hurt, 0)}`);
  }
  for (const setting of ['normal', 'easy'] as const) for (const [name, ks] of [['every ledge', [1, 2, 3, 4, 5, 6]], ['two at a time', [2, 4, 6]], ['two at a time from the first', [1, 3, 5]]] as const) {
    const late = Array.from({ length: n }, (_, k) => fastEight(setting, ks, k + 1)).filter((x) => !Number.isNaN(x)).sort((a, b) => a - b);
    console.log(`beat 8, ${setting}, the quickest runner, ${name}: ${late.length ? `${late[0].toFixed(1)} s late at the best of ${n}` : `does not get up that way in ${n}`}`);
  }
  for (const setting of ['normal', 'easy'] as const) for (const which of ['A', 'B'] as const) {
    const late = Array.from({ length: n }, (_, k) => runNine(setting, 'sure', k + 1, which)).sort((a, b) => a - b);
    console.log(`beat 9, ${setting}: a sure hand who asks face ${which} with his own foot and runs round is ${late[0].toFixed(1)} s late at its gate at the best of ${n}, ${late[n >> 1].toFixed(1)} in the middle`);
  }
}
