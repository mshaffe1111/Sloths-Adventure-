/**
 * ENG-RAIL's trace: one bot on one stage and seed, every frame of every roof-rail head near him (x, mood, phase, loop) beside his x, his
 * speed and his press, one JSON line a frame. Any stage by its id on the command line.
 *   FT_FRAMES=0,0 npx tsx tools/inspect/railTrace.ts --stage 3-5 --seed 32 --bot middle --setting easy > frames.jsonl
 */
import { firstTimer } from './firsttimer.ts';
import { CAST_BOTS } from './castBots.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const stage = arg('--stage')!, seed = Number(arg('--seed') ?? 1), bot = arg('--bot') ?? 'middle', setting = (arg('--setting') ?? 'easy') as 'easy' | 'normal';
const who = CAST_BOTS[bot][setting]!;
type H = { s: { x: number; y: number; phase: string; asleep: boolean; rail: { mood: string; loop: [number, number] } } };
const r = firstTimer(stage, seed, who, {
  cap: 1200, dotSetting: true,
  onFrame: (sim, b) => {
    const e = sim.e as unknown as { gameTime: number; cast: { railers?: H[] } | null };
    const p = sim.p;
    const bb = b as unknown as { t: number; meantPad: object; railSeen: unknown; pebble: unknown };
    const heads = (e.cast?.railers ?? []).filter((m) => Math.abs(m.s.x - p.x) < 1200).map((m) => ({ x: Math.round(m.s.x), y: Math.round(m.s.y), mood: m.s.rail.mood, ph: m.s.phase, loop: m.s.rail.loop }));
    console.log(JSON.stringify({ t: +bb.t.toFixed(3), x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), g: +p.grounded, meant: bb.meantPad, seen: bb.railSeen, pebble: bb.pebble ? (bb.pebble as { phase: string }).phase : null, heads }));
  },
});
console.error(JSON.stringify({ end: r.end, time: r.time, rescues: r.rescues, lives: r.harms.filter((h) => h.kind === 'life').length, stuck: r.stuck }));
