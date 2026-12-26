/**
 * THE POOR THUMB IN OPEN WATER (ENG-SWIM): a small child's one thumb, through the game's REAL touch chain (touchRig.ts: the finger's path, the
 * recogniser, the input engine, the engine at 30 fps). It means to go right and is bad at it: late to everything, it wobbles as it holds, drifts
 * down the glass, lifts at random for up to two seconds, flicks when it did not mean to, sometimes slides the wrong way. It never aims, never
 * reads the water, and never does anything on purpose to get out.
 *
 * Two questions, asked of clear water: does it ever cost him a life, and does he ever feel STUCK: the longest the thumb pressed right in the
 * water with no headway (his best x not bettered by 30 px), and the longest from going in to standing on something.
 *   npx tsx tools/inspect/poorThumb.ts [--toy 6-60] [--seeds 1-12] [--rows]
 */
import { TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { GameEngine } from '../../src/game/engine.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { SWIM_TOYS } from '../../src/game/direct/swimHarness.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { graySwum } from '../../src/game/openWater.ts';
import type { OpenWaterPiece } from '../../src/game/pieces/openWaterPiece.ts';

const DT = 1 / 30;
export interface PoorRun { toy: string; setting: 'normal' | 'easy'; seed: number; end: 'shrine' | 'time'; time: number; clearLives: number; grayLives: number; stuck: number; stuckAt: number; longest: number; swum: number; leaps: number; dives: number; lifts: number }

/** its strokes: one touch after another, each from a random place on the left half, most of them a wobbling hold to the right */
function* touches(r: () => number): Generator<{ evs: TouchEv[]; ms: number }> {
  let id = 1;
  for (;;) {
    const x0 = 120 + r() * 220, y0 = 180 + r() * 140, evs: TouchEv[] = [{ t: 0, k: 'd', id, x: x0, y: y0 }];
    const u = r();
    let ms: number;
    if (u < 0.1) {
      // a flick it did not think about: up, a little either way
      ms = 90 + r() * 90;
      const lean = (r() - 0.4) * 60;
      for (let t = 12; t <= ms; t += 12) evs.push({ t, k: 'm', id, x: x0 + (lean * t) / ms, y: y0 - (95 * t) / ms });
    } else if (u < 0.17) {
      // the wrong way for a moment
      ms = 250 + r() * 600;
      for (let t = 16; t <= ms; t += 16) evs.push({ t, k: 'm', id, x: x0 - Math.min(70, t * 0.4) + (r() - 0.5) * 6, y: y0 + (r() - 0.5) * 8 });
    } else {
      // a hold to the right, wobbling, its own weight pulling it down the glass, now and then shoved up or down
      ms = 500 + r() * 2600;
      const drift = r() * 0.05, reach = 34 + r() * 60, wob = 6 + r() * 16, ph = r() * 6;
      let shove = 0, until = 0;
      for (let t = 16; t <= ms; t += 16) {
        if (t > until) { shove = r() < 0.22 ? (r() - 0.35) * 110 : 0; until = t + 160 + r() * 500; }
        evs.push({ t, k: 'm', id, x: x0 + Math.min(reach, t * 0.32) + Math.sin(t / 130 + ph) * wob * 0.6, y: y0 + t * drift + Math.sin(t / 210 + ph) * wob + shove * Math.min(1, (until - t) / 120) });
      }
    }
    const last = evs[evs.length - 1];
    evs.push({ t: ms + 8, k: 'u', id, x: last.x, y: last.y });
    id = (id % 9) + 1;
    // late to put it back: mostly a moment, sometimes a good while
    yield { evs, ms: ms + 8 + (r() < 0.2 ? 500 + r() * 1500 : 60 + r() * 340) };
  }
}

export function poorRun(toy: string, setting: 'normal' | 'easy', seed: number, cap = 150): PoorRun {
  setDifficulty(setting);
  let s = seed * 9301 + (setting === 'easy' ? 49297 : 17);
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const mr = Math.random;
  Math.random = r;
  try {
    const rig = new TouchRig(toy, seed), e = rig.r.e as unknown as { openW: OpenWaterPiece; lives: number; currentStage: { exitTotemX: number }; loseLife: (w: string) => void };
    const p = rig.p, out: PoorRun = { toy, setting, seed, end: 'time', time: 0, clearLives: 0, grayLives: 0, stuck: 0, stuckAt: 0, longest: 0, swum: 0, leaps: 0, dives: 0, lifts: 0 };
    // (the engine's own lost life and way back, not the harness's note of it: realPlay.ts)
    const lose = GameEngine.prototype['loseLife' as never] as unknown as (this: unknown, w: string) => void;
    e.loseLife = (w) => {
      const i = e.openW.rows.findIndex((q) => p.x > q.x0 && p.x < q.x1);
      if (i >= 0 && !graySwum(e.openW.rows[i], p.x, e.openW.front(i))) out.clearLives++; else out.grayLives++;
      e.lives = 9;
      lose.call(e, w);
    };
    const g = touches(r);
    let best = 0, no = 0, inFor = 0, leapt = false, dived = false, frames = 0;
    rig.run(700);
    while (frames < cap * 30 && out.end === 'time') {
      const q = g.next().value!;
      rig.push(q.evs);
      out.lifts++;
      rig.run(q.ms, () => {
        frames++;
        const right = !!rig.input.state.right, wet = !!p.swim?.open;
        if (wet) { out.swum += DT; inFor += DT; } else if (p.grounded) { out.longest = Math.max(out.longest, inFor); inFor = 0; }
        // (headway: a new best x; only the time the thumb asks for it counts, in the water)
        if (p.x > best + 30 || !wet) { best = wet ? p.x : Math.min(best, p.x); no = 0; if (!wet) best = p.x; } else if (right) no += DT;
        if (no > out.stuck) { out.stuck = no; out.stuckAt = Math.round(p.x); }
        if (p.leapt !== undefined && !leapt) out.leaps++;
        leapt = p.leapt !== undefined;
        const d = !!p.swim && p.swim.under > 0.8;
        if (d && !dived) out.dives++;
        dived = d;
        if (p.x > e.currentStage.exitTotemX - 60 && p.grounded) out.end = 'shrine';
      });
    }
    out.time = +(frames * DT).toFixed(1);
    for (const k of ['stuck', 'longest', 'swum'] as const) out[k] = +out[k].toFixed(1);
    return out;
  } finally {
    Math.random = mr;
  }
}

export function onToy<T>(toy: string, fn: () => T): T {
  const lay = SWIM_TOYS.find(([id]) => id === toy)![1];
  DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(toy), fn); } finally { delete DIRECT_LEVELS[toy]; }
}

if (process.argv[1]?.endsWith('poorThumb.ts')) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const [a, b] = (arg('--seeds') ?? '1-12').split('-').map(Number);
  let bad = 0;
  for (const [toy] of SWIM_TOYS) {
    if (arg('--toy') && arg('--toy') !== toy) continue;
    onToy(toy, () => {
      for (const setting of ['normal', 'easy'] as const) {
        const R: PoorRun[] = [];
        for (let seed = a; seed <= (b ?? a); seed++) { const q = poorRun(toy, setting, seed); R.push(q); if (process.argv.includes('--rows')) console.log(JSON.stringify(q)); }
        const max = (f: (q: PoorRun) => number) => Math.max(...R.map(f)), sum = (f: (q: PoorRun) => number) => R.reduce((n, q) => n + f(q), 0);
        const worst = R.reduce((m, q) => (q.stuck > m.stuck ? q : m));
        // (a toy with gray strips to hop asks a jump on purpose, which this thumb never makes: there only the clear water is judged)
        const hops = SWIM_TOYS.find(([id]) => id === toy)![1](setting).beats.some((q) => q.water?.some((w) => w.kind === 'gray'));
        if (sum((q) => q.clearLives) || (!hops && R.some((q) => q.end !== 'shrine')) || worst.stuck > 3) bad++;
        console.log(`${toy} ${setting}: shrine ${R.filter((q) => q.end === 'shrine').length}/${R.length}, lives in clear water ${sum((q) => q.clearLives)}, in gray ${sum((q) => q.grayLives)}, longest with no headway ${worst.stuck} s (seed ${worst.seed}, x ${worst.stuckAt}), longest in the water ${max((q) => q.longest)} s, time ${Math.round(Math.min(...R.map((q) => q.time)))}-${Math.round(max((q) => q.time))} s, leaps ${sum((q) => q.leaps)}, dives ${sum((q) => q.dives)}`);
      }
    });
  }
  console.log(`EXIT ${bad ? 1 : 0}`);
}
