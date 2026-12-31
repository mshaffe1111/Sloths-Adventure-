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
import type { Gen2Seed, Gen2StageSeeds } from './seeds.ts';
import type { Gen2Stage, WorldKit } from './types.ts';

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
  /** the sheets it asks for before play that nothing else about it says (stageSheets.ts keys) */
  sheets?: readonly string[];
  /** Easy's goal for a fight stage: a set number (data), at or under the kid's reach (`kidRuns`, goals.ts kidReaches) */
  easyGoal?: number;
}

/**
 * THE STAGES GEN2 ROLLS FOR THE GAME: none. Every level of Worlds 6 to 8 is laid by hand (direct/registry.ts), and their old kits with their rolls are out of the game (the lead, 12-29; ENG-W6LEAF): 345 KB of script
 * every phone fetched. The stages rolled from a proven list (listed.ts, World 1 to 3) are not in here. Only tests roll the old kits yet, in their own process: gen2/oldKits.ts puts them in these three
 */
export const GEN2_KITS: Record<string, Gen2Entry> = {};
export const GEN2_STAGES: Record<string, Gen2Entry> = {};
export const GEN2_ROLLS: Record<string, Gen2StageSeeds> = {};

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
export const gen2SeedCount = (id: string): number => GEN2_ROLLS[id]?.seeds.length ?? 0;

/** which shipped roll a layout number plays (DESIGN.md B8: `variant % n`) */
export const gen2SeedIndex = (id: string, variant: number): number => {
  const n = gen2SeedCount(id);
  return n ? ((Math.abs(Math.floor(variant)) % n) + n) % n : 0;
};

/** the shipped roll a layout number plays */
export function gen2SeedFor(id: string, variant: number): Gen2Seed {
  const e = GEN2_ROLLS[id];
  if (!e?.seeds.length) throw new Error(`gen2: ${id} ships no curated rolls (run tools/gen2/curate.ts --stages ${id})`);
  return e.seeds[gen2SeedIndex(id, variant)];
}

/** the stage for a layout number, on the difficulty being played, before the shared post-passes (stageGenerator.generateStage) */
export function buildGen2ForGame(config: LevelConfig, difficulty: Difficulty, variant: number): Gen2Stage {
  const entry = GEN2_STAGES[config.id];
  if (!entry) throw new Error(`gen2: ${config.id} is not a gen2 stage`);
  const e = GEN2_ROLLS[config.id];
  const s = gen2SeedFor(config.id, variant);
  const st = provenGen2Stage({ config, kit: entry.kit(difficulty), seed: s.seed, difficulty, recent: e.recent });
  return entry.finish ? entry.finish(st) : st;
}
