/**
 * 4-1's PAINTED GORGE (ENG-41A; gorgeArt.ts, pieces/gorgePiece.ts, direct/lay.ts Beat.face / Beat.lips / Beat.mist): each piece drawn at
 * the world size the lead's cut gives (reference/art/hf41/cut/sizes.json), its file in the build, the
 * builder's check refuses a piece outside the world (planted), and the toys lay it and the engine runs it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './headlessDom.ts';
import { GORGE_ART, MIST_DENSE, mistFootOf, setGorgeArtForTest } from './gorgeArt.ts';
import { gorgeFaults, layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLAW_TOY, clawToyLayout } from './direct/clawHarness.ts';
import { PANEL_TOY, panelToyLayout } from './direct/panelHarness.ts';
import { GORGE_PIECE, MIST_END, mistEndOpen, type GorgeRow } from './pieces/gorgePiece.ts';
import type { GeneratedStage } from './stageGenerator.ts';

test('each piece is drawn at the world size the cut gives, and its file is in the build', () => {
  const sizes = JSON.parse(fs.readFileSync(new URL('../../reference/art/hf41/cut/sizes.json', import.meta.url), 'utf8')) as Record<string, { world: [number, number] }>;
  const name: Record<keyof typeof GORGE_ART, string> = { face: 'gorge-face', lip: 'ledge-lip', mist: 'mist-band' };
  for (const [k, n] of Object.entries(name) as Array<[keyof typeof GORGE_ART, string]>) {
    assert.deepEqual([GORGE_ART[k].w, GORGE_ART[k].h], sizes[n].world, `${k}: ${n}'s world size`);
    assert.ok(fs.existsSync(new URL(`../assets/w4-41/${n}.webp`, import.meta.url)), `${n}.webp in src/assets/w4-41`);
  }
});

test('the check refuses a face, a lip or a mist outside the world (planted)', () => {
  const W = { width: 2000, height: 1000 };
  assert.deepEqual(gorgeFaults({ faces: [{ x0: 0, x1: 2000, top: 0, bottom: 1000 }], lips: [{ x: 100, y: 300 }], mists: [{ x0: 0, x1: 2000, top: 800, bottom: 1000 }] }, W), []);
  assert.match(gorgeFaults({ faces: [{ x0: 0, x1: 2400, top: 0, bottom: 1000 }], lips: [], mists: [] }, W).join(), /gorge face/);
  assert.match(gorgeFaults({ faces: [], lips: [{ x: 1500, y: 300 }], mists: [] }, W).join(), /ledge lip/);
  assert.match(gorgeFaults({ faces: [], lips: [{ x: 100, y: 300, w: 900 }], mists: [] }, W).join(), /never stretched/);
  assert.match(gorgeFaults({ faces: [], lips: [], mists: [{ x0: 0, x1: 2000, top: 1100, bottom: 1000 }] }, W).join(), /mist/);
  const bad = clawToyLayout('normal');
  bad.beats[0].face = { x0: 0, x1: 99999, top: 0 };
  assert.throws(() => layDirect(threadFixtureLevel(CLAW_TOY), bad, 'normal'), /gorge face/);
});

test('a lip\'s root end sits in rock at its height, never floating (planted)', () => {
  const W = { width: 3000, height: 1000 };
  const rock = [{ x: 0, y: 200, width: 400, height: 300, type: 'solid' }];
  // (its break at the right: the root end is its left, x 390, inside the rock; mirrored, its right end, x 1128, over nothing)
  assert.deepEqual(gorgeFaults({ faces: [], lips: [{ x: 390, y: 210 }], mists: [] }, W, rock), []);
  assert.match(gorgeFaults({ faces: [], lips: [{ x: 390, y: 210, flip: true }], mists: [] }, W, rock).join(), /root end \(x 1128\) floats/);
  assert.match(gorgeFaults({ faces: [], lips: [{ x: 600, y: 210 }], mists: [] }, W, rock).join(), /floats/, 'out in the air');
  assert.match(gorgeFaults({ faces: [], lips: [{ x: 390, y: 600 }], mists: [] }, W, rock).join(), /floats/, 'under the rock, not at its height');
  // and the level's own check: 4-82 without its cut ledge's rock does not lay
  const bad = clawToyLayout('normal');
  bad.beats[1].floors = bad.beats[1].floors!.slice(0, 2);
  assert.throws(() => layDirect(threadFixtureLevel(CLAW_TOY), bad, 'normal'), /root end .* floats/);
});

test('the toys lay the gorge, the lip just over the creep\'s root, and the engine runs it on its three layers', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(CLAW_TOY), clawToyLayout(s), s);
    const g = st.gorge!;
    assert.equal(g.faces.length, 1);
    assert.equal(g.mists.length, 1);
    const root = (st.ropes ?? []).find((r) => r.look === 'root')!;
    const lip = g.lips.find((l) => l.x < root.x0 + 100 && l.x + (l.w ?? GORGE_ART.lip.w) > root.x0 + 100)!;
    const under = lip.y + GORGE_ART.lip.h;
    assert.ok(g.lips.some((l) => l.flip && l.w), `${s}: the overhang drawn as a short lip, its break toward the rock`);
    assert.ok(under < root.y && root.y - under <= 12, `${s}: the lip's underside just over the root (${under} vs ${root.y})`);
    const piece = GORGE_PIECE.start(st, {} as never)!;
    assert.deepEqual([...piece.layers], ['under', 'world', 'front']);
    const p2 = layDirect(threadFixtureLevel(PANEL_TOY), panelToyLayout(s), s);
    assert.ok(p2.gorge?.faces.length && p2.gorge.mists.length);
  }
});

test("the mist's foot is read from its picture: its body's last dense row and that row's own white (ENG-W4 1b; the drawn check is tools/inspect/mistFoot.mjs)", () => {
  // (a band 4 wide and 10 tall: clear rows, a fade in, a dense body of rows 3-6 greying to its foot, a fade out under it)
  const w = 4, h = 10, alpha = [0, 0, 120, 255, 255, 255, 255, 140, 40, 0], grey = [255, 255, 250, 245, 240, 230, 216, 230, 250, 255];
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px.set([grey[y], grey[y] + 0, Math.min(255, grey[y] + 12), alpha[y]], (y * w + x) * 4);
  const foot = mistFootOf(px, w, h, 320)!;
  assert.equal(foot.y, (7 * 320) / 10, 'the fill starts under row 6, the body\'s last dense row, drawn 320 tall');
  assert.equal(foot.colour, '#d8d8e4', 'in row 6\'s own colour');
  // (a single dense row far from the body is not the body: the longest run of dense rows is)
  const lone = new Uint8ClampedArray(px);
  for (let x = 0; x < w; x++) lone[(9 * w + x) * 4 + 3] = 255;
  assert.equal(mistFootOf(lone, w, h, 320)!.y, (7 * 320) / 10);
  // (dense is MIST_DENSE of opaque: a row just under it is not dense)
  const thin = new Uint8ClampedArray(px);
  for (let x = 0; x < w; x++) thin[(6 * w + x) * 4 + 3] = Math.floor(MIST_DENSE * 255) - 1;
  assert.equal(mistFootOf(thin, w, h, 320)!.y, (6 * 320) / 10);
  assert.equal(mistFootOf(new Uint8ClampedArray(w * h * 4), w, h, 320), null, 'no dense row: no fill');
});

// ── ENG-48G: a mist band's end in OPEN AIR is soft (4-8's end began with a straight vertical cut); under a painted face or lip (4-1) the
//    band is drawn exactly as before. What the band draws (each draw's world x span, and its source), with a recording canvas for the
//    soft end's faded pieces (made once each):
type Made = { w: number; h: number; ops: Array<[string, unknown, ...number[]]>; grads: Array<{ at: number[]; stops: Array<[number, number]> }> };
const bandDraws = (row: GorgeRow, worldW: number, view: { x: number; y: number; w: number; h: number }, frames = 1) => {
  const draws: Array<{ k: string; x0: number; x1: number; src: unknown; args: number[] }> = [];
  const ctx = {
    globalAlpha: 1, fillStyle: '', save() {}, restore() {}, translate() {}, scale() {},
    fillRect(x: number, y: number, w: number, h: number) { draws.push({ k: 'fill', x0: x, x1: x + w, src: null, args: [x, y, w, h] }); },
    drawImage(src: unknown, ...a: number[]) { const n = a.length === 4 ? [0, 0, 0, 0, ...a] : a; draws.push({ k: 'img', x0: n[4], x1: n[4] + n[6], src, args: a }); },
  } as unknown as CanvasRenderingContext2D;
  const made: Made[] = [];
  const doc = globalThis.document as unknown as { createElement: unknown };
  const was = doc.createElement;
  doc.createElement = () => {
    const m: Made = { w: 0, h: 0, ops: [], grads: [] };
    made.push(m);
    let op = 'source-over';
    const g = {
      set globalCompositeOperation(v: string) { op = v; }, get globalCompositeOperation() { return op; },
      fillStyle: '' as unknown, scale() {}, translate() {}, setTransform() {},
      createLinearGradient: (...at: number[]) => { const gr = { at, stops: [] as Array<[number, number]>, addColorStop(t: number, c: string) { gr.stops.push([t, Number(/,\s*([\d.]+)\)$/.exec(c)![1])]); } }; m.grads.push(gr); return gr; },
      fillRect(...r: number[]) { m.ops.push(['fill', op, ...r]); },
      drawImage(...a: unknown[]) { m.ops.push(['img', op, ...(a.slice(1) as number[])]); },
    };
    return { set width(v: number) { m.w = v; }, get width() { return m.w; }, set height(v: number) { m.h = v; }, get height() { return m.h; }, getContext: () => g };
  };
  try {
    const st = { gorge: row, config: { levelWidth: worldW } } as unknown as GeneratedStage;
    const piece = GORGE_PIECE.start(st, {} as never)!;
    for (let i = 0; i < frames; i++) { draws.length = 0; piece.draw!(ctx, 'front', { view: { ...view, zoom: 1 } } as never); }
  } finally { doc.createElement = was; }
  return { draws, made };
};
const withMist = <R>(f: () => R): R => {
  setGorgeArtForTest('mist', { naturalWidth: 2200, naturalHeight: 640 } as never, { y: 200, colour: '#ffffff' });
  try { return f(); } finally { setGorgeArtForTest(null, null); }
};

test("a mist band's end in open air is soft: its end tile and its white fade in from clear over MIST_END.w, made once, never a straight cut (4-8's end, ENG-48G)", () => withMist(() => {
  const W = 4000, x0 = 1300, F = MIST_END.w, M = GORGE_ART.mist, row: GorgeRow = { faces: [], lips: [], mists: [{ x0, x1: W, top: 700, bottom: 1200 }] };
  assert.ok(mistEndOpen(row, x0, W) && !mistEndOpen(row, W, W), 'its left end is open air; its right is the world\'s side');
  const { draws, made } = bandDraws(row, W, { x: 900, y: 400, w: 2400, h: 540 }, 3);
  assert.equal(made.length, 2, 'two faded pieces (its first tile, its white), made once over three frames');
  const isMade = (d: { src: unknown }) => !!d.src && typeof (d.src as { getContext?: unknown }).getContext === 'function';
  // (its band: tile 0 from its faded copy, in the band's own tile (no new edge), the next tiles from the picture)
  const tiles = draws.filter((d) => d.k === 'img' && d.args.length === 8);
  assert.ok(tiles.length >= 2, 'its tiles in view');
  assert.ok(isMade(tiles[0]) && tiles[0].x0 === x0 && tiles[0].x1 === x0 + M.w, 'tile 0 from its faded copy, at the tile\'s own place');
  assert.ok(tiles.slice(1).every((d) => !isMade(d) && (d.x0 - x0) % M.w === 0), 'the rest from the picture, at their own places');
  // (its white: a faded piece over its end, and the plain white from MIST_END.under px under the piece's inner end)
  const fills = draws.filter((d) => d.k === 'fill');
  const piece = draws.find((d) => isMade(d) && d.args.length === 4)!;
  assert.deepEqual([piece.x0, piece.x1], [x0, x0 + F], 'its white faded over x0 .. x0 + MIST_END.w');
  assert.ok(fills.length && fills.every((d) => d.x0 >= x0 + F - MIST_END.under - 1e-9) && MIST_END.under <= 4, `the plain white starts under the piece's inner end (${fills.map((d) => d.x0)})`);
  for (const m of made) {
    const cut = m.ops.find((o) => o[0] === 'fill' && o[1] === 'destination-out');
    assert.ok(cut, 'each piece is faded (destination-out)');
    const gr = m.grads[m.grads.length - 1];
    const r = m.h === 1 ? 1 : 2200 / M.w;
    assert.deepEqual([gr.at[0], gr.at[2]], [0, F * r], 'its fade runs from its open (left) end MIST_END.w in');
    const a = gr.stops.map(([, v]) => v);
    assert.deepEqual([a[0], a[a.length - 1]], [1, 0], 'all cleared at the open end, none MIST_END.w in');
    for (let i = 1; i < a.length; i++) assert.ok(a[i] <= a[i - 1] && a[i - 1] - a[i] <= 0.5, 'a ramp, never a step');
  }
}));

test("a mist band's end under a painted lip or face, or at the world's side, is drawn as before: the same draws (4-1's, ENG-48G)", () => withMist(() => {
  for (const s of ['normal', 'easy'] as const) {
    for (const st of [layDirect(threadFixtureLevel(CLAW_TOY), clawToyLayout(s), s), layDirect(threadFixtureLevel(PANEL_TOY), panelToyLayout(s), s)]) {
      const g = st.gorge!, W = st.config.levelWidth;
      for (const m of g.mists) assert.ok(!mistEndOpen(g, m.x0, W) && !mistEndOpen(g, m.x1, W), `${s}: its band ${m.x0}..${m.x1} has no open end`);
      const v = { x: 300, y: g.mists[0].top - 300, w: 1169, h: 540 };
      const { draws, made } = bandDraws(g, W, v);
      assert.equal(made.length, 0, `${s}: no faded piece made`);
      // (the draws the band made before ENG-48G, for the same view: its fill, then its tiles from x0, each whole but the last)
      const want: number[][] = [], M = GORGE_ART.mist, vx1 = v.x + v.w, vy1 = v.y + v.h;
      for (const m of g.mists) {
        const fy = m.top + 200;
        if (fy < Math.min(m.bottom, vy1)) want.push([Math.max(m.x0, v.x), Math.max(fy, v.y), Math.min(m.x1, vx1) - Math.max(m.x0, v.x), Math.min(m.bottom, vy1) - Math.max(fy, v.y)]);
        for (let i = Math.floor((Math.max(m.x0, v.x) - m.x0) / M.w); m.x0 + i * M.w < Math.min(m.x1, vx1); i++) {
          const tx = m.x0 + i * M.w, w = Math.min(M.w, m.x1 - tx);
          want.push([0, 0, (2200 * w) / M.w, 640, tx, m.top, w, M.h]);
        }
      }
      assert.deepEqual(draws.map((d) => d.args), want, `${s}: the same draws as before`);
    }
  }
  // (a band that starts under a lip: closed there; one face's edge: closed there)
  const L = GORGE_ART.lip.w;
  assert.ok(!mistEndOpen({ faces: [], lips: [{ x: 1000, y: 600 }], mists: [] }, 1000 + L / 2, 5000), 'under a lip');
  assert.ok(!mistEndOpen({ faces: [{ x0: 0, x1: 1300, top: 0, bottom: 900 }], lips: [], mists: [] }, 1300, 5000), "at a face's edge");
  assert.ok(mistEndOpen({ faces: [{ x0: 0, x1: 1300, top: 0, bottom: 900 }], lips: [], mists: [] }, 1400, 5000), 'past it: open air');
}));
