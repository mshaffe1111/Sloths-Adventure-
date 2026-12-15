// ENG-ROUTE job 2 probe (a designer sim; nothing in the game imports it): 2-2 layout 1's three pieces at x 5890-6810, flown in the real
// engine (InputEngine, 30 fps), as flight.ts flies. 20: a floor 5890-6230 at y 611; 22: a log 6230-6490 at y 560, 190 px tall (a body
// block); 23: a floor 6490-6810 at y 614. Running right on 20 at full speed, Jump held from a press at x, and a second press k frames
// later (a double jump) or none. Where does he first come down: on 22 (the block) or past it on 23?
//   npx tsx reference/specs/sims/probeBlock.ts <normal|easy>
import '../../../src/game/headlessDom.ts';
import { RealPlay, DT } from '../../../src/game/realPlay.ts';
import { InputEngine } from '../../../src/game/inputEngine.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { PHYS } from '../../../src/game/physics.ts';
import type { Platform } from '../../../src/game/types.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(setting);
const pl = (id: number, x: number, y: number, w: number, h: number): Platform => ({ id, x, y, width: w, height: h, type: 'solid', style: 'log' }) as Platform;
const W = [pl(20, 5890, 611, 340, 139), pl(22, 6230, 560, 260, 190), pl(23, 6490, 614, 320, 158)];
const r = new RealPlay('2-2', 1);
const inp = new InputEngine(); inp.source = 'pad'; r.e.input = inp;
const tally = new Map<string, number>();
let past = 0, runs = 0;
for (const second of [-1, 4, 6, 8, 10, 12, 14]) for (let x0 = 6050; x0 <= 6230; x0 += 10) {
  r.bare(W.map((q) => ({ ...q })));
  r.stand(6000, 611);
  inp.clearAll();
  Object.assign(r.p, { vx: PHYS.maxRun, facing: 1 });
  inp.triggerTouchMove('right');
  let f1 = -1, land = '';
  for (let f = 0; f < 150; f++) {
    if (f1 < 0 && r.p.x >= x0) { inp.triggerTouchUp(0, 220); f1 = f; }
    if (second > 0 && f1 >= 0 && f === f1 + second) inp.triggerTouchUp(0, 220);
    r.p.invincibleTimer = 1e9;
    r.e.update(DT);
    if (f1 >= 0 && f > f1 + 1 && r.p.grounded && r.standingOn >= 0 && r.standingOn !== 20) { land = `${r.standingOn}`; break; }
  }
  runs++;
  if (land === '23') past++;
  const k = `${second < 0 ? 'single' : 'double+' + second} lands ${land || 'none/20'}`;
  tally.set(k, (tally.get(k) ?? 0) + 1);
}
console.log(`${setting}: ${runs} flights (press at x 6050..6230 every 10 px; single, or a second press 4..14 frames on)`);
for (const [k, n] of tally) console.log(`  ${k}: ${n}`);
console.log(`  PAST the block onto 23: ${past} of ${runs}`);
