/**
 * gen2/game — the new generator's hook-up into the game (DESIGN.md B10, piece G): which stages it builds, from which world kit, and
 * which of the curated rolls (seeds.ts) a layout number plays.
 *
 * stageGenerator.generateStage builds a stage listed here through `provenGen2Stage` (only a roll both settings lay cleanly) (on the difficulty being played: Easy is the same
 * stage as Normal under Easy's rules, laid by the pipeline itself), then runs the shared post-passes the old generator runs
 * (hearts at the flags, the petal arcs it finds missing, the finds, fixPickups). easyMode.easyStage leaves out what gen2 already did
 * on Easy (stones, the animal cut, the longer tell, the gauntlet's lower bar) and keeps the flags, hearts and goal it does not.
 *
 * The layout number (layoutMemory.ts: kept until the stage is cleared, then a fresh one that is not the last one played) picks one
 * of the stage's shipped rolls, `seeds[variant % n]`: a retry keeps the roll, a fresh entry changes it, and every roll that can be
 * played was checked by the curation tool (tools/gen2/curate.ts) and is guarded by seeds.test.ts / game.test.ts.
 */
import type { Difficulty } from '../difficulty.ts';
import type { LevelConfig } from '../types.ts';
import { provenGen2Stage } from './pipeline.ts';
import { GEN2_SEEDS, type Gen2Seed } from './seeds.ts';
import type { Gen2Stage, WorldKit } from './types.ts';
import { w5Kit } from './worlds/w5.ts';
import { w5ArenaKit } from './worlds/w5Arena.ts';
import { w6Finish } from './worlds/w6.ts';
import { W6_GAME_STAGES, w6GameKit } from './worlds/w6Game.ts';
import { W7_GAME_STAGES, w7GameKit } from './worlds/w7Game.ts';
import { w7Finish } from './worlds/w7.ts';
import { w8Finish } from './worlds/w8.ts';
import { W8_GAME_STAGES, w8GameKit } from './worlds/w8Game.ts';

export interface Gen2Entry {
  /**
   * the stage's world kit on a difficulty (a fresh one per build: a kit holds no state, but its emitters are made for the stage's
   * number; World 6's water room has an Easy version: w6Rooms.ts)
   */
  kit: (difficulty?: Difficulty) => WorldKit;
  /** what the world does to the built stage before the shared post-passes (World 6: w6Finish, Dot's first line for each new animal) */
  finish?: (st: Gen2Stage) => Gen2Stage;
  /** the kit's name as the curation tool writes it in seeds.ts (`kit`): the shipped rolls were checked on this kit */
  kitName: string;
  /**
   * the first-timer kid bot's recorded Easy runs on a fight stage (seeds 1-3, two trials each): how many animals it beat before the shrine.
   * They CHECK Easy's goal (it must be in the kid's reach: goals.ts kidReaches, R-165.496), never set it. Normal keeps its
   * share of what the stage holds (goals.ts)
   */
  kidRuns?: readonly number[];
  /** Easy's goal for a fight stage: a set number (data), at or under the kid's reach (`kidRuns`, goals.ts kidReaches) */
  easyGoal?: number;
}

/** World 6's stages (w6Game.ts): the ground, the swings and the stage's room in one kit, on the difficulty played */
const w6Entry = (stage: number, o: Partial<Gen2Entry> = {}): Gen2Entry => ({
  kit: (d) => w6GameKit(stage, d ?? 'normal'),
  kitName: `w6Game.ts:w6GameKit(${stage})`,
  finish: w6Finish,
  ...o,
});

/** World 7's stages (w7Game.ts): its sections and the stage's room in one kit, on the difficulty played; w7Finish puts Pokey's line
 *  before 7-5's first Stone Sentry (the other animals were taught in earlier worlds) */
const w7Entry = (stage: number, o: Partial<Gen2Entry> = {}): Gen2Entry => ({
  kit: (d) => w7GameKit(stage, d ?? 'normal'),
  kitName: `w7Game.ts:w7GameKit(${stage})`,
  finish: w7Finish,
  ...o,
});

/** World 8's stages (w8Game.ts): the boughs, the dark, the lianas and the stage's room in one kit, on the difficulty played */
const w8Entry = (stage: number, o: Partial<Gen2Entry> = {}): Gen2Entry => ({
  kit: (d) => w8GameKit(stage, d ?? 'normal'),
  kitName: `w8Game.ts:w8GameKit(${stage})`,
  finish: w8Finish,
  ...o,
});

/**
 * The stages gen2 builds, each with its kit (the per-stage chooser). 5-8 stays hand-built (Matt, 2026-10-28): it is still the old
 * generator's until its own build lands; 6-8 Stilt Climb is hand-built later.
 */
// (the fixed kid bot's runs, bot-fix 2026-11-01: seeds 1-3, trials 0-1, firstTimer() with Easy's goal at the 65% floor so the shrine
// does not stop him early. The first record, 5, 5, 9, 10, 10, 10, came from the bot that hopped every 0.3 s and landed stomps by chance;
// firstTimerBot.test.ts re-measures these, so a change to the bot or the stage that moves them fails there)
// (re-measured 11-06 under the planner's route walls (a8977c70: the route hops a wall of 50 px or more where he stands on the floor, as
// a player does): 3, 5, 6, 7, 6, 5 where 5, 6, 4, 6, 6, 5 was recorded, no rescue in any run; the median is 5 either way, so 5-9's Easy
// goal is unchanged)
// (re-measured 11-15 by INT-10b under ENG-PETAL's walked-path petals (7e9fe4d8): 3, 5, 6, 7, 7, 5, seed 3's first run one petal more;
// at 7e9fe4d8^ the recorded runs exactly (firstTimerBot.test GREEN there); the median is 5 either way, so 5-9's Easy goal is unchanged)
// (re-measured 11-15 by INT-10d, the petal rule decoupled (the lead's ruling 1:54 PM ET: placement back to main's lay): 3, 5, 6, 7, 6, 5,
// main 73e7bed0's record exactly; the median is 5, so 5-9's Easy goal is unchanged)
// (re-measured 11-27 by INT-R5 on the release-0.10.4 merge abdc6e4d1, after the bot root fix C14 (t-eng-thumb-wip 35d5252c2): 14, 13,
// 17, 18, 5, 5; the kid now reaches far more than 5, so the record no longer sets the goal (Matt 11-26 7:30 PM ET, R-165.496: "Keep it at 5"))
// (re-measured 12-12 by ENG-39B after the lip-hoist fix (engine.ts: never hoisting one walking off a lip): 14, 13, 17, 17, 5, 5; seed 2
// trial 1 18 -> 17, and the same tree minus the two lip lines measures 14, 13, 17, 18, 5, 5. The goal stays 5)
export const KID_RUNS_59 = [14, 13, 17, 17, 5, 5] as const;
/** 5-9's Easy goal: DATA (Matt, R-165.496: 5 of 18), never derived from a bot's runs; firstTimerBot.test.ts only checks the kid can reach it */
export const EASY_GOAL_59 = 5;

export const GEN2_STAGES: Readonly<Record<string, Gen2Entry>> = {
  '5-7': { kit: () => w5Kit(7), kitName: 'w5.ts:w5Kit(7)' },
  // (5-9 Easy: 5 of 18, Matt's number (R-165.496); the kid's recorded runs only have to reach it, goals.ts kidReaches)
  '5-9': { kit: w5ArenaKit, kitName: 'w5Arena.ts:w5ArenaKit(9)', kidRuns: KID_RUNS_59, easyGoal: EASY_GOAL_59 },
  ...Object.fromEntries(W6_GAME_STAGES.map((id) => [id, w6Entry(Number(id.split('-')[1]))])),
  ...Object.fromEntries(W7_GAME_STAGES.map((id) => [id, w7Entry(Number(id.split('-')[1]))])),
  ...Object.fromEntries(W8_GAME_STAGES.map((id) => [id, w8Entry(Number(id.split('-')[1]))])),
};

/** is this stage built by gen2 (a secret stage of the same number never is) */
export const isGen2Stage = (cfg: Pick<LevelConfig, 'id' | 'secret'>): boolean => !cfg.secret && !!GEN2_STAGES[cfg.id];

/**
 * does this gen2 stage lay water (a fall costs a life, so a warning sign stands at each: proto.gen2.waterWarnings): its world's pits, or
 * its sections' own water gaps (World 6's creeks)
 */
export function gen2Water(id: string): boolean {
  const M = GEN2_STAGES[id]?.kit('normal').manifest;
  if (!M) return false;
  // (a deadly chasm shows water far below, World 7; World 8's treetops have none: pipeline.ts assemble)
  return M.pit === 'water' || (M.pit === 'void' && !id.startsWith('8-')) || M.sections.some((s) => s.pieces.some((p) => 'water' in p.place && !!p.place.water));
}

/**
 * does this gen2 stage lay a river of rafts (a river row with look 'raft', R-165.288, placed by one of its sections on either setting):
 * it draws World 2's painted raft from the puzzle kit's sheet, so it asks for that sheet before play (stageSheets.ts 'kit-pieces')
 */
export function gen2Rafts(id: string): boolean {
  const entry = GEN2_STAGES[id];
  return !!entry && laysRafts(entry.kit);
}
/** does a world's kit (on either setting) place a river whose row is a raft row (gen2Rafts) */
export function laysRafts(kit: (difficulty?: Difficulty) => WorldKit): boolean {
  return (['normal', 'easy'] as const).some((d) => {
    const M = kit(d).manifest;
    const rafts = new Set(Object.entries(M.rivers ?? {}).filter(([, r]) => r.look === 'raft').map(([k]) => k));
    return rafts.size > 0 && M.sections.some((s) => [...s.pieces, ...(s.subBlocks ?? []).flatMap((b) => b.versions.flatMap((v) => v.pieces))]
      .some((p) => p.place.kind === 'river' && rafts.has(p.place.row)));
  });
}

/** the creature sheets a gen2 stage's world can lay (its manifest's animals, by clip-sheet name: a snake draws the golden snake's) */
export function gen2Creatures(id: string): string[] {
  const M = GEN2_STAGES[id]?.kit('normal').manifest;
  return M ? [...new Set(M.creatures.map((c) => (c.enemy === 'snake' ? 'goldsnake' : c.enemy)))] : [];
}

/** how many rolls a stage ships (0: none, or not a gen2 stage) */
export const gen2SeedCount = (id: string): number => GEN2_SEEDS[id]?.seeds.length ?? 0;

/** which shipped roll a layout number plays (DESIGN.md B8: `variant % n`) */
export const gen2SeedIndex = (id: string, variant: number): number => {
  const n = gen2SeedCount(id);
  return n ? ((Math.abs(Math.floor(variant)) % n) + n) % n : 0;
};

/** the shipped roll a layout number plays */
export function gen2SeedFor(id: string, variant: number): Gen2Seed {
  const e = GEN2_SEEDS[id];
  if (!e?.seeds.length) throw new Error(`gen2: ${id} ships no curated rolls (run tools/gen2/curate.ts --stages ${id})`);
  return e.seeds[gen2SeedIndex(id, variant)];
}

/** the stage for a layout number, on the difficulty being played, before the shared post-passes (stageGenerator.generateStage) */
export function buildGen2ForGame(config: LevelConfig, difficulty: Difficulty, variant: number): Gen2Stage {
  const entry = GEN2_STAGES[config.id];
  if (!entry) throw new Error(`gen2: ${config.id} is not a gen2 stage`);
  const e = GEN2_SEEDS[config.id];
  const s = gen2SeedFor(config.id, variant);
  const st = provenGen2Stage({ config, kit: entry.kit(difficulty), seed: s.seed, difficulty, recent: e.recent });
  return entry.finish ? entry.finish(st) : st;
}
