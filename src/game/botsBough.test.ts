/**
 * ON A BOUGH OVER THE LOW ROAD THE BOT KEEPS GOING HIS WAY (ENG-BOTS2, 12-22; found by DIRECT-52 on 5-2 and by DIRECT-54). The bots' way is
 * the low road. Run off a lip onto a bough over it, a child just runs on along the bough and drops off its end; the bots read the lip
 * behind them (still the nearest point of the way) or the road's point lagging under them, and turned back. A toy in the real engine on
 * a bare world, both ways round, every bot, both settings.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { FirstTimerRun } from '../../tools/inspect/firsttimer.ts';
import type { Platform } from './types.ts';

const Y = 2000, W = 6000;
const block = (id: number, x: number, y: number, width: number, height = 46): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;

/** the lip at x 900, the way down past its end and on along the low road; a bough `high` px over that road, from 50 px past the lip, 900 long */
function toy(high: number, mirror: boolean) {
  const m = (x: number, w = 0) => (mirror ? W - x - w : x), top = Y - high;
  return {
    platforms: [block(1, 0, Y, W, 600), block(2, m(300, 600), top - 50, 600), block(3, m(950, 900), top, 900)],
    route: [
      ...Array.from({ length: 25 }, (_, i) => ({ x: m(324 + i * 24), y: top - 50 })),
      ...Array.from({ length: Math.floor((high + 50) / 24) }, (_, i) => ({ x: m(924), y: top - 50 + 24 * (i + 1) })),
      ...Array.from({ length: 180 }, (_, i) => ({ x: m(948 + i * 24), y: Y })),
    ],
    at: { x: m(400), y: top - 50 },
    on: (x: number) => (mirror ? W - x : x),
  };
}

for (const setting of ['normal', 'easy'] as const) for (const bot of ['kid', 'adult', 'child', 'middle', 'expert']) {
  const who = CAST_BOTS[bot]?.[setting];
  if (!who) continue;
  test(`${bot} ${setting}: on a bough over the low road he runs on along it and off its far end, never back`, () => {
    const bad: string[] = [];
    let met = 0;
    for (const high of [170, 230, 280, 340, 420]) for (const mirror of [false, true]) for (const seed of [1, 2, 3]) {
      const T = toy(high, mirror);
      const r = new FirstTimerRun('1-1', seed, who, { route: T.route, cap: 25, rescueAfter: 1000 });
      r.sim.bare(T.platforms, []);
      r.sim.stand(T.at.x, T.at.y);
      r.prog.relocate(r.sim.p);
      let best = 0, back = 0, bough = false, off = false;
      const frame = r.sim.frame.bind(r.sim);
      r.sim.frame = (pad) => {
        frame(pad);
        const p = r.sim.p, x = T.on(p.x);
        if (off) return;
        if (p.grounded && Math.abs(p.y - (Y - high)) < 4) bough = true;
        if (!bough) return;
        best = Math.max(best, x);
        back = Math.max(back, best - x);
        if (x > 1850) off = true;
      };
      r.play();
      if (!bough) continue;
      met++;
      if (!off || back > 40) bad.push(`${high} px up${mirror ? ', mirrored' : ''}, seed ${seed}: ${off ? 'off the far end' : `got to ${Math.round(best)}`}, went back ${Math.round(back)} px`);
    }
    assert.ok(met >= 20, `on the bough in ${met} of 30 runs`);
    assert.deepEqual(bad, []);
  });
}

test('a solid bank the way\'s line runs through is no bough: he does not take the road under it for his (DIRECT-58, 5-8 Easy)', () => {
  for (const [deep, over] of [[46, true], [900, false]] as const) {
    const T = toy(230, false);
    T.platforms[2] = block(3, 950, Y - 230, 900, deep);
    const r = new FirstTimerRun('1-1', 1, CAST_BOTS.adult.normal!, { route: T.route, cap: 25, rescueAfter: 1000 });
    r.sim.bare(T.platforms, []);
    r.sim.stand(T.at.x, T.at.y);
    r.prog.relocate(r.sim.p);
    let met = 0, said = 0;
    const frame = r.sim.frame.bind(r.sim);
    r.sim.frame = (pad) => { frame(pad); if (r.sim.p.grounded && Math.abs(r.sim.p.y - (Y - 230)) < 4) { met++; if ((r as unknown as { overRoad: boolean }).overRoad) said++; } };
    r.play();
    assert.ok(met > 10, `${deep} px deep: on it ${met} frames`);
    assert.equal(said > 0, over, `${deep} px deep: over the road ${said} of ${met} frames`);
  }
});
