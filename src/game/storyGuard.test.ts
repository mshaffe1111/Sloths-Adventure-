/**
 * The guardians' story sheet holds only what a story still draws (ENG-W6LEAF, 12-31): each guardian who got a small picture of his own left his frames behind, 13 of 16, and every story fetched and unpacked them, 31 MB for nobody.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { HD_GUARD_FRAMES, HD_GUARD_PAGES } from './storyHdData_guard.ts';

test('a frame on the sheet is one of a guardian the stories still draw from his fight\'s frames, and each frame lies on a sheet that is there', () => {
  const art = readFileSync(new URL('./bossArt.ts', import.meta.url), 'utf8'), painted = /const PAINTED: Record<number, PaintedBoss> = \{([^}]*)\}/.exec(art)?.[1] ?? '';
  const drawn = [...painted.matchAll(/(\w+)Sprite/g)].map((m) => m[1]);
  assert.ok(drawn.includes('reaver'), 'the reader finds the list');
  const left = Object.keys(HD_GUARD_FRAMES).filter((k) => !drawn.includes(k.split('.')[0]));
  assert.deepEqual(left, [], 'drawn by nobody: take them off with tools/art/storyart/keep_guard.py');
  const there = readdirSync(new URL('../assets/story/hd/', import.meta.url)).filter((f) => f.startsWith('guard-')).sort();
  assert.deepEqual(there, Array.from({ length: HD_GUARD_PAGES }, (_, i) => `guard-${i}.webp`));
  for (const [k, f] of Object.entries(HD_GUARD_FRAMES)) assert.ok(f.p < HD_GUARD_PAGES && existsSync(new URL(`../assets/story/hd/guard-${f.p}.webp`, import.meta.url)), k);
});
