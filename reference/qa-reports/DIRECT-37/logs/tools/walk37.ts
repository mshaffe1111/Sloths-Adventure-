// DIRECT-37 fix: the roof walk's six ditches, walked with no jump (the lead's fault, 12-11 3:30 PM). For each ditch and each way: stood
// 150 px before it on the roof, the arrow held 4 s with no jump; he must end IN the ditch (feet at its floor), never under the shelf. Then
// one hop out the far side (jump + the arrow): on the next shelf. Both settings. Usage: npx tsx walk37.ts
import '../../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../../src/game/difficulty.ts';
import { X, Y } from '../../../../../src/game/direct/level37.ts';
let bad = 0;
for (const setting of ['normal', 'easy'] as const) {
  setDifficulty(setting);
  for (const c of X.ditches) {
    for (const dir of [1, -1] as const) {
      const sim = new RealPlay('3-7', 1);
      sim.stand(c - dir * 150, Y.roof);
      for (let i = 0; i < 20; i++) sim.frame();
      const pad = dir > 0 ? { right: true } : { left: true };
      let lowest = 0;
      for (let i = 0; i < 120; i++) { sim.frame(pad); lowest = Math.max(lowest, sim.p.y); }
      const feetHeld = sim.p.y, xHeld = sim.p.x;
      const held = Math.abs(sim.p.y - (Y.roof + 40)) < 4 && Math.abs(sim.p.x - c) <= 40 && lowest < Y.roof + 60;
      // the hop out: jump with the arrow held, then the arrow alone
      sim.frame({ ...pad, press: true, jump: true });
      for (let i = 0; i < 7; i++) sim.frame({ ...pad, jump: true });
      for (let i = 0; i < 40; i++) sim.frame(pad);
      const out = Math.abs(sim.p.y - Y.roof) < 4 && (dir > 0 ? sim.p.x > c + 40 : sim.p.x < c - 40);
      const ok = held && out;
      if (!ok) bad++;
      console.log(`${setting} ditch ${c} ${dir > 0 ? 'right' : 'left '}: held ${held ? 'YES' : 'NO'} (feet ${Math.round(feetHeld)} at x ${Math.round(xHeld)}, lowest ${Math.round(lowest)}), one hop out ${out ? 'YES' : 'NO'} (at ${Math.round(sim.p.x)},${Math.round(sim.p.y)}) ${ok ? 'PASS' : 'FAIL'}`);
    }
  }
}
setDifficulty('normal');
console.log(bad ? `walk37: FAIL (${bad})` : 'walk37: 24/24 held in the ditch with no jump, out with one hop, both settings');
