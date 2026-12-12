/**
 * THE CLAW PITCH (ENG-41A P3 and P5; direct/clawHarness.ts, 4-82), on the REAL engine (RealPlay), both settings:
 *   P5  what a hand-made level lays for 4-1's climb: the loose rock (its one new row, Beat.rocks -> World 4's falling rocks, w4Play.ts):
 *       it falls on its cycle and hits him in its column, never under the overhang a step past it; the builder's check (rockRowFaults)
 *       refuses a cycle with no room, a rock with no floor and a rock over an overhang; the creep's root over the pit; the catch floors
 *       under the hop gaps (a miss costs a hop, never a life); the crumbling shelf whole again on every set-back; the leaf's skill card
 *       after the stage named 4-1, however it is made (skills.ts newlyLearned is by stage id)
 *   P3  Dot on his claw: at his front paw on the ground, up the vine and on the root (clawHold.ts clawSpot), drawn by the claw piece; the
 *       guide draws no second Dot (DotLight.held); at the first loose rock she tugs toward the overhang once, never again; the builder's
 *       check (clawFaults) refuses a tug outside a stretch, with no rock near, or toward no overhang
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, rockRowFaults } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLAW_TOY, CLAW_ROW as T, clawToyLayout } from './direct/clawHarness.ts';
import { rockAt, type RockDrop } from './rockfall.ts';
import { CLAW, clawFaults, clawSpot, newClaw, stepClaw, TUG } from './clawHold.ts';
import { newlyLearned } from './skills.ts';
import { piecesLight } from './pieces/index.ts';
import type { DotLight } from './dotLight.ts';

type Setting = 'easy' | 'normal';
const DT = 1 / 30;

test('P5: the rock row\'s check refuses a cycle with no room, no floor under it, and a column under an overhang (planted)', () => {
  const floor = [{ x: 0, y: 700, width: 2000 }];
  const ok: RockDrop = { x: 500, top: 240, land: 700, every: 5, warn: 1.4, offset: 0 };
  assert.deepEqual(rockRowFaults([ok], floor), []);
  assert.match(rockRowFaults([{ ...ok, every: 2 }], floor).join(), /rockFits/);
  assert.match(rockRowFaults([{ ...ok, land: 800 }], floor).join(), /no floor under it/);
  assert.match(rockRowFaults([ok], [...floor, { x: 480, y: 550, width: 100 }]).join(), /overhang is shelter/);
  assert.deepEqual(rockRowFaults([{ ...ok, land: 800, air: true }], [{ x: 0, y: 700, width: 400 }, { x: 600, y: 700, width: 1400 }]), [], 'an air rock over a gap needs no floor');
  // and the level's own check: the toy with its rock moved under the overhang does not lay
  const bad = clawToyLayout('normal');
  bad.beats[1].rocks = [{ x: (T.overhang[0] + T.overhang[1]) / 2, floor: T.ledge, every: 5, warn: 1.4 }];
  assert.throws(() => layDirect(threadFixtureLevel(CLAW_TOY), bad, 'normal'), /overhang is shelter/);
});

test('P3: his claw\'s place by what he does; the tug once, toward the overhang, never moving him', () => {
  assert.deepEqual(clawSpot({ x: 100, y: 700, facing: 1, climbing: false }), { x: 100 + CLAW.ground.dx, y: 700 + CLAW.ground.dy });
  assert.deepEqual(clawSpot({ x: 100, y: 700, facing: -1, climbing: true }), { x: 100 - CLAW.climb.dx, y: 700 + CLAW.climb.dy });
  assert.deepEqual(clawSpot({ x: 100, y: 700, facing: 1, climbing: false, hanging: true }), { x: 100 + CLAW.hang.dx, y: 700 + CLAW.hang.dy });
  const row = { stretches: [{ x0: 0, x1: 3000 }], tugs: [{ x: 1000, toward: 1500 }] };
  const s = newClaw();
  const p = { x: 1000, y: 700, facing: -1 as const, climbing: false };
  let most = 0, frames = 0;
  for (let i = 0; i < 60; i++) { stepClaw(s, row, p, DT); most = Math.max(most, s.x - clawSpot(p).x); if (s.tug) frames++; }
  assert.ok(Math.abs(most - TUG.lean) < 1, `she leans toward the overhang (+x) though he faces away: ${most}`);
  assert.ok(Math.abs(frames * DT - TUG.s) <= 2 * DT, 'for the tug\'s time');
  assert.equal(p.x, 1000, 'he is not moved');
  for (let i = 0; i < 60; i++) stepClaw(s, row, p, DT);
  assert.equal(s.tug, null, 'once: standing on at the spot, no second tug');
  // the check (planted)
  const g = { platforms: [{ x: 0, y: 700, width: 3000, height: 400 }, { x: 1420, y: 550, width: 180, height: 30 }], rocks: [{ x: 1250, land: 700 }] };
  assert.deepEqual(clawFaults(row, g), []);
  assert.match(clawFaults({ ...row, tugs: [{ x: 3500, toward: 1500 }] }, g).join(), /outside every claw stretch/);
  assert.match(clawFaults(row, { ...g, rocks: [] }).join(), /no falling rock/);
  assert.match(clawFaults({ ...row, tugs: [{ x: 1000, toward: 800 }] }, g).join(), /no overhang/);
});

test('P5: the leaf\'s skill card comes after the stage named 4-1, whatever made it (by stage id)', () => {
  assert.deepEqual(newlyLearned('4-1', new Set()).map((s) => s.id), ['glide']);
});

type Eng = {
  player: { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; hanging?: boolean; facing: 1 | -1; invincibleTimer: number; hp: number };
  gameTime: number; w4: { rocks?: unknown } | null; proto: { w4?: { rocks?: RockDrop[] } }; pieces: Array<{ kind: string; st?: { x: number; y: number; on: boolean; tug: unknown; done: Set<number> } }>;
  platforms: Array<{ type: string; broken?: boolean; x: number; y: number; width: number }>; ropes: Array<{ look?: string; required?: boolean; x0: number; x1: number }>;
  respawnAtCheckpoint(reason: string): void; stop(): void;
};

function pitch(setting: Setting) {
  setDifficulty(setting);
  DIRECT_LEVELS[CLAW_TOY] = { id: CLAW_TOY, layouts: [{ normal: clawToyLayout('normal'), easy: clawToyLayout('easy') }] };
  const r = withFixtureConfig(threadFixtureLevel(CLAW_TOY), () => new RealPlay(CLAW_TOY, 1));
  const e = r.e as unknown as Eng;
  const claw = () => e.pieces.find((q) => q.kind === 'claw')!.st!;
  /** set him standing at x on the floor at y */
  const stand = (x: number, y: number) => { Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); r.frame(); };
  return { r, e, claw, stand, done() { e.stop(); delete DIRECT_LEVELS[CLAW_TOY]; setDifficulty('normal'); } };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`${setting}: P5 the loose rock falls on its cycle, hits him in its column, never under the overhang; the root, the catch floors, the crumble whole on a set-back`, () => {
    const s = pitch(setting);
    try {
      const { r, e, stand } = s;
      const rock = e.proto.w4!.rocks![0];
      assert.ok(e.w4, 'World 4\'s play runs on the hand-made row');
      assert.equal(rock.x, T.rock.x);
      // under the overhang through two whole cycles: never hit (armour off)
      r.safe = false;
      stand((T.overhang[0] + T.overhang[1]) / 2, T.ledge);
      const hp0 = e.player.hp;
      const phases = new Set<string>();
      for (let i = 0; i < Math.round((2 * T.rock.every) / DT); i++) { r.frame(); e.player.invincibleTimer = 0; phases.add(rockAt(rock, e.gameTime).phase); }
      assert.deepEqual([...phases].sort(), ['fall', 'idle', 'shatter', 'warn'], 'its whole cycle passed');
      assert.equal(e.player.hp, hp0, 'never hit under the overhang');
      // in its column: hit within one cycle
      stand(T.rock.x, T.ledge);
      let hit = false;
      for (let i = 0; i < Math.round(T.rock.every / DT) + 5 && !hit; i++) { e.player.x = T.rock.x; r.frame(); hit = e.player.hp < hp0 || r.died; }
      assert.ok(hit, 'hit in its column');
      r.safe = true;
      // the creep: a root over the pit, the way on
      const root = e.ropes.find((q) => q.look === 'root');
      assert.ok(root && root.required && root.x0 < T.pit[0] && root.x1 > T.pit[1], 'the creep\'s root spans the pit');
      // a hop gap's catch floor: a miss lands 100 px down, no life
      r.died = false;
      stand((T.gaps[0][0] + T.gaps[0][1]) / 2, T.ledge - 40);
      e.player.grounded = false;
      for (let i = 0; i < 40 && !e.player.grounded; i++) r.frame();
      assert.ok(e.player.grounded && Math.abs(e.player.y - (T.ledge + T.catchDown)) < 2, `caught 100 down (y ${e.player.y})`);
      assert.equal(r.died, false, 'never a life');
      // the crumbling shelf breaks under him, and is whole again on a set-back
      stand((T.crumble[0] + T.crumble[1]) / 2, T.ledge);
      const shelf = e.platforms.find((q) => q.type === 'fragile')!;
      for (let i = 0; i < 120 && !shelf.broken; i++) { e.player.x = (T.crumble[0] + T.crumble[1]) / 2; r.frame(); }
      assert.ok(shelf.broken, 'it crumbled under him');
      e.respawnAtCheckpoint('pit');
      assert.equal(!!shelf.broken, false, 'whole again when he is set back');
    } finally {
      s.done();
    }
  });

  test(`${setting}: P3 Dot holds his claw on the ground, up the vine and on the root; the guide draws no second Dot; the tug once at the first rock`, () => {
    const s = pitch(setting);
    try {
      const { r, e, claw, stand } = s;
      /** (she is placed in the pieces' step, before the step's last move of his: within a frame's climb or creep of his claw) */
      const near = (want: { x: number; y: number }) => Math.abs(claw().x - want.x) < 12 && Math.abs(claw().y - want.y) < 12;
      // on the ground
      stand(400, T.low);
      assert.ok(claw().on && near(clawSpot(e.player)), 'at his paw on the ground');
      const L = { on: false } as DotLight;
      piecesLight(e.pieces as never, {} as never, L);
      assert.ok(L.on && L.held, 'the guide is told she is drawn on the stage');
      // up the vine
      for (let i = 0; i < 200 && e.player.x < T.vine - 4; i++) r.frame({ right: true });
      for (let i = 0; i < 60 && !e.player.climbing; i++) r.frame({ up: true });
      for (let i = 0; i < 10; i++) r.frame({ up: true });
      assert.ok(e.player.climbing, `he climbs (x ${Math.round(e.player.x)}, y ${Math.round(e.player.y)})`);
      assert.ok(near(clawSpot(e.player)) && claw().y < e.player.y - 80, 'at his paw up the vine');
      // the tug: at the first loose rock, once
      stand(T.tugAt - 200, T.ledge);
      let tugs = 0, was = false;
      for (let i = 0; i < 200 && e.player.x < T.tugAt + 80; i++) { r.frame({ right: true }); const on = !!claw().tug; if (on && !was) tugs++; was = on; }
      for (let i = 0; i < 40; i++) r.frame();
      for (let i = 0; i < 200 && e.player.x > T.tugAt - 150; i++) { r.frame({ left: true }); const on = !!claw().tug; if (on && !was) tugs++; was = on; }
      for (let i = 0; i < 200 && e.player.x < T.tugAt + 80; i++) { r.frame({ right: true }); const on = !!claw().tug; if (on && !was) tugs++; was = on; }
      assert.equal(tugs, 1, 'she tugs once, the first time');
      // on the root over the pit
      stand(T.pit[0] - 10, T.ledge);
      for (let i = 0; i < 120 && !e.player.hanging; i++) r.frame({ right: true, up: true, press: i === 0, jump: i < 8 });
      for (let i = 0; i < 8 && e.player.hanging; i++) r.frame({ right: true });
      if (e.player.hanging) assert.ok(near(clawSpot(e.player)), `at his paw on the root: Dot ${Math.round(claw().x)},${Math.round(claw().y)} paw ${JSON.stringify(clawSpot(e.player))} climbing ${e.player.climbing}`);
      else assert.fail(`he never hung from the root (x ${Math.round(e.player.x)}, y ${Math.round(e.player.y)})`);
    } finally {
      s.done();
    }
  });
}
