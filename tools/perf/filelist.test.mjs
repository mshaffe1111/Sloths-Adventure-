// [ENG-W6MUD] the stale-list gate (filelist.mjs) catches what slipped through on 12-25, planted, and walks the levels a change touches
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EACH_WORLD, MOST, judge, knownOf, walked } from './filelist.mjs';

test('a new picture on no level\'s list and not known is red; so is a known one that a level fetches now, or that is gone', () => {
  assert.deepEqual(judge(['a.webp', 'menu.webp'], ['a.webp'], ['menu.webp']), { fresh: [], stale: [] });
  assert.deepEqual(judge(['a.webp', 'menu.webp', 'w2-mend.webp'], ['a.webp'], ['menu.webp']), { fresh: ['w2-mend.webp'], stale: [] });
  assert.deepEqual(judge(['a.webp', 'b.webp'], ['a.webp', 'b.webp'], ['b.webp', 'gone.webp']), { fresh: [], stale: ['b.webp', 'gone.webp'] });
});

test('a picture that waits to be taken out says why and when; it is red once a level fetches it again, or once it is gone', () => {
  const j = { files: ['menu.webp'], going: { 'old.webp': 'out in the release after this one: nothing draws it' } };
  assert.deepEqual(judge(['a.webp', 'menu.webp', 'old.webp'], ['a.webp'], knownOf(j)), { fresh: [], stale: [] });
  assert.deepEqual(judge(['a.webp', 'menu.webp', 'old.webp'], ['a.webp', 'old.webp'], knownOf(j)).stale, ['old.webp']);
  assert.deepEqual(judge(['a.webp', 'menu.webp'], ['a.webp'], knownOf(j)).stale, ['old.webp']);
  assert.throws(() => knownOf({ files: [], going: { 'old.webp': '' } }), /say why/);
  knownOf(JSON.parse(fs.readFileSync(new URL('./filelist.nolevel.json', import.meta.url), 'utf8')));
});

test('the levels a change touches are walked, and one of each world, never more than the time allows', () => {
  assert.deepEqual(walked([]), EACH_WORLD);
  const w = walked(['src/game/direct/level710.ts', 'src/game/direct/level59Rooms.ts', 'src/game/direct/level41.test.ts', 'src/game/engine.ts']);
  assert.deepEqual(w.slice(0, 2), ['7-10', '5-9']);
  assert.ok(!w.includes('4-1') && w.length <= MOST);
  for (let k = 1; k <= 10; k++) assert.ok(w.some((l) => l.startsWith(`${k}-`)), `World ${k}`);
  assert.equal(walked(Array.from({ length: 9 }, (_, i) => [`src/game/direct/level6${i + 1}.ts`, `src/game/direct/level7${i + 1}.ts`]).flat()).length, MOST);
});

test('it runs in CI, on a build that names its files', () => {
  const y = fs.readFileSync(new URL('../../.github/workflows/gates.yml', import.meta.url), 'utf8');
  assert.match(y, /- run: npx vite build\n\s+env:\n\s+BASE_PATH: .+\n\s+RECORD: '1'/);
  assert.match(y, /- run: node tools\/perf\/filelist\.mjs dist --walk/);
});
