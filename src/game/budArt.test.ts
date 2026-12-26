/**
 * 4-3's PAINTED PATIENCE PIECES (ENG-43A-art; budArt.ts, w4Play.ts drawBud; the lead's cut reference/art/hf43/cut and its sizes.json):
 *   - every piece is in the art inventory (src/game/art/inventory, from the catalog rows w4-43#*), its file in the build, its picture 2x its
 *     world size, sized against Pokey (pokey_scale = its drawn height / his 89.1, inside its layer's range);
 *   - no code stand-in is left for 4-3 (all eight painted, the open buds by spec-43e): each spot cross-fades its closed picture to its open
 *     one as it opens, never see-through on the way; w4Play.ts drawBud, drawn on a recording canvas, draws every state from its pictures
 *     and no code shape at all: the pad he rides is painted too (spec-43p), the spot's width + 20 wide, his walk line 12 under its top;
 *   - World 4's keepsake is the knotted half ribbon, its pickup and its card in the build (World 9's thread keeps the first ribbon);
 *   - a stage that holds a bud asks for the paintings before its first frame (stageManifest.ts 'w4-43', stagePreload.ts); one without never does;
 *   - the great bud holding the shrine shut is drawn over the shrine's door (W4Play.drawOverShrine, after the door), never behind it; open,
 *     it gives way to the shrine's light.
 */
import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BUD_ART, PAD_OVER, PAD_WALK, budFade, budLook, type BudPiece } from './budArt.ts';
import { newPatience, type PatienceSpot } from './patience.ts';
import { FIND_BY_ID } from './finds.ts';
import { drawBud, W4Play } from './w4Play.ts';
import { builtStageKeys } from './stageManifest.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';

const inv = (f: string) => JSON.parse(fs.readFileSync(new URL(`./art/inventory/${f}.json`, import.meta.url), 'utf8')) as { cols: string[]; rows: unknown[][]; pokey_units: number };
const rowsOf = (f: string) => { const j = inv(f); return new Map(j.rows.map((r) => [r[0] as string, Object.fromEntries(j.cols.map((c, i) => [c, r[i]])) as Record<string, unknown>])); };
/** a webp's pixel size, from its VP8X / VP8 / VP8L header */
function webpSize(file: string): { w: number; h: number } {
  const b = fs.readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

test('every painted piece is in the inventory, its file in the build at 2x its world size, sized against Pokey', () => {
  const w4 = rowsOf('w4');
  const pu = inv('w4').pokey_units;
  for (const [k, a] of Object.entries(BUD_ART) as Array<[BudPiece, (typeof BUD_ART)[BudPiece]]>) {
    const r = w4.get(a.inv);
    assert.ok(r, `${a.inv} is in World 4's inventory`);
    assert.equal(r!.file, `src/assets/w4-43/${a.file}`, `${k}: its file`);
    assert.ok(fs.existsSync(r!.file as string), `${k}: ${r!.file} is in the build`);
    const px = webpSize(r!.file as string);
    assert.deepEqual([px.w, px.h, r!.w, r!.h], [2 * a.w, 2 * a.h, 2 * a.w, 2 * a.h], `${k}: the picture is 2x its world size`);
    assert.ok(Math.abs((r!.pokey_scale as number) - a.h / pu) <= 0.01, `${k}: pokey_scale ${r!.pokey_scale} is its drawn ${a.h} over Pokey's ${pu}`);
    // (the pad is a platform he stands on, its walk line 2x PAD_WALK down the file; the rest stand behind and beside him)
    assert.equal(r!.layer, k === 'pad' ? 'platform' : 'decor near');
    if (k === 'pad') assert.deepEqual([r!.walk_y, r!.walk_x0 !== null, r!.walk_x1 !== null], [2 * PAD_WALK, true, true], 'the pad: its walk line measured');
    // (the stalk is stretched to the lift: no verdict on its scale; every other piece is inside its layer's range)
    assert.equal(r!.scale_ok, k === 'budStalk' ? null : true, `${k}: scale_ok`);
  }
});

test('every spot cross-fades its closed painting to its open one as it opens, never see-through on the way; no stand-in is left', () => {
  const spot = (o: Partial<PatienceSpot>): PatienceSpot => ({ kind: 'bud', x0: 0, x1: 120, y: 900, fill: 2, platformId: 1, ...o });
  const st = (level: number, lift = 0) => ({ ...newPatience(), level, lift });
  const bud = spot({ rise: 240 });
  assert.deepEqual(budLook(bud, st(0)), { closed: 'budClosed', open: 'budOpen', fade: 0, at: 'pad', sway: 0.035, blend: 'over', stalk: false });
  assert.deepEqual(budLook(bud, st(1, 80)), { closed: 'budClosed', open: 'budOpen', fade: 1, at: 'pad', sway: 0.035, blend: 'over', stalk: true }, 'lifting: its stalk is painted');
  const great = spot({ exit: true, look: 'great', say: 'x' });
  assert.deepEqual(budLook(great, st(0.5)), { closed: 'greatClosed', open: 'greatOpen', fade: 0.5, at: 'far', sway: 0.015, blend: 'over', stalk: false });
  const leaf = spot({ look: 'leaf', say: 'x' });
  assert.deepEqual(budLook(leaf, st(0.4)), { closed: 'leafClosed', open: 'leafOpen', fade: 0.4, at: 'beside', sway: 0.025, blend: 'swap', stalk: false });
  // (the open one comes in over the closed one in the first half, the closed one goes out under it in the second: both whole at the middle)
  assert.deepEqual([0, 0.25, 0.5, 0.75, 1].map((f) => budFade(f)), [{ closed: 1, open: 0 }, { closed: 1, open: 0.5 }, { closed: 1, open: 1 }, { closed: 0.5, open: 1 }, { closed: 0, open: 1 }]);
  // (the leaf's two shapes swap across the middle 30%: never two whole leaves at once)
  const swap = [0, 0.35, 0.5, 0.65, 1].map((f) => budFade(f, 'swap')).map((a) => ({ closed: +a.closed.toFixed(3), open: +a.open.toFixed(3) }));
  assert.deepEqual(swap, [{ closed: 1, open: 0 }, { closed: 1, open: 0 }, { closed: 0.5, open: 0.5 }, { closed: 0, open: 1 }, { closed: 0, open: 1 }]);
  for (const k of Object.keys(BUD_ART) as BudPiece[]) assert.ok(BUD_ART[k].foot > 0 && BUD_ART[k].foot < 2 * BUD_ART[k].w, `${k}: its foot is on its picture`);
  // (closed and open cut at the same scale on the same foot: the lead's spec-43e, measured on the cuts)
  assert.equal(BUD_ART.budOpen.foot, BUD_ART.budClosed.foot, 'the bud: open and closed stand on the same foot');
});

test("World 4's keepsake is the knotted half ribbon: its pickup and its card in the build and the inventory; World 9's thread keeps the first", () => {
  assert.equal(FIND_BY_ID.w4_keepsake.icon, 'ribbon-knot');
  const cast = rowsOf('cast');
  for (const [id, file, w, h] of [['w4-43#ribbon-knot', 'src/assets/pickups/ribbon-knot.webp', 108, 96], ['w4-43#ribbon-knot-card', 'src/assets/items/ribbon-knot.webp', 534, 450]] as const) {
    const r = cast.get(id);
    assert.ok(r && r.file === file && fs.existsSync(file), `${id} in the inventory and the build`);
    assert.deepEqual(webpSize(file), { w, h }, `${id}: its picture`);
  }
  assert.ok(fs.existsSync('src/assets/pickups/ribbon.webp') && fs.existsSync('src/assets/items/ribbon.webp'), 'the first ribbon stays');
});

test('drawBud draws every state from its pictures, closed, cross-fading and open, the pad he rides too, and no code shape at all', () => {
  // (pictures that load at once, and a canvas that writes down what it is asked to draw)
  class Img { onload: (() => void) | null = null; decoding = ''; private u = ''; get src() { return this.u; } set src(v: string) { this.u = v; this.onload?.(); } }
  (globalThis as { Image?: unknown }).Image = Img;
  let calls: string[] = [];
  let padAt: number[] = [];
  /** the alpha each picture was drawn at (save and restore keep it, as a canvas does) */
  let alphaOf: Record<string, number> = {};
  const kept: number[] = [];
  const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
    get: (o, k) => (k in o ? o[k as string] : (...a: unknown[]) => {
      if (k === 'save') kept.push(o.globalAlpha as number);
      if (k === 'restore') o.globalAlpha = kept.pop() ?? 1;
      const pic = k === 'drawImage' ? String((a[0] as Img).src).split('/').pop() : '';
      if (pic === 'pad.webp') padAt = (a.slice(1) as number[]).map((n) => +n.toFixed(2));
      if (pic) alphaOf[pic] = +(o.globalAlpha as number).toFixed(3);
      calls.push(pic ? `pic:${pic}` : String(k));
    }),
    set: (o, k, v) => { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const run = (s: PatienceSpot, level: number, lift = 0, shade = false) => {
    calls = [];
    alphaOf = {};
    drawBud(ctx, s, { ...newPatience(), level, lift }, shade, 1.5);
    return { pics: calls.filter((c) => c.startsWith('pic:')).map((c) => c.slice(4)), shapes: calls.filter((c) => /^(ellipse|arc|lineTo|bezierCurveTo|quadraticCurveTo|rect|fillRect)$/.test(c)) };
  };
  const spot = (o: Partial<PatienceSpot>): PatienceSpot => ({ kind: 'bud', x0: 0, x1: 120, y: 900, fill: 2, platformId: 1, ...o });
  const bud = spot({ rise: 240 });
  assert.deepEqual(run(bud, 0), { pics: ['pad.webp', 'bud-closed.webp'], shapes: [] }, 'a closed bud: its painted pad, its picture on it, no code shape');
  // (the pad: the spot's width + 2 PAD_OVER wide about its middle, its height kept, his walk line PAD_WALK under its top)
  assert.deepEqual(padAt, [bud.x0 - PAD_OVER, bud.y - PAD_WALK, bud.x1 - bud.x0 + 2 * PAD_OVER, BUD_ART.pad.h], 'the pad: where he stands');
  assert.deepEqual(run(bud, 0.5, 0, true), { pics: ['pad.webp', 'bud-closed.webp', 'bud-open.webp'], shapes: [] }, 'in shade, half open: the two pictures');
  // (in shade the pad dims WITH its bud, the same amount: one plant in one light, the lead 12-15; out of it, neither is dimmed)
  assert.deepEqual([alphaOf['pad.webp'], alphaOf['bud-closed.webp']], [0.55, 0.55], 'in shade: the pad dimmed as its bud is');
  run(bud, 0.5);
  assert.deepEqual([alphaOf['pad.webp'], alphaOf['bud-closed.webp']], [1, 1], 'out of shade: neither dimmed');
  assert.deepEqual(run(bud, 1, 80), { pics: ['bud-stalk.webp', 'pad.webp', 'bud-open.webp'], shapes: [] }, 'open and lifted: the stalk, over it the pad, on it the open bud');
  assert.deepEqual(padAt[1], bud.y - 80 - PAD_WALK, 'lifted: the pad rides up with him, its walk line under his feet');
  const great = spot({ exit: true, look: 'great', say: 'x' });
  assert.deepEqual(run(great, 0), { pics: ['great-closed.webp'], shapes: [] }, 'the great bud closed: its picture alone');
  assert.deepEqual(run(great, 0.6), { pics: ['great-closed.webp', 'great-open.webp'], shapes: [] }, 'the great bud opening: the two pictures');
  assert.deepEqual(run(great, 1), { pics: ['great-open.webp'], shapes: [] }, 'the great bud open: its picture alone');
  const leaf = spot({ look: 'leaf', say: 'x' });
  assert.deepEqual(run(leaf, 0), { pics: ['leaf-closed.webp'], shapes: [] }, 'the leaf rolled: its picture alone');
  assert.deepEqual(run(leaf, 0.5), { pics: ['leaf-closed.webp', 'leaf-open.webp'], shapes: [] }, 'the leaf opening: the two pictures');
  assert.deepEqual(run(leaf, 1), { pics: ['leaf-open.webp'], shapes: [] }, 'the leaf open: its picture alone');
  delete (globalThis as { Image?: unknown }).Image;
});

test('a stage that holds a bud asks for the paintings before its first frame; a stage without one never loads them', async () => {
  const { start } = await import('./stagePreload.ts');
  const { BUD_URLS } = await import('./budArt.ts');
  const g = globalThis as { location?: unknown };
  const had = 'location' in g;
  g.location ??= { search: '' };
  try {
    setLayoutVariant(1);
    const st = generateStage(generateAllLevels().find((l) => l.id === '4-2')!, 'normal') as ReturnType<typeof generateStage> & { proto?: { w4?: object } };
    const withSpots = (patience: Array<{ kind: string }>) => ({ ...st, proto: { ...(st.proto ?? {}), w4: { ...(st.proto?.w4 ?? {}), patience } } }) as never;
    assert.ok(!builtStageKeys(st).includes('w4-43'), 'a stage with no bud does not load them');
    assert.ok(!builtStageKeys(withSpots([{ kind: 'frond' }])).includes('w4-43'), 'nor one with a frond alone');
    assert.ok(builtStageKeys(withSpots([{ kind: 'frond' }, { kind: 'bud' }])).includes('w4-43'), 'a stage with a bud (or a great bud, or the leaf) asks for them');
    assert.deepEqual(start(['w4-43']).filter((u) => BUD_URLS.includes(u)).length, Object.keys(BUD_ART).length, 'and the key starts every one of them');
  } finally {
    setLayoutVariant(null);
    if (!had) delete g.location;
  }
});

test("the great bud holding the shrine shut stands over its door, under Pokey, never behind it; open, it gives way to the shrine's light", () => {
  class Img { onload: (() => void) | null = null; decoding = ''; private u = ''; get src() { return this.u; } set src(v: string) { this.u = v; this.onload?.(); } }
  (globalThis as { Image?: unknown }).Image = Img;
  let calls: string[] = [];
  const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
    get: (o, k) => (k in o ? o[k as string] : (...a: unknown[]) => { if (k === 'drawImage') calls.push(String((a[0] as Img).src).split('/').pop()!); }),
    set: (o, k, v) => { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const great: PatienceSpot = { kind: 'bud', x0: 400, x1: 520, y: 900, fill: 2, platformId: 1, exit: true, look: 'great', say: 'x' };
  const w = new W4Play({ patience: [great] } as never, [], []);
  const back = () => { calls = []; w.drawBack(ctx, 1, { x0: 0, x1: 1200 }, [], []); return calls.filter((c) => c.startsWith('great')); };
  const over = (t = 1) => { calls = []; w.drawOverShrine(ctx, t); return calls; };
  assert.deepEqual([back(), over()], [[], ['great-closed.webp']], 'closed: over the door, not behind it');
  w.spot(0).level = 0.6;
  assert.deepEqual([back(), over()], [[], ['great-closed.webp', 'great-open.webp']], 'opening: still over the door');
  w.spot(0).level = 1;
  assert.deepEqual([back(), over(5)], [[], ['great-open.webp']], 'just open (the shrine opens with it): over the door still, never behind it');
  assert.deepEqual(over(5.5), ['great-open.webp'], 'giving way: never gone in a frame');
  assert.deepEqual([back(), over(6)], [[], []], "given way to the shrine's light: no petal left beside the door");
  assert.equal(w.exitShut(), null);
  delete (globalThis as { Image?: unknown }).Image;
});
