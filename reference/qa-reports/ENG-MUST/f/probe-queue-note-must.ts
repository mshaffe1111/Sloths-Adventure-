import { GuideQueue, readMs, type MoveId } from '/home/user/Sloths-Adventure-/src/game/dotGuide.ts';
import { DotSay, gapFor } from '/home/user/Sloths-Adventure-/src/game/dotSay.ts';
import { engineGuideLine } from '/home/user/Sloths-Adventure-/src/game/dotLines.ts';
const note = "Pokey, the soldiers keep asking me how to make the flower open. I keep telling them it's a plant, not a door.\n\nGrandma said the Heartbloom only opens for people who aren't in a hurry. I always thought she was being poetic. I'm starting to think she was giving instructions.\n\nLove, M.";
for (const help of ['reminders', 'teach'] as const) {
  const q = new GuideQueue(true, gapFor(help)); q.readDone = true; q.fadeK = 3; q.seesScreen = true;
  const s = new DotSay(q, help, new Set(), new Set());
  const env = { danger: false, moveCount: (_m: MoveId) => 0 };
  let t = 0; const log: string[] = [];
  const step = (ms: number) => { for (const e = t + ms; t < e; t += 1000/30) { q.tick(t, env); if (q.cur && !q.cur.onScreen) q.onScreen(t); for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key.slice(0,24)}${ev.type==='end'?' '+ev.why:''}`); } };
  step(5000);
  const secs = Math.max(4, note.length / 14);
  const n = engineGuideLine(note, '4-3', { dot: true, ms: secs * 1000, who: 'Dot', laid: true })!;
  console.log(help, 'note kind', n.kind, 'laid', n.laid, 'ms', n.ms, 'readMs', readMs(note), 'hold', q.holdFor({ line: n, startedAt: 0, base: 0, n: 0 }));
  s.say(n, t); step(10000);
  const m = engineGuideLine("A Heartbloom! And it's sitting right on the shrine door.", '4-3', { dot: true, ms: 3000, lock: true })!;
  s.say(m, t); for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key.slice(0,24)}${ev.type==='end'?' '+ev.why:''}`);
  step(90000);
  console.log(' ' + log.join('\n '));
}
