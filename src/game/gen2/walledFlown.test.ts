/**
 * R-165.672 (ENG-WALL31-a): walledEnd (tower.ts) reads the ENGINE'S wall, and this file flies every shape it judges on the real engine
 * (realPlay.ts, 30 fps), so the reading carries its own proof and re-runs with every engine change. ENG-LINE31-h found walledEnd reading
 * a 40 px bough beside an end as a wall while the engine walks him under it and off the end (he falls), so handOn, the route's dropTo,
 * dark.ts and the bots skipped a real way off. Each shape: a run 678-904 at y 1331 and ONE other piece past its left end (and the mirror,
 * past its right end); he stands at x 800 and walks off that end. The engine's outcome is pinned by SHAPE (never by a roll): he falls
 * (an OPEN end), stops at the piece's face, or goes up onto it (both: no way off this end, WALLED).
 * Before the fix (1451a3bfa) 8 of these 16 shapes read the other way; reference/qa-reports/ENG-WALL31-a probe/wallfly.mts prints them.
 */
import '../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from '../realPlay.ts';
import type { Platform } from '../types.ts';
import { HANG, walledEnd } from './tower.ts';

const RUN = { x0: 678, x1: 904, y: 1331 } as const;
type Shape = { name: string; x0: number; x1: number; top: number; h: number; engine: 'open' | 'stop' | 'up' };
/** past the run's LEFT end (678); `engine` is what the real engine does with no early help (a stage past it: easeAssist 0) */
const SHAPES: Shape[] = [
  { name: 'ENG-LINE31-h: a 40 px bough, top 31 px up, flush (its underside 9 px under his feet)', x0: 549, x1: 677, top: 1300, h: 40, engine: 'open' },
  { name: 'ENG-LINE31-h: a 90 px log, top 31 px up, flush', x0: 549, x1: 677, top: 1300, h: 90, engine: 'stop' },
  { name: "tower.test's pin: a 90 px log 73 px up, 17 px off the end", x0: 549, x1: 661, top: 1258, h: 90, engine: 'stop' },
  { name: "tower.test's pin (corrected by this flight): a 24 px bough 62 px up, flush", x0: 549, x1: 678, top: 1269, h: 24, engine: 'open' },
  { name: "tower.test's pin: a 24 px bough 62 px up, 28 px off", x0: 549, x1: 650, top: 1269, h: 24, engine: 'open' },
  { name: 'a 49 px block (one under WALL_H), top 31 px up, flush', x0: 549, x1: 677, top: 1300, h: 49, engine: 'open' },
  { name: 'a 50 px block (WALL_H), top 31 px up, flush', x0: 549, x1: 677, top: 1300, h: 50, engine: 'stop' },
  { name: 'a 90 px log 30 px off the end (inside his 19 px half + his 11.4 px hang)', x0: 549, x1: 648, top: 1300, h: 90, engine: 'stop' },
  { name: 'a 90 px log 31 px off the end (past them)', x0: 549, x1: 647, top: 1300, h: 90, engine: 'open' },
  { name: 'a 90 px log, its underside 1 px over his head', x0: 549, x1: 677, top: 1192, h: 90, engine: 'open' },
  { name: "a 90 px log, its underside 1 px into his head (the wall pass meets him a frame's gravity lower)", x0: 549, x1: 677, top: 1194, h: 90, engine: 'open' },
  { name: 'a 90 px log, its underside 3 px into his head', x0: 549, x1: 677, top: 1196, h: 90, engine: 'stop' },
  { name: "a 24 px bough 10 px up, flush (the floor's 14 px catch: he steps up)", x0: 400, x1: 678, top: 1321, h: 24, engine: 'up' },
  { name: 'a 40 px bough 14 px up, 20 px off (he steps up)', x0: 400, x1: 658, top: 1317, h: 40, engine: 'up' },
  { name: "a 24 px bough 18 px up, flush (past the catch: he walks under it)", x0: 400, x1: 678, top: 1313, h: 24, engine: 'open' },
];
/** the fewest-walls band (tower.ts walledEnd: HANG.fall, the least hang, and the step on only within 2 x that hang): read OPEN where an
 *  engine with more hang, or a falling frame, can still hold him. Never the other way (a wall read where he walks off) */
const BAND: Shape[] = [
  { name: "a 90 px log 31 px off: 3-1's early help (easeAssist 0.17) widens his hang and holds him", x0: 549, x1: 647, top: 1300, h: 90, engine: 'stop' },
  { name: 'a 24 px bough 9 px up, 30 px off: the floor catches his feet in his first falling frame', x0: 400, x1: 648, top: 1322, h: 24, engine: 'up' },
];

const mirror = (s: Shape): Shape => ({ ...s, x0: RUN.x1 + (RUN.x0 - s.x1), x1: RUN.x1 + (RUN.x0 - s.x0) });
function fly(stage: string, s: Shape, dir: -1 | 1): 'open' | 'stop' | 'up' {
  const other = { id: 53, x: s.x0, y: s.top, width: s.x1 - s.x0, height: s.h, type: 'solid' } as Platform;
  const r = new RealPlay(stage, 1);
  r.bare([other, { id: 1, x: RUN.x0, y: RUN.y, width: RUN.x1 - RUN.x0, height: 24, type: 'solid' }, { id: 99, x: 0, y: 2600, width: 1280, height: 24, type: 'solid' }] as Platform[]);
  r.stand((RUN.x0 + RUN.x1) / 2 + 6, RUN.y);
  for (let i = 0; i < 120; i++) {
    r.frame(dir < 0 ? { left: true } : { right: true });
    const p = (r as unknown as { e: { player: { y: number } } }).e.player;
    if (p.y > RUN.y + 9) return 'open';
    if (p.y < RUN.y - 1) return 'up';
  }
  return 'stop';
}
const judged = (s: Shape, dir: -1 | 1) => (walledEnd([{ x: s.x0, y: s.top, width: s.x1 - s.x0, height: s.h, type: 'solid' }], dir < 0 ? RUN.x0 : RUN.x1, dir, RUN.y) ? 'walled' : 'open');
const read = (o: 'open' | 'stop' | 'up') => (o === 'open' ? 'open' : 'walled');

test("R-165.672: walledEnd agrees with the real engine on every shape, both ways (no early help: 3-5), each end's outcome flown", () => {
  for (const base of SHAPES) for (const dir of [-1, 1] as const) {
    const s = dir < 0 ? base : mirror(base);
    const got = fly('3-5', s, dir);
    assert.equal(got, base.engine, `the engine, ${dir < 0 ? 'left' : 'right'} end: ${base.name}`);
    assert.equal(judged(s, dir), read(got), `walledEnd, ${dir < 0 ? 'left' : 'right'} end: ${base.name}`);
  }
});

test('R-165.672: walledEnd never reads a wall where the engine walks him off: every shape and the fewest-walls band, on 3-5 and on 3-1 (its early help), both ways; the band reads OPEN where the engine holds him (named)', () => {
  for (const stage of ['3-5', '3-1']) for (const base of [...SHAPES, ...BAND]) for (const dir of [-1, 1] as const) {
    const s = dir < 0 ? base : mirror(base);
    if (judged(s, dir) === 'walled') assert.notEqual(fly(stage, s, dir), 'open', `${stage}, ${dir < 0 ? 'left' : 'right'} end: read walled but he walks off: ${base.name}`);
  }
  for (const b of BAND) {
    assert.equal(fly('3-1', b, -1), b.engine, `3-1 holds him: ${b.name}`);
    assert.equal(judged(b, -1), 'open', `read OPEN by the fewest-walls rule: ${b.name}`);
  }
  // (the band is the hang's: read with Easy's hang, HANG.off, the log 31 px off is a wall)
  const log = BAND[0];
  assert.equal(walledEnd([{ x: log.x0, y: log.top, width: log.x1 - log.x0, height: log.h, type: 'solid' }], RUN.x0, -1, RUN.y, HANG.off), true, 'with HANG.off the 31 px log is a wall');
});
