// two stage teach lines a few seconds apart, on Tips (the default) and Help, calm queue (Worlds 1-4): when is each said?
import { GuideQueue, CALM, TIPS_GAP_MS, readMs } from '/home/user/Sloths-Adventure-/src/game/dotGuide.ts';
import { engineGuideLine } from '/home/user/Sloths-Adventure-/src/game/dotLines.ts';
const A = 'Stand still. Glowworms wake for still sloths!', B = "Then drop! Little drops don't hurt.";
const env = () => ({ danger: false, moveCount: () => 0 });
for (const [name, gap] of [['Tips', TIPS_GAP_MS], ['Help', CALM.gapMs]] as const) for (const dt of [1000, 3000, 5000, 8000]) {
  const q = new GuideQueue(true, gap);
  const a = engineGuideLine(A, '3-1', { dot: true, ms: 3600, teach: true })!, b = engineGuideLine(B, '3-1', { dot: true, ms: 3600, teach: true })!;
  const t0 = 10000; let atA = -1, atB = -1, upB = 0;
  for (let t = CALM.startMs; t <= 90000; t += 100) {
    if (t === t0) q.push(a, t);
    if (t === t0 + dt) q.push(b, t);
    const k = q.tick(t, env())?.line.key;
    if (k === a.key && atA < 0) atA = t;
    if (k === b.key) { if (atB < 0) atB = t; upB += 100; }
  }
  console.log(`${name} B pushed +${dt} ms: A said ${atA - t0} ms, B said ${atB < 0 ? 'NEVER' : atB - t0} ms after A's push (B up ${upB} ms; A reads ${readMs(A)} ms); B kind ${b.kind} soon ${b.soon}`);
}
