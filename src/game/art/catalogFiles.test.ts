/**
 * WHICH ART LISTS THE GAME TAKES ALONG (the lead, 12-29; reference/qa-reports/ENG-W6LEAF/dead-kits/LIST.md A2; ENG-W6LEAF). A level opens its world's list of art (inventory/w<N>.json) only when its data lays dressing
 * from the catalog (proto.invDress). One level does. A list that no level opens is a file every phone fetches for nothing; a level whose list is missing shows its dressing nowhere, and nothing else says so: this does
 */
import '../headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateAllLevels } from '../worldsData.ts';
import { generateStage, setLayoutVariant } from '../stageGenerator.ts';
import { hasSeedList, loadSeedList } from '../gen2/seedList.ts';
import { DRESS_LISTS, invDressResolves, readyInvDress, type InvDress } from './invDress.ts';

/** the levels that lay dressing from the catalog. A new one belongs here AND its world in invDress.ts DRESS_LISTS */
const DRESSED = ['1-8'];
const GAME = fileURLToPath(new URL('..', import.meta.url)), SRC = path.join(GAME, '..');

test('only 1-8 lays dressing from the catalog, in every level, both settings, two layouts; its world is the one list the game takes along', async () => {
  const found = new Map<string, number>(), rows: InvDress[] = [];
  for (const l of generateAllLevels()) {
    if (hasSeedList(l.id)) await loadSeedList(l.id);
    for (const s of ['normal', 'easy'] as const) for (const v of [1, 2]) {
      setLayoutVariant(v);
      try { const d = (generateStage({ ...l, unlocked: true }, s) as { proto?: { invDress?: InvDress[] } }).proto?.invDress; if (d?.length) { found.set(l.id, l.worldIndex); rows.push(...d); } } finally { setLayoutVariant(null); }
    }
  }
  assert.deepEqual([...found.keys()], DRESSED);
  assert.deepEqual(Object.keys(DRESS_LISTS).map(Number), [...new Set(found.values())], 'the lists the game takes along are those its levels open, no more and no fewer');
  // and that list is really opened, and knows every piece they lay
  const was = invDressResolves(); await readyInvDress(rows, 1);
  assert.equal(invDressResolves() - was, new Set(rows.map((r) => r.inv)).size); assert.ok(rows.length >= 5);
});
test('no game file opens another list: only invDress.ts names one, and only tools and tests use catalogFiles.ts', () => {
  const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
  const names: string[] = [], opens: string[] = [];
  for (const f of files(SRC)) { const at = path.relative(GAME, f); if (at === 'art/catalogFiles.ts') continue; const t = fs.readFileSync(f, 'utf8');
    for (const m of t.matchAll(/(?:from|import)\s*\(?\s*['"][^'"]*inventory\/(w\d+|cast)\.json['"]/g)) names.push(`${at} ${m[1]}`);
    if (/(?:from|import)\s*\(?\s*['"][^'"]*catalogFiles(\.ts)?['"]/.test(t)) opens.push(at); }
  assert.deepEqual(names, ['art/invDress.ts w1']); assert.deepEqual(opens, []);
});
