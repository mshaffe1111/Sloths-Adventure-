import { GuideQueue, type MoveId, type GuideLine } from '/home/user/Sloths-Adventure-/src/game/dotGuide.ts';
import { DotSay, gapFor } from '/home/user/Sloths-Adventure-/src/game/dotSay.ts';
import { engineGuideLine } from '/home/user/Sloths-Adventure-/src/game/dotLines.ts';
const cases: Array<[string, () => GuideLine | null]> = [
  ['warn-must', () => engineGuideLine("This river's deep. Watch your step.", '4-3', { dot: true, ms: 3000, warn: true })],
  ['danger', () => ({ key: 'd', text: 'Here it comes! Slide down in a bush!', kind: 'danger', who: 'Dot', source: 'engine' })],
  ['lock-other', () => engineGuideLine('Sealed: collect 3 more petals first.', '4-3', { dot: true, ms: 3000, lock: true })],
];
for (const [name, mk] of cases) for (const help of ['reminders', 'teach', 'quiet'] as const) {
  const q = new GuideQueue(true, gapFor(help)); q.readDone = true; q.fadeK = 3;
  const s = new DotSay(q, help, new Set(), new Set());
  const env = { danger: false, moveCount: (_m: MoveId) => 0 };
  let t = 0; const log: string[] = [];
  const step = (ms: number) => { for (const e = t + ms; t < e; t += 1000/30) { q.tick(t, env); for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key.slice(0,20)}${ev.type==='end'?' '+ev.why:''}`); } };
  step(5000);
  const first = mk(); if (!first) { console.log(name, help, 'first null'); continue; }
  s.say(first, t); for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key.slice(0,20)}`);
  step(2000);
  const sent = Math.round(t);
  const l = engineGuideLine("A Heartbloom! And it's sitting right on the shrine door.", '4-3', { dot: true, ms: 3000, lock: true })!;
  s.say(l, t); for (const ev of q.drain()) log.push(`${Math.round(t)} ${ev.type} ${ev.show.line.key.slice(0,20)}`);
  step(25000);
  const st = log.find((x) => x.includes('start engine:A Heart'));
  console.log(name.padEnd(10), help.padEnd(9), 'first kind', first.kind, '| must sent', sent, '->', st ?? 'NEVER');
}
