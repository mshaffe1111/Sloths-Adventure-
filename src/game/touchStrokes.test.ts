/**
 * AN IMPERFECT THUMB IS UNDERSTOOD (ENG-W5D, the lead's order of 12-28; READ-2's four holes): two hundred uneven strokes of each kind through the phone's own chain (tools/qa/strokeTable.ts, always the
 * same ones). Of the meant ones hardly any is lost; of those he never meant, none does anything.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strokes } from '../../tools/qa/strokeTable.ts';

/** how many of 200 may be lost, by row */
const LOST: Record<string, number> = {
  'he runs: a swipe': 0,
  'he jumps: a sloppy flick up': 4,
  'he jumps: a resting thumb pulls up': 0,
  'he runs, the second thumb flicks up, sloppy': 8,
  'he takes the vine he stands at: a sloppy flick up': 2,
  'he takes the vine he stands at: a slow swipe up': 0,
  'he runs from a vine he stands at: a slanted swipe': 4,
  'he lets go: a quick flick up and over': 14,
  'he lets go: a resting thumb pulls up and over': 6,
  'he lets go of a liana: a quick flick up and over': 34,
  'he lets go of a liana: a resting thumb pulls up and over': 8,
};
for (const q of strokes(200)) {
  if (!q.meant) test(q.name, () => assert.equal(q.bad, 0, `${q.bad} of ${q.n}`));
  else if (q.name in LOST) test(q.name, () => assert.ok(q.bad <= LOST[q.name], `${q.bad} of ${q.n} lost, at most ${LOST[q.name]}`));
}
