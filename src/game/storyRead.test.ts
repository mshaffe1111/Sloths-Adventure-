/**
 * A STORY CARD GOES ONCE IT IS READ AND HE HAS MOVED ON (ENG-W5T; the lead, 12-23: a card nobody taps lay over 6-8's climbs). cardLife.test.ts
 * holds the sideways half (LATE.px from where it landed). A climb is not sideways: 6-8's "He saves Dot's spot...", 7 s to read, stood 14 s.
 * A line that asks nothing of him (kind 'story'), its whole reading time had, is taken off the screen (Showing.away) at the first of: STORY_UP px up or down from where it landed;
 * his eyes needed now (TickEnv.eyes: on a vine or a rope, over a drop); the door near (TickEnv.nearGoal). Standing still it keeps its 3x.
 * A tip never goes for any of these. The queue keeps the card's place as long as it would have stood, so no line after it comes at another moment: ended
 * outright, the lines behind moved up, and 1-4's flag tip was lost in 2 of 8 plays, 3-9's cut at 2.8 s. The queue is driven as the page drives it: Dot lands 0.6 s after a card starts, a tick every 33 ms.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, readMs, STORY_UP, TAP_MIN_MS, TIPS_GAP_MS, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';

const LAID = engineGuideLine("He saves Dot's spot. Flicker takes it. Roomy, for a firefly.", '6-8', { who: 'Dot', laid: true })!;
const ASIDE: GuideLine = { key: 'story:L', text: 'From up here the water is a mirror. It looks back, mostly.', kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 };
const TIPS: GuideLine[] = [
  engineGuideLine('Jump at the edge for the high road!', '4-7', { teach: true, ms: 3600 })!,
  { key: 'engine:toy.info', text: 'A flag! Fall, and you start again here.', kind: 'info', who: 'Dot', source: 'engine' },
  { key: 'lesson:toy', text: 'Slide down beside the fern to search it.', kind: 'teach', who: 'Dot', source: 'lesson' },
  { key: 'engine:toy.must', text: "Sealed: find all three bells first. I'll wait!", kind: 'must', who: 'Dot', source: 'engine' },
];
const read = (l: GuideLine) => readMs(l.text) / 1000;

/** how long `l` is up on the screen (s) and why it went; `at` gives the surroundings `t` s after it landed */
function life(l: GuideLine, at: (t: number) => Partial<TickEnv>): { up: number; why: string } {
  const q = new GuideQueue(true, TIPS_GAP_MS);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  let landed = -1;
  for (let ms = 3000; ms < 90000; ms += 33) {
    if (ms === 3000) q.push(l, ms);
    const cur = q.tick(ms, { danger: false, moveCount: () => 0, px: 500, py: 900, ...at(landed < 0 ? 0 : (ms - landed) / 1000) });
    if (cur && landed < 0 && ms - cur.startedAt >= GUIDE.flyMs) { landed = ms; q.onScreen(ms); }
    if (cur?.away) return { up: (ms - landed) / 1000, why: 'read' };
    for (const e of q.drain()) if (e.type === 'end') return { up: (ms - landed) / 1000, why: e.why };
  }
  return { up: Infinity, why: 'never' };
}
const MOVES: Array<[string, (t: number) => Partial<TickEnv>]> = [
  ['a climb', (t) => ({ py: 900 - 60 * t })],
  ['a way down', (t) => ({ py: 900 + 60 * t })],
  ['a vine, a rope, a leap', (t) => ({ eyes: t > 3 })],
  ['the door', (t) => ({ nearGoal: () => t > 3 })],
];

test('the lines are what they are called: a laid story line, an aside, four tips', () => {
  assert.deepEqual([LAID.kind, !!LAID.laid, ASIDE.kind], ['story', true, 'story']);
  assert.ok(TIPS.every((l) => l.kind !== 'story'));
});

for (const [name, at] of MOVES) {
  test(`${name}: a story card goes at its reading time, never before it`, () => {
    for (const l of [LAID, ASIDE]) {
      const r = life(l, at);
      assert.equal(r.why, 'read');
      assert.ok(r.up >= read(l) && r.up <= read(l) + 0.1, `${l.key}: up ${r.up} s, read ${read(l)} s`);
    }
  });
  test(`${name}: a tip he has not followed stays as long as it does standing still`, () => {
    for (const l of TIPS) assert.equal(life(l, at).up, life(l, () => ({})).up, l.key);
  });
}

test('standing still, or a hop, or a step or two up: a slow reader keeps the card its 3x', () => {
  for (const l of [LAID, ASIDE]) for (const at of [() => ({}), (t: number) => ({ py: 900 - 100 * Math.abs(Math.sin(t)) }), () => ({ py: 900 - STORY_UP + 5 })]) {
    assert.ok(Math.abs(life(l, at).up - read(l) * FADE_K) <= 0.1, `${l.key}: up ${life(l, at).up} s`);
  }
});

test('what counts is where it landed: read on the way up, it goes when he is STORY_UP on', () => {
  const r = life(LAID, (t) => ({ py: 900 - (STORY_UP / 12) * t }));
  assert.ok(r.up >= 11.9 && r.up <= 12.2, `up ${r.up} s`);
});

test('what needs his eyes: a vine, a rope, a leap over a drop; not standing, not a hop on a floor, nor over a step a jump down', async () => {
  const { needsEyes } = await import('./dotGuideWatch.ts'), { emptyGuideView } = await import('./dotGuideView.ts');
  const floor = { x: 0, y: 900, width: 400, height: 40, type: 'solid' }, low = { x: 700, y: 1400, width: 300, height: 40, type: 'solid' };
  const at = (o: object) => needsEyes({ ...emptyGuideView(), px: 200, py: 900, grounded: false, platforms: [floor, low], ...o });
  assert.deepEqual([{ climbing: true }, { swinging: true }, { hanging: true }, { px: 550, py: 800 }, { px: 800, py: 850 }].map(at), [true, true, true, true, true]);
  assert.deepEqual([{ grounded: true }, { py: 720 }, { px: 800, py: 1200 }, { flight: true, px: 550 }].map(at), [false, false, false, false]);
  assert.equal(at({ py: 800, platforms: [{ ...floor, broken: true }] }), true, 'a floor that has fallen away is none');
});

/** the cards of a small level, line by line as the queue starts them; `at` as in life(), from the first card's landing */
function starts(lines: Array<[number, GuideLine]>, at: (t: number) => Partial<TickEnv>): { log: string[]; away: number } {
  const q = new GuideQueue(true, TIPS_GAP_MS), log: string[] = [], left = [...lines];
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true; q.tapHint = true;
  let landed = -1, away = 0;
  for (let ms = 3000; ms < 150000; ms += 33) {
    const t = landed < 0 ? 0 : (ms - landed) / 1000;
    while (left.length && (ms - 3000) / 1000 >= left[0][0]) q.push(left.shift()![1], ms);
    const cur = q.tick(ms, { danger: false, moveCount: () => 0, px: 500, py: 900, ...at(t) });
    if (cur && !cur.onScreen && ms - cur.startedAt >= GUIDE.flyMs) { q.onScreen(ms); if (landed < 0) landed = ms; }
    if (cur?.away) away++;
    for (const e of q.drain()) log.push(`${((ms - 3000) / 1000).toFixed(2)} ${e.type} ${e.show.line.key} ${e.show.hint ? 'tap' : ''}`);
  }
  return { log, away };
}
test('no line after it moves: the same cards start and end at the same moments, whether it left the screen or stood', () => {
  const flag = { ...TIPS[1] }, fern = { ...TIPS[2] };
  for (const [name, at] of MOVES) for (const late of [2, 9, 14, 20, 25, 40]) for (const next of [flag, fern, LAID]) {
    const L: Array<[number, GuideLine]> = [[0, ASIDE], [late, next], [late + 6, { ...TIPS[0] }]];
    const a = starts(L, at), b = starts(L, () => ({}));
    assert.ok(b.away === 0, 'standing still it stays');
    assert.deepEqual(a.log, b.log, `${name}, ${next.key} at ${late} s`);
  }
  assert.ok(starts([[0, ASIDE]], MOVES[0][1]).away > 100, '(and it had left the screen)');
});

for (const by of ['a warning', 'a calmed one\'s word']) test(`off the screen it takes no tap, and cut short by ${by} it does not come back`, () => {
  const q = new GuideQueue(true, TIPS_GAP_MS);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const up = { danger: false, moveCount: () => 0, px: 500, py: 900 }, r = read(ASIDE) * 1000;
  let ms = 3000;
  q.push(ASIDE, ms); q.tick(ms, up); q.onScreen(ms);
  for (; ms < 3000 + r + 200; ms += 33) q.tick(ms, { ...up, py: ms > 5000 ? 600 : 900 });
  assert.equal(q.cur?.away, true);
  assert.equal(q.tap(ms + TAP_MIN_MS), false);
  if (by === 'a warning') q.push({ key: 'w', text: 'Look out!', kind: 'danger', who: 'Dot', source: 'engine' }, ms);
  else q.closeAbout('bat', { key: 'w', text: "He's all right now.", kind: 'story', who: 'Dot', source: 'story', laid: true, about: ['bat'] }, ms, 500);
  const said: string[] = [];
  for (const end = ms + 120000; ms < end; ms += 33) { const c = q.tick(ms, up); if (c && !c.onScreen) q.onScreen(ms); for (const e of q.drain()) if (e.type === 'start') said.push(e.show.line.key); }
  assert.equal(said.filter((k) => k === ASIDE.key).length, 1, said.join());
  assert.ok(said.includes('w'));
});
