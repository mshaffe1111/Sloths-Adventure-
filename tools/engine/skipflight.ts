/**
 * HOW FAR HE CAN CARRY OVER A SHUT WEB (ENG-W5E; DIRECT-54 found 5-4's songs could be flown over): the best flight from one bark to another in the
 * REAL engine, both settings: a full run, the jump at the lip or as late past it as the engine still allows, the second jump at every
 * moment of the flight, the leaf held open all the way. For each rise of the far bark (px over the near one, under 0 lower) the widest gap
 * he can land across. w5Pads.ts SKIP keeps the table; padsRow.test.ts flies it again and holds it.
 *   npx tsx tools/engine/skipflight.ts [normal|easy]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { PADS_TOY, padsToyLayout } from '../../src/game/direct/webHarness.ts';
import type { Platform } from '../../src/game/types.ts';

const LIP = 3000, FLOOR = 3000;
const bank = (id: number, x: number, y: number, width: number) => ({ id, x, y, width, height: 1200, type: 'solid', style: 'moss_stone' }) as Platform;
/** one way to fly: frames past the lip he jumps (0: the last on it), the frame of the second press (counted from the jump; -1 none), and frames his thumb is off before it */
export interface Flight { late: number; second: number; off: number }

/** a World 5 stage's Pokey (its skills, its help), on a bare world */
export function onBare<X>(s: 'normal' | 'easy', fn: (sim: RealPlay) => X): X {
  setDifficulty(s);
  DIRECT_LEVELS[PADS_TOY] = { id: PADS_TOY, layouts: [{ normal: padsToyLayout('normal'), easy: padsToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(PADS_TOY), () => fn(new RealPlay(PADS_TOY, 1))); } finally { delete DIRECT_LEVELS[PADS_TOY]; setDifficulty('normal'); }
}

/** fly it: his path (x past the lip, y over the near bark, up +) until he lands on the far bark (`gap`, `rise`) or is far under; null gap: no far bark */
export function fly(sim: RealPlay, f: Flight, far: { gap: number; rise: number } | null, floorUnder = -700): { path: Array<[number, number]>; landed: boolean } {
  sim.bare([bank(1, LIP - 1200, FLOOR, 1200), ...(far ? [bank(2, LIP + far.gap, FLOOR - far.rise, 1600)] : [])]);
  sim.stand(LIP - 420, FLOOR);
  const path: Array<[number, number]> = [];
  let k = -1, past = 0;
  for (let i = 0; i < 300; i++) {
    const pad: Pad = { right: true };
    if (k < 0) {
      // (the frame that would take his middle past the lip, or `late` frames on)
      if (sim.p.x + sim.p.vx / 30 > LIP + 19 || past) past++;
      if (past > f.late) { k = 0; pad.press = pad.jump = true; }
    } else {
      k++;
      pad.jump = !(f.second > 0 && k >= f.second - f.off && k < f.second);
      if (k === f.second) pad.press = pad.jump = true;
    }
    sim.frame(pad);
    path.push([sim.p.x - LIP, FLOOR - sim.p.y]);
    if (far && sim.p.grounded && k > 2 && Math.abs(sim.p.y - (FLOOR - far.rise)) < 2 && sim.p.x > LIP + far.gap - 40) return { path, landed: true };
    if (FLOOR - sim.p.y < floorUnder) break;
  }
  return { path, landed: false };
}

/** the widest gap he lands across at each rise */
export function skipTable(s: 'normal' | 'easy', rises: readonly number[]): number[] {
  return onBare(s, (sim) => {
    const all: Array<{ f: Flight; path: Array<[number, number]> }> = [];
    for (const late of [0, 1, 2, 3, 4, 5, 6]) for (let second = -1; second <= 90; second += second < 0 ? 5 : 1) for (const off of second < 0 ? [0] : [0, 1]) {
      const f = { late, second, off };
      all.push({ f, path: fly(sim, f, null).path });
    }
    return rises.map((rise) => {
      // (how far each carries him while his feet are still over the far bark's top, a hoist under it at most; then the best of them, flown at a real bank)
      const best = all.map(({ f, path }) => ({ f, x: Math.max(0, ...path.filter(([, y]) => y >= rise - 30).map(([x]) => x)) })).sort((a, b) => b.x - a.x).slice(0, 24);
      let lo = 0;
      for (const { f, x } of best) {
        if (x + 40 <= lo) break;
        for (let gap = Math.ceil(x + 44); gap > lo; gap -= 4) if (fly(sim, f, { gap, rise }).landed) { lo = gap; break; }
      }
      return lo;
    });
  });
}

if (process.argv[1]?.endsWith('skipflight.ts')) {
  const rises: number[] = [];
  for (let r = -200; r <= 280; r += 40) rises.push(r);
  for (const s of process.argv[2] ? [process.argv[2] as 'normal'] : (['normal', 'easy'] as const)) console.log(s, rises.map((r, i, a) => `${r}:${i === 0 ? '' : ''}`).join(' '), '\n', skipTable(s, rises).join(' '));
}
