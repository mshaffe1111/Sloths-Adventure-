/**
 * WHAT SHIPS IS WHAT A LEVEL SHOWS ([ENG-W6A] 12-26: the test link may hold 480 files, and World 8 needs the room). Two kinds of picture shipped for nobody: strip sets no level opens in, and the dressing of worlds whose levels
 * lay none any more. Such a set waits in src/assets/backdrops/waiting (a folder the game does not read), such a sheet has no address in DRESS_NEW_URLS.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { DRESS_NEW_FRAMES, DRESS_NEW_URLS } from './dressNewData.ts';
import { easyStage } from './easyMode.ts';
import { REST_OF, TREES_OF } from './paintedBackdrops.ts';
import { openingStem, stageBackdropStem } from './stageBackdrops.ts';
import { generateStage } from './stageGenerator.ts';
import { LIGHT_STEM } from './w5LightRow.ts';
import { generateAllLevels } from './worldsData.ts';

const levels = generateAllLevels(), built = levels.flatMap((l) => (['normal', 'easy'] as const).map((s) => { const st = generateStage({ ...l, unlocked: true }, s); return JSON.stringify(s === 'easy' ? easyStage(st) : st); }));

test('a world whose levels lay new dressing has its sheet, and no other world ships one', () => {
  const F = DRESS_NEW_FRAMES as Record<string, { world: number }>, laid = new Set<number>();
  for (const text of built) for (const m of text.matchAll(/"n":"([\w-]+)"/g)) if (F[m[1]]) laid.add(F[m[1]].world);
  assert.deepEqual(Object.keys(DRESS_NEW_URLS).map(Number).sort((a, b) => a - b), [...laid].sort((a, b) => a - b));
});
test('every strip set that ships is one some level stands in, at its start, later in its light, or at its top, or whose strips such a one borrows: then only those it has not itself', () => {
  const used = new Set<string>([...levels.flatMap((l) => [`w${l.worldIndex}`, openingStem(l.id), stageBackdropStem(l.id)]), ...Object.values(LIGHT_STEM), ...Object.entries(TREES_OF).flat()].filter((s): s is string => !!s));
  // (w9rose stands behind w9dawn's near bank: that one ships, w9dawn's other three wait; REL-52, 12-28)
  const lent = Object.entries(REST_OF).filter(([k]) => used.has(k)) as Array<[string, string]>, there = (s: string) => readdirSync(new URL('../assets/backdrops/', import.meta.url)).flatMap((f) => new RegExp(`^${s}-(\\w+)\\.webp$`).exec(f)?.[1] ?? []);
  for (const [k, from] of lent) { if (!used.has(from)) assert.deepEqual(there(from).filter((q) => there(k).includes(q)), [], `${from}: shipped, and ${k} has its own`); }
  for (const [, from] of lent) used.add(from);
  const ships = [...new Set(readdirSync(new URL('../assets/backdrops/', import.meta.url)).map((f) => /^(w\d+[a-z0-9]*)-(?:far|mid|near|sky|midup)\.webp$/.exec(f)?.[1]).filter((s): s is string => !!s))];
  assert.ok(ships.length > 40);
  // (a set by name in a level's own rows, an hour that comes or a view at the top, is used as well: 'w7noon', 'w7dusk-far'; a crown and a canopy go with their world)
  assert.deepEqual(ships.filter((s) => !used.has(s) && !/^w\d+(c|crown)$/.test(s) && !built.some((t) => new RegExp(`"${s}(-far)?"`).test(t))), []);
});
