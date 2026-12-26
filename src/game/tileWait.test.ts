/** HE STANDS RIGHT BEHIND A CRACKED TILE AND WAITS FOR HIS FRIENDS (sentryMan.ts overTile; the lead's find in 7-5, DIRECT-63, 12-24), on the real engine in 7-5 itself: they come, wherever he has stopped. Before, whoever
 *  stopped within 40 px of it waited for good, and waiting there is what the level had just taught him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from './direct/hall75Harness.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { SentryPiece } from './pieces/sentryPiece.ts';

for (const s of ['normal', 'easy'] as const) test(`${s}: every px from 0 to 60 behind each of the five tiles they come over with him, the first of them is there within 2 seconds, and nobody is left`, () => {
  const had = DIRECT_LEVELS[HALL75_TOY]; setDifficulty(s); DIRECT_LEVELS[HALL75_TOY] = { id: HALL75_TOY, layouts: [{ normal: hall75Layout('normal'), easy: hall75Layout('easy') }] };
  const M = MARKS_75[s], bad: string[] = []; let first = 0, last = 0;
  try {
    withFixtureConfig(threadFixtureLevel(HALL75_TOY), () => {
      for (const [a, b] of M.tiles.slice(4)) for (let off = 0; off <= 60; off++) {
        const r = new RealPlay(HALL75_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece; r.safe = false;
        const door = k.halls.findIndex((h) => h.row.door > a); for (const h of k.halls.slice(0, door)) h.staysOpen(); const n = k.halls[door].wants, men = k.men.men.filter((m) => m.row.comes).slice(0, n);
        men.forEach((m, i) => Object.assign(m, { phase: 'awake', eyes: 1, x: a - 20 - 32 * i, y: 1000 })); r.stand(b + off, 1000); let t = 0, one = NaN, all = NaN;
        while (t < 12 && Number.isNaN(all)) { r.frame({}); t += 1 / 30; const over = men.filter((m) => m.phase === 'awake' && m.x > b + 6).length; if (over && Number.isNaN(one)) one = t; if (over === n) all = t; }
        first = Math.max(first, Number.isNaN(one) ? 99 : one); last = Math.max(last, Number.isNaN(all) ? 99 : all); if (!(one <= 2) || !(all <= 2 + 1.1 * (n - 1))) bad.push(`${a}+${off}: ${one.toFixed(1)} ${all.toFixed(1)} of ${n}`);
      }
    });
  } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[HALL75_TOY] = had; else delete DIRECT_LEVELS[HALL75_TOY]; }
  assert.deepEqual(bad, [], `first ${first.toFixed(1)} s, last ${last.toFixed(1)} s`);
});
