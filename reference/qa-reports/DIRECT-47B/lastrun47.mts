import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { MARKS_47 } from '../../../src/game/direct/level47.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '4-7')!, unlocked: true };
for (const s of ['easy', 'normal'] as const) for (const mode of ['none', 'right']) {
  setDifficulty(s);
  const M = MARKS_47[s] as any;
  const r = new RealPlay('4-7', 1, cfg as never);
  r.useRealInput();
  r.stand(M.climbTop2[0] + 300, M.climbTop2[2]);
  const out: string[] = [];
  for (let i = 0; i < 30 * 14; i++) {
    r.frame(mode === 'right' || r.p.x < M.climbTop2[1] ? { right: true } : {});
    const e = r.e as any;
    if (i % 10 === 0) out.push(`${(i / 30).toFixed(1)}:${Math.round(r.p.x)},${Math.round(r.p.y)}${e.mossRide ? 'm' + Math.round(e.mossRide.v ?? 0) : r.p.grounded ? 'g' : 'a'}`);
  }
  console.log(s, mode, out.join(' '));
}
