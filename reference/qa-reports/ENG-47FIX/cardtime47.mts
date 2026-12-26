/**
 * ENG-47FIX job 3: where the clear card's time comes from on 4-7. The scripted quick run (quick47.mts's player), then hands off
 * until the engine calls onVictory; prints game time at the shrine reach, cheerAt, exitHeld, the time onVictory sends, and game
 * time at the call.   npx tsx reference/qa-reports/ENG-47FIX/cardtime47.mts [normal|easy] [stage]
 */
import '../../../src/game/headlessDom.ts';
import { RealPlay, DT } from '../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { MARKS_47 } from '../../../src/game/direct/level47.ts';

const s = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(s);
const cfg = { ...generateAllLevels().find((l) => l.id === '4-7')!, unlocked: true };
const M = MARKS_47[s] as any;
const r = new RealPlay('4-7', 1, cfg as never);
r.useRealInput();
const e = r.e as any;
let victory: any = null;
const was = e.callbacks.onVictory;
e.callbacks.onVictory = (stars: number, timeSec: number, score: number) => { victory = { stars, timeSec, score, gameTime: +e.gameTime.toFixed(2), exitHeld: +e.exitHeld.toFixed(2), cheerAt: e.player.cheerAt }; was?.(stars, timeSec, score); };
const leafLips: number[] = [M.lipB.x, M.lipC.x, M.sprayLip.x, M.chainLip.x, ...(M.leafLips ?? [])];
const vines = r.vines.map((v: any) => ({ x: v.x, top: v.topY, bottom: v.bottomY }));
let holding = false, frames = 0, reachG = -1, reachF = -1;
for (; frames < 30 * 600 && !victory; frames++) {
  const p = r.p as any;
  const pad: any = {};
  if (reachG < 0) {
    pad.right = true;
    if (p.climbing) pad.up = true;
    else if (p.grounded) {
      holding = false;
      const v = vines.find((q: any) => q.x > p.x - 30 && q.x < p.x + 40 && p.y > q.top + 20 && p.y <= q.bottom + 30);
      if (v) pad.up = true;
      const lip = leafLips.find((x) => x - p.x > 0 && x - p.x <= 45 + Math.max(0, p.vx) * DT);
      if (lip !== undefined) { pad.press = true; pad.jump = true; holding = true; }
    } else if (holding) pad.jump = true;
  }
  r.frame(pad);
  if (reachG < 0 && e.exitTotemReached) { reachG = +e.gameTime.toFixed(2); reachF = frames + 1; }
}
console.log(JSON.stringify({ setting: s, frames, framesTime: +(frames * DT).toFixed(2), reachFrame: reachF, reachFrameTime: +(reachF * DT).toFixed(2), reachGameTime: reachG, victory, cardShows: victory ? `${Math.floor(victory.timeSec / 60)}:${String(victory.timeSec % 60).padStart(2, '0')}` : null }));
