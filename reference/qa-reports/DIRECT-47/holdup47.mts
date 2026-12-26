import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { MARKS_47 } from '../../../src/game/direct/level47.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '4-7')!, unlocked: true };
// a player on the catch: Right to the vine, then Up held (and Right held too, from the vine's top: the floor is to its right)
for (const s of ['normal', 'easy'] as const) for (const [name, low, top] of [['lip D', 'ledgeD', 'climbTop'], ['lip E', 'catchE', 'climbTop2']] as const) for (const right of [false, true]) {
  setDifficulty(s);
  const M = MARKS_47[s] as any;
  const r = new RealPlay('4-7', 1, cfg as never);
  r.useRealInput();
  const vx = M[top][0] - 24;
  r.stand(vx - 150, M[low][2]);
  let stops: string[] = [], lastY = r.p.y, still = 0, t0 = -1, done = '';
  for (let i = 0; i < 30 * 25; i++) {
    const onVine = !!(r.p as any).climbing;
    const pad: any = !onVine && r.p.grounded && Math.abs(r.p.x - vx) > 8 ? { right: true } : { up: true, ...(right ? { right: true } : {}) };
    r.frame(pad);
    if ((r.p as any).climbing && t0 < 0) t0 = r.t;
    if (t0 >= 0) { if (Math.abs(r.p.y - lastY) < 0.5 && (r.p as any).climbing) still++; else { if (still > 15) stops.push(`y${Math.round(lastY)} ${(still / 30).toFixed(1)}s`); still = 0; } lastY = r.p.y; }
    if (r.p.grounded && !(r.p as any).climbing && Math.abs(r.p.y - M[top][2]) < 2 && r.p.x > M[top][0]) { done = `on the top floor at ${(r.t - t0).toFixed(1)} s`; break; }
  }
  if (still > 15) stops.push(`y${Math.round(lastY)} ${(still / 30).toFixed(1)}s (to the end)`);
  console.log(s, name, CLIMB_LEN(M, low, top), right ? 'Up+Right' : 'Up only', done || `NOT on top: at x${Math.round(r.p.x)} y${Math.round(r.p.y)} climbing ${(r.p as any).climbing}`, 'stops', stops.join(', ') || 'none');
}
function CLIMB_LEN(M: any, low: string, top: string) { return `vine ${M[low][2] - M[top][2]} px`; }
