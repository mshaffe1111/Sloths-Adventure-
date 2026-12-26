/**
 * AN UNLIT FLAG'S GLOW IS ITS GOLD RIM ALONE, NEVER THE DARK POOL (the ruling of 11-14, adae2f3d2, game-wide; World 5's own lace flag missed it
 * until 12-22: a gold ring with a dark hole in it, live). The real engine's own flag pass, one stage of every world and every hand-made one of
 * World 5, its pictures in: each unlit flag has one rim and no pool, World 5's one soft light and no rim (the lead, 12-23). The pool is told by the picture drawAura itself lays, not by a size.
 *   npx tsx --test src/game/flagGlow.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

// (every sheet arrives the moment it is asked for, so World 5 draws its own flag and not the plain one. Set before the game loads.)
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null;
  onerror: null | (() => void) = null;
  width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};

const { drawAura, drawFlagAura, drawGateAura, drawSoftAura } = await import('./readable.ts');
const { SKY_HOURS } = await import('./skyHours.ts');
const { RealPlay } = await import('./realPlay.ts');
const { generateAllLevels, WORLDS_DATA } = await import('./worldsData.ts');
const { DIRECT_LEVELS } = await import('./direct/registry.ts');

/** a canvas that only notes the pictures laid on it */
function noting() {
  const pics: unknown[] = [];
  const ctx = new Proxy({ globalAlpha: 1, canvas: { width: 800, height: 450 } } as Record<string | symbol, unknown>, {
    get(o, k) {
      if (k in o) return o[k];
      if (k === 'drawImage') return (p: unknown) => { pics.push(p); };
      return () => ({ width: 1, addColorStop() {}, setTransform() {} });
    },
  });
  return { pics, ctx: ctx as unknown as CanvasRenderingContext2D };
}
/** the aura's two pictures, asked of drawAura: the dark pool is laid first, the rim over it */
const both = noting();
drawAura(both.ctx, 'take', 1, 30, 40, 0);
const [POOL, RIM] = both.pics;
/** and World 5's and 6's: one soft light round the whole flag, no ring (the lead, 12-23: a broken plate; and at night the ring was the brightest thing there) */
const one = noting();
drawFlagAura(one.ctx, 6, 0, 0, 1);
const [SOFT] = one.pics;
/** the worlds whose flags have it: 5 by its own lace flag, 6, and 8 (the lead, 12-25: in 8-5's night the hard gold rings were the brightest thing) */
const SOFT_FLAGS = [5, 6, 8];
const lace = noting();
drawSoftAura(lace.ctx, 66, 84, 0);
assert.ok(SOFT && lace.pics.length === 1 && lace.pics[0] === SOFT, 'the two worlds share the one picture');

type Flag = { x: number; y: number; reached: boolean; post?: unknown };
type Eng = {
  currentStage: { checkpoints?: Flag[]; hush?: { lanterns: Array<{ x: number; y: number }> }; config: { levelWidth: number } };
  camera: { x: number; viewportWidth: number };
  w5: { drawFlag(ctx: CanvasRenderingContext2D, cp: Flag, t: number, world: number): boolean } | null;
  drawWaterAndFlags(ctx: CanvasRenderingContext2D, world: (typeof WORLDS_DATA)[number]): void;
};
const plain = (e: Eng) => (e.currentStage.checkpoints ?? []).filter((c) => !c.reached && !c.post && !e.currentStage.hush?.lanterns.some((l) => l.x === c.x && l.y === c.y));
/** the engine's flag pass over the whole stage: how many pools and rims it laid */
function flagPass(e: Eng, world: number) {
  Object.assign(e.camera, { x: 0, viewportWidth: e.currentStage.config.levelWidth });
  const n = noting();
  e.drawWaterAndFlags(n.ctx, WORLDS_DATA.find((w) => w.id === world)!);
  return { pools: n.pics.filter((p) => p === POOL).length, rims: n.pics.filter((p) => p === RIM).length, soft: n.pics.filter((p) => p === SOFT).length };
}

test('the two pictures are told apart, and a flag drawn with its pool is seen', () => {
  assert.ok(POOL && RIM && POOL !== RIM && both.pics.length === 2);
  const n = noting();
  drawAura(n.ctx, 'take', 5, 30, 40, 0, 0, 1, false);
  assert.deepEqual(n.pics, [RIM], 'without the pool drawAura lays the rim alone');
});

/** the worlds whose flags and doors stand in the one soft light: 5 (its own lace flag) and 6, the lead 12-23; 8, the night's, the lead 12-25 */
const SOFT_WORLDS = [5, 6, 8];
for (const w of WORLDS_DATA) test(`World ${w.id}: every unlit flag has ${SOFT_WORLDS.includes(w.id) ? 'its one soft light, no ring' : 'its gold rim'} and no dark pool`, () => {
  const ids = generateAllLevels().filter((c) => !c.secret && c.id.startsWith(`${w.id}-`)).map((c) => c.id);
  let asked = 0;
  for (const id of w.id === 5 ? ids.filter((i) => DIRECT_LEVELS[i]) : ids) {
    const e = new RealPlay(id, 1).e as unknown as Eng, flags = plain(e);
    if (!flags.length) continue;
    if (w.id === 5) assert.ok(e.w5?.drawFlag(noting().ctx, flags[0], 0, 5), `${id}: World 5's own lace flag is the one drawn`);
    assert.deepEqual(flagPass(e, w.id), SOFT_WORLDS.includes(w.id) ? { pools: 0, rims: 0, soft: flags.length } : { pools: 0, rims: flags.length, soft: 0 }, `${id}: ${flags.length} unlit flags`);
    asked++;
    if (w.id !== 5) break;
  }
  assert.ok(asked >= (w.id === 5 ? 4 : 1), `World ${w.id}: ${asked} stages with an unlit flag`);
});

test('by the hour: World 6\'s flag is dimmer in its dark hours than by day, and never gone', () => {
  assert.ok(SOFT && SOFT !== RIM && SOFT !== POOL && one.pics.length === 1);
  const k = (h: string) => SKY_HOURS[h].flag ?? 1;
  for (const dark of ['w6night', 'w6roof']) for (const day of ['w6noon', 'w6white', 'w6honey', 'w6copper', 'w6gold']) assert.ok(k(dark) <= k(day) - 0.25 && k(dark) >= 0.5, `${dark} ${k(dark)}, ${day} ${k(day)}`);
  // (its strength is really laid: a canvas that keeps the alpha of each picture)
  const at: number[] = [], ctx = { globalAlpha: 1, drawImage(this: { globalAlpha: number }) { at.push(this.globalAlpha); } } as unknown as CanvasRenderingContext2D;
  drawFlagAura(ctx, 6, 0, 0, 1); drawFlagAura(ctx, 6, 0, 0, 0.62);
  assert.ok(Math.abs(at[1] / at[0] - 0.62) < 1e-9 && ctx.globalAlpha === 1);
});

test("a door's light: World 6's and World 8's are the one soft light too, with no ring to stand out beside its posts; every other world's, World 5's among them, as ever", () => {
  for (const { id } of WORLDS_DATA) {
    const n = noting();
    drawGateAura(n.ctx, id, 0, 1);
    assert.deepEqual(n.pics, id === 6 || id === 8 ? [SOFT] : [POOL, RIM], `World ${id}`);
  }
});
