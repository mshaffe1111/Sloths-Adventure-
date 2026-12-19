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
import { haze, setViewArtForTest, VIEW, VIEW_ART, VIEW_LOOK, VIEW_PIECE, VIEW_URLS, viewFaults, viewRect, type View } from './pieces/viewPiece.ts';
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
  assert.deepEqual(st.views, [{ art: 'w4-48#spire-far', ...VIEW_ROW.view, at: viewToyLayout('normal').exit }], 'the row is laid as written, its stand the exit (none laid)');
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
  const good: View = { art: 'w4-48#spire-far', ...VIEW_ROW.view }, exit = viewToyLayout('normal').exit;
  assert.deepEqual(viewFaults([good], world, exit), [], "the toy's view passes");
  assert.match(viewFaults([{ ...good, art: 'w4-48#nope' }], world, exit).join(), /not in the catalog/, 'art not in the catalog: refused');
  assert.match(viewFaults([{ ...good, x: -60000 }], world, exit).join(), /no camera/, 'far off the stage to the left: refused');
  assert.match(viewFaults([{ ...good, y: -60000 }], world, exit).join(), /no camera/, 'far over the stage: refused');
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

// ── ENG-48G: seen whole from its stand, both shapes; its foot fades ──
// (the two shapes, view px, and every camera that keeps him in view at a stand: his middle 60 px in from either side, his feet 35-85% down)
const SIDE = { w: 1169, h: 540 }, UP = { w: 440, h: 952 };
const cams = (at: { x: number; floor: number }, world: { width: number; height: number }, sh: { w: number; h: number }) => {
  const out: Array<{ x: number; y: number; w: number; h: number }> = [];
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 10; j++) {
    const mid = at.x - sh.w / 2 + 60 + ((sh.w - 120) * i) / 20, f = 0.35 + (0.5 * j) / 10;
    out.push({ x: Math.max(0, Math.min(world.width - sh.w, mid - sh.w / 2)), y: Math.max(0, Math.min(world.height - sh.h, at.floor - f * sh.h)), ...sh });
  }
  return out;
};
const cut = (v: View, at: { x: number; floor: number }, world: { width: number; height: number }, sh: { w: number; h: number }) =>
  cams(at, world, sh).filter((c) => { const r = viewRect(v, c); return r.x < 0 || r.x + r.w > c.w || r.y < 0 || r.y + r.h > c.h; }).length;

test('a far view is seen WHOLE from its stand in both shapes, for every camera that keeps him in view there (the toy; 4-8\'s numbers)', () => {
  const toy = viewToyLayout('normal');
  const world = { width: VIEW_ROW.width, height: VIEW_ROW.height };
  const v: View = { art: 'w4-48#spire-far', ...VIEW_ROW.view };
  for (const [name, sh] of [['sideways', SIDE], ['upright', UP]] as const) {
    assert.equal(cut(v, toy.exit, world, sh), 0, `the toy, ${name}: whole for every camera at its stand (the exit, x ${toy.exit.x})`);
  }
  // (4-8 as DIRECT-48 lays it, t-direct-48 a75a47bb2: the spire at x 19070, y 1140, scale 0.62; the top's floor 600, its exit x 18320 and
  //  its ending line at 18200; the stage 19420 x 2400. Upright, the nest was cut at the right edge and the spire off the screen)
  const w48 = { width: 19420, height: 2400 }, v48: View = { art: 'w4-48#spire-far', x: 19070, y: 1140, scale: 0.62 };
  for (const x of [18200, 18270, 18320]) for (const [name, sh] of [['sideways', SIDE], ['upright', UP]] as const) {
    assert.equal(cut(v48, { x, floor: 600 }, w48, sh), 0, `4-8's numbers, ${name}, standing at x ${x}: whole for every camera`);
  }
  // (the lay check holds it: a view the toy cannot show whole from its stand is refused, through layDirect)
  assert.deepEqual(viewFaults([v], world, toy.exit), []);
  const far = { ...v, x: VIEW_ROW.view.x + 900 };
  assert.match(viewFaults([far], world, toy.exit).join(), /not whole on the screen.*upright/, 'laid too far across: refused');
  assert.match(viewFaults([{ ...v, at: { x: 200, floor: VIEW_ROW.ledge } }], world).join(), /not whole/, 'seen from a stand far back: refused');
  assert.match(viewFaults([v], world).join(), /no stand/, 'no stand and no exit: refused');
  const laid = { ...toy, beats: toy.beats.map((q) => ({ ...q, views: [far] })) };
  assert.throws(() => layDirect(threadFixtureLevel(VIEW_TOY), laid, 'normal'), /not whole/, 'layDirect refuses it');
  // (sideways its drift is as it was, VIEW.par; upright the same share of the screen)
  const c = { x: 1000, y: 600, ...SIDE }, d = { x: 1000, y: 600, ...UP };
  assert.ok(Math.abs(viewRect(v, c).x - viewRect(v, { ...c, x: c.x + 100 }).x - 100 * VIEW.par) < 1e-9, 'sideways: VIEW.par');
  const share = (r: { x: number; w: number }, w: number) => (r.x + r.w / 2 - w / 2) / w;
  assert.ok(Math.abs(share(viewRect(v, c), SIDE.w) - share(viewRect(v, { ...d, x: c.x + SIDE.w / 2 - UP.w / 2 }), UP.w)) < 1e-9, 'the same share of the screen');
});

test("a far view's foot is never a hard cut: its hazed copy fades out to clear over its lowest VIEW.foot (made once, at load)", () => {
  const calls: Array<[string, ...unknown[]]> = [];
  let op = 'source-over';
  const grads: Array<{ at: number[]; stops: Array<[number, string]> }> = [];
  const g = {
    set globalCompositeOperation(v: string) { op = v; }, get globalCompositeOperation() { return op; },
    fillStyle: '' as unknown,
    drawImage: () => calls.push(['drawImage']),
    createLinearGradient: (...at: number[]) => { const gr = { at, stops: [] as Array<[number, string]>, addColorStop(t: number, c: string) { gr.stops.push([t, c]); } }; grads.push(gr); return gr; },
    fillRect(x: number, y: number, w: number, h: number) { calls.push(['fillRect', op, this.fillStyle, x, y, w, h]); },
  };
  const doc = globalThis.document as unknown as { createElement: unknown };
  const was = doc.createElement;
  doc.createElement = () => ({ width: 0, height: 0, getContext: () => g });
  try {
    haze({ naturalWidth: 500, naturalHeight: 1140, width: 500, height: 1140 } as never);
  } finally { doc.createElement = was; }
  const cut = calls.find((c) => c[0] === 'fillRect' && c[1] === 'destination-out');
  assert.ok(cut, 'its foot is cleared (destination-out)');
  const [, , style, x, y, w, h] = cut as [string, string, { at: number[]; stops: Array<[number, string]> }, number, number, number, number];
  assert.deepEqual([x, w, y + h], [0, 500, 1140], 'across its whole width, down to its foot');
  assert.ok(Math.abs(y - 1140 * (1 - VIEW.foot)) < 1e-9 && VIEW.foot >= 0.1, `over its lowest ${VIEW.foot} of its height`);
  assert.deepEqual([style.at[1], style.at[3]], [y, 1140], 'a ramp down that band');
  const a = style.stops.map(([t, c]) => [t, Number(/,\s*([\d.]+)\)$/.exec(c)![1])]);
  assert.deepEqual([a[0][1], a[a.length - 1][1]], [0, 1], 'none cleared at its top, all of it at the foot');
  for (let i = 1; i < a.length; i++) assert.ok(a[i][1] >= a[i - 1][1] && a[i][1] - a[i - 1][1] <= 0.5, 'a ramp, never a step');
});

test('standing at its stand, the view LOOKS toward it: the engine\'s frame from him to the view\'s x, grown over VIEW_LOOK.ease, and let go when he leaves', () => onToy(() => {
  const st = buildThreadFixtureStage(threadFixtureLevel(VIEW_TOY), 'normal') as unknown as GeneratedStage;
  const v = st.views![0], at = v.at!;
  const piece = VIEW_PIECE.start(st, {} as never)!;
  const asked: Array<{ x0: number; x1: number }> = [];
  const player = { x: at.x, y: at.floor, grounded: true };
  const host = { player, frame: (b: { x0: number; x1: number }) => asked.push(b) } as never;
  const dt = 1 / 30;
  // (walking up, far back: no look)
  player.x = at.x - VIEW_LOOK.reach - 50;
  for (let i = 0; i < 30; i++) piece.step(dt, host);
  assert.equal(asked.length, 0, 'away from its stand: nothing asked');
  // (at its stand: a box from him toward the view, growing a little a frame, reaching the view's x)
  player.x = at.x;
  let last = -Infinity, most = 0;
  for (let i = 0; i < Math.ceil(VIEW_LOOK.ease / dt) + 5; i++) {
    piece.step(dt, host);
    const b = asked[asked.length - 1];
    assert.ok(b.x0 <= player.x - 30 && b.x1 >= player.x + 30, 'he is in the box');
    if (Number.isFinite(last)) most = Math.max(most, b.x1 - last);
    last = b.x1;
  }
  assert.ok(Math.abs(last - v.x) < 1e-6, `the box reaches the view's x (${last} vs ${v.x})`);
  assert.ok(most <= 40, `its far end moves at most ${most.toFixed(1)} px a frame (no jump over 40)`);
  // (in the air there: the look holds its last place and eases back; walked away: it eases back and stops asking)
  player.x = at.x - VIEW_LOOK.reach - 50;
  const n = asked.length;
  for (let i = 0; i < Math.ceil(VIEW_LOOK.ease / dt) + 5; i++) piece.step(dt, host);
  const back = asked.slice(n);
  assert.ok(back.length > 10 && back.every((b, i) => i === 0 || b.x1 <= back[i - 1].x1 + 1e-9), 'it eases back');
  const after = asked.length;
  piece.step(dt, host);
  assert.equal(asked.length, after, 'and then asks nothing');
}));
