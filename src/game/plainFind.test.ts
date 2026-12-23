/** A FIND IN PLAIN SIGHT, IN THE WATER (plainFindArt.ts, direct/lay.ts `finds: plain`; ENG-W6LIGHTS): a swimmer takes it at a touch; a fern's find he cannot; one without a picture is a lay error. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { GLOW_ROW, GLOW_TOY, glowToyLayout } from './direct/firefliesHarness.ts';
import { PLAIN_FINDS, PLAIN_FRAMES } from './plainFindArt.ts';
import { FIND_BY_ID } from './finds.ts';
import { setDifficulty } from './difficulty.ts';

/** the first pool's toy, its light always open, with a find in its water, `down` px under its top */
const withFind = (id: string, down: number, plain?: true) => (s: 'normal' | 'easy') => { const L = glowToyLayout(s), top = L.beats[1].water![0].y; return { ...L, beats: L.beats.map((b, i) => (i === 1 ? { ...b, fireflies: undefined, water: b.water!.map((w) => ({ ...w, lights: w.lights!.map((l) => ({ x: l.x, r: l.r })) })), finds: [{ id, x: GLOW_ROW.one.light, floor: top + down, ...(plain ? { plain } : {}) }] } : b)) }; };
function swim(lay: ReturnType<typeof withFind>, s: 'normal' | 'easy') {
  setDifficulty(s);
  DIRECT_LEVELS[GLOW_TOY] = { id: GLOW_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(GLOW_TOY), () => {
      const r = new RealPlay(GLOW_TOY, 1), e = r.e as unknown as { collectibles: Array<{ type: string; collected: boolean; x: number; y: number }>}, c = e.collectibles.find((q) => q.type === 'find')!;
      r.safe = true;
      // (let down over it, and the thumb held down: he swims to it as a child does)
      r.p.x = c.x; r.p.y = c.y - 150; r.p.vx = r.p.vy = 0; r.p.grounded = false;
      for (let i = 0; i < 90 && !c.collected; i++) r.frame({ down: true });
      return c.collected;
    });
  } finally { delete DIRECT_LEVELS[GLOW_TOY]; }
}
test('in the water: a find in plain sight is taken at a touch, both settings; the same under a fern is not', () => {
  for (const s of ['normal', 'easy'] as const) {
    assert.equal(swim(withFind('w6_pocket', 170, true), s), true, `${s}: he has it`);
    assert.equal(swim(withFind('w6_pocket', 170), s), false, `${s}: a fern in the water wants a crouch`);
  }
});
test('one without a picture of its own is refused in words; every one that has a row has a find and a picture', () => {
  const cfg = threadFixtureLevel(GLOW_TOY);
  assert.throws(() => layDirect(cfg, withFind('w7_pocket', 170, true)('normal'), 'normal'), /'w7_pocket' lies in plain sight and has no picture/);
  for (const [id, r] of Object.entries(PLAIN_FINDS)) assert.ok(FIND_BY_ID[id] && PLAIN_FRAMES[r.frame], id);
});
