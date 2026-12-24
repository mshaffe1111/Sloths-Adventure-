/** A FIND IN PLAIN SIGHT, IN THE WATER (plainFindArt.ts, direct/lay.ts `finds: plain`; ENG-W6LIGHTS): a swimmer takes it at a touch; a fern's find he cannot; one without a picture is a lay error. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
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
  assert.throws(() => layDirect(cfg, withFind('w8_pocket', 170, true)('normal'), 'normal'), /'w8_pocket' lies in plain sight and has no picture/);
  for (const [id, r] of Object.entries(PLAIN_FINDS)) assert.ok(FIND_BY_ID[id] && PLAIN_FRAMES[r.frame], id);
  // (one that is painted: its cut-out is there, and it is the thing on the find's own card)
  for (const [id, r] of Object.entries(PLAIN_FINDS)) { const f = PLAIN_FRAMES[r.frame]; if ('painted' in f) { assert.ok(fs.existsSync(`src/assets/pickups/${f.painted.name}.webp`), id); if (FIND_BY_ID[id].kind === 'pocket') assert.deepEqual([FIND_BY_ID[id].title, f.painted.name], ['A blue ribbon', 'ribbon-blue']) /* (Dot's pocket things have words on their card and no picture) */; else assert.equal((FIND_BY_ID[id] as { icon?: string }).icon, f.painted.name); } }
});
test('on dry ground he takes it walking over it, no crouch, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const L = glowToyLayout(s), sp = L.spawn, lay = { ...L, beats: L.beats.map((b, i) => (i ? b : { ...b, finds: [{ id: 'w6_keepsake', x: sp.x + 120, floor: sp.floor, plain: true as const }] })) };
    DIRECT_LEVELS[GLOW_TOY] = { id: GLOW_TOY, layouts: [{ normal: lay, easy: lay }] };
    try {
      withFixtureConfig(threadFixtureLevel(GLOW_TOY), () => {
        const r = new RealPlay(GLOW_TOY, 1), c = (r.e as unknown as { collectibles: Array<{ type: string; collected: boolean }> }).collectibles.find((q) => q.type === 'find')!;
        r.safe = true; for (let i = 0; i < 60 && !c.collected; i++) r.frame({ right: true });
        assert.ok(c.collected, s);
      });
    } finally { delete DIRECT_LEVELS[GLOW_TOY]; }
  }
});
