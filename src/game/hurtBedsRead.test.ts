// THE DANGER READ (ENG-THORN-h, R-165.604): a wall-less hurt bed is baked with its read. Normal's thorns: the brambles lifted (w1Pits.ts
// THORN_LIFT, as World 1's are) and a pale rim on their top-facing edges (THORN_RIM); Easy's moss: lifted to a fresh green and given a soft
// sheen (MOSS_SHEEN). All of it once, in the bake: a later frame makes no canvas and draws one image per bed (PERFORMANCE-RULES §1).
// The canvas here is a recorder (node has none): it logs each drawImage with the composite, alpha and filter it was drawn under.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawHurtBeds, MOSS_SHEEN, THORN_RIM, THORN_TIP } from './hurtBeds.ts';
import { THORN_LIFT } from './w1Pits.ts';
import type { Platform } from './types.ts';

type Draw = { gco: string; alpha: number; filter: string };
const log: { draws: Draw[]; canvases: number } = { draws: [], canvases: 0 };
const noop = () => undefined;
function recorder(): CanvasRenderingContext2D {
  const st = { globalCompositeOperation: 'source-over', globalAlpha: 1, filter: 'none', fillStyle: '' as unknown };
  const stack: Array<typeof st> = [];
  const k: Record<string, unknown> = {
    drawImage: () => void log.draws.push({ gco: st.globalCompositeOperation, alpha: st.globalAlpha, filter: st.filter }),
    createLinearGradient: () => ({ addColorStop: noop }),
    save: () => void stack.push({ ...st }),
    restore: () => void Object.assign(st, stack.pop() ?? {}),
  };
  return new Proxy(k, {
    get: (t, p: string) => (p in t ? t[p] : p in st ? st[p as keyof typeof st] : noop),
    set: (t, p: string, v) => ((p in st ? ((st as Record<string, unknown>)[p] = v) : (t[p] = v)), true),
  }) as unknown as CanvasRenderingContext2D;
}
class FakeImage { src = ''; complete = true; naturalWidth = 400; width = 400; height = 160; }
const g = globalThis as Record<string, unknown>;
g.Image = FakeImage;
g.document = { createElement: () => { log.canvases++; const ctx = recorder(); return { width: 0, height: 0, getContext: () => ctx }; } };

const shelf = (art: string): Platform[] => [
  { x: 1000, y: 600, width: 154, height: 24, type: 'solid', pit: 'hurt', floorArt: art } as Platform,
  { x: 900, y: 600, width: 100, height: 24, type: 'solid' } as Platform,
  { x: 1154, y: 600, width: 100, height: 24, type: 'solid' } as Platform,
];
const frame = (pf: Platform[]) => { log.draws = []; const c0 = log.canvases; const drew = drawHurtBeds(recorder(), pf, { x0: 800, x1: 1400 }); return { drew, draws: log.draws.slice(), made: log.canvases - c0 }; };

test("the danger read: Normal's thorn shelf is baked lifted with a pale rim on its spines; a later frame makes nothing and draws one image", () => {
  const pf = shelf('w3-thorn');
  const first = frame(pf);
  assert.ok(first.drew, 'the thorn shelf is drawn');
  assert.ok(first.draws.some((d) => d.filter === THORN_LIFT), `the brambles are lifted (${THORN_LIFT}) as World 1's are`);
  assert.ok(first.draws.some((d) => d.gco === 'source-atop' && d.alpha === THORN_RIM.alpha), 'THORN_RIM: a pale rim laid on the brambles (source-atop) in the bake');
  // (THORN_TIP, the lead's ruling on box 8: a warm red-brown accent toward the spine tips, laid in the bake UNDER the pale rim)
  const tip = first.draws.findIndex((d) => d.gco === 'source-atop' && d.alpha === THORN_TIP.alpha), rim = first.draws.findIndex((d) => d.gco === 'source-atop' && d.alpha === THORN_RIM.alpha);
  assert.ok(tip >= 0, 'THORN_TIP: a warm red-brown accent laid on the spines (source-atop) in the bake');
  assert.ok(tip < rim, 'the warm accent lies under the pale rim (laid first)');
  assert.ok(THORN_TIP.dy > THORN_RIM.dy, 'the accent reaches deeper down the spine than the rim');
  const next = frame(pf);
  assert.equal(next.made, 0, 'no canvas made after the bake');
  assert.equal(next.draws.length, 1, 'one image a bed a frame');
});

test("the danger read: Easy's moss shelf is baked lifted to a fresh green with a soft sheen, never the thorns' rim", () => {
  const pf = shelf('w3-moss');
  const first = frame(pf);
  assert.ok(first.drew, 'the moss shelf is drawn');
  assert.ok(first.draws.some((d) => d.filter === MOSS_SHEEN.lift), `the moss is lifted (${MOSS_SHEEN.lift})`);
  assert.ok(first.draws.some((d) => d.gco === 'source-atop' && d.alpha === MOSS_SHEEN.alpha), 'MOSS_SHEEN: a soft sheen laid on the moss in the bake');
  assert.ok(!first.draws.some((d) => d.gco === 'source-atop' && d.alpha === THORN_RIM.alpha), "the moss never carries the thorns' rim");
  assert.ok(!first.draws.some((d) => d.gco === 'source-atop' && d.alpha === THORN_TIP.alpha), "the moss never carries the thorns' warm accent");
  const next = frame(pf);
  assert.equal(next.made, 0, 'no canvas made after the bake');
  assert.equal(next.draws.length, 1, 'one image a bed a frame');
});

test("World 1's pits never reach this painter: a hurt floor naming no art, between two banks, draws nothing and bakes nothing (w1Pits.ts draws it)", () => {
  const pf = [
    { x: 800, y: 400, width: 200, height: 400, type: 'solid' } as Platform,
    { x: 1000, y: 700, width: 160, height: 24, type: 'solid', pit: 'hurt' } as Platform,
    { x: 1160, y: 400, width: 200, height: 400, type: 'solid' } as Platform,
  ];
  const f = frame(pf);
  assert.equal(f.drew, false, 'nothing drawn');
  assert.equal(f.draws.length, 0, 'no image drawn');
  assert.equal(f.made, 0, 'no canvas made');
});
