/**
 * goals — how much of what a stage holds its goal asks for (Matt, 2026-10-28), in one place for every stage, hand-built or generated:
 *
 *   gather (harvest)        about 85-90% of the petals and flowers the stage holds, counting only those a player can reach (never one
 *                           lying on a crumbling platform: those break, and no stage needs one);
 *   free (rescue)           every animal there is to free (the cages, World 5's cocoons);
 *   beat (purge, gauntlet)  about 70-80% of the stage's predators (the ring's snakes and the aerie's guard monkeys count too).
 *
 * Easy asks round(Normal x 0.65), never under the goal it had before (LV-6, polish report 2026-10-29: the old "the stage's own quota"
 * left hollow targets, 2-5 asking 8 of 21; Matt: "softer, 65% of Normal"), and easyMode.ts makes a beat-the-animals goal gentler still. A search (relic_hunt) keeps its own count: it is a finding goal, not a share.
 *
 * The engine applies it as it builds a stage on Normal (engine.ts), and the stage inspector reads the same counts (tools/inspect).
 * Pure: no engine, no canvas.
 */
import type { GeneratedStage } from './stageGenerator.ts';
import { stageSpec } from './stagePlan.ts';
import type { Collectible, Platform } from './types.ts';

/** Normal's shares */
export const GOAL_SHARE = {
  /** the middle of 85-90%: rounded to the nearest whole flower */
  collect: 0.875,
  /** the middle of 70-80% */
  defeat: 0.75,
  rescue: 1,
  /** her MARKS (a search that follows Meeca's marks, 1-5; gen2 lays every mark a section holds, pipeline): four in five, so Normal misses
   *  her road at no more than a few splits (1-5's her-road marks are a quarter of them). Measured: at 0.875 the middle and expert bots,
   *  which never climb to a bough's mark, met the sealed door on 2 of 3 rolls (B15, 11-13) */
  marks: 0.8,
} as const;

/** Easy asks this share of Normal's goal (rounded): Matt, 2026-10-29, "softer, 65% of Normal" (LV-6) */
export const EASY_SHARE = 0.65;
/** (how Easy's goal was set before LV-6: the stage's own quota, at most this share of Normal's; never asked for less than that now) */
export const EASY_UNDER_OLD = 0.8;

/** the share of a goal Easy is HELD to where the goal is the design's (LevelConfig.countSet) or a fight's top-up (pipeline.ts) */
export const EASY_HELD = 0.6;
/**
 * Easy's goal of a goal the stage's design sets, or of a fight gen2 tops up: round(goal x 0.6), at least 1. ONE number: the pipeline holds
 * an Easy roll to it (pipeline.ts, the lay's check) and withGoals asks it in Play (R-165.336: 2-5's goal 8 reached Play as 7 / Easy 6,
 * the share of what it laid, BUILD-25b 11-20)
 */
export function heldEasyGoal(goal: number): number {
  return Math.max(1, Math.round(goal * EASY_HELD));
}

/** Easy's goal from Normal's: round(Normal x 0.65), never under `today` (the goal before LV-6), never more than Normal */
export function easyGoalFor(normal: number, today = 0): number {
  return Math.max(1, Math.min(normal, Math.max(Math.round(normal * EASY_SHARE), today)));
}

type Stage = GeneratedStage & { proto?: { ring?: { waves: unknown[][] }; w4?: { monkeys?: Array<{ job: string; blowOff?: number }> }; w5?: { cocoons?: unknown[] } } };

/** is a collectible lying on a crumbling platform (one that breaks: fragile, or a ruin tile with a crumble time) */
export function onCrumbling(c: Pick<Collectible, 'x' | 'y'>, platforms: readonly Platform[]): boolean {
  // the platform right under it: its top a little under the flower (a flower floats about 30 px over its ground)
  let under: Platform | null = null;
  for (const p of platforms) {
    if (p.broken && p.type !== 'fragile') continue;
    if (c.x < p.x - 4 || c.x > p.x + p.width + 4 || p.y < c.y - 4 || p.y > c.y + 90) continue;
    if (!under || p.y < under.y) under = p;
  }
  return !!under && (under.type === 'fragile' || under.crumbleAfter !== undefined);
}

/** what a stage holds of what each kind of goal counts */
export function goalCounts(st: Stage): { petals: number; animals: number; rescuable: number; relics: number } {
  const c = (f: (t: string) => boolean) => st.collectibles.filter((x) => f(x.type)).length;
  const ring = (st.proto?.ring?.waves ?? []).reduce((s, w) => s + w.length, 0);
  const guards = (st.proto?.w4?.monkeys ?? []).filter((m) => m.job === 'guard' && m.blowOff).length;
  return {
    // (a petal on a crumbling limb, on a hop's arc (Collectible.arc, INT-10), or one the walked path says a run need not pass
    //  (Collectible.walked false, petals.ts markWalked; the lead's ruling INT-10d 11-15) is a bonus: shown and counted when picked, never
    //  what the door asks for)
    petals: st.collectibles.filter((x) => (x.type === 'flower' || x.type === 'leaf') && !x.arc && x.walked !== false && !onCrumbling(x, st.platforms)).length,
    // (a foe marked uncounted, a posted sentry (Enemy.uncounted), is never the goal's)
    animals: st.enemies.filter((e) => !e.uncounted).length + ring + guards,
    rescuable: c((t) => t === 'cage') + (st.proto?.w5?.cocoons?.length ?? 0),
    relics: c((t) => t === 'relic'),
  };
}

/**
 * What a free-them goal has counted so far: the little ones freed, or, on a stage where they follow him home (proto.follow, 2-3
 * "bring N home"), only those that have reached home with him (followPlay.ts): a freed one still on the way does not open the door.
 * The ONE count the engine's sealed exit and the HUD's counter read.
 */
export const rescueCount = (freed: number, home: number | undefined): number => home ?? freed;

/** her marks the stage holds (relics drawn as Meeca's mark): a search that follows them takes a share of them as its goal */
export const marksHeld = (st: Pick<GeneratedStage, 'collectibles'>): number => st.collectibles.filter((c) => c.type === 'relic' && c.mark === 'meeca').length;

/**
 * Does the stage's goal count Meeca's petals: a harvest, or a stage whose plan says it gathers them (stagePlan.ts StageSpec.gathers, 1-6's
 * vine run). The ONE predicate the goal's share, the engine's sealed exit and progress, and the HUD's counter all read (BUILD-16b, the
 * lead's ruling 11-14 option A): the stage's data decides, never its id or world.
 */
export function goalCountsPetals(cfg: { objectiveType: string; worldIndex: number; miniIndex: number }): boolean {
  return cfg.objectiveType === 'harvest' || stageSpec(cfg.worldIndex, cfg.miniIndex)?.gathers === 'petals';
}
/** the goal type the count, the counter and Dot's goal words follow: 'harvest' for a stage that gathers petals, else the mission's own */
export const countedGoal = (cfg: { objectiveType: string; worldIndex: number; miniIndex: number }): string => (goalCountsPetals(cfg) ? 'harvest' : cfg.objectiveType);

/** how many of what its goal counts the stage holds; null for a stage whose goal is not a share (a sprint, a search, a boss) */
export function goalHave(st: Stage): number | null {
  const type = st.config.objectiveType;
  const n = goalCounts(st);
  if (goalCountsPetals(st.config)) return n.petals;
  if (type === 'rescue') return n.rescuable;
  if (type === 'purge' || type === 'gauntlet') return n.animals;
  // (a search for her marks is a share of them; any other search keeps its own count)
  if (type === 'relic_hunt' && marksHeld(st)) return marksHeld(st);
  return null;
}

/** Normal's goal for a stage, from what it holds; null for a stage whose goal is not a share (a sprint, a search, a boss) */
export function normalGoal(st: Stage): number | null {
  const type = st.config.objectiveType;
  const have = goalHave(st);
  if (!have) return null;
  const k = goalCountsPetals(st.config) ? GOAL_SHARE.collect : type === 'rescue' ? GOAL_SHARE.rescue : type === 'relic_hunt' ? GOAL_SHARE.marks : GOAL_SHARE.defeat;
  return Math.max(1, Math.min(have, Math.round(have * k)));
}

/** Easy's floor where a stage sets its own: 65% of what it holds (LV-24: 5-9's Easy asked for 5 of 18), never more than it holds */
export function easyFloor(have: number): number {
  return Math.max(1, Math.min(have, Math.round(have * EASY_SHARE)));
}

/** the median of the kid bot's recorded runs (the lower middle of an even count): 5, 5, 9, 10, 10, 10 gives 9 */
export function kidMedian(runs: readonly number[]): number {
  const r = [...runs].sort((a, b) => a - b);
  return r[Math.floor((r.length - 1) / 2)];
}

/** a set Easy goal is in the kid bot's reach: at or under the lower median of its recorded runs (R-165.496: the runs check the goal, never set it) */
export function kidReaches(goal: number, runs: readonly number[]): boolean {
  return runs.length > 0 && goal <= kidMedian(runs);
}

/**
 * A gen2 stage's Easy goal (LV-24, lead 2026-10-30): the 65% floor, but never more than the kid first-timer bot's median where its runs
 * were recorded (gen2/game.ts kidRuns: 5-9's kid beat 5, 6, 4, 6, 6 and 5 spiders, so 5). Hand-built stages keep LV-6's rule.
 */
export function gen2EasyGoal(have: number, kidReach?: number): number {
  return Math.max(1, Math.min(easyFloor(have), kidReach ?? Infinity));
}

/**
 * Set a built stage's goal: Normal's share (normalGoal), and Easy's (`easyGoal`: easyGoalFor; a gen2 stage built for Easy: gen2EasyGoal,
 * its kid-measured goal arriving here as `easyGoal`). Changes the stage and returns it.
 */
export function withGoals<T extends GeneratedStage>(st: T): T {
  if (st.boss) return st;
  // (a goal the stage's design sets, LevelConfig.countSet (stagePlan.ts StageSpec.count, R-165.336): that IS the goal, on Normal as laid,
  //  on Easy the share the pipeline held the Easy roll to; never a share of what the stage laid)
  if (st.config.countSet) {
    // (the goal AS DESIGNED, StageSpec.count: a direct level's Easy build already asks Easy's goal (direct/lay.ts), so its targetCount
    //  is not Normal's; ENG-36R)
    const g = stageSpec(st.config.worldIndex, st.config.miniIndex)?.count ?? st.config.targetCount;
    st.normalGoal = g;
    st.easyGoal = heldEasyGoal(g);
    st.easyToday = st.easyGoal;
    return st;
  }
  const gen2Easy = (st as Stage & { gen2?: { budget: { difficulty: string } } }).gen2?.budget.difficulty === 'easy';
  if (st.easyGoal !== undefined) {
    // (a goal the kid bot measured: it stays the stage's own, under the floor's cap)
    const have = goalHave(st as Stage);
    if (gen2Easy && have) st.easyGoal = gen2EasyGoal(have, st.easyGoal);
    return st;
  }
  const g = normalGoal(st as Stage);
  if (g === null) return st;
  // (today's Easy goal, the floor: the stage's own quota, at most 80% of Normal's)
  const today = Math.max(1, Math.min(st.config.targetCount, Math.round(g * EASY_UNDER_OLD)));
  st.easyGoal = easyGoalFor(g, today);
  st.normalGoal = g;
  st.easyToday = today;
  st.config = { ...st.config, targetCount: g };
  if (gen2Easy) st.easyGoal = gen2EasyGoal(goalHave(st as Stage) ?? g);
  return st;
}

/**
 * Dot's "That's all of them! The sanctuary's open." (dotLinesData goal.done) is true only when the goal is everything the stage hides
 * for it: said once the count reaches `target`, and only when the stage hides no more than that (`hides`: engine.ts goalHides, the
 * right search ferns; undefined where the goal's count is all there is). A stage that hides more things than its goal asks (3-6's ferns:
 * any two of five) says nothing at the goal (ENG-36H).
 */
export const goalDoneSaid = (cur: number, target: number, hides?: number): boolean => target > 1 && cur >= target && (hides === undefined || hides <= target);
