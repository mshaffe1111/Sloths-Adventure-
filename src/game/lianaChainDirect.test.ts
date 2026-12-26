/** a chain of lianas on a HAND-MADE stage, to the right and to the left: the level check credits it where the engine does it, and nowhere else (levelCheck.ts 3a) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty, type Difficulty } from './difficulty.ts';
import { LIANA_TOY, lianaChainLayout, lianaChainRow } from './direct/lianaHarness.ts';
import { TIMED, vineAngle, vineOmega } from './physics.ts';

const SETTINGS = ['normal', 'easy'] as const satisfies readonly Difficulty[];
const errors = (L: DirectLayout, s: 'normal' | 'easy'): string[] => { setDifficulty(s); return validateStage(layDirect(threadFixtureLevel(LIANA_TOY), L, s)).errors; };
const lost = (e: string[]) => e.some((q) => /not reachable/.test(q));

for (const dir of [1, -1] as const) {
  const way = dir > 0 ? 'right' as const : 'left' as const;
  test(`three lianas over deadly water, to the ${way}: the check passes the row`, () => { for (const s of SETTINGS) assert.deepEqual(errors(lianaChainLayout(dir), s), [], s); });
  test(`to the ${way}, any one of the three taken away: the far bank is out of reach`, () => { for (const s of SETTINGS) for (const i of [0, 1, 2]) assert.ok(lost(errors(lianaChainLayout(dir, { without: i }), s)), `${s}, without ${i}`); });
  test(`to the ${way}, a wall between two of them shuts the leap`, () => { for (const s of SETTINGS) assert.ok(lost(errors(lianaChainLayout(dir, { wall: true }), s)), s); });
  test(`to the ${way}, on the real engine: a press on each liana puts him on the next, for 200 ms of its swing or more`, (t) => {
    DIRECT_LEVELS[LIANA_TOY] = { id: LIANA_TOY, layouts: [{ normal: lianaChainLayout(dir), easy: lianaChainLayout(dir) }] };
    try {
      const seen: string[] = [];
      withFixtureConfig({ ...threadFixtureLevel(LIANA_TOY), travel: way }, () => {
        for (const s of SETTINGS) {
          setDifficulty(s);
          const vines = lianaChainRow(dir).x.map((x) => new RealPlay(LIANA_TOY, 1).vines.find((v) => v.x === x)!);
          for (const [A, B] of [[vines[0], vines[1]], [vines[1], vines[2]]]) {
            let best = 0;
            for (const share of [0.7, 0.95]) {
              let run = 0;
              for (let k = 0; k < Math.round(TIMED.period * 30); k++) {
                const r = new RealPlay(LIANA_TOY, 1), t = k / 30; r.vineClock = t;
                r.swing(A, { angle: vineAngle(A, t), omega: vineOmega(A, t), len: (A.bottomY - A.topY) * share, t });
                const steer = dir > 0 ? { right: true } : { left: true };
                r.frame({ ...steer, jump: true, press: true });
                for (let i = 0; i < 60 && r.p.swingVineId !== B.id && r.p.y < 900; i++) r.frame({ ...steer, jump: true });
                if (r.p.isVineSwinging && r.p.swingVineId === B.id) run++;
              }
              best = Math.max(best, run);
            }
            assert.ok(best >= 6, `${s}: x ${A.x} to ${B.x}: ${best} frames`); seen.push(`${s} ${best}`);
          }
        }
      });
      t.diagnostic(`frames of one swing: ${seen.join(', ')}`);
    } finally { delete DIRECT_LEVELS[LIANA_TOY]; }
  });
}
