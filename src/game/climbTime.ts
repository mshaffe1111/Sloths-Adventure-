/**
 * How long a stage takes AS PLAYED, for a check that judges the stages players play (stageQuality.test.ts, the growth check; ENG-GROW 12-09).
 *
 * The time model (stageTime.ts modelStage) times a climb from the chain of steps its builder recorded (the old builder's ascentChain) or
 * from a gen2 tower's walked route. A LAID climb (a hand-built one: protoStage.ts) records neither, so modelStage read it as a second or
 * so (modelAscent on an empty chain). Here such a climb is timed along its quickest route from the start to the exit over the level
 * check's OWN reach graph (levelCheck.ts validateStage, opts.inspect: the same jumps, vines and reach the check accepts), each step
 * costed by the old chain's own step costs (stageTime.ts TIME.ascent: a hop, a hop a double jump needs, a climb at the climb speed and
 * its overhead, a swing), the walk at the model's own pace, and the animals on the way as modelAscent counts them.
 *
 * Its error, against the old builder's chain model on the old builder's 15 climbs (both models on one stage, 12-09): mean -6.1%, worst
 * 10.8%, always reading short. Every other stage is timed by modelStage, unchanged; nothing here is read by a builder.
 */
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { JUMP_RISE } from './physics.ts';
import { MODEL_TYPICAL, modelStage, TIME, walkSpeed, type ModelParams } from './stageTime.ts';

/** a climb whose builder recorded no route to time it by: no chain of steps, no gen2 tower */
export function isLaidClimb(stage: GeneratedStage): boolean {
  const tower = (stage as { gen2?: { tower?: unknown } }).gen2?.tower;
  return stage.config.objectiveType === 'ascent' && !stage.meta?.ascentChain?.length && tower === undefined;
}

/** how far the exit's piece may stand from the totem's foot (px) */
const EXIT_ON = 40;

/**
 * The seconds of a laid climb's quickest route, start to exit, over the level check's reach graph (NaN when the graph does not reach
 * the exit: the check itself fails such a stage)
 */
export function routeSeconds(stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): number {
  let g: CheckGraph | null = null;
  validateStage(stage, { inspect: (x) => { g = x; } });
  const graph = g as CheckGraph | null;
  if (!graph) return NaN;
  const v = walkSpeed(P);
  const k = MODEL_TYPICAL.alpha / P.alpha;
  const A = TIME.ascent;
  const byKey = new Map<string, Platform>(graph.plats.map((p) => [graph.key(p), p]));
  const vines = new Map(stage.vines.map((q) => [`v${q.id}`, q]));
  const spans = (p: Platform, x: number) => x >= p.x - 4 && x <= p.x + p.width + 4;
  // (he starts on the piece under his spawn; the exit is the piece the totem stands on, or any piece across its x when it has no height)
  const under = (x: number, y: number) => graph.plats.filter((p) => spans(p, x) && p.y >= y - 4).sort((p, q) => p.y - q.y)[0];
  const start = under(stage.spawnX, stage.spawnY);
  const exitY = (stage as { exitTotemY?: number }).exitTotemY;
  // (the totem stands ON its piece, at its top: a piece further under it is somewhere else, not the exit; 12-09, every climb: 0 px)
  const goals = new Set(exitY !== undefined
    ? graph.plats.filter((p) => spans(p, stage.exitTotemX) && Math.abs(p.y - exitY) <= EXIT_ON)
    : graph.plats.filter((p) => spans(p, stage.exitTotemX)));
  if (!start || !goals.size) return NaN;
  const gapX = (p: Platform, q: Platform) => Math.max(0, q.x - (p.x + p.width), p.x - (q.x + q.width));
  const off = (p: Platform, x: number) => Math.max(0, p.x - x, x - (p.x + p.width));
  /** a jump or a drop from p to q: the old chain's hop (a hop2 where one jump, physics.ts JUMP_RISE, does not lift him that high), half a second for a step
   *  down, and the walk across the gap and half the landing (the chain walks half of each landing) */
  const hop = (p: Platform, q: Platform) => {
    const rise = p.y - q.y;
    return (rise > JUMP_RISE ? A.hop2 * k : rise > 0 ? A.hop * k : 0.5 * k) + (gapX(p, q) + 0.5 * q.width) / v;
  };
  const dist = new Map<string, number>([[graph.key(start), 0]]);
  const done = new Set<string>();
  for (;;) {
    let at: string | null = null;
    for (const [key, d] of dist) if (!done.has(key) && (at === null || d < dist.get(at)!)) at = key;
    if (at === null) return NaN;
    const p = byKey.get(at)!;
    if (goals.has(p)) return A.hop * k + dist.get(at)!;
    done.add(at);
    const base = dist.get(at)!;
    const relax = (key: string, c: number) => { if (byKey.has(key) && base + c < (dist.get(key) ?? Infinity)) dist.set(key, base + c); };
    for (const n of graph.adj.get(at) ?? []) {
      const q = byKey.get(n);
      if (q) { relax(n, hop(p, q)); continue; }
      const vn = vines.get(n);
      if (!vn) continue;
      // (a vine: walk to it, climb from where he grabs it to the piece he leaves it for, or swing across)
      for (const m of graph.adj.get(n) ?? []) {
        const r = byKey.get(m);
        if (!r) continue;
        relax(m, vn.vineType === 'swing_liana'
          ? A.swing * k + (gapX(p, r) + 0.5 * r.width) / v
          : off(p, vn.x) / v + Math.max(0, Math.min(p.y, vn.bottomY) - r.y) / TIME.climbSpeed + A.climbOverhead * k + (0.5 * r.width) / v);
      }
    }
  }
}

/** a stage's seconds as played (a laid climb along its route, the animals as modelAscent counts them; any other stage by modelStage) */
export function modelPlayed(stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): number {
  if (!isLaidClimb(stage)) return modelStage(stage, P).total;
  return routeSeconds(stage, P) + stage.enemies.reduce((acc, e) => acc + (e.type === 'eagle' ? 0 : P.fightGround), 0);
}
