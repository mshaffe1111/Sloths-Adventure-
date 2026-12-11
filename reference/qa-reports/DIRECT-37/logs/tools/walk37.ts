// DIRECT-37 fix (the lead's ruling C, 12-11): the roof walk, one plain 40-thin shelf now (its six ditches cut), walked end to end with
// no jump: east from the stair's top to the lip over the hub, then west back. His feet must stay at the roof (850) the whole way.
// Both settings. Usage: npx tsx walk37.ts
import '../../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../../src/game/difficulty.ts';
import { X, Y } from '../../../../../src/game/direct/level37.ts';
let bad = 0;
const [x0, x1] = [X.roofW[0] + 60, X.roofW[1] - 30];
for (const setting of ['normal', 'easy'] as const) {
  setDifficulty(setting);
  for (const dir of [1, -1] as const) {
    const sim = new RealPlay('3-7', 1);
    sim.stand(dir > 0 ? x0 : x1, Y.roof);
    for (let i = 0; i < 20; i++) sim.frame();
    let lo = Infinity, hi = -Infinity, n = 0, off = 0;
    const pad = dir > 0 ? { right: true } : { left: true };
    while (n++ < 30 * 90 && (dir > 0 ? sim.p.x < x1 : sim.p.x > x0)) {
      sim.frame(pad);
      lo = Math.min(lo, sim.p.y); hi = Math.max(hi, sim.p.y);
      if (Math.abs(sim.p.y - Y.roof) > 2) off++;
    }
    const reached = dir > 0 ? sim.p.x >= x1 : sim.p.x <= x0;
    const ok = reached && off === 0;
    if (!ok) bad++;
    console.log(`${setting} ${dir > 0 ? 'east' : 'west'} ${dir > 0 ? x0 : x1} -> ${Math.round(sim.p.x)} in ${(n / 30).toFixed(1)} s: feet ${Math.round(lo)}..${Math.round(hi)}, frames off the roof ${off} ${ok ? 'PASS' : 'FAIL'}`);
  }
}
setDifficulty('normal');
console.log(bad ? `walk37 roof: FAIL (${bad})` : 'walk37 roof: 4/4 walked end to end at 850 with no jump, east and west, both settings');
