/**
 * HOW LONG A LEVEL IS FOR A QUICK PLAYER, AND HOW LONG IT LEAVES HIM NOTHING TO DO, read off a real run (ENG-W6MUD; the lead, 12-23: "a level laid by
 * hand may never ask less than a rolled one"). The rolled lists read both off the inspector's route (eraRoll.ts), which knows no digging, no tide and no
 * wheel; here the quickest bot plays the level on the engine, as the game plays it, and every step of his run is asked: is he doing anything?
 *
 *   doing    off the ground, climbing, hanging, swinging, holding on; a press, a tap, a slide up or down, a turn; in the water only a change of the thumb; pushing at a thing that gives; an animal or a
 *            zone that can cost him close by; standing still while something on the clock shows itself in his picture, 4 s of it at the most (Watch); a moment of the level (a plug open, a wheel round, a tide)
 *   nothing  walking or swimming one way, or standing, with none of that. Petals and words do not count: he walks on through both
 *
 *   npx tsx tools/inspect/wayPace.ts --stage 6-4 [--setting easy] [--seed 1]
 *   npx tsx tools/inspect/wayPace.ts --stage 7-3 --runs 8 [--setting easy]                    several seeds, 1 and up, together
 *   npx tsx tools/inspect/wayPace.ts --stage 7-1 --time quick|typical [--setting easy]        its seconds alone, as one line of JSON
 */
import { pathToFileURL } from 'node:url';
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { closing, stirs } from './wayMovers.ts';
import { handRun, WAY_HANDS, type Pace2 } from './wayHands.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';

export const PACE = { /** a quick player's shortest, and the longest he may have nothing to do (s): eraRoll.ts RULES */ least: 120, quiet: 4, /** the most of a level that may be such stretches, and how long one is before it counts for that (s; analyze.ts NORMAL_GAP, EASY_GAP) */ share: 0.2, gap: { normal: 2, easy: 3 }, /** an animal is close (px) */ foe: { x: 260, y: 200 } } as const;
export interface Quiet { x0: number; x1: number; y: number; t0: number; s: number }
export interface Pace { bot: string; end: string; rescues: number; time: number; /** the longest first */ quiet: Quiet[] }

interface Live { gameTime: number; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; moments: readonly string[]; pieces: readonly { kind: string }[]; enemies?: ReadonlyArray<{ x: number; y: number; hp?: number; dead?: boolean; defeated?: boolean }>; currentStage: { zones?: ReadonlyArray<{ kind: string; x0: number; x1: number; top: number; bottom: number }>; platforms?: ReadonlyArray<{ id: number; x: number; width: number }> }; standingOnId?: number; slideRun?: Parameters<typeof stirs>[5]; input: { state: { left: boolean; right: boolean; up: boolean; down: boolean } } }
/** a box of the world (px) */
interface Box { x0: number; y0: number; x1: number; y1: number }
type Piece = { kind: string; guideDangers?(out: Box[]): void };
/**
 * THE DEED IS TO HOLD STILL, or to read a light and time his run: a piece that asks it now, where he stands (DIRECT-65, on ENG-W6BASKET's rows: from the ears
 * going up to the end of the look; a light that goes one way, while its clock runs). The walk before and the free time after are nothing, and stay so
 */
export function watched(pieces: readonly { kind: string }[], x: number): boolean {
  for (const q of pieces) {
    if (q.kind !== 'basket') continue;
    for (const r of (q as unknown as { rows?: ReadonlyArray<{ row: { x0: number; x1: number; sweep?: unknown }; phase: string; clock: number }> }).rows ?? []) {
      if (x < r.row.x0 || x > r.row.x1) continue;
      if (r.phase === 'ears' || r.phase === 'look' || (r.row.sweep !== undefined && !Number.isNaN(r.clock))) return true;
    }
  }
  return false;
}
/**
 * HE STANDS, WATCHES AND PICKS HIS MOMENT (the lead, 12-23, on 6-1's otters): waiting is something to do while a thing on the clock shows itself in his picture, and for no more than the
 * 4 s a thumb may rest; longer is idle as ever. No list of things: every piece tells Dot what it has live now that may cost him, and its warning (StagePiece.guideDangers), and
 * that is asked here. A thing counts from the moment it shows itself, so one that is always there (the basket on his own head) soon counts for nothing; and between two real
 * deeds he is given 4 s in all, however many things take turns.
 *
 * What it cannot see: a piece that tells Dot of no danger. A back about to sink, a tide or a wheel on its way, boards that creak, a light about to go: waiting for those is idle still
 */
export class Watch {
  private seen: Array<{ piece: number; x: number; y: number; since: number }> = [];
  private spent = 0;
  private readonly out: Box[] = [];
  /** a real deed: he may rest again */
  deed(): void { this.spent = 0; }
  /** is this step of waiting something to do? Asked every step, `still` or not: `t` now, `view` his picture (world px) */
  step(pieces: readonly Piece[], x: number, t: number, dt: number, still: boolean, view: Box, /** something he has set going is on its way (wayMovers.ts) */ stir = false): boolean {
    const now: typeof this.seen = [];
    let on = stir || watched(pieces, x);
    pieces.forEach((q, piece) => {
      if (!q.guideDangers) return;
      this.out.length = 0;
      q.guideDangers(this.out);
      for (const b of this.out) {
        if (!(b.x1 > view.x0 && b.x0 < view.x1 && b.y1 > view.y0 && b.y0 < view.y1)) continue;
        const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, had = this.seen.find((k) => k.piece === piece && Math.abs(k.x - cx) < 60 && Math.abs(k.y - cy) < 60), since = had?.since ?? t;
        now.push({ piece, x: cx, y: cy, since });
        if (t - since < PACE.quiet) on = true;
      }
    });
    this.seen = now;
    if (!on || !still || this.spent + dt > PACE.quiet + 1e-6) return false;
    this.spent += dt;
    return true;
  }
}
/** is he doing anything this step? `was`: the step before */
export class Doing {
  private way = 0; private moments = 0; private deep = 0; private was = { x: 0, y: 0 }; private t = NaN;
  private readonly watch = new Watch();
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
    if (e.enemies?.some((q) => !q.dead && !q.defeated && Math.abs(q.x - p.x) < PACE.foe.x && Math.abs(q.y - p.y) < PACE.foe.y)) on = true;
    if (e.currentStage.zones?.some((z) => z.kind !== 'dark' && p.x > z.x0 - 120 && p.x < z.x1 + 120 && p.y > z.top - 60 && p.y - 80 < z.bottom)) on = true;
    // (World 7's things: wayMovers.ts. Carried, he stands still though he moves)
    const stir = stirs(e.pieces, p, dir, e.standingOnId ?? -1, (id) => { const q = e.currentStage.platforms?.find((z) => z.id === id); return q && q.x + q.width / 2; }, e.slideRun);
    if (stir === 'deed') on = true;
    const c = e.camera, dt = Number.isNaN(this.t) ? 0 : e.gameTime - this.t;
    if (on) this.watch.deed();
    if (this.watch.step(e.pieces, p.x, e.gameTime, dt, moved < 1.5 || (stir === 'watch' && !dir), { x0: c.x, y0: c.y, x1: c.x + c.viewportWidth, y1: c.y + c.viewportHeight }, stir === 'watch') && !on) on = true;
    this.t = e.gameTime;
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
/** a carving he plays (pieces/picturePiece.ts): the stage's clock stands while he is in it, his does not */
const inPicture = (e: Live): boolean => e.pieces.some((q) => q.kind === 'picture' && !!(q as unknown as { run?: unknown }).run);
/** every step of a run, on his own clock: the stage's, and the time in a carving with it. In a carving he is doing something while his thumb is */
class Steps {
  readonly list: Array<{ t: number; x: number; y: number; on: boolean }> = [];
  /** seconds in carvings */ pictures = 0;
  private readonly doing = new Doing(); private was = NaN;
  add(sim: Pick<RealPlay, 'p' | 'e'>): void {
    const e = sim.e as unknown as Live, p = sim.p, pad = e.input.state, pic = inPicture(e);
    if (closing(e.pieces)) return;
    if (pic && e.gameTime === this.was) this.pictures += 1 / 30;
    this.was = e.gameTime;
    const on = this.doing.step(p, e);
    this.list.push({ t: e.gameTime + this.pictures, x: p.x, y: p.y, on: on || (pic && !!(pad.left || pad.right || pad.up || pad.down)) });
  }
}
/** the quick player's run: the expert, on Easy with Easy's rules (he has no Easy self of his own); a level no bot can read yet by its owner's sure hand (wayHands.ts) */
export function paceOf(stage: string, setting: 'normal' | 'easy', seed = 1): Pace {
  const steps = new Steps();
  if (WAY_HANDS[stage]) {
    const q = handRun(stage, setting, 'quick', seed, (sim) => steps.add(sim));
    return { bot: "its owner's hand", end: q.out ? 'shrine' : q.at, rescues: 0, time: steps.list.at(-1)?.t ?? 0, quiet: quietOf(steps.list) };
  }
  const who = { ...CAST_BOTS.expert.normal!, setting }, r = firstTimer(stage, seed, who, { cap: 1200, dotSetting: true, realInput: true, taps: true, onFrame: (sim) => steps.add(sim) });
  return { bot: 'expert', end: r.end, rescues: r.rescues, time: r.time + steps.pictures, quiet: quietOf(steps.list) };
}
/** how long a hand-made level takes a quick and a typical player, the time in its carvings with it (stageQuality.test.ts asks): the expert and the middle bot, or its owner's sure and his ordinary hand */
export function timeOf(stage: string, setting: 'normal' | 'easy', w: Pace2, seed = 1): { by: string; out: boolean; time: number } {
  const steps = new Steps();
  if (WAY_HANDS[stage]) { const q = handRun(stage, setting, w, seed, (sim) => steps.add(sim)); return { by: "its owner's hand", out: q.out, time: steps.list.at(-1)?.t ?? 0 }; }
  const bot = w === 'quick' ? 'expert' : 'middle', who = { ...(CAST_BOTS[bot][setting] ?? CAST_BOTS[bot].normal!), setting };
  const r = firstTimer(stage, seed, who, { cap: 1200, dotSetting: true, realInput: true, taps: true, onFrame: (sim) => steps.add(sim) });
  return { by: bot, out: r.end === 'shrine' && !r.rescues, time: r.time + steps.pictures };
}
/**
 * SEVERAL RUNS OF ONE LEVEL (the lead, 12-24): a bot's hand is drawn by its seed, and one slip is worth seconds: 7-3 was read as 121 s on a run that slipped once, and most of its
 * clean runs were under 120. So the middle run and the fastest quarter (its mean) must both be long enough, and what is not about seconds is asked of every run
 */
export const RUNS = 8;
export function paceFaultsOf(runs: readonly Pace[], setting: 'normal' | 'easy'): string[] {
  const other = runs.flatMap((q, k) => paceFaults(q, setting, true).map((f) => `run ${k + 1}: ${f}`));
  if (runs.some((q) => q.end !== 'shrine' || q.rescues)) return other;
  const t = runs.map((q) => q.time).sort((a, b) => a - b), n = t.length, mid = (t[(n - 1) >> 1] + t[n >> 1]) / 2, k = Math.max(1, Math.round(n / 4)), fast = t.slice(0, k).reduce((a, b) => a + b, 0) / k;
  return [...(mid < PACE.least ? [`${mid.toFixed(1)} s for a quick player, the middle of ${n} runs: ${PACE.least} or more`] : []), ...(fast < PACE.least ? [`${fast.toFixed(1)} s for the fastest quarter of ${n} runs: ${PACE.least} or more`] : []), ...other];
}
/**
 * A REST THAT IS MEANT (the lead's word, 2:25 PM 12-30). STAGE-RULES, "Dead time": "No quiet stretch over about 4 s (deliberate rest before a set piece aside)"; the test knew only the first half of that rule. One row, by the
 * level, its two x's and the most it may last (s), with its reason: the stretch lies whole between the x's and is no longer than that, or it is red like any other. It still counts for the share of a level that may be quiet.
 * No level gets a row without the lead's word (handMadePace.test.ts asks for exactly these)
 */
export interface Rest { x0: number; x1: number; s: number; why: string }
export const RESTS: Readonly<Record<string, Rest>> = {
  '9-9': { x0: 14590, x1: 16120, s: 6, why: 'from the last of the three holes, the hardest gate of the level, through the room of the one who lives there (a twig under a glass, a table laid for two, the sock that gets down and comes along) to the page under the door: the quiet before the knock' },
};
/** what is wrong, in words */
export function paceFaults(q: Pace, setting: 'normal' | 'easy', /** a guardian, by its kind: none of them was ever held to two minutes, a fight is as long as it is and is not padded (the lead, 12-24). Nothing to do for 4 s is as bad there as anywhere */ guardian = false, /** a rest that is meant (RESTS) */ rest?: Rest): string[] {
  if (q.end !== 'shrine' || q.rescues) return [`the quick player's run ends ${q.end}${q.rescues ? `, lifted on ${q.rescues} times` : ''}: nothing can be read off it`];
  const idle = q.quiet.reduce((a, k) => a + (k.s > PACE.gap[setting] ? k.s : 0), 0);
  return [...(q.time < PACE.least && !guardian ? [`${q.time.toFixed(0)} s for a quick player: ${PACE.least} or more`] : []), ...q.quiet.filter((k) => k.s > PACE.quiet && !(rest && k.x0 >= rest.x0 && k.x1 <= rest.x1 && k.s <= rest.s)).map((k) => `nothing to do for ${k.s} s, from x ${k.x0} to ${k.x1} at y ${k.y} (${k.t0} s in): ${PACE.quiet} at the most`),
    ...(idle > PACE.share * q.time ? [`${idle.toFixed(0)} of its ${q.time.toFixed(0)} s with nothing to do: a fifth at the most`] : [])];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  if (arg('--time')) console.log(JSON.stringify(timeOf(arg('--stage')!, (arg('--setting') ?? 'normal') as 'normal', arg('--time') as Pace2, Number(arg('--seed') ?? 1))));
  else if (arg('--runs')) for (const s of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Array<'normal' | 'easy'>) {
    const runs = Array.from({ length: Number(arg('--runs')) }, (_, k) => paceOf(arg('--stage')!, s, k + 1)), bad = paceFaultsOf(runs, s);
    console.log(`${arg('--stage')} ${s}: ${runs.map((q) => q.time.toFixed(1)).join(' ')} s\n  ${bad.length ? `RED: ${bad.join('\n       ')}` : 'whole'}`);
  }
  else for (const s of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Array<'normal' | 'easy'>) {
    const q = paceOf(arg('--stage')!, s, Number(arg('--seed') ?? 1)), bad = paceFaults(q, s, generateAllLevels().find((l) => l.id === arg('--stage'))?.objectiveType === 'boss_lair', RESTS[arg('--stage')!]);
    console.log(`${arg('--stage')} ${s}: ${q.end}, ${q.time.toFixed(0)} s, lifted on ${q.rescues}x; quiet: ${q.quiet.slice(0, 5).map((k) => `${k.s} s at x ${k.x0}-${k.x1}`).join(', ')}\n  ${bad.length ? `RED: ${bad.join('\n       ')}` : 'whole'}`);
  }
}
