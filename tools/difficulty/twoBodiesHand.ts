/**
 * 7-4's TWO BODIES PLAYED BY A HUMAN HAND (ENG-STEPFOOT; hand.ts HANDS), in the toy of direct/twoBodiesHarness.ts: both heads into their hands, then up the two palms, on to the vine, and out. It knows the way.
 *   npx tsx tools/difficulty/twoBodiesHand.ts [--n 40]
 */
import { pathToFileURL } from 'node:url';
import type { RealPlay } from '../../src/game/realPlay.ts';
import type { Platform } from '../../src/game/types.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { BODIES, TWO_BODIES_TOY, twoBodiesLayout } from '../../src/game/direct/twoBodiesHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import type { TwoBodiesPiece } from '../../src/game/pieces/twoBodiesPiece.ts';
import { Hand, type Seen } from './crackHand.ts';
import { HANDS, type Who } from './hand.ts';

export interface SeenTwo extends Seen { two: TwoBodiesPiece }
export function twoSim(setting: Setting, lay: (s: Setting) => DirectLayout = twoBodiesLayout): SeenTwo {
  const sim = chairToy(TWO_BODIES_TOY, lay, setting);
  return { sim, two: (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'twoBodies') } as unknown as SeenTwo;
}
export const topOf = (sim: RealPlay, id: number): Platform => sim.platforms.find((q) => q.id === id)!;

export interface Out { out: boolean; at: string; seconds: number; hurt: number; /** from their palms held out till he is out (s); falls to their floor on the way */ climb: number; falls: number }
/** `first`: whose head he brings first; `idle`: he looks at each palm so long before he goes on (s) */
export function playTwo(setting: Setting, who: Who, seed: number, first: 0 | 1 = 0, idle = 0): Out {
  const s = twoSim(setting), h = new Hand(s, HANDS[who].late, seed), { sim, two } = s, t0 = sim.t, B = BODIES;
  let up0 = NaN, falls = 0, ups = 0, rest = -99;
  const end = (at: string, out = false): Out => ({ out, at: `${at} (x ${Math.round(sim.p.x)}, ${Math.round(B.floor - sim.p.y)} up, at most ${Math.round(ups)} on the vine)`, seconds: sim.t - t0, hurt: h.hurt, climb: sim.t - up0, falls });
  for (const n of [first, (1 - first) as 0 | 1]) {
    if (!h.walk(B.heads[n] + (n ? -50 : 50), 20, 14)) return end(`head ${n}`);
    h.see();
    if (!h.wait(14, () => two.pair.home(n))) return end(`home ${n}`);
  }
  if (!h.walk(B.x - 140, 20, 14) || !h.wait(14, () => two.pair.phase === 'holds')) return end('their palms');
  h.see(); up0 = sim.t;
  const row = two.row.palms.map((id) => topOf(sim, id)), sky = sim.platforms.find((q) => q.y === B.sky && q.x > B.x)!, floor = sim.platforms.find((q) => q.y === B.floor)!;
  for (const stop = sim.t + 90; sim.t < stop; ) {
    if (sim.p.climbing) { ups = Math.max(ups, B.floor - sim.p.y); h.frame(sim.t - rest < idle ? {} : { up: true }); continue; }
    if (!sim.p.grounded) { h.frame({}); continue; }
    const at = row.findIndex((q) => h.on() === q.id);
    if (h.on() === sky.id) return end('out', true);
    if (at < 0) {
      // (on their floor: up on the low palm, once it is held out)
      if (h.on() !== floor.id) return end('somewhere');
      if (!two.pair.held(0)) { h.frame({}); continue; }
      h.hop(row[0]); continue;
    }
    // (the other's is held out as he stands on the first; from there, once they have the vine, straight up and once more in the air, on to it)
    if (at ? two.pair.vine < 1 : !two.pair.held(1)) { h.frame({}); continue; }
    if (idle) h.wait(idle); else h.wait(h.rnd() * h.late);
    if (!at) h.hop(row[1]);
    else { h.frame({ press: true, jump: true, up: true }); for (let k = 0; k < 40 && !sim.p.climbing && !sim.p.grounded; k++) h.frame({ jump: true, up: true, ...(k === 10 ? { press: true } : {}) }); rest = sim.t; continue; }
    while (!sim.p.grounded && sim.t < stop) h.frame({});
    if (h.on() === floor.id) falls++;
  }
  return end('the climb');
}

/** CHEATS: from every standing place on the floor given, by every take-off run, second flick and turn, up held all the way or not: does he come to stand on `to` or higher, or get hold of the vine? `ready` puts the friends and their palms as they
 *  are to be, before every frame. How many were tried, and the first few that got there */
export function gets(s: SeenTwo, from: { x0: number; x1: number; y: number }, to: number, ready: () => void, step = 13, by = 2): { tries: number; there: string[] } {
  const { sim } = s, there: string[] = [];
  let tries = 0;
  for (let x = from.x0; x <= from.x1 + 0.1; x += step) for (const d of [-1, 0, 1]) for (const run of [0, 6]) for (let again = 5; again < 26; again += by) for (const turn of [0, 12]) {
    const up = tries % 2 === 0;
    tries++; ready(); sim.stand(x, from.y);
    for (let k = 0; k < 75; k++) {
      const way = turn && k > run + turn ? -d : d;
      ready();
      sim.frame({ ...(way < 0 ? { left: true } : way > 0 ? { right: true } : {}), jump: k >= run, press: k === run || k === run + again, ...(up ? { up: true } : {}) });
      if (sim.p.climbing) { if (there.length < 4) there.push(`the vine, from ${Math.round(x)}, y ${from.y}`); break; }
      if (sim.p.grounded && sim.p.y <= to + 2) { if (there.length < 4) there.push(`from ${Math.round(x)}, y ${from.y}, toward ${d}, run ${run}, again at ${again}, turned at ${turn}`); break; }
      if (sim.p.grounded && k > run + 8) break;
    }
  }
  return { tries, there };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 40, mid = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
  for (const set of ['normal', 'easy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => playTwo(set, who, k + 1, (k & 1) as 0 | 1)), ok = all.filter((q) => q.out);
    console.log(`${set}, a ${who} hand, ${n} plays, either head first: ${ok.length} out, the climb ${ok.length ? mid(ok.map((q) => q.climb)).toFixed(0) : '-'} s in the middle, falls to the floor ${all.reduce((m, q) => m + q.falls, 0)}, hurt ${all.reduce((m, q) => m + q.hurt, 0)}; the others: ${all.filter((q) => !q.out).slice(0, 3).map((q) => q.at).join('; ')}`);
  }
}
