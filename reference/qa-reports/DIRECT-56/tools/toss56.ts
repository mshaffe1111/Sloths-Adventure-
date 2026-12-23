/** how the open flower throws him: from either side of it, thumb on for the ledge, with and without a second jump: does he land on the ledge? toss56.ts */
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { MARKS_56 } from '../../../../src/game/direct/level56.ts';
for (const s of ['normal', 'easy'] as const) for (const k of [0, 1]) {
  setDifficulty(s); const f = MARKS_56[s].flowers[k], out: string[] = [];
  for (const [name, from, second] of [['walk in', -120, 0], ['walk in, 2nd', -120, 1], ['hop in', -120, 2], ['hop in, 2nd', -120, 3]] as const) {
    const sim = new RealPlay('5-6', 1) as any; sim.stand(f.x + from, f.y); let top = 9e9, on = -1, done = '';
    for (let i = 0; i < 30; i++) { const v = sim.e.w5.rude.view.thirsty[k]; v.drunk = 9; if (v.up < 0) v.up = 0; sim.frame({}); }
    let thrown = false, sec = 0;
    for (let i = 0; i < 220; i++) { const p = sim.p; if (!thrown && p.vy < -500 && p.y < f.y - 40 && p.x > f.x - 60) thrown = true; const hop = second >= 2 && on < 0 && p.x > f.x - 95 && p.grounded; if (hop) on = i; const press2 = thrown && (second & 1) && !sec && p.vy > -120 ? ((sec = i), true) : false;
      sim.frame({ right: true, press: hop || press2, jump: (on >= 0 && i - on < 5) || (sec > 0) }); top = Math.min(top, sim.p.y); if (thrown && sim.p.grounded) { done = sim.p.y < f.y - 180 ? 'LEDGE' : `floor at ${Math.round(sim.p.x - f.x)}`; break; } }
    out.push(`${name}: ${done || 'none'} top ${Math.round(f.y - top)}`);
  }
  console.log(s, k + 1, out.join(' | '));
}
