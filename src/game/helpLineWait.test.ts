// A help line waits out the unread card ahead of it (the lead's ruling B, 12-09, ENG-HL1): on the real page a lesson card left unread
// stays about 3x its reading time (FADE_K), and a help line waited only 15 s behind it, so it was dropped unseen (1-6 Easy, behind "Run
// through petals to pick them up."). Here her queue as the phone runs it: an unread card up first, then 1-1's ladder line (through
// helpGuideLine, as DotGuide engineLine sends it); it must come on her card as soon as that card goes, faded or tapped. RED on the base.
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { FADE_K, GuideQueue, readMs, type GuideLine } from './dotGuide.ts';
import { HelpLadder, helpGuideLine, pushHelpLine, MOVE_LINES } from './helpLadder.ts';

const env = { danger: false, moveCount: () => 0, stale: () => false };
/** a lesson card that waits to be read (the petals' card: a long read, so its unread stay runs past 15 s) */
const CARD: GuideLine = { key: 'lesson:fruit:0', text: 'Run through petals to pick them up. Some stages ask you to gather a number of them before the exit opens.', kind: 'info', who: 'Dot', source: 'lesson', soon: true, waitMs: 9000 };

/** the card goes up, then `after` ms later the help line is sent; what her card shows over 60 s, and when */
export function flight(help: string, after: number, tapAt?: number): Array<{ t: number; text: string }> {
  const q = new GuideQueue(true);
  q.fadeK = FADE_K;
  const shown: Array<{ t: number; text: string }> = [];
  q.push(CARD, 0);
  for (let now = 0; now <= 60000; now += 100) {
    if (now === after) pushHelpLine(q, helpGuideLine(help, 'teach') as GuideLine, now);
    if (tapAt !== undefined && now === tapAt) q.tap(now);
    q.tick(now, env as never);
    const t = q.cur?.line.text ?? '';
    if (t && shown[shown.length - 1]?.text !== t) shown.push({ t: now, text: t });
  }
  return shown;
}

// (ENG-MUST (B), the lead's ruling 12-15 6:43 PM: a card read in full gives way to a line waiting; it stays its 3x only while nothing
//  waits. This test pinned the 3x WITH the help line waiting (it came past 15 s); rewritten to (B): it comes once the card has had its
//  reading time, not dropped, not sooner)
test("1-1's ladder line sent while an unread lesson card is up comes on her card once that card has had its reading time (never dropped)", () => {
  const line = MOVE_LINES.single.touch;
  const shown = flight(line, 3000);
  const card = shown.find((s) => s.text === CARD.text), help = shown.find((s) => s.text === line);
  assert.ok(card && card.t < 3000, 'the lesson card is up first');
  assert.ok(help, `the help line came on her card: ${JSON.stringify(shown)}`);
  const read = card!.t + readMs(CARD.text);
  assert.ok(help!.t >= read && help!.t <= read + 1000, `at the card's reading time (${help!.t} ms; read at ${read}), not its ${FADE_K}x`);
});

// ((B): the tap is now made before the card's reading time, 6 s in; at 20 s the help line was already up by (B))
test("1-1's ladder line comes as soon as he taps the card ahead", () => {
  const line = MOVE_LINES.double.touch;
  const shown = flight(line, 3000, 6000);
  const help = shown.find((s) => s.text === line);
  assert.ok(help && help.t >= 6000 && help.t < 8000, `on her card just after the tap at 6 s: ${JSON.stringify(shown)}`);
});

test("1-1's ladder: a move line dropped unseen is not said; the next put-back at the piece says it again, then never once seen", () => {
  const l = new HelpLadder('easy', [{ k: 'p', x0: 0, x1: 500 }]);
  const moves = () => l.putBack(100).filter((a) => a.rung === 'move').length;
  assert.deepEqual([moves(), moves(), moves()], [0, 0, 1], 'the 3rd');
  l.unsay('p');
  assert.equal(moves(), 1, 'dropped unseen: the 4th says it again');
  assert.deepEqual([moves(), moves()], [0, 0], 'seen: never again');
});
