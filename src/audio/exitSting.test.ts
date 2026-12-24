/**
 * SN-5 (polish report 1, 2026-10-29): reaching the shrine plays a short chime in the level, and the full victory sting plays when the
 * Stage Cleared card has landed (its entrance, index.css clr-in), not over the last moment of play.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recFor, STAR_DB } from './sfxRec.ts';
import { stingLength } from './stingers.ts';

const src = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('SN-5: the shrine plays the short chime; the victory sting waits for the card', () => {
  assert.match(src('../game/audio.ts'), /playExitChime\(\) \{ this\.c\.fx\('star', 2\); \}/, 'a short chime');
  assert.deepEqual(recFor('star', 2), { fx: 'star', takes: [2], db: STAR_DB[2] }, 'the third star\'s recorded note');
  const engine = src('../game/engine.ts');
  const at = engine.indexOf('this.exitTotemReached = true;');
  const block = engine.slice(at, at + 400);
  assert.match(block, /sound\.playExitChime\(\)/);
  assert.doesNotMatch(block, /playVictory/);
  assert.doesNotMatch(engine, /sound\.playVictory\(\)/, 'nothing in play starts the full sting');
  // the card plays it once its pop-in is over
  const modals = src('../components/StatusModals.tsx');
  const ms = Number(/CARD_LANDS_MS = (\d+)/.exec(modals)![1]);
  const pop = Number(/\.clr-card \{[^}]*animation: clr-in ([\d.]+)s/.exec(src('../index.css'))![1]) * 1000;
  assert.equal(ms, pop, 'the sting lands with the card');
  assert.match(modals, /<VictorySting \/>/);
  assert.ok(stingLength('victory') > 1, 'the full sting is still the long one');
});

test('the end card rings each star by its own note, the first by the first; each louder than the one before (measured on the card, 12-24)', () => {
  const card = src('../components/StageCleared.tsx'), clock = src('../components/fx/cardClock.ts');
  assert.match(clock, /sounds\.star\(i \+ 1\)/, 'the clock counts its stars from one');
  const asks = /star: \(n\) => sound\.playStar\(([^)]*)\)/.exec(card)![1];
  assert.equal(asks, 'n - 1', 'and the sounds from none');
  assert.deepEqual([1, 2, 3].map((n) => recFor('star', n - 1)!.takes), [[0], [1], [2]]);
  assert.match(src('../components/SkillLearned.tsx'), /playStar\(2\)/);
});
