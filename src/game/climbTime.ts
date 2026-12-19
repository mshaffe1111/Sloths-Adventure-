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
import { MODEL_TYPICAL, modelStage, patienceSeconds, playedDiveSeconds, playedKnotSeconds, playedRoute, type ModelParams } from './stageTime.ts';

/** a climb whose builder recorded no route to time it by: no chain of steps, no gen2 tower */
export function isLaidClimb(stage: GeneratedStage): boolean {
  const tower = (stage as { gen2?: { tower?: unknown } }).gen2?.tower;
  return stage.config.objectiveType === 'ascent' && !stage.meta?.ascentChain?.length && tower === undefined;
}

/**
 * The seconds of a laid climb's quickest route, start to exit, over the level check's reach graph (NaN when the graph does not reach
 * the exit: the check itself fails such a stage). The route itself is stageTime.ts playedRoute now, which modelStage reads too (ENG-43A
 * job 3)
 */
export function routeSeconds(stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): number {
  return playedRoute(stage, P)?.seconds ?? NaN;
}

/**
 * a stage's seconds as played (a laid climb along its route, his wait at the patience spots on it (stageTime.ts patienceSeconds) and at
 * Dot's knots (stageTime.ts playedKnotSeconds: the bots wait at every knot), the same terms the time model adds, and the animals as
 * modelAscent counts them; any other stage by modelStage)
 */
export function modelPlayed(stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): number {
  if (!isLaidClimb(stage)) return modelStage(stage, P).total;
  const r = playedRoute(stage, P);
  if (!r) return NaN;
  return r.seconds + patienceSeconds(stage, r.through) + playedKnotSeconds(stage, P) + playedDiveSeconds(stage, P) + stage.enemies.reduce((acc, e) => acc + (e.type === 'eagle' ? 0 : P.fightGround), 0);
}
