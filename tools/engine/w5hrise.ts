// HOW FAR APART IN HEIGHT TWO TIMED MOON STEPS MAY STAND (ENG-W5H, for the level builder), by real flights on the real engine: from the middle of
// one 96 px step he takes a run-up to 12 px before its lip, one plain hop held (or a tap), and steers onto the next one's middle. For each gap (edge
// to edge) and setting: the most the next may be over him, and he lands, with 60 ms late and early presses too.
//   npx tsx tools/engine/w5hrise.ts
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { DT, RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { MOON_TOY } from '../../src/game/direct/moonHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';

const F = 900, W = 96, X = 700;
const thin = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'branch', thin: 24 });
/** he hops from the step at X, `gap` px edge to edge onto one `up` px over it, leaving `early` frames before the lip */
function lands(s: Setting, gap: number, up: number, hold: number, off: number): boolean {
  const to = X + W + gap;
  const L: DirectLayout = { width: 2400, height: 1500, spawn: { x: 160, floor: F }, exit: { x: 2200, floor: F }, beats: [{ name: 'a', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 500, y: F, style: 'moss_stone' }, thin(X - W / 2, X + W / 2, F - 300), thin(to - W / 2, to + W / 2, F - 300 - up), { x0: 1500, x1: 2400, y: F, style: 'moss_stone' }], flags: [{ x: 300, floor: F }] }] } as DirectLayout;
  DIRECT_LEVELS[MOON_TOY] = { id: MOON_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOON_TOY), () => {
      setDifficulty(s);
      const sim = new RealPlay(MOON_TOY, 1);
      sim.safe = false;
      sim.stand(X - 20, F - 300);
      const lip = X + W / 2 - 12 + off;
      let at = -1;
      for (let f = 0; f < 70; f++) {
        const press = at < 0 && sim.p.x >= lip;
        if (press) at = f;
        const steer: Pad = at >= 0 && Math.abs(sim.p.x - to) < 12 ? {} : sim.p.x < to ? { right: true } : { left: true };
        sim.frame({ ...steer, ...(at >= 0 && (f - at) * DT < hold ? { jump: true, press } : {}) });
        if (at >= 0 && f > at + 3 && sim.p.grounded) return Math.abs(sim.p.y - (F - 300 - up)) < 2 && Math.abs(sim.p.x - to) <= W / 2 + 14;
      }
      return false;
    });
  } finally { delete DIRECT_LEVELS[MOON_TOY]; setDifficulty('normal'); }
}
for (const s of ['normal', 'easy'] as const) for (const gap of [64, 74, 90, 110]) {
  const most = (hold: number, offs: number[]) => { let u = -1; for (let up = 0; up <= 200; up += 5) if (offs.every((o) => lands(s, gap, up, hold, o))) u = up; else break; return u; };
  console.log(`${s.padEnd(6)} gap ${gap}: held 0.35 s, on time or 17 px early: up to ${most(0.35, [0, -17])} px up; held on time ${most(0.35, [0])}; a short press (0.12 s) ${most(0.12, [0, -17])}`);
}
