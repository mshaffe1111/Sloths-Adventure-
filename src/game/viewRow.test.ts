/**
 * A FAR VIEW (ENG-48C part 1; pieces/viewPiece.ts; 4-8's end: "Her spire. That's where we're going, isn't it?"):
 *   - the toy 4-66 lays its view row; the view piece draws it on the 'far' layer only (behind the world), as its painting, one drawImage,
 *     moving at its own parallax (less than the world), and nothing when it is off the screen;
 *   - the lay check refuses a view whose art is not in the catalog, and one no camera on the stage can show (both through layDirect);
 *   - its painting is in World 4's inventory (w4-48#spire-far), its file in the build at 2x its world size;
 *   - a stage that lays a view asks for its painting before its first frame (stageManifest.ts 'w4-views').
 * RED on f5787fc93 (no viewPiece.ts, no Beat.views); GREEN after. Plants: logs/plants.txt.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { VIEW_ROW, VIEW_TOY, viewToyLayout } from './direct/viewHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { PIECE_LAYERS } from './stagePiece.types.ts';
import { setViewArtForTest, VIEW, VIEW_ART, VIEW_PIECE, VIEW_URLS, viewFaults, viewRect, type View } from './pieces/viewPiece.ts';
import { builtStageKeys } from './stageManifest.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const onToy = <R>(f: () => R, layout = viewToyLayout): R => {
  DIRECT_LEVELS[VIEW_TOY] = { id: VIEW_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(VIEW_TOY), f); } finally { delete DIRECT_LEVELS[VIEW_TOY]; }
};
const pics = () => {
  const drawn: Array<{ src: unknown; x: number; y: number; w: number; h: number }> = [];
  const ctx = new Proxy({}, { get: (_t, k) => (k === 'drawImage' ? (src: unknown, x: number, y: number, w: number, h: number) => drawn.push({ src, x, y, w, h }) : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  return { ctx, drawn };
};

test('the toy lays its view; the piece draws the painting on the far layer only, one picture, at its own parallax', () => onToy(() => {
  const st = buildThreadFixtureStage(threadFixtureLevel(VIEW_TOY), 'normal') as unknown as GeneratedStage;
  assert.deepEqual(st.views, [{ art: 'w4-48#spire-far', ...VIEW_ROW.view }], 'the row is laid as written');
  const pic = { tag: 'spire' };
  setViewArtForTest(VIEW_ART['w4-48#spire-far'].file, pic as never);
  try {
    const piece = VIEW_PIECE.start(st, {} as never)!;
    assert.ok(piece, 'a stage with a view starts the piece');
    const view = { x: VIEW_ROW.view.x - 400, y: VIEW_ROW.view.y - 500, w: 1169, h: 540, zoom: 1 };
    for (const layer of PIECE_LAYERS) {
      const { ctx, drawn } = pics();
      if (piece.layers.includes(layer)) piece.draw!(ctx, layer, { view } as never);
      assert.equal(drawn.length, layer === 'far' ? 1 : 0, `layer ${layer}: ${layer === 'far' ? 'the one picture' : 'nothing'}`);
      if (layer === 'far') {
        const r = drawn[0];
        assert.equal(r.src, pic, 'its painting (the hazed copy)');
        assert.deepEqual([r.w, r.h], [250 * VIEW_ROW.view.scale, 570 * VIEW_ROW.view.scale], 'at its world size times its scale');
      }
    }
    // (the camera moves 100 px right: the view moves 100 * VIEW.par left on the screen, less than the world's 100)
    const a = viewRect(st.views![0], view), b = viewRect(st.views![0], { ...view, x: view.x + 100 });
    assert.ok(Math.abs(a.x - b.x - 100 * VIEW.par) < 1e-6 && VIEW.par < 1, `its own parallax: ${a.x - b.x} px for the world's 100`);
    // (far off the screen: nothing drawn)
    const { ctx, drawn } = pics();
    piece.draw!(ctx, 'far', { view: { ...view, x: view.x + 20000 } } as never);
    assert.equal(drawn.length, 0, 'off the screen: nothing');
  } finally {
    setViewArtForTest(null, null);
  }
}));

test("the lay check refuses a view whose art is not in the catalog, and one no camera can show; it passes the toy's", () => {
  const world = { width: VIEW_ROW.width, height: VIEW_ROW.height };
  const good: View = { art: 'w4-48#spire-far', ...VIEW_ROW.view };
  assert.deepEqual(viewFaults([good], world), [], "the toy's view passes");
  assert.match(viewFaults([{ ...good, art: 'w4-48#nope' }], world).join(), /not in the catalog/, 'art not in the catalog: refused');
  assert.match(viewFaults([{ ...good, x: -60000 }], world).join(), /no camera/, 'far off the stage to the left: refused');
  assert.match(viewFaults([{ ...good, y: -60000 }], world).join(), /no camera/, 'far over the stage: refused');
  // (through layDirect: the stage will not build)
  for (const bad of [{ art: 'w4-48#nope' }, { x: -60000 }]) {
    const L = viewToyLayout('normal');
    const laid = { ...L, beats: L.beats.map((q) => ({ ...q, views: [{ ...good, ...bad }] })) };
    assert.throws(() => layDirect(threadFixtureLevel(VIEW_TOY), laid, 'normal'), /view w4-48#/, `layDirect refuses ${JSON.stringify(bad)}`);
  }
  assert.doesNotThrow(() => layDirect(threadFixtureLevel(VIEW_TOY), viewToyLayout('normal'), 'normal'), "layDirect passes the toy's");
});

test('its painting is in World 4\'s inventory, its file in the build at 2x its world size; a stage with a view preloads it', () => {
  const j = JSON.parse(fs.readFileSync(new URL('./art/inventory/w4.json', import.meta.url), 'utf8')) as { cols: string[]; rows: unknown[][] };
  for (const [id, a] of Object.entries(VIEW_ART)) {
    const row = j.rows.find((r) => r[0] === id);
    assert.ok(row, `${id} is in World 4's inventory`);
    const r = Object.fromEntries(j.cols.map((c, i) => [c, row![i]]));
    assert.equal(r.file, `src/assets/w4-48/${a.file}`);
    assert.ok(fs.existsSync(r.file as string));
    assert.deepEqual([r.w, r.h], [2 * a.w, 2 * a.h], `${id}: the file is 2x its world size`);
  }
  const base = buildThreadFixtureStage(threadFixtureLevel(VIEW_TOY), 'normal') as unknown as Record<string, unknown>;
  delete base.views;
  assert.ok(builtStageKeys({ ...base, views: [{}] } as never).includes('w4-views'), 'a laid view asks for its painting');
  assert.ok(!builtStageKeys(base as never).includes('w4-views'), 'a stage without one does not');
  assert.equal(VIEW_URLS.length, Object.keys(VIEW_ART).length);
});
