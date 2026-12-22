/**
 * ENG-47FIX job 4 (the lead's brief 12-20): A WAYSIDE CARD SAID AND DROPPED IS NEVER SAID AGAIN IN THE STAGE. 4-7 on the page (DIRECT-47B,
 * c2e375047, both shapes): way.4-7 (Petal's wayside card) went up at x ~25,200, the level's warm-air teach line came in over it at ~25,600,
 * and the card came BACK at x 34,526, 9,000 px past its moment, on the next climb. ENG-CARDLIFE (3)'s place limit (LATE.px) held only a
 * card a must or a warning cut; one the level's own teach line cut came back anywhere. The rule now: a wayside line (ruling 2's, laid or a
 * story aside) waiting to come back comes back only while he is within LATE.px of where it first went up; past that it is dropped.
 * Pins: cut near its spot it still comes back once, in full (ENG-MUST (3)); on a climb, x standing still, it still comes back.
 * Driven as the page drives the queue: a tick every 33 ms, her card on screen as it starts, his x by game time.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE, GuideQueue, LATE, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';

const WAY: GuideLine = { key: 'story:half', text: "Dot turns her bare patch away so it won't show. It shows.", kind: 'story', who: 'Petal', source: 'story', waitMs: 60000 };
const WARM = engineGuideLine('Warm air off the falls! Open your leaf and ride it up.', '4-7', { dot: true, ms: 4000, teach: true })!;

/** the wayside card at t 5 s, the teach line `cutAt` ms later; his x by time (ms); returns each start of the wayside card (t, x) */
function play(xAt: (ms: number) => number, cutAt: number, landAfter = 0): { starts: Array<{ t: number; x: number }>; cut: boolean; teachAt: number } {
  const q = new GuideQueue(true, 30000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  const starts: Array<{ t: number; x: number }> = [];
  let cut = false;
  let teachAt = -1;
  const env = (t: number): TickEnv => ({ danger: false, moveCount: () => 0, px: xAt(t) });
  for (let t = 0; t <= 120000; t += 1000 / 30) {
    if (Math.abs(t - 5000) < 17) q.push(WAY, t);
    if (Math.abs(t - (5000 + cutAt)) < 17) q.push(WARM, t);
    q.tick(t, env(t));
    for (const ev of q.drain()) {
      if (ev.type === 'start' && ev.show.line.key === WAY.key) starts.push({ t, x: xAt(t) });
      if (ev.type === 'start' && ev.show.line.key === WARM.key) teachAt = t;
      if (ev.type === 'end' && ev.show.line.key === WAY.key && ev.why === 'cut') cut = true;
    }
    if (q.cur && !q.cur.onScreen && t - q.cur.startedAt >= landAfter) q.onScreen(t);
  }
  return { starts, cut, teachAt };
}

test("4-7's shape (the lead 4:23 PM): cut HALF-READ by the level's teach line, he runs on 9,000 px: it comes back once, whole; cut after its full read time, never again", async () => {
  const { readMs } = await import('./dotGuide.ts');
  const full = readMs(WAY.text);
  // (he runs right at 300 px/s from x 25,200, as the adult does there; cut 1.0 s in (the page's moment) and after the minimum: half-read)
  for (const cutAt of [1000, GUIDE.minShowMs + 200]) {
    const r = play((t) => 25200 + 0.3 * Math.max(0, t - 5000), cutAt);
    assert.ok(r.teachAt > 0 && r.cut, `cut at ${cutAt} ms: the teach line came in over it`);
    assert.equal(r.starts.length, 2, `cut at ${cutAt} ms (half-read, ${full} ms to read): back once: ${r.starts.map((s) => `x${Math.round(s.x)}@${Math.round(s.t)}`).join(', ')}`);
  }
});

test('pin: a wayside card cut before Dot has landed with it (never on screen) still comes next, wherever he is (queueThree 4c)', () => {
  const r = play((t) => 25200 + 0.3 * Math.max(0, t - 5000), 300, GUIDE.flyMs);
  assert.ok(r.starts.length >= 2, `it comes again: ${r.starts.map((s) => `x${Math.round(s.x)}@${Math.round(s.t)}`).join(', ')}`);
});

test('pin: cut near its spot (he stands while the teach line is read), it still comes back once, within LATE.px of where it went up', () => {
  const xAt = (t: number) => (t < 5000 + GUIDE.minShowMs + 200 ? 25200 + 0.1 * Math.max(0, t - 5000) : 25400);
  const r = play(xAt, GUIDE.minShowMs + 200);
  assert.ok(r.cut, 'cut');
  assert.equal(r.starts.length, 2, `back once: ${r.starts.map((s) => `x${Math.round(s.x)}@${Math.round(s.t)}`).join(', ')}`);
  assert.ok(Math.abs(r.starts[1].x - r.starts[0].x) <= LATE.px, 'near its spot');
});

// Item 3 (the lead 3:38 PM): a 1 s showing that is then cut is not "seen". A wayside card does not START when the level's own line is laid
// within a whole card's reach ahead of him (Dot's flight + the card's reading time at his speed, storyHoldPx; ENG-WATCH3, it was the card's minimum); it waits, its moment held,
// until that line is done, then shows once, whole. 4-7's shape: way.4-7 due at x 25,200, the warm-air teach laid at 25,500, he runs 285 px/s.
test("item 3: the wayside card waits for the level's teach line laid just ahead, then shows once, whole, after it", async () => {
  const { storyHoldPx } = await import('./dotGuide.ts');
  const q = new GuideQueue(true, 30000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  const speed = 285;
  const xAt = (t: number) => 25000 + (speed * Math.max(0, t - 4300)) / 1000;
  const laidAt = 25500;
  let warmPushed = false;
  const ev: Array<{ key: string; type: string; t: number; x: number; why?: string }> = [];
  for (let t = 0; t <= 60000; t += 1000 / 30) {
    const x = xAt(t);
    if (Math.abs(t - 5000) < 17) q.push(WAY, t);
    if (!warmPushed && x >= laidAt) { warmPushed = true; q.push(WARM, t); }
    q.tick(t, { danger: false, moveCount: () => 0, px: x, laidWhole: () => !warmPushed && laidAt - x >= 0 && laidAt - x <= storyHoldPx(WAY, speed, speed) });
    for (const e of q.drain()) ev.push({ key: e.show.line.key, type: e.type, t, x, ...(e.type === 'end' ? { why: e.why } : {}) });
    if (q.cur && !q.cur.onScreen) q.onScreen(t);
  }
  const wayStarts = ev.filter((e) => e.key === WAY.key && e.type === 'start');
  const warmStart = ev.find((e) => e.key === WARM.key && e.type === 'start');
  assert.equal(wayStarts.length, 1, `once: ${ev.map((e) => `${e.type} ${e.key} x${Math.round(e.x)}`).join(', ')}`);
  assert.ok(warmStart && wayStarts[0].t > warmStart.t, 'after the teach line');
  const wayEnd = ev.find((e) => e.key === WAY.key && e.type === 'end');
  assert.ok(!wayEnd || (wayEnd.t - wayStarts[0].t >= GUIDE.minShowMs && wayEnd.why !== 'cut'), `whole: up ${wayEnd ? wayEnd.t - wayStarts[0].t : 'to the end'} ms`);
});

test('item 3 pin: with no level line laid ahead, the wayside card starts at once, as before', () => {
  const r = play((t) => 25200 + 0.3 * Math.max(0, t - 5000), 60000);
  assert.equal(r.starts.length, 1);
  assert.ok(r.starts[0].t < 5000 + 1000, `at once: ${Math.round(r.starts[0].t)} ms`);
});

test('item 3 guard (the lead 3:57 PM): a held wayside card never starts within the goal lesson\'s ask distance of the door', async () => {
  const { storyHoldPx } = await import('./dotGuide.ts');
  const { GOAL_ASK_PX } = await import('./lessons.ts');
  const q = new GuideQueue(true, 30000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  // (the door 300 px past the teach line's spot: by the time the teach line is done he is within the ask distance)
  const speed = 285, laidAt = 25500, door = laidAt + 300;
  const xAt = (t: number) => Math.min(door - 20, 25000 + (speed * Math.max(0, t - 4300)) / 1000);
  let warmPushed = false;
  const starts: number[] = [];
  for (let t = 0; t <= 40000; t += 1000 / 30) {
    const x = xAt(t);
    if (Math.abs(t - 5000) < 17) q.push(WAY, t);
    if (!warmPushed && x >= laidAt) { warmPushed = true; q.push(WARM, t); }
    q.tick(t, { danger: false, moveCount: () => 0, px: x, laidWhole: () => !warmPushed && laidAt - x >= 0 && laidAt - x <= storyHoldPx(WAY, speed, speed), nearGoal: () => door - x <= GOAL_ASK_PX });
    for (const e of q.drain()) if (e.type === 'start' && e.show.line.key === WAY.key) starts.push(x);
    if (q.cur && !q.cur.onScreen) q.onScreen(t);
  }
  assert.deepEqual(starts, [], `never started near the door: ${starts.map((x) => `x${Math.round(x)}`).join(', ')}`);
});

test("the lead 4:23 (whole once): a wayside card cut half-read by a first-time lesson that is not a hazard (4-7's climb tip) comes back once, whole, however far on", async () => {
  const { lessonDotLine } = await import('./lessons.ts');
  const { readMs } = await import('./dotGuide.ts');
  const climb = lessonDotLine('climb', 'screen')!;
  assert.ok(!climb.hazard, 'the climb tip is not a hazard lesson');
  const q = new GuideQueue(true, 30000);
  q.readDone = true;
  q.fadeK = 3;
  q.seesScreen = true;
  const xAt = (t: number) => 29000 + 0.3 * Math.max(0, t - 5000);
  const shows: Array<{ x: number; t: number; up?: number }> = [];
  for (let t = 0; t <= 90000; t += 1000 / 30) {
    if (Math.abs(t - 5000) < 17) q.push(WAY, t);
    // (cut 4.2 s in, as on the page: half of its 7.5 s read)
    if (Math.abs(t - 9200) < 17) q.push(climb, t);
    q.tick(t, { danger: false, moveCount: () => 0, px: xAt(t) });
    for (const e of q.drain()) {
      if (e.type === 'start' && e.show.line.key === WAY.key) shows.push({ x: Math.round(xAt(t)), t });
      if (e.type === 'end' && e.show.line.key === WAY.key) shows[shows.length - 1].up = t - shows[shows.length - 1].t;
    }
    if (q.cur && !q.cur.onScreen) q.onScreen(t);
  }
  assert.equal(shows.length, 2, `half-read, then once whole: ${shows.map((s) => `x${s.x} up ${s.up ?? 'to the end'}`).join(', ')}`);
  assert.ok(shows[1].up === undefined || shows[1].up >= readMs(WAY.text), `the second whole: up ${shows[1].up} ms of ${readMs(WAY.text)}`);
});
