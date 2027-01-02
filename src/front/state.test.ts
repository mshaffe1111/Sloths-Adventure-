/** The front page reads the save before the game is there (state.ts): what it says must be what the game would say (App.tsx resumeInfo), for every kind of save. */
import '../game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateAllLevels } from '../game/worldsData.ts';
import { stageTitle } from '../game/extraStages.ts';
import { ORDER, readState } from './state.ts';

const mem = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
/** App.tsx's own words: resumeLevel and resumeInfo */
function game() {
  const all = generateAllLevels(), on = all.find((l) => (l.unlocked || (l.miniIndex === 1 && l.worldIndex === 1)) && !l.completed) ?? all[all.length - 1], cleared = all.filter((l) => l.completed).length;
  return cleared ? { world: on.worldIndex, stage: stageTitle(on.id), stars: all.reduce((a, l) => a + (l.stars || 0), 0) } : { world: 1, stage: '', stars: 0 };
}
const same = (what: string) => { const f = readState(localStorage), g = game(), end = f.done.includes('10-10'); assert.deepEqual({ world: f.world, stage: f.stage, stars: f.stars }, end ? { ...g, world: 0 } : g, what); return f; };
const put = (id: string, stars = 2, completed = true) => mem.set(`sloth_lvl_${id}`, JSON.stringify({ completed, stars, bestScore: 900, bestTime: 90, highScore: 900 }));

test('the same rule stands in App.tsx, and the page knows every stage of the game in its order', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.match(app, /allLevels\.find\(\(l\) => \(l\.unlocked \|\| l\.miniIndex === 1 && l\.worldIndex === 1\) && !l\.completed\) \?\? allLevels\[allLevels\.length - 1\]/);
  assert.match(app, /stage: stageTitle\(resumeLevel\.id\)/);
  mem.clear(); assert.deepEqual(ORDER.map((r) => [r[0], r[1], r[2]]), generateAllLevels().map((l) => [l.id, stageTitle(l.id), l.worldIndex]));
});
test('a fresh game, each step of the way, and the end', () => {
  mem.clear(); same('fresh');
  for (const [id] of ORDER) { put(id, 1 + (mem.size % 3)); same(`up to ${id}`); }
  assert.equal(readState(localStorage).world, 0, 'finished: the sunrise');
});
test('the saves of before the lettered stages, and saves with holes, damaged and unfinished results', () => {
  mem.clear(); for (const [id] of ORDER.slice(0, 50)) if (!/[DM]$/.test(id)) put(id);
  assert.equal(same("Dot's stage still open").stage, "Dot's stage");
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 200; n++) { mem.clear(); const upto = Math.floor(rnd() * 103); for (const [id] of ORDER.slice(0, upto)) { const u = rnd(); if (u < 0.93) put(id, Math.floor(rnd() * 4)); else if (u < 0.95) mem.set(`sloth_lvl_${id}`, '{"compl'); else if (u < 0.97) put(id, 0, false); } if (rnd() < 0.2) mem.set('sloth_test_unlock', '1'); same(`save ${n}`); }
});
