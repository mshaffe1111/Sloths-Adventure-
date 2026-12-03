// R-165.687 (ENG-PERCH-a): every kit's perch frame is drawn by its own footing in the inventory (src/game/art/inventory/*.json, the
// R-165.104 truth the engine reads): drawPerchArt (protoArt.ts) puts the frame's walk line on the piece's top (within 2 px) and its walk
// span over the piece's box, edge to edge. Read by BEHAVIOUR: the frame's drawImage call as drawn into a recording context, never the
// painter's numbers. RED on 1451a3bfa (fixed fractions 0.42 h / 0.2 w: World 3's walk line ~0.41 h above the floor), GREEN on the fix.
// The lead's ruling (A), 12-03 (ENG-PERCH-b): the frame is never drawn past its painted size (k <= 1) nor past its row's scale against
// Pokey (pokey_scale x pokey_units, R-165.107), whichever is smaller; the part of the box it cannot cover is the bough it is (the
// branch frame, drawBranchArt), drawn BEFORE the frame (behind its body). So the box is covered by the frame's walk span and the bough
// together, never air.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';

interface Foot { wy: number; x0: number; x1: number; w: number; h: number; id: string; maxH: number | null }
/** the inventory row of a kit's perch frame: the sheet it is cut from and its frame name */
function footing(file: string): Foot {
  for (const f of fs.readdirSync('src/game/art/inventory')) {
    const d = JSON.parse(fs.readFileSync(`src/game/art/inventory/${f}`, 'utf8')) as { cols: string[]; rows: unknown[][]; pokey_units: number };
    for (const r of d.rows) {
      const row = Object.fromEntries(d.cols.map((c, i) => [c, r[i]])) as Record<string, unknown>;
      if (row.file === file && String(row.frame ?? '').startsWith('perch') && typeof row.walk_y === 'number')
        return { wy: row.walk_y, x0: row.walk_x0 as number, x1: row.walk_x1 as number, w: row.w as number, h: row.h as number, id: String(row.id),
          maxH: typeof row.pokey_scale === 'number' ? row.pokey_scale * d.pokey_units : null };
    }
  }
  throw new Error(`no inventory row for the perch frame in ${file}`);
}

/** every world whose perch the painter can draw: World 1's (props-atlas) and each kit that has its own perch frame */
const WORLDS = [1, ...Object.keys(KIT_FRAMES).map(Number).filter((w) => w !== 1 && KIT_FRAMES[w]?.perch)];

/** boxes as the stages lay them (perchscan: 70-220 wide, the climb's top 26-90 px in from the left end) */
const BOXES = [
  { x: 0, w: 70, trunk: 44, y: 3186 },
  { x: 1165, w: 115, trunk: 1191, y: 2696 },
  { x: 1536, w: 164, trunk: 1562, y: 6161 },
  { x: 195, w: 220, trunk: 335, y: 5891 },
];

test('every kit perch frame is drawn by its inventory footing: walk line on the piece top (2 px), capped to its painted size and Pokey scale, the box covered by it and the bough behind it (R-165.687)', async () => {
  const G = globalThis as unknown as Record<string, unknown>;
  const wasImage = G.Image;
  G.Image = class {
    onload: (() => void) | null = null;
    width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
    src = '';
    decode() { return Promise.resolve(); }
    constructor() { setTimeout(() => this.onload?.(), 0); }
  };
  // (body rule c: the frame may reach the scene through its bake; every offscreen canvas records the sheet rects drawn into it)
  const doc = G.document as Record<string, unknown>;
  const wasCreate = doc.createElement;
  const baked = new Map<object, number[][]>();
  doc.createElement = () => {
    const into: number[][] = [];
    const c2 = new Proxy({} as Record<string, unknown>, {
      get: (_t, k) => (k === 'drawImage' ? (_img: unknown, ...a: number[]) => void into.push(a) : k === 'createLinearGradient' ? () => ({ addColorStop: () => {} }) : () => {}),
      set: () => true,
    });
    const cv = { width: 0, height: 0, style: {}, getContext: () => c2 };
    baked.set(cv, into);
    return cv;
  };
  const misses: string[] = [];
  try {
    const { drawPerchArt, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    for (const w of WORLDS) {
      setKitWorld(w);
      for (let i = 0; i < 50 && !protoArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
      assert.ok(protoArtReady(), `World ${w}: the stubbed sheets loaded`);
      const fr = w === 1 ? PROTO_FRAMES.perch : KIT_FRAMES[w].perch;
      const foot = footing(w === 1 ? 'src/assets/proto/props-atlas.webp' : `src/assets/kits/w${w}.webp`);
      assert.equal(foot.w, fr.w, `World ${w}: the inventory row ${foot.id} is the frame the painter cuts`);
      for (const b of BOXES) {
        const calls: number[][] = [];
        const imgs: unknown[] = [];
        const clips: number[][] = [];
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => (k === 'drawImage' ? (img: unknown, ...a: number[]) => void (calls.push(a), imgs.push(img)) : k === 'rect' ? (...a: number[]) => void clips.push(a) : () => {}),
          set: () => true,
        });
        // (the box's left end is passed too: a painter that reads only the climb's x cannot cover the box; and the piece, for its bough)
        const piece = { id: 1, x: b.x, y: b.y, width: b.w, height: 20, style: 'branch' };
        (drawPerchArt as (...a: unknown[]) => boolean)(ctx, b.trunk, b.y, b.x + b.w, b.x, piece);
        const isFrame = (a: number[]) => a.length === 8 && a[0] === fr.x && a[1] === fr.y && a[2] === fr.w && a[3] === fr.h;
        // (the frame straight from the sheet, or its bake: a canvas the frame was drawn into whole, at its painted size, drawn into the scene)
        const at = calls.findIndex((a, i) => isFrame(a) || (a.length === 4 && !!baked.get(imgs[i] as object)?.some((b2) => isFrame(b2) && b2[4] === 0 && b2[5] === 0 && b2[6] === fr.w && b2[7] === fr.h)));
        if (at < 0) { misses.push(`W${w} box ${b.x}-${b.x + b.w}: no perch frame drawn`); continue; }
        const [dx, dy, dw, dh] = calls[at].slice(-4);
        const walk = dy + (foot.wy * dh) / fr.h;
        const l = dx + (foot.x0 * dw) / fr.w, r = dx + (foot.x1 * dw) / fr.w;
        if (Math.abs(walk - b.y) > 2) misses.push(`W${w} box ${b.x}-${b.x + b.w} at y ${b.y}: walk line drawn at ${walk.toFixed(1)} (${(walk - b.y).toFixed(1)})`);
        const k = dw / fr.w, kMax = Math.min(1, foot.maxH !== null ? foot.maxH / fr.h : 1);
        if (k > kMax + 1e-9) misses.push(`W${w} box ${b.x}-${b.x + b.w}: frame drawn at k ${k.toFixed(3)}, past its cap ${kMax.toFixed(3)} (painted size / Pokey scale)`);
        // the bough: every other picture drawn BEFORE the frame (behind it), inside the clip it was cut to
        const clip = clips.length ? clips[clips.length - 1] : [-Infinity, 0, Infinity, 0];
        const spans: Array<[number, number]> = [[l, r]];
        for (const a of calls.slice(0, at)) if (a.length === 8) spans.push([Math.max(a[4], clip[0]), Math.min(a[4] + a[6], clip[0] + clip[2])]);
        for (const a of calls.slice(at + 1)) if (a.length === 8 || a.length === 4) misses.push(`W${w} box ${b.x}-${b.x + b.w}: a picture drawn over the perch frame (the bough must run in behind it)`);
        spans.sort((p, q) => p[0] - q[0]);
        let reach = b.x;
        for (const [s0, s1] of spans) if (s0 <= reach + 0.5) reach = Math.max(reach, s1);
        if (reach < b.x + b.w || spans[0][0] > b.x) misses.push(`W${w} box ${b.x}-${b.x + b.w}: frame ${l.toFixed(0)}-${r.toFixed(0)} and bough cover only to ${reach.toFixed(0)}, short of the box`);
      }
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.deepEqual(misses, [], `${misses.length} perch draws off their footing:\n${misses.join('\n')}`);
});
