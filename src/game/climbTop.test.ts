// R-165.687 / R-165.692 (the lead, 12-03, ENG-PERCH-e): a climb trunk whose top carries a PERCH ends at its top. Every climb is drawn up
// to 30 px past its top so it tucks up under the bough it reaches (protoArt.ts drawProtoScene's climb loop); under a perch whose frame
// stands less than that over its walk line, the trunk's top showed above the perch's rim, cut flat by the clip: a slab behind Pokey on
// every short-topped perch (W1 1-4's tan trunk top, W5 5-8, W3 3-1's stub, W4 4-2's pillar top = R-165.692, W9 9-1's ladder rails,
// W10 10-1's post). Read by BEHAVIOUR on the real scene draw: every picture drawn is recorded with the clip in force, and the climb
// trunk's pieces (its frame) are read where they SHOW (box cut by clip). Under a perch (the branch loop's own match: the platform it
// draws with drawPerchArt), no trunk piece shows above the walk line. Under a wide bough, and under a creaky (fragile) limb, the trunk
// still reaches 30 px past its top: the tuck holds. Every world with a perch frame. RED on 82fd17510 (the perch's climb drawn to its top
// minus 30), GREEN on the fix.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { PROTO_FRAMES } from './protoAtlasData.ts';
import type { Platform } from './types.ts';
import { W6_TRUNK } from './w6TrunkArt.ts';
import { loadClimb } from './climbStone.ts';
import COLUMN from '../assets/w7/climb.json' with { type: 'json' };

const G = globalThis as unknown as Record<string, unknown>;
G.Image ??= class {
  onload: (() => void) | null = null;
  width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
  src = '';
  decode() { return Promise.resolve(); }
  constructor() { setTimeout(() => this.onload?.(), 0); }
};

/** a 2D context that records every picture drawn (its source rect and its box in world px) and the clip in force */
function recorder() {
  type Box = { x0: number; x1: number; y0: number; y1: number };
  const draws: Array<{ im: { width: number; height: number }; src: number[]; box: Box; clip: Box | null }> = [];
  let m = { a: 1, d: 1, e: 0, f: 0 };
  let clip: Box | null = null, path: Box | null = null;
  const stack: Array<{ m: typeof m; clip: Box | null }> = [];
  const g: Record<string, unknown> = {
    save: () => void stack.push({ m: { ...m }, clip }),
    restore: () => void ({ m, clip } = stack.pop() ?? { m, clip }),
    translate: (x: number, y: number) => void (m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y }),
    scale: (x: number, y: number) => void (m = { ...m, a: m.a * x, d: m.d * y }),
    setTransform: () => void (m = { a: 1, d: 1, e: 0, f: 0 }),
    beginPath: () => void (path = null),
    rect: (x: number, y: number, w: number, h: number) => void (path = { x0: m.e + m.a * x, x1: m.e + m.a * (x + w), y0: m.f + m.d * y, y1: m.f + m.d * (y + h) }),
    clip: () => void (clip = path && clip ? { x0: Math.max(clip.x0, path.x0), x1: Math.min(clip.x1, path.x1), y0: Math.max(clip.y0, path.y0), y1: Math.min(clip.y1, path.y1) } : path ?? clip),
    drawImage: (im: { width: number; height: number }, ...a: number[]) => {
      const [dx, dy, dw, dh] = a.length >= 8 ? a.slice(4) : a;
      const xa = m.e + m.a * dx, xb = m.e + m.a * (dx + dw);
      draws.push({ im, src: a.length >= 8 ? a.slice(0, 4) : [], box: { x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: m.f + m.d * dy, y1: m.f + m.d * (dy + dh) }, clip });
    },
  };
  // (no getTransform: the ground's baked squares are not this test's business; the ground is then drawn live, as other ground tests do)
  const ctx = new Proxy(g, { get: (t, k) => (k in t ? t[k as string] : k === 'getTransform' ? undefined : () => {}), set: (t, k, v) => ((t[k as string] = v), true) }) as unknown as CanvasRenderingContext2D;
  return { ctx, draws };
}

const WORLDS = [1, ...Object.keys(KIT_FRAMES).map(Number).filter((w) => w !== 1 && KIT_FRAMES[w]?.perch)];
const Y = 5891;
const plat = (id: number, x: number, width: number, extra: Partial<Platform> = {}): Platform =>
  ({ id, x, y: Y, width, height: 20, style: 'branch', ...extra }) as unknown as Platform;
/** three climbs, each up to a platform at the same height: a perch (the branch loop's match: width <= 220, not fragile), a wide bough,
 *  a creaky limb (fragile: drawn as a bough, not a perch) */
const CASES = [
  { name: 'a perch', p: plat(1, 195, 220), trunkX: 335, perch: true },
  { name: 'a wide bough', p: plat(2, 900, 400), trunkX: 1100, perch: false },
  { name: 'a creaky limb', p: plat(3, 1600, 200, { type: 'fragile' } as Partial<Platform>), trunkX: 1700, perch: false },
];

test('a climb whose top carries a perch ends at its top (no trunk above the walk line); every other climb keeps its 30 px tuck (R-165.687/.692)', async () => {
  const { drawProtoScene, protoArtReady, setKitWorld } = await import('./protoArt.ts');
  const misses: string[] = [];
  let read = 0;
  for (const w of WORLDS) {
    setKitWorld(w);
    for (let i = 0; i < 50 && !protoArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady(), `World ${w}: the stubbed sheets loaded`);
    const trunkRects = [PROTO_FRAMES.trunk, KIT_FRAMES[w]?.trunk].filter(Boolean).map((f) => [f!.x, f!.y, f!.w, f!.h].join(','));
    // (World 6 draws its climbs from a picture of their own, always the whole of its width: w6TrunkArt.ts)
    // (World 7's is its own old column, a shaft and, where it stands free, a head on it, each cut out of the sheet once: told by the size of the cut. climbStone.ts; since the green leaf of 12-24)
    for (let i = 0; w === 7 && i < 50 && !loadClimb(); i++) await new Promise((r) => setTimeout(r, 5));
    const isTrunk = ({ im, src }: { im: { width: number; height: number }; src: number[] }) => (w === 7 ? [COLUMN.shaft, COLUMN.head].some((q) => im.width === q[2] && im.height === q[3])
      : trunkRects.includes(src.join(',')) || (w === 6 && src[0] === 0 && src[2] === W6_TRUNK.w));
    const platforms = CASES.map((c) => c.p);
    const vines = CASES.map((c) => ({ vineType: 'tree_climb', x: c.trunkX, topY: Y - 2, bottomY: Y + 440 }));
    const { ctx, draws } = recorder();
    drawProtoScene(ctx, platforms, [], vines, 0, { x0: 0, x1: 2000, y0: Y - 400, y1: Y + 600 }, { brokeAt: new Map(), movedAt: new Map() } as never);
    for (const c of CASES) {
      const tag = `W${w} ${c.name} (climb x ${c.trunkX})`;
      // (the climb's trunk pieces: its frame's pictures drawn over the climb's x, where they show)
      const shown = draws
        .filter((d) => isTrunk(d) && d.box.x0 < c.trunkX && d.box.x1 > c.trunkX)
        .map((d) => ({ y0: d.clip ? Math.max(d.box.y0, d.clip.y0) : d.box.y0, y1: d.clip ? Math.min(d.box.y1, d.clip.y1) : d.box.y1 }))
        .filter((s) => s.y1 - s.y0 > 0.5);
      if (!shown.length) { misses.push(`${tag}: no trunk piece drawn (nothing to read)`); continue; }
      read++;
      const top = Math.min(...shown.map((s) => s.y0));
      if (c.perch && top < c.p.y - 0.5) misses.push(`${tag}: its trunk shows from y ${top.toFixed(1)}, ${(c.p.y - top).toFixed(1)} px above the perch's walk line ${c.p.y}`);
      if (!c.perch && top > Y - 2 - 30 + 0.5) misses.push(`${tag}: its trunk stops at y ${top.toFixed(1)}, short of its 30 px tuck (${Y - 2 - 30})`);
    }
  }
  assert.ok(read >= 3, 'no climb read');
  assert.deepEqual(misses, [], `${misses.length} climb tops drawn wrong:\n${misses.join('\n')}`);
});

test("World 7's climbs stand free: none ends under a floor its column would stand up through, head and all (it has one unless a perch or its holds join it to the ledge)", async () => {
  const { generateAllLevels } = await import('./worldsData.ts'), { generateStage } = await import('./stageGenerator.ts');
  const head = -COLUMN.head[5] + 30; let climbs = 0;
  /** the floors right over it that lie where its top 30 px and its head are drawn (one beside it is where he steps off: 7-2's stands at a cliff's edge) */
  const through = (platforms: readonly Platform[], v: { x: number; topY: number }) => platforms.filter((p) => !p.broken && v.x > p.x && v.x < p.x + p.width && p.y > v.topY - head && p.y < v.topY + 30);
  for (const l of generateAllLevels().filter((q) => q.worldIndex === 7 && !q.secret)) for (const d of ['normal', 'easy'] as const) {
    const st = generateStage(l, d);
    for (const v of st.vines) { if (v.vineType !== 'tree_climb' || v.rope || v.holds) continue; climbs++; assert.deepEqual(through(st.platforms, v).map((p) => p.id), [], `${l.id} ${d}: the climb at x ${v.x}, its top at y ${v.topY}`); }
  }
  assert.ok(climbs >= 40, `${climbs} climbs`);
  assert.equal(through([plat(1, 900, 400)], { x: 1100, topY: Y - 2 }).length, 1, 'planted: a wide floor at its top');
});
