import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { SPIRE, C, ringY, START } from '../../../../src/game/direct/level49.ts';
setDifficulty('normal');
// the loose ring, tried on 4-9's own tower: he walks his ring as ever; every other ring is carried along with him
const run = (loose: boolean, dir: 1 | -1) => { const sim = new RealPlay('4-9', 1) as any; sim.safe = false; const P = sim.platforms as any[]; const k = 3, y = ringY(k);
  const mine = P.filter((p) => Math.abs(p.y - y) < 60 && p.height < 200), others = P.filter((p) => !mine.includes(p)); const up = others.filter((p) => Math.abs(p.y - ringY(k + 1)) < 2)[0];
  const fl = P.filter((p) => p.y === y).sort((a, b) => b.width - a.width)[0]; const gapAt = dir > 0 ? fl.x + fl.width - 700 : fl.x + 700; sim.stand(gapAt, y); let last = sim.p.x; const x0 = sim.p.x, u0 = up.x - sim.p.x; let t = 0, off = 0, slip = 0, landed = '';
  for (let i = 0; i < 30 * 12; i++) { sim.frame(dir > 0 ? { right: true, press: i === 20, jump: i >= 20 && i < 30 } : { left: true }); const dx = sim.p.x - last; if (loose) for (const o of others) o.x += dx; if (sim.p.y > y - 200 && sim.p.y < y + 60) slip = Math.max(slip, Math.abs(up.x - sim.p.x - u0)); last = sim.p.x; t = i / 30; if (sim.p.grounded && Math.abs(sim.p.y - y) > 100) { landed = `came down on y ${sim.p.y.toFixed(0)} (ring ${((SPIRE.foot - sim.p.y) / SPIRE.ringH).toFixed(1)})`; break; } if (Math.abs(sim.p.x - x0) >= C) break; }
  return `${loose ? 'LOOSE' : 'plain'} ${dir > 0 ? 'right' : 'left'}: ${Math.abs(sim.p.x - x0).toFixed(0)} px of his ring in ${t.toFixed(1)} s, the ring over him moved ${slip.toFixed(1)} px from him ${landed}`; };
for (const d of [1, -1] as const) for (const l of [false, true]) console.log(run(l, d)); console.log('a turn', C.toFixed(0));
