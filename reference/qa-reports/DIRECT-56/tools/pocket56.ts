/** can he leave the pocket between an open flower and the ledge past it? stood there, the flower up: a hop back onto it, and what comes of it, each hop length */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
for (const s of ['normal', 'easy'] as const) for (const k of [0, 1]) {
  setDifficulty(s); const f = MARKS_56[s].flowers[k], out: string[] = [];
  for (let hold = 2; hold <= 14; hold += 2) {
    const sim = new RealPlay('5-6', 1) as any; sim.stand(f.x + 72, f.y);
    const e = sim.e; for (let i = 0; i < 30; i++) { const v = e.w5.rude.view.thirsty[k]; v.drunk = 9; if (v.up < 0) v.up = 0; sim.frame({}); }
    let top = 9e9, up = false;
    for (let i = 0; i < 150 && !up; i++) { const on = sim.p.y < f.y - 130; sim.frame({ left: i < 8, right: i >= 8 && on, press: i === 0, jump: i < hold }); top = Math.min(top, sim.p.y); up = sim.p.grounded && sim.p.x > f.x + 85 && sim.p.y < f.y - 150; }
    out.push(up ? 'up' : `no(${Math.round(sim.p.x - f.x)},${Math.round(f.y - top)})`);
  }
  console.log(s, 'flower', k + 1, out.join(' '));
}
