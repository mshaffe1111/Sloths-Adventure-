/**
 * WHAT A LEVEL SAYS REACHES THE PAGE (ENG-33H). A story line a stage's data lays at a place (StageHint.story) is the level's own words
 * for that moment: it is SEEN. Before: it waited 9 s (a race's end's wait) behind whatever card was up, and on the phone an unread
 * card stays three times its reading time, so 3-3's reveal was said by the engine and never shown. The real engine on the says row
 * (direct/gaitHarness.ts SAYS_LEVEL) and the guide's queue as the phone runs it (tools/engine/storySeen.ts), Normal and Easy, on Tips
 * (the level's teach card is up) and on Skip tips (one of the game's own story asides is up). And a giant's look-back, tell and stamp
 * are moments the camera shows: no aside comes up over one, and what waited is said after.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAIT_LEVEL, SAYS, SAYS_LEVEL } from './direct/gaitHarness.ts';
import { readMs } from './dotGuide.ts';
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

for (const setting of ['normal', 'easy'] as const) for (const help of ['reminders', 'quiet'] as const) {
  test(`the says row, ${setting}, ${help === 'reminders' ? 'Tips' : 'Skip tips'}: both story lines the level lays past the wall are SHOWN, hers then his, each for its reading time, though a card was up when they were said`, async () => {
    const s = await storySeen(SAYS_LEVEL, setting, help, help === 'quiet' ? { aside: ASIDE } : {});
    const say = (text: string) => s.lines.find((l) => l.text === text)!;
    const dot = say(SAYS.dot.text), pokey = say(SAYS.pokey.text);
    assert.ok(dot && pokey, 'the engine said both');
    // (the card in the way: on Tips the level's own teach line, on Skip tips the aside; up since he set off from the wall, unread)
    const before = say(help === 'reminders' ? SAYS.teach.text : ASIDE);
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
    const aside = s.lines.find((l) => l.text === ASIDE)!;
    assert.ok(aside.shownMs !== null, `${setting}: the aside was said, outside the look`);
  }
});
