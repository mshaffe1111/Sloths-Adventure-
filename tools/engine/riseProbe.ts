// ENG-FALL probe (the lead ruling B, 12-11): RealPlay on a bare toy. A 24-px plank abutting a lower plank at rise r; he walks (no jump) from the lower toward it, both ways, both settings.
//   STAGE=4-1 npx tsx tools/engine/riseProbe.ts 14 15 18 24 26
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { Platform } from '../../src/game/types.ts';
const rises = process.argv.slice(2).map(Number);
for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  try {
    for (const r of rises) for (const dir of [1, -1] as const) {
      const sim = new RealPlay(process.env.STAGE ?? '1-1', 1);
      const Y = 1000;
      // lower plank 1000-1400, the higher plank abutting on the way he walks, the floor 2000 below
      const low: Platform = { id: 1, x: 1000, y: Y, width: 400, height: 24, type: 'solid', style: 'branch' };
      const hi: Platform = dir > 0 ? { id: 2, x: 1400, y: Y - r, width: 400, height: 24, type: 'solid', style: 'branch' } : { id: 2, x: 600, y: Y - r, width: 400, height: 24, type: 'solid', style: 'branch' };
      const ground: Platform = { id: 3, x: 0, y: Y + 1500, width: 4000, height: 120, type: 'solid', style: 'log' };
      sim.bare([low, hi, ground]);
      sim.stand(dir > 0 ? 1300 : 1100, Y);
      let maxY = Y, on = -1;
      // (judged at the joint only: stop once he is 200 px past it, or 3 s)
      for (let f = 0; f < 90 && Math.abs(sim.p.x - (dir > 0 ? 1400 : 1000)) < 200 || f < 3; f++) { sim.frame(dir > 0 ? { right: true } : { left: true }); maxY = Math.max(maxY, sim.p.y); if (maxY - Y > 60) break; }
      for (let f = 0; f < 30; f++) { sim.frame(); maxY = Math.max(maxY, sim.p.y); }
      on = sim.standingOn;
      console.log(`${process.env.STAGE ?? '1-1'} ${s} rise ${r} walking ${dir > 0 ? 'right' : 'left'}: ${maxY - Y > 30 ? 'FELL' : sim.p.y < Y - 5 ? 'stepped up' : 'held'} max drop ${Math.round(maxY - Y)} | end x${Math.round(sim.p.x)} y${Math.round(sim.p.y)} on ${on}`);
    }
  } finally { setDifficulty('normal'); }
}
