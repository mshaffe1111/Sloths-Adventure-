/** A LINE OF DOT'S THAT STEPS OUT OF A REVEAL'S WAY, AND WHOSE MOMENT PASSES THEN (dotGuide.ts stepsAside; ENG-W6LIGHTS, 1-10 on the real page, 12-30): it had been up, so it goes at once, and the next one is up at its own time */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, stepsAside, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';

const env = { danger: false, moveCount: () => 0 } as unknown as TickEnv;
const line = (t: string, help = false): GuideLine => engineGuideLine(t, '1-10', { dot: true, who: 'Dot', laid: true, ...(help ? { lost: { key: `engine:${t}` } } : {}) })!, HELP = 'Once round him, then up!', NEXT = 'He\'s a bridge! Walk up him!';
const at = (q: GuideQueue, from: number, to: number) => { let up: string | null = null; for (let t = from; t <= to; t += 33) up = q.tick(t, env)?.line.text ?? null; return up; };
const upFor = (ms: number) => { const q = new GuideQueue(true); q.readDone = true; q.fadeK = FADE_K; q.push(line(HELP, true), 0); assert.equal(at(q, 0, ms), HELP); return q; };
/** and it is up again: when */ const back = (q: GuideQueue, from: number) => { for (let t = from; t < from + 3000; t += 33) if (q.tick(t, env)) return t; assert.fail('it comes back after'); };
const passed = (q: GuideQueue, now: number) => q.clear((l) => l.text === HELP, now);

test('read, put aside by a reveal, up again for a frame: as its moment passes it is gone at once', () => {
  const T = 3700, q = upFor(T); stepsAside(q, T); const B = back(q, T + 33); passed(q, B + 33); assert.equal(q.cur, null);
  q.push(line(NEXT), B + 66); let t = B + 66; while (q.tick(t, env)?.line.text !== NEXT) { t += 33; assert.ok(t < B + 1200, 'the next one waits for nothing'); }
});
test('one that had only just come up when the reveal began keeps its minimum time, as every line does', () => {
  const q = upFor(300); stepsAside(q, 300); const B = back(q, 333); passed(q, B + 33); assert.ok(q.cur); assert.ok(at(q, B + 66, B + GUIDE.minShowMs - 100)); assert.equal(at(q, B + GUIDE.minShowMs - 67, B + GUIDE.minShowMs + 400), null);
});
test('one nobody put aside: the same as ever', () => { const q = upFor(300); passed(q, 330); assert.ok(q.cur, 'not yet'); const r = upFor(3000); passed(r, 3030); assert.equal(r.cur, null); });
test('one he has read and left does not come back', () => { const q = upFor(3000); q.cur!.away = true; stepsAside(q, 3000); assert.equal(at(q, 3033, 5000), null); });
