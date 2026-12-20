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

test("4-7's shape: the wayside card cut by the level's teach line, he runs on 9,000 px: it is not said again", () => {
  // (he runs right at 300 px/s from x 25,200, as the adult does there. Cut 1.0 s after it went up, inside its minimum time, as on the
  //  page (way.4-7 up 1.5 s with Dot's flight); and cut after its minimum time)
  for (const cutAt of [1000, GUIDE.minShowMs + 200]) {
    const r = play((t) => 25200 + 0.3 * Math.max(0, t - 5000), cutAt);
    assert.ok(r.teachAt > 0 && r.cut, `cut at ${cutAt} ms: the teach line came in over it (cut ${r.cut}, teach at ${Math.round(r.teachAt)} ms)`);
    assert.equal(r.starts.length, 1, `cut at ${cutAt} ms: said once: ${r.starts.map((s) => `x${Math.round(s.x)}@${Math.round(s.t)}`).join(', ')}`);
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
