import test from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, TIPS_GAP_MS, classifyLine, readMs, stepsAside, wordCount, type GuideLine, type MoveId } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { W5_TEACH } from './w5Kit.ts';
import { StruggleWatch, STRUGGLE, STRUGGLE_LINES, MoveWatch, inDanger } from './dotGuideWatch.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { lessonDotLine, lessonOfLine, lessonStale, LESSON_DOT, type LessonId } from './lessons.ts';
import { fallbackSafeArea, placeBubble, bubbleMaxW } from './dotGuidePerch.ts';

const line = (key: string, kind: GuideLine['kind'], text = 'Follow the petals up the tree', extra: Partial<GuideLine> = {}): GuideLine => ({ key, text, kind, who: 'Dot', source: 'engine', ...extra });

function env(counts: Partial<Record<MoveId, number>> = {}, danger = false) {
  return { danger, moveCount: (m: MoveId) => counts[m] ?? 0 };
}

/** run the queue's clock from `from` to `to` in 100 ms steps; returns the key on screen at each step */
function run(q: GuideQueue, from: number, to: number, e = env()): (string | null)[] {
  const out: (string | null)[] = [];
  for (let t = from; t <= to; t += 100) out.push(q.tick(t, e)?.line.key ?? null);
  return out;
}

test('reading time is 1.5 s + 0.5 s a word, at least 4 s', () => {
  assert.equal(readMs('Go'), 4000);
  assert.equal(readMs('one two three four five'), 4000);
  assert.equal(readMs('one two three four five six'), 4500);
  assert.equal(readMs('Flick up again in the air to jump'), 5500); // 8 words
  assert.equal(readMs('a b c d e f g h i j k l'), 7500); // 12 words
  assert.equal(readMs('  spaced   out   words  here  '), 4000);
});

test('one line at a time, and no line is cut short by a later one (the goal line got 1.1 s before a tip replaced it)', () => {
  const q = new GuideQueue();
  const goal = line('goal', 'goal', 'Collect 14 petals to open the sanctuary');
  q.push(goal, 0);
  assert.equal(q.tick(0, env())?.line.key, 'goal');
  // a tip arrives 1.1 s later: it waits
  const tip = line('tip', 'teach', 'Jump the little gaps', { move: 'jump' });
  q.push(tip, 1100);
  const shown = run(q, 1100, 8000);
  const goalMs = readMs(goal.text);
  // the goal stays its whole reading time
  for (let i = 0; i < shown.length; i++) {
    const t = 1100 + i * 100;
    if (t < goalMs) assert.equal(shown[i], 'goal', `at ${t} ms`);
  }
  // then, after a breath, the tip
  assert.ok(shown.includes('tip'));
  const tipAt = 1100 + shown.indexOf('tip') * 100;
  assert.ok(tipAt >= goalMs + GUIDE.breathMs, `tip at ${tipAt}`);
});

test('the highest priority waiting line goes next, oldest first within a priority', () => {
  const q = new GuideQueue();
  q.push(line('first', 'info', 'Something shiny, far away'), 0);
  q.tick(0, env());
  q.push(line('story', 'story', 'A quiet line'), 10);
  q.push(line('info2', 'info', 'The canopy road', { waitMs: 60000 }), 20);
  q.push(line('goal', 'goal', 'Collect 3 petals to open the sanctuary'), 30);
  q.push(line('info3', 'info', 'Follow the petals', { waitMs: 60000 }), 40);
  const order: string[] = [];
  for (let t = 0; t < 60000; t += 100) {
    const k = q.tick(t, env())?.line.key;
    if (k && order[order.length - 1] !== k) order.push(k);
  }
  assert.deepEqual(order, ['first', 'goal', 'info2', 'info3', 'story']);
});

test('only an urgent line comes in over one being read, and the line it interrupted is said again in full', () => {
  const q = new GuideQueue();
  q.push(line('tip', 'info', 'Something shiny, far away'), 0);
  q.tick(0, env());
  // a story line or a goal does not interrupt
  q.push(line('goal', 'goal', 'Collect 3 petals to open the sanctuary'), 500);
  assert.equal(q.tick(600, env())?.line.key, 'tip');
  // a warning does
  q.push(line('warn', 'danger', 'It saw you! Get into a bush'), 1000);
  assert.equal(q.cur?.line.key, 'warn');
  const ev = q.drain();
  assert.ok(ev.some((e) => e.type === 'end' && e.why === 'cut' && e.show.line.key === 'tip'));
  // after the warning the queue goes by priority again (the goal), and the interrupted line comes back, said in full
  const order: string[] = [];
  let tipFrom = -1;
  let tipTo = -1;
  for (let t = 1000; t < 30000; t += 100) {
    const k = q.tick(t, env())?.line.key;
    if (k && order[order.length - 1] !== k) order.push(k);
    if (k === 'tip') {
      if (tipFrom < 0) tipFrom = t;
      tipTo = t;
    }
  }
  assert.deepEqual(order, ['warn', 'goal', 'tip']);
  assert.ok(tipTo - tipFrom + 100 >= readMs('Something shiny, far away'));
});

test('a move tip stays until the move is done, whatever its reading time', () => {
  const q = new GuideQueue();
  const counts: Partial<Record<MoveId, number>> = { glide: 0 };
  q.push(line('leaf', 'teach', 'Your leaf! Flick up, then keep your thumb on the glass as you fall', { move: 'glide' }), 0);
  for (let t = 0; t <= 15000; t += 100) assert.equal(q.tick(t, env(counts))?.line.key, 'leaf', `at ${t}`);
  counts.glide = 1;
  assert.equal(q.tick(15100, env(counts)), null);
  assert.ok(q.drain().some((e) => e.type === 'end' && e.why === 'done'));
});

test('a move tip not done closes after 20 s, and steps aside after its reading time for a more important line (then comes back)', () => {
  const q = new GuideQueue();
  q.push(line('climb', 'teach', 'Flick up beside the trunk, keep your thumb up', { move: 'climb' }), 0);
  q.tick(0, env());
  assert.equal(q.tick(GUIDE.moveCapMs - 100, env())?.line.key, 'climb');
  assert.equal(q.tick(GUIDE.moveCapMs, env()), null);

  const q2 = new GuideQueue();
  q2.push(line('climb', 'teach', 'Flick up beside the trunk, keep your thumb up', { move: 'climb' }), 0);
  q2.tick(0, env());
  q2.push(line('door', 'must', 'Sealed: collect 2 more petals to open it'), 100);
  // (must is urgent: it comes in over the tip at once, and the tip comes back after it)
  assert.equal(q2.cur?.line.key, 'door');
  const order: string[] = [];
  for (let t = 100; t < 20000; t += 100) {
    const k = q2.tick(t, env())?.line.key;
    if (k && order[order.length - 1] !== k) order.push(k);
  }
  assert.deepEqual(order, ['door', 'climb']);
});

test('no line starts while Pokey is in danger, except the warning itself', () => {
  const q = new GuideQueue();
  q.push(line('tip', 'info', 'Something shiny, far away'), 0);
  assert.equal(q.tick(0, env({}, true)), null);
  q.push(line('warn', 'danger', 'Ouch! When a vine opens an eye, stand still'), 50);
  assert.equal(q.tick(100, env({}, true))?.line.key, 'warn');
  // the tip waits for calm
  let t = 100;
  while (q.cur?.line.key === 'warn' || q.cur === null) {
    t += 100;
    if (t > 20000) break;
    q.tick(t, env({}, t < 9000));
  }
  assert.equal(q.cur?.line.key, 'tip');
  assert.ok(t >= 9000, `tip started at ${t} while still in danger`);
});

test('a story aside waits 8 s after the last line; a line waiting too long is dropped as old news', () => {
  const q = new GuideQueue();
  q.push(line('a', 'info', 'Something shiny, far away'), 0);
  q.tick(0, env());
  q.push(line('s', 'story', 'Quiet stage. Quiet is easy.'), 100);
  const end = readMs('Something shiny, far away');
  assert.equal(q.tick(end, env()), null);
  assert.equal(q.tick(end + GUIDE.storyGapMs - 100, env()), null);
  assert.equal(q.tick(end + GUIDE.storyGapMs, env())?.line.key, 's');

  const q2 = new GuideQueue();
  q2.push(line('note', 'info', 'Something shiny, far away', { waitMs: 3000 }), 0);
  // in danger the whole time it could have started
  q2.tick(0, env({}, true));
  q2.tick(3100, env({}, false));
  assert.equal(q2.cur, null);
  assert.equal(q2.size, 0);
});

test('a move tip is never dropped unseen: it waits until its move is done, however long, and is not needed after that (QA v189)', () => {
  const q = new GuideQueue();
  q.push(line('tip', 'teach', 'Jump onto the mushroom to bounce high.', { move: 'bounce', waitMs: 3000 }), 0);
  // in danger for a long time: still waiting
  for (let t = 0; t <= 20000; t += 500) q.tick(t, env({}, true));
  assert.equal(q.size, 1);
  assert.equal(q.tick(20500, env())?.line.key, 'tip');
  // a jump is not a bounce: it stays up
  assert.equal(q.tick(22000, env({ jump: 3 }))?.line.key, 'tip');
  // a move done while it waits: it is not needed any more
  const q2 = new GuideQueue();
  q2.push(line('tip2', 'teach', 'Jump the little gaps', { move: 'jump' }), 0);
  q2.tick(0, env({}, true));
  q2.tick(500, env({ jump: 1 }, true));
  assert.equal(q2.size, 0);
  // stepped aside for a more important line, it comes back
  const q3 = new GuideQueue();
  q3.push(line('tip3', 'teach', 'Jump the little gaps', { move: 'jump' }), 0);
  q3.tick(0, env());
  q3.push(line('must', 'must', 'Sealed: finish the goal first'), 9000);
  const seen = run(q3, 9000, 60000);
  assert.ok(seen.includes('must'));
  assert.ok(seen.lastIndexOf('tip3') > seen.indexOf('must'), 'the tip came back after the must line');
  // and one that hit its 20 s cap comes back once more
  const q4 = new GuideQueue();
  q4.push(line('tip4', 'teach', 'Jump the little gaps', { move: 'jump' }), 0);
  const s4 = run(q4, 0, 80000);
  const firstEnd = s4.indexOf(null);
  assert.ok(firstEnd >= GUIDE.moveCapMs / 100, 'up for its full 20 s');
  assert.ok(s4.slice(firstEnd).includes('tip4'), 'it came back');
});

test('every line is up at least 1.5 s, even when its move is done at once or its sender takes it down (QA v189)', () => {
  const q = new GuideQueue();
  q.push(line('punch', 'teach', "Tap to punch it when it's close.", { move: 'punch' }), 0);
  q.tick(0, env());
  // the punch comes 0.2 s later: the line stays until 1.5 s
  assert.equal(q.tick(200, env({ punch: 1 }))?.line.key, 'punch');
  assert.equal(q.tick(GUIDE.minShowMs - 100, env({ punch: 1 }))?.line.key, 'punch');
  assert.equal(q.tick(GUIDE.minShowMs, env({ punch: 1 })), null);
  const ended = q.drain().find((e) => e.type === 'end');
  assert.equal(ended?.type === 'end' && ended.why, 'done');
  // taken down by its sender after 0.3 s: still up until 1.5 s
  const q2 = new GuideQueue();
  q2.push(line('c', 'teach', 'Slide your thumb to run.', { source: 'coach' }), 0);
  q2.tick(0, env());
  q2.clear((l) => l.key === 'c', 300);
  assert.equal(q2.cur?.line.key, 'c');
  assert.equal(q2.tick(1000, env())?.line.key, 'c');
  assert.equal(q2.tick(GUIDE.minShowMs, env()), null);
  // (unless it is taken down at once, as when the player turns tips off)
  const q3 = new GuideQueue();
  q3.push(line('d', 'teach', 'Slide your thumb to run.'), 0);
  q3.tick(0, env());
  q3.clear(() => true, 100, true);
  assert.equal(q3.cur, null);
});

test('the same line is never queued twice, and the engine can take its line down when the moment has passed', () => {
  const q = new GuideQueue();
  q.push(line('x', 'danger', 'Here it comes! Duck to hide'), 0);
  q.push(line('x', 'danger', 'Here it comes! Duck to hide'), 10);
  assert.equal(q.size, 1);
  q.tick(20, env());
  q.push(line('x', 'danger', 'Here it comes! Duck to hide'), 30);
  assert.equal(q.size, 0);
  assert.equal(q.cur?.line.key, 'x');
  q.clear((l) => l.kind === 'danger', 500);
  // (up at least 1.5 s first)
  assert.equal(q.cur?.line.key, 'x');
  q.tick(20 + GUIDE.minShowMs, env());
  assert.equal(q.cur, null);
});

test('a story aside gives way to a waiting tip after 2 s, once, and comes back in full', () => {
  const q = new GuideQueue();
  const story = line('story:L', 'story', 'The leaf is bigger than he is. He holds it over his head and steps off the edge before he can think about it.');
  q.push(story, 0);
  q.tick(0, env());
  q.push(line('leaf', 'teach', 'Your leaf! Flick up, then keep your thumb on the glass as you fall', { move: 'glide' }), 1000);
  assert.equal(q.tick(1900, env())?.line.key, 'story:L');
  assert.equal(q.tick(2000, env())?.line.key, undefined);
  assert.equal(q.tick(2600, env())?.line.key, 'leaf');
  const counts: Partial<Record<MoveId, number>> = { glide: 1 };
  q.tick(6000, env(counts));
  // back after the story gap, and this time it is read to the end even with a tip waiting
  let t = 6000;
  while (q.cur?.line.key !== 'story:L' && t < 30000) q.tick((t += 100), env(counts));
  const from = t;
  assert.ok(from < 30000, 'the story came back');
  q.push(line('tip2', 'teach', 'Jump the little gaps', { move: 'jump', waitMs: 60000 }), from + 100);
  while (q.cur?.line.key === 'story:L' && t < 60000) q.tick((t += 100), env(counts));
  assert.ok(t - from >= readMs(story.text), `story up ${t - from} ms`);
});

test('the pause menu keeps her last three lines', () => {
  const q = new GuideQueue();
  for (let i = 0; i < 5; i++) {
    q.push(line(`l${i}`, 'danger', `Line number ${i}`), i * 10000);
    q.tick(i * 10000, env());
  }
  assert.deepEqual(q.history.map((h) => h.key), ['l4', 'l3', 'l2']);
});

test("Dot's help: Help says it all; Tips only what is new, a new hazard, the locked exit and real struggle; Quiet only the must-know and opted-in story", () => {
  const seen = new Set(['move:jump', 'mech:rocks']);
  const kinds: Record<string, Parameters<typeof helpAllows>[0]> = {
    must: { kind: 'must' },
    newHazard: { kind: 'danger', mech: 'thornVine' },
    hazardAgain: { kind: 'danger', key: 'engine:Hide! Into a bush!' },
    goal: { kind: 'goal' },
    deaths: { kind: 'struggle', source: 'struggle', key: 'struggle:death:12' },
    stuckClock: { kind: 'struggle', source: 'struggle', key: 'struggle:stuck:40' },
    nudge: { kind: 'struggle', step: 'nudge', source: 'engine' },
    move: { kind: 'struggle', step: 'move', source: 'engine' },
    roomName: { kind: 'info', step: 'name', source: 'engine' },
    newRoomName: { kind: 'info', step: 'name', mech: 'seesaw', source: 'engine' },
    newTip: { kind: 'teach', move: 'glide', skill: 'move:glide', source: 'engine' },
    oldTip: { kind: 'teach', move: 'jump', skill: 'move:jump', source: 'engine' },
    newThing: { kind: 'info', mech: 'fallPlug', source: 'engine' },
    oldThing: { kind: 'info', mech: 'rocks', source: 'engine' },
    info: { kind: 'info', source: 'engine' },
    newLesson: { kind: 'info', skill: 'lesson:fruit', source: 'lesson' },
    journal: { kind: 'journal' },
    story: { kind: 'story', source: 'story' },
    stageStory: { kind: 'story', source: 'engine' },
  };
  const allowed = (help: 'teach' | 'reminders' | 'quiet', storyOn = true) =>
    Object.entries(kinds)
      .filter(([, l]) => helpAllows(l, help, seen, storyOn))
      .map(([k]) => k);
  assert.deepEqual(allowed('teach'), Object.keys(kinds));
  assert.deepEqual(allowed('reminders'), ['must', 'newHazard', 'deaths', 'nudge', 'newRoomName', 'newTip', 'newThing', 'newLesson', 'story']);
  assert.deepEqual(allowed('quiet'), ['must', 'story']);
  assert.deepEqual(allowed('quiet', false), ['must']);
  assert.deepEqual(allowed('teach', false).includes('story'), false);
});

test('what an engine line is: the locked exit is must-know, warnings are urgent, tips name the move that closes them', () => {
  assert.equal(classifyLine('Sealed: collect 3 more petals to open it').kind, 'must');
  assert.equal(classifyLine('Finish the goal to open the sanctuary').kind, 'must');
  assert.equal(classifyLine('The water is rising! Free them and get back to the bank!').kind, 'must');
  assert.equal(classifyLine('Collect 14 petals to open the sanctuary').kind, 'goal');
  assert.equal(classifyLine('It saw you! Get into a bush before its shadow reaches you').kind, 'danger');
  // (5-2's words for the double: its card closes when he does it; a vine's "jump again to let go" is no double)
  assert.equal(classifyLine('This one takes two. Jump, and jump again.').move, 'double');
  assert.equal(classifyLine('Jump into the vine to grab it, jump again to let go').move, 'grab');
  const t = (s: string) => classifyLine(s);
  assert.deepEqual([t('Flick up into the vine to grab it').move, t('Flick up into the vine to grab it').topic], ['grab', 'vine']);
  assert.equal(t('Flick up again as you swing forward').move, 'leap');
  assert.equal(t('Flick up again in the air to jump twice').move, 'double');
  assert.equal(t('Your leaf! Flick up, then keep your thumb on the glass as you fall').move, 'glide');
  assert.equal(t('Your leaf! Flick up, then keep your thumb on the glass as you fall').topic, 'controls');
  assert.equal(t('Flick up beside the trunk, keep your thumb up').move, 'climb');
  assert.equal(t('Hop up beside the sleeping snake and tap to punch it').move, 'punch');
  assert.equal(t('An eagle is watching. Slide down inside a bush to hide').move, 'crouch');
  assert.equal(t('Keep sliding into the log to push it').move, 'push');
  assert.equal(t('Follow the petals').kind, 'info');
  assert.equal(t('Follow the petals').topic, 'petal');
  // in a boss fight every engine line is the fight's own, said at once
  assert.equal(classifyLine('Hit the head now', true).kind, 'danger');
});

test('every lesson is a short Dot line for each kind of controls, and a move lesson stays until its move', () => {
  for (const id of Object.keys(LESSON_DOT) as LessonId[]) {
    for (const mode of ['screen', 'pad', 'keys'] as const) {
      const l = lessonDotLine(id, mode);
      assert.ok(l, `${id} ${mode}`);
      assert.ok(wordCount(l.text) <= (l.kind === 'teach' ? 8 : 12), `${id} ${mode}: ${l.text}`);
      // touch lines never name keys or buttons
      if (mode === 'screen') assert.ok(!/\b(press|space|button|key)\b/i.test(l.text), `${id}: ${l.text}`);
    }
  }
  // the approved words, and the lesson's next step after the first is done
  const swing = lessonDotLine('swing', 'screen')!;
  assert.equal(swing.text, 'Flick up into the vine to grab it.');
  assert.equal(swing.move, 'grab');
  assert.equal(swing.next?.text, 'Flick up as you swing forward to leap.');
  assert.equal(swing.next?.move, 'leap');
  assert.equal(lessonDotLine('climb', 'screen')!.next?.move, 'climb');
  assert.equal(lessonDotLine('foe', 'screen')!.move, 'punch');
  assert.equal(lessonDotLine('fruit', 'screen')!.kind, 'info');
  // a pad gets its own first line, and no touch follow-up
  assert.equal(lessonDotLine('swing', 'pad')!.next, undefined);
});

test('struggle: two deaths at the same spot give one help line about what got him, once per spot', () => {
  const s = new StruggleWatch();
  assert.equal(s.death(1000, 500, 'fall'), null);
  const h = s.death(1060, 520, 'fall');
  assert.equal(h?.kind, 'death');
  assert.equal(h?.text, STRUGGLE_LINES['death-fall']);
  assert.equal(s.death(1030, 500, 'fall'), null, 'once per spot');
  // a death somewhere else is a fresh spot
  assert.equal(s.death(3000, 500, 'foe'), null);
  assert.equal(s.death(3050, 480, 'foe')?.text, STRUGGLE_LINES['death-foe']);
});

test('struggle: stuck is back and forth with no progress, never a clock (DOT-11)', () => {
  const s = new StruggleWatch();
  s.restart(100, 500);
  // standing still to think, however long, is not being stuck
  for (let t = 0; t < 120000; t += 100) assert.equal(s.step(100, 100, 500), null);
  // back and forth over the same ground: stuck after STRUGGLE.turns turns
  let got: ReturnType<StruggleWatch['step']> = null;
  let turns = 0;
  for (let leg = 0; leg < 20 && !got; leg++) {
    const to = leg % 2 ? 100 : 40;
    for (let k = 0; k < 10 && !got; k++) got = s.step(100, leg % 2 ? 40 + k * 6 : 100 - k * 6, 500);
    void to;
    turns = leg;
  }
  assert.equal(got?.kind, 'stuck');
  assert.ok(turns >= STRUGGLE.turns, `after ${turns} turns`);
  // a twitch of the thumb is not a turn
  const s1 = new StruggleWatch();
  s1.restart(100, 500);
  for (let i = 0; i < 400; i++) assert.equal(s1.step(100, 100 + (i % 2) * 10, 500), null);
  // progress resets it
  const s2 = new StruggleWatch();
  s2.restart(100, 500);
  for (let t = 0; t < 40000; t += 100) assert.equal(s2.step(100, 100 + t / 50, 500), null);
  // climbing up counts as progress too
  const s3 = new StruggleWatch();
  s3.restart(100, 2000);
  for (let t = 0; t < 40000; t += 100) assert.equal(s3.step(100, 100, 2000 - t / 40), null);
});

// (DIRECT-54, 12-22: "This way, Pokey! Try over here." while he crossed 5-4's tower the right way: it goes back left, and he had been further right and higher)
test('struggle: a new flag is progress, whichever way the level goes to it; one who is stuck gets her within the same seconds, after a flag as before one', () => {
  /** back and forth over `wide` px from x until she speaks (s); null: she never did in 5 minutes */
  const stuckFor = (s: StruggleWatch, x: number, y: number, flags: number, wide = 200): number | null => {
    for (let t = 0, at = 0, d = 1; t < 300; t += 1 / 30) {
      at += (d * 200) / 30;
      if (at > wide || at < 0) d = at > 0 ? -1 : 1;
      if (s.step(1000 / 30, x + at, y, flags)) return t;
    }
    return null;
  };
  // the tower: up it he has been further right (13,000) and higher (300) already; each of its rounds goes left and back, a flag at each
  const tower = (tell: boolean) => {
    const s = new StruggleWatch();
    s.restart(13000, 300);
    let said = 0;
    for (let round = 0; round < 6; round++) for (let k = 0; k < 4; k++) for (let i = 0; i < 60; i++) if (s.step(1000 / 30, 12600 - round * 60 + (k % 2 ? 200 - i * 3.3 : i * 3.3), 900 - round * 90, tell ? round : 0)) said++;
    return said;
  };
  assert.equal(tower(true), 0);
  assert.ok(tower(false) > 0, 'planted, the flags not told: she speaks');
  const before = stuckFor(new StruggleWatch(), 1000, 500, 0)!;
  const s = new StruggleWatch();
  s.restart(5000, 100);
  s.step(1000 / 30, 1000, 500, 3);
  const after = stuckFor(s, 1000, 500, 3)!;
  assert.ok(before > 0 && Math.abs(after - before) < 0.2, `${before.toFixed(1)} s, after a flag ${after.toFixed(1)} s`);
  // (a flag heard of again is no news, and fewer of them, a run begun again, is none either)
  const w = new StruggleWatch();
  w.step(1000 / 30, 1000, 500, 4);
  assert.ok(Math.abs(stuckFor(w, 1000, 500, 4)! - before) < 0.2);
  assert.ok(Math.abs(stuckFor(w, 1000, 500, 1)! - 45) < 3, 'and never twice within 45 s');
});

test('struggle: hanging on a liana that swings him to and fro is not going back and forth; planted, not told he swings: she speaks; one who runs to and fro between two swings still gets her', () => {
  const hang = (told: boolean) => {
    const s = new StruggleWatch();
    s.restart(1000, 500);
    for (let t = 0; t < 60; t += 1 / 30) if (s.step(1000 / 30, 1000 + 170 * Math.sin((t * 2 * Math.PI) / 2.85), 500, 0, told)) return t;
    return null;
  };
  assert.equal(hang(true), null);
  assert.ok(hang(false)! < 15);
  const s = new StruggleWatch();
  s.restart(1200, 500);
  let got = 0;
  for (let i = 0; i < 30 * 60 && !got; i++) {
    const t = i / 30, swinging = t % 12 > 9;
    if (s.step(1000 / 30, swinging ? 1000 + 150 * Math.sin(t * 2.2) : 1000 + 90 * Math.sin(t * 1.6), 500, 0, swinging)) got = t;
  }
  assert.ok(got > 0 && got < 30, `${got.toFixed(1)} s`);
});

test('struggle: three kicks in a row with nothing in reach is a thumb that meant to run', () => {
  const s = new StruggleWatch();
  assert.equal(s.kick(false), null);
  assert.equal(s.kick(false), null);
  assert.equal(s.kick(false)?.text, 'Kicking the air? Slide your thumb to run.');
  // a kick at something, or a run, breaks the row
  assert.equal(s.kick(false), null);
  assert.equal(s.kick(true), null);
  assert.equal(s.kick(false), null);
  s.otherMove();
  assert.equal(s.kick(false), null);
  assert.equal(s.kick(false), null);
  assert.equal(s.kick(false)?.kind, 'kicks');
});

test('the move watch sees a jump, a grab, a leap off a vine, a glide and a kick', () => {
  const v = emptyGuideView();
  const w = new MoveWatch();
  w.step(v);
  v.grounded = false;
  v.vy = -400;
  w.step(v);
  assert.equal(w.count('jump'), 1);
  v.swinging = true;
  w.step(v);
  assert.equal(w.count('grab'), 1);
  v.swinging = false;
  w.step(v);
  assert.equal(w.count('leap'), 1);
  assert.equal(w.count('jump'), 1, 'letting go of a vine is not a jump');
  v.gliding = true;
  w.step(v);
  assert.equal(w.count('glide'), 1);
  v.attack = 'kick';
  v.kickNear = false;
  w.step(v);
  assert.equal(w.count('kick'), 1);
  assert.deepEqual(w.kicked, { near: false });
});

test('danger: hurt, falling, or an animal at hand', () => {
  const v = emptyGuideView();
  assert.equal(inDanger(v), false);
  v.hurt = true;
  assert.equal(inDanger(v), true);
  v.hurt = false;
  v.grounded = false;
  v.vy = 500;
  assert.equal(inDanger(v), true);
  v.gliding = true;
  assert.equal(inDanger(v), false, 'a glide is not a fall');
  v.gliding = false;
  v.grounded = true;
  v.vy = 0;
  v.enemies = [{ x: 100, y: 0, type: 'snake', defeated: false }];
  assert.equal(inDanger(v), true);
});

test('the bubble stays on screen, out of the thumb corners and off Pokey, upright and sideways', () => {
  for (const [w, h] of [
    [390, 844],
    [844, 390],
    [640, 320],
  ]) {
    const safe = fallbackSafeArea(w, h);
    const bw = Math.min(bubbleMaxW(w, h), 260);
    const bh = 70;
    const pokey = { x0: w * 0.3, y0: h * 0.5, x1: w * 0.3 + 60, y1: h * 0.5 + 80 };
    for (const [sx, sy] of [
      [40, safe.rect.y0 + 10],
      [w - 40, h * 0.5],
      [w / 2, h * 0.45],
    ]) {
      const b = placeBubble(sx, sy, bw, bh, safe, [pokey]);
      assert.ok(b.x >= safe.rect.x0 && b.x + bw <= safe.rect.x1, `${w}x${h} x ${b.x}`);
      assert.ok(b.y >= safe.rect.y0 && b.y + bh <= safe.rect.y1, `${w}x${h} y ${b.y}`);
      for (const k of safe.keepOut) assert.ok(!(b.x < k.x1 && b.x + bw > k.x0 && b.y < k.y1 && b.y + bh > k.y0), `${w}x${h} in a thumb zone at ${sx},${sy}`);
    }
  }
});

test('an information line steps aside, after a fair look, for a tip about a thing coming up now, and comes back once in full (QA, 5-5, v198)', () => {
  const q = new GuideQueue();
  const env = { danger: false, moveCount: () => 0 };
  const flag = lessonDotLine('checkpoint', 'screen')!;
  assert.equal(flag.kind, 'info');
  q.push(flag, 0);
  q.tick(0, env);
  assert.equal(q.cur?.line.key, flag.key);
  const cocoon: GuideLine = { key: 'engine:w5.cocoon', text: 'Somebody\'s in there! Tap to punch it open.', kind: 'teach', who: 'Dot', move: 'punch', thing: true, capMs: 6000, source: 'engine' };
  q.push(cocoon, 1000);
  q.tick(2000, env);
  assert.equal(q.cur?.line.key, flag.key, 'the flag line has its fair look first');
  q.tick(GUIDE.thingYieldMs + 10, env);
  q.tick(GUIDE.thingYieldMs + 700, env);
  assert.equal(q.cur?.line.key, cocoon.key, 'the cocoon tip goes up');
  // the flag's line comes back after it, in full, and does not step aside again
  for (let t = GUIDE.thingYieldMs + 700; t < 12000; t += 100) q.tick(t, env);
  assert.equal(q.cur?.line.key, flag.key);
  // (a plain tip about a move, not a thing, does not push it aside)
  const q2 = new GuideQueue();
  q2.push(flag, 0);
  q2.tick(0, env);
  q2.push({ key: 'x', text: 'Flick up into the vine', kind: 'teach', who: 'Dot', move: 'grab', source: 'engine' }, 100);
  q2.tick(GUIDE.thingYieldMs + 500, env);
  assert.equal(q2.cur?.line.key, flag.key);
});

test('a waiting lesson whose thing is done meanwhile is dropped unsaid: the petals lesson after the petals, the heart lesson at full health (QA 2026-10-29)', () => {
  for (const calm of [false, true]) {
    const q = new GuideQueue(calm);
    const view = { ...emptyGuideView(), hp: 3, maxHp: 5, collectibles: [{ type: 'flower', x: 0, y: 0, collected: false }] };
    const e = { ...env(), stale: (l: GuideLine) => { const id = lessonOfLine(l); return !!id && lessonStale(id, view); } };
    // a story line up holds both lessons in the queue (calm lets a teach lesson cut it; the info lessons wait)
    q.push(line('story', 'info', 'Some long words here that take a while to read out loud'), 3000);
    q.tick(3000, e);
    q.push(lessonDotLine('fruit', 'screen')!, 3100);
    q.push(lessonDotLine('heart', 'screen')!, 3100);
    // meanwhile he picks a flower up and heals to full
    view.collectibles = [{ type: 'flower', x: 0, y: 0, collected: true }];
    view.hp = 5;
    const said = new Set(run(q, 3200, 30000, e));
    assert.ok(!said.has('lesson:fruit:0'), `calm ${calm}: the petals lesson is not said`);
    assert.ok(!said.has('lesson:heart:0'), `calm ${calm}: the heart lesson is not said`);
  }
  // still wanted: said
  const q = new GuideQueue(true);
  const view = { ...emptyGuideView(), hp: 3, maxHp: 5 };
  const e = { ...env(), stale: (l: GuideLine) => { const id = lessonOfLine(l); return !!id && lessonStale(id, view); } };
  q.push(lessonDotLine('heart', 'screen')!, 3000);
  assert.ok(run(q, 3000, 6000, e).includes('lesson:heart:0'));
});

/**
 * ENG-MUST (12-15): a must line (the locked exit's, a stage warning) is never held back (CALM's rule): due while a card is up and
 * untapped on the phone (readDone, fadeK 3: an untapped card stays 3x its reading time), it is the card up within its urgent time,
 * GUIDE.minShowMs, whatever that card is: a wayside story card (4-3: Dot's molting card at the great bud's door), a teach card, or another
 * must card (a stage warning, a second locked-exit line: before, the exit's line waited out that card's 3x, 11.5 s on 4-3's words). The
 * card it cut comes back after it, once, to be read in full; two must lines do not take turns cutting each other. On Tips, Help, Quiet.
 */
test('a must line due while any card is up untapped on the phone comes within its urgent time, and the card cut comes back once', async () => {
  const { DotSay, gapFor } = await import('./dotSay.ts');
  const { engineGuideLine } = await import('./dotLines.ts');
  const shut = "A Heartbloom! And it's sitting right on the shrine door.";
  const up: Array<[string, () => GuideLine | null]> = [
    ['wayside story card', () => ({ key: 'story:L', text: "Don't look at my tail. It's molting season. That's a real season. I looked it up.", kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 })],
    ['teach card', () => line('teach', 'teach', 'Thick mist! Maybe it settles if you wait.', { stageTeach: true })],
    ['stage warning (a must)', () => engineGuideLine("This river's deep. Watch your step.", '4-3', { dot: true, ms: 3000, warn: true })],
    ['another locked-exit line (a must)', () => engineGuideLine('Sealed: collect 3 more petals first.', '4-3', { dot: true, ms: 3000, lock: true })],
  ];
  // (due 2 s into the card, and 0.5 s into it: the second waits for the card's minimum time, from tick)
  for (const due of [7000, 5500]) for (const help of ['reminders', 'teach', 'quiet'] as const) for (const [name0, mk] of up) {
    const name = `${name0}, due ${due - 5000} ms in`;
    const q = new GuideQueue(true, gapFor(help));
    q.readDone = true;
    q.fadeK = 3;
    const say = new DotSay(q, help, new Set(), new Set());
    const first = mk()!;
    const starts: Array<[string, number]> = [];
    const tickTo = (t0: number, t1: number) => {
      for (let t = t0; t <= t1; t += 1000 / 30) {
        q.tick(t, env());
        for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, t]);
      }
    };
    say.say(first, 5000);
    tickTo(5000, due);
    // (Quiet keeps only the must-know and the story: a teach card is not said there, so there is nothing up to hold the must line)
    if (!starts.some(([k]) => k === first.key)) { assert.ok(help === 'quiet' && first.kind === 'teach', `${help}/${name}: the card came up`); continue; }
    const must = engineGuideLine(shut, '4-3', { dot: true, ms: 3000, lock: true })!;
    assert.equal(must.kind, 'must');
    say.say(must, due);
    for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, due]);
    tickTo(due, due + 60000);
    const at = starts.find(([k]) => k === must.key)?.[1] ?? Infinity;
    assert.ok(at - due <= GUIDE.minShowMs, `${help}/${name}: the locked exit's line came ${Math.round(at - due)} ms after it was due (at most ${GUIDE.minShowMs})`);
    const back = starts.filter(([k]) => k === first.key);
    assert.equal(back.length, 2, `${help}/${name}: the card it cut came back once to be read in full (${back.length} starts)`);
    assert.ok(back[1][1] > at, `${help}/${name}: after the must line`);
    assert.equal(starts.filter(([k]) => k === must.key).length, 1, `${help}/${name}: the must line once (no taking turns)`);
  }
});

/**
 * The lead's guard (12-15, DIRECT-42 could not see it on the page: the story card left by itself first): a STAGE TEACH line (the level's
 * own teach row, `teach: true`: 4-2's warm-air form) due while an untapped wayside story card is up comes in over it (ownLine, ownCutIn:
 * once the card has had its minimum time), on Tips, on the phone; the story card comes back once after it.
 */
test("a stage teach line due while an untapped wayside story card is up comes in over it on Tips, and the story card comes back once", async () => {
  const { DotSay, gapFor } = await import('./dotSay.ts');
  const { engineGuideLine } = await import('./dotLines.ts');
  const teachRows: Array<[string, string]> = [['4-2', 'Warm air off the spray! Glide into it and up you go.'], ['4-7', 'Warm air rising out of the mist! Glide into it and it lifts you']];
  for (const [stage, text] of teachRows) for (const dueIn of [500, 3000]) {
    const name = `${stage} '${text.slice(0, 20)}...', due ${dueIn} ms into the card`;
    const q = new GuideQueue(true, gapFor('reminders'));
    q.readDone = true;
    q.fadeK = 3;
    q.seesScreen = true;
    const say = new DotSay(q, 'reminders', new Set(), new Set());
    const story: GuideLine = { key: `story:${stage}`, text: 'The leaf is bigger than he is. He holds it over his head and steps off the edge before he can think about it.', kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 };
    const starts: Array<[string, number]> = [];
    const tickTo = (t0: number, t1: number) => {
      for (let t = t0; t <= t1; t += 1000 / 30) {
        q.tick(t, env());
        for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, t]);
        // (her card lands at once: the view reports it on screen)
        if (q.cur && !q.cur.onScreen) q.onScreen(t);
      }
    };
    tickTo(0, 5000);
    say.say(story, 5000);
    tickTo(5000, 5000 + dueIn);
    assert.equal(starts.find(([k]) => k === story.key)?.[1] !== undefined, true, `${name}: the story card came up`);
    const due = 5000 + dueIn;
    const l = engineGuideLine(text, stage, { dot: true, ms: 4000, teach: true });
    assert.ok(l && l.kind === 'teach' && l.stageTeach, `${name}: a stage teach line (${l?.kind})`);
    assert.ok(say.allows(l!), `${name}: Tips says it`);
    say.say(l!, due);
    for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, due]);
    tickTo(due, due + 90000);
    const story0 = starts.find(([k]) => k === story.key)![1];
    const at = starts.find(([k]) => k === l!.key)?.[1] ?? Infinity;
    const by = Math.max(due, story0 + GUIDE.minShowMs) + 100;
    assert.ok(at <= by, `${name}: the teach line came at ${Math.round(at - due)} ms after it was due (by ${Math.round(by - due)} ms)`);
    const back = starts.filter(([k]) => k === story.key);
    assert.equal(back.length, 2, `${name}: the story card came back once after (${back.length} starts)`);
    assert.ok(back[1][1] > at, `${name}: after the teach line`);
  }
});

test('(3) a story card cut short comes back once, in full; cut short again, it does not come back a second time (by the level\'s line, by a must)', async () => {
  const { engineGuideLine } = await import('./dotLines.ts');
  for (const second of ['teach', 'must'] as const) {
    const q = new GuideQueue(true, 30000);
    q.readDone = true;
    q.fadeK = 3;
    q.seesScreen = true;
    const story: GuideLine = { key: 'story:L', text: 'The leaf is bigger than he is. He holds it over his head and steps off the edge before he can think about it.', kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 };
    const starts: Array<[string, number]> = [];
    const tickTo = (t0: number, t1: number) => {
      for (let t = t0; t <= t1; t += 1000 / 30) {
        q.tick(t, env());
        for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, t]);
        if (q.cur && !q.cur.onScreen) q.onScreen(t);
      }
    };
    tickTo(0, 5000);
    q.push(story, 5000);
    tickTo(5000, 8000);
    q.push(engineGuideLine('Warm air off the spray! Glide into it and up you go.', '4-2', { dot: true, ms: 4000, teach: true })!, 8000);
    // (to its second showing, then 2 s into it)
    let t = 8000;
    while (starts.filter(([k]) => k === 'story:L').length < 2 && t < 60000) { tickTo(t, t + 100); t += 100 + 1000 / 30; }
    const back = starts.filter(([k]) => k === 'story:L');
    assert.equal(back.length, 2, `${second}: it came back once (${back.length})`);
    const t2 = back[1][1] + 2000;
    tickTo(t, t2);
    const cutter = second === 'teach' ? engineGuideLine('Thick mist! Maybe it settles for sloths who wait.', '4-3', { dot: true, ms: 4000, teach: true })! : engineGuideLine("A Heartbloom! And it's sitting right on the shrine door.", '4-3', { dot: true, ms: 3000, lock: true })!;
    assert.ok(q.cur?.line.key === 'story:L', `${second}: the story card is up again when the second line comes`);
    q.push(cutter, t2);
    tickTo(t2, t2 + 120000);
    assert.equal(starts.filter(([k]) => k === 'story:L').length, 2, `${second}: not a third time`);
    assert.ok(starts.some(([k]) => k === cutter.key), `${second}: the second line was said`);
  }
});

/**
 * ENG-MUST (B), the lead's ruling 12-15 6:43 PM: on the phone a card that has had its whole reading time gives way to a line waiting (that
 * may start), and does not come back; it stays its untapped 3x (R-165.175, the slow reader) only while nothing waits. 4-3: Meeca's note
 * (27.5 s to read) held the panel's line and Dot's molting line 82.5 s, to the shrine (DIRECT-43's trace).
 */
test('(B) a card read in full gives way to a line waiting; alone, it keeps its 3x', async () => {
  const { DotSay, gapFor } = await import('./dotSay.ts');
  const { engineGuideLine } = await import('./dotLines.ts');
  const { FADE_K } = await import('./dotGuide.ts');
  const note = "Pokey, the soldiers keep asking me how to make the flower open. I keep telling them it's a plant, not a door.\n\nGrandma said the Heartbloom only opens for people who aren't in a hurry. I always thought she was being poetic. I'm starting to think she was giving instructions.\n\nLove, M.";
  const behind: Array<[string, GuideLine]> = [
    ['a general line (the shrine opening)', { key: 'goal:done', text: 'The shrine is open! On you go.', kind: 'goal', who: 'Dot', source: 'engine', waitMs: 120000 }],
    ['a wayside story line', { key: 'story:L', text: "Don't look at my tail. It's molting season. That's a real season. I looked it up.", kind: 'story', who: 'Dot', source: 'story', waitMs: 120000 }],
  ];
  for (const help of ['reminders', 'teach'] as const) for (const [name, w] of [...behind, ['nothing', null] as const]) {
    const q = new GuideQueue(true, gapFor(help));
    q.readDone = true;
    q.fadeK = FADE_K;
    q.seesScreen = true;
    const say = new DotSay(q, help, new Set(), new Set());
    const ends: Array<[string, number, string]> = [];
    const starts: Array<[string, number]> = [];
    const tickTo = (t0: number, t1: number) => {
      for (let t = t0; t <= t1; t += 1000 / 30) {
        q.tick(t, env());
        for (const ev of q.drain()) if (ev.type === 'start') starts.push([ev.show.line.key, t]); else ends.push([ev.show.line.key, t, ev.why]);
        if (q.cur && !q.cur.onScreen) q.onScreen(t);
      }
    };
    tickTo(0, 5000);
    const n = engineGuideLine(note, '4-3', { dot: true, ms: Math.max(4, note.length / 14) * 1000, who: 'Dot', laid: true })!;
    say.say(n, 5000);
    tickTo(5000, 6000);
    const at0 = starts.find(([k]) => k === n.key)![1];
    if (w) assert.ok(say.say(w as GuideLine, 8000), `${help}/${name}: the setting lets it through`);
    tickTo(6000, 5000 + 4 * readMs(note));
    const end = ends.find(([k]) => k === n.key)!;
    const tag = `${help}/${name}`;
    if (!w) {
      assert.ok(end[1] - at0 >= FADE_K * readMs(note) - 100, `${tag}: alone, the note stays its ${FADE_K}x (${Math.round(end[1] - at0)} ms)`);
      continue;
    }
    // (ENG-QUEUE ruling 2, the lead 12-15 8:15 PM: a wayside aside waiting behind the note, 27.5 s to read, is past its moment (LATE.ms) long
    //  before the note is read: dropped unsaid, never in another beat; the note, with nothing waiting then, keeps its 3x. Was: the aside
    //  came a story gap after the note gave way at its reading time)
    if ((w as GuideLine).key.startsWith('story:')) {
      assert.ok(!starts.some(([k]) => k === (w as GuideLine).key), `${tag}: the aside is dropped, not said ${Math.round(readMs(note) / 1000)} s late`);
      assert.ok(end[1] - at0 >= FADE_K * readMs(note) - 100, `${tag}: nothing waits then: the note stays its ${FADE_K}x`);
      continue;
    }
    // (ENG-QUEUE ruling 3: it goes once read, and the line waiting comes a breath after, whatever the gaps between lines. Was: or once the
    //  line waiting may start by the gaps, Tips' 30 s, Help's 15 s from the note's start)
    const may = readMs(note);
    assert.equal(end[2], 'read', `${tag}: the note ended read`);
    assert.ok(end[1] - at0 >= readMs(note) - 50 && end[1] - at0 <= may + 100, `${tag}: the note gave way at ${Math.round(end[1] - at0)} ms (read ${readMs(note)}, may start ${may}), not its ${FADE_K}x ${FADE_K * readMs(note)}`);
    const next = starts.find(([k]) => k === (w as GuideLine).key)?.[1] ?? Infinity;
    assert.ok(next - end[1] <= GUIDE.storyGapMs + 100, `${tag}: ${name} came ${Math.round(next - end[1])} ms after the note went`);
    assert.equal(starts.filter(([k]) => k === n.key).length, 1, `${tag}: the note does not come back`);
  }
});

// ── the lead, 12-22: a line that comes after its moment has passed is worse than a lost one ──
test('a line on a moment: waiting its turn it is dropped 4 s after its moment, or once its place is off the screen; the lines of one moment follow each other', () => {
  const run = (o: { busy?: number; off?: (t: number) => boolean; hold?: number; fade?: number; two?: 'Dot' | 'Pokey'; lesson?: number }) => {
    const q = new GuideQueue(true), said: string[] = [];
    q.fadeK = o.fade ?? 1;
    q.readDone = true;
    let t = 0, last = '';
    const step = () => {
      const s = q.tick(t, { danger: false, moveCount: () => 0, px: 0, hold: t < (o.hold ?? 0), offView: () => !!o.off?.(t) });
      if (s && s.line.key !== last) said.push(`${s.line.key}@${(t / 1000).toFixed(1)}`);
      last = s?.line.key ?? '';
      t += 100;
    };
    // (a must card up `busy` ms before anything else may start)
    if (o.busy) { q.push({ key: 'must', text: 'w '.repeat((o.busy - 1500) / 500).trim(), kind: 'must', who: 'Dot', source: 'engine' }, 0); step(); }
    const m = { id: 'bow', x: 0, y: 0 };
    q.push({ key: 'one', text: 'It bowed. Why did it bow?', kind: 'story', who: 'Dot', source: 'engine', laid: true, moment: m }, t);
    q.push({ key: 'two', text: "It knows where we're going.", kind: 'story', who: o.two ?? 'Pokey', source: 'engine', laid: true, moment: m }, t);
    while (t < 40000) { if (t === o.lesson) q.push({ key: 'lesson', text: 'A thing is just ahead of him.', kind: 'info', who: 'Dot', source: 'engine', thing: true, mech: 'x', place: { x0: 300, x1: 300, y: 0 } }, t); step(); }
    return said.map((k) => k.split('@')[0]).filter((k) => k !== 'must');
  };
  assert.deepEqual(run({}), ['one', 'two'], 'the second waits the first one\'s whole reading, more than 4 s, and is said');
  assert.deepEqual(run({ hold: 6000 }), ['one', 'two'], 'where nothing may start its clock stands still');
  assert.deepEqual(run({ busy: 9000 }), [], 'another card up past 4 s: both are old news');
  assert.deepEqual(run({ off: () => true }), [], 'its place is off the screen');
  assert.deepEqual(run({ off: (t) => t > 4000, two: 'Dot' }), ['one'], 'he has gone on by the time the second could come, and it answers nobody');
  // (the lead's ruling 12-22 2:20 PM: an answer follows the line it answers wherever he is by then, never over a first lesson)
  assert.deepEqual(run({ off: (t) => t > 3000 }), ['one', 'two'], "Pokey's answer to Dot follows her line, off the screen or not");
  assert.deepEqual(run({ off: (t) => t > 3000, lesson: 3500 }).slice(0, 2), ['one', 'lesson'], 'a first lesson goes before it');
});

// ── the lead, 12-22, from 5-5: "Watch first. They go in order." stood over the baskets, a screen past the web ──
test('a lesson about a thing in one place: still waiting once he is past it, or once it has been on the screen and is no more, it is dropped unsaid; the next one teaches it; planted (no place): said late', () => {
  // (a runner at 285 px/s, the web 400 to 700 ahead, its lesson sent 520 px before it, a card up over it for `busy` s; the view 280 either side)
  const run = (o: { busy: number; place: boolean; turn?: boolean; seen?: boolean }) => {
    const q = new GuideQueue(true), said: Array<{ x: number; s: number }> = [], dropped: string[] = [];
    q.fadeK = FADE_K;
    q.readDone = true;
    let x = 0, last = '';
    const place = { x0: 400, x1: 700, y: 0, key: 'tip:pads' };
    q.push({ key: 'must', text: 'w '.repeat(o.busy * 2 - 3).trim(), kind: 'must', who: 'Dot', source: 'engine' }, 0);
    for (let t = 0; t < 30000; t += 33) {
      if (t === 330) q.push({ key: 'pads', text: 'Watch first. They go in order.', kind: 'info', who: 'Dot', source: 'engine', waitMs: 20000, ...(o.place ? { place } : {}) }, t);
      x = o.turn && t > 1000 ? Math.max(-900, x - 285 * 0.033) : x + 285 * 0.033;
      const s = q.tick(t, { danger: false, moveCount: () => 0, px: x, offView: (at) => Math.abs(at.x - x) > 280 });
      if (s && s.line.key === 'pads' && last !== 'pads') said.push({ x: Math.round(x), s: t / 1000 });
      last = s?.line.key ?? '';
      dropped.push(...q.takeDropped().map((l) => l.place?.key ?? l.key));
    }
    return { said: said.length, x: said[0]?.x, dropped };
  };
  const late = run({ busy: 6, place: false });
  assert.ok(late.said === 1 && late.x! > 1200, `planted, no place: said ${late.x} px on, past the web`);
  assert.deepEqual(run({ busy: 6, place: true }), { said: 0, x: undefined, dropped: ['tip:pads'] }, 'dropped unsaid, and handed back as untaught');
  assert.deepEqual(run({ busy: 6, place: true, turn: true }).said, 0, 'he turned back: it was on the screen and is no more');
});

// ── DIRECT-51, 12-22: 5-1's trolley was never taught, 1 play in 4 ──
test('a tip about a thing: two lines just said do not hold it back till it is old news, a third holds the next; and a hop over a gap is not its answer', () => {
  const thing = (id: string): GuideLine => ({ key: `engine:${id}`, text: 'How polite. Flick up and hop over it.', kind: 'teach', who: 'Dot', source: 'engine', thing: true, mech: id, skill: id });
  /** on Tips, `n` cards read 4 s apart, then the tip 10 s after the first; `hop`: he jumps on the frame it is sent and twice more: when it came up (s), null never */
  const when = (n: number, tip: GuideLine, hop: boolean) => {
    const q = new GuideQueue(true, TIPS_GAP_MS);
    let jumps = 0, up: number | null = null;
    for (let t = 0; t < 40000; t += 100) {
      if (t % 4000 === 0 && t / 4000 < n) q.push({ key: `one${t}`, text: `Line ${t}`, kind: 'info', who: 'Dot', source: 'engine', laid: true, capMs: 2000 }, t);
      if (t === 14000) { q.push(tip, t); if (hop) jumps++; }
      if (hop && (t === 14100 || t === 15000)) jumps++;
      if (q.tick(t, env({ jump: jumps }))?.line.key === tip.key && up === null) up = t / 1000;
    }
    return up;
  };
  for (const hop of [false, true]) {
    assert.ok((when(2, thing('trolley'), hop) ?? 99) < 15, `after two lines, ${hop ? 'hopping a gap as it comes' : 'walking'}`);
    assert.equal(when(3, thing('trolley'), hop), null, 'three lines in 30 s are enough');
  }
  const { thing: _t, ...plain } = thing('trolley');
  assert.equal(when(2, plain, false), null, 'planted, no thing: never said');
  // (its line asks for no move of the queue, though its words name one: so no jump can answer it)
  const l = engineGuideLine(W5_TEACH.trolley, '5-1', { dot: true })!;
  assert.deepEqual([l.key, l.thing, l.move], ['engine:w5.trolley', true, undefined]);
});

// ── the lead, 12-22, from DIRECT-51's 16 page plays of 5-1: the stump's lesson in time in 1, sent 550 px short of it with no card up ──
test("a thing's first lesson goes before every other card: no count holds it, it comes in over the card up, and of two the nearer thing's goes first", () => {
  interface Sent { at: number; line: GuideLine }
  const lesson = (id: string, x: number | null): GuideLine => ({ key: `engine:${id}`, text: `The ${id} is a new thing here.`, kind: 'info', who: 'Dot', source: 'engine', thing: true, mech: id, skill: id, waitMs: 12000, ...(x === null ? {} : { place: { x0: x, x1: x, y: 0, key: `tip:${id}` } }) });
  const card = (key: string, kind: GuideLine['kind'] = 'info', laid = false): GuideLine => ({ key, text: `Some words of ${key} to be read here.`, kind, who: 'Dot', source: 'engine', ...(laid ? { laid: true as const } : {}) });
  /** he walks right at 200 px/s, the view 500 px either side, Tips; every card as it came up: [key, s, x] */
  const run = (sent: Sent[], secs = 40) => {
    const q = new GuideQueue(true, TIPS_GAP_MS), ups: Array<[string, number, number]> = [];
    q.fadeK = FADE_K; q.readDone = true;
    let last: unknown = null;
    for (let t = 0; t < secs * 1000; t += 50) {
      const x = t / 5;
      for (const s of sent) if (s.at === t) q.push(s.line, t);
      const c = q.tick(t, { danger: false, moveCount: () => 0, px: x, offView: (at) => Math.abs(at.x - x) > 500 });
      if (c && c !== last) ups.push([c.line.key.replace('engine:', ''), t / 1000, x]);
      last = c;
    }
    return ups;
  };
  const upAt = (u: Array<[string, number, number]>, k: string) => u.find((q) => q[0] === k)?.[1] ?? null;
  // four of the level's own lines in the 30 s before it (5-1's old save), then the stump's, 550 px short of it at x 4,350
  const four = [0, 4000, 8000, 12000].map((at) => ({ at: at + 2000, line: { ...card(`own${at}`, 'info', true), capMs: 2000 } }));
  const count = (place: boolean) => upAt(run([...four, { at: 19000, line: lesson('stump', place ? 4350 : null) }]), 'stump');
  assert.ok((count(true) ?? 99) < 20, `sent at 19 s, up at ${count(true)} s`);
  assert.equal(count(false), null, 'planted, a lesson with no place, under the count: never said');
  // over a card that has just come up: once that has had its minimum time, and it comes back; never over a must
  const over = (kind: GuideLine['kind']) => run([{ at: 10000, line: card('up', kind) }, { at: 10500, line: lesson('bloom', 2900) }]);
  const cut = over('info');
  assert.deepEqual(cut.map((q) => q[0]).slice(0, 2), ['up', 'bloom']);
  assert.ok(cut[1][1] >= cut[0][1] + GUIDE.minShowMs / 1000 && cut[1][1] < 12, `up at ${cut[1][1]} s, over a card up from ${cut[0][1]} s`);
  assert.ok((upAt(over('must'), 'bloom') ?? 99) > cut[1][1] + 1, 'a must keeps its time');
  // two at once: the nearer thing's first, whichever was sent first, then the other while its thing is still ahead
  for (const flip of [false, true]) {
    const two = [{ at: 10000, line: lesson('near', 2700) }, { at: 10000, line: lesson('far', 4400) }];
    const u = run(flip ? two.reverse() : two);
    assert.deepEqual(u.map((q) => q[0]), ['near', 'far']);
    assert.ok(u[0][2] < 2700 && u[1][2] < 4400, `each before he reaches it: ${u.map((q) => q.join(' ')).join(', ')}`);
  }
  // one cut by the next, its thing already behind him: it does not flash back up
  assert.deepEqual(run([{ at: 10000, line: lesson('soft', 2005) }, { at: 13000, line: lesson('stump', 3300) }]).map((q) => q[0]), ['soft', 'stump']);
});

test('a line laid at the start keeps its place with him till Dot may speak: one who runs from the first frame still hears it (5-4\'s "Hands off the silk.")', () => {
  const up = (hold: number) => {
    const q = new GuideQueue(true, TIPS_GAP_MS);
    q.push({ key: 'own', text: 'Hands off the silk.', kind: 'story', who: 'Dot', source: 'engine', laid: true }, 0);
    for (let t = 0; t < 12000; t += 33) if (q.tick(t, { danger: false, moveCount: () => 0, px: 200 + t * 0.285, hold: t < hold })) return t / 1000;
    return null;
  };
  assert.ok((up(900) ?? 99) < 3, `the goal card gone at 0.9 s: up at ${up(900)} s, more than 600 px on`);
  assert.ok((up(4500) ?? 99) < 5, `the goal card up 4.5 s: up at ${up(4500)} s`);
});

test("a story line a thing's lesson cut comes back owing the next one only the rest of its reading time (5-1: \"Is something following us?\", then her answer)", () => {
  const own = (key: string, text: string, who: 'Dot' | 'Pokey'): GuideLine => ({ key, text, kind: 'story', who, source: 'engine', laid: true });
  /** he walks at 285 px/s; the question at 10 s, the soft lesson (on him) at `cut` s, the answer 5.4 s after the question: when each came up */
  const run = (cut: number | null) => {
    const q = new GuideQueue(true, TIPS_GAP_MS), ups: Array<[string, number]> = [];
    q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
    let last: unknown = null;
    for (let t = 0; t < 30000; t += 33) {
      const x = t * 0.285, at = (s: number) => t >= s * 1000 && t - 33 < s * 1000;
      if (at(10)) q.push(own('ask', 'Is something following us?', 'Pokey'), t);
      if (cut !== null && at(cut)) q.push({ key: 'soft', text: "Soft makes you sleepy, Pokey. Don't stop on it.", kind: 'info', who: 'Dot', source: 'engine', thing: true, mech: 'soft', place: { x0: x - 20, x1: x + 60, y: 0 } }, t);
      if (at(15.4)) q.push(own('answer', 'Just the evening. Keep walking.', 'Dot'), t);
      const c = q.tick(t, { danger: false, moveCount: () => 0, px: x, offView: (a) => Math.abs(a.x - x) > 280 });
      if (c && !c.onScreen && t - c.startedAt >= 700) q.onScreen(t);
      if (c && c !== last) ups.push([c.line.key, t / 1000]);
      last = c;
    }
    return ups;
  };
  const cut = run(12.5);
  assert.deepEqual(cut.map((u) => u[0]).filter((k) => k !== 'soft'), ['ask', 'ask', 'answer'], 'the question comes back, then its answer');
  assert.ok(cut[cut.length - 1][1] - 15.4 < 3, `the answer up at ${cut[cut.length - 1][1]} s, sent at 15.4: ${JSON.stringify(cut)}`);
  assert.deepEqual(run(null).map((u) => u[0]), ['ask', 'answer']);
});

test('cut short by a guardian\'s own word (ENG-W5G, 12-30): an aside steps out of the way and comes back, but not one whose moment is over: it stood 14 s through the end of 4-10, and nobody took it down', () => {
  for (const passed of [false, true]) for (const cut of [600, 2400]) {
    const q = new GuideQueue(true, TIPS_GAP_MS); q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true; q.push(line('engine:egg', 'story', 'The egg falls! Stand under it!', { laid: true, failed: true }), 0); let up = 0;
    for (let t = 0; t < 40000; t += 33) {
      const c = q.tick(t, env()); if (c && !c.onScreen && t - c.startedAt >= 300) q.onScreen(t); if (c && t > cut + 1600) up += 33;
      if (t >= cut && t - 33 < cut) { if (passed) q.clear((l) => l.key === 'engine:egg', t); stepsAside(q, t); }
    }
    if (passed) assert.equal(up, 0, `cut at ${cut}: gone for good`); else assert.ok(up > 2000, `cut at ${cut}: back to be read, ${up}`);
  }
});
