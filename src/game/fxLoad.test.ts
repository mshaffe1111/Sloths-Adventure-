/**
 * NO LEVEL FETCHES THE BOSSES' SHEETS FOR NOTHING ([ENG-W6MUD] 12-25, asked by ENG-W6A; DIRECT-63 took the two, 750 KB, off 75 levels, and a list recorded before that, or one that only ever grows, would
 * have had the phone fetch them ahead all the same, with nothing red). The recorded list of files (stageFiles.json) names boss-fx or boss-atk only where the built level asks for it
 * (stageManifest.ts builtStageKeys), on Easy or on Normal, on any of a few layouts of a rolled one. A red here is cured by recording the level: node tools/perf/recordfiles.mjs <dist> --only <levels>
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { easyStage } from './easyMode.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { everyLevel, laidRow } from './everyLevel.ts';

const FX = ['boss-fx', 'boss-atk'] as const, levels = everyLevel();
type Lists = { files: string[]; levels: Record<string, number[][]> };
const Q = JSON.parse(readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as Lists;
/** which of the two a level asks for once it is built */
const asks = new Map(levels.map((l) => {
  const has = new Set<string>();
  for (const v of laidRow(l) ? [null] : [1, 4, 7]) for (const s of ['easy', 'normal'] as const) {
    setLayoutVariant(v);
    const st = generateStage({ ...l, unlocked: true }, s);
    for (const k of builtStageKeys((s === 'easy' ? easyStage(st) : st) as never)) if ((FX as readonly string[]).includes(k)) has.add(k);
  }
  setLayoutVariant(null);
  return [l.id, has] as const;
}));
/** the levels whose list names one that nothing in them draws */
const idle = (q: Lists): string[] => levels.flatMap((l) => FX.filter((k) => !asks.get(l.id)!.has(k) && (q.levels[l.id] ?? []).some((g) => g.some((i) => q.files[i].endsWith(`/${k}.webp`)))).map((k) => `${l.id} ${k}`));

test('no level\'s list of files names a boss sheet its built level does not ask for', () => {
  assert.deepEqual(idle(Q), []);
});
test('and the test holds something: a guardian asks for both, some level for neither; one put on such a level\'s list is named (planted)', () => {
  assert.ok(Q.levels['S-1'], 'the secret level has its list too'); assert.deepEqual(asks.get('S-1'), new Set());
  assert.ok(levels.some((l) => asks.get(l.id)!.size === 2)); const l = levels.find((q) => !asks.get(q.id)!.size)!; assert.ok(l);
  const at = Q.files.findIndex((f) => f.endsWith('/boss-atk.webp')); assert.ok(at >= 0);
  assert.ok(idle({ files: Q.files, levels: { ...Q.levels, [l.id]: [...Q.levels[l.id], [at]] } }).includes(`${l.id} boss-atk`));
});
