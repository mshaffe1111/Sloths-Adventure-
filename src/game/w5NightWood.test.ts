/**
 * THE WOOD OF WORLD 5 BY NIGHT (ENG-LIGHT; w5NightWood.ts): the great tree in the level's light, and moonlit moss on the thin boughs.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawBoughMoss, mossy, NIGHT_WOOD, rimOf, woodKey } from './w5NightWood.ts';
import { drawTreeArt, warmTreeArt } from './greatTreeArt.ts';
import { MOOD_LOOK } from './w5LightLook.ts';
import { layDirect } from './direct/lay.ts';
import { HALL_TOY, hallToyLayout, MOOD_ROW } from './direct/lightHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { LightMood } from './w5LightRow.ts';
import type { Platform } from './types.ts';

const light = (c: readonly number[]) => 0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2];
const MOODS = Object.keys(MOOD_LOOK) as LightMood[];
const bough = (extra: Partial<Platform> = {}): Platform => ({ id: 1, x: 100, y: 500, width: 60, height: 30, type: 'solid', style: 'moss_stone', ...extra }) as Platform;

test('in every mood but daylight the great tree goes back into the dark, its grain still showing; in gold it is as painted', () => {
  const WOOD = [104, 84, 139]; // (the picture's own mean)
  for (const mood of MOODS) {
    const [r, g, b, a] = (MOOD_LOOK[mood].wood?.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
    const now = WOOD.map((v, i) => v * (1 - a) + [r, g, b][i] * a);
    if (mood === 'gold') { assert.equal(a, 0); continue; }
    assert.ok(a <= 0.5, `${mood}: half the grain or more is left`);
    assert.ok(light(now) < light(WOOD) - 5, `${mood}: ${light(now).toFixed(0)} under ${light(WOOD).toFixed(0)}`);
    // (its edges sink further, into the mood's own dark)
    assert.ok(light(MOOD_LOOK[mood].deep) < light(now) - 15, `${mood}: the edge is darker than the middle`);
    // (where the boughs carry moss, the wood behind them is well under it)
    if (MOOD_LOOK[mood].rim) assert.ok(light([142, 186, 140]) - light(now) > 80, `${mood}: the moss stands off the wood`);
  }
  assert.ok(MOOD_LOOK.evening.rim && MOOD_LOOK.moon.rim, 'the two night moods have it');
});

test("the moon lies along the great tree's top edges only where the light is the moon's (a trace in the evening), and never on the hollow", () => {
  for (const mood of MOODS) assert.ok((MOOD_LOOK[mood].edgeLight ?? 0) <= (mood === 'moon' ? 1 : mood === 'evening' ? 0.25 : 0), mood);
  assert.ok(MOOD_LOOK.moon.edgeLight! > 0.6);
  assert.ok(NIGHT_WOOD.rim <= 10, 'a thin line: thicker, it read as snow');
  // (the hollow's block of trunk is no crown: its corners are rounded and its top, which he can stand on, has the boughs' moss)
  assert.match(readFileSync(new URL('./greatTreeArt.ts', import.meta.url), 'utf8'), /nightWood\([^;]*, n === 'greatTree'\)/);
});

test('moss on every thin bough that will hold him, whatever its width; none on one that shakes or is gone, on the ground, or by day', () => {
  for (const w of [35, 60, 80, 400]) assert.ok(mossy(bough({ width: w })));
  assert.ok(mossy(bough({ type: 'fragile' })));
  const laid = layDirect(threadFixtureLevel(HALL_TOY), { ...hallToyLayout('normal'), height: 1300, beats: hallToyLayout('normal').beats.map((b, i) => (i ? b : { ...b, backdrops: [{ kind: 'treeArch' as const, x: 1000, floor: MOOD_ROW.floor }] })) }, 'normal');
  assert.equal(laid.platforms.filter((p) => p.height > 50 && mossy(p)).length, 1, "the block over the great tree's hollow, as it is laid");
  for (const not of [{ type: 'fragile', fragileTimer: 0.4 }, { type: 'fragile', broken: true }, { height: 200 }, { art: 'kit' }, { type: 'bouncy' }] as Array<Partial<Platform>>) assert.ok(!mossy(bough(not)), JSON.stringify(not));
  assert.equal(rimOf({ a: 'gold', b: 'gold', k: 0 }), 0);
  assert.ok(Math.abs(rimOf({ a: 'gold', b: 'evening', k: 0.5 }) - MOOD_LOOK.evening.rim! / 2) < 1e-9, 'it comes with the night, never a switch');
  const drawn = (mood: LightMood, list: Platform[]) => { const at: number[][] = []; const ctx = { globalAlpha: 1, drawImage: (_: unknown, ...n: number[]) => at.push(n.slice(4)) } as unknown as CanvasRenderingContext2D; drawBoughMoss(ctx, list, { a: mood, b: mood, k: 0 }, { x0: 0, x1: 600, y0: 0, y1: 900 }); return at; };
  const three = [bough(), bough({ x: 5000 }), bough({ x: 300, y: 2000 })];
  assert.equal(drawn('gold', three).length, 0);
  const at = drawn('evening', three);
  assert.equal(at.length, 1, 'one draw a bough, only those in view');
  assert.deepEqual([at[0][0], at[0][2]], [100, 60], 'over the bough, end to end');
  assert.ok(at[0][1] >= 496 && at[0][1] < 500, 'its top at his feet');
});

test("the tree's picture is laid over once for a light, again only for another, and never drawn half made", () => {
  assert.equal(woodKey(null), '');
  assert.equal(woodKey([{ at: 0, mood: 'gold' }]), '', 'daylight: as painted');
  const was = globalThis.Image, made: Array<{ onload?: () => void }> = [];
  // (canvases that say whether the phone took them back: the shared headless one says yes to everything)
  const doc = document as { createElement: unknown }, create = doc.createElement;
  let gone = false;
  const any: unknown = new Proxy(function () {}, { get: (_, k) => (k === 'isContextLost' ? () => gone : k === Symbol.toPrimitive ? () => 0 : any), apply: () => any, set: () => true });
  doc.createElement = () => ({ width: 0, height: 0, getContext: () => any, addEventListener() {} });
  (globalThis as { Image: unknown }).Image = class { naturalWidth = 1056; naturalHeight = 3090; onload?: () => void; constructor() { made.push(this); } };
  try {
    const pics: unknown[] = [], ctx = { drawImage: (im: unknown) => pics.push(im) } as unknown as CanvasRenderingContext2D;
    const draw = () => drawTreeArt(ctx, 'greatTree', { x: 0, y: 0, w: 1760, h: 5150 }, { x0: 500, x1: 1000, y0: 500, y1: 1500 });
    warmTreeArt('greatTree', [{ at: 0, mood: 'evening' }]);
    warmTreeArt('greatTree', [{ at: 0, mood: 'evening' }]);
    assert.equal(made.length, 1);
    assert.equal(draw(), false);
    made[0].onload!();
    assert.equal(draw(), true);
    assert.notEqual(pics[0], made[0], 'the night one, not the picture');
    // (the phone takes it back: nothing half made is drawn, and it is loaded and made again in the same light)
    gone = true;
    assert.equal(draw(), false);
    gone = false;
    assert.equal(made.length, 2);
    made[1].onload!();
    assert.equal(draw(), true);
    assert.notEqual(pics[1], made[1]);
    // (another level, as painted: the old load coming in late changes nothing)
    warmTreeArt('greatTree');
    assert.equal(made.length, 3);
    made[1].onload!();
    assert.equal(draw(), false, 'not yet in');
    made[2].onload!();
    draw();
    assert.equal(pics[2], made[2], 'the picture itself');
  } finally { (globalThis as { Image: unknown }).Image = was; doc.createElement = create; }
});
