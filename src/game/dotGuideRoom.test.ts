/**
 * Inside a puzzle room (ENG-HUSH, the lead 12-11): the page hushes general chatter (DotGuide.tsx hushRoom = !roomMaySay; World 8's
 * 2026-10-29 "no chatter while he thinks"), but a level's OWN line (ownLine: laid, stageTeach, stageWarn) is said there: the level put it
 * there on purpose. 3-8 is one bead room from x 300 to its end, so before this none of its ten laid lines reached the page.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { GuideQueue, ownLine, roomMaySay, type GuideLine, type MoveId } from './dotGuide.ts';

const line = (key: string, kind: GuideLine['kind'], text: string, extra: Partial<GuideLine> = {}): GuideLine => ({ key, text, kind, who: 'Dot', source: 'engine', ...extra });
/** the page's env inside a room: the hush DotGuide.tsx applies (hushRoom) */
const inRoom = { danger: false, moveCount: (_m: MoveId) => 0, hush: (l: GuideLine) => !roomMaySay(l) };

const LAID = line('laid:3-8:1', 'story', 'It glows. It actually glows.', { laid: true, source: 'story' });
const TEACH = line('teach:3-8', 'info', 'Toss it up. Its light shows the ledge.', { stageTeach: true });
const WARN = line('warn:3-8', 'info', 'Careful by the pit.', { stageWarn: true });
const WAYSIDE = line('way:3-8', 'story', 'Seems quiet down here.', { source: 'story' });
const TIP = line('tip:jump', 'info', 'Hold jump to go higher');

test('roomMaySay passes the level\'s own lines (laid, teach, warn); a wayside line and a stock tip are still hushed', () => {
  for (const l of [LAID, TEACH, WARN]) assert.ok(ownLine(l) && roomMaySay(l), l.key);
  assert.equal(roomMaySay(WAYSIDE), false);
  assert.equal(roomMaySay(TIP), false);
});

test('in a room a laid line is SAID; a wayside line and a stock tip wait', () => {
  const q = new GuideQueue();
  q.push(TIP, 0);
  q.push(WAYSIDE, 0);
  assert.equal(q.tick(0, inRoom), null, 'general chatter waits in a room');
  q.push(LAID, 100);
  assert.equal(q.tick(100, inRoom)?.line.key, LAID.key, 'the level\'s own line is said');
});

test('entering a room drops and clears general lines (DotGuide.tsx), but keeps a laid or teach line, waiting or up', () => {
  const q = new GuideQueue();
  q.push(LAID, 0);
  assert.equal(q.tick(0, { ...inRoom, hush: undefined })?.line.key, LAID.key, 'up before the room');
  q.push(TEACH, 10);
  q.push(TIP, 10);
  // (what DotGuide.tsx does on entering a room)
  q.dropWaiting((l) => !roomMaySay(l) && l.kind !== 'story');
  q.clear((l) => !roomMaySay(l), 20);
  assert.equal(q.tick(30, inRoom)?.line.key, LAID.key, 'the laid line stays up');
  let next: string | undefined;
  for (let t = 100; t < 20000 && !next; t += 100) { const s = q.tick(t, inRoom); if (s && s.line.key !== LAID.key) next = s.line.key; }
  assert.equal(next, TEACH.key, 'the teach line kept waiting and comes next; the stock tip was dropped');
});
