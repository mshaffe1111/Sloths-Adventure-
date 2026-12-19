/**
 * THE LIP's ROOT CAP (ENG-CAM39 job 13; the lead's painting reference/art/hf41/cut/lip-root.webp, sizes.json "lip-root"). World 4's
 * painted lip is painted with its root end against rock; where no rock face holds that end, the root showed as a straight cut and a dark
 * block (4-1's back-to-back lips over the cut ledge and its shelters). The cap is drawn over each bare root, once at a joint, never at a
 * root a face holds, from what the level already lays; drawn art only (no solid, no walk surface, no hit box).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GORGE_ART, LIP_CAP, lipRootCaps } from './gorgeArt.ts';

const solid = (x: number, y: number, width: number, height: number) => ({ x, y, width, height, type: 'solid' as const });
/** 4-1's first shelter as it lays it: two lips back to back (the left mirrored, its break at the left), their roots meeting at x 2126 on
 *  a 60 px block level with them (2096..2156, y 5554, 124 tall); the floor far under */
const PAIR = { lips: [{ x: 1856, y: 5548, w: 270, flip: true }, { x: 2126, y: 5548, w: 120 }], plats: [solid(2096, 5554, 60, 124), solid(0, 5800, 4000, 90)] };

test('a floating lip gets its cap at its root; back-to-back lips one cap at their joint; a root a face holds none', () => {
  // (floating: nothing at its root)
  assert.deepEqual(lipRootCaps([{ x: 1000, y: 400, w: 300 }], []), [{ x: 1000, y: 400, flip: false }]);
  assert.deepEqual(lipRootCaps([{ x: 1000, y: 400, w: 300, flip: true }], []), [{ x: 1300, y: 400, flip: true }]);
  // (4-1's pair: one cap, at the joint)
  const caps = lipRootCaps(PAIR.lips, PAIR.plats);
  assert.equal(caps.length, 1, JSON.stringify(caps));
  assert.equal(caps[0].x, 2126);
  // (a face: rock over the lip's whole depth, running on past the root on its side by half a cap or more: no cap)
  const face = solid(600, 380, 420, 400);
  assert.deepEqual(lipRootCaps([{ x: 1000, y: 400, w: 300 }], [face]), []);
  // (the same rock only 30 px past the root, as 4-1's root block: it does not hold it as a face)
  assert.equal(lipRootCaps([{ x: 1000, y: 400, w: 300 }], [solid(970, 380, 60, 400)]).length, 1);
  // (rock past the root but short of the lip's foot: not a face)
  assert.equal(lipRootCaps([{ x: 1000, y: 400, w: 300 }], [solid(600, 380, 420, GORGE_ART.lip.h - 10)]).length, 1);
});

test('the claw toy (4-82) as laid: every lip root sits in the rock mass, so no cap', async () => {
  const { layDirect } = await import('./direct/lay.ts');
  const { threadFixtureLevel } = await import('./threadFixtureStage.ts');
  const { CLAW_TOY, clawToyLayout } = await import('./direct/clawHarness.ts');
  for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(CLAW_TOY), clawToyLayout(s), s) as unknown as { gorge: { lips: [] }; platforms: [] };
    assert.ok(st.gorge.lips.length >= 2, 'the toy lays its lips');
    assert.deepEqual(lipRootCaps(st.gorge.lips, st.platforms), [], s);
  }
});

test('the World 4 piece draws the cap over each bare root, once at a joint, at its size, and lays nothing', async () => {
  // (a picture that loads at once: the piece's own loader, under the test runner)
  const loaded: string[] = [];
  class FakeImage { onload: (() => void) | null = null; naturalWidth = 400; naturalHeight = 400; private s = ''; get src() { return this.s; } set src(v: string) { this.s = v; loaded.push(v); this.onload?.(); } }
  (globalThis as unknown as { Image: unknown }).Image = FakeImage;
  const { GORGE_PIECE } = await import('./pieces/gorgePiece.ts');
  const floating = { x: 3000, y: 400, w: 300 };
  const stage = { gorge: { faces: [], lips: [...PAIR.lips, floating], mists: [] }, platforms: [...PAIR.plats] };
  const before = stage.platforms.length;
  const piece = GORGE_PIECE.start(stage as never, {} as never) as unknown as { draw(ctx: unknown, layer: string, host: unknown): void };
  assert.ok(loaded.some((u) => u.includes('lip-root')), 'its picture is asked for with the others');
  const calls: Array<{ img: FakeImage; args: number[] }> = [];
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, fillRect() {}, drawImage(img: FakeImage, ...args: number[]) { calls.push({ img, args }); } };
  piece.draw(ctx, 'world', { view: { x: 0, y: 0, w: 1e6, h: 1e6, zoom: 1 } });
  const caps = calls.filter((c) => c.img.src.includes('lip-root'));
  assert.equal(caps.length, 2, `one at the pair's joint, one at the floating lip's root: ${caps.length}`);
  const C = GORGE_ART.root;
  // (the floating lip's, not mirrored: its centre on its root, LIP_CAP.mid under the lip's top, at its world size; its top within a few px
  //  of the lip's top: part of the ledge, never a column on it)
  assert.ok(caps.some((c) => c.args.length === 4 && c.args[0] === floating.x - C.w / 2 && c.args[1] === floating.y + LIP_CAP.mid - C.h / 2 && Math.abs(c.args[1] - floating.y) <= 10 && c.args[2] === C.w && c.args[3] === C.h), JSON.stringify(caps.map((c) => c.args)));
  // (drawn art only: the stage's platforms are as they were)
  assert.equal(stage.platforms.length, before);
});
