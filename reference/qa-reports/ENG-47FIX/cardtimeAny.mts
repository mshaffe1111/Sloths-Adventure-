/**
 * ENG-47FIX job 3, other stages: set down on the floor under the shrine 160 px short of it, walk in, hands off; the time onVictory
 * sends vs the game time at the reach, and what the exit held after it (exitHeld).
 *   npx tsx reference/qa-reports/ENG-47FIX/cardtimeAny.mts <id,id> [normal|easy]
 */
import '../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
setDifficulty((process.argv[3] ?? 'normal') as 'normal' | 'easy');
for (const id of process.argv[2].split(',')) {
  const r: any = new RealPlay(id, 1);
  const e = r.e, st = e.currentStage;
  // (the goal met, as at a run's end: the door open)
  const P = (r.platforms as any[]).filter((p) => !p.broken);
  const fl = P.filter((p) => st.exitTotemX >= p.x && st.exitTotemX <= p.x + p.width && p.y >= st.exitTotemY - 60).sort((a, b) => a.y - b.y)[0];
  const dir = st.spawnX > st.exitTotemX ? -1 : 1;
  Object.assign(e.player, { x: st.exitTotemX - dir * 160, y: fl.y - e.player.height, vx: 0, vy: 0 });
  e.gameTime = 100;
  let reachG = -1, vic: any = null, held = 0;
  e.callbacks.onVictory = (_s: number, t: number) => { vic = { timeSec: t, gameTime: +e.gameTime.toFixed(2), exitHeld: +e.exitHeld.toFixed(2) }; };
  for (let i = 0; i < 30 * 60 && !vic; i++) {
    r.frame(reachG < 0 ? (dir > 0 ? { right: true } : { left: true }) : {});
    if (reachG < 0 && e.exitTotemReached) reachG = +e.gameTime.toFixed(2);
    if (reachG >= 0 && e.pieces?.length && e.pieces.some((p: any) => p.exitHolds?.())) held++;
  }
  console.log(`${id}: reach ${reachG} s; onVictory ${JSON.stringify(vic)}; frames a piece held the exit ${held}; ${vic && reachG >= 0 ? (Math.abs(vic.timeSec - reachG) <= 0.51 ? 'CARD = REACH (+-0.5 s, the round)' : 'CARD != REACH') : 'NO CLEAR (door sealed or not reached)'}`);
}
