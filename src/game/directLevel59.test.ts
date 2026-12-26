/**
 * 5-9 "Table for One" (direct/level59.ts, level59Rooms.ts): the level as laid; the lead's words verbatim, each in one place; thirteen one-screen rooms and
 * where they stand; his way clear of every floor's ground and never past the shrine's wall; each timed room can be done by hand in the real engine and not
 * without its piece; landings are kinder than rooms; Easy never harder.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { build59, LEVEL_59, LINE_IDS_59, LINES_59 } from './direct/level59.ts';
import { NAME_CARD } from './direct/level59Rooms.ts';
import { fly59, PLANS_59 } from './direct/level59Harness.ts';
import { withGoals } from './goals.ts';
import { isGen2Stage } from './gen2/game.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { ROOM } from './w5Rooms.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-9')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_59.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };

/** the lead's words for 5-9, verbatim (reference/handoffs/briefs-1222/direct-59.txt; the leap's line, 12-22 11:31 AM): the one place a test holds them */
const WORDS = {
  menu: 'Seating. Cakes. Silk. Tea. The view.', trees: "Her trees stop here. It's just us.", leap: 'Jump, jump, then hold the leaf.', empty: "That's it? It's just a chair?",
  emptyOut: "That's the hardest one.", post: "No post, no door. It's back to the first one.", dust: "It's been waiting a while.", crowd: 'Look at them all. Look at you.', door: "Don't sit. Don't eat. Hands off. No tea.", doorOn: "And don't stop.",
} as const;
type Word = keyof typeof WORDS;
const ROOMS = ['seating', 'cakes', 'tune', 'answer', 'cloth', 'thirsty', 'view1', 'empty', 'round', 'same', 'view2', 'last', 'answered', 'breath'];

test('the registry: 5-9 is its hand-made file on both settings, the same stage on every build, and no rolled stage; its row, journal and clue as the lead gave them', () => {
  assert.equal(isGen2Stage(cfg()), false);
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-9 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(withGoals(st).config.targetCount, 1, `${s}: the shrine alone opens the exit`);
  }
  const row = stageSpec(5, 9);
  assert.deepEqual([row?.type, row?.name, row?.desc], ['sprint', 'Table for One', "Five courses. Don't touch any of them."]);
  assert.equal(STAGE_LINES['5-9'], "I was asked to sit eleven times. I counted, so I wouldn't.");
  assert.deepEqual([STAGE_CLUES['5-9'].title, STAGE_CLUES['5-9'].text], ['A Place Card', 'MR. POKEY, in careful writing. It took someone several tries.']);
});

test('the words, verbatim, each held in one place and each laid once: the menu on its card, the crowd with the crowd, the rest said at their own height', () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Word[]) {
    assert.deepEqual(rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1]]), [...(k === 'leap' ? [['say.4-9.glide', '4-9']] : []), [LINE_IDS_59[k], '5-9']], `'${WORDS[k]}'`); // (the leap: 4-9 taught it in the same words)
    assert.equal(LINES_59[k], WORDS[k]);
  }
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'tables').map((t) => t.card), [WORDS.menu, NAME_CARD], s);
    assert.equal(L(s).beats.find((b) => b.crowd)?.crowd?.say, WORDS.crowd);
    // (his own line is said as he sits down in his chair)
    assert.equal(L(s).beats.find((b) => b.crowd)?.crowd?.sits, WORDS.dust);
    const says = all(s, 'says');
    assert.deepEqual(says.map((q) => [q.text, q.story ?? 'must']), [[WORDS.trees, 'Dot'], [WORDS.leap, 'must'], [WORDS.empty, 'Dot'], [WORDS.emptyOut, 'Pokey'], [WORDS.post, 'Dot'], [WORDS.door, 'Pokey'], [WORDS.doorOn, 'Pokey']], s);
    // (the stairwell passes over itself: a line with no height would be said on the wrong storey)
    for (const q of says) assert.ok(q.band && q.band[1] - q.band[0] <= 80, `${s}: '${q.text}' has no height of its own`);
  }
  // (the same card in the empty room, in the same room, on the last room's ledge that has no place for a chair, and on the last table: the joke)
  for (const s of SETTINGS) assert.deepEqual(all(s, 'tagPots').map((p) => p.tag), [NAME_CARD, NAME_CARD, NAME_CARD]);
});

test('fourteen rooms in their order, each on one screen, one door out of each reach of the last; a flag right before each of the last three', () => {
  for (const s of SETTINGS) {
    const rooms = all(s, 'rooms');
    assert.deepEqual(rooms.map((r) => r.id), ROOMS, s);
    for (const r of rooms) assert.ok(r.x1 - r.x0 <= ROOM.w && r.bottom - r.top <= ROOM.h, `${s}: room ${r.id}`);
    const by = (id: string) => rooms.find((r) => r.id === id)!, flags = all(s, 'flags');
    for (const id of ['last', 'answered', 'breath']) assert.ok(flags.some((f) => f.floor === by(id).door.floor && by(id).door.x - f.x > 0 && by(id).door.x - f.x < 285 * 2), `${s}: no flag within 2 s before ${id}`);
    // (the empty room and the one that is not: the chair and the card stand at the same places in both)
    const place = (id: string) => { const r = by(id), c = all(s, 'chairs').find((q) => q.id === id)!, p = all(s, 'tagPots').find((q) => q.x > r.x0 && q.x < r.x1 && q.floor === r.door.floor)!; return [c.at[0] - r.x0, c.lane, p.x - r.x0]; };
    assert.deepEqual(place('empty'), place('same'), s);
  }
});

test('his way never goes through the ground of a floor over it, nor past the wall at the shrine', () => {
  for (const s of SETTINGS) {
    const { way, layout } = build59(s), floors = layout.beats.flatMap((b) => b.floors ?? []);
    assert.ok(Math.max(...way.map((q) => q.x)) <= layout.exit.x + 35, `${s}: past the shrine`);
    for (let i = 1; i < way.length; i++) for (let u = 0; u <= 1; u += 0.05) {
      const x = way[i - 1].x + (way[i].x - way[i - 1].x) * u, y = way[i - 1].y + (way[i].y - way[i - 1].y) * u;
      const f = floors.find((q) => x > q.x0 + 2 && x < q.x1 - 2 && y > q.y + 60 && y < (q.thin === undefined ? Infinity : q.y + q.thin));
      assert.ok(!f, `${s}: (${Math.round(x)}, ${Math.round(y)}) is inside the ground of ${f?.x0}..${f?.x1}`);
    }
  }
});

/** a moment that makes it in each room, in the middle of its window on both settings (tools/engine/d59fly.ts; logs/fly-all-rooms.txt) */
const GOOD: Record<string, number> = { cloth: 3.3, round: 0.8, answer: 0.8, view1: 4.3, last: 4.3, answered: 0.8, breath: 0.8 };
test('each timed room can be done by hand from a good moment, and none of 4, 7 and 10 without its piece (Normal: nor 13 and 14)', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const [room, wait] of Object.entries(GOOD)) {
      const P = PLANS_59[room](s);
      assert.equal(fly59(s, room, P.right, wait, 0.05, 0.3), 'MADE', `${s} ${room}`);
      if (s === 'easy' && (room === 'answered' || room === 'breath')) continue;
      for (const [name, plan] of Object.entries(P.skips)) if (!name.startsWith('by the long leap')) for (const w of [0.3, 2.3, 4.3, 6.3]) assert.notEqual(fly59(s, room, plan, w, 0, 0.3), 'MADE', `${s} ${room}: ${name}, setting off at ${w}`);
    }
  });
});

test('Easy: a heart at every flag, and none on a door: a door stands on the line between two rooms, its arch 45 px each way', () => {
  const rooms = all('easy', 'rooms'), hearts = all('easy', 'hearts') as Array<{ x: number; floor: number }>, flags = all('easy', 'flags') as Array<{ x: number; floor: number }>;
  for (const f of flags) assert.ok(hearts.some((h) => Math.abs(h.x - f.x) <= 140 && Math.abs(h.floor - f.floor) < 90), `no heart by the flag at ${f.x}`);
  for (const h of hearts) for (const r of rooms) for (const d of [r.x0, r.x1]) assert.ok(Math.abs(h.x - d) >= 60 || h.floor > r.bottom + 100 || h.floor < r.top - 100, `the heart at ${h.x} hangs on the door at ${d}`);
});

test('Easy is never harder: no gap wider, no door higher; and every petal is kept by the petal rules', () => {
  const rise = (s: Setting) => all(s, 'rooms').map((r) => r.door.floor - r.out.floor);
  rise('easy').forEach((up, i) => assert.ok(up <= rise('normal')[i], `${ROOMS[i]}: ${up} on Easy, ${rise('normal')[i]} on Normal`));
  const leap = (s: Setting) => { /* (the floors either side of the hollow, whichever beat holds them: touching floors are laid as one) */ const b = L(s).beats.find((q) => q.name === 'the leap, learned')!, f = L(s).beats.flatMap((q) => q.floors ?? []), at = (x: number, y: number) => f.find((q) => x > q.x0 && x < q.x1 && Math.abs(q.y - y) < 1)!; const far = L(s).beats.find((q) => q.name === '9 the empty room')!.rooms![0].door; return at(far.x, far.floor).x0 - at(b.flags![0].x, b.flags![0].floor).x1; };
  assert.ok(leap('easy') < leap('normal'));
  for (const s of SETTINGS) assert.deepEqual(pickupCheck(withGoals(generateStage(cfg(), s))), [], s);
});

/** the deepest he may drop outside a room before a floor has him (px): under one upright screen; the look again of 12-23: off the climb before the last room he fell
 *  the height of the level, five seconds of mist and a heart */
const DROP = 800;
test('nobody falls far: off the end of any floor outside the rooms, a run\'s jump out or straight down, there is a floor within a screen, or a room, whose miss is its door', () => {
  for (const s of SETTINGS) {
    const floors = all(s, 'floors'), rooms = all(s, 'rooms'), W = L(s).width, out: string[] = [];
    const inRoom = (x: number, y: number) => rooms.some((r) => x >= r.x0 && x < r.x1 && y > r.top - 90 && y <= r.bottom + ROOM.clear);
    const wall = (q: { thin?: number }) => q.thin === undefined || q.thin >= 100;
    // (from a floor in a room he is still in the room: its sides hold him; and on a cliff's top he never stands)
    for (const f of floors) if (!inRoom((f.x0 + f.x1) / 2, f.y) && !((f.thin ?? 0) > 300)) for (const dir of [-1, 1]) for (let d = 20; d <= 220; d += 10) {
      const x = dir > 0 ? f.x1 + d : f.x0 - d;
      if (x < 20 || x > W - 20) continue;
      // (a wall that stands up beside him stops him)
      if (floors.some((q) => q !== f && wall(q) && q.y < f.y - 5 && q.y + (q.thin ?? Infinity) > f.y - 10 && q.x0 < x + 1 && q.x1 > x - 1)) break;
      const under = Math.min(...floors.filter((q) => q.x0 - 12 <= x && q.x1 + 12 >= x && q.y >= f.y - 110).map((q) => q.y));
      if (under - f.y <= DROP) continue;
      let y = f.y - 100, met = false;
      for (; y < Math.min(under, f.y + DROP) && !met; y += 20) met = inRoom(x, y);
      if (!met) { out.push(`${Math.round(x)} off the floor at ${f.x0}..${f.x1}, ${f.y}: ${Math.round(under - f.y)} px`); break; }
    }
    assert.deepEqual(out, [], `${s}: ${out.length}`);
  }
});
