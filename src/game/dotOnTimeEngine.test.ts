/**
 * ENG-DQ in the real engine (dotOnTime.test.ts holds the queue's own rules):
 *   - the exit: the level's closing lines are an exit moment (engine.ts linesHold, set by DotGuide.tsx from GuideQueue.ownPending). At the
 *     door the clear card waits while one of the level's own lines is still to be said or read, as it waits for a piece's exit moment: a new
 *     tap ends it, at most EXIT_LINES_MAX_S, and the wait is kept out of the stage's time. Unset (the tools and bots), nothing waits.
 *     (ENG-33N: on a fresh save 3-4's last line was queued at the shrine and the clear card took the screen before it showed.)
 *   - the hidden find's fern tip carries the fern's place (GuideOpts.pastX), so Dot's queue drops it once the fern is behind him.
 * The stage here is only a real stage that has both a plain shrine exit and a hidden find (any would do): no stage id in the engine.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { EXIT_LINES_MAX_S } from './engine.ts';

const STAGE = '3-5';
type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** stand him at the door and run until the clear card is called (or `secs` pass): when he reached the door, when it was called, its time */
function toTheDoor(hold: ((e: E, atDoor: number) => boolean) | null, pads: (t: number) => Record<string, unknown> = () => ({}), secs = 20) {
  try { localStorage.clear(); } catch { /* none */ }
  const sim = new RealPlay(STAGE, 1);
  const e = sim.e as unknown as E;
  let won = -1, timeSec = -1, door = -1;
  e.callbacks.onVictory = (_stars: number, t: number) => { won = e.gameTime; timeSec = t; };
  if (hold) e.linesHold = () => hold(e, door);
  const X = e.currentStage.exitTotemX as number, Y = e.currentStage.exitTotemY as number;
  for (let i = 0; i < 30 * secs && won < 0; i++) {
    if (i < 3) sim.stand(X - 5, Y);
    sim.frame(door < 0 ? {} : pads(e.gameTime - door) as never);
    if (door < 0 && e.exitTotemReached) door = e.gameTime;
  }
  return { door, won, timeSec, waited: won - door };
}

test('the exit: with no guide hooked (the tools, the bots) the clear card is called the step he reaches the door, as before', () => {
  const r = toTheDoor(null);
  assert.ok(r.door >= 0 && r.won >= 0, 'he reached the door and the stage cleared');
  assert.ok(r.waited <= 1 / 30 + 1e-6, `cleared ${r.waited.toFixed(3)} s after the door`);
});

test('the exit: the clear card waits while the level\'s line is still to be read, then comes at once; the wait is not in the stage\'s time', () => {
  const r = toTheDoor((e, door) => door < 0 || e.gameTime < door + 3);
  assert.ok(r.waited >= 3 - 1e-6 && r.waited <= 3 + 2 / 30, `the clear card came ${r.waited.toFixed(3)} s after the door (the line needed 3 s)`);
  assert.equal(r.timeSec, Math.round(r.door), `the stage's time is the time at the door (${r.timeSec} s), not the wait`);
});

test('the exit: the wait is bounded (EXIT_LINES_MAX_S), and a new tap ends it sooner', () => {
  const always = toTheDoor(() => true, () => ({}), EXIT_LINES_MAX_S + 5);
  assert.ok(always.waited >= EXIT_LINES_MAX_S - 1e-6 && always.waited <= EXIT_LINES_MAX_S + 2 / 30, `a line that never ends: the card came after ${always.waited.toFixed(2)} s`);
  const tapped = toTheDoor(() => true, (t) => (t >= 1 && t < 1.1 ? { punch: true } : {}));
  assert.ok(tapped.waited >= 1 - 1e-6 && tapped.waited <= 1.2, `a tap 1 s in: the card came ${tapped.waited.toFixed(2)} s after the door`);
});

test('the hidden find\'s fern tip carries the fern\'s place (GuideOpts.pastX = the find\'s x), and so does the reminder after two passes', () => {
  try { localStorage.clear(); } catch { /* none */ }
  const sim = new RealPlay(STAGE, 1);
  const e = sim.e as unknown as E;
  const fern = (e.collectibles as E[]).find((c) => c.type === 'find' && c.hidden);
  assert.ok(fern, 'the stage hides a find in a fern');
  const said: Array<{ text: string; o?: E }> = [];
  e.callbacks.onGuide = (text: string, _s: number, passed?: boolean, o?: E) => { if (text && !passed) said.push({ text, o }); };
  for (let i = 0; i < 20; i++) {
    sim.stand(fern.x - 100, fern.y + 26);
    sim.frame({});
  }
  const tip = said.find((s) => /fern looks different/i.test(s.text));
  assert.ok(tip, `the fern tip was said beside it (said: ${said.map((s) => s.text.slice(0, 30)).join(' | ')})`);
  assert.equal(tip!.o?.pastX, fern.x, 'with the fern\'s x');
});
