// 9-5 WHOLE, PLAYED ON THE REAL ENGINE WITH NO SCREEN by hand95.ts (ENG-W5H): play95.ts prints it, src/game/plateRoad.test.ts asks that it comes home
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LEVEL_95, level95Layout, tower95 } from '../../src/game/direct/level95.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import type { FlipPiece } from '../../src/game/pieces/flipPiece.ts';
import { HANDS95, hand95, type Move95, type Who95 } from './hand95.ts';
export interface Play95 { home: boolean; s: number; lost: number; where: string[]; /** seconds on each road and wall, in order */ parts: number[]; petals: number; /** he has lost all his hearts and all his lives */ over: boolean }
/** his hearts, and his lives, on Normal: so many falls and he begins the level anew (the hearts he finds are not counted: to his favor they are not needed) */
const HEARTS = 5, LIVES = 3;
/** hands that do not look at all: `blind`: right held down, and a tap or a pull some way every 1.5 to 4 s; `right`: right held for ever */
export type Any95 = Who95 | 'blind' | 'right';
/** `help`: every wall and road as after so many misses, from the first step (0: as it is) */
export function play95(s: 'normal' | 'easy', who: Any95, seed: number, o: { tell?: boolean; help?: number; longest?: number } = {}): Play95 {
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); rnd(); rnd();
  setDifficulty(s); DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
  const T = tower95(s); let out!: Play95;
  withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
    const r = new RealPlay(LEVEL_95, 1), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, looks = who !== 'blind' && who !== 'right', late = looks ? (HANDS95[who] as { late?: number }).late ?? 0 : 0;
    const hand = looks ? hand95(r.e as unknown as Parameters<typeof hand95>[0], f, T, who, rnd) : null, held: Move95[] = [];
    let t = 0, part = 0, t0 = 0, lost = 0, stuck = 0, taps = 2, tap = 0, helped: unknown = null; const secs: number[] = [], where: string[] = [];
    const now = () => (f.on ? 2 * f.k + 1 : 2 * (f.walk ? f.k + 1 : f.k)), over = () => s === 'normal' && lost >= HEARTS * LIVES;
    const blind = (): Move95 => {
      let press = false; if (who === 'blind' && t >= taps) { taps = t + 1.5 + rnd() * 2.5; tap = t + 0.2; press = true; }
      if (f.on) { if (press) { const a = rnd() * Math.PI * 2; return { flick: [Math.cos(a), Math.sin(a)] }; } return t0 === t ? { flick: [1, 0] } : {}; }
      return { pad: { right: true, ...(t < tap ? { jump: true } : {}), ...(press ? { press: true, jump: true } : {}) } };
    };
    for (; t < (o.longest ?? 900) && !f.ends() && !over(); t += 1 / 30) {
      if (now() !== part && !(f as unknown as { lift: unknown }).lift) { secs.push(t - t0); t0 = t; part = now(); stuck = 0; held.length = 0; if (o.tell) console.log(t.toFixed(1), part % 2 ? `wall ${f.k + 1}` : `road to wall ${part / 2 + 1}`); }
      const k = f.walk ? f.k + 1 : f.k, road = f.on ? null : f.roads[k]!;
      if (o.help && helped !== (road ?? f.wall)) { helped = road ?? f.wall; if (road) road.had = o.help; else { f.wall.tries = o.help; f.wall.again(); } }
      const fell = road?.fell ?? 0; if (road) f.log.length = 0;
      held.push(hand ? hand.next(t) : blind()); const m = held.length > late ? held.shift()! : {};
      if (f.on) {
        r.frame({}); if (f.on && m.flick) f.wall.flick(...m.flick);
        for (const q of f.log.splice(0)) if (q.what === 'caught' || q.what === 'burn') { lost++; where.push(`w${f.k + 1}`); hand?.lost(t); held.length = 0; }
        if (++stuck > 30 * 240) { where.push(`STUCK on wall ${f.k + 1}`); break; }
        continue;
      }
      r.frame(m.pad ?? {}); if ((globalThis as any).TR && k===2 && (hand?.aim ?? 0) >= 3 && (globalThis as any).TR) console.log(t.toFixed(2),'x',r.p.x.toFixed(0),'y',r.p.y.toFixed(0),'vx',r.p.vx.toFixed(0),'vy',r.p.vy.toFixed(0),r.p.grounded?'G':'',JSON.stringify(m.pad).replace(/true/g,'1'),'aim',hand?.aim, road!.fell);
      if (road && road.fell > fell) { lost++; hand?.lost(t); where.push(`r${f.roads.slice(0, k).filter((q) => q).length}:${hand?.aim ?? ''}${road.last && !('plate' in road.last) && road.row.chase && road.last === road.row.chase.home ? 'B' : ''}`); }
      if (++stuck > 30 * 120) { where.push(`STUCK at ${r.p.x.toFixed(0)},${r.p.y.toFixed(0)}`); break; }
    }
    secs.push(t - t0);
    out = { home: f.ends(), s: t, lost, where, parts: secs, over: over(), petals: (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected: boolean }> } }).currentStage.collectibles.filter((c) => c.type === 'flower' && c.collected).length };
  });
  return out;
}
