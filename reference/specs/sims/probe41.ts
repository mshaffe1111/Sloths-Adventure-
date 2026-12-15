// ENG-ROUTE scratch probe (never committed): test 41's fixture flown in the real engine (InputEngine, 30 fps), as flight.ts flies.
// A: a ledge 100..600 at y 280 (24 px); M: a ledge 640..760 at y 430; F: the floor 700..2400 at y 580 (200 px). He runs right on A at
// full speed and presses Jump (hold / tap) on a frame near A's lip, or walks off; where does he come down: M or F, and at what x?
import '../../../src/game/headlessDom.ts';
import { RealPlay, DT } from '../../../src/game/realPlay.ts';
import { InputEngine } from '../../../src/game/inputEngine.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { PHYS } from '../../../src/game/physics.ts';
import type { Platform } from '../../../src/game/types.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(setting);
const pl = (id: number, x: number, y: number, w: number, h: number): Platform => ({ id, x, y, width: w, height: h, type: 'solid', style: id === 3 ? 'log' : 'branch' }) as Platform;
const W = [pl(1, 100, 280, 500, 24), pl(2, 640, 430, 120, 24), pl(3, 700, 580, 1700, 200)];
const r = new RealPlay('1-1', 1);
const inp = new InputEngine(); inp.source = 'pad'; r.e.input = inp;
const out: string[] = [];
for (const press of ['hold', 'tap', 'none'] as const) {
  for (let x0 = 420; x0 <= 600; x0 += 10) {
    r.bare(W.map((q) => ({ ...q })));
    r.stand(300, 280);
    inp.clearAll();
    Object.assign(r.p, { vx: PHYS.maxRun, facing: 1 });
    inp.triggerTouchMove('right');
    let pressed = false, lift = -1, land = '';
    for (let f = 0; f < 200; f++) {
      if (!pressed && press !== 'none' && r.p.x >= x0) { inp.triggerTouchUp(0, press === 'tap' ? 80 : 220); lift = press === 'tap' ? f + 2 : -1; pressed = true; }
      if (lift === f) inp.releaseTouchUp();
      r.p.invincibleTimer = 1e9;
      r.e.update(DT);
      if (r.p.grounded && r.standingOn !== 1 && r.standingOn >= 0) { land = `id ${r.standingOn} at x ${Math.round(r.p.x)}`; break; }
    }
    out.push(`${setting} ${press.padEnd(4)} press at x ${x0}: lands ${land || 'nowhere'}`);
    if (press === 'none') break;
  }
}
console.log(out.join('\n'));
