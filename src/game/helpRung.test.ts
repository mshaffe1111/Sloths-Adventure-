// The first rung off 1-1 (helpRung.ts), the count and the words on their own: the 3rd put-back at a piece says its line, once a run; a
// put-back never resets; standing past the piece along the travel does (a run, a climb); the stage's end clears all. NO NEW WORDS: every
// line is one the game already teaches (dotLinesData.ts, LESSON_DOT, the ladder's MOVE_LINES), and the shapes with none are listed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PutBackWatch, RUNG_WORDS, rungLine, untaught, type RungPiece } from './helpRung.ts';
import { HELP_LINES, MOVE_LINES, RUNGS, helpGuideLine, helpLineOnScreen, isHelpLine, rungLinesClear, rungSaid, takeHelpOnScreen } from './helpLadder.ts';
import { ALL_DOT_LINES } from './dotLines.ts';
import { LESSON_DOT } from './lessons.ts';
import { MODES } from './stageModes.ts';

const gap = (past = 1000): RungPiece => ({ k: 'gap:7:r', kind: 'gap', move: 'single', past });

test('the 3rd put-back at a piece says its line, a 4th does not; the rung is the ladder\'s own 3', () => {
  const w = new PutBackWatch(MODES.right, 'x');
  assert.equal(RUNGS.move, 3);
  assert.deepEqual([1, 2, 3, 4, 5].map(() => w.putBack(gap()).say), [false, false, true, false, false]);
  assert.equal(w.count('gap:7:r'), 5);
});

test('counted per piece: three at three pieces say nothing', () => {
  const w = new PutBackWatch(MODES.right, 'x');
  for (const k of ['a', 'b', 'c']) assert.equal(w.putBack({ ...gap(), k }).say, false);
  for (const k of ['a', 'b']) assert.equal(w.putBack({ ...gap(), k }).say, false);
  assert.equal(w.putBack({ ...gap(), k: 'a' }).say, true);
});

test('standing past resets the count (a run, and a climb); standing short of it does not; the line is still once a run', () => {
  const w = new PutBackWatch(MODES.right, 'x');
  w.putBack(gap(1000));
  w.putBack(gap(1000));
  w.stood({ x: 999, y: 0 });
  assert.equal(w.count('gap:7:r'), 2, 'short of it: kept');
  w.stood({ x: 1000, y: 0 });
  assert.equal(w.count('gap:7:r'), 0, 'past it: reset');
  assert.deepEqual([1, 2, 3].map(() => w.putBack(gap(1000)).say), [false, false, true]);
  w.stood({ x: 1200, y: 0 });
  assert.deepEqual([1, 2, 3, 4].map(() => w.putBack(gap(1000)).say), [false, false, false, false], 'told once a run: never again');
  const up = new PutBackWatch(MODES.up, 'y');
  up.putBack({ ...gap(400), k: 'u' });
  up.stood({ x: 0, y: 401 });
  assert.equal(up.count('u'), 1, 'a climb: under it, kept');
  up.stood({ x: 0, y: 400 });
  assert.equal(up.count('u'), 0, 'up at it: reset');
});

test('the stage ending clears every count and every line told', () => {
  const w = new PutBackWatch(MODES.right, 'x');
  for (let i = 0; i < 3; i++) w.putBack(gap());
  w.end();
  assert.equal(w.count('gap:7:r'), 0);
  assert.deepEqual([1, 2, 3].map(() => w.putBack(gap()).say), [false, false, true]);
});

test('NO NEW WORDS: every rung line is a line the game already teaches', () => {
  const taught = new Set<string>([
    ...ALL_DOT_LINES.map((l) => l.text).filter((t): t is string => !!t),
    ...Object.values(LESSON_DOT).flatMap((d) => [d.pad, d.keys, d.padHeld, d.keysHeld]).filter((t): t is string => !!t),
    ...Object.values(MOVE_LINES).flatMap((m) => [m.touch, m.pad]),
  ]);
  for (const [m, words] of Object.entries(RUNG_WORDS)) for (const [s, t] of Object.entries(words)) assert.ok(t && taught.has(t), `${m} (${s}): "${t}" is taught`);
});

test('the line by control shape: a liana, a root, a gap, a crumble', () => {
  assert.equal(rungLine('leap', 'screen'), 'Flick up as you swing forward to leap.');
  assert.equal(rungLine('leap', 'pad'), 'Press Jump as you swing forward.');
  assert.equal(rungLine('leap', 'keys'), 'Press Space as you swing forward.');
  assert.equal(rungLine('grab', 'screen'), 'Flick up into the vine to grab it.');
  assert.equal(rungLine('creep', 'screen'), 'Slide your thumb to creep along.');
  assert.equal(rungLine('double', 'screen'), MOVE_LINES.double.touch);
  assert.equal(rungLine('double', 'pad'), MOVE_LINES.double.pad);
  assert.equal(rungLine('cross', 'keys'), "Shaky branches drop. Don't stop on them!");
});

test('a piece kind with no taught line for a control shape says nothing, and is listed for the lead', () => {
  assert.equal(rungLine('creep', 'pad'), null);
  assert.equal(rungLine('creep', 'keys'), null);
  assert.equal(rungLine('ride', 'pad'), null);
  assert.deepEqual(untaught(), ['creep (pad)', 'creep (keys)', 'ride (pad)', 'ride (keys)', 'drift (pad)', 'drift (keys)']);
});

test("a rung line is help only once the rung says it (a lesson's own words stay a lesson's): struggle help, never on Quiet", () => {
  rungLinesClear();
  const t = rungLine('leap', 'pad')!;
  assert.ok(!HELP_LINES.has(t));
  assert.equal(helpGuideLine(t, 'teach'), undefined, 'before the rung says it: not a help line');
  helpLineOnScreen(t);
  assert.equal(takeHelpOnScreen(), null);
  rungSaid(t);
  assert.ok(isHelpLine(t));
  assert.equal(helpGuideLine(t, 'quiet'), null, 'Quiet: nothing');
  assert.equal(helpGuideLine(t, 'teach')?.kind, 'struggle', 'Help: struggle help');
  assert.equal(helpGuideLine(t, 'reminders')?.kind, 'struggle', 'Tips: struggle help');
  helpLineOnScreen(t);
  assert.equal(takeHelpOnScreen(), t, 'its 8 s count from when it is on screen, as the ladder\'s');
  rungLinesClear();
  assert.ok(!isHelpLine(t), 'the stage ended: a lesson line again');
});

// (ENG-MUST (B), the lead's ruling 12-15 6:43 PM: this pinned the 3x WITH the rung's line waiting; rewritten: it comes once the card ahead
//  has had its reading time, never dropped)
test("the rung's line comes once an unread lesson card ahead of it has had its reading time, as 1-1's does (helpLineWait.test.ts)", async () => {
  const { FADE_K, GuideQueue, readMs } = await import('./dotGuide.ts');
  const { pushHelpLine } = await import('./helpLadder.ts');
  const env = { danger: false, moveCount: () => 0, stale: () => false };
  const t = rungLine('leap', 'screen')!;
  rungSaid(t);
  const q = new GuideQueue(true);
  q.fadeK = FADE_K;
  q.push({ key: 'lesson:fruit:0', text: 'Run through petals to pick them up. Some stages ask you to gather a number of them before the exit opens.', kind: 'info', who: 'Dot', source: 'lesson', soon: true, waitMs: 9000 }, 0);
  let at = -1, cardAt = -1;
  for (let now = 0; now <= 60000 && at < 0; now += 100) {
    if (now === 3000) pushHelpLine(q, helpGuideLine(t, 'teach') as never, now);
    q.tick(now, env as never);
    if (cardAt < 0 && q.cur?.line.key === 'lesson:fruit:0') cardAt = now;
    if (q.cur?.line.text === t) at = now;
  }
  rungLinesClear();
  const read = cardAt + readMs('Run through petals to pick them up. Some stages ask you to gather a number of them before the exit opens.');
  assert.ok(at >= read && at <= read + 1000, `on her card once the card ahead was read (${at} ms; read at ${read}), not its ${FADE_K}x`);
});
