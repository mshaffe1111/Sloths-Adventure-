/**
 * Stage quality: how long a stage takes (by the time model in stageTime.ts: a MODEL of a first-time player, not a playtest), the two-lane forks,
 * the variety and spacing of the pieces, the platform styles and the shape of the generator itself (deterministic, quick).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generateAllLevels } from './worldsData.ts';
import { buildStage, builtOnGen2, generateStage, setBuildRepeatForTest, setLayoutVariant } from './stageGenerator.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { checkLanes, validateAsJudged, validateStage } from './levelCheck.ts';
import { measureStage } from './stageMetrics.ts';
import { isGen2Stage } from './gen2/game.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { STAGE_PLAN, type StageSpec } from './stagePlan.ts';
import { gen2Model } from './gen2/pipeline.ts';
import { fastFloor, FLOOR_FAST, FLOOR_TYPICAL, MODEL_FAST, MODEL_TYPICAL, modelStage, targetSeconds } from './stageTime.ts';
import { asPlayed } from './extraStages.ts';
import { modelPlayed } from './climbTime.ts';
import { RIDDLE_QUICK, RIDDLES } from '../../tools/inspect/riddles.ts';

const levels = generateAllLevels().filter((l) => l.objectiveType !== 'boss_lair');
const horizontal = levels.filter((l) => l.objectiveType !== 'ascent');
const ascents = levels.filter((l) => l.objectiveType === 'ascent');
/**
 * the old generator's stages (its forks, corridors, flag spacing and platform styles): the new generator's (gen2/game.ts: 5-7, 5-9, World 6)
 * are built from sections instead, and held to STAGE-RULES by src/game/gen2's tests and the inspector
 */
// (the old generator's stages: builtOnGen2, the one definition; 1-1 rolls on gen2 and its own tests judge it)
// (nor a direct level, direct/registry.ts: one hand-made file, no generator: its forks, flags and looks are its file's, and its own bar
//  is directLevel32.test.ts)
const oldGen = horizontal.filter((l) => !builtOnGen2(l) && !DIRECT_LEVELS[l.id]);

/** a fixed spread of layout variants (null is the designed layout) */
const VARIANTS = [null, 371001, 664213];

function stage(l: (typeof levels)[number], variant: number | null): GeneratedStage {
  setLayoutVariant(variant);
  try { return generateStage(l); } finally { setLayoutVariant(null); }
}

/**
 * THE OLD GENERATOR'S FORK POPULATION, FIXED (the lead's rulings 6:55 and 7:04 PM 12-09, REL-0109): the horizontal stages the old
 * generator laid as of 0.10.7 (main bdd0b7720: this file's `oldGen` there, 31 ids), each built through the old generator as it was laid
 * then. The fork mix measures the generator (stageForks.ts planFork), so a level leaving for a direct file must not move it either way
 * (3-5 leaving took away one ordinary lone fork: 5 of 9 reversed), and an id whose row changed when it went direct (3-4: an ascent
 * then) adds no stage the old generator never laid. A listed id that is now a direct level (direct/registry.ts) has its file set aside
 * for that one synchronous build only.
 */
const FORK_POP_0107 = ['2-8', '3-5', '3-6', '3-7', '3-8', '3-9', '4-2', '4-4', '4-5', '4-7', '4-8', '4-9', '5-1', '5-2', '5-3', '5-4', '5-5', '5-6', '8-4',
  '9-1', '9-3', '9-4', '9-5', '9-6', '9-8', '9-9', '10-1', '10-3', '10-6', '10-7', '10-9'];
/**
 * THE ROWS THAT CHANGED GOING DIRECT, AS THEY WERE AT 0.10.7 (ENG-TESTS, the lead 12-11): copied from main bdd0b7720
 * src/game/stagePlan.ts:100-102 (World 3's rows 6-8). Going direct, 3-6 dropped its count to 2, 3-7 became a sprint ('The Hidden Door')
 * and 3-8 a sprint ('Throw the Light'); the fork population must still be "each built through the old generator as it was laid then",
 * so oldStage puts the row back for its one synchronous build. Any other id builds from its row as it stands
 */
const ROWS_0107: Record<string, StageSpec> = {
  '3-6': { type: 'relic_hunt', name: "Grandma's Things", desc: "Dot hid Grandma's things in the ferns. Find {n} of them.", goal: 5 },
  '3-7': { type: 'relic_hunt', name: 'Which Fern?', desc: 'All ferns look alike. Find {n} more of Grandma\'s things.', goal: 6 },
  '3-8': { type: 'vine_runner', name: 'Thorn Vine Swing', desc: 'Swing past the thorn vines without touching the thorns.', goal: undefined },
  // (DIRECT-45, 12-17: 4-5 went direct as an ascent ('Together'); at 0.10.7 it was this stealth row, main bdd0b7720 stagePlan.ts World 4 row 5)
  '4-5': { type: 'stealth', name: "The Sovereign's Dive", desc: 'The Sky Sovereign is hunting. Stay under cover.', goal: undefined },
  // (DIRECT-56, 12-22: 5-6 went direct as a sprint ('No Tea, Thank You'); at 0.10.7 it was this row)
  '5-6': { type: 'relic_hunt', name: 'Where She Ran', desc: 'She got away from them here, for one night. Follow where she ran.', goal: undefined },
};
// (an id whose row changed type going direct (4-5: a stealth stage then, an ascent now) is found among every stage, and built from its
//  0.10.7 row below (ROWS_0107); a missing id throws)
const forkPop = FORK_POP_0107.map((id) => {
  const l = (ROWS_0107[id] ? levels : horizontal).find((q) => q.id === id);
  if (!l) throw new Error(`the fork population's ${id} is no stage`);
  return l;
});

function oldStage(l: (typeof levels)[number], variant: number | null): GeneratedStage {
  const direct = DIRECT_LEVELS as Record<string, (typeof DIRECT_LEVELS)[string]>;
  const own = direct[l.id];
  if (own) delete direct[l.id];
  // (its row as at 0.10.7, put back in the plan for this build only: the config and the stage both read it)
  const row = ROWS_0107[l.id];
  const plan = STAGE_PLAN[l.worldIndex];
  const was = row ? plan[l.miniIndex - 1] : undefined;
  if (row) plan[l.miniIndex - 1] = row;
  try {
    const cfg = row ? generateAllLevels().find((q) => q.id === l.id)! : l;
    return stage(cfg, variant);
  } finally {
    if (own) direct[l.id] = own;
    if (row) plan[l.miniIndex - 1] = was!;
  }
}

// ---- time ----------------------------------------------------------------------------------------------------------------------------

/**
 * the model walks from the start to the door. A direct level whose plan goes UP without being a climb goes out and comes home, its door over its start (6-4, DIRECT-64's find): the
 * model reads a few steps of it. No level leaves the test for that: such a one is PLAYED, by the typical bot and by the quick one, and held to the same seconds
 */
const outAndHome = (l: (typeof levels)[number]): boolean => !!DIRECT_LEVELS[l.id] && l.travel === 'up' && l.objectiveType !== 'ascent';
/**
 * and it knows a floor, a hop, a climb and an animal: of a stone that answers, a head he rides, a carving, a friend's floor it knows nothing (it read 7-8 as 16 s, and 7-1 as none at all).
 * From World 7 on every level laid by hand is PLAYED too, in its own place, by the bots or its owner's hand (tools/inspect/wayPace.ts timeOf, wayHands.ts), and held to the same seconds
 */
const isPlayed = (l: (typeof levels)[number]): boolean => outAndHome(l) || byHand(l);
const byHand = (l: (typeof levels)[number]): boolean => !!DIRECT_LEVELS[l.id] && l.worldIndex >= 7;
const PLAYED = new Map<string, number>();
/** in a process of its own: the bots bring a page with them (headlessDom.ts), and with a page the level list hands this file other stages */
function playedSeconds(id: string, bot: 'middle' | 'expert'): number {
  const had = PLAYED.get(`${id} ${bot}`), t = had ?? played(id, bot);
  PLAYED.set(`${id} ${bot}`, t);
  return t;
}
function played(id: string, bot: 'middle' | 'expert'): number {
  if (byHand(levels.find((l) => l.id === id)!)) {
    const r = spawnSync(process.execPath, ['--import', 'tsx', fileURLToPath(new URL('../../tools/inspect/wayPace.ts', import.meta.url)), '--stage', id, '--time', bot === 'expert' ? 'quick' : 'typical'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const row = r.stdout.split('\n').find((l) => l.startsWith('{')), q = row ? (JSON.parse(row) as { out: boolean; time: number }) : undefined;
    return q?.out ? q.time : NaN;
  }
  const r = spawnSync(process.execPath, ['--import', 'tsx', fileURLToPath(new URL('../../tools/inspect/castBots.ts', import.meta.url)), '--stage', id, '--bots', bot, '--setting', 'normal', '--seeds', '1', '--input', 'touch', '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const row = r.stdout.split('\n').find((l) => l.startsWith('{')), q = row ? (JSON.parse(row) as { end: string; rescues: number; time: number }) : undefined;
  return q?.end === 'shrine' && !q.rescues ? q.time : NaN;
}

test('every ordinary stage takes the typical player at least 125 s and the quick player at least 95 s (all 100 stages, several layouts)', () => {
  const bad: string[] = [];
  for (const l of levels) {
    if (isPlayed(l)) {
      const t = playedSeconds(l.id, 'middle'), f = playedSeconds(l.id, 'expert');
      if (!(t >= FLOOR_TYPICAL)) bad.push(`${l.id} played: typical ${t.toFixed(0)} s`);
      if (!(f >= (l.id in RIDDLES ? RIDDLE_QUICK /* (a level of riddles: tools/inspect/riddles.ts) */ : FLOOR_FAST))) bad.push(`${l.id} played: fast ${f.toFixed(0)} s`);
      continue;
    }
    for (const v of VARIANTS) {
      const s = stage(l, v);
      const t = modelStage(s, MODEL_TYPICAL).total;
      const f = modelStage(s, MODEL_FAST).total;
      if (t < FLOOR_TYPICAL) bad.push(`${l.id}@${v}: typical ${t.toFixed(0)} s`);
      if (f < FLOOR_FAST) bad.push(`${l.id}@${v}: fast ${f.toFixed(0)} s`);
    }
  }
  assert.deepEqual(bad, []);
});

/** a stage's typical seconds and its builder (each generator's own time model: a gen2 stage's lianas cost a self-swinging swing's time,
 *  gen2Model, as its length loop reads it) */
type Timed = { gen2: boolean; t: number };
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
/**
 * The growth check, like with like (the lead's ruling, 11-13 5:03 PM ET; D40). A stage's length comes from its own builder's target:
 * gen2 lays to STAGE-RULES.md:77's quick floor, the old generator to its linear World 1 -> World 10 target (stageTime.ts:96), so a step
 * across builders measures the move to gen2, not pacing, and lengthening an old stage to pass it would patch what gen2 replaces (D40).
 * Two worlds of one builder (all gen2 or all old) compare their medians, as before; two of different kinds, or two mixes (INT-11), compare each
 * builder's own stages where both worlds hold 3 or more of them (one or two stages are a stage, not a world). At each step a world may
 * be shorter than the one before by at most 6 s. `worlds[0]` is World 1. Returns the breaks.
 *
 * A FRAGMENT (the lead's ruling 12-04, ENG-REDS red 7b): a builder that holds one or two stages of a world is a stage, not a world, so
 * it does not make that world a mix: the world is its other builder's, read WHOLE (the fragment's stages counted in its median). So two
 * worlds of one builder but for a fragment compare their whole medians (World 3 with 3-1 on the level maker against an all-old World
 * 4), where the old read took the fragment's stages out and judged what was left (a median of 8 against a median of 9). A world with 3
 * or more of each builder is a mix and reads like with like, as before. The 6 s line is the same on every read. `say` gets both reads
 * of every step (the judged one marked), so a step that moved from one read to the other is seen in the log.
 */
function growthBreaks(worlds: Timed[][], say?: (line: string) => void): string[] {
  const n = (w: Timed[], g: boolean) => w.filter((q) => q.gen2 === g).length;
  const kind = (w: Timed[]) => (n(w, false) < 3 && n(w, true) >= 1 ? 'gen2' : n(w, true) < 3 && n(w, false) >= 1 ? 'old' : 'mix');
  const med = (w: Timed[]) => (w.length ? median(w.map((q) => q.t)) : NaN);
  const out: string[] = [];
  for (let i = 1; i < worlds.length; i++) {
    const [a, b] = [worlds[i - 1], worlds[i]];
    // (two mixes read like with like too, by builder: a mix's median across builders measures how many of its stages moved to gen2, not
    //  pacing. The lead's ruling 11-15 5:19 PM ET (INT-11), the 11-13 like-with-like ruling applied to mixed worlds; World 1 and World 2
    //  both became mixes when 2-1 and 2-2 moved to gen2)
    const whole = kind(a) === kind(b) && kind(a) !== 'mix';
    const reads: Array<[string, Timed[], Timed[]]> = whole
      ? [['', a, b]]
      : ([[' (gen2 stages)', true], [' (old-builder stages)', false]] as const)
          .map(([what, g]): [string, Timed[], Timed[]] => [what, a.filter((q) => q.gen2 === g), b.filter((q) => q.gen2 === g)])
          .filter(([, x, y]) => x.length >= 3 && y.length >= 3);
    for (const [what, x, y] of reads) {
      if (median(y.map((q) => q.t)) < median(x.map((q) => q.t)) - 6) out.push(`World ${i + 1} is shorter than World ${i}${what}`);
    }
    say?.(`GROWTH World ${i} -> ${i + 1} (${kind(a)} ${n(a, true)}g+${n(a, false)}o -> ${kind(b)} ${n(b, true)}g+${n(b, false)}o): whole ${med(a).toFixed(1)} -> ${med(b).toFixed(1)}${whole ? ' JUDGED' : ''}`
      + ([[' gen2', true], [' old', false]] as const).map(([what, g]) => {
        const [x, y] = [a.filter((q) => q.gen2 === g), b.filter((q) => q.gen2 === g)];
        return `;${what} ${med(x).toFixed(1)} (${x.length}) -> ${med(y).toFixed(1)} (${y.length})${!whole && x.length >= 3 && y.length >= 3 ? ' JUDGED' : ''}`;
      }).join('') + `; line: at most 6 s shorter`);
  }
  return out;
}

/**
 * Every world's stages AS PLAYED (ENG-GROW, the lead's ruling B, 12-09): each stage built through the game's own build in a browser's
 * order (extraStages.ts asPlayed: a direct level, a hand-built one, World 2's, gen2, Dot's and Meeca's stages, the old builder only where
 * the game uses it), the extra stages in their worlds, the designed layout, each timed by its own builder's model (gen2Model for a gen2
 * stage; climbTime.ts modelPlayed for the rest: a laid climb along its route, any other by modelStage). Until 12-09 this read every
 * hand-built stage (3-5..3-9, Worlds 4 and 5's, 2-8, 6-8, 7-4, 8-4) through the old builder, which the game has not played for them
 * since 10-24: World 4's red there was the read, not the game.
 */
let playedCache: Array<Array<Timed & { id: string }>> | null = null;
function playedWorlds(): Array<Array<Timed & { id: string }>> {
  return (playedCache ??= asPlayed(() => {
    const all = generateAllLevels().filter((l) => l.objectiveType !== 'boss_lair' && !l.secret);
    return Array.from({ length: 10 }, (_, i) => all.filter((l) => l.worldIndex === i + 1).map((l) => {
      const st = stage(l, null);
      return builtOnGen2(l) ? { id: l.id, gen2: true, t: gen2Model(st, MODEL_TYPICAL) } : { id: l.id, gen2: false, t: isPlayed(l) ? playedSeconds(l.id, 'middle') : modelPlayed(st, MODEL_TYPICAL) };
    }));
  }));
}

test('the stages AS PLAYED grow from about two and a quarter minutes in World 1 to about four in World 10, and none runs past five', () => {
  const worlds = playedWorlds();
  for (const [i, w] of worlds.entries()) console.log(`PLAYED World ${i + 1}: ${w.map((q) => `${q.id} ${q.t.toFixed(1)}${q.gen2 ? ' gen2' : ''}`).join(' | ')}`);
  // (every stage timed: a stage the model cannot time is a failure, never a stage left out)
  assert.deepEqual(worlds.flat().filter((q) => !Number.isFinite(q.t) || q.t <= 0).map((q) => q.id), [], 'a played stage the model cannot time');
  const med = (w: number) => median(worlds[w - 1].map((q) => q.t));
  const m1 = med(1);
  const m10 = med(10);
  // (World 1's floor stays; its old 175 s cap was the old generator's own target, TYPICAL_W1 = 135, stageTime.ts:84, not a rule of
  //  Matt's: his is STAGE-RULES.md:77, at least 2 minutes for a quick player on every roll, "5+ minutes is fine". So World 1 is capped
  //  only by World 10, the game still growing (the lead's ruling, 11-13 4:49 PM ET; FIX-INT PUSHBACK.md))
  assert.ok(m1 >= 135, `World 1 median ${m1.toFixed(0)} s`);
  assert.ok(m10 >= 215 && m10 <= 255, `World 10 median ${m10.toFixed(0)} s`);
  assert.ok(m1 <= m10, `World 1 median ${m1.toFixed(0)} s is past World 10's ${m10.toFixed(0)} s`);
  // (RETIRED 12-19, Matt's ruling 1:08 PM ET via the lead: "ship 4-5 and 4-6 as they are"; the line "each world plays longer than the
  //  last" (growthBreaks on the stages as played, the lead's own from November, never Matt's) is dropped: with 4-5 and 4-6 World 4's
  //  median as played is 148 s against World 3's 173 s. Every other line here and the 2-minute floor stand as they were; REL-45)
  for (const q of worlds[9]) assert.ok(q.t <= 300, `${q.id} runs past five minutes`);
});

// (RETIRED 12-19 with the line it planted, Matt's ruling 1:08 PM ET: 'the growth check on the played stages fails a played World 4
//  shortened in the read' proved the as-played growth line above on the real stages; that line is dropped, so is its plant. growthBreaks
//  and its own rows below stand as they were; REL-45)

test('two mixed worlds read like with like: a mix of short old stages after a mix of long gen2 ones passes; its gen2 stages 7 s shorter fail (planted)', () => {
  const T = (gen2: boolean, ts: number[]): Timed[] => ts.map((t) => ({ gen2, t }));
  // (World 1 tonight: eight gen2 stages and two old; World 2: two gen2 and eight old, the old ones on their own shorter target)
  const w1 = [...T(true, [180, 213, 240, 213, 261, 250, 260, 255]), ...T(false, [150, 160])];
  const w2 = [...T(true, [240, 245]), ...T(false, [150, 152, 155, 158, 160, 162, 165, 170])];
  assert.deepEqual(growthBreaks([w1, w2]), [], 'a raw median across builders is not read');
  const g1 = median(w1.filter((q) => q.gen2).map((q) => q.t));
  assert.deepEqual(growthBreaks([w1, [...T(true, Array(3).fill(g1 - 7)), ...T(false, [150, 155, 160])]]), ['World 2 is shorter than World 1 (gen2 stages)']);
});

test('the growth check reads like with like: a gen2 World 2 shorter than World 1 by 7 s fails, an old-builder World 2 is read against World 1\'s old stages (planted)', () => {
  const T = (gen2: boolean, ts: number[]): Timed[] => ts.map((t) => ({ gen2, t }));
  // (World 1 as it is tonight: 1-1..1-5 on gen2, 1-6..1-9 on the old generator)
  const w1 = [...T(true, [180, 213, 240, 213, 261]), ...T(false, [147, 152, 152, 159])];
  const g1 = median(w1.filter((q) => q.gen2).map((q) => q.t));
  assert.deepEqual(growthBreaks([w1, T(true, Array(9).fill(g1 - 7))]), ['World 2 is shorter than World 1 (gen2 stages)']);
  assert.deepEqual(growthBreaks([w1, T(true, Array(9).fill(g1 - 6))]), []);
  // (a gen2 World 2 shorter than World 1's whole median by 7 s fails too: it is read against World 1's gen2 stages)
  assert.deepEqual(growthBreaks([w1, T(true, Array(9).fill(median(w1.map((q) => q.t)) - 7))]), ['World 2 is shorter than World 1 (gen2 stages)']);
  // (an old World 2, tonight's: against World 1's old stages, never its gen2 ones; 7 s under them fails)
  const old2 = T(false, [157, 157, 165, 159, 155, 156, 165, 165, 194]);
  assert.deepEqual(growthBreaks([w1, old2]), []);
  assert.deepEqual(growthBreaks([w1, T(false, Array(9).fill(median(w1.filter((q) => !q.gen2).map((q) => q.t)) - 7))]), ['World 2 is shorter than World 1 (old-builder stages)']);
  // (two worlds of one kind compare their medians whole, as before)
  assert.deepEqual(growthBreaks([T(false, [170, 172, 174]), T(false, [160, 165, 166])]), ['World 2 is shorter than World 1']);
});

test('a fragment is a stage, not a world: an old world with one or two gen2 stages reads WHOLE against an old world, on the same 6 s line; with three it is a mix again (planted)', () => {
  const T = (gen2: boolean, ts: number[]): Timed[] => ts.map((t) => ({ gen2, t }));
  // (World 3 on 12-04: 3-1 on the level maker, eight old-builder stages; World 4 all old)
  const w3 = [...T(true, [167]), ...T(false, [173, 161, 165, 180, 181, 193, 161, 195])];
  const whole3 = median(w3.map((q) => q.t));
  assert.equal(whole3, 173);
  assert.deepEqual(growthBreaks([w3, T(false, Array(9).fill(whole3 - 6))]), [], 'six seconds under the whole world: inside the line');
  assert.deepEqual(growthBreaks([w3, T(false, Array(9).fill(whole3 - 7))]), ['World 2 is shorter than World 1'], 'seven under: a break, read whole');
  // (two gen2 stages: still a fragment, the same read; the fragment before or after)
  const w3b = [...T(true, [167, 168]), ...T(false, [173, 161, 165, 180, 181, 193, 195])];
  assert.deepEqual(growthBreaks([w3b, T(false, Array(9).fill(median(w3b.map((q) => q.t)) - 7))]), ['World 2 is shorter than World 1']);
  assert.deepEqual(growthBreaks([T(false, Array(9).fill(whole3 + 7)), w3]), ['World 2 is shorter than World 1']);
  // (three gen2 stages are a world's worth: a mix, read by builder as before: the old stages 7 s under World 1's old stages break by name,
  //  and a whole median that hides it does not pass)
  const mix = [...T(true, [300, 300, 300]), ...T(false, [160, 160, 160, 160, 160, 160])];
  assert.deepEqual(growthBreaks([T(false, Array(9).fill(167)), mix]), ['World 2 is shorter than World 1 (old-builder stages)']);
  // (a fragment on each side of DIFFERENT builders is two different worlds: nothing is read across builders, INT-11)
  assert.deepEqual(growthBreaks([[...T(true, Array(8).fill(250)), ...T(false, [150, 160])], [...T(true, [240, 245]), ...T(false, Array(8).fill(160))]]), []);
});

test('the generator lands near the seconds the level list asks for (not far under it, not far over it)', () => {
  for (const l of levels) {
    const tgt = targetSeconds(l.worldIndex, l.miniIndex, l.objectiveType);
    const t = modelStage(buildStage(l, 0), MODEL_TYPICAL).total;
    assert.ok(t >= tgt * 0.9, `${l.id}: ${t.toFixed(0)} s against ${tgt} s asked`);
    assert.ok(t <= tgt * 1.3, `${l.id}: ${t.toFixed(0)} s against ${tgt} s asked`);
    assert.ok(modelStage(buildStage(l, 0), MODEL_FAST).total >= Math.min(fastFloor(l.worldIndex, l.miniIndex, l.objectiveType), FLOOR_FAST + 10) - 1, `${l.id} is too quick for the quick player`);
  }
});

test('ascents take at least two minutes and ten seconds from World 1 on, and every ascent in every layout has a route up', () => {
  for (const l of ascents) {
    for (const v of [null, 11, 222, 3333, 44444, 555555]) {
      const s = stage(l, v);
      const res = validateStage(s);
      assert.equal(res.ok, true, `${l.id}@${v}: ${res.errors.slice(0, 3).join('; ')}`);
      const t = byHand(l) ? playedSeconds(l.id, 'middle') : modelStage(s, MODEL_TYPICAL).total;
      assert.ok(t >= 130, `${l.id}@${v}: climbs in ${t.toFixed(0)} s`);
    }
  }
});

// ---- two-lane forks ------------------------------------------------------------------------------------------------------------------

test('every ordinary stage has one to three forks, apart from each other, and not in the opening or the final approach', () => {
  for (const l of oldGen) {
    for (const v of VARIANTS) {
      const s = stage(l, v);
      const lanes = s.lanes ?? [];
      assert.ok(lanes.length >= 1 && lanes.length <= 3, `${l.id}@${v}: ${lanes.length} forks`);
      let prev = s.spawnX + 1000;
      for (const f of lanes) {
        assert.ok(f.x0 >= s.spawnX + 1000, `${l.id}@${v}: a fork in the opening`);
        assert.ok(f.x1 <= s.exitTotemX - 1200, `${l.id}@${v}: a fork in the final approach`);
        assert.ok(f.x0 - prev >= 600, `${l.id}@${v}: forks side by side`);
        prev = f.x1;
        const span = f.x1 - f.x0;
        assert.ok(span >= 900 - 30 && span <= 1500 + 60, `${l.id}@${v}: a fork of ${span.toFixed(0)} px`);
      }
    }
  }
});

test('both lanes of every fork can be crossed on their own, and the lanes differ by at least six seconds', () => {
  for (const l of horizontal) {
    for (const v of VARIANTS) {
      const s = stage(l, v);
      assert.deepEqual(checkLanes(s), [], `${l.id}@${v}`);
      for (const f of modelStage(s, MODEL_TYPICAL).forks) assert.ok(f.delta >= 6, `${l.id}@${v}: fork ${f.id} differs by ${f.delta.toFixed(1)} s`);
    }
  }
});

/**
 * SOME FORKS RUN THE OTHER WAY ROUND, and both ways are there in number (the lead's rulings 12-05, ENG-31FIX).
 * Until 12-05 this also asked that "most forks are the ordinary way round", a strict majority counted over the odd stages. That count
 * measured the SET, not the generator: the old builder's stages leave this population one level at a time (Matt 12-04: each level moves
 * to the level maker or a direct file, and those carry no `lanes` at all), and with hand-built 3-1 gone it stood at 21 to 21.
 * THE GLOBAL STRICT MAJORITY IS GONE. What holds, and is this test's title:
 *   - `reversed >= 8` over the odd stages, unchanged, and the same floor the other way, `ordinary >= 8`;
 *   - a CEILING: of every fork on every old-generator stage's designed layout, at most 60% are reversed (36 of 71, 51%, today);
 *   - over every horizontal old-generator stage and every layout variant this file loops, the builds with exactly ONE fork: it is
 *     reversed on at most half of them (stageForks.ts planFork: a lone fork is reversed 3 times in 10).
 * NOT asserted, and why: "a stage's forks alternate, starting ordinary". planFork alternates by (index + tries), and each retry of a
 * fork shifts it (stageGenerator.ts layFork: `planFork(gen, index + tries, nForks)`), so the built stage does not show it: 32 of the
 * 81 builds with 2 or more forks are off it (9-5's designed layout runs reversed, reversed, reversed). Making a retry keep its parity
 * would move the old builder's stages and patch what is being replaced. The count is PRINTED on every run with the old population's.
 * A known fault of the old generator, named and left: the retry's parity shift (not fixed: its stages are being replaced).
 * Planted once each way (scratch edits of planFork): never reversing, red on `reversed >= 8`; always reversing, red on the ceiling:
 * reference/qa-reports/ENG-31FIX/logs/stageQuality-forks-PLANTED.txt.
 */
test('some forks run the other way round: a quick hollow below, the scenic high lane the long way', () => {
  // (the fixed population is still what it was: every id a horizontal old-generator stage, none moved to gen2)
  for (const [i, l] of forkPop.entries()) assert.ok(l && !builtOnGen2(l), `${FORK_POP_0107[i]}: no longer a horizontal old-generator stage`);
  let reversed = 0;
  let ordinary = 0;
  for (const l of forkPop.filter((x) => x.miniIndex % 2 === 1)) for (const f of oldStage(l, null).lanes ?? []) f.reversed ? reversed++ : ordinary++;
  assert.ok(reversed >= 8, `only ${reversed} reversed forks`);
  assert.ok(ordinary >= 8, `only ${ordinary} ordinary forks`);
  const lone = { builds: 0, reversed: 0 };
  const all = { ordinary: 0, reversed: 0 };
  let many = 0, off = 0;
  for (const l of forkPop) for (const v of VARIANTS) {
    const lanes = [...(oldStage(l, v).lanes ?? [])].sort((a, b) => a.x0 - b.x0);
    if (v === null) for (const f of lanes) f.reversed ? all.reversed++ : all.ordinary++;
    if (lanes.length === 1) { lone.builds++; if (lanes[0].reversed) lone.reversed++; }
    if (lanes.length >= 2) { many++; if (lanes.some((f, i) => f.reversed !== (i % 2 === 1))) off++; }
  }
  console.log(`FORKS counts: the old population, designed layouts: odd stages ordinary ${ordinary} reversed ${reversed}; every old-generator stage ordinary ${all.ordinary} reversed ${all.reversed}. `
    + `${forkPop.length} old-generator stages (the fixed 0.10.7 population; ${forkPop.filter((l) => DIRECT_LEVELS[l.id]).map((l) => l.id).join(', ')} now direct, built here as the old generator laid it) x ${VARIANTS.length} variants: ${lone.builds} builds with one fork, ${lone.reversed} of them reversed (at most half); ${many} builds with 2+ forks, ${off} of them not alternating from ordinary (printed, not a rule: a retry shifts the parity)`);
  // (THE CEILING, the lead's ruling 12-05 12:20 PM ET: the title bites both ways. Of every fork the old generator lays on its designed
  //  layouts, at most 60% run the other way round (36 of 71 today); planted, planFork always reversing: red here)
  const total = all.ordinary + all.reversed;
  console.log(`FORKS counts: the reversed share ${all.reversed} of ${total} = ${Math.round((100 * all.reversed) / total)}% (at most 60%)`);
  // (the game's real mix, printed, not a rule: the same counts over the stages as SHIPPED, a direct level's file as built (it lays no lanes))
  const shipped = { lone: 0, loneRev: 0, ordinary: 0, reversed: 0 };
  for (const l of oldGen) for (const v of VARIANTS) {
    const lanes = stage(l, v).lanes ?? [];
    if (v === null) for (const f of lanes) f.reversed ? shipped.reversed++ : shipped.ordinary++;
    if (lanes.length === 1) { shipped.lone++; if (lanes[0].reversed) shipped.loneRev++; }
  }
  console.log(`FORKS counts, AS SHIPPED (printed, not a rule): ${oldGen.length} old-generator stages: designed layouts ordinary ${shipped.ordinary} reversed ${shipped.reversed}; ${shipped.lone} builds with one fork, ${shipped.loneRev} of them reversed`);
  assert.ok(all.reversed * 100 <= total * 60, `${all.reversed} of ${total} forks are reversed: over 60%`);
  assert.ok(lone.builds >= 6, `only ${lone.builds} builds with a lone fork: the half proves nothing`);
  assert.ok(lone.reversed * 2 <= lone.builds, `${lone.reversed} of the ${lone.builds} lone forks are reversed: more than half`);
});

test('the lane check catches a lane that cannot be crossed', () => {
  // (the first old-generator stage with a fork, found by property: it was World 4's (4-2 left for a direct file, DIRECT-42, then the old
  //  4-7 for DIRECT-47, 12-19), and no World 4 stage is left on the old generator with lanes)
  const l = oldGen.find((x) => stage(x, null).lanes?.length);
  if (!l) throw new Error('no old-generator stage has a fork: the lane check has nothing to catch');
  const s = stage(l, null);
  assert.deepEqual(checkLanes(s), []);
  const f = s.lanes![0];
  const hop = new Set(f.high.platforms);
  assert.ok(hop.size > 0);
  // take the middle of the high lane away and the high lane is a trap; the low lane is still fine
  const mid = f.high.platforms[Math.floor(f.high.platforms.length / 2)];
  const broken: GeneratedStage = { ...s, platforms: s.platforms.filter((p) => p.id !== mid), vines: s.vines.filter((v) => !f.high.vines.includes(v.id)) };
  const errs = checkLanes(broken);
  assert.ok(errs.some((e) => /high lane cannot be crossed/.test(e)), errs.join('; '));
  assert.ok(!errs.some((e) => /low lane cannot be crossed/.test(e)), errs.join('; '));
});

test('a fork shows its choice at a glance: the high lane is up in the branches, the low lane on or under the ground, a lure of flowers on each', () => {
  // (each world's first four stages: with three, 2-1's few petals (the keeper's number) left 148 neighbours, under the guard; with four,
  //  201, the share judged on more rows, never a lower guard: INT-11 11-15)
  for (const l of horizontal.filter((x) => x.miniIndex <= 4)) {
    const s = stage(l, null);
    for (const f of s.lanes ?? []) {
      const hi = s.platforms.filter((p) => f.high.platforms.includes(p.id));
      assert.ok(hi.length > 0 || f.high.vines.length > 0, `${l.id} fork ${f.id}: an empty high lane`);
      const topHi = Math.min(...hi.map((p) => p.y));
      assert.ok(topHi <= f.splitY - 20 || f.reversed, `${l.id} fork ${f.id}: the high lane is not above the split`);
      assert.ok(f.low.flowers.length + f.high.flowers.length >= 3, `${l.id} fork ${f.id}: no flowers on the lanes`);
      assert.ok(f.reward, `${l.id} fork ${f.id}: no reward on the high lane`);
    }
  }
});

test('skills are respected on the lanes: no swing before the swing is taught, no double jump needed before mission 6', () => {
  for (const l of horizontal.filter((x) => x.worldIndex === 1 && x.miniIndex <= 3)) {
    const s = stage(l, null);
    const mission = (l.worldIndex - 1) * 10 + l.miniIndex;
    for (const f of s.lanes ?? []) {
      if (mission < 4) assert.equal(f.high.terrain === 'swing', false, `${l.id}: a swing lane before the swing is taught`);
    }
    // (as the game judges it: 1-1 on its flown arcs, levelCheck.ts validateAsJudged; changed, INT-1-1: its double test gaps)
    assert.equal(validateAsJudged(s).ok, true, l.id);
  }
});

// ---- variety and spacing --------------------------------------------------------------------------------------------------------------

test('every stage shows nine kinds of piece at least, never the same kind twice in a row, and no kind over a quarter of the length', () => {
  const bad: string[] = [];
  // (the old generator's platform styles: a gen2 stage's pieces are its sections', held by src/game/gen2's tests)
  for (const l of oldGen) {
    for (const v of VARIANTS) {
      const m = measureStage(stage(l, v));
      if (m.distinctKinds < 9) bad.push(`${l.id}@${v}: ${m.distinctKinds} kinds`);
      if (m.longestSameRun > 1) bad.push(`${l.id}@${v}: ${m.longestSameRun} of one kind in a row`);
      if (m.maxKindShare > 0.28) bad.push(`${l.id}@${v}: ${m.maxKind} is ${(m.maxKindShare * 100).toFixed(0)}% of the stage`);
    }
  }
  assert.ok(bad.length <= 4, `${bad.length} stages fall short: ${bad.slice(0, 8).join('; ')}`);
});

test('fight stages are not flat yards: plain ground is under 45% of them, with relief, ledges and tiers', () => {
  const rows = oldGen.filter((l) => l.objectiveType === 'purge' || l.objectiveType === 'gauntlet');
  let over = 0;
  for (const l of rows) for (const v of VARIANTS) if (measureStage(stage(l, v)).plainShare >= 0.45) over++;
  assert.ok(over <= Math.ceil(rows.length * VARIANTS.length * 0.1), `${over} fight stages are at least 45% plain ground`);
});

test('no long empty corridors: the longest stretch with nothing in the way stays under 2400 px (3200 at the very most)', () => {
  const free: number[] = [];
  for (const l of oldGen) for (const v of VARIANTS) free.push(measureStage(stage(l, v)).freeInterior);
  free.sort((a, b) => a - b);
  assert.ok(free[Math.floor(free.length * 0.9)] <= 2400, `p90 ${free[Math.floor(free.length * 0.9)].toFixed(0)}`);
  assert.ok(free[free.length - 1] <= 3200, `max ${free[free.length - 1].toFixed(0)}`);
});

test('animals stand clear of take-offs and landings; narrow landings are rare and late', () => {
  let near = 0;
  let narrowStages = 0;
  for (const l of horizontal) {
    const m = measureStage(stage(l, null));
    near += m.takeoffsNearEnemy + m.landingsNearEnemy;
    if (m.narrowLandings > 2) narrowStages++;
    if (l.worldIndex < 5) assert.ok(m.narrowLandings <= 1, `${l.id}: ${m.narrowLandings} narrow landings before World 5`);
  }
  assert.ok(near <= 4, `${near} take-offs or landings within 120 px of an animal`);
  assert.equal(narrowStages, 0);
});

test('a slit between a tree and a stump, where he has no room to stand, is no landing; a narrow ledge he can stand on still is (planted on the first stage that has such slits)', () => {
  // (the lead, 12-23: "the count learns to leave out what he only hangs under, with a planted narrow landing that still goes red")
  const slits = (s: GeneratedStage) => (s.clawRoots ?? []).flatMap((r) => (r.tops ?? []).filter((t) => t.x1 - t.x0 < 38).map((t) => ({ r, t })));
  const s = horizontal.filter((l) => DIRECT_LEVELS[l.id]).map((l) => stage(l, null)).find((q) => slits(q).length);
  assert.ok(s, 'a stage with a slit he does not fit');
  const was = measureStage(s).narrowLandings;
  // (the same slits with the stump and the tree off each: a ledge as narrow, and he can stand on it)
  const open = { ...s, clawRoots: s.clawRoots!.map((r) => (slits(s).some((q) => q.r === r) ? { ...r, stumps: [], trunk: undefined } : r)), platforms: s.platforms.filter((p) => !slits(s).some(({ r }) => [...(r.stumps ?? []), ...(r.trunk ? [r.trunk] : [])].some((q) => Math.abs(p.x - q.x0) < 2 && Math.abs(p.x + p.width - q.x1) < 2 && p.y < r.y + 2))) };
  const now = measureStage(open).narrowLandings;
  // (as many as a leap comes to: over the bar of two, so the test above would be red)
  assert.ok(was <= 2 && now > 2, `${s.config.id}: ${was} narrow landings, and ${now} with its ${slits(s).length} slits opened`);
});

test("the bare ledges between two shafts of a hall are where he waits for a hand, no narrow landings; the same ledges with no hall about them are (planted: the hall's row taken off)", () => {
  const s = horizontal.filter((l) => DIRECT_LEVELS[l.id]).map((l) => stage(l, null)).find((q) => q.golemHalls?.length);
  assert.ok(s, 'a level with halls');
  const was = measureStage(s).narrowLandings, now = measureStage({ ...s, golemHalls: undefined }).narrowLandings;
  assert.ok(was <= 2 && now > 2, `${s.config.id}: ${was} narrow landings, and ${now} without its halls`);
});

test('checkpoints stand 900 to 1900 px apart (the first at least 700 px from the start)', () => {
  const gaps: number[] = [];
  for (const l of oldGen) {
    const s = stage(l, null);
    const m = measureStage(s);
    assert.ok(m.firstFlag >= 700, `${l.id}: the first flag is ${m.firstFlag.toFixed(0)} px from the start`);
    gaps.push(...m.flagGaps);
    assert.ok(Math.min(...m.flagGaps) >= 899, `${l.id}: flags ${Math.min(...m.flagGaps).toFixed(0)} px apart`);
  }
  gaps.sort((a, b) => a - b);
  assert.ok(gaps[Math.floor(gaps.length * 0.95)] <= 1900, `p95 ${gaps[Math.floor(gaps.length * 0.95)].toFixed(0)}`);
  assert.ok(gaps[gaps.length - 1] <= 2300, `max ${gaps[gaps.length - 1].toFixed(0)}`);
});

test('platforms come in at least four styles per stage and no style is over 40% of the thin platforms', () => {
  for (const l of oldGen) {
    const m = measureStage(stage(l, null));
    assert.ok(m.styleDistinct >= 4, `${l.id}: ${m.styleDistinct} styles`);
    assert.ok(m.maxStyleShare <= 0.4 + 1e-9, `${l.id}: one style is ${(m.maxStyleShare * 100).toFixed(0)}%`);
  }
});

test('a harvest stage holds about 1.6 times its quota in flowers: the quota is on the shared ground, the surplus on the lanes', () => {
  // (the old generator's lanes: a gen2 harvest lays 1.5x its quota on its own route, held by src/game/gen2's tests)
  for (const l of oldGen.filter((x) => x.objectiveType === 'harvest')) {
    for (const v of VARIANTS) {
      const s = stage(l, v);
      const lane = new Set<number>();
      for (const f of s.lanes ?? []) for (const r of [f.high, f.low]) r.flowers.forEach((i) => lane.add(i));
      const flora = s.collectibles.filter((c) => c.type === 'flower' || c.type === 'leaf');
      const shared = flora.filter((c) => !lane.has(c.id)).length;
      const ratio = flora.length / l.targetCount;
      assert.ok(ratio >= 1.4 && ratio <= 2.4, `${l.id}@${v}: ${flora.length} flowers for a quota of ${l.targetCount} (${ratio.toFixed(2)}x)`);
      assert.ok(shared >= l.targetCount + 4, `${l.id}@${v}: the quota cannot be met without a lane`);
      assert.ok(flora.length - shared >= 6, `${l.id}@${v}: no surplus on the lanes`);
    }
  }
});

test('a row or an arc of flowers is one species', () => {
  // flowers laid in one go share a y-line within a row; here: neighbours closer than 80 px on nearly the same height are one species
  let pairs = 0;
  let mixed = 0;
  // (each world's first four stages: with three, 2-1's few petals (the keeper's number) left 148 neighbours, under the guard; with four,
  //  201, the share judged on more rows, never a lower guard: INT-11 11-15; 4-2 going direct, DIRECT-42, left 149 with four: five)
  // (each world's first four GENERATED stages, ENG-44D 12-17: 4-4 going direct took its rows and left 142. Two joins, measured on the
  //  direct 4-4: "miniIndex <= 4" took fewer than four where a world's first slots are ascents or boss rooms (Worlds 1 and 9 one short; 4, 7 and 10 two):
  //  four horizontal stages per world, 180; and a direct level (direct/registry.ts) lays its petals one by one, 150+ px apart, never in
  //  rows, so it holds no row to judge: its place goes to the world's next generated stage, 187. Every stage added lays rows as the game
  //  lays them (the designed layout); the same question asked of more rows, never a lower guard, as INT-11)
  // (six a world since 12-23: all nine of World 5's are laid by hand now, so it gives no rows, and four a world left 125 neighbours, under the guard. Six give
  //  163. The guard and the share stay as they are: the same question of more rows. The lead's yes, 12:06 AM)
  // (seven a world since World 6's nine are laid by hand as well: six gave exactly 150, and the guard wants more. Seven give 167. The same bar, more rows; the lead's yes, 7:47 PM 12-23)
  // (and since 12-26 a second layout of every one of them, a roll of the computer's, the first of this file's own spread: World 8's levels are being laid by hand, so nine a world gave fewer than the guard wants and there
  //  are no more worlds to ask. The same bar, more rows; the lead's ruling, 12:10 AM 12-26. 150 and 3% as they were)
  const taken = new Map<number, number>();
  const sample = horizontal
    .filter((x) => !DIRECT_LEVELS[x.id])
    .sort((a, b) => a.worldIndex - b.worldIndex || a.miniIndex - b.miniIndex)
    .filter((x) => {
      const n = taken.get(x.worldIndex) ?? 0;
      taken.set(x.worldIndex, n + 1);
      return n < 7;
    });
  // (and since 12-30 the third of this file's fixed layouts as well: World 9's levels are being laid by hand too; 9-5 and 9-9 gone, two layouts gave 139, and with 9-6 and 9-7 gone 108. Three give 218 and 170. The same bar, more rows;
  //  the lead's ruling, 2:12 PM 12-30, as on 12-23 and 12-26. 150 and 3% as they were)
  for (const l of sample) for (const v of VARIANTS) {
    const s = stage(l, v);
    const fl = s.collectibles.filter((c) => c.type === 'flower' || c.type === 'leaf').sort((a, b) => a.x - b.x);
    for (let i = 1; i < fl.length; i++) {
      if (fl[i].x - fl[i - 1].x < 80 && Math.abs(fl[i].y - fl[i - 1].y) < 6) {
        pairs++;
        const species = (c: (typeof fl)[number]) => c.botanicalVariant;
        if (species(fl[i]) !== species(fl[i - 1])) mixed++;
      }
    }
  }
  // (the sample guard: enough neighbours in rows for the share below to mean something. The petal pass breaks solid rows and clumps
  // up, every other petal of a row going (petals.ts rowExtras, clumpExtras; Matt 2026-10-29), so fewer neighbours sit in rows than the
  // 200+ of before: 150 still samples rows on every early stage)
  assert.ok(pairs > 150, `${pairs} neighbouring flowers in rows`);
  assert.ok(mixed / pairs < 0.03, `${mixed} of ${pairs} neighbours in a row differ in species`);
});

// (every animal with a card in the journal, and its world: journalMet.test.ts)
test('the animals of the stages turn up in them', () => {
  const seen = new Set<string>();
  for (const l of horizontal) for (const e of stage(l, null).enemies) seen.add(e.type);
  for (const t of ['ocelot', 'jaguar', 'boa', 'caiman', 'tayra', 'snake', 'eagle', 'harpy']) assert.ok(seen.has(t), `${t} never spawns`);
});

// ---- the generator itself --------------------------------------------------------------------------------------------------------------

test('the same stage and layout number always give the same stage, byte for byte (forks, styles and flowers included)', () => {
  for (const l of levels.filter((_, i) => i % 6 === 0)) {
    for (const v of [null, 8080]) {
      const a = JSON.stringify(stage(l, v));
      const b = JSON.stringify(stage(l, v));
      assert.equal(a, b, `${l.id}@${v}`);
    }
  }
});

// R-165.325 (11-19): timed by the wall clock, this failed at p90 657 ms with 4 jobs running beside it and passed alone. A stage is built
// in one synchronous run on this thread, so the work it costs is this thread's own CPU time (process.threadCpuUsage): other jobs on the
// box stretch the wall clock (p90 101 ms alone, 284-327 ms beside 8 busy processes on 4 cores) but hardly that (103 alone, 105-109
// loaded). A real slowdown is more work on this thread, so it still shows: the next test plants one and must see it fail.
const cpuMs = (): number => { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; };
// ENG-SPD 12-10: thread CPU time still moves with the machine. The same code measured p90 296, 456, 507 (failed) and 319 ms on four CI
// runners, and every other test in those jobs ran 1.00, 1.54, 1.65 and 1.05 times as long: a slower or shared-core runner, not the code.
// So the bar is judged against the runner's own speed: a fixed reference workload (never the stage builder, so a slowdown in the builder
// is never hidden by it) runs interleaved with the stage builds, and each stage's time is scaled by REF.ms / (this run's median reference
// time). SPEED keeps the meaning it had on CI: the reference machine is the GitHub runner of run 48453927816 test (4) (raw p90 296 ms, the
// fastest of the four, the bar unchanged there). REF.ms is its reference time, derived (12-10): a 4-core Xeon @ 2.30GHz cloud container
// measured the reference at 39.8 ms (median of 5 runs' medians: 37.3-40.7) and raw p90 202 ms (188-213), so the runner's is 39.8 x 296/202.
// Every run prints its own reference time, so a CI runner's line checks that figure.
// NOT machine-independent (CHECKED 12-10): on one CPU type the scaled p90 held within 10% under every load and V8 slowdown tried, but across
// CPU types the reference does not track the builder. CI job 149281344013 (AMD EPYC 9V45 x4): reference 43.0 ms, raw p90 175, scaled 260;
// the Xeon container, the whole file alone: reference 35.9/38.9, raw 225/259, scaled 366/387. That runner's 43.0 is 26% off REF.ms 58, NOT
// adjusted. So it narrows the runner spread from ~2.9x raw (175-507) to ~1.5x scaled (260-387) across the CPU types seen. REF.ms 58 reads
// scaled above raw on every machine seen, so it is never easier than before where the runner is fast. Every run prints the CPU, the
// reference, raw and scaled, so CI collects the pairs a better reference (the builder's memory profile) will be fitted to.
const SPEED = { p90: 500, max: 1500 };
const REF = { ms: 58, machine: 'the CI runner of run 48453927816 (raw p90 296 ms)' };
/** the reference workload: the builder's kind of work (objects and arrays, string-keyed Map lookups, sorting, filters), fixed in size and
 *  seed, sharing no code with the stage builder; returns a checksum so it cannot be optimised away */
function refWork(): number {
  let seed = 12345;
  const rnd = (): number => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const kinds = ['branch', 'vine', 'leaf', 'rock', 'log', 'pool', 'thorn', 'nest'];
  let sum = 0;
  for (let round = 0; round < 12; round++) {
    const items: { x: number; y: number; w: number; kind: string; tags: string[] }[] = [];
    for (let i = 0; i < 4000; i++) {
      items.push({ x: Math.floor(rnd() * 20000), y: Math.floor(rnd() * 900), w: 20 + Math.floor(rnd() * 200), kind: kinds[i % kinds.length], tags: [] });
    }
    const byCell = new Map<string, typeof items>();
    for (const it of items) {
      const key = `${it.kind}:${Math.floor(it.x / 256)}:${Math.floor(it.y / 128)}`;
      const list = byCell.get(key);
      if (list) list.push(it); else byCell.set(key, [it]);
    }
    items.sort((a, b) => a.x - b.x || a.y - b.y);
    for (let i = 1; i < items.length; i++) {
      const a = items[i - 1], b = items[i];
      if (b.x - (a.x + a.w) < 40 && Math.abs(a.y - b.y) < 60) a.tags.push(b.kind);
      const near = byCell.get(`${b.kind}:${Math.floor(b.x / 256)}:${Math.floor(b.y / 128)}`);
      if (near) sum += near.length;
    }
    const wide = items.filter((it) => it.w > 120).map((it) => ({ ...it, area: it.w * 24 }));
    sum += wide.length + JSON.stringify(wide.slice(0, 200)).length + byCell.size;
  }
  // and the builder's own hand-written kind of loop (ENG-SPD 12-10: the part above leans on built-ins, sort/JSON/Map, which slowed 2.6x
  // with V8's optimiser off where the builder slowed 5.8x; this part slows ~10x, so the whole tracks the builder's mix): pieces ordered
  // by hand and swept pair by pair for overlaps and near-touches, as a spacing check does
  for (let round = 0; round < 10; round++) {
    const pieces: { x: number; y: number; w: number; h: number; kind: string; hits: number; tags: string[] }[] = [];
    for (let i = 0; i < 1500; i++) {
      pieces.push({ x: Math.floor(rnd() * 20000), y: Math.floor(rnd() * 900), w: 20 + Math.floor(rnd() * 200), h: 10 + Math.floor(rnd() * 60), kind: kinds[i % kinds.length], hits: 0, tags: [] });
    }
    for (let i = 1; i < pieces.length; i++) {
      const v = pieces[i];
      let j = i - 1;
      while (j >= 0 && pieces[j].x > v.x) { pieces[j + 1] = pieces[j]; j--; }
      pieces[j + 1] = v;
    }
    for (let i = 0; i < pieces.length; i++) {
      const a = pieces[i];
      for (let j = i + 1; j < pieces.length && pieces[j].x < a.x + a.w + 60; j++) {
        const b = pieces[j];
        const dy = a.y > b.y ? a.y - b.y : b.y - a.y;
        if (dy < a.h + b.h + 30) { a.hits++; b.hits++; if (a.tags.length < 4) a.tags.push(b.kind); }
      }
    }
    let line = '';
    for (let i = 0; i < pieces.length; i++) { const q = pieces[i]; sum += q.hits + q.tags.length; if (i < 100) line += q.kind + q.hits + ','; }
    sum += line.length;
  }
  return sum;
}
/** one timed run of the reference workload, in this thread's CPU ms */
function refCpu(): number {
  const c0 = cpuMs();
  if (refWork() < 0) throw new Error('reference workload checksum');
  return cpuMs() - c0;
}
/** each stage's best of `runs` builds in this thread's CPU ms, raw and scaled to the reference machine. A reference run before and after
 *  every build (alternating, so both see the same load at the same moment); each stage is scaled by the median of the reference runs
 *  around its own builds and its two neighbours' on each side (15 runs: one run alone is too noisy, and a load that comes and goes
 *  during the test is still matched where it lands) */
function buildCpu(sample: (typeof levels)[number][], runs: number): { raw: number[]; scaled: number[]; ref: number[]; scale: number } {
  const around: number[][] = [];
  const raw = sample.map((l) => {
    let best = Infinity;
    const r = [refCpu()];
    for (let k = 0; k < runs; k++) {
      const c0 = cpuMs(); stage(l, null); best = Math.min(best, cpuMs() - c0);
      r.push(refCpu());
    }
    around.push(r);
    return best;
  });
  const scaled = raw.map((m, i) => (m * REF.ms) / median(around.slice(Math.max(0, i - 2), i + 3).flat()));
  const ref = around.flat();
  return { raw, scaled, ref, scale: REF.ms / median(ref) };
}
/** what is wrong with these timings against SPEED ('' when they pass) */
function speedFault(ms: number[]): string {
  const s = [...ms].sort((a, b) => a - b);
  const p90 = s[Math.floor(s.length * 0.9)], max = s[s.length - 1];
  return [p90 > SPEED.p90 && `p90 ${p90.toFixed(0)} ms`, max > SPEED.max && `max ${max.toFixed(0)} ms`].filter(Boolean).join(', ');
}
const speedSample = horizontal.filter((_, i) => i % 3 === 0);
let speedSeen: { l: (typeof levels)[number]; ms: number }[] = [];

test('generating a stage is quick: p90 under 500 ms, none over 1500 ms (this thread\'s CPU time, so the box\'s other jobs do not count)', () => {
  for (const l of speedSample) { stage(l, null); refCpu(); } // warm-up (compilation, tables), the reference's too
  const { raw, scaled, ref, scale } = buildCpu(speedSample, 2);
  speedSeen = speedSample.map((l, i) => ({ l, ms: scaled[i] }));
  const pct = (xs: number[], q: number): string => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))].toFixed(0); };
  const cpu = os.cpus();
  console.log(`speed: machine ${cpu[0]?.model ?? '?'} x${cpu.length}; reference ${median(ref).toFixed(1)} ms median of ${ref.length} (min ${pct(ref, 0)}, ` +
    `max ${pct(ref, 1)}; ${REF.ms} ms on ${REF.machine}), scale ${scale.toFixed(2)}; raw thread CPU p90 ${pct(raw, 0.9)} ms, max ${pct(raw, 1)} ms; ` +
    `scaled p90 ${pct(scaled, 0.9)} ms, max ${pct(scaled, 1)} ms (${raw.length} stages)`);
  // a reference 8 times off is not a machine but a changed workload or a broken clock: say so rather than judge by it (V8 with its
  // optimiser off, 6 times slower for the builder, read scale 0.24 and was judged right)
  assert.ok(scale > 1 / 8 && scale < 8, `the reference workload took ${median(ref).toFixed(1)} ms against ${REF.ms} ms on the reference machine`);
  assert.equal(speedFault(scaled), '', `scaled CPU ms per stage: ${scaled.map((m) => m.toFixed(0)).join(' ')} (raw ${raw.map((m) => m.toFixed(0)).join(' ')})`);
});

test('the speed test fails on a planted slowdown (every stage built over, as a doubled loop would: enough to cross the bar)', () => {
  assert.ok(speedSeen.length, 'the speed test ran first');
  // the three stages nearest the real p90, each built `repeat` times over: repeat is set from this run's own p90 so the planted p90 is
  // at least 1.25 times the bar
  const bySpeed = [...speedSeen].sort((a, b) => a.ms - b.ms);
  const at = Math.floor(bySpeed.length * 0.9);
  const three = bySpeed.slice(Math.max(0, at - 2), at + 1);
  const repeat = Math.ceil((SPEED.p90 * 1.25) / Math.max(5, three[0].ms));
  setBuildRepeatForTest(repeat);
  let fault = '';
  try { fault = speedFault(buildCpu(three.map((x) => x.l), 1).scaled); } finally { setBuildRepeatForTest(1); }
  assert.match(fault, /p90/, `built ${repeat} times over, the speed test still passed`);
});
