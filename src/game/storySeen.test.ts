/**
 * WHAT A LEVEL SAYS REACHES THE PAGE (ENG-33H). A story line a stage's data lays at a place (StageHint.story) is the level's own words
 * for that moment: it is SEEN. Before: it waited 9 s (a race's end's wait) behind whatever card was up, and on the phone an unread
 * card stays three times its reading time, so 3-3's reveal was said by the engine and never shown. The real engine on the says row
 * (direct/gaitHarness.ts SAYS_LEVEL) and the guide's queue as the phone runs it (tools/engine/storySeen.ts), Normal and Easy, on Help
 * and Tips (the level's teach card is up) and on Skip tips (one of the game's own story asides is up). And a giant's look-back, tell and stamp
 * are moments the camera shows: no aside comes up over one, and what waited is said after.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAIT_LEVEL, SAYS, SAYS_LEVEL } from './direct/gaitHarness.ts';
import { FADE_K, GUIDE, GuideQueue, readMs, type GuideLine } from './dotGuide.ts';
import { RACE_END_WAIT_MS, TEACH_WAIT_MS, engineGuideLine } from './dotLines.ts';
import { storySeen } from '../../tools/engine/storySeen.ts';

const ASIDE = 'Toy row: a story aside of the game\'s own.';

test('engineGuideLine: a story line the stage\'s data lays waits as the stage\'s own teach line does and is marked laid; a race\'s end keeps its 9 s and is not', () => {
  const laid = engineGuideLine(SAYS.dot.text, 'x', { dot: true, who: 'Dot', laid: true })!;
  assert.deepEqual([laid.kind, laid.who, laid.waitMs, laid.laid, laid.source], ['story', 'Dot', TEACH_WAIT_MS, true, 'story']);
  const race = engineGuideLine(SAYS.dot.text, 'x', { dot: true, who: 'Dot' })!;
  assert.deepEqual([race.kind, race.waitMs, race.laid], ['story', RACE_END_WAIT_MS, undefined]);
  assert.equal(engineGuideLine(SAYS.dot.text, 'x', { dot: false, who: 'Dot', laid: true }), null, 'with Dot away her line is still not put in his mouth');
});

/** the help settings by the menu's names (dotGuideHelp.ts): Help is Easy's default, Tips Normal's (LESSONS D50: test the defaults) */
const HELPS = { teach: 'Help', reminders: 'Tips', quiet: 'Skip tips' } as const;
for (const setting of ['normal', 'easy'] as const) for (const help of ['teach', 'reminders', 'quiet'] as const) {
  test(`the says row, ${setting}, ${HELPS[help]}: both story lines the level lays past the wall are SHOWN, hers then his, each for its reading time, though a card was up when they were said`, async () => {
    const s = await storySeen(SAYS_LEVEL, setting, help, help === 'quiet' ? { aside: ASIDE } : {});
    const say = (text: string) => s.lines.find((l) => l.text === text)!;
    const dot = say(SAYS.dot.text), pokey = say(SAYS.pokey.text);
    assert.ok(dot && pokey, 'the engine said both');
    // (the card in the way: on Help and Tips the level's own teach line, on Skip tips the aside; up since he set off from the wall, unread)
    const before = say(help === 'quiet' ? ASIDE : SAYS.teach.text);
    assert.ok(before.shownMs !== null && before.shownMs < dot.askedMs - readMs(before.text), `a card was up (${before.text.slice(0, 30)}...) and had had its reading time when hers was said`);
    assert.ok(before.endedMs !== null && before.endedMs >= dot.askedMs - 34, 'and it was still the card then: it gave way to her line');
    assert.ok(dot.shownMs !== null && dot.shownMs - dot.askedMs <= 1500, `her line was shown ${dot.shownMs === null ? 'NEVER' : `${dot.shownMs - dot.askedMs} ms`} after it was said`);
    assert.ok(pokey.shownMs !== null && dot.shownMs !== null && pokey.shownMs > dot.shownMs, `his line was shown ${pokey.shownMs === null ? 'NEVER' : 'after hers'}`);
    // (hers has its whole reading time before his; his comes a breath after; and his is up its reading time too)
    assert.ok(dot.endedMs !== null && dot.endedMs - dot.shownMs! >= readMs(dot.text) - 34, `hers was up ${dot.endedMs! - dot.shownMs!} ms (its reading time ${readMs(dot.text)})`);
    assert.ok(pokey.shownMs! - dot.endedMs! <= 1000, `his came ${pokey.shownMs! - dot.endedMs!} ms after hers went`);
    assert.ok(pokey.endedMs === null || pokey.endedMs - pokey.shownMs! >= readMs(pokey.text) - 34, 'his had its reading time');
    assert.deepEqual(s.cards.filter((c) => c === SAYS.dot.text || c === SAYS.pokey.text), [SAYS.dot.text, SAYS.pokey.text], 'each once, in the order laid');
    assert.ok(dot.laid && pokey.laid, 'and the engine handed both over as lines the stage lays');
  });
}

test('a giant\'s look-back is a moment the camera shows: an aside said as it walks does not come up over the look, the tell or the stamp, and is said after (Normal and Easy)', async () => {
  for (const setting of ['normal', 'easy'] as const) {
    // (a follower on the first toy row for 40 s: its script has a look-back every third stop; the aside is said 2 s in and is long
    //  enough to be waiting or up when one comes)
    const s = await storySeen(GAIT_LEVEL, setting, 'quiet', { aside: ASIDE, follow: true, secs: 40 });
    assert.ok(s.revealMs >= 2500, `${setting}: the camera showed something for ${Math.round(s.revealMs)} ms (a look-back is about 3 s)`);
    assert.deepEqual(s.duringReveal, [], `${setting}: no card came up while it did`);
    assert.equal(s.storyUpInRevealMs, 0, `${setting}: and no story card was up in one (one up as it begins steps out of the way)`);
    assert.ok(s.longestRevealMs <= 6000, `${setting}: every such moment ends: the longest was ${Math.round(s.longestRevealMs)} ms`);
    const aside = s.lines.find((l) => l.text === ASIDE)!;
    assert.ok(aside.shownMs !== null, `${setting}: the aside was said, outside the look`);
    assert.ok(s.cards.filter((c) => c === ASIDE).length <= 3, `${setting}: and it did not flicker: it came up ${s.cards.filter((c) => c === ASIDE).length} time(s) in 40 s`);
  }
});

// THE QUEUE'S OWN RULES for a line the stage lays (the phone's queue: calm, a card stays 3x its reading time unless tapped)
const phoneQueue = () => { const q = new GuideQueue(true); q.fadeK = FADE_K; q.readDone = true; return q; };
const ENV = { danger: false, moveCount: () => 0 };
const gl = (key: string, kind: GuideLine['kind'], text: string, extra: Partial<GuideLine> = {}): GuideLine => ({ key, text, kind, who: 'Dot', source: 'engine', ...extra });
/** the keys of the cards that came up from `from` to `to` (33 ms steps), each with the ms it came up */
function cards(q: GuideQueue, from: number, to: number): Array<[string, number]> {
  const out: Array<[string, number]> = [];
  for (let t = from; t <= to; t += 100 / 3) { q.tick(t, ENV); for (const ev of q.drain()) if (ev.type === 'start') out.push([ev.show.line.key, Math.round(t)]); }
  return out;
}
const UP = 'A card that is up when the rest are said';
const LAID = gl('laid', 'story', 'The words the level lays at this place', { waitMs: TEACH_WAIT_MS, laid: true });

// (ENG-DQ, the lead's ruling 10:22 AM 12-10: the level's own line comes in over a general card once that card has had its 1.5 s minimum;
//  before, it waited the card's whole reading time, and on the page 3-4's and 3-5's lines fell 1,000-3,300 px behind their spots)
// (ENG-DOTQ replaces ENG-DQ's 1.5 s floor here, the lead's GO 12-19 11:50 AM (rewrite GO 12:52 PM): the level's NEW line comes in over a
//  general card AT ONCE; that card, cut before its minimum, was not seen and comes back once after it. Was: "the card up has its minimum
//  time (1.5 s) first, and no more")
test('a line the stage lays goes before an aside and plain information waiting with it, and comes in over the card up AT ONCE; that card, cut before its minimum, comes back once after it', () => {
  const q = phoneQueue();
  q.push(gl('up', 'info', UP), 3000);
  assert.deepEqual(cards(q, 3000, 3100).map((c) => c[0]), ['up']);
  q.push(gl('aside', 'story', 'One of the story asides of the game', { source: 'story', waitMs: 60000 }), 3200);
  q.push(gl('info', 'info', 'A plain information line of the game', { waitMs: 60000 }), 3300);
  q.push(LAID, 3400);
  const got = cards(q, 3400, 3000 + 3 * readMs(UP) + 20000);
  const next = got[0];
  assert.equal(next?.[0], 'laid', 'the level\'s line is the next card');
  assert.ok(next[1] <= 3400 + 40, `and it came in at once (said at 3400 ms, came at ${next[1]}), not at the card's minimum ${3000 + GUIDE.minShowMs}`);
  assert.ok(got.some(([k, t]) => k === 'up' && t > next[1]), `the card cut before its minimum comes back once after it: ${JSON.stringify(got)}`);
});

// (ENG-MUST (B), the lead's ruling 12-15 6:43 PM: this pinned the card's 3x WITH lines waiting; rewritten: the card up gives way at its
//  reading time, and the plain information is still next)
test('the same three behind a card with NO laid line among them: the card up gives way once read, and the plain information is next', () => {
  const q = phoneQueue();
  q.push(gl('up', 'info', UP), 3000);
  cards(q, 3000, 3100);
  q.push(gl('aside', 'story', 'One of the story asides of the game', { source: 'story', waitMs: 60000 }), 3200);
  q.push(gl('info', 'info', 'A plain information line of the game', { waitMs: 60000 }), 3300);
  const next = cards(q, 3400, 3000 + 4 * readMs(UP))[0];
  assert.equal(next?.[0], 'info');
  assert.ok(next[1] >= 3000 + readMs(UP) && next[1] < 3000 + FADE_K * readMs(UP), `it came at ${next[1] - 3000} ms: once the card was read (${readMs(UP)}), before its ${FADE_K}x`);
});

// (ENG-QUEUE ruling 2, the lead 12-15 8:15 PM: a laid line starts within LATE.ms of its moment or is dropped. A warning goes at its reading
//  time, within that: the laid line is said after it. A must card stays its untapped 3x, past it: the laid line is dropped unsaid, never
//  in another beat. Was: "it waits for them, and is said after" for both)
test('a must-know card (the locked exit) and a warning do not give way to it: it waits for them; said after a warning, dropped past its moment behind a must card\'s 3x', async () => {
  const { LATE } = await import('./dotGuide.ts');
  for (const kind of ['must', 'danger'] as const) {
    const q = phoneQueue();
    q.push(gl('up', kind, UP), 3000);
    assert.deepEqual(cards(q, 3000, 3100).map((c) => c[0]), ['up']);
    q.push(LAID, 3400);
    const next = cards(q, 3400, 3000 + 4 * readMs(UP))[0];
    const goes = 3000 + (kind === 'must' ? FADE_K : 1) * readMs(UP);
    if (goes - 3400 > LATE.ms) { assert.notEqual(next?.[0], 'laid', `${kind}: the card up went ${goes - 3400} ms after it was laid: dropped`); continue; }
    assert.equal(next?.[0], 'laid', `${kind}: it is said`);
    assert.ok(next[1] >= goes, `${kind}: after the card up had gone by its own rule (${next[1] - 3000} ms)`);
  }
});

test('the stage\'s own teach line waiting with it still goes first (a lesson before the story)', () => {
  const q = phoneQueue();
  q.push(gl('up', 'info', UP), 3000);
  cards(q, 3000, 3100);
  q.push(LAID, 3200);
  q.push(gl('teach', 'teach', 'The teach line the stage lays here', { stageTeach: true, waitMs: TEACH_WAIT_MS }), 3300);
  const seen = cards(q, 3300, 60000).map((c) => c[0]);
  assert.deepEqual(seen.slice(0, 2), ['teach', 'laid']);
});

test('a line the stage lays that is said DURING a moment the camera shows waits for it and is shown a breath after it ends, however long the moment (60 s of wait, as a teach line has)', () => {
  for (const moment of [3000, 12000, 30000]) {
    const q = phoneQueue();
    const hush = (l: GuideLine) => l.kind !== 'danger' && l.kind !== 'must';
    q.push(LAID, 5000);
    const seen: Array<[string, number]> = [];
    for (let t = 5000; t <= 5000 + moment + 3000; t += 100 / 3) { q.tick(t, t < 5000 + moment ? { ...ENV, hush } : ENV); for (const ev of q.drain()) if (ev.type === 'start') seen.push([ev.show.line.key, Math.round(t)]); }
    assert.equal(seen.length, 1, `${moment} ms: said once`);
    assert.ok(seen[0][1] >= 5000 + moment && seen[0][1] <= 5000 + moment + 1000, `${moment} ms: it came up ${seen[0][1] - 5000 - moment} ms after the moment ended`);
  }
});
