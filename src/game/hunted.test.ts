/**
 * THE JOIN (ENG-35Z): 3-5's pieces on one toy (direct/huntedHarness.ts, 3-90): ENG-35H's roof-rail hunter on ENG-35G's hunted ground,
 * on the REAL engine (RealPlay), both settings. a. leaves wake it; b. cover loses it; c. a lantern stops it; d. the catch is the tangle;
 * e. the cues; f. a thrown thing's landing draws it (the puzzle kit's noise, handed to the cast once).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HUSH, edgeGlow } from './hush.ts';
import type { Setting } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HUNTED, HUNTED_TOY, huntedToyLayout } from './direct/huntedHarness.ts';
import { OLD_THORN } from './predators/world3.ts';
import { pulseOf } from './predators/rail.ts';
import { STILLNESS } from './stillness.ts';
import { KitPlay } from './puzzlePlay.ts';
import { NOISE, type Noise } from './noise.ts';
import { recorder } from './playRecorder.ts';
import type { PredatorState } from './predators/types.ts';

const Y = HUNTED.y;
const SETTINGS: Setting[] = ['normal', 'easy'];
// (the engine's own fields, read loosely: a test of the real thing, not a copy)
type Ev = { way: string; from?: string; x: number; y: number; r: number };
type Eng = {
  tangle: unknown; checkpoint: { x: number; y: number }; gameTime: number; kit: KitPlay | null; platforms: unknown[];
  cast: { take(e: Ev): void; railers: Array<{ s: PredatorState }> } | null;
  rungPutBack(x: number, later?: boolean): void;
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  currentStage: { hush?: { lanterns: Array<{ x: number; y: number }> } };
};

function withJoin<T>(setting: Setting, fn: (sim: RealPlay, e: Eng) => T): T {
  const id = HUNTED_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: huntedToyLayout('normal'), easy: huntedToyLayout('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      return fn(sim, sim.e as unknown as Eng);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const thorn = (e: Eng): PredatorState => e.cast!.railers[0].s;
/** every event the cast's channel takes, from here on */
function listen(e: Eng): Ev[] {
  const got: Ev[] = [];
  const take = e.cast!.take.bind(e.cast);
  e.cast!.take = (ev: Ev) => { got.push(ev); take(ev); };
  return got;
}
/** walk on the leaves at the head until a step sounds; the step's noise */
function leafWake(sim: RealPlay, e: Eng, heard: Ev[]): Ev {
  const hx = thorn(e).x;
  sim.stand(Math.min(Math.max(hx - 150, HUNTED.leaves[0] + 10), HUNTED.leaves[1] - 120), Y);
  heard.length = 0;
  for (let i = 0; i < 30 && !heard.some((n) => n.from === 'leaves'); i++) sim.frame({ right: true });
  const n = heard.find((q) => q.from === 'leaves');
  assert.ok(n, 'a step on the leaves sounds');
  return n!;
}
/** wake it on the leaves and keep moving under it until it hunts; frames it took */
function toHunt(sim: RealPlay, e: Eng, heard: Ev[]): void {
  leafWake(sim, e, heard);
  let i = 0;
  for (; i < 120 && thorn(e).rail!.mood !== 'hunting'; i++) sim.frame(i % 20 < 10 ? { right: true } : { left: true });
  assert.equal(thorn(e).rail!.mood, 'hunting', `moving in its light, it hunts (${i} frames)`);
}

for (const setting of SETTINGS) {
  const easy = setting === 'easy';

  test(`a (${setting}): steps on the leaves in reach wake it WARY at the step; moss does not; standing still does not`, () => {
    withJoin(setting, (sim, e) => {
      const heard = listen(e);
      assert.equal(thorn(e).rail!.mood, 'asleep');
      // standing still on the leaves, under it: no sound, asleep
      sim.stand(Math.min(Math.max(thorn(e).x - 100, HUNTED.leaves[0] + 10), HUNTED.leaves[1] - 10), Y);
      for (let i = 0; i < 60; i++) sim.frame();
      assert.equal(heard.filter((n) => n.from === 'leaves').length, 0, 'standing: silent');
      assert.equal(thorn(e).rail!.mood, 'asleep', 'standing on the leaves: still asleep');
      // walking on the moss short of the strip: no sound, asleep
      sim.stand(HUNTED.leaves[0] - 260, Y);
      for (let i = 0; i < 40 && sim.p.x < HUNTED.leaves[0] - 30; i++) sim.frame({ right: true });
      for (let i = 0; i < 15; i++) sim.frame();
      assert.equal(heard.filter((n) => n.from === 'leaves').length, 0, 'moss: silent');
      assert.equal(thorn(e).rail!.mood, 'asleep', 'walking on moss: still asleep');
      // a WALKING step on the leaves in its reach (Easy hears less far) and outside its eye-light: WARY, its goal the step's spot.
      // (A step right under it is seen at once, wary and then the hunt in one beat: test b. The first foot set on the leaves at a
      //  standstill is a creep, 140 px: out of reach here)
      const s = thorn(e);
      const hx = s.x;
      sim.stand(Math.max(hx - (easy ? 250 : 290), HUNTED.leaves[0] + 10), Y);
      heard.length = 0;
      let n: Ev | undefined;
      for (let i = 0; i < 40 && !n; i++) {
        sim.frame({ right: true });
        n = heard.find((q) => q.from === 'leaves' && q.r === HUSH.leaves.walk);
      }
      assert.ok(n, 'a walking step on the leaves sounds');
      assert.ok(Math.abs(n!.x - s.x) <= HUSH.leaves.walk * (easy ? OLD_THORN.rail!.easyHear : 1), 'in its reach');
      assert.equal(s.rail!.mood, 'wary', `wary (the step at ${Math.round(n!.x)}, the head at ${Math.round(s.x)})`);
      assert.equal(s.asleep, false);
      assert.ok(Math.abs(s.goalX - n!.x) < 1e-6, `it goes to the step's spot (${Math.round(s.goalX)} vs ${Math.round(n!.x)})`);
      // he stands: it comes to the spot and looks, and sleeps again without seeing him
      for (let i = 0; i < 30 * 10 && (s.rail!.mood as string) !== 'asleep'; i++) {
        sim.frame();
        assert.notEqual(s.rail!.mood, 'hunting', 'a still sloth is not seen');
      }
      assert.equal(s.rail!.mood, 'asleep', 'asleep again');
    });
  });

  test(`b (${setting}): hunting, he steps into the moss curtain and is still: it loses him, searches, sleeps; never caught`, () => {
    withJoin(setting, (sim, e) => {
      const heard = listen(e);
      toHunt(sim, e, heard);
      // into the curtain, then still
      let i = 0;
      for (; i < 150 && sim.p.x < HUNTED.curtain; i++) sim.frame({ right: true });
      assert.ok(Math.abs(sim.p.x - HUNTED.curtain) < HUSH.curtain.w / 2, `in the curtain (${Math.round(sim.p.x)})`);
      const s = thorn(e);
      let lostAt = -1;
      let sleptAt = -1;
      for (i = 0; i < 30 * 14 && sleptAt < 0; i++) {
        sim.frame();
        assert.ok(!e.tangle, `never caught in the curtain (frame ${i})`);
        if (lostAt < 0 && s.rail!.mood !== 'hunting') lostAt = i;
        if (s.rail!.mood === 'asleep') sleptAt = i;
      }
      const settle = STILLNESS[setting].calmIn;
      assert.ok(lostAt >= 0, 'it lost him');
      assert.ok(lostAt / 30 <= settle + 0.5, `lost within his stillness and a moment (${(lostAt / 30).toFixed(2)} s; settle ${settle})`);
      assert.ok(sleptAt > lostAt, `then searched and slept (${(sleptAt / 30).toFixed(2)} s)`);
    });
  });

  test(`c (${setting}): a lantern stops it: the chase never enters its reach, and standing in its light ends the hunt`, () => {
    withJoin(setting, (sim, e) => {
      const heard = listen(e);
      toHunt(sim, e, heard);
      const s = thorn(e);
      const L = HUNTED.lanterns[1];
      let most = -Infinity;
      let i = 0;
      for (; i < 30 * 8 && sim.p.x < L - 60; i++) {
        sim.frame({ right: true });
        most = Math.max(most, s.x);
      }
      assert.ok(!e.tangle, 'not caught on the run');
      let ended = -1;
      for (i = 0; i < 30 * 20; i++) {
        sim.frame();
        most = Math.max(most, s.x);
        assert.ok(!e.tangle, 'never caught in the light');
        if (ended < 0 && s.rail!.mood !== 'hunting') ended = i;
      }
      assert.ok(most <= L - HUSH.lantern.reach + 1, `the head never entered the lantern's reach (it came to ${Math.round(most)}; reach from ${L - HUSH.lantern.reach})`);
      assert.ok(ended >= 0, 'standing in its light ended the hunt');
      assert.equal(s.rail!.mood, 'asleep', 'and it went back to sleep');
    });
  });

  test(`d (${setting}): the catch is the tangle: back at the LAST lantern, the hunter asleep at its post, ${easy ? 'no heart' : 'a heart'}, one put-back`, () => {
    withJoin(setting, (sim, e) => {
      // (the first lantern claimed: his checkpoint)
      sim.stand(HUNTED.lanterns[0] - 80, Y);
      for (let i = 0; i < 40; i++) sim.frame({ right: true });
      for (let i = 0; i < 10; i++) sim.frame();
      assert.equal(e.checkpoint.x, HUNTED.lanterns[0], 'the lantern is his checkpoint');
      const puts: number[] = [];
      const was = e.rungPutBack.bind(e);
      e.rungPutBack = (x: number, later?: boolean) => { puts.push(x); was(x, later); };
      const helps: string[] = [];
      const rec = recorder.event;
      recorder.event = function (this: typeof recorder, what: string, d?: string | number) { if (what === 'help' || what === 'tangle') helps.push(`${what} ${d ?? ''}`); return rec.call(this, what, d); } as typeof recorder.event;
      try {
        const heard = listen(e);
        for (let k = 1; k <= 3; k++) {
          toHunt(sim, e, heard);
          // he stops in the open under it: its tip finds him
          const hp0 = sim.p.hp;
          let i = 0;
          for (; i < 30 * 6 && !e.tangle; i++) sim.frame();
          assert.ok(e.tangle, `catch ${k}: the tip found him still in the open (${i} frames)`);
          assert.equal(sim.p.hp, hp0, 'no hurt at the catch itself');
          for (i = 0; i < 150 && e.tangle; i++) sim.frame();
          assert.ok(!e.tangle, 'the tangle ends');
          assert.ok(Math.abs(sim.p.x - (HUNTED.lanterns[0] - HUSH.lantern.stand)) < 2, `catch ${k}: back at the last lantern (x ${Math.round(sim.p.x)})`);
          assert.equal(sim.p.hp, easy ? hp0 : hp0 - 1, easy ? 'Easy: no heart' : 'Normal: a heart');
          const s = thorn(e);
          assert.equal(s.asleep, true, 'the hunter asleep');
          assert.equal(s.rail!.mood, 'asleep');
          assert.equal(s.phase, 'rest');
          assert.ok(Math.abs(s.x - HUNTED.at) < 1, `the hunter at its post (${Math.round(s.x)})`);
          assert.equal(puts.length, k, `one put-back a catch (${puts.length})`);
          if (!easy) sim.p.hp = 3;
        }
        assert.equal(helps.filter((h) => h.startsWith('tangle')).length, 3, 'three tangles recorded');
        // (REPORTED here, not asserted: what the help ladder said at the 3rd put-back near one spot; the report names it)
        console.log(`# ${setting} help events: ${JSON.stringify(helps.filter((h) => h.startsWith('help')))} puts ${JSON.stringify(puts.map(Math.round))}`);
      } finally {
        recorder.event = rec;
      }
    });
  });

  test(`e (${setting}): the cues: the edge pulse on the hunter's side, the lantern's glow on the lantern's side, upright and sideways`, () => {
    withJoin(setting, (sim, e) => {
      const s = thorn(e);
      const lanterns = e.currentStage.hush!.lanterns;
      const w0 = e.camera.viewportWidth;
      const h0 = e.camera.viewportHeight;
      for (const [vw, vh] of [[Math.min(w0, h0), Math.max(w0, h0)], [Math.max(w0, h0), Math.min(w0, h0)]]) {
        // the view between the hunter (off its left edge, in the pulse's reach) and the second lantern (off its right edge)
        const camX = s.x + 300;
        assert.ok(camX + vw < HUNTED.lanterns[1], `the lantern is off the right edge (view ${Math.round(vw)})`);
        const sx = s.x - camX;
        assert.ok(sx < 0 && -sx <= pulseOf(OLD_THORN, easy), 'the hunter is off the left edge, inside its pulse reach: the pulse is on the LEFT');
        const g = edgeGlow(lanterns, camX, camX + vw);
        assert.ok(g && g.side === 1, `the lantern's glow is on the RIGHT edge (${JSON.stringify(g)}, view ${Math.round(vw)}x${Math.round(vh)})`);
      }
    });
  });

  test(`f (${setting}): a thrown thing's landing (the puzzle kit's noise) in its reach wakes it WARY to the spot, away from him, heard ONCE; out of its hearing, nothing`, () => {
    withJoin(setting, (sim, e) => {
      const heard = listen(e);
      // (a kit on this stage: the noise is the kit's own record, as puzzlePlay.ts noise() makes it when a thrown pebble lands)
      if (!e.kit) e.kit = new KitPlay({ rooms: [] }, e.platforms as never);
      const kit = e.kit!;
      const s = thorn(e);
      // he stands well left of it, on the moss; the pebble lands right of the head
      sim.stand(HUNTED.leaves[0] - 200, Y);
      for (let i = 0; i < 10; i++) sim.frame();
      const reach = NOISE.hear * (easy ? OLD_THORN.rail!.easyHear : 1);
      // out of its hearing: nothing (Easy hears less far: a landing Normal hears is out of Easy's reach)
      const far = s.x + (easy ? (reach + NOISE.hear) / 2 : reach + 60);
      (kit.noises as Noise[]).push({ x: far, y: Y, t: e.gameTime, r: NOISE.hear, from: 'land' });
      for (let i = 0; i < 10; i++) sim.frame();
      assert.equal(heard.filter((n) => n.from === 'thrown').length, 1, 'the landing reached the channel once');
      assert.equal(s.rail!.mood, 'asleep', `out of its hearing (${Math.round(far - s.x)} px; reach ${Math.round(reach)}): asleep`);
      // in reach: wary to the landing spot, and it goes there, away from him
      const near = s.x + 200;
      (kit.noises as Noise[]).push({ x: near, y: Y, t: e.gameTime, r: NOISE.hear, from: 'land' });
      const x0 = s.x;
      for (let i = 0; i < 30; i++) sim.frame();
      assert.equal(heard.filter((n) => n.from === 'thrown').length, 2, 'one throw, one hearing: never once a frame');
      assert.equal(s.rail!.mood, 'wary', 'wary at the landing');
      assert.ok(Math.abs(s.goalX - near) < 1e-6, `to the landing spot (${Math.round(s.goalX)})`);
      assert.ok(s.x > x0 && sim.p.x < x0, `it moves toward the spot, away from him (head ${Math.round(x0)} -> ${Math.round(s.x)}, he is at ${Math.round(sim.p.x)})`);
      // the kit's other noise (the bell) is its watchers', not the cast's
      (kit.noises as Noise[]).push({ x: near, y: Y, t: e.gameTime, r: NOISE.bellHear, from: 'bell' });
      for (let i = 0; i < 5; i++) sim.frame();
      assert.equal(heard.filter((n) => n.from === 'thrown' || n.from === 'bell').length, 2, 'a bell in the kit is not handed on');
    });
  });
}
