// ENG-SHELF (the lead, 12-14/12-15: World 4's thin shelves read as a placeholder, the kit's flat blue-grey plank). A world whose shelves
// are cut from its own ground sheet (lipShelf.ts LIP_SHELF_WORLDS) draws every thin shelf from that sheet: the lip strips along it and
// the bank end's top corner at each end, over a body of the bank's own soil, baked once a piece and drawn with ONE drawImage a frame.
// A world without it keeps its kit's painted branch. Read by BEHAVIOUR: every picture drawn into the scene is recorded, and so is every
// offscreen canvas the painter bakes, so a draw is traced back to the sheet it came from.
// RED on 5008aae64 (World 4's shelf drawn from the kit sheet's `branch` frame), GREEN on the fix.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { GROUND_FRAMES } from './groundAtlasData.ts';

interface Op { op: string; args: unknown[] }

test('a World 4 thin shelf is drawn from the World 4 ground sheet (lip, bank end, soil), one drawImage a frame; a World 1 one is not', async () => {
  const G = globalThis as unknown as Record<string, unknown>;
  const wasImage = G.Image;
  const doc = G.document as Record<string, unknown>;
  const wasCreate = doc.createElement;
  // (every sheet the game asks for is a stub that loads at once and keeps its address)
  G.Image = class {
    onload: (() => void) | null = null;
    width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
    src = '';
    decode() { return Promise.resolve(); }
    constructor() { setTimeout(() => this.onload?.(), 0); }
  };
  const bakes = new Map<object, Op[]>();
  doc.createElement = () => {
    const ops: Op[] = [];
    const c2 = new Proxy({} as Record<string, unknown>, {
      get: (_t, k) => k === 'createLinearGradient' || k === 'createPattern' ? () => ({ addColorStop: () => {} }) : (...a: unknown[]) => void ops.push({ op: String(k), args: a }),
      set: () => true,
    });
    const cv = { width: 0, height: 0, style: {}, getContext: () => c2 };
    bakes.set(cv, ops);
    return cv;
  };
  /** the sheets a picture comes from: an image's own address, or, for a baked canvas, every sheet drawn into it (followed down) */
  const sources = (img: unknown, seen = new Set<unknown>()): string[] => {
    if (seen.has(img)) return [];
    seen.add(img);
    const ops = bakes.get(img as object);
    if (!ops) return [String((img as { src?: string }).src ?? '?')];
    return ops.filter((o) => o.op === 'drawImage').flatMap((o) => sources(o.args[0], seen));
  };
  const scene = () => {
    const calls: unknown[][] = [];
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (_t, k) => (k === 'drawImage' ? (...a: unknown[]) => void calls.push(a) : () => {}),
      set: () => true,
    });
    return { ctx, calls };
  };
  const misses: string[] = [];
  try {
    const { drawBranchArt, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    // (a long shelf, a short one under two end corners' width, World 4's 75-118 px pieces, and one whose painted end is cut)
    const pieces = [
      { id: 33, x: 10125, y: 7808, width: 478, height: 24, style: 'branch', type: 'solid' },
      { id: 7, x: 2210, y: 3040, width: 84, height: 24, style: 'branch', type: 'solid' },
      { id: 12, x: 5000, y: 2400, width: 220, height: 24, style: 'branch', type: 'solid', drawX1: 5150 },
    ];
    for (const w of [4, 1]) {
      setKitWorld(w);
      for (let i = 0; i < 80 && !(protoArtReady() && (w === 1 || warmGround(w))); i++) await new Promise((r) => setTimeout(r, 5));
      assert.ok(protoArtReady(), `World ${w}: the stubbed sheets loaded`);
      for (const p of pieces) {
        const tag = `World ${w} shelf ${p.id} (${p.width} wide)`;
        const s1 = scene();
        (drawBranchArt as (...a: unknown[]) => boolean)(s1.ctx, p, 'whole', 0);
        const from = s1.calls.flatMap((c) => sources(c[0]));
        const ground = from.filter((u) => u.includes(`ground/w${w}.webp`));
        const kitBranch = s1.calls.some((c) => c.length === 9 && c[2] === (w === 1 ? undefined : KIT_FRAMES[w]?.branch.y) && /kits\/w\d+\.webp/.test(String((c[0] as { src?: string }).src)));
        if (w === 4) {
          if (!ground.length) misses.push(`${tag}: nothing drawn from the World 4 ground sheet (drawn from ${[...new Set(from.map((u) => u.split('/').pop()))].join(', ') || 'nothing'})`);
          if (kitBranch || from.some((u) => /kits\//.test(u))) misses.push(`${tag}: drawn from the kit sheet (the flat plank)`);
          if (s1.calls.length !== 1) misses.push(`${tag}: ${s1.calls.length} drawImage calls on the scene, not 1 (one baked sprite a shelf)`);
          // the bake holds the lip, the bank end and the soil: World 4's sheet frames, by their rects
          const g = GROUND_FRAMES[w];
          const bakeOps = s1.calls.flatMap((c) => bakes.get(c[0] as object) ?? []).filter((o) => o.op === 'drawImage');
          const fromRect = (f: { x: number; y: number }) => bakeOps.some((o) => o.args.length === 9 && Math.abs((o.args[1] as number) - f.x) < 8 && Math.abs((o.args[2] as number) - f.y) < 8);
          const fromEnd = bakeOps.some((o) => bakes.has(o.args[0] as object) || fromRect(g.end));
          if (!(g.lips ?? [g.lip]).some(fromRect)) misses.push(`${tag}: no lip strip in its sprite`);
          if (!fromEnd) misses.push(`${tag}: no bank end corner in its sprite`);
          if (!g.fills.some(fromRect)) misses.push(`${tag}: no soil body in its sprite`);
          // drawn again: the cached sprite, no new bake
          const before = bakes.size;
          const s2 = scene();
          (drawBranchArt as (...a: unknown[]) => boolean)(s2.ctx, p, 'whole', 0);
          if (bakes.size !== before) misses.push(`${tag}: baked again on its second frame (${bakes.size - before} new canvases)`);
          if (s2.calls.length !== 1 || s2.calls[0][0] !== s1.calls[0][0]) misses.push(`${tag}: second frame not the same one sprite`);
        } else {
          if (ground.length) misses.push(`${tag}: drawn from the ground sheet (World 1 keeps its kit's branch)`);
          if (!from.some((u) => /proto\/props-atlas\.webp/.test(u))) misses.push(`${tag}: not drawn from World 1's branch picture`);
        }
      }
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.deepEqual(misses, [], `${misses.length} misses:\n${misses.join('\n')}`);
});
