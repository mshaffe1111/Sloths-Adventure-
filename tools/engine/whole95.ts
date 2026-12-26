// 9-5 WHOLE, PLAYED ON THE REAL ENGINE WITH NO SCREEN by hand95.ts (ENG-W5H): play95.ts prints it, src/game/plateRoad.test.ts asks that it comes home
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LEVEL_95, level95Layout, tower95 } from '../../src/game/direct/level95.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { FlipPiece } from '../../src/game/pieces/flipPiece.ts';
import { hand95 } from './hand95.ts';
export interface Play95 { home: boolean; s: number; lost: number; where: string[]; /** seconds on each road and wall, in order */ parts: number[]; petals: number }
export function play95(s: 'normal' | 'easy', sure: boolean, seed: number, tell = false): Play95 {
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  setDifficulty(s); DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  const T = tower95(s); let out!: Play95;
  withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const r = new RealPlay(LEVEL_95, 1), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, hand = hand95(r.e as unknown as Parameters<typeof hand95>[0], f, T, sure, rnd);
    let t = 0, part = 0, t0 = 0, lost = 0, stuck = 0; const secs: number[] = [], where: string[] = [];
    const now = () => (f.on ? 2 * f.k + 1 : 2 * (f.walk ? f.k + 1 : f.k));
    for (; t < 900 && !f.ends(); t += 1 / 30) {
      if (now() !== part && !(f as unknown as { lift: unknown }).lift) { secs.push(t - t0); t0 = t; part = now(); stuck = 0; if (tell) console.log(t.toFixed(1), part % 2 ? `wall ${f.k + 1}` : `road to wall ${part / 2 + 1}`); }
      if (f.on) {
        r.frame({});
        for (const q of f.log.splice(0)) if (q.what === 'caught' || q.what === 'burn') { lost++; where.push(`w${f.k + 1}`); hand.lost(t); }
        const m = f.on ? hand.next(t) : {}; if (m.flick) f.wall.flick(...m.flick);
        continue;
      }
      const k = f.walk ? f.k + 1 : f.k, road = f.roads[k]!, fell = road.fell; f.log.length = 0;
      r.frame(hand.next(t).pad ?? {});
      if (road.fell > fell) { lost++; hand.lost(t); where.push(`r${Math.ceil(k / 2)}:${hand.aim}${road.last && !('plate' in road.last) && road.row.chase && road.last === road.row.chase.home ? 'B' : ''}`); }
      if (++stuck > 30 * 120) { where.push(`STUCK at ${r.p.x.toFixed(0)},${r.p.y.toFixed(0)}`); break; }
    }
    secs.push(t - t0);
    out = { home: f.ends(), s: t, lost, where, parts: secs, petals: (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected: boolean }> } }).currentStage.collectibles.filter((c) => c.type === 'flower' && c.collected).length };
  });
  return out;
}
