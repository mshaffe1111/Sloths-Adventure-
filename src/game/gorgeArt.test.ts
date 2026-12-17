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
//    band is drawn exactly as before. The band's strength, column by column, from what it draws (each draw's x span and its alpha):
const bandDraws = (row: GorgeRow, worldW: number, view: { x: number; y: number; w: number; h: number }) => {
  const draws: Array<{ k: string; x0: number; x1: number; a: number; args: number[] }> = [];
  let alpha = 1;
  const ctx = {
    get globalAlpha() { return alpha; }, set globalAlpha(v: number) { alpha = v; },
    fillStyle: '', save() {}, restore() {}, translate() {}, scale() {},
    fillRect(x: number, y: number, w: number, h: number) { draws.push({ k: 'fill', x0: x, x1: x + w, a: alpha, args: [x, y, w, h] }); },
    drawImage(...a: unknown[]) { const n = a.slice(1) as number[]; draws.push({ k: 'band', x0: n[4], x1: n[4] + n[6], a: alpha, args: n }); },
  } as unknown as CanvasRenderingContext2D;
  const st = { gorge: row, config: { levelWidth: worldW } } as unknown as GeneratedStage;
  const piece = GORGE_PIECE.start(st, {} as never)!;
  piece.draw!(ctx, 'front', { view: { ...view, zoom: 1 } } as never);
  return draws;
};
/** the strength of each kind of draw (the band's picture, its white fill) at world column x: the summed alpha of what covers it */
const strength = (draws: ReturnType<typeof bandDraws>, k: string, x: number) => draws.filter((d) => d.k === k && x >= d.x0 && x < d.x1).reduce((s, d) => s + d.a, 0);
const withMist = <R>(f: () => R): R => {
  setGorgeArtForTest('mist', { naturalWidth: 2200, naturalHeight: 640 } as never, { y: 200, colour: '#ffffff' });
  try { return f(); } finally { setGorgeArtForTest(null, null); }
};

test("a mist band's end in open air is soft: no column at full strength beside a clear one; it fades in over MIST_END.w (4-8's end, ENG-48G)", () => withMist(() => {
  const W = 4000, row: GorgeRow = { faces: [], lips: [], mists: [{ x0: 1300, x1: W, top: 700, bottom: 1200 }] };
  assert.ok(mistEndOpen(row, 1300, W) && !mistEndOpen(row, W, W), 'its left end is open air; its right is the world\'s side');
  const draws = bandDraws(row, W, { x: 900, y: 400, w: 1169, h: 540 });
  for (const k of ['band', 'fill']) {
    let was = strength(draws, k, 1299);
    assert.equal(was, 0, `${k}: nothing left of its end`);
    let most = 0;
    for (let x = 1300; x < 1300 + MIST_END.w + 40; x++) {
      const now = strength(draws, k, x);
      most = Math.max(most, now - was);
      was = now;
    }
    assert.ok(most <= 0.11, `${k}: its strength rises at most ${most.toFixed(3)} from one column to the next (a straight cut is 1)`);
    assert.ok(Math.abs(strength(draws, k, 1300 + MIST_END.w + 1) - 1) < 1e-9, `${k}: whole past the fade`);
    assert.ok(strength(draws, k, 1300) <= 0.1, `${k}: barely there at its very end`);
  }
}));

test("a mist band's end under a painted lip or face, or at the world's side, is drawn as before: the same draws (4-1's, ENG-48G)", () => withMist(() => {
  for (const s of ['normal', 'easy'] as const) {
    for (const st of [layDirect(threadFixtureLevel(CLAW_TOY), clawToyLayout(s), s), layDirect(threadFixtureLevel(PANEL_TOY), panelToyLayout(s), s)]) {
      const g = st.gorge!, W = st.config.levelWidth;
      for (const m of g.mists) assert.ok(!mistEndOpen(g, m.x0, W) && !mistEndOpen(g, m.x1, W), `${s}: its band ${m.x0}..${m.x1} has no open end`);
      const v = { x: 300, y: g.mists[0].top - 300, w: 1169, h: 540 };
      const draws = bandDraws(g, W, v);
      assert.ok(draws.length && draws.every((d) => d.a === 1), `${s}: every draw at full strength`);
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
