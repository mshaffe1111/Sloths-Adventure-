/** WHERE A RUN'S NEW MEDALS ARE SHOWN (medalShow.ts): never over a guardian's ending, each once, none lost. Played on the page itself, 7-10 and 8-10, by tools/testlink/endmedals.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { GameScreen } from '../game/types.ts';
import { isEnding, medalCardMay, medalsFiled, medalsKept } from './medalShow.ts';

const B = ['flawless', 'untouched', 'guardian', 'popped'].map((id) => ({ id })), popped = new Set(['popped']), ids = (l: readonly { id: string }[]) => l.map((b) => b.id);
/** App.tsx's own steps: filed on the first screen after the win, then from screen to screen. What each showed: on the stage-cleared card's row, or on the card that slides in */
const walk = (way: ReadonlyArray<GameScreen | 'memory:victory'>) => {
  const row: string[] = [], slid: string[] = [], over: string[] = []; let kept: typeof B = [], from = { victory: false, ending: false };
  way.forEach((w, i) => {
    const [screen, back] = w === 'memory:victory' ? (['memory', 'victory'] as const) : ([w, null] as const), to = { victory: screen === 'victory', ending: isEnding(screen, back) };
    if (i === 0) kept = medalsFiled(B, popped, screen); kept = medalsKept(kept, popped, from, to); from = to;
    if (screen === 'victory') row.push(...ids(kept)); else if (kept.length && medalCardMay(screen, back)) { slid.push(...ids(kept)); kept = []; } else if (kept.length) over.push(screen);
  });
  return { row, slid, over };
};
test('a guardian beaten: nothing slides in over his ending or the scenes after it, and the stage-cleared card has them all, once', () => {
  for (const way of [['boss_defeat', 'victory', 'world_map'], ['boss_defeat', 'memory:victory', 'victory', 'world_map'], ['boss_defeat', 'memory:victory', 'memory:victory', 'victory', 'playing']] as const) {
    const w = walk(way); assert.deepEqual(w.row, ids(B), way.join()); assert.deepEqual(w.slid, [], way.join()); assert.ok(w.over.includes('boss_defeat'));
  }
});
test('out of an ending past the card (10-10, or straight to the map): the next screen has them, but for those that popped as he played; once', () => {
  for (const way of [['boss_defeat', 'world_map', 'title'], ['boss_defeat', 'memory:victory', 'world_map', 'playing'], ['boss_defeat', 'ending_story', 'ending_tag', 'story_ending', 'title', 'world_map']] as const) {
    const w = walk(way); assert.deepEqual(w.row, [], way.join()); assert.deepEqual(w.slid, ['flawless', 'untouched', 'guardian'], way.join());
  }
});
test('every other way is as it was: an ordinary level lists them on its card, out of lives they slide in; a scene looked at again from the satchel is no ending', () => {
  assert.deepEqual(walk(['victory', 'world_map']), { row: ids(B), slid: [], over: [] });
  assert.deepEqual(walk(['game_over', 'world_map']), { row: [], slid: ['flawless', 'untouched', 'guardian'], over: [] });
  assert.equal(isEnding('memory', 'satchel'), false); assert.equal(medalCardMay('memory', 'satchel'), true);
});
test('the page goes by these, and by nothing of its own', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.match(app, /medalCardMay\(screen, memoryPlay\?\.back\) && <BadgeToast/); assert.match(app, /setFreshBadges\(medalsFiled\(r\.fresh, poppedInRun\.current, screen\)\)/); assert.match(app, /medalsKept\(freshBadges, poppedInRun\.current, from, to\)/);
});
