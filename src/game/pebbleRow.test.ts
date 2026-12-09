/**
 * THE PEBBLE ROW (direct/lay.ts Beat.pebbles; ENG-35Z, the lead's ask for 3-5's beat 7): a pile on a floor laid as a kit room (a source
 * and its pebbles, the floor its ground), checked; and on the REAL engine, a pebble picked up from the row and thrown lands with the kit's
 * noise, the cast hears it once (engine.ts stepCast), and the roof-rail hunter's head is drawn off its spot to the landing; the pebble is
 * picked up again where it lies (the row never runs out). Both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, PEBBLE_REACH, type Setting } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HUNTED, HUNTED_PILE, HUNTED_TOY, huntedPebbleLayout } from './direct/huntedHarness.ts';
import type { KitPlay } from './puzzlePlay.ts';
import type { PredatorState } from './predators/types.ts';

const Y = HUNTED.y;

test('the row: a pile on a floor is a kit room (a pebble source and its pebbles, the floor its ground); a bad row throws', () => {
  const cfg = threadFixtureLevel(HUNTED_TOY);
  const st = layDirect(cfg, huntedPebbleLayout('normal'), 'normal');
  const rooms = st.kit!.rooms;
  assert.equal(rooms.length, 1);
  const r = rooms[0];
  const floor = st.platforms.find((p) => p.x <= HUNTED_PILE && p.x + p.width >= HUNTED_PILE && p.y === Y)!;
  assert.deepEqual(r.ground, [floor.id]);
  const src = r.pieces.find((q) => q.kind === 'source')!;
  assert.ok(src.kind === 'source' && src.variant === 'pebble' && src.look === 'pile');
  assert.ok(Math.abs(floor.x + src.at.at * floor.width - HUNTED_PILE) < 1e-6, 'the pile at its x');
  const items = r.pieces.filter((q) => q.kind === 'item');
  assert.equal(items.length, 1);
  assert.ok(items.every((q) => q.kind === 'item' && q.variant === 'pebble' && q.source === 'pile'), 'each pebble comes back to its pile');
  assert.equal(r.tips?.hold, 'Throw a pebble past it. It goes to the sound.');
  // (its reach: a thrown pebble can be picked up again this far either side)
  assert.ok(Math.abs(floor.x + r.left.at * floor.width - (HUNTED_PILE - PEBBLE_REACH)) < 1e-6);
  assert.ok(Math.abs(floor.x + r.right.at * floor.width - (HUNTED_PILE + PEBBLE_REACH)) < 1e-6);
  const bad = (f: (q: { x: number; floor: number; n?: number }) => void) => () => { const L = huntedPebbleLayout('normal'); f(L.beats[1].pebbles![0]); layDirect(cfg, L, 'normal'); };
  assert.throws(bad((q) => { q.floor = Y - 200; }), /on no floor/);
  assert.throws(bad((q) => { q.n = 0; }), /n 0/);
  assert.throws(bad((q) => { q.n = 4; }), /n 4/);
  // (no row, no kit: every other direct level as it was)
  const plain = layDirect(cfg, { ...huntedPebbleLayout('normal'), beats: huntedPebbleLayout('normal').beats.map((b) => ({ ...b, pebbles: undefined })) }, 'normal');
  assert.equal(plain.kit, undefined);
});

for (const setting of ['normal', 'easy'] as Setting[]) {
  test(`on the engine (${setting}): picked up from the row and thrown, the pebble lands with a noise and draws the head off its spot; picked up again`, () => {
    const id = HUNTED_TOY;
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: huntedPebbleLayout('normal'), easy: huntedPebbleLayout('easy') }] };
    setDifficulty(setting);
    try {
      withFixtureConfig(threadFixtureLevel(id), () => {
        const sim = new RealPlay(id, 1);
        const e = sim.e as unknown as { kit: KitPlay | null; cast: { railers: Array<{ s: PredatorState }>; take(ev: { from?: string }): void } };
        const kit = e.kit!;
        assert.ok(kit, 'the row gives the stage a kit');
        const heard: string[] = [];
        const take = e.cast.take.bind(e.cast);
        e.cast.take = (ev: { from?: string }) => { heard.push(ev.from ?? ''); take(ev); };
        // (picked up at the pile: a punch beside it, facing it)
        sim.stand(HUNTED_PILE - 30, Y);
        sim.frame({ right: true });
        sim.frame();
        sim.frame({ punch: true });
        for (let i = 0; i < 6; i++) sim.frame();
        assert.ok(kit.holding, 'a pebble in hand from the row');
        // (carried on, on the moss short of the leaves (no leaf step), then thrown forward)
        const s = e.cast.railers[0].s;
        for (let i = 0; i < 200 && sim.p.x < HUNTED.leaves[0] - 40; i++) sim.frame({ right: true });
        for (let i = 0; i < 20; i++) sim.frame();
        assert.equal(s.rail!.mood, 'asleep', 'still asleep before the throw');
        const x0 = s.x;
        const n0 = kit.noises.length;
        sim.frame({ kick: 1 });
        let i = 0;
        for (; i < 60 && kit.noises.length === n0; i++) sim.frame();
        const land = kit.noises.at(-1)!;
        assert.ok(kit.noises.length > n0 && land.from === 'land', `it landed with the kit's noise (${i} frames, x ${Math.round(land?.x ?? NaN)})`);
        sim.frame();
        assert.equal(heard.filter((f) => f === 'thrown').length, 1, 'the cast heard it once');
        assert.equal(s.rail!.mood, 'wary', `the head woke wary (the landing ${Math.round(land.x)} px, the head at ${Math.round(s.x)})`);
        assert.ok(Math.abs(s.goalX - land.x) < 1e-6, 'to the landing spot');
        for (let k = 0; k < 30; k++) sim.frame();
        assert.ok(Math.abs(s.x - x0) > 20 && Math.sign(s.x - x0) === Math.sign(land.x - x0), `drawn off its spot toward the landing (${Math.round(x0)} -> ${Math.round(s.x)}, landing ${Math.round(land.x)})`);
        assert.equal(heard.filter((f) => f === 'thrown').length, 1, 'still once');
        // (it never runs out: the pebble where it lies is picked up again)
        assert.ok(!kit.holding);
        for (let k = 0; k < 30 * 8 && s.rail!.mood !== 'asleep'; k++) sim.frame();
        sim.stand(land.x - 30, Y);
        sim.frame({ right: true });
        sim.frame();
        sim.frame({ punch: true });
        for (let k = 0; k < 6; k++) sim.frame();
        assert.ok(kit.holding, 'picked up again where it lay');
      });
    } finally {
      delete DIRECT_LEVELS[id];
      setDifficulty('normal');
    }
  });
}
