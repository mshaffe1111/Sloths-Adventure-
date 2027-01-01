// R-165.158: Settings > About carries the keeper's approved pages (STORY-LINES 11-12): "What's ours" with the music line, "Our story",
// and "Inspired by" (29 lines of credits after PUBG and Fortnite were dropped, the real rainforest, the not-affiliated line). About claims
// only what ships: the "84 ideas" line stays out (the keeper's NO, 11-13), and no then-and-now caption without its pictures.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NOT_AFFILIATED, OUR_STORY, REAL_RAINFOREST, WHATS_OURS } from './aboutWords.ts';
import { GAMES, GAMES_INTRO, NO_ROOM } from './gamesWeLove.ts';
import { generateAllLevels } from '../../game/worldsData.ts';

test("What's ours: six lines, the music line in line 3 as Matt closed it, the guardians in line 5 (the lead, 1-1-2027)", () => {
  assert.equal(WHATS_OURS.length, 6);
  assert.equal(WHATS_OURS[4], 'Nine guardians nobody has to beat. Each of them only needed something.');
  assert.equal(WHATS_OURS[2], 'Ten rainforest worlds, with art made for this game in its own style, and music written just for it.');
});

test('Games we love: titles only, each row with what it gave and a stage that is there, in the order of the stages, no game twice, nothing promised', () => {
  const ids = new Set(generateAllLevels().map((l) => l.id)), rank = (s: string) => (s === 'secret' ? 9999 : Number(s.split('-')[0]) * 100 + Number(s.split('-')[1]));
  assert.ok(GAMES.length >= 80, `${GAMES.length} rows`);
  for (const r of GAMES) {
    assert.ok(r.games.length && r.stages.length, r.gave);
    for (const s of r.stages) assert.ok(ids.has(s) || (s === 'secret' && r.where), `${r.games[0]}: no stage ${s}`);
    assert.ok(r.gave.split(/\s+/).length <= 14 && !/based on/i.test(r.gave), `${r.games[0]}: ${r.gave}`);
  }
  const names = GAMES.flatMap((r) => r.games);
  assert.deepEqual(names.filter((g, i) => names.indexOf(g) !== i), []);
  assert.deepEqual(GAMES.map((r) => rank(r.stages[0])), GAMES.map((r) => rank(r.stages[0])).sort((a, b) => a - b));
  assert.doesNotMatch(GAMES_INTRO + NO_ROOM, /on their way|coming soon/);
  assert.match(REAL_RAINFOREST.gave, /harpy eagle/);
  assert.doesNotMatch(REAL_RAINFOREST.gave, /glides|orchid/, 'the nature check (gliding snakes and orchid mantises are Asian)');
  assert.match(NOT_AFFILIATED, /not affiliated with or endorsed by/);
});

test('Our story: the approved page, bookended by "just for fun", no caption for pictures that are not in, no idea count', () => {
  // (two lines added 1-1-2027; Matt, through the lead: "I want what best fits.")
  assert.equal(OUR_STORY.length, 11);
  assert.match(OUR_STORY[0], /just for fun\.$/);
  assert.equal(OUR_STORY[OUR_STORY.length - 1], "It's still a little project, just for fun. It just got bigger.");
  const all = [...OUR_STORY, ...WHATS_OURS, GAMES_INTRO].join(' ');
  assert.doesNotMatch(all, /Then: six buttons|84 ideas|65 made it/);
});

test('the About tab shows "What\'s ours" and opens its two pages (TitleSettings.tsx imports CSS, so it is read here, not rendered)', () => {
  const src = fs.readFileSync(path.join(import.meta.dirname, '..', 'TitleSettings.tsx'), 'utf8');
  assert.match(src, /<WhatsOurs onOpen=\{setAboutPage\} \/>/);
  assert.match(src, /if \(aboutPage\) return <AboutPage page=\{aboutPage\}/);
  const page = fs.readFileSync(path.join(import.meta.dirname, 'AboutPages.tsx'), 'utf8');
  const games = fs.readFileSync(path.join(import.meta.dirname, '..', 'Satchel.tsx'), 'utf8');
  assert.match(games, /<GamesPage/, 'and the games have a way in from the satchel too');
  assert.match(page, /<GamesPage/);
});
