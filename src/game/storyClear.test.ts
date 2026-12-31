// The guardian one has just met is the same one in the scene after: no wash of the hour lies over him (story.ts StoryScene.clear). His picture's plate and his music go by the hour as before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bossPanels, thornbarkPanels } from './storyBosses.ts';
import { HORN } from './storyMemories.ts';
import { sceneForPanel } from '../audio/scenes.ts';

test('the cat, the Drake and Thornbark keep their own colours, and the hour they had still picks the painting and the music', () => {
  for (const [name, P, mood] of [['cat before', bossPanels(3, 'intro', 'Shadow Prowler'), 'glow'], ['cat', bossPanels(3, 'defeat', 'Shadow Prowler'), 'glow'], ['Drake', bossPanels(9, 'defeat', 'Magma Drake'), 'dusk'], ['Thornbark bound', thornbarkPanels('intro'), 'night'], ['Thornbark free', thornbarkPanels('defeat'), 'night']] as const) {
    assert.ok(P.length > 0, name);
    for (const p of P) {
      assert.equal(p.scene.clear, true, name); assert.equal(p.scene.mood, mood, name);
      const { clear: _, ...washed } = p.scene; assert.deepEqual(sceneForPanel(p), sceneForPanel({ ...p, scene: washed }), name);
    }
  }
  assert.equal(bossPanels(8, 'defeat', 'Night-Wing Monarch')[0].scene.clear, undefined); // (her night is her own)
});

test('a clear scene gets no wash: the light on the figures, the wash and the finish all ask', () => {
  const src = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8');
  assert.match(src, /if \(!scene\.clear\) drawMood\(/); assert.match(src, /LIGHT\[scene\.clear \? 'day' : scene\.mood\]/); assert.match(src, /paintFinish\(ctx, w, vh, scene\.clear \? 'day' : scene\.mood\)/);
});

test('The Horn: the cat is blue till it sounds; the dark after it is meant', () => {
  const at = HORN.findIndex((p) => p.scene.mood !== 'glow'); assert.ok(at > 4);
  HORN.forEach((p, i) => assert.equal(!!p.scene.clear, i < at, p.text));
});
