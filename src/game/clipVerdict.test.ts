// what the clip check may say (tools/perf/clipverdict.mjs): a place nobody looked at is never "stale", and never a pass
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verdictOf } from '../../tools/perf/clipverdict.mjs';

const at = (o: object) => verdictOf({ fresh: 0, known: 19, stale: [], missed: [], broke: [], fullRun: true, ...o } as never), K = Array.from({ length: 19 }, (_, i) => ({ kind: 'small', sel: `a${i}`, text: '' }));
test('all looked at: it passes, a new breach and a mended entry fail as ever', () => {
  assert.match(at({}).line, /^PASS \(19 known\)/); assert.equal(at({}).code, 0); assert.match(at({ fresh: 2 }).line, /^FAIL: 2 new breaches/); assert.equal(at({ fresh: 2 }).code, 1);
  assert.match(at({ stale: K.slice(0, 1) }).line, /^FAIL: 1 stale known entry/); assert.equal(at({ stale: K.slice(0, 1) }).code, 1); assert.equal(at({ stale: K, fullRun: false }).code, 0);
});
test('six walks broke off (12-30: it said "19 stale known entries"): NOT LOOKED AT, it fails, and nothing is stale', () => {
  const v = at({ known: 0, stale: K, broke: Array(6).fill('old up: Target closed') }); assert.match(v.line, /^FAIL: NOT LOOKED AT: 6 walks broke off/); assert.doesNotMatch(v.line, /stale/); assert.match(v.line, /do not take one off the list/); assert.equal(v.code, 2); assert.equal(v.staleN, 0);
});
test('one screen that did not open is enough, and a new breach beside it is still named first', () => {
  const v = at({ stale: K.slice(0, 3), missed: ['old up: Pause'] }); assert.match(v.line, /^FAIL: NOT LOOKED AT: 1 screen/); assert.equal(v.code, 2); const w = at({ fresh: 1, missed: ['old up: Pause'] }); assert.match(w.line, /^FAIL: 1 new breach; NOT LOOKED AT/); assert.equal(w.code, 1);
});
