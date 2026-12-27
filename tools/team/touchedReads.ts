/**
 * Which tests read a source file AS TEXT (ENG-W5G; the lead's yes 12-22): touched.ts followed imports only, so src/audio/sfxGame.test.ts, which reads
 * engine.ts with readFileSync, was on nobody's list when a new sound name in engine.ts turned it red; two other sessions found it after the merge.
 * A test counts when it reads files at all (readFileSync, readFile) and names the changed file in a string: the name is often handed on in a variable
 * (`readFileSync(new URL(rel, ...))`), so it is looked for anywhere in the test, by its file name. That can list a test too many. It misses a
 * test whose HELPER does the reading, unless that helper reads a folder (below).
 * A test that reads a whole FOLDER, itself or through a tool it imports, or that RUNS one of our tools (artUse.test.ts), names no file: it is told apart
 * (readsFolder, runsTool), and touched.ts prints it as a remark.
 */
const named = (text: string): string[] => [...text.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)].map((m) => m[2]);
const base = (f: string) => f.slice(f.lastIndexOf('/') + 1);

/** the changed files (repo paths, with their extension) this test's text reads by name */
export function readsAsText(testText: string, changed: readonly string[]): string[] {
  if (!/\breadFile(?:Sync)?\s*\(/.test(testText)) return [];
  const names = new Set(named(testText).map((s) => base(s)));
  return changed.filter((f) => names.has(base(f)));
}
/** it lists a folder's files and reads them: which ones cannot be told from its text */
export const readsFolder = (testText: string): boolean => /\breaddir(?:Sync)?\s*\(/.test(testText) && /\breadFile(?:Sync)?\s*\(/.test(testText);
/** it runs one of the repo's tools as a program: what that tool reads cannot be told from the test */
export const runsTool = (testText: string): boolean => /\b(?:execFile|exec|spawn)(?:Sync)?\s*\(/.test(testText) && /['"`/]tools\/|\.mjs['"`]/.test(testText);
/** the tests that judge every level: the reach and walk-under check, and the finds he must be able to get to */
export const EVERY_LEVEL: readonly string[] = ['src/game/levels.test.ts', 'src/game/finds.test.ts'];
/** ... which a change to a level's own file, or to the maker (lay.ts), can turn red though they import neither */
export const everyLevel = (changed: readonly string[]): readonly string[] => (changed.some((f) => /^src\/game\/direct\/(?:level\w+|lay)\.ts$/.test(f)) ? EVERY_LEVEL : []);
