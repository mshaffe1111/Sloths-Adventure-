/**
 * NO PICTURE COMES IN BEFORE HIS EYES (REL-52, 12-28; the lead: every sheet a World 9 level draws is on the list the level waits for). tools/inspect/waitedFor.ts opens the level as the game opens it, closes
 * the list where the title card goes, then stands him on every floor of it and plays it, drawing all the while. Each level in a process of its own: a sheet the level before it had asked for would hide a miss.
 * It asks the hand-made levels of World 9, on both settings. (The painted skies are not seen here, no bundler: the card waits for them by themselves, tools/perf/opencheck.mjs.)
 *   npx tsx --test src/game/waitedFor.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DIRECT_LEVELS } from './direct/registry.ts';

interface Asked { waited: number; late: Array<{ file: string; at: string }>; drawn: number; places: number; frames: number; bad: number; threw: string }
const TOOL = fileURLToPath(new URL('../../tools/inspect/waitedFor.ts', import.meta.url)), ROOT = fileURLToPath(new URL('../../', import.meta.url));
function ask(id: string, setting: string, env: Record<string, string> = {}): Asked {
  const r = spawnSync(process.execPath, ['--import', 'tsx', TOOL, id, setting], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } });
  assert.equal(r.status, 0, `${id} (${setting}): ${r.stderr.slice(-600)}`);
  return JSON.parse(r.stdout.trim().split('\n').at(-1)!) as Asked;
}
const ids = Object.keys(DIRECT_LEVELS).filter((id) => id.startsWith('9-'));

test('World 9: whatever a hand-made level draws, from its first floor to its door, it had asked for before the title card went; on both settings', () => {
  assert.ok(ids.length > 0);
  for (const id of ids) for (const s of ['normal', 'easy']) {
    const q = ask(id, s);
    assert.deepEqual(q.late, [], `${id} (${s}): drawn, and not on the list it waits for`);
    assert.deepEqual([q.bad, q.threw], [0, ''], `${id} (${s}): a frame could not be drawn, so nothing was asked of it`);
    assert.ok(q.drawn >= 20 && q.places >= 30 && q.frames > 600, `${id} (${s}): too little drawn to say so: ${JSON.stringify(q)}`);
  }
});
test('and it can say no: a sheet taken off that list is named, with the place where he meets it', () => {
  const q = ask('9-4', 'normal', { UNASK: 'w9/w9-ember.webp' }); // (its coals: none of them is on the screen it opens on)
  assert.deepEqual(q.late.map((l) => l.file), ['w9/w9-ember.webp']);
  assert.notEqual(q.late[0].at, '');
});
