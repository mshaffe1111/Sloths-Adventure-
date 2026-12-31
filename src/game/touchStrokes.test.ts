/**
 * AN IMPERFECT THUMB IS UNDERSTOOD (ENG-W5D, the lead's order of 12-28; READ-2's four holes): two hundred uneven strokes of each kind through the phone's own chain (tools/qa/strokeTable.ts, always the
 * same ones). Of the meant ones hardly any is lost; of those he never meant, none does anything.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, stroke } from './touchRig.ts';
import { strokes } from '../../tools/qa/strokeTable.ts';
import type { Platform, Vine } from './types.ts';

/** how many of 200 may be lost, by row */
const LOST: Record<string, number> = {
  'he runs: a swipe': 1,
  'he jumps: a sloppy flick up': 1,
  'he jumps: a resting thumb pulls up': 1,
  'he takes the vine he stands at: a sloppy flick up': 3,
  'he takes the vine he stands at: a slow swipe up': 1,
  'he runs from a vine he stands at: a slanted swipe': 3,
  // (as the game has always had it, and no fewer. A freer rule let go of 45 of 50 more of these, and of 35 more recorded thumbs, and 21 of those players climbed on with their next touch: they had not meant it; 12-30)
  'he lets go: a quick flick up and over': 59,
  'he lets go: a resting thumb pulls up and over': 111,
  'he lets go of a liana: a quick flick up and over': 59,
  'he lets go of a liana: a resting thumb pulls up and over': 55,
  'he runs, the second thumb flicks up, sloppy': 1,
  'he ducks: a sloppy pull down': 1,
  'he ducks: a resting thumb pulls down': 1,
  'he runs, the second thumb pulls down': 1,
  'he lets go of a rope: a sloppy pull down': 1,
  'he lets go of a rope: the second thumb pulls down': 1,
  'he hops out of a duck: a pull down, a rest, a flick up past where it began': 1,
  'he hops out of a duck: a pull down, a rest, a quick flick up as far': 45,
};
for (const q of strokes(200)) {
  if (!q.meant) test(q.name, () => assert.equal(q.bad, 0, `${q.bad} of ${q.n}`));
  else if (q.name in LOST) test(q.name, () => assert.ok(q.bad <= LOST[q.name], `${q.bad} of ${q.n} lost, at most ${LOST[q.name]}`));
}
test("A QUICK FLICK AT A VINE'S FOOT is the hop into it that it always was, not a slow climb; a slow one takes hold and climbs", () => {
  for (const w of [390, 844]) { const r = new TouchRig('3-5', 1, w), Y = 2000; r.r.bare([{ id: 1, x: 0, y: Y, width: 4000, height: 600, type: 'solid' } as unknown as Platform], [{ id: 1, x: 1500, topY: Y - 700, bottomY: Y, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' } as unknown as Vine]);
    const said = (ms: number) => { r.p.climbing = false; r.r.stand(1500, Y); r.clear(); r.run(500); r.push(stroke(1, [[0, w * 0.35, 600], [ms, w * 0.35 + 6, 540]])); let on = false; r.run(ms + 300, () => { on ||= !!r.p.climbing; }); return { on, hop: r.words().some((q) => q.startsWith('jump:')) }; };
    assert.deepEqual(said(100), { on: true, hop: true }); assert.deepEqual(said(450), { on: true, hop: false }); }
});
