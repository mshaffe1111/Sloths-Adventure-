import { GuideQueue, type MoveId } from '/home/user/Sloths-Adventure-/src/game/dotGuide.ts';
import { DotSay, gapFor } from '/home/user/Sloths-Adventure-/src/game/dotSay.ts';
import { engineGuideLine } from '/home/user/Sloths-Adventure-/src/game/dotLines.ts';
for (const help of ['reminders', 'teach', 'quiet'] as const) {
  const q = new GuideQueue(true, gapFor(help));
  q.readDone = true; q.fadeK = 3; q.seesScreen = false;
  const s = new DotSay(q, help, new Set(), new Set());
  const env = { danger: false, moveCount: (_m: MoveId) => 0 };
  const log: string[] = [];
  let t = 0;
  const step = (ms: number) => { for (const e = t + ms; t < e; t += 1000/30) { q.tick(t, env); for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key}${ev.type==='end'?' '+ev.why:''}`); } };
  step(5000);
  s.say({ key: 'story:4-3', text: "Don't look at my tail. It's molting season. That's a real season. I looked it up.", kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 }, t);
  step(3000);
  const l = engineGuideLine("A Heartbloom! And it's sitting right on the shrine door.", '4-3', { dot: true, ms: 3000, lock: true });
  log.push(`line: ${JSON.stringify(l)} allowed=${l ? s.allows(l) : '-'}`);
  if (l) s.say(l, t);
  for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key}${ev.type==='end'?' '+ev.why:''}`);
  step(20000);
  console.log(help, '\n ' + log.join('\n '));
}
