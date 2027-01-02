/**
 * The satchel shows long pages a part at a time (nav/Jump.tsx, 1-1-2027). Nothing may fall between two parts: each page is drawn with every board pressed in turn, on a finished save, and every scene, medal, find,
 * friend, creature, guardian and game must have stood on one of them. Read from the drawn page, not from the code.
 */
import '../../game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BADGES, emptyStore } from '../../game/badges.ts';
import { ALL_FINDS } from '../../game/finds.ts';
import { GUARDIAN_ENTRIES, ROAD_ENTRIES, PREDATOR_ENTRIES, PREDATOR_ORDER, THORNBARK_ENTRY } from '../../game/journal.ts';
import { GONE } from '../../game/journalMet.ts';
import { FRIENDS } from '../../game/people.ts';
import { sceneList } from '../../game/sceneList.ts';
import { generateAllLevels } from '../../game/worldsData.ts';
import { GAMES } from '../about/gamesWeLove.ts';

// (style sheets, and the two lists of pictures only the bundler can make: empty here; the words are what is asked)
registerHooks({ load: (url, ctx, next) => {
  if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
  const r = next(url, ctx);
  return /game\/(photos|items)\.ts/.test(url) ? { ...r, source: String(r.source).replace(/import\.meta\.glob\([^;]*\)/, '({})') } : r;
} });
const levels = generateAllLevels().map((l) => ({ ...l, unlocked: true, completed: true, stars: 3 }));
const plain = (html: string) => html.replace(/<[^>]+>/g, '|').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** the page drawn once with each of its parts standing there first */
const pages = <T extends string | number>(make: (part: T) => ReactElement, parts: readonly T[]): string => parts.map((q) => plain(renderToStaticMarkup(make(q)))).join('');
const none = () => {};

test('every friend, creature and guardian has its card on one of the eleven boards', async () => {
  const { CreaturesTab } = await import('./CreaturesTab.tsx');
  const all = pages((world: number) => createElement(CreaturesTab, { store: emptyStore(), levels, thornHeart: true, world }), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const seen = { ...emptyStore(), seen: [...PREDATOR_ORDER] }, met = pages((world: number) => createElement(CreaturesTab, { store: seen, levels, thornHeart: true, world }), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const c of [...FRIENDS, ...ROAD_ENTRIES, ...GUARDIAN_ENTRIES, THORNBARK_ENTRY]) assert.ok(all.includes(`|${c.name}|`), c.name);
  for (const id of PREDATOR_ORDER) if (!GONE.includes(id)) assert.ok(met.includes(`|${PREDATOR_ENTRIES[id].name}|`), id);
});
test('every scene stands under one of the boards, the prologue with World 1', async () => {
  const { ScenesTab } = await import('./ScenesTab.tsx');
  const progress = { cleared: new Set(levels.map((l) => l.id)), memories: [], gateFound: true, thornHeart: true };
  const all = pages((world: number) => createElement(ScenesTab, { progress, onPlay: none, world, onGames: none }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  for (const e of sceneList()) assert.ok(all.includes(`|${e.title}|`), e.title);
});
test('every medal is in one of the three tiers, and the platinum one over them', async () => {
  const { TrophiesTab } = await import('./TrophiesTab.tsx');
  const ctx = { store: emptyStore(), levels, gateFound: true, thornHeart: true, finds: [], cakeStages: [] } as never;
  const all = pages((first: 'gold' | 'silver' | 'bronze') => createElement(TrophiesTab, { ctx, choice: { coat: null, trail: false } as never, onChoice: none, first }), ['gold', 'silver', 'bronze']);
  for (const b of BADGES) assert.ok(all.includes(`|${b.name}|`), b.name);
});
test('every find has its place under one of the four boards', async () => {
  const { FindsTab } = await import('./FindsTab.tsx');
  const all = pages((first: 'keepsake' | 'note' | 'book' | 'more') => createElement(FindsTab, { finds: ALL_FINDS.map((f) => f.id), onOpenFind: none, ended: true, first }), ['keepsake', 'note', 'book', 'more']);
  const gone = ALL_FINDS.filter((f) => !all.includes(`|${f.title}|`)).map((f) => f.title);
  assert.deepEqual(gone, []);
});
test('every game we love stands under one of its worlds', async () => {
  const { GamesPage } = await import('../about/GamesPage.tsx');
  const all = pages((world: number) => createElement(GamesPage, { world }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 11]);
  for (const g of GAMES) assert.ok(all.includes(`|${g.games.join(' and ')}|`), g.games[0]);
});
