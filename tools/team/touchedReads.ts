/**
 * Which tests read a source file AS TEXT (ENG-W5G; the lead's yes 12-22): touched.ts followed imports only, so src/audio/sfxGame.test.ts, which reads
 * engine.ts with readFileSync, was on nobody's list when a new sound name in engine.ts turned it red; two other sessions found it after the merge.
 * A test counts when it reads files at all (readFileSync, readFile) and names the changed file in a string: the name is often handed on in a variable
 * (`readFileSync(new URL(rel, ...))`), so it is looked for anywhere in the test, by its file name. That can list a test too many, never too few of these.
 * A test that reads a whole FOLDER names no file: it is told apart (readsFolder), and touched.ts prints it as a remark.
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
