/**
 * THE BAR'S TOY ROW (ENG-34A; a test HARNESS: tools/engine/generalitycheck.ts exempts *Harness.ts; it names a toy id, so it may not be
 * engine code). A hand-made direct level (direct/lay.ts) that is no stage of the game, on a stage TEMPO (the ONE CLOCK), with each of the
 * bar's rows (barRows.ts) once or twice, both settings:
 *
 *   A 'the ledge'   the start floor and a LISTENING LEDGE on it (phrase.ts): its phrase (one bar) starts on the first ONE after he steps
 *                   off it; a small soft pool just past it (a splash in the phrase puts him back on the ledge), then a long walk on; the
 *                   pool is named on the ledge's row as its INTENDED put-back (`putBack`, phraseCheck.ts; the lead, 9:43 PM 12-08);
 *   B 'the lianas'  two lianas over SOFT water, each at the proven placement (165 px out over the water from the floor he leaps from,
 *                   410 px long, its foot at that floor's height): a missed catch costs nothing, so the let-go is what is judged;
 *   C 'the drips'   a floor under two drips on the bar (pods with no vine), half a period apart: he waits short of one that would catch
 *                   him and goes when it has fallen;
 *   D 'the caps'    three LIT CAPS over soft water, on the bar (beat pads that keep it, Pad.bar): they go dark together on a beat;
 *   E 'home'        the far floor and the exit.
 *
 * `pit`: the soft-fall row (the lead's ruling: on Easy a soft fall during a phrase puts him back on its ledge): the same toy with no water,
 * so a gap is a pit and a fall in it is Easy's soft fall.
 * Read by src/game/barRows.test.ts (the rows, the phrase on the real engine) and tools/inspect/barBots.ts (the bots), through withBarToy.
 */
import { DIRECT_LEVELS } from './registry.ts';
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { cfg as toyCfg } from '../gen2/toyWorld.ts';
import { withFixtureConfig } from '../realPlay.ts';
import type { ClockDef } from '../stageKit.types.ts';
import type { TempoSpec } from '../tempo.ts';
import type { LevelConfig } from '../types.ts';

// (3-94 is the gait toy's, 3-95 the frog line's, 3-96 the thread's, 3-97 the root's: this row keeps its own id)
export const BAR_TOY = '3-93';
export const barCfg: LevelConfig = { ...toyCfg(BAR_TOY, 'sprint'), unlocked: true };

/** the toy's tempo: the court's (2-9.md), a liana's swing a bar of four, Easy the liana's own bar (TIMED.period 3.3 s) */
export const BAR_TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
const B = BAR_TEMPO.bar / BAR_TEMPO.beats;
/** a beat's clock: phases in whole beats on Normal, Easy the tempo's own stretch */
const onBar = (id: string, beats: Array<[ClockDef['phases'][number]['name'], number]>, offset = 0): ClockDef =>
  ({ id, phases: beats.map(([name, n]) => ({ name, seconds: n * B })) as unknown as ClockDef['phases'], offset: offset * B, easyStretch: BAR_TEMPO.easyStretch });
/** the drips' beat: two bars, three beats of creak (over POD.tellMin), two of fall and burst, three quiet */
export const DRIP_CLOCK = onBar('toy-drip', [['off', 3], ['warn', 3], ['on', 2]]);
/** the caps' beat: two bars, lit five beats, a shiver of two, dark one */
export const CAP_CLOCK = onBar('toy-cap', [['off', 5], ['warn', 2], ['on', 1]]);

/** the floors' top, the water's surface, the world */
export const BAR = {
  floor: 770, water: 820, width: 8200, height: 1000, spawn: 150,
  /** the listening ledge, and the small pool just past it (soft water; a pit in the `pit` row) that its phrase's tests fall into */
  ledge: { id: 'start', x0: 300, x1: 620, bars: 1 },
  pool: { x0: 1000, x1: 1080 },
  /** the liana's proven placement: out over the water from the floor's end, its length, and the water beyond it to the next floor */
  liana: { out: 165, len: 410, beyond: 285 },
  /** where each liana stretch's near floor ends (x): past where any phrase from the ledge can still be playing at a full run (a ONE up
   *  to a bar after he steps off, then its one bar: 6.6 s on Easy, 1,880 px), for a splash in a phrase puts him back on its ledge
   *  (engine.ts splashToLedge), and the rows past the phrase are proven on their own */
  edges: [2700, 3700],
  drips: [4800, 5400],
  caps: { x: 6200, w: 130, gap: 70, n: 3, drop: 34 },
  exit: 7900,
} as const;

export interface BarToyOpts {
  /** the soft-fall row: no water, so every gap is a pit */
  pit?: boolean;
  /** what a drip costs (default: a heart on Normal, a knock on Easy: podfall.ts) */
  cost?: 'knock' | 'heart';
}

/** the toy on a setting */
export function barToyLayout(setting: Setting, o: BarToyOpts = {}): DirectLayout {
  const { floor: y, liana: L } = BAR;
  const lianaAt = (edge: number) => ({ x: edge + L.out, top: y - L.len, bottom: y });
  const farOf = (edge: number) => edge + L.out + L.beyond;
  const [e1, e2] = BAR.edges;
  const capsX = Array.from({ length: BAR.caps.n }, (_, i) => BAR.caps.x + i * (BAR.caps.w + BAR.caps.gap));
  const capsEnd = capsX[capsX.length - 1] + BAR.caps.w;
  const capsFrom = BAR.caps.x - BAR.caps.gap, capsTo = capsEnd + BAR.caps.gap;
  const soft = (x0: number, x1: number, back: number) => (o.pit ? [] : [{ x0, x1, back: { x: back, floor: y } }]);
  const cost = o.cost ?? (setting === 'easy' ? 'knock' : 'heart');
  return {
    width: BAR.width, height: BAR.height, spawn: { x: BAR.spawn, floor: y }, exit: { x: BAR.exit, floor: y },
    ...(o.pit ? {} : { waterY: BAR.water }), tempo: BAR_TEMPO, clocks: [DRIP_CLOCK, CAP_CLOCK],
    beats: [
      {
        name: 'A the ledge', x0: 0, x1: 2600, floors: [{ x0: 0, x1: BAR.pool.x0, y }, { x0: BAR.pool.x1, x1: e1, y }], ledges: [{ ...BAR.ledge, floor: y, putBack: [{ x0: BAR.pool.x0, x1: BAR.pool.x1 }] }],
        softWater: soft(BAR.pool.x0, BAR.pool.x1, BAR.pool.x0 - 120),
      },
      {
        name: 'B the lianas', x0: 2600, x1: 4500,
        floors: [{ x0: farOf(e1), x1: e2, y }, { x0: farOf(e2), x1: BAR.caps.x - BAR.caps.gap, y }],
        lianas: [lianaAt(e1), lianaAt(e2)],
        softWater: [...soft(e1, farOf(e1), e1 - 120), ...soft(e2, farOf(e2), e2 - 120)],
      },
      { name: 'C the drips', x0: 4500, x1: 5800, drips: BAR.drips.map((x, i) => ({ x, top: y - 360, land: y, clock: DRIP_CLOCK.id, ...(i ? { shift: 4 * B } : {}), cost })) },
      {
        name: 'D the caps', x0: 5800, x1: 7000,
        caps: capsX.map((x) => ({ x, y: y + BAR.caps.drop, w: BAR.caps.w, clock: CAP_CLOCK.id })),
        floors: [{ x0: capsTo, x1: BAR.width, y }],
        softWater: soft(capsFrom, capsTo, capsFrom - 120),
      },
      { name: 'E home', x0: 7000, x1: BAR.width },
    ],
  };
}
export const barLevel = (o: BarToyOpts = {}): DirectLevel => ({ id: BAR_TOY, layouts: [{ normal: barToyLayout('normal', o), easy: barToyLayout('easy', o) }] });

/** `fn` with the toy listed as a direct level under its id (the loader's own path), its config found by id; taken off after */
export function withBarToy<T>(fn: () => T, level: DirectLevel = barLevel()): T {
  if (DIRECT_LEVELS[BAR_TOY]) throw new Error(`withBarToy: ${BAR_TOY} is already a direct level`);
  DIRECT_LEVELS[BAR_TOY] = level;
  try { return withFixtureConfig(barCfg, fn); } finally { delete DIRECT_LEVELS[BAR_TOY]; }
}
