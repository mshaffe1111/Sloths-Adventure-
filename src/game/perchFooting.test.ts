// R-165.687 (ENG-PERCH-a): every kit's perch frame is drawn by its own footing in the inventory (src/game/art/inventory/*.json, the
// R-165.104 truth the engine reads): drawPerchArt (protoArt.ts) puts the frame's walk line on the piece's top (within 2 px) and its walk
// span over the piece's box, edge to edge. Read by BEHAVIOUR: the frame's drawImage call as drawn into a recording context, never the
// painter's numbers. RED on 1451a3bfa (fixed fractions 0.42 h / 0.2 w: World 3's walk line ~0.41 h above the floor), GREEN on the fix.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';

interface Foot { wy: number; x0: number; x1: number; w: number; h: number; id: string }
/** the inventory row of a kit's perch frame: the sheet it is cut from and its frame name */
function footing(file: string): Foot {
  for (const f of fs.readdirSync('src/game/art/inventory')) {
    const d = JSON.parse(fs.readFileSync(`src/game/art/inventory/${f}`, 'utf8')) as { cols: string[]; rows: unknown[][] };
    for (const r of d.rows) {
      const row = Object.fromEntries(d.cols.map((c, i) => [c, r[i]])) as Record<string, unknown>;
      if (row.file === file && String(row.frame ?? '').startsWith('perch') && typeof row.walk_y === 'number')
        return { wy: row.walk_y, x0: row.walk_x0 as number, x1: row.walk_x1 as number, w: row.w as number, h: row.h as number, id: String(row.id) };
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

test('every kit perch frame is drawn by its inventory footing: walk line on the piece top (2 px), walk span over the box (R-165.687)', async () => {
  const G = globalThis as unknown as Record<string, unknown>;
  const wasImage = G.Image;
  G.Image = class {
    onload: (() => void) | null = null;
    width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
    src = '';
    decode() { return Promise.resolve(); }
    constructor() { setTimeout(() => this.onload?.(), 0); }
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
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => (k === 'drawImage' ? (_img: unknown, ...a: number[]) => void calls.push(a) : () => {}),
          set: () => true,
        });
        // (the box's left end is passed too: a painter that reads only the climb's x cannot cover the box)
        (drawPerchArt as (...a: unknown[]) => boolean)(ctx, b.trunk, b.y, b.x + b.w, b.x);
        const c = calls.find((a) => a.length === 8 && a[0] === fr.x && a[1] === fr.y && a[2] === fr.w && a[3] === fr.h);
        if (!c) { misses.push(`W${w} box ${b.x}-${b.x + b.w}: no perch frame drawn`); continue; }
        const [, , , , dx, dy, dw, dh] = c;
        const walk = dy + (foot.wy * dh) / fr.h;
        const l = dx + (foot.x0 * dw) / fr.w, r = dx + (foot.x1 * dw) / fr.w;
        if (Math.abs(walk - b.y) > 2) misses.push(`W${w} box ${b.x}-${b.x + b.w} at y ${b.y}: walk line drawn at ${walk.toFixed(1)} (${(walk - b.y).toFixed(1)})`);
        if (l > b.x || r < b.x + b.w) misses.push(`W${w} box ${b.x}-${b.x + b.w}: walk span drawn ${l.toFixed(0)}-${r.toFixed(0)}, short of the box`);
      }
    }
  } finally {
    G.Image = wasImage;
  }
  assert.deepEqual(misses, [], `${misses.length} perch draws off their footing:\n${misses.join('\n')}`);
});
