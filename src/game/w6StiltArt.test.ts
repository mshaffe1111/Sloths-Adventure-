/** WORLD 6'S LEDGE SHEETS (w6StiltArt.ts), kept from the old 6-8's test when its builder went (12-23): each piece is cut where its .json says */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SET_FRAMES, STILT_FRAMES } from './w6StiltArt.ts';

test('the hides and arches, and the ledge set: the frames match their .json', () => {
  const sheet = JSON.parse(readFileSync(new URL('../assets/w6to10/gemini/w6-hides-arches.json', import.meta.url), 'utf8'));
  assert.deepEqual(STILT_FRAMES, sheet.frames);
  // (and World 6's ledge set's frames match its .json)
  const set = JSON.parse(readFileSync(new URL('../assets/w6/ledges.json', import.meta.url), 'utf8'));
  for (const [k, f] of Object.entries(SET_FRAMES)) for (const [kk, v] of Object.entries(f)) assert.equal(v, set.frames[k][kk], `${k}.${kk}`);
});
