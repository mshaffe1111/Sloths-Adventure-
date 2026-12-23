/**
 * WHO RIDES THE HEAD HOW WELL (ENG-W7HEAD; headRoll.ts, toy 7-89): plain players on the real engine, by the pad, each seeing a moment late. What the toy must show: whoever
 * leans early gets down quicker, whoever only looks at the floor he is on still gets down, and nobody sticks.
 *   follows  leans for the hole of the floor he is on, and for the next one only when he sees it under him
 *   thinks   leans for the next floor's a breath and his own thumb before he is through the hole
 *   high     the same, and leans earlier still for the high road
 *   npx tsx tools/inspect/headPlay.ts [--late 0.4,0.6,0.8] [--setting normal,easy] [--say]
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { DOWN, HEAD_TOY, headToyLayout } from '../../src/game/direct/headHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { HEAD } from '../../src/game/headRoll.ts';
import { HEAD_LATE, type HeadPiece } from '../../src/game/pieces/headPiece.ts';

export type Rider = 'follows' | 'thinks' | 'high';
export interface Ride { down: boolean; t: number; off: number; walls: number; gong: number; smashed: number; over: number; under: number; log: HeadPiece['log'] }
/** `react`: how late his eyes and thumb are (s); `beams`: how often he sees to a beam (0..1) */
export function ride(who: Rider, setting: 'normal' | 'easy', o: { late?: number; react?: number; beams?: number; seed?: number } = {}): Ride {
  let s = (o.seed ?? 1) * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, react = o.react ?? 0.25;
  setDifficulty(setting); HEAD_LATE.now = o.late ?? null; DIRECT_LEVELS[HEAD_TOY] = { id: HEAD_TOY, layouts: [{ normal: headToyLayout('normal'), easy: headToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HEAD_TOY), () => {
      const r = new RealPlay(HEAD_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece, late = o.late ?? HEAD.late[setting], end = DOWN.y.length - 1;
      r.safe = false; let n = 0, t0 = 0, done = 0; const sees: Array<{ x: number; y: number; vx: number; air: boolean }> = [], will = new Map<number, boolean>(); let held = 0;
      const hole = (f: number) => ({ right: 820, left: 400, none: DOWN.x1 - 40 })[DOWN.open[Math.min(end, f)]];
      for (; n < 30 * 90 && !done; n++) {
        const b = k.ball; sees.push({ x: b.x, y: b.y, vx: b.vx, air: b.air });
        const w = sees[Math.max(0, sees.length - 1 - Math.round(react * 30))];
        if (k.on === 'waits') { r.frame({ right: true }); t0 = n; continue; }
        const f = Math.max(0, DOWN.y.findIndex((y) => y >= w.y + 40)), here = hole(f);
        let to = here;
        // (where it will be when what he does now is done: over the hole, or through it, he leans for the next)
        if (!w.air) { const ahead = who === 'follows' ? 0 : react + late, x = w.x + w.vx * ahead, d = Math.abs(here - w.x), through = Math.sign(here - w.x) !== Math.sign(here - x) || Math.abs(here - x) < 60; if (d < 40 || (who !== 'follows' && through)) to = hole(f + 1); if (who === 'high' && f === 3) to = x - (w.vx * Math.abs(w.vx)) / (2 * HEAD.gain) * -1 < DOWN.edge + 26 ? DOWN.x1 : 400; }
        else if (who === 'high' && f === 4) to = DOWN.x1;
        const m = (k.row.beams ?? []).findIndex((q) => q.y0 < b.y && q.y1 > b.top - 150 && (q.x - w.x) * w.vx > 0 && Math.abs(q.x - (w.x + w.vx * react)) < Math.abs(w.vx) * 0.36 + 24);
        if (m >= 0 && !will.has(m)) will.set(m, rnd() < (o.beams ?? 1));
        const q = m >= 0 && will.get(m) ? k.row.beams![m] : undefined, low = q && k.low(q);
        r.frame({ right: to > w.x + 14, left: to < w.x - 14, ...(q && low ? { press: held === 0, jump: true } : {}), ...(q && !low ? { down: true } : {}) }); held = q && low ? held + 1 : 0;
        if (b.y > DOWN.y[end] - HEAD.r - 4 && !b.air && b.x > DOWN.x1 - 110) done = n;
      }
      const c = (w: string) => k.log.filter((q) => q.what === w).length;
      return { down: !!done, t: (n - t0) / 30, off: c('beam'), walls: c('wall'), gong: c('gong'), smashed: c('smash'), over: c('over'), under: c('under'), log: k.log };
    });
  } finally { delete DIRECT_LEVELS[HEAD_TOY]; HEAD_LATE.now = null; setDifficulty('normal'); }
}
if (process.argv[1]?.endsWith('headPlay.ts')) {
  const arg = (q: string, d: string) => { const i = process.argv.indexOf(`--${q}`); return i > 0 ? process.argv[i + 1] : d; };
  for (const s of arg('setting', 'normal').split(',') as Array<'normal' | 'easy'>) for (const l of arg('late', '0.4,0.6,0.8').split(',').map(Number)) for (const who of ['follows', 'thinks', 'high'] as const) for (const beams of [1, 0]) {
    const q = ride(who, s, { late: l, beams }); console.log(`${s} breath ${l} ${who}${beams ? '' : ', sees no beam'}: ${q.down ? 'down' : 'NOT DOWN'} in ${q.t.toFixed(1)} s, off ${q.off}, walls ${q.walls}, over ${q.over}, under ${q.under}, smashed ${q.smashed}, gong ${q.gong}`);
    if (process.argv.includes('--say')) console.log('   ' + q.log.map((e) => `${e.t.toFixed(1)} ${e.what} ${e.x}`).join(' | '));
  }
}
