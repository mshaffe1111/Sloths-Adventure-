// ENG-WIND job 6: does any line Dot puts up on 1-1 (castBots' middle Normal, seeds 1-3) carry the 'still' words takeIn learns?
import './src/game/headlessDom.ts';
import { firstTimer } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
const STILL = /\b(stand still|stay still|keep still|wait (here|for|under|on)|stand (on|under|here))\b/;
for (const s of [1, 2, 3]) {
  const r: any = firstTimer('1-1', s, (CAST_BOTS as any).middle.normal, { cap: 1200, dotSetting: true });
  const lines = (r.dot?.lines ?? r.lines ?? []).map((l: any) => l.text ?? l);
  console.log(`1-1 s${s}: end ${r.end} lines ${lines.length} still-lines ${lines.filter((t: string) => STILL.test(String(t).toLowerCase())).join(' | ') || 'none'}`);
}
