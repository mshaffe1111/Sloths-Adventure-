/**
 * A ROOM'S LINES GO WITH THE ROOM (ENG-W5T; the lead, 12-22; GuideLine.room, GuideQueue.leaveRoom, w5Rooms.ts lineRoom). 5-9 is made of
 * one-screen rooms: the leap's words were still up in the empty room, so its joke went up in the room after it.
 *   1 the queue: through the door, the room's line up goes at once, read or not, and its waiting ones are never said; a lesson he never saw
 *     is handed back untaught; a line of another room, or of no room, is not touched      2 while he stays in the room a card keeps its least time
 *   3 5-9 in the REAL engine through the page's path, a save that knows World 5's things: room by room, no line up a frame past its room's door,
 *     and the empty room's joke is said in the empty room         4 a level with no rooms: its lines carry none
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GUIDE, GuideQueue, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import { FIRST_OF } from './dotTips.ts';
import { W5_TEACH } from './w5Kit.ts';

type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const ENV = { danger: false, moveCount: () => 0 } as never;
const line = (key: string, o: Partial<GuideLine> = {}): GuideLine => ({ key, text: `The words of ${key}`, kind: 'teach', who: 'Dot', source: 'engine', ...o } as GuideLine);
const queue = () => Object.assign(new GuideQueue(true), { fadeK: FADE_K, readDone: true, seesScreen: true });
/** ticks for `ms` from `from`, the card on the screen the tick it starts; the time then */
function run(q: GuideQueue, from: number, ms: number): number {
  let t = from;
  for (; t <= from + ms; t += 33) { q.tick(t, ENV); q.onScreen(t); }
  return t;
}
/** ... until a card is up */
function up(q: GuideQueue): number {
  let t = 0;
  for (; t < 8000 && !q.cur; t += 33) { q.tick(t, ENV); q.onScreen(t); }
  return t;
}

test('1 through the door: the line up goes at once, its room\'s waiting ones are never said, others stay; an unseen lesson is handed back', () => {
  const q = queue();
  q.push(line('leap', { room: 3 }), 0);
  const t0 = run(q, up(q), 300);
  assert.equal(q.cur?.line.key, 'leap');
  const place = { x0: 10, x1: 20, y: 0, key: 'tip:cloth' };
  q.push(line('cloth', { room: 3, place }), t0);
  q.push(line('next', { room: 4 }), t0);
  q.push(line('any'), t0);
  q.takeDropped();
  q.leaveRoom(3, t0);
  assert.equal(q.cur, null, 'gone at once, well under its least time');
  assert.deepEqual(q.takeDropped().map((l) => l.key).sort(), ['cloth', 'leap'], 'neither was seen: both untaught');
  const said: string[] = [];
  for (let t = t0; t < t0 + 120000; t += 33) {
    q.tick(t, ENV); q.onScreen(t);
    for (const ev of q.drain()) if (ev.type === 'start') said.push(ev.show.line.key);
  }
  assert.ok(said.includes('next') && said.includes('any') && !said.includes('cloth'), said.join());
});

test('2 in the room a card keeps its least time; read and then left behind, it is not handed back', () => {
  const q = queue();
  q.push(line('leap', { room: 3 }), 0);
  const t0 = run(q, up(q), 300);
  q.leaveRoom(2, t0);
  assert.equal(q.cur?.line.key, 'leap', 'another room\'s door is nothing to it');
  q.leaveRoom(3, run(q, t0, GUIDE.minShowMs));
  assert.equal(q.cur, null);
  assert.deepEqual(q.takeDropped(), []);
});

test('2b a line never starts in a room not its own, though the word that he has left comes late', () => {
  const q = queue();
  q.push(line('leap', { room: 3 }), 0);
  q.push(line('joke', { room: 3 }), 0);
  const t0 = run(q, up(q), GUIDE.minShowMs + 300);
  const first = q.cur!.line.key;
  // (the card up ends of itself the frame he is in room 4; the page tells the queue some frames later)
  q.clear((l) => l.key === first, t0, true);
  for (let t = t0; t < t0 + 20000; t += 33) { q.tick(t, { ...(ENV as object), room: 4 } as never); assert.equal(q.cur, null, `${(t - t0) / 1000} s`); }
  const back = queue();
  back.push(line('joke', { room: 3 }), 0);
  for (let t = 0; t < 8000 && !back.cur; t += 33) back.tick(t, { ...(ENV as object), room: 3 } as never);
  assert.equal(back.cur?.line.key, 'joke', 'in its own room it goes up');
});

/** a card: the room it went up and came down in, how long it stood, and how much of that out of its room (ms) */
type Card = { text: string; up: number; down?: number; ms?: number; t: number; past: number };
/** the cards that went on past their room's door (the frame of the door itself is none), but for the rules said to stay (GuideOpts.stays) */
const strays = (cards: Card[], stays: ReadonlySet<string>): Card[] => cards.filter((c) => !stays.has(c.text) && c.past > 70);

/** (`loose`, a plant: a line of these words is told no room, as if the engine forgot it) he is stood through `stops` (x, floor, seconds; between two on one floor he walks), the page's queue listening: each card, where it went up and came down */
function play(id: string, stops: ReadonlyArray<readonly [number, number, number]>, knows = true, loose?: RegExp) {
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  setDifficulty('normal');
  const sim = new RealPlay(id, 1), e = sim.e as unknown as E;
  const q = queue(), dot = new DotSay(q, 'reminders', new Set(knows ? Object.values(FIRST_OF).flatMap((k) => [k, `mech:${k}`]) : []), new Set());
  let clock = 0;
  const cards: Card[] = [], tags: unknown[] = [], stays = new Set<string>();
  const room = (): number => e.w5?.rooms?.at ?? -1;
  e.callbacks.onGuide = (text: string, s: number, passed?: boolean, o: E = {}) => {
    if (loose?.test(text)) o = { ...o, room: undefined };
    if (o.leaves !== undefined) return q.leaveRoom(o.leaves, clock);
    if (passed) { const l = engineGuideLine(text, id, { dot: true }); if (l) q.clear((w) => w.key === l.key, clock); return; }
    if (!text) return;
    tags.push(o.room);
    const l = engineGuideLine(text, id, { dot: true, ms: s * 1000, ...o });
    if (l && o.stays) stays.add(l.text);
    if (l) dot.say({ ...l, ...(o.place ? { place: o.place } : {}), ...(o.room !== undefined ? { room: o.room } : {}) }, clock);
  };
  let at = stops[0];
  for (const stop of stops) {
    const walk = stop[1] === at[1] ? Math.ceil(Math.abs(stop[0] - at[0]) / 9.5) : 0;
    for (let i = 0; i < walk + Math.round(stop[2] * 30); i++) {
      sim.stand(i < walk ? at[0] + ((stop[0] - at[0]) * (i + 1)) / walk : stop[0], stop[1]);
      sim.frame({});
      clock += 1000 / 30;
      q.tick(clock, { ...(ENV as object), px: sim.p.x, roomDoor: !!e.w5?.rooms?.atDoor(sim.p), room: e.w5?.rooms?.here } as never);
      q.onScreen(clock);
      dot.keep(clock);
      for (const c of cards) if (c.down === undefined && room() !== c.up) c.past += 1000 / 30;
      for (const ev of q.drain()) {
        if (ev.type === 'start') cards.push({ text: ev.show.line.text, up: room(), t: clock, past: 0 });
        else { const c = [...cards].reverse().find((k) => k.text === ev.show.line.text && k.down === undefined); if (c) { c.down = room(); c.ms = clock - c.t; } }
      }
    }
    at = stop;
  }
  return { cards, tags, stays, e, rooms: (e.w5?.rooms?.row.rooms ?? []) as Array<{ id?: string; x0: number; x1: number; door: { x: number; floor: number }; out: { x: number; floor: number } }> };
}

test('3 5-9: the leap\'s words come down at the empty room\'s door, and its joke is said there or not at all', () => {
  const { rooms, e } = play('5-9', [[160, 4776, 0.1]]), k = rooms.findIndex((r) => r.id === 'empty'), r = rooms[k], next = rooms[k + 1];
  // (where the level says the words of the leap: the floor under that place, so a level that moves takes the test with it)
  const said = e.proto.hints.find((h: E) => /leaf/i.test(h.text) && h.x < r.door.x && h.x > r.door.x - 1200), [hi, lo] = said.band;
  const step = e.platforms.find((p: E) => p.x <= said.x + 15 && p.x + p.width >= said.x + 15 && p.y >= hi && p.y <= lo);
  assert.ok(step, 'a floor where the words of the leap are said');
  // (from the leap's near step, past its hollow, through the empty room and into the next one, at a run)
  const { cards } = play('5-9', [[said.x + 15, step.y, 2.5], [r.door.x, r.door.floor, 2.5], [r.x1 - 60, r.door.floor, 0], [next.door.x + 40, next.door.floor, 6]]);
  const leap = cards.find((c) => /leaf/i.test(c.text)), joke = cards.find((c) => /just a chair/i.test(c.text));
  assert.ok(leap && leap.up === -1, `the leap's words, before the door: ${JSON.stringify(cards)}`);
  assert.equal(leap.down, k, 'down the frame he is in the empty room');
  assert.ok(joke, `the joke: ${JSON.stringify(cards)}`);
  for (const c of cards) if (/chair|hardest/i.test(c.text)) assert.equal(c.up, k, `${c.text}: up in room ${c.up}`);
  assert.equal(joke.down, k + 1, 'and it goes at the door');
});

test('3b a new save, every lesson still to come: no card stands in a room it was not said for, and a thing is spoken of in its own room', () => {
  const rooms = play('5-9', [[160, 4776, 0.1]]).rooms;
  const stops = rooms.flatMap((r) => [[r.door.x, r.door.floor, 1.2], [(r.door.x + r.out.x) / 2, r.door.floor, 0.4]] as Array<[number, number, number]>);
  const { cards, stays } = play('5-9', stops, false);
  assert.ok(cards.length >= 4, `${cards.length} cards`);
  // (a rule for every room after it is said to stay, GuideOpts.stays: it alone may pass a door. A second one is a decision: add it here by its words)
  assert.deepEqual([...stays], [W5_TEACH.moon], 'the lines said to stay');
  assert.deepEqual(strays(cards, stays), []);
  // (planted: a line that is NOT said to stay and is told no room goes on past the door, and this check sees it)
  const loose = play('5-9', stops, false, /just a chair/);
  assert.deepEqual([...new Set(strays(loose.cards, loose.stays).map((c) => c.text))], ['That\'s it? It\'s just a chair?'], 'planted');
  const pour = cards.find((c) => /pours/i.test(c.text));
  assert.ok(!pour || rooms[pour.up]?.id !== 'empty', `the round's butler, spoken of in the empty room: ${JSON.stringify(cards)}`);
});

test('4 a level with no rooms: no line carries one', () => {
  const { tags, cards } = play('5-1', [[160, 900, 0.5], [2600, 900, 1]]);
  assert.ok(tags.length > 0 && tags.every((t) => t === undefined), `${JSON.stringify(tags)} ${cards.length}`);
});
