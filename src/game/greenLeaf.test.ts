/**
 * GREEN LEAF MEANS CLIMB (the lead, 12-24, World 7): every climb he can take wears the green leaf (climbStone.ts's column, its roots in leaf; hungVine.ts's creeper, its leaves; in the Golem's room golemStone.ts's leafy vine), and it is
 * there from the first frame a climb is seen in: its picture is asked for as the stage starts. 7-2's one climb stood there in the kit's brown vines first (ENG-W6A).
 *   npx tsx --test src/game/greenLeaf.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Platform, Vine } from './types.ts';

interface Pic { width: number; height: number }
const asked: string[] = [];
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null; onerror: null | (() => void) = null; width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(u: string) { asked.push(u); this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};
const { drawProtoScene, protoArtReady, setClimbFeet, setGroundLook, setGroundPaint, setKitWorld } = await import('./protoArt.ts');
const { generateStage } = await import('./stageGenerator.ts'), { generateAllLevels } = await import('./worldsData.ts'), { easyStage } = await import('./easyMode.ts');
const { LEAF_FRAMES } = await import('./leafAtlasData.ts'), { climbLook } = await import('./climbStone.ts');
const SHAFT = ((await import('../assets/w7/climb.json', { with: { type: 'json' } })).default as unknown as Record<string, number[]>).shaft;
const LEVELS = generateAllLevels().filter((l) => l.worldIndex === 7 && !l.secret);

/** the pictures drawn at a climb: is its column the green one's (told by the size its part is cut out in), or are green leaves of the leaf sheet drawn on it (`leaves`: told by where they are cut from) */
function drawnAt(platforms: Platform[], vines: Vine[], v: Vine): { pics: Pic[]; leaves: number } {
  const pics: Array<[Pic, number]> = [], ways: number[] = []; let ox = 0, leaves = 0; const had: Record<string, unknown> = { globalAlpha: 1, lineWidth: 1, globalCompositeOperation: 'source-over', imageSmoothingEnabled: true, imageSmoothingQuality: 'low' }, ctx = new Proxy({} as Record<string, unknown>, {
    get: (_t, k) => (typeof k === 'string' && k in had ? had[k] : k === 'save' ? () => void ways.push(ox) : k === 'restore' ? () => { ox = ways.pop() ?? 0; } : k === 'translate' ? (x: number) => { ox += x; } : k === 'drawImage' ? (im: Pic, ...a: number[]) => { const x = a.length > 4 ? a[4] : a[0]; pics.push([im, x]); if (GREEN.has(`${a[0]},${a[1]},${a[2]},${a[3]}`) && Math.abs(x + ox - v.x) < 60) leaves++; } : k === 'canvas' ? { width: 844, height: 390 } : k === 'getTransform' ? () => ({ a: 1, d: 1, e: 0, f: 0 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}),
    set: (_t, k, v) => { had[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const mid = (v.topY + (v.bottomY ?? v.topY)) / 2;
  // (the thin floors only, a climb may end under one: the ground's own painting is another matter)
  drawProtoScene(ctx, platforms.filter((p) => p.height < 50), [], vines, 0, { x0: v.x - 200, x1: v.x + 200, y0: mid - 100, y1: mid + 100 }, { brokeAt: new Map(), movedAt: new Map() } as never);
  return { pics: pics.filter(([, x]) => Math.abs(x - v.x) < 130).map(([im]) => im), leaves };
}
const GREEN = new Set(Object.entries(LEAF_FRAMES).filter(([k]) => k.startsWith('green_')).map(([, f]) => `${f.x},${f.y},${f.w},${f.h}`));
const green = (p: Pic): boolean => p.width === SHAFT[2] && p.height === SHAFT[3];

test("the climb's picture is asked for as a stage of World 7 starts, before any climb is drawn; no other world asks for it", () => {
  setKitWorld(6); assert.ok(!asked.some((u) => /w7\/climb\./.test(u)));
  setKitWorld(7); assert.ok(asked.some((u) => /w7\/climb\./.test(u)));
});

test('every climb of World 7 he can take is drawn in green leaf, on both settings', () => {
  let climbs = 0;
  for (const l of LEVELS) for (const s of ['normal', 'easy'] as const) {
    const st = s === 'easy' ? easyStage(generateStage(l, 'easy')) : generateStage(l, 'normal'), at = `${l.id} ${s}`;
    // (a vine of a piece's own, `rope`, is drawn by that piece. World 7 has one, the two bodies' (7-4): their picture's own leafy vine, twoBodiesArt.ts. Another that comes has to be looked at)
    assert.deepEqual(st.vines.filter((v) => v.rope).map((v) => v.id), st.twoBodies ? [st.twoBodies.vine] : [], at);
    // (a room its piece paints whole: the Golem's, whose vine is asked below)
    if (st.ownLight) continue;
    setKitWorld(7); setGroundLook(st.groundLook); setGroundPaint(true); setClimbFeet([]); assert.ok(protoArtReady());
    for (const v of st.vines.filter((q) => !q.rope)) {
      climbs++; const d = drawnAt(st.platforms, st.vines, v), hung = climbLook(v, 7) === 'hung', least = (v.bottomY! - v.topY) / 30;
      assert.ok(hung ? d.leaves >= least : d.pics.some(green), `${at}: the climb at x ${v.x} is not in green leaf (${hung ? `a creeper, ${d.leaves} leaves of ${least.toFixed(1)}` : 'a column'})`);
    }
  }
  assert.ok(climbs >= 40, `${climbs} climbs asked`);
});

test("the Golem's vine is his room's own leafy one, drawn from its painted part", async () => {
  const { golemVine } = await import('./golemStone.ts'); let n = 0;
  assert.ok(golemVine(new Proxy({} as Record<string, unknown>, { get: (_t, k) => (k === 'drawImage' ? () => void n++ : () => {}), set: () => true }) as never, 700, 1050, 1250)); assert.ok(n > 0);
});
