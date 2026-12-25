/**
 * THE TOUCHED LIST SEES TESTS THAT READ A FILE AS TEXT (ENG-W5G, the lead 12-22; tools/team/touchedReads.ts, used by tools/team/touched.ts): on the real tests
 * that slipped by, on names handed on in a variable, and never on a test that only imports, or only speaks of a file.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readsAsText, readsFolder, runsTool } from '../../tools/team/touchedReads.ts';

const ENGINE = 'src/game/engine.ts', LAY = 'src/game/direct/lay.ts';
const real = (f: string) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
test('the one that slipped by: sfxGame.test.ts reads the engine as text and imports it nowhere', () => {
  const t = real('src/audio/sfxGame.test.ts');
  assert.ok(!/from\s+['"][^'"]*engine\.ts['"]/.test(t), 'the import list alone would miss it');
  assert.deepEqual(readsAsText(t, [ENGINE, LAY]), [ENGINE]);
});
test('by name, straight or in a variable, in any quotes; a name in the change that it does not say is not its business', () => {
  assert.deepEqual(readsAsText("const s = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');", [ENGINE, LAY]), [ENGINE]);
  assert.deepEqual(readsAsText('for (const f of ["direct/lay.ts", `engine.ts`]) read(f); const read = (f) => readFileSync(f);', [ENGINE, LAY]), [ENGINE, LAY]);
  assert.deepEqual(readsAsText("readFileSync('src/game/bossEngine.ts')", [ENGINE]), [], 'another file whose name ends the same');
  assert.deepEqual(readsAsText("readFileSync('src/game/engine.test.ts')", [ENGINE]), []);
});
test('not one that reads nothing, or only speaks of the file in a comment', () => {
  assert.deepEqual(readsAsText("import { GameEngine } from './engine.ts';", [ENGINE]), []);
  assert.deepEqual(readsAsText("// engine.ts draws it\nconst j = readFileSync('a.json');", [ENGINE]), []);
});
test('one that reads a whole folder is told apart', () => {
  assert.ok(readsFolder("for (const f of readdirSync(dir)) readFileSync(dir + f);"));
  assert.ok(!readsFolder("readFileSync('a.json')"));
  // (the second one that slipped by: it runs tools/art's check, which reads the whole source)
  assert.ok(runsTool(real('src/game/artUse.test.ts')));
  assert.ok(!runsTool(real('src/audio/sfxGame.test.ts')));
});
