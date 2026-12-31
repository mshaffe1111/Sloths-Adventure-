/**
 * What a built stage gets after its layout: a rolled stage's hearts, then every stage's pickups (its petal arcs, its story find, each
 * pickup where he can get it, the petal trail). In a file of its own so the generator's stamp holds it without every other level
 * (gen2/stamped.ts): a kept plan's figures stand on where these put things (gen2/kept.ts).
 */
import type { Collectible, LevelConfig } from './types.ts';
import type { Difficulty } from './difficulty.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { heartBy } from './easyMode.ts';
import { findForStage, stageFinds } from './finds.ts';
import { fixPickups } from './flowerReach.ts';
import { GEN2_STAGES } from './gen2/game.ts';
import { reachFigure } from './gen2/kept.ts';
import { fallJoints } from './gen2/pipeline.ts';
import { builtOnArcs, linkArcs } from './gen2/reach.ts';
import { flagsInOrder } from './gen2/tower.ts';
import { addJumpTrails } from './jumpTrails.ts';
import { PICKUP_APART, validateStage } from './levelCheck.ts';
import { petalPass } from './petalPass.ts';
import { markWalked } from './petals.ts';
import { skillHeldAt } from './skills.ts';
import { pairPetals } from './vineField.ts';

/** a gen2 stage laid and dressed by its own kit, made the game's: its hearts, then its pickups (generateStage dresses it after) */
export function finishGen2(config: LevelConfig, stage: GeneratedStage, difficulty: Difficulty): GeneratedStage {
  // (ENG-FALL, the lead's ruling A 12-11: no walk-under joint at a soft pit's floor or a catch bough, judged on the FINISHED stage, so a
  // world's own finish (World 8's fungus columns) is there first: gen2/pipeline.ts fallJoints)
  fallJoints(stage.platforms);
  // (Easy's own goal for the stage, as the first-timer kid bot measured it: easyStage sets it, withGoals leaves it)
  const easyGoal = GEN2_STAGES[config.id]?.easyGoal;
  if (difficulty === 'easy' && easyGoal !== undefined) stage.easyGoal = Math.min(easyGoal, stage.enemies.length);
  // (a heart by every second flag from the second on, as the hand-built stages have (protoStage.ts heartsAtFlags), set where it is
  // clear of the stumps and pickups around the flag (easyMode.ts heartBy): a rolled stage's flag can stand beside anything)
  // (H1, hearts follow risk (Matt 11-05 12:15 AM, "a heart only after real risk"; the lead's Round 7 ruling): a stage where nothing costs
  // anything, no creature, no water, no fall that costs a life, lays none (gen2 1-1: it had 6 hearts and no damage)
  const risky = stage.enemies.length > 0 || stage.waterY !== undefined || !!stage.heartFalls?.some((z) => !z.soft) || !!(stage as { proto?: { water?: Array<{ kind?: string }> } }).proto?.water?.some((z) => z.kind === 'deadly') || ((stage as { gen2?: { budget?: { pit?: string } } }).gen2?.budget?.pit ?? 'soft') !== 'soft';
  let cid = Math.max(0, ...stage.collectibles.map((c) => c.id)) + 1;
  // (H1 is for the unshipped gen2 1-1 only, the lead 11-06: the live gen2 worlds keep their hearts as they are)
  if (risky || GEN2_STAGES[config.id]) flagsInOrder(stage, stage.checkpoints ?? []).forEach((cp, i) => i % 2 === 1 && heartBy(stage, cp, () => cid++));
  return finishStage(stage, finishReach(stage, difficulty));
}

/** the platforms a gen2 stage's pickups are placed against (finishStage: trails, finds, fixPickups): on 1-1 the level jumps the flown
 *  arcs cross too (R-165.61, gen2/reach.ts linkArcs), so a pickup past a 240-262 px gap is not moved back; every other stage as before */
export function finishReach(stage: GeneratedStage, difficulty: Difficulty): number[] {
  return [...reachFigure(stage.platforms, () => validateStage(stage, { rooms: false, ...(builtOnArcs(stage) ? { arcs: linkArcs(difficulty, stage.config.id) } : {}) }).reachableIds)];
}

export function finishStage<T extends GeneratedStage>(stage: T, reachableIds: number[]): T {
  const config = stage.config;
  // flower arcs over the gaps the route crosses that have none, then the finds: a fern is never put beside a trail (and no trail leads to one)
  const beforeTrails = stage.collectibles.length;
  addJumpTrails(stage, reachableIds);
  capHarvest(stage, new Set(stage.collectibles.slice(beforeTrails).map((c) => c.id)));
  addFinds(stage, reachableIds);
  // last: every flower where he can get it (nothing tucked under a branch he walks across, nothing out of reach: flowerReach.ts)
  fixPickups(
    { platforms: stage.platforms, vines: stage.vines, ropes: stage.ropes, waterY: stage.waterY, glide: skillHeldAt('glide', (config.worldIndex - 1) * 10 + config.miniIndex), onRoute: new Set(reachableIds) },
    stage.collectibles,
  );
  // and the petal trail: one pickup, no clutter, all of it reachable (petalPass.ts)
  const out = petalPass(stage);
  // (then a vine field's paired stretches: the petals on them hang between the pair, for two hands, never onto another pickup: vineField.ts pairPetals)
  pairPetals(out.collectibles, out.vines, new Set((out.pods ?? []).flatMap((q) => (q.vine === undefined ? [] : [q.vine]))), PICKUP_APART);
  // (last, on the stage as the game plays it: which petals the door counts, by the walked path; a gen2 stage, whose record of its falls
  //  and asks the model reads (petals.ts markWalked; the lead's ruling INT-10d 11-15). Placement is done: nothing here moves a petal)
  if ((out as { gen2?: unknown }).gen2) markWalked(out);
  return out;
}

/**
 * A harvest holds no more than about 2.2 times its quota (a long stage's own pieces, and the arcs over its jumps, can lay more than that):
 * flowers on the shared ground are taken out again, evenly along the stage, never a lane's reward or an arc over a jump, and never below
 * the quota and its margin.
 */
function capHarvest(stage: GeneratedStage, keep: Set<number>) {
  const cfg = stage.config;
  if (cfg.objectiveType !== 'harvest') return;
  const isFlora = (c: Collectible) => c.type === 'flower' || c.type === 'leaf';
  const lane = new Set<number>();
  for (const f of stage.lanes ?? []) for (const r of [f.high, f.low]) r.flowers.forEach((i) => lane.add(i));
  const flora = stage.collectibles.filter(isFlora);
  const shared = flora.filter((c) => !lane.has(c.id));
  const spare = shared.filter((c) => !keep.has(c.id));
  const drop = Math.min(flora.length - Math.floor(cfg.targetCount * 2.2), shared.length - (cfg.targetCount + 4), spare.length);
  if (drop <= 0) return;
  const step = spare.length / drop;
  const out = new Set<number>();
  for (let i = 0; i < drop; i++) out.add(spare[Math.min(spare.length - 1, Math.floor(i * step + step / 2))].id);
  stage.collectibles = stage.collectibles.filter((c) => !out.has(c.id));
}

function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * A hand-built stage places its own note, keepsake or book where its builder means it to go; one that holds a find its builder does not
 * place (Dot's pocket things, the Notch, the snail: finds.ts EXTRA_FINDS) gets it the generated stages' way, on a platform the level check
 * already reaches, without touching the layout.
 */
export function addMissingFind(stage: GeneratedStage) {
  if (stage.collectibles.some((c) => c.type === 'find')) return;
  addFinds(stage);
}

/**
 * The story finds (notes, books, keepsakes, see finds.ts): one per world in the stages that hold them. Like the secrets they are put
 * in after the layout has been checked, on a platform the player can reach, well away from the start, the flags, the exit and every
 * animal. A hidden find (a book or keepsake) takes one of the higher platforms so it feels like a detour; a note takes a lower one,
 * on the way. The stage's own random numbers are never used, so adding finds does not change any layout.
 */
export function addFinds(stage: GeneratedStage, reachableIds?: number[]) {
  const cfg = stage.config;
  if (cfg.secret || cfg.objectiveType === 'boss_lair') return;
  const find = findForStage(cfg.worldIndex, cfg.miniIndex);
  if (!find) return;
  // (a find a patience spot gives as it opens is placed by it, kept silently as Dot reads it: never a second one to touch, lay.ts find)
  if (stageFinds(stage).some((f) => f.spot !== undefined && f.findId === find.id)) return;
  // (the snail is out in the open, like a note: he is just touched)
  const hidden = find.kind !== 'note' && find.kind !== 'snail';
  const cids = stage.collectibles.map((c) => c.id);
  const put = (x: number, top: number) => stage.collectibles.push({ id: (cids.length ? Math.max(...cids) : 0) + 1, type: 'find', x, y: top - 26, collected: false, bobPhase: 0, findId: find.id, hidden });
  // (a stage whose brick marks the find's spot, gen2's 'findSpot' socket, ProtoExtras.findSpot: there, every roll)
  const spot = (stage as { proto?: { findSpot?: { x: number; b: number } } }).proto?.findSpot;
  if (spot) {
    put(spot.x, spot.b);
    return;
  }
  // (the reach only: levelCheck CheckOptions.rooms)
  const reach = new Set(reachableIds ?? validateStage(stage, { rooms: false }).reachableIds);
  const cpts = stage.checkpoints ?? [];
  const cps = cpts.map((c) => c.x);
  // (World 5's carvings, Meeca's messages cut into trunks 124 wide, are in by now (gen2's finish runs before this): a fern never stands at one)
  const carvings = ((stage as { proto?: { w5?: { carvings?: Array<{ x: number }> } } }).proto?.w5?.carvings ?? []).map((c) => c.x);
  type P = GeneratedStage['platforms'][number];
  /**
   * How far a find keeps from the flags, the start and the exit. Tier 0 is the rule every stage was built with (the flags by x alone),
   * so every stage that found a spot that way keeps exactly the same find. On a narrow climbing stage the flags stack up the trunk and
   * their x alone ruled out every spot (1-4's Notch on 5 of 40 layouts, 4-6's pocket on 6 of 40, 2026-11-01), so a stage with no spot
   * tries again with the flags by true distance (tier 1), then with smaller gaps (tier 2): a find is always placed.
   */
  const TIERS = [{ trueFlag: false, flag: 220, ends: 320 }, { trueFlag: true, flag: 220, ends: 320 }, { trueFlag: true, flag: 150, ends: 200 }];
  const clearOf = (x: number, p: P, t: (typeof TIERS)[number]) =>
    carvings.every((cx) => Math.abs(cx - x) >= 120) &&
    stage.collectibles.every((c) => c.type !== 'relic' || Math.abs(c.x - x) >= 120) &&
    Math.abs(x - stage.spawnX) > t.ends &&
    Math.abs(x - stage.exitTotemX) > t.ends &&
    (t.trueFlag ? cpts.every((c) => Math.hypot(c.x - x, c.y - (p.y - 26)) > t.flag) : cps.every((c) => Math.abs(c - x) > t.flag)) &&
    stage.enemies.every((e) => Math.abs(e.x - x) > 190 || Math.abs(e.y - p.y) > 220) &&
    stage.collectibles.every((c) => c.type === 'exit_totem' || Math.hypot(c.x - x, c.y - (p.y - 26)) > 110);
  let cands: Array<{ p: P; x: number }> = [];
  for (const t of TIERS) {
    for (const p of stage.platforms) {
      if (p.broken || p.type !== 'solid' || p.width < 140 || !reach.has(p.id)) continue;
      // every spot along the platform that is clear (a long ground has many; a small ledge has one or two)
      // (never where another block stands in the way: a stump or a hurdle on the same ground is taller than the find hangs)
      const open = (x: number) => !stage.platforms.some((q) => !q.broken && q !== p && q.type !== 'drift' && q.type !== 'moving' && x >= q.x - 16 && x <= q.x + q.width + 16 && q.y < p.y - 26 + 16 && q.y + q.height > p.y - 26 - 16);
      for (let x = p.x + 70; x <= p.x + p.width - 70; x += 80) if (open(x) && clearOf(x, p, t)) cands.push({ p, x });
    }
    if (cands.length) break;
    cands = [];
  }
  if (!cands.length) return;
  const ys = cands.map((c) => c.p.y).sort((m, n) => m - n);
  // hidden: from the higher third of the spots; a note: from the lower half
  const pool = hidden
    ? cands.filter((c) => c.p.y <= ys[Math.floor((ys.length - 1) / 3)])
    : cands.filter((c) => c.p.y >= ys[Math.floor(ys.length / 2)]);
  pool.sort((m, n) => m.p.id - n.p.id || m.x - n.x);
  const pick = pool[hash32(`${cfg.id}:${find.id}`) % pool.length];
  put(pick.x, pick.p.y);
}
