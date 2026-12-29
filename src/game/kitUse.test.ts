// The puzzle kit's sheet (547 KB) is asked for by a level that draws from it, and by no other of Worlds 3 and 4 (DIRECT-63, 12-25; the lead: "only levels that really draw from it ask for it").
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtStageKeys, drawsPuzzleKit } from './stageManifest.ts';
import { stageSheets } from './stageSheets.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
/** the files that draw off the sheet, and what makes a stage ask for it: the built stage (stageManifest.ts drawsPuzzleKit), or its world's own rule (stageSheets.ts, stageReady.ts) */
const COVERED: Record<string, string> = {
  'puzzlePlay.ts': 'rooms', 'engine.ts': 'kitDecor', 'w3Art.ts': 'rooms (the knotted vine), w3decor (the fern)', 'wantArt.ts': 'wants', 'friendsArt.ts': 'parades, friends',
  'riverArt.ts': "World 2's rafts, by its plan", 'w5DareLook.ts': "World 5's dare, asked for by its own look", 'w5FeastArt.ts': "World 5's feast, by its rooms", 'feelPair.ts': 'the feel pair, by its plan', 'stagePreload.ts': 'the loader itself',
};
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.ts$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [path.join(d, e.name)] : []));

test('who draws a puzzle piece is known to the loader: a new file that does must be given its reason in drawsPuzzleKit first', () => {
  const found = walk(here).filter((f) => /import \{[^}]*\b(drawKitArt|drawKitDecor|kitSheet|kitArtReady)\b[^}]*\} from '(\.\.?\/)+puzzleArt\.ts'/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(here, f));
  assert.deepEqual(found.filter((f) => !COVERED[f]), []); assert.ok(found.length >= 9, found.join(' '));
});

test('each reason asks for the sheet, and a stage with none does not', () => {
  assert.equal(drawsPuzzleKit({ kit: { rooms: [{ pieces: [{ kind: 'fern' }, { kind: 'gate', look: 'fern' }] }] }, parades: [], proto: { w3decor: [{}] } }), false); assert.equal(drawsPuzzleKit({ proto: null }), false);
  for (const st of [{ kit: { rooms: [{ pieces: [{ kind: 'fern' }, { kind: 'gate' }] }] } }, { parades: [{}] }, { friends: [{}] }, { proto: { kitDecor: [{}] } }, { proto: { wants: [{}] } }, { proto: { w3decor: [{ kit: 'fern1' }] } }]) assert.ok(drawsPuzzleKit(st), JSON.stringify(st));
});

test('Worlds 3 and 4 as they are: the plan never asks, the built level does exactly when it draws a piece (walked end to end, 12-25: reference/qa-reports/DIRECT-63/NEXT-FILES/REPORT.md)', () => {
  const asks: string[] = [];
  for (const l of generateAllLevels().filter((c) => c.worldIndex === 3 || c.worldIndex === 4)) {
    assert.ok(!stageSheets(l, { hand: true, paint: true }).includes('kit-pieces'), l.id);
    if (builtStageKeys(generateStage(l) as unknown as Parameters<typeof builtStageKeys>[0]).includes('kit-pieces')) asks.push(l.id);
  }
  assert.deepEqual(asks, ['3-5', '3-8', '3-9']);
});
