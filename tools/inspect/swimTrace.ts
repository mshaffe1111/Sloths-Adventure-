/**
 * SWIMMING, MEASURED (ENG-SWIM): the open-water toy on the real engine, one scripted thumb, one line a tenth of a second, then the numbers
 * the lead asked for: still on the bank to full speed, the let-go glide in body lengths, the leap's height, the speed kept back in.
 *   npx tsx tools/inspect/swimTrace.ts [normal|easy]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig, DT, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { SWIM_ROW, SWIM_TOY, swimToyLayout } from '../../src/game/direct/swimHarness.ts';

const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(setting);
DIRECT_LEVELS[SWIM_TOY] = { id: SWIM_TOY, layouts: [{ normal: swimToyLayout('normal'), easy: swimToyLayout('easy') }] } as never;
const BODY = 89;
withFixtureConfig(threadFixtureLevel(SWIM_TOY), () => {
  const start = () => { const r = new RealPlay(SWIM_TOY, 1); for (let i = 0; i < 20; i++) r.frame({}); return r; };
  const top = swimToyLayout(setting).beats[1].water![0].y;
  // 1. ten seconds of play: in off the bank, a swim, a dive, a kick up and over, let go
  {
    const r = start(), p = r.p;
    const pad = (t: number): Pad => (t < 5.6 ? { right: true } : t < 6.7 ? { right: true, down: true } : t < 6.75 ? { right: true, press: true, jump: true } : t < 8.4 ? { right: true } : {});
    const row: string[] = [];
    for (let i = 0; i < 330; i++) {
      r.frame(pad(i * DT));
      if (i % 3 === 0) row.push(`${(i * DT).toFixed(1)}s x ${Math.round(p.x)} depth ${Math.round(p.y - top)} vx ${Math.round(p.vx)} vy ${Math.round(p.vy)} ${p.swim ? (p.swim.first !== undefined ? 'surprised' : p.swim.open?.back ? `back ${p.swim.open.back.toFixed(1)}` : p.swim.open?.stroke !== undefined ? `stroke ${p.swim.open.stroke.toFixed(2)}` : 'glide') : p.leapt !== undefined ? 'leap' : p.grounded ? 'on his feet' : 'air'}`);
    }
    console.log(row.join('\n'));
  }
  const inDeep = () => { const r = start(), p = r.p; p.x = SWIM_ROW.deep[0] + 200; p.y = top + 20; p.vx = 0; p.vy = 0; p.grounded = false; for (let i = 0; i < 60; i++) r.frame({}); return r; };
  // 2. from still in the water, and from still on the bank's edge
  {
    const r = inDeep(), p = r.p;
    let n = 0; while (Math.abs(p.vx) < 285 && n < 90) { r.frame({ right: true }); n++; }
    let sum = 0; for (let i = 0; i < 150; i++) { r.frame({ right: true }); sum += p.vx; }
    console.log(`still in the water to a run's speed (285): ${(n * DT).toFixed(2)} s; swimming on, average ${(sum / 150).toFixed(0)} px/s (a run is 285)`);
    p.x = SWIM_ROW.deep[0] + 200; for (let i = 0; i < 20; i++) r.frame({ right: true });
    const x0 = p.x, v0 = p.vx; let m = 0; while (Math.abs(p.vx) > 40 && m < 200) { r.frame({}); m++; }
    console.log(`let go at ${Math.round(v0)}: glides ${Math.round(p.x - x0)} px (${((p.x - x0) / BODY).toFixed(1)} Pokeys) in ${(m * DT).toFixed(1)} s, then on his back drifting at ${Math.round(p.vx)}`);
  }
  // 3. leaps: from the top, three in a row on the spot, from deep, and the speed kept
  {
    const r = inDeep(), p = r.p, hs: number[] = [];
    const vs: number[] = [];
    for (let k = 0; k < 4; k++) {
      let best = 1e9; r.frame({ press: true, jump: true });
      for (let i = 0; i < 40 && p.leapt === undefined; i++) r.frame({});
      vs.push(Math.round(-p.vy));
      for (let i = 0; i < 90 && !p.swim; i++) { r.frame({}); best = Math.min(best, p.y); }
      hs.push(Math.round(top - best)); for (let i = 0; i < 8; i++) r.frame({});
    }
    console.log(`quick leaps on the spot, his feet over the water: ${hs.join(', ')} px (out at ${vs.join(', ')} px/s)`);
  }
  {
    const r = inDeep(), p = r.p; for (let i = 0; i < 45; i++) r.frame({ right: true, down: true });
    const d = p.y - top; r.frame({ right: true, press: true, jump: true });
    let best = 1e9, was = 0, n = 0; while (n < 120 && !(p.leapt !== undefined)) { r.frame({ right: true }); n++; }
    const v = p.vx; for (n = 0; n < 120 && !p.swim; n++) { r.frame({ right: true }); best = Math.min(best, p.y); was = p.vx; }
    console.log(`a kick from ${Math.round(d)} px down: ${Math.round(top - best)} px over the water; out at ${Math.round(v)}, in at ${Math.round(was)}, swimming on at ${Math.round(p.vx)}`);
  }
});
