/**
 * A PIECE THAT IS NOT IN A LEVEL ASKS FOR NO PICTURE THERE (ENG-W6MUD, 12-26). Every kind of piece is asked at the start of every level whether it is in it (pieces/index.ts). 8-5's moth asked for her wood first (four pictures, 0.96 MB)
 * and only then looked whether the level has a moth: every level of the game would have fetched them. Seen only because 8-1's list of files grew by them.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trackAtlas } from './atlasLoader.ts';
import { recorder } from './playRecorder.ts';
import { RealPlay } from './realPlay.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import type { PieceHost, PieceKind } from './stagePiece.types.ts';
import { everyLevel } from './everyLevel.ts';
import { generateAllLevels } from './worldsData.ts';
import { PIECE_KINDS } from './pieces/index.ts';

/** each picture asked for by a kind that then says it is not in the level */
export function forNothing(kinds: readonly PieceKind[], stages: ReadonlyArray<readonly [string, GeneratedStage]>, host: PieceHost): string[] {
  const out: string[] = [], G = globalThis as unknown as { Image?: unknown }, was = { Image: G.Image, on: recorder.on, blank: recorder.blank }; let now: string[] = [];
  G.Image = class { src = ''; onload = null; onerror = null; complete = false; decode() { return new Promise(() => {}); } addEventListener() {} }; recorder.on = true; recorder.blank = ((name: string) => { now.push(name); }) as typeof recorder.blank;
  try { for (const [id, st] of stages) for (const k of kinds) { now = []; let is: unknown = true; try { is = k.start(st, host); } catch { /* (it is in the level, and wants more of a host than this one) */ } if (!is) out.push(...now.map((n) => `${id}: ${k.id} asks for ${n}`)); } } finally { G.Image = was.Image; recorder.on = was.on; recorder.blank = was.blank; }
  return out;
}
const host = (new RealPlay('1-1', 1).e as unknown as { pieceHost: PieceHost }).pieceHost;
test('no piece asks for a picture at the start of a level it is not in: every level of the game', () => {
  const all = everyLevel().map((l) => [l.id, generateStage({ ...l, unlocked: true })] as const); assert.ok(all.length >= 101 && all.some(([id]) => id === 'S-1'), `${all.length} levels`);
  assert.deepEqual(forNothing(PIECE_KINDS, all, host), []);
});
test('planted: a kind that asks first and looks after is seen', () => {
  const eager: PieceKind = { id: 'eager', start: (st) => { trackAtlas(new Image(), 'https://x/assets/w8/planted.webp', () => {}, () => {}); return (st as { moths?: unknown }).moths ? ({} as never) : null; } };
  const st = generateStage({ ...generateAllLevels()[0], unlocked: true }); assert.deepEqual(forNothing([eager], [['1-1', st]], host), ['1-1: eager asks for planted.webp']); assert.deepEqual(forNothing([eager], [['8-5', { ...st, moths: [] } as never]], host), []);
});
