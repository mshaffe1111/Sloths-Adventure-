// The bosses' effects sheet (507 KB) is asked for only by a stage that draws any of it, the everyday touches (touch-fx.webp) by every one (DIRECT-63, 12-25; the lead: "4-3 and 6-2 fetch boss-fx.webp though they are no boss levels").
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOSS_FX } from './bossFxData.ts';
import { TOUCH_FX } from './touchFxData.ts';
import { PARTICLE_PIECES } from './bossFx.ts';
import { builtStageKeys, drawsBossPieces } from './stageManifest.ts';
import { everyLevel } from './everyLevel.ts';
import { generateStage } from './stageGenerator.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
/** the files that draw off the big sheet, each with what makes a stage ask for it (stageManifest.ts drawsBossPieces) */
const COVERED: Record<string, string> = {
  'bossArt.ts': 'boss',
  'scenery.ts': 'world 10', 'pieces/handsPiece.ts': 'hands', 'zoneArt.ts': 'zones', 'puzzlePlay.ts': 'kit',
};
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.ts$/.test(e.name) && !/\.test\.ts$|Data\.ts$/.test(e.name) ? [path.join(d, e.name)] : []));
/** the big sheet's pieces a source names in a drawing (a name made of parts, `storm${k}`, by its beginning) */
const names = Object.keys(BOSS_FX);
const drawsBig = (src: string): string[] => [...src.matchAll(/\bdrawFx(?:Run|Wave|Along)?\(\s*\w+,\s*([^,]+),/g)].map((m) => m[1]).filter((a) => [...a.matchAll(/['`]([a-zA-Z]+)\d*(\$\{)?/g)].some(([, n, cut]) => names.some((b) => (cut ? b.startsWith(n) : b.replace(/\d+$/, '') === n))));

test('the everyday touches are on a sheet of their own, every one the particles draw and the wind, and on no other', () => {
  assert.deepEqual(Object.keys(TOUCH_FX).sort(), [...PARTICLE_PIECES, 'gust', 'warnArrow'].sort());
  for (const n of Object.keys(TOUCH_FX)) assert.ok(!(n in BOSS_FX), n);
});

test('who draws a boss piece is known to the loader: a new drawing in another file must be given its reason in drawsBossPieces first (planted)', () => {
  assert.deepEqual(drawsBig("drawFx(ctx, 'flood', x, y, 9); drawFx(ctx, 'gust', x, y, 9); drawFx(ctx, `storm${k}`, 1, 2, 3); drawFx(ctx, fxFrame('dust', u), 1, 2, 3); drawFx(ctx, `spark${k}` as 'spark0', 1, 2, 3)").length, 2);
  const found = walk(here).filter((f) => f !== path.join(here, 'bossFx.ts') && f !== path.join(here, 'storyShots.ts') && /from '\.\.?\/bossFx\.ts'/.test(fs.readFileSync(f, 'utf8')) && drawsBig(fs.readFileSync(f, 'utf8')).length).map((f) => path.relative(here, f));
  assert.deepEqual(found.filter((f) => !COVERED[f]), []);
  assert.deepEqual([...found].sort(), Object.keys(COVERED).sort(), 'every file on the list still draws a piece, and no other does');
});

test('each reason asks for the sheet, and a stage with none does not', () => {
  const st = { config: { worldIndex: 4, id: 'x' }, platforms: [] } as unknown as Parameters<typeof drawsBossPieces>[0], kit = (k: string) => ({ rooms: [{ pieces: [{ kind: k }] }] });
  assert.equal(drawsBossPieces({ ...st, dot: {}, zones: [{ kind: 'web' }, { kind: 'wind' }, { kind: 'tide' }], kit: kit('gate') } as typeof st), false);
  for (const more of [{ boss: {} }, { config: { worldIndex: 10 } }, { hands: {} }, { zones: [{ kind: 'geyser' }] }, { zones: [{ kind: 'bolt' }] }, { kit: kit('bell') }, { kit: kit('teapot') }]) assert.ok(drawsBossPieces({ ...st, ...more } as typeof st), JSON.stringify(more));
});

test('the game as it is: a guardian the engine fights asks for both sheets; 1-10, 2-10, 3-10, 4-3, 4-10, 5-10, 6-2, 6-10, 7-10, 8-10, 9-10 and S-1, whose guardian is a painting of its own, for neither', () => {
  for (const l of everyLevel().filter((c) => c.objectiveType === 'boss_lair' || c.id === '4-3' || c.id === '6-2')) {
    const keys = builtStageKeys(generateStage(l) as unknown as Parameters<typeof builtStageKeys>[0]), lair = l.objectiveType === 'boss_lair' && l.id !== '1-10' && l.id !== '2-10' && l.id !== '3-10' && l.id !== '4-10' && l.id !== '5-10' && l.id !== '6-10' && l.id !== '7-10' && l.id !== '8-10' && l.id !== '9-10' && !l.secret;
    assert.deepEqual([keys.includes('boss-fx'), keys.includes('boss-atk')], [lair, lair], l.id);
  }
});
