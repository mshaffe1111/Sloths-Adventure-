/**
 * The bots on a stage that names a cast (P13, 11-12): the first-timer (FT_KID / FT_ADULT) and the tier bots (child, middle, expert) in the
 * REAL engine (firsttimer.ts on realPlay.ts), over its rolls, both settings; one JSON line a run and a summary: the pass rate (the shrine
 * with the goal full), and every failure by cause (time, stranded, a sealed door, a game over), how each animal was cleared (the kit's
 * way), the traps sprung, the hits by cause. No stage is named in this file: it is handed one.
 *   npx tsx tools/inspect/castBots.ts --stage 1-3 --seeds 1-40 [--bots kid,adult,child,middle,expert] [--setting both] [--par 6] [--json]
 *     [--input fake|touch|pad] [--rows rows.jsonl]
 * --rows: every run's row, one JSON line each, written to the file (the misses traced from it; FIX-284).
 * --input: how his presses reach the engine (FIX-284): `fake` (the default, unchanged) RealPlay's FakeInput, a press held his own hold;
 * `touch` the game's InputEngine as the phone's touch layer (every press held at least MIN_TOUCH_JUMP_HOLD_MS: a flick is a full jump);
 * `pad` the InputEngine as the Pad's Jump button (a tap held PAD_HOP_MS: the short hop). firsttimer RunOptions.realInput.
 * A seed is the stage's layout variant (RealPlay -> setLayoutVariant): on a listed stage its n-th proven seed, on a test-side roll its
 * gen2 seed (tools/engine/runs/page13.py's hook in a worktree).
 */
// (a draft stage, GEN2_DRAFT=<id>, is readied before realPlay.ts builds the levels at load: tools/engine/draft.ts)
import { draftCheck } from '../engine/draft.ts';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, W1_CAP, type FirstTimer, type FTRun } from './firsttimer.ts';
import { RULES, isClimb } from './eraRoll.ts';
import { RealPlay, levelConfig } from '../../src/game/realPlay.ts';
import { picturesOf } from './pictureSkill.ts'; // (ENG-W6LIGHTS)
import { PAD_HOP_MS } from '../../src/game/padControl.ts';

type Setting = 'easy' | 'normal';
/** STAGE-RULES.md:77 "Every stage takes at least 2 minutes for a quick player, on every roll ... Climbs count 20 s short": the floor a run
 *  is held to, read from the one definition the stage rules' tools use (eraRoll.ts RULES and isClimb; c1judge.ts reads the same), never a
 *  number of this file's own (a flat 120 here held 1-4, a climb, to a run stage's floor: R-165.206, lead ruling 11-13 7:42 PM, D19) */
export const floorSeconds = (climb: boolean): number => RULES.minSeconds - (climb ? RULES.climbShort : 0);
/** a stage's floor as the rules read it: a climb (isClimb on the stage as built for the seed) or not */
export const stageFloor = (stage: string, seed = 1): number => floorSeconds(isClimb(levelConfig(stage), new RealPlay(stage, seed).stage as never));
/** a run that holds: the shrine with the goal full and no rescue, in no less than the stage's floor */
export const runHolds = (r: Pick<CastRun, 'pass' | 'time'>, floor: number): boolean => r.pass && r.time >= floor;
/** the bots, each on the settings it plays (the tier bots as tierBots.ts BOTS; the first-timer on both) */
export const CAST_BOTS: Record<string, Partial<Record<Setting, FirstTimer>>> = {
  kid: { normal: { ...FT_KID, setting: 'normal' }, easy: { ...FT_KID, setting: 'easy' } },
  adult: { normal: { ...FT_ADULT, setting: 'normal' }, easy: { ...FT_ADULT, setting: 'easy' } },
  child: { normal: FT_CHILD, easy: FT_CHILD_EASY },
  middle: { normal: FT_MIDDLE, easy: FT_MIDDLE_EASY },
  expert: { normal: FT_EXPERT },
};

/** a stuck note on a run's row: where, what the bot read, how long (s), and whether a rescue ended it (ENG-43A-BOTS, the lead 12-15:
 *  the rows kept only x and what, so a rescue's own note could not be told from the notes beside it. On 4-3, every run's 9 s petal-shelf
 *  ride (a bud lifting him off a way that runs under the shelf) was read as the rescues' cause: 33 rescued runs pinned on rooms 6 and 7,
 *  where not one fired; all 35 were room 4's) */
export interface CastStuck { x: number; what: string; dur: number; rescued?: true }
/** a run's stuck notes as its row keeps them */
export const castStuck = (stuck: FTRun['stuck']): CastStuck[] =>
  stuck.map((s) => {
    const q = s as { x: number; what?: string; dur?: number; rescued?: boolean };
    return { x: Math.round(q.x), what: String(q.what ?? ''), dur: +(q.dur ?? 0).toFixed(1), ...(q.rescued ? { rescued: true as const } : {}) };
  });
/** where a bot's rescues fired, the most first: each by his x as he was put on and why (its own note's words, or the loop that ended in
 *  it; a row without the words: the note flagged rescued, else 'no note open'). The summary's 'rescued at' line */
export function rescuePlaces(rows: readonly CastRun[]): string {
  const at = new Map<string, number>();
  for (const r of rows) {
    const flagged = r.stuck.filter((s) => s.rescued);
    (r.rescueXs ?? []).forEach((x, i) => {
      const k = `x ${x} (${(r.rescueWhat?.[i] ?? flagged[i]?.what ?? 'no note open').slice(0, 60)})`;
      at.set(k, (at.get(k) ?? 0) + 1);
    });
  }
  return [...at].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join('; ');
}

export interface CastRun {
  bot: string; setting: Setting; stage: string; seed: number; end: FTRun['end']; pass: boolean; time: number; goal: FTRun['goal'];
  rescues: number; turnBacks: number; hits: number; lives: number; hitBy: Record<string, number>; cast: FTRun['cast'] | null; stuck: CastStuck[];
  /** put back with no life lost: a priced drop's ledge or rest, a soft fall (FTRun.softFallXs: his x at each; absent: none) */
  putBacks?: number[];
  /** where each rescue put him from (his x as he was put on: FTRun.rescueXs; absent: no rescue) */
  rescueXs?: number[];
  /** why each fired, in rescueXs' order: its stuck note's words, or the loop that ended in it (FTRun.rescueWhat) */
  rescueWhat?: string[];
  /** the glow-bead's moves (FTRun.beads; absent: none) */
  beads?: FTRun['beads'];
  /** the led little ones (FTRun.leads; absent: none) */
  leads?: FTRun['leads'];
  /** the things carried to a want (FTRun.gives; absent: none) */
  gives?: FTRun['gives'];
  /** the want kit's moves (FTRun.wants; absent: none) */
  wants?: FTRun['wants'];
  /** the friends' chimney (FTRun.friends; absent: none) */
  friends?: FTRun['friends'];
  /** a tangle kind's catches (FTRun.catches; absent: none) */
  catches?: number;
  /** ENG-W6LIGHTS: his seconds inside carvings (pictureSkill.ts), NOT in `time`: the stage's clock stands while he is in one (absent: he was in none) */
  carvings?: number;
  /** where the game dropped a direction he was holding (FTRun.heldLost; `--input touch` or `pad` only; absent: nowhere). Such a run is no pass */
  heldLost?: FTRun['heldLost'];
  /** his seconds held still waiting out a sleeping roof-rail head (FTRun.railHeld; absent: none) */
  railHeld?: FTRun['railHeld'];
  /** the dark: rims gone over, and the ones not lit 1 s ahead (FTRun.dark; absent on a stage with no lit dark) */
  dark?: FTRun['dark'];
  error?: string;
}

/** how his presses reach the engine (--input): FakeInput, the touch layer, or the Pad's Jump button (FIX-284) */
export type CastInput = 'fake' | 'touch' | 'pad';
export const realInputOf = (input: CastInput): true | number | undefined => (input === 'touch' ? true : input === 'pad' ? PAD_HOP_MS : undefined);

/** `portrait`: the phone held upright (firsttimer.ts RunOptions.portrait: the view he sees ahead is an upright phone's); `taps`: on the touch
 *  layer his punches reach the engine as taps (RunOptions.taps) */
export function castRun(bot: string, setting: Setting, stage: string, seed: number, input: CastInput = 'fake', portrait = false, taps = false): CastRun {
  const who = CAST_BOTS[bot][setting]!;
  // (Dot as the phone's default setting lets her speak: Tips on Normal, Help on Easy)
  const real = realInputOf(input);
  const r = firstTimer(stage, seed, who, { cap: 1200, dotSetting: true, ...(real !== undefined ? { realInput: real, ...(taps ? { taps } : {}) } : {}), ...(portrait ? { portrait } : {}) });
  const hitBy: Record<string, number> = {};
  for (const h of r.harms) hitBy[h.cause] = (hitBy[h.cause] ?? 0) + 1;
  const goalFull = !r.goal || r.goal.got >= r.goal.need;
  return {
    bot, setting, stage, seed, end: r.end, pass: r.end === 'shrine' && goalFull && r.rescues === 0 && !r.heldLost?.length, time: r.time, goal: r.goal, rescues: r.rescues, turnBacks: r.turnBacks ?? 0,
    hits: r.harms.filter((h) => h.kind === 'hit').length, lives: r.harms.filter((h) => h.kind === 'life').length, hitBy, cast: r.cast ?? null,
    ...(r.softFallXs.length ? { putBacks: r.softFallXs } : {}),
    ...(r.catches ? { catches: r.catches } : {}),
    ...(picturesOf().length ? { carvings: +picturesOf().reduce((t, q) => t + q.seconds, 0).toFixed(1) } : {}), // (ENG-W6LIGHTS)
    ...(r.heldLost?.length ? { heldLost: r.heldLost } : {}),
    ...(r.railHeld ? { railHeld: r.railHeld } : {}),
    stuck: castStuck(r.stuck),
    ...(r.rescues ? { rescueXs: r.rescueXs, rescueWhat: r.rescueWhat } : {}),
    ...(r.dark ? { dark: r.dark } : {}),
    ...(r.beads ? { beads: r.beads } : {}),
    ...(r.leads ? { leads: r.leads } : {}),
    ...(r.gives ? { gives: r.gives } : {}),
    ...(r.wants ? { wants: r.wants } : {}),
    ...(r.friends ? { friends: r.friends } : {}),
  };
}

const range = (s: string) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const stage = arg('--stage');
  if (!stage) throw new Error('--stage <id>');
  draftCheck(levelConfig(stage));
  const bots = (arg('--bots') ?? 'kid,adult,child,middle,expert').split(',');
  const seeds = range(arg('--seeds') ?? '1-20');
  const want = arg('--setting') ?? 'both';
  const settings: Setting[] = want === 'both' ? ['normal', 'easy'] : [want as Setting];
  const par = Number(arg('--par') ?? 1);
  const input = (arg('--input') ?? 'fake') as CastInput;
  if (!['fake', 'touch', 'pad'].includes(input)) throw new Error(`--input ${input}: fake, touch or pad`);
  const rows: CastRun[] = [];
  W1_CAP.on = process.env.W1CAP === '1';
  if (process.argv.includes('--json') || par <= 1) {
    for (const bot of bots) for (const setting of settings) {
      if (!CAST_BOTS[bot]?.[setting]) continue;
      for (const seed of seeds) {
        let row: CastRun;
        try { row = castRun(bot, setting, stage, seed, input); } catch (err) {
          row = { bot, setting, stage, seed, end: 'stranded', pass: false, time: 0, goal: null, rescues: 0, turnBacks: 0, hits: 0, lives: 0, hitBy: {}, cast: null, stuck: [], error: String(err).slice(0, 200) };
        }
        if (process.argv.includes('--json')) console.log(JSON.stringify(row));
        // (c27's NO DEADLOCK check: every by-choice stand past the bank-edge float wait's cap, this row's, to stderr; W1CAP=1 only)
        if (W1_CAP.on) { console.error(`W1CAP ${JSON.stringify({ bot, setting, stage, seed, cap: W1_CAP.rows })}`); W1_CAP.rows = []; }
        rows.push(row);
      }
    }
  } else {
    const chunks = Array.from({ length: par }, (_, i) => seeds.filter((_, j) => j % par === i)).filter((c) => c.length);
    await Promise.all(chunks.map((c) => new Promise<void>((res) => {
      const ch = spawn(process.execPath, ['--import', 'tsx', process.argv[1], '--json', '--stage', stage, '--bots', bots.join(','), '--setting', want, '--input', input, '--seeds', c.join(',')], { stdio: ['ignore', 'pipe', 'inherit'] });
      let buf = '';
      ch.stdout.on('data', (b) => (buf += b));
      ch.on('close', () => { for (const l of buf.split('\n')) if (l.startsWith('{')) rows.push(JSON.parse(l)); res(); });
    })));
  }
  const rowsOut = arg('--rows');
  if (rowsOut && !process.argv.includes('--json')) (await import('node:fs')).writeFileSync(rowsOut, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  // (--proven <file>: the seeds every bot played to the shrine, the goal full, no rescue, on every setting asked, and none under STAGE-RULES'
  // 2 minutes: the candidates for a stage's proven-seed list, tools/engine/seedlist.ts --merge <file>)
  const proven = arg('--proven');
  const floor = process.argv.includes('--json') ? 0 : stageFloor(stage, seeds[0]);
  if (proven && !process.argv.includes('--json')) {
    const ok = seeds.filter((sd) => { const R = rows.filter((r) => r.seed === sd); return R.length > 0 && R.every((r) => runHolds(r, floor)); });
    (await import('node:fs')).writeFileSync(proven, JSON.stringify(ok));
    console.log(`proven: ${ok.length} of ${seeds.length} seeds (every bot passes, none under ${floor} s) -> ${proven}`);
    for (const sd of seeds.filter((x) => !ok.includes(x))) {
      const why = rows.filter((r) => r.seed === sd && !runHolds(r, floor)).map((r) => `${r.bot} ${r.setting} ${r.pass ? `${r.time} s` : r.error ? 'error' : `${r.end}${r.rescues ? ` rescued x${r.rescues}` : ''}`}`);
      console.log(`   seed ${sd} out: ${why.join('; ')}`);
    }
  }
  if (!process.argv.includes('--json')) {
    console.log(`castBots ${stage}, seeds ${arg('--seeds') ?? '1-20'}; the floor ${floor} s (STAGE-RULES.md:77${floor < RULES.minSeconds ? ': a climb, 20 s short' : ''})`);
    for (const bot of bots) for (const setting of settings) {
      const R = rows.filter((r) => r.bot === bot && r.setting === setting);
      if (!R.length) continue;
      const P = R.filter((r) => r.pass);
      const ends = new Map<string, number>();
      for (const r of R) if (!r.pass) { const k = r.error ? `error ${r.error.slice(0, 80)}` : `${r.end}${r.goal && r.goal.got < r.goal.need ? ` goal ${r.goal.got}/${r.goal.need}` : ''}${r.rescues ? ` rescued x${r.rescues}` : ''}`; ends.set(k, (ends.get(k) ?? 0) + 1); }
      const sum = (f: (r: CastRun) => number) => R.reduce((s, r) => s + f(r), 0);
      const ways = new Map<string, number>();
      for (const r of R) for (const [w, n] of Object.entries(r.cast?.cleared ?? {})) ways.set(w, (ways.get(w) ?? 0) + n);
      const hitBy = new Map<string, number>();
      for (const r of R) for (const [w, n] of Object.entries(r.hitBy)) hitBy.set(w, (hitBy.get(w) ?? 0) + n);
      const times = P.map((r) => r.time).sort((a, b) => a - b);
      console.log(`${bot.padEnd(6)} ${setting.padEnd(6)} PASS ${P.length}/${R.length}; under the floor ${P.filter((r) => !runHolds(r, floor)).length}; time median ${times.length ? times[times.length >> 1] : '-'} s (min ${times[0] ?? '-'}); hits ${sum((r) => r.hits)} lives ${sum((r) => r.lives)} (${[...hitBy].map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}); cleared ${[...ways].map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}; told of traps ${R.filter((r) => r.cast?.told).length}/${R.length}; first trap sprung ${R.filter((r) => r.cast?.firstSprung).length}/${R.length}; traps sprung ${sum((r) => r.cast?.sprung ?? 0)}/${sum((r) => r.cast?.traps ?? 0)}; turned back ${sum((r) => r.turnBacks)}; left ${sum((r) => r.cast?.left ?? 0)}`);
      // (ENG-W6LIGHTS, the lead 12-23)
      const inside = P.map((r) => r.carvings ?? 0).sort((a, b) => a - b);
      if (inside.some((q) => q)) { const whole = P.map((r) => r.time + (r.carvings ?? 0)).sort((a, b) => a - b); console.log(`        carvings not counted: ${inside[inside.length >> 1].toFixed(0)} s a run (${inside[0].toFixed(0)} to ${inside[inside.length - 1].toFixed(0)}); with them the median run is ${whole[whole.length >> 1].toFixed(0)} s, the shortest ${whole[0].toFixed(0)} s`); }
      for (const [k, v] of [...ends].sort((a, b) => b[1] - a[1])) console.log(`        fail ${v}: ${k}  (seeds ${R.filter((r) => !r.pass && (r.error ? `error ${r.error.slice(0, 80)}` : `${r.end}${r.goal && r.goal.got < r.goal.need ? ` goal ${r.goal.got}/${r.goal.need}` : ''}${r.rescues ? ` rescued x${r.rescues}` : ''}`) === k).map((r) => r.seed).join(',')})`);
      const places = rescuePlaces(R);
      if (places) console.log(`        rescued at: ${places}`);
      const held = R.flatMap((r) => (r.heldLost ?? []).map((h) => `seed ${r.seed} x ${h.x} at ${h.t} s, ${h.frames} frames`));
      if (held.length) console.log(`        A HELD THUMB DROPPED BY THE GAME ${held.length} times: ${held.slice(0, 6).join('; ')}${held.length > 6 ? ' ...' : ''}`);
    }
  }
}
