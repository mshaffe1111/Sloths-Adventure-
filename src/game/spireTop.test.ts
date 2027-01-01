/**
 * 4-9's pieces 5 and 6 (toy 4-76 direct/spireTopHarness.ts; ENG-49B):
 *   THE LOOK DOWN (pieces/lookDownPiece.ts): standing still on its spot LOOK.settle s, the view widens down past the foot to the white
 *   (the engine's framed view, PieceHost.frame, him whole in it), held LOOK.hold s; any move ends it at once; once a visit; the row's
 *   line said as it begins, once. In the real engine, both settings. Plant: the hold cut to 0 -> "it holds" red.
 *   HER DOOR: the exit is her door's mouth (spire.ts exitDoor) on her ledge; stepping onto her ledge lets the feather go, and it drifts
 *   down onto the ledge before her door; every bot climbs to her door with no rescue. (Clearing 4-9 goes straight on into 4-10's intro,
 *   her line said there once: screenFlow.ts straightOnTo, screenFlow.test.ts; 4-9's config sets it with the level.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { buildThreadFixtureStage, threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { LOOK, stepLook, type LookRow, type LookState } from './pieces/lookDownPiece.ts';
import { spireKindFaults } from './spire/spireKinds.ts';
import { SPIRE_TOP_TOY, spireTopLayout, spireTopSpec, TOP_ROW } from './direct/spireTopHarness.ts';
import { firstTimer } from '../../tools/inspect/firsttimer.ts';
import { loadInventory } from './art/catalogFiles.ts';
import { GameEngine } from './engine.ts';
import { GATE_H } from './stageArt.ts';
import { AHEAD, HUD_BAND } from './cameraFollow.ts';
import { COURSE, WALL_H, wallTiles } from './spire/spireArt.ts';
import { circ } from './spire/spire.ts';
import { DOOR } from './spire/spireDoor.ts';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';

type S = 'normal' | 'easy';
function inToy<R>(s: S, fn: (make: () => RealPlay) => R): R {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_TOP_TOY] = { id: SPIRE_TOP_TOY, layouts: [{ normal: spireTopLayout('normal'), easy: spireTopLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_TOP_TOY), () => fn(() => new RealPlay(SPIRE_TOP_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[SPIRE_TOP_TOY];
    setDifficulty('normal');
  }
}
const row = (): LookRow => buildThreadFixtureStage(threadFixtureLevel(SPIRE_TOP_TOY), 'normal').looks![0];

test('the look\'s rule: still on the spot LOOK.settle s begins it; it holds LOOK.hold s; a move ends it; once', () => {
  const r = row(), x = (r.x0 + r.x1) / 2;
  let st: LookState = { phase: 'wait', still: 0 }, began = 0, t = 0;
  for (; t < 6; t += 1 / 30) { const o = stepLook(r, st, x, r.floor, 0, true, 1 / 30); st = o.st; if (o.began) began = t; if (st.phase === 'done') break; }
  assert.ok(Math.abs(began - LOOK.settle) < 0.05, `began at ${began}`);
  assert.ok(Math.abs(t - began - LOOK.hold) < 0.1, `held ${t - began}`);
  // a move ends it at once
  st = { phase: 'look', t: 0.4 };
  assert.equal(stepLook(r, st, x, r.floor, 120, true, 1 / 30).st.phase, 'done');
  // walking through never starts it
  st = { phase: 'wait', still: 0 };
  for (let i = 0; i < 60; i++) st = stepLook(r, st, x, r.floor, 200, true, 1 / 30).st;
  assert.equal(st.phase, 'wait');
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine the look widens the view down to the white, holds, comes back; a move ends it; the line once`, () => {
    inToy(s, (make) => {
      const r = make(), e = r.e as unknown as { camFrame: { y1: number } | null }, lk = row();
      r.useRealInput();
      r.stand((lk.x0 + lk.x1) / 2, lk.floor);
      let framed = 0, firstAt = -1;
      for (let i = 0; i < 150; i++) {
        r.frame({});
        if (e.camFrame && e.camFrame.y1 === lk.down) { framed++; if (firstAt < 0) firstAt = i / 30; }
      }
      assert.ok(firstAt > 0 && Math.abs(firstAt - LOOK.settle) < 0.1, `${s}: began at ${firstAt}`);
      assert.ok(Math.abs(framed / 30 - LOOK.hold) < 0.1, `${s}: held ${framed / 30} s`);
      assert.equal(r.said.filter((q) => q.text === TOP_ROW.say).length, 1, `${s}: the line once`);
      // once a visit: standing on, it does not come again
      for (let i = 0; i < 90; i++) r.frame({});
      assert.equal(e.camFrame, null);
      // a move ends it at once
      const q = make(), qe = q.e as unknown as { camFrame: unknown };
      q.useRealInput();
      q.stand((lk.x0 + lk.x1) / 2, lk.floor);
      for (let i = 0; i < 30; i++) q.frame({});
      assert.ok(qe.camFrame, `${s}: looking`);
      for (let i = 0; i < 3; i++) q.frame({ right: true });
      assert.equal(qe.camFrame, null, `${s}: a move ended the look`);
    });
  });

  test(`${s}: her door: the exit is her door's mouth on her ledge, the feather lets go as he steps onto it and lies before her door`, () => {
    setDifficulty(s);
    const st = buildThreadFixtureStage(threadFixtureLevel(SPIRE_TOP_TOY), s);
    const door = spireTopSpec().exitDoor!;
    assert.equal(st.exitTotemX, door.x);
    assert.deepEqual(spireKindFaults(st), []);
    const f = st.feathers![0];
    assert.equal(f.to.floor, door.y);
    assert.ok(f.to.x < door.x && door.x - f.to.x < 200, 'the feather lies before her door');
    setDifficulty('normal');
  });
}

test('PLANT: the look\'s hold cut to nothing (LOOK.hold 0) in the real engine: the view is framed for no time, so "it holds" goes red', () => {
  const L = LOOK as unknown as { hold: number }, was = L.hold;
  L.hold = 0;
  try {
    inToy('normal', (make) => {
      const r = make(), e = r.e as unknown as { camFrame: { y1: number } | null }, lk = row();
      r.useRealInput();
      r.stand((lk.x0 + lk.x1) / 2, lk.floor);
      let framed = 0;
      for (let i = 0; i < 150; i++) { r.frame({}); if (e.camFrame && e.camFrame.y1 === lk.down) framed++; }
      assert.ok(Math.abs(framed / 30 - was) >= 0.1, `planted: held ${framed / 30} s, the check would pass`);
      console.log(`# planted: hold 0 -> framed ${framed / 30} s (the check wants ${was})`);
    });
  } finally {
    L.hold = was;
  }
});

for (const [name, by] of Object.entries(CAST_BOTS)) for (const [setting, who] of Object.entries(by)) {
  test(`the bots: ${name} ${setting} climbs to her door, with no rescue`, () => {
    inToy(setting as S, () => {
      const r = firstTimer(SPIRE_TOP_TOY, 1, who!, { cap: 120, realInput: true });
      assert.equal(r.end, 'shrine', `${name} ${setting}: ended ${r.end} at ${r.time} s (${JSON.stringify(r.stuck).slice(0, 300)})`);
      assert.deepEqual(r.stuck.filter((q) => (q as { rescued?: boolean }).rescued), [], `${name} ${setting}: rescued`);
      console.log(`# ${name} ${setting}: her door at ${r.time} s`);
    });
  });
}

test('the painted rock: the wall goes round C in whole tiles near its painted width, and the crown sits on a whole course (the rock\'s top on a mortar line)', async () => {
  const s = spireTopSpec();
  const inv = await loadInventory(4);
  const wall = inv.rows.find((r) => r.file === 'src/assets/w4-49/spire-wall.webp');
  assert.ok(wall && wall.w && wall.h, 'the wall has its catalog row');
  // (sixteen courses a tile, at TS 2: ENG-SPIREFOOT 2)
  assert.equal(wall.h / 2, WALL_H);
  const W = Math.round(circ(s) * 2), n = wallTiles(W, wall.w);
  assert.ok(Math.abs(W / n / wall.w - 1) < 0.1, `${n} tiles of ${(W / n).toFixed(1)} px round C: within 10% of the painted ${wall.w}`);
  // (the wall starts on a mortar line at the ring line; a whole number of courses from it is one)
  assert.equal(((s.ringY - s.top) % COURSE + COURSE) % COURSE, 0, `the rock's top ${s.top} is ${(s.ringY - s.top) % COURSE} px off a mortar line`);
  assert.ok(s.top < s.herLedge!.y - DOOR.h, 'the crown stands over her door, not across it');
});

test('at the spire\'s top the view keeps what stands on the top ledge under the HUD band: the exit\'s gate and its call, upright and sideways, his feet in view', () => {
  setDifficulty('normal');
  DIRECT_LEVELS[SPIRE_TOP_TOY] = { id: SPIRE_TOP_TOY, layouts: [{ normal: spireTopLayout('normal'), easy: spireTopLayout('easy') }] };
  try {
    for (const [w, h] of [[412, 915], [915, 412]] as const) {
      const r = withFixtureConfig(threadFixtureLevel(SPIRE_TOP_TOY), () => new RealPlay(SPIRE_TOP_TOY, 1));
      const e = r.e as unknown as { camera: { y: number; viewportHeight: number }; zoom: number; updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; stop(): void };
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      try {
        const ex = r.stage.exitTotemX, ey = r.stage.exitTotemY;
        for (const x of [ex - 160, ex - 60]) {
          r.stand(x, ey);
          for (let i = 0; i < 90; i++) r.frame();
          const band = (h > w ? HUD_BAND.port : HUD_BAND.land) / e.zoom, c = e.camera;
          const where = `${w}x${h} at ${x}: view top ${c.y.toFixed(1)}, the gate's top ${ey - GATE_H}, the band ${band.toFixed(1)}`;
          assert.ok(c.y <= ey - GATE_H - band + 0.5, `${where}: the gate's top is under the HUD band`);
          assert.ok(r.p.y <= c.y + c.viewportHeight * AHEAD.heroPad.b + 0.5, `${where}: his feet in view`);
        }
      } finally {
        e.stop();
      }
    }
  } finally {
    delete DIRECT_LEVELS[SPIRE_TOP_TOY];
  }
});
