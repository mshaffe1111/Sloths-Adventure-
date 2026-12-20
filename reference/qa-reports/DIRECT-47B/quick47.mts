/**
 * DIRECT-47B: a CLEAN quick run of 4-7, scripted (no bot): the real engine through the game's own InputEngine (useRealInput), a player
 * who knows the level: Right held; at each lip the quick way needs the leaf (lip B, the leaf gap, the spray lip, the leaf chain, and any
 * lip in LEAF), a flick just before the lip and the thumb kept on the glass till he lands; every other lip ridden (the low roads, lips A, D,
 * E, the long one, the pipe); every vine climbed Up+Right. Time = engine frames x 1/30 s (a panel's hold included, as on a phone).
 * Prints the time at each named mark and the total; any life, hit or stall is printed.
 *   npx tsx reference/qa-reports/DIRECT-47B/quick47.mts [normal|easy]
 */
import '../../../src/game/headlessDom.ts';
import { RealPlay, DT } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { MARKS_47 } from '../../../src/game/direct/level47.ts';

const LEAD = Number(process.env.Q_LEAD ?? 45);
const cfg = { ...generateAllLevels().find((l) => l.id === '4-7')!, unlocked: true };
for (const s of (process.argv[2] ? [process.argv[2]] : ['normal', 'easy']) as Array<'normal' | 'easy'>) {
  setDifficulty(s);
  const M = MARKS_47[s] as any;
  const r = new RealPlay('4-7', 1, cfg as never);
  r.useRealInput();
  // the lips the quick way flies with the leaf (x), and every vine (x, its bottom's floor, its top's floor)
  const leafLips: number[] = [M.lipB.x, M.lipC.x, M.sprayLip.x, M.chainLip.x, ...(M.leafLips ?? [])];
  const vines = r.vines.map((v: any) => ({ x: v.x, top: v.topY, bottom: v.bottomY }));
  const named: Array<[string, number]> = Object.entries(M).filter(([, v]) => v && typeof v === 'object' && 'x' in (v as object) && !Array.isArray(v)).map(([k, v]) => [k, (v as any).x] as [string, number]).sort((a, b) => a[1] - b[1]);
  let ni = 0, holding = false, lives = r.p.lives ?? 0, frames = 0, stillF = 0, lastX = r.p.x;
  const log: string[] = [];
  const hit0 = (r.p as any).hitCount ?? 0;
  for (; frames < 30 * 600; frames++) {
    const p = r.p as any;
    const pad: any = { right: true };
    if (p.climbing) { pad.up = true; }
    else if (p.grounded) {
      holding = false;
      // a vine ahead on this floor's level: walk to it, then up
      const v = vines.find((q: any) => q.x > p.x - 30 && q.x < p.x + 40 && p.y > q.top + 20 && p.y <= q.bottom + 30);
      if (v) { pad.up = true; }
      const lip = leafLips.find((x) => x - p.x > 0 && x - p.x <= LEAD + Math.max(0, p.vx) * DT);
      if (lip !== undefined) { pad.press = true; pad.jump = true; holding = true; }
    } else if (holding) pad.jump = true;
    r.frame(pad);
    while (ni < named.length && r.p.x >= named[ni][1]) { log.push(`${named[ni][0]}@${(frames * DT).toFixed(1)}`); ni++; }
    if (Math.abs(r.p.x - lastX) < 0.5 && !(r.p as any).climbing) stillF++; else { if (stillF > 30) log.push(`STILL ${(stillF * DT).toFixed(1)}s at x${Math.round(lastX)}`); stillF = 0; }
    lastX = r.p.x;
    if ((r.e as any).exitTotemReached || (r as any).won || (r.e as any).stageClear) break;
    if (r.died) { log.push(`DIED x${Math.round(r.p.x)} y${Math.round(r.p.y)} @${(frames * DT).toFixed(1)}`); }
  }
  console.log(`${s}: ${((r.e as any).exitTotemReached ? 'SHRINE' : 'NOT AT SHRINE x' + Math.round(r.p.x) + ' y' + Math.round(r.p.y))} at ${(frames * DT).toFixed(1)} s; lives ${lives} -> ${r.p.lives}; hits ${((r.p as any).hitCount ?? 0) - hit0}`);
  console.log('  ' + log.join('  '));
}
