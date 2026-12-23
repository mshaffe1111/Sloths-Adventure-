/**
 * A HUMAN HAND ON THE MILL (ENG-W6TIDE; wheels.ts buckets, thornBed.ts): the shared hand (hand.ts, its habits untouched and read from there) says it cannot cross by lift. This reads its
 * habits and does: into a bucket as one comes level, and out again beside the ledge above. The leaps of a mill, the hard way (posts over a dry pit, stands over thorns), are the shared
 * hand's own `cross`, on the toy. In the real engine, `--n` times a hand.
 *   npx tsx tools/difficulty/tideHand.ts [--setting normal|easy] [--hands sure,ordinary,child] [--n 300]
 * WHAT IT COUNTS, in 100: `in` he is in the first bucket he went for; `off` he steps off onto the ledge the first time up; `over` he was carried over the top and let down; `fell`, `lost`: hand.ts's.
 * READ IT AS ROUGH: the habits are guesses.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { cross, HABITS, HANDS, VERSION, type Who } from './hand.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { MILL, MILL_TOY, millToyLayout } from '../../src/game/direct/millHarness.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { wheelTurned } from '../../src/game/tide.ts';
import type { TurnPiece } from '../../src/game/pieces/turnPiece.ts';

type Setting = 'normal' | 'easy';
const DT = 1 / 30;
export interface RideRead { in: number; off: number; over: number; lost: number; secs: number }
const rng = (seed: number) => { let r = seed; return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296; };

/** the toy open for a hand */
export function onMill<T>(setting: Setting, fn: (r: RealPlay) => T): T {
  setDifficulty(setting);
  DIRECT_LEVELS[MILL_TOY] = { id: MILL_TOY, layouts: [{ normal: millToyLayout('normal'), easy: millToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(MILL_TOY), () => { const r = new RealPlay(MILL_TOY, 1); r.safe = true; return fn(r); }); } finally { delete DIRECT_LEVELS[MILL_TOY]; }
}
/** `n` rides up the chain by one hand: from the floor beside it, `side` 1 on its right, off to the left at the ledge at `ledge` */
export function rides(r: RealPlay, who: Who, n: number, at: { x: number; floor: number; ledge: number }, seed = 58): RideRead {
  const H = HANDS[who], rnd = rng(seed), out: RideRead = { in: 0, off: 0, over: 0, lost: 0, secs: 0 }, e = r.e as unknown as { moments: string[]; pieces: Array<{ kind: string }>; standingOnId: number }, p = r.p;
  if (!e.moments.includes(wheelTurned('reed'))) e.moments.push(wheelTurned('reed'));
  const c = (e.pieces.find((q) => q.kind === 'turn') as unknown as TurnPiece).chains[0], w = c.plats[0].width;
  for (let i = 0; i < n; i++) {
    r.stand(at.x, at.floor);
    r.wait(1 + rnd() * 3.5);
    r.stand(at.x + rnd() * 10, at.floor);
    let go = NaN, step = NaN, first = true, end = '', t = 0, rode = false;
    for (; t < 45 && !end; t += DT) {
      const pad: Pad = {}, seat = c.plats.find((q) => q.id === e.standingOnId);
      if (seat) {
        if (!rode) { rode = true; if (first) out.in++; }
        go = NaN;
        // (to its middle, his thumb off a little late)
        const off = c.row.x - p.x;
        if (Math.abs(off) > 16 && Number.isNaN(step)) pad[off > 0 ? 'right' : 'left'] = true;
        // (the ledge comes level with his feet: he sees it, and goes, late)
        if (p.y <= at.ledge + 2 && Number.isNaN(step)) step = t + HABITS.see + rnd() * H.late;
        if (t >= step) pad.left = true;
      } else if (p.grounded && Math.abs(p.y - at.ledge) < 6 && p.x < c.row.x - w / 2) end = 'off';
      else if (rode && p.y < c.row.top + 6) end = 'over';
      else if (rode && p.y > at.ledge + 120) end = 'over';
      else if (p.grounded && Math.abs(p.y - at.floor) < 6) {
        // (one comes up beside him: he goes for it as it is all but level; now and then for the one that has gone by)
        const comes = c.plats.some((s) => s.y > p.y + 4 && s.y < p.y + 46);
        if (comes && Number.isNaN(go)) go = t + HABITS.see * 0.5 + rnd() * H.late;
        if (t >= go) pad.left = true;
        if (t > go + 1.2) { go = NaN; first = false; }
      } else if (!Number.isNaN(go) && !rode) { pad.left = p.x > c.row.x; if (p.grounded && p.y > at.floor + 40) { first = false; r.stand(at.x, at.floor); go = NaN; } }
      r.frame(pad);
    }
    out[(end || 'lost') as 'off' | 'over' | 'lost']++;
    out.secs += t / n;
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const setting = arg('setting', 'normal') as Setting, n = Number(arg('n', '300')), hands = arg('hands', 'sure,ordinary,child').split(',') as Who[], pc = (v: number) => `${Math.round((100 * v) / n)}`;
  console.log(`THE HAND ON THE MILL (6-74), ${setting}, ${n} a hand (habits: hand.ts ${VERSION}). Rough: guesses`);
  const T = MILL, slot = (T.slot[0] + T.slot[1]) / 2;
  for (const who of hands) onMill(setting, (r) => { const q = rides(r, who, n, { x: T.slot[1] + 30, floor: T.hub, ledge: T.high }); console.log(`the buckets at x ${slot} ${who.padEnd(8)} in at the first ${pc(q.in)}, off at the ledge ${pc(q.off)}, carried over ${pc(q.over)}, nowhere ${pc(q.lost)}; ${q.secs.toFixed(1)} s`); });
  // (the hard ways, dry: his leaps, by the shared hand itself. A floor found by its middle)
  const pw = setting === 'easy' ? 90 : 70, R = T.reeds, C = T.cellar, gap = setting === 'easy' ? 86 : 100;
  const posts = [{ x: R.x0 - 60, y: T.hub }, ...[3350, 3610, 3870].map((x) => ({ x: x + pw / 2, y: T.hub })), { x: R.x1 + 60, y: T.hub }];
  const pits = [1880, 2090, 2300], ends = [1770, ...pits.flatMap((x) => [x, x + gap]), 2760], stands = [3, 2, 1, 0].map((k) => ({ x: (ends[2 * k] + ends[2 * k + 1]) / 2, y: C.floor }));
  for (const [name, spots] of [['the posts over the dry reeds', posts], ['the stands over the thorns', stands]] as const) for (const who of hands) onMill(setting, (r) => {
    const q = cross(r, spots, who, setting, n);
    console.log(`${name} ${who.padEnd(8)} fell ${pc(q.fell)}, low ${pc(q.low)}, nowhere ${pc(q.lost)}; ${(q.seconds / n || q.seconds).toFixed(1)} s ${JSON.stringify(q.at)}`);
  });
}
