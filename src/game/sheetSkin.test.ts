/** A level in its world's shapes, otherwise coloured (sheetSkin.ts; 8-9's gray hour, ENG-W6BASKET). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { enterWorld, heldSheets, releaseWorldArt, trackAtlas } from './atlasLoader.ts';
import { groundUrl } from './groundPaint.ts';
import { kitUrl } from './protoArt.ts';
import { hasSkin, sheetAddress, skinOn, wearSkin } from './sheetSkin.ts';
import { stageSheets } from './stageSheets.ts';
import { generateAllLevels } from './worldsData.ts';

const LEVELS = generateAllLevels(), PAINT = '8-93', OTHER = '8-3', name = (u: string) => u.split('/').pop()!.replace(/\?.*/, '');
/** width and height out of a webp's head */
const size = (u: string): [number, number] => { const b = fs.readFileSync(fileURLToPath(u)); const k = b.toString('latin1', 12, 16); if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (k === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >>> 14) & 0x3fff)]; } return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };

test('the level in its own colours asks for its own ground and kit, any other for its world\'s; and only its own world\'s are changed', () => {
  wearSkin(OTHER); assert.ok(!skinOn()); assert.deepEqual([name(groundUrl(8)), name(kitUrl(8))], ['w8.webp', 'w8.webp']);
  assert.equal(wearSkin(PAINT), true); assert.ok(skinOn()); assert.deepEqual([name(groundUrl(8)), name(kitUrl(8))], ['ground-slate.webp', 'kit-slate.webp']); assert.equal(name(groundUrl(7)), 'w7.webp'); assert.equal(name(kitUrl(1)), 'props-atlas.webp');
  assert.equal(wearSkin(PAINT), false, 'again: nothing to do'); assert.equal(wearSkin(OTHER), true); assert.equal(name(groundUrl(8)), 'w8.webp');
});
test('they are the same sheets, box for box: as large as the world\'s own, so whatever cuts them cuts right', () => { wearSkin(OTHER); const was = [size(sheetAddress(8, 'ground')), size(sheetAddress(8, 'kit'))]; assert.ok(was[0][0] > 1000); wearSkin(PAINT); assert.deepEqual([size(sheetAddress(8, 'ground')), size(sheetAddress(8, 'kit'))], was); wearSkin(OTHER); });
test('going in and coming out, the sheets that were worn are let go, and only they', () => {
  releaseWorldArt(); enterWorld(8); wearSkin(OTHER); const img = () => ({ onload: null, onerror: null, src: '' }) as unknown as HTMLImageElement, gone: string[] = []; const hold = (u: string) => trackAtlas(img(), u, () => {}, () => {}, () => { gone.push(name(u)); });
  hold(groundUrl(8)); hold(kitUrl(8)); hold('x/moth.webp'); wearSkin(PAINT); assert.deepEqual(gone, ['w8.webp', 'w8.webp']); assert.equal(heldSheets(), 1);
  hold(groundUrl(8)); hold(kitUrl(8)); wearSkin(OTHER); assert.deepEqual(gone.slice(2).sort(), ['ground-slate.webp', 'kit-slate.webp']); assert.equal(heldSheets(), 1); releaseWorldArt();
});
test('five levels wear one, 8-9 (12-26), 9-5, 9-6 and 9-7 (floors of ash) and 9-9 (somebody\'s house; ART-W6, 12-29); and who does never waits for the glowing pieces of the ground', () => {
  assert.deepEqual(LEVELS.filter((l) => hasSkin(l.id)).map((l) => l.id), ['8-9', '9-5', '9-6', '9-7', '9-9']); const base = LEVELS.find((l) => l.id === '8-3')!, on = { hand: true, paint: true }; assert.ok(stageSheets(base, on).includes('faces810')); assert.ok(!stageSheets({ ...base, id: PAINT }, on).includes('faces810'));
});
