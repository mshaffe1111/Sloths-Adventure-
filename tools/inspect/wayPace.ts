/**
 * HOW LONG A LEVEL IS FOR A QUICK PLAYER, AND HOW LONG IT LEAVES HIM NOTHING TO DO, read off a real run (ENG-W6MUD; the lead, 12-23: "a level laid by
 * hand may never ask less than a rolled one"). The rolled lists read both off the inspector's route (eraRoll.ts), which knows no digging, no tide and no
 * wheel; here the quickest bot plays the level on the engine, as the game plays it, and every step of his run is asked: is he doing anything?
 *
 *   doing    off the ground, climbing, hanging, swinging, holding on; a press, a tap, a slide up or down, a turn; in the water only a change of the thumb; pushing at a thing that gives; an animal or a
 *            zone that can cost him close by; a watch that asks him to hold still (watched); a moment of the level (a plug open, a wheel round, a tide)
 *   nothing  walking or swimming one way, or standing, with none of that. Petals and words do not count: he walks on through both
 *
 *   npx tsx tools/inspect/wayPace.ts --stage 6-4 [--setting easy] [--seed 1]
 */
import { pathToFileURL } from 'node:url';
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';

export const PACE = { /** a quick player's shortest, and the longest he may have nothing to do (s): eraRoll.ts RULES */ least: 120, quiet: 4, /** the most of a level that may be such stretches, and how long one is before it counts for that (s; analyze.ts NORMAL_GAP, EASY_GAP) */ share: 0.2, gap: { normal: 2, easy: 3 }, /** an animal is close (px) */ foe: { x: 260, y: 200 }, /** what comes up out of the water counts this near (px): the gap before him, from the middle of his stump; never the one after */ rings: 170 } as const;
export interface Quiet { x0: number; x1: number; y: number; t0: number; s: number }
export interface Pace { bot: string; end: string; rescues: number; time: number; /** the longest first */ quiet: Quiet[] }

interface Live { moments: readonly string[]; pieces: readonly { kind: string }[]; enemies?: ReadonlyArray<{ x: number; y: number; hp?: number; dead?: boolean; defeated?: boolean }>; currentStage: { zones?: ReadonlyArray<{ kind: string; x0: number; x1: number; top: number; bottom: number }> }; input: { state: { left: boolean; right: boolean; up: boolean; down: boolean } } }
/**
 * THE DEED IS TO HOLD STILL, or to read a light and time his run: a piece that asks it now, where he stands (DIRECT-65, on ENG-W6BASKET's rows: from the ears
 * going up to the end of the look; a light that goes one way, while its clock runs). The walk before and the free time after are nothing, and stay so.
 * And WHAT COMES UP OUT OF THE WATER BESIDE HIM (DIRECT-61, 6-1's otters): an animal that can cost him close by, as any foe is (PACE.foe), only that it is a piece and no foe on
 * the stage's list. Less than a foe's: it counts from its first ring till it is down again, never while the water is still
 */
export function watched(pieces: readonly { kind: string }[], x: number, y: number): boolean {
  for (const q of pieces) {
    if (q.kind === 'rings') {
      if ((q as unknown as { now?: ReadonlyArray<{ x: number; y: number; phase: string }> }).now?.some((r) => r.phase !== 'quiet' && Math.abs(r.x - x) < PACE.rings && Math.abs(r.y - y) < PACE.foe.y)) return true;
      continue;
    }
    if (q.kind !== 'basket') continue;
    for (const r of (q as unknown as { rows?: ReadonlyArray<{ row: { x0: number; x1: number; sweep?: unknown }; phase: string; clock: number }> }).rows ?? []) {
      if (x < r.row.x0 || x > r.row.x1) continue;
      if (r.phase === 'ears' || r.phase === 'look' || (r.row.sweep !== undefined && !Number.isNaN(r.clock))) return true;
    }
  }
  return false;
}
/** is he doing anything this step? `was`: the step before */
export class Doing {
  private way = 0; private moments = 0; private deep = 0; private was = { x: 0, y: 0 };
  step(p: RealPlay['p'], e: Live): boolean {
    const pad = e.input.state, dir = pad.left && !pad.right ? -1 : pad.right && !pad.left ? 1 : 0, wet = !!p.swim?.open, moved = Math.hypot(p.x - this.was.x, p.y - this.was.y);
    let on = (!wet && (pad.up || pad.down)) || p.punching || p.kicking || p.climbing || !!p.hanging || !!p.isVineSwinging || !!(p as { dugHold?: unknown }).dugHold || !!p.sliding || (!wet && !p.grounded);
    if (dir && dir !== this.way) { on ||= this.way !== 0; this.way = dir; }
    // (in the water his arms go by themselves while the thumb is held: only the thumb's own changes count, down, up and off)
    const deep = !wet ? 0 : pad.down ? 1 : pad.up ? -1 : 0;
    if (wet && deep !== this.deep) on = true;
    this.deep = deep;
    // (he pushes, and it holds him: mud, a wheel, a log)
    if (dir && moved < 1.5) on = true;
    if (e.moments.length !== this.moments) { this.moments = e.moments.length; on = true; }
    if (watched(e.pieces, p.x, p.y)) on = true;
    if (e.enemies?.some((q) => !q.dead && !q.defeated && Math.abs(q.x - p.x) < PACE.foe.x && Math.abs(q.y - p.y) < PACE.foe.y)) on = true;
    if (e.currentStage.zones?.some((z) => z.kind !== 'dark' && p.x > z.x0 - 120 && p.x < z.x1 + 120 && p.y > z.top - 60 && p.y - 80 < z.bottom)) on = true;
    this.was = { x: p.x, y: p.y };
    return on;
  }
}
/** every stretch of nothing over `least` s in a list of steps */
export function quietOf(steps: ReadonlyArray<{ t: number; x: number; y: number; on: boolean }>, least = 1): Quiet[] {
  const out: Quiet[] = [];
  let from = 0;
  const shut = (k: number) => { const a = steps[from], b = steps[Math.min(k, steps.length - 1)]; if (a && b && b.t - a.t >= least) out.push({ x0: Math.round(a.x), x1: Math.round(b.x), y: Math.round(b.y), t0: +a.t.toFixed(1), s: +(b.t - a.t).toFixed(1) }); };
  steps.forEach((q, k) => { if (q.on) { if (k > from) shut(k); from = k + 1; } });
  shut(steps.length);
  return out.sort((a, b) => b.s - a.s);
}
/** the quick player's run: the expert, on Easy with Easy's rules (he has no Easy self of his own) */
export function paceOf(stage: string, setting: 'normal' | 'easy', seed = 1): Pace {
  const who = { ...CAST_BOTS.expert.normal!, setting }, d = new Doing(), steps: Array<{ t: number; x: number; y: number; on: boolean }> = [];
  const r = firstTimer(stage, seed, who, { cap: 1200, dotSetting: true, realInput: true, taps: true, onFrame: (sim) => { const e = sim.e as unknown as Live & { gameTime: number }; steps.push({ t: e.gameTime, x: sim.p.x, y: sim.p.y, on: d.step(sim.p, e) }); } });
  return { bot: 'expert', end: r.end, rescues: r.rescues, time: r.time, quiet: quietOf(steps) };
}
/** what is wrong, in words */
export function paceFaults(q: Pace, setting: 'normal' | 'easy'): string[] {
  if (q.end !== 'shrine' || q.rescues) return [`the quick player's run ends ${q.end}${q.rescues ? `, lifted on ${q.rescues} times` : ''}: nothing can be read off it`];
  const idle = q.quiet.reduce((a, k) => a + (k.s > PACE.gap[setting] ? k.s : 0), 0);
  return [...(q.time < PACE.least ? [`${q.time.toFixed(0)} s for a quick player: ${PACE.least} or more`] : []), ...q.quiet.filter((k) => k.s > PACE.quiet).map((k) => `nothing to do for ${k.s} s, from x ${k.x0} to ${k.x1} at y ${k.y} (${k.t0} s in): ${PACE.quiet} at the most`),
    ...(idle > PACE.share * q.time ? [`${idle.toFixed(0)} of its ${q.time.toFixed(0)} s with nothing to do: a fifth at the most`] : [])];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  for (const s of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Array<'normal' | 'easy'>) {
    const q = paceOf(arg('--stage')!, s, Number(arg('--seed') ?? 1)), bad = paceFaults(q, s);
    console.log(`${arg('--stage')} ${s}: ${q.end}, ${q.time.toFixed(0)} s, lifted on ${q.rescues}x; quiet: ${q.quiet.slice(0, 5).map((k) => `${k.s} s at x ${k.x0}-${k.x1}`).join(', ')}\n  ${bad.length ? `RED: ${bad.join('\n       ')}` : 'whole'}`);
  }
}
