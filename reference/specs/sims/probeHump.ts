// ENG-ROUTE job 2 probe (a designer sim): a hump (a body block 190 px tall) of width w and height h above two level floors that touch
// it, flown in the real engine (InputEngine, 30 fps): the widest hump a running single or double jump carries him over, landing past it.
//   npx tsx reference/specs/sims/probeHump.ts <normal|easy>
import '../../../src/game/headlessDom.ts';
import { RealPlay, DT } from '../../../src/game/realPlay.ts';
import { InputEngine } from '../../../src/game/inputEngine.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { PHYS } from '../../../src/game/physics.ts';
import type { Platform } from '../../../src/game/types.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(setting);
const pl = (id: number, x: number, y: number, w: number, h: number): Platform => ({ id, x, y, width: w, height: h, type: 'solid', style: 'log' }) as Platform;
const r = new RealPlay('2-2', 1);
const inp = new InputEngine(); inp.source = 'pad'; r.e.input = inp;
const FLOOR = 600, FACE = 3000;
for (const h of [20, 51, 80, 120]) {
  const out: string[] = [];
  for (const w of [40, 60, 80, 100, 130, 160, 200, 260]) {
    let past = 0, n = 0;
    for (const second of [-1, 6, 9, 12]) for (let x0 = FACE - 300; x0 <= FACE; x0 += 10) {
      r.bare([pl(1, 2000, FLOOR, FACE - 2000, 200), pl(2, FACE, FLOOR - h, w, 200 + h), pl(3, FACE + w, FLOOR, 2000, 200)]);
      r.stand(2400, FLOOR); inp.clearAll(); Object.assign(r.p, { vx: PHYS.maxRun, facing: 1 }); inp.triggerTouchMove('right');
      let f1 = -1, land = 0;
      for (let f = 0; f < 150; f++) {
        if (f1 < 0 && r.p.x >= x0) { inp.triggerTouchUp(0, 220); f1 = f; }
        if (second > 0 && f1 >= 0 && f === f1 + second) inp.triggerTouchUp(0, 220);
        r.p.invincibleTimer = 1e9; r.e.update(DT);
        if (f1 >= 0 && f > f1 + 1 && r.p.grounded && r.standingOn >= 0 && r.standingOn !== 1) { land = r.standingOn; break; }
      }
      n++; if (land === 3) past++;
    }
    out.push(`w ${w}: ${past}/${n}`);
  }
  console.log(`${setting} hump ${h} px high: ${out.join(', ')}`);
}
