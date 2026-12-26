/**
 * WOULD A NEWCOMER FIND IT? (ENG-W6LIGHTS, 6-79, the lead's question about pod-lantern 3): somebody who has never been told that standing still calls
 * Flicker, set down before each of the three first pods in turn, 60 s each, on the real engine. READ IT AS ROUGH: every habit here is a GUESS.
 *   what he knows   gray is bad (6-1 taught it): he stops at a lip with gray past it, a little late; clear water he swims
 *   at the lip      he looks for 0.6 to 2.4 s. Then, over and over, one of these: he tries the jump anyway (and is put back), goes back to look at what
 *                   moves behind him (Flicker leaning at the pod) and may or may not stop by it, or just stands. `--blind`: nothing back there draws him,
 *                   he wanders back a random way instead: what the lean is worth
 *   npx tsx tools/inspect/firefliesNewcomer.ts [--n 60] [--blind] [--pod 1,2,3] [--setting normal]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { GLOW_ROW, GLOW_TOY, glowToyLayout } from '../../src/game/direct/firefliesHarness.ts';
import type { FirefliesPiece } from '../../src/game/pieces/firefliesPiece.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--n') ?? 60), blind = process.argv.includes('--blind'), setting = (arg('--setting') ?? 'normal') as 'normal' | 'easy', pods = (arg('--pod') ?? '1,2,3').split(',').map(Number);
/** what he does next at the lip, of 100; how long he stops when he has come back to it (s) */
const HANDS = {
  sure: { jump: 25, back: 55, stop: [0.3, 1.2], late: 0.15 },
  ordinary: { jump: 35, back: 40, stop: [0.15, 1.2], late: 0.35 },
  child: { jump: 50, back: 25, stop: [0, 1.4], late: 0.6 },
} as const;
const rng = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
setDifficulty(setting);
DIRECT_LEVELS[GLOW_TOY] = { id: GLOW_TOY, layouts: [{ normal: glowToyLayout('normal'), easy: glowToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(GLOW_TOY), () => {
  for (const pod of pods) {
    const w = [GLOW_ROW.one, GLOW_ROW.two, GLOW_ROW.three][pod - 1];
    for (const [who, h] of Object.entries(HANDS)) {
      const at: number[] = [], falls: number[] = [];
      let first = 0;
      for (let k = 0; k < N; k++) {
        const r = new RealPlay(GLOW_TOY, 1), p = r.p, u = rng(k * 7919 + pod * 131 + who.length), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'fireflies') as FirefliesPiece, l = f.lanterns[pod - 1];
        r.safe = false;
        const e = r.e as unknown as { lives: number; pricedFall: (...a: unknown[]) => boolean }, was = e.pricedFall.bind(e);
        let fell = 0, tried = false;
        e.pricedFall = (...a) => { fell++; p.hp = 5; return was(...a); };
        p.x = w.stand[0] - 420; p.y = 765; p.vx = p.vy = 0;
        let todo: { what: 'run' | 'look' | 'jump' | 'back' | 'stop'; until: number; to?: number } = { what: 'run', until: 1e9 }, t = 0, press = 0;
        const lip = w.x0, brake = 46 + h.late * u() * 60;
        for (; t < 60; t += 1 / 30) {
          let pad: Pad = {};
          if (l.lit) break;
          const seen = fell;
          if (todo.what === 'run') { pad = { right: true }; if (p.x > lip - brake - 40) todo = { what: 'look', until: t + 0.6 + 1.8 * u() }; }
          else if (todo.what === 'jump') { pad = { right: true, jump: true, press: press === 0 || press === 11 }; press++; if (p.grounded && press > 14) todo = { what: 'run', until: 1e9 }; }
          else if (todo.what === 'back') { pad = p.x > todo.to! ? { left: true } : { right: true }; if (Math.abs(p.x - todo.to!) < 14) todo = { what: 'stop', until: t + 0.12 + h.stop[0] + (h.stop[1] - h.stop[0]) * u() }; }
          else if (t >= todo.until) {
            // (what now)
            tried = true;
            const q = u() * 100;
            if (todo.what === 'stop') todo = { what: 'run', until: 1e9 };
            else if (q < h.jump) { todo = { what: 'jump', until: 1e9 }; press = 0; }
            else if (q < h.jump + h.back) todo = { what: 'back', until: 1e9, to: blind ? lip - 40 - 520 * u() : l.x + (u() - 0.5) * 160 };
            else todo = { what: 'look', until: t + 0.6 + 1.8 * u() };
          }
          r.frame(pad);
          if (fell > seen) todo = { what: 'look', until: t + 0.8 + 1.2 * u() };
        }
        if (l.lit) { at.push(t); if (!tried) first++; }
        falls.push(fell);
      }
      at.sort((a, b) => a - b);
      const q = (s: number) => (at.length > s * N ? at[Math.floor(s * N)].toFixed(0) + ' s' : 'over 60 s');
      console.log(`pod ${pod}, ${setting}, ${who}${blind ? ', nothing leaning' : ''}: found by ${at.length} of ${N}; by himself, before trying anything, ${first}; half by ${q(0.5)}, nine in ten by ${q(0.9)}; ${(falls.reduce((a, b) => a + b, 0) / N).toFixed(1)} falls each`);
    }
  }
});
