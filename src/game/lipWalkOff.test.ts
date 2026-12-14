// The lip hoist (engine.ts, World 3 and 5's step help: a body a little way over a ledge's corner with its feet just under the top is
// hoisted onto it) never catches one WALKING OFF that end, moving away (ENG-39B: carrying the pup off the bank on the lane toy 3-79 the
// kid was put back on the lip every other frame for 40 s). Planted where it bit: on the bank's left lip, walking left with the pup.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setDifficulty } from './difficulty.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PANGOLIN_ROW, PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';
import type { DirectLayout } from './direct/lay.ts';
import { LIP_IN } from './engine.ts';

for (const setting of ['normal', 'easy'] as const) {
  test(`walking off a ledge's end with his hands full is never hoisted back onto its lip (${setting})`, () => {
    setDifficulty(setting);
    // (the toy without her want: the kit's carry, or the engine's lip, alone; her rolls are pangolinLane.test.ts's and helpBots.ts's)
    const noMum = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map(({ wants: _w, ...b }) => b) });
    DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: noMum(pangolinToyLayout('normal')), easy: noMum(pangolinToyLayout('easy')) }] };
    const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
    const e = r.e as unknown as { player: { x: number; y: number; vx: number; grounded: boolean; width: number }; kit: { heldThing(): unknown } };
    const p = e.player;
    // (onto the bank, beside the pup, and pick it up)
    for (let i = 0; i < 30 * 30 && !(p.grounded && p.y === PANGOLIN_ROW.bank.y && p.x >= PANGOLIN_ROW.pup - 10); i++) {
      r.frame(p.x > PANGOLIN_ROW.bank.x - 60 && p.x < PANGOLIN_ROW.bank.x && p.grounded ? { right: true, press: true, jump: true } : { right: true, jump: !p.grounded });
    }
    for (let i = 0; i < 15; i++) r.frame();
    r.frame({ punch: true });
    for (let i = 0; i < 10; i++) r.frame();
    assert.ok(e.kit.heldThing(), 'he holds the pup');
    // (at the bank's left lip, a step from its end, walking left: where the kid stood)
    for (let i = 0; i < 30 * 4 && p.x > PANGOLIN_ROW.bank.x - p.width / 2 + LIP_IN - 6; i++) r.frame({ left: true });
    let left = false;
    for (let i = 0; i < 30 * 3 && !left; i++) {
      r.frame({ left: true });
      left = p.grounded && p.y === PANGOLIN_ROW.floor;
    }
    assert.ok(left, `he walked off down to the floor (at ${Math.round(p.x)}, ${Math.round(p.y)})`);
  });
}

// (ENG-LIP: only one going on AWAY is let fall. One that slips a pixel off the end with his thumb pressed back toward the ledge, turning
//  back, still takes its lip, as the hoist always gave him: 2-2's child on Normal, seed 1, at a block's left end, x 10,145. RED if the
//  thumb is not read. Normal only: on Easy this walk-off never comes to the lip at all, on the base as with the fix, so there is no
//  catch there to keep)
for (const setting of ['normal'] as const) {
  test(`one slipping off a ledge's end with his thumb pressed back toward it still takes its lip (${setting})`, () => {
    setDifficulty(setting);
    const noMum = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map(({ wants: _w, ...b }) => b) });
    DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: noMum(pangolinToyLayout('normal')), easy: noMum(pangolinToyLayout('easy')) }] };
    const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
    const e = r.e as unknown as { player: { x: number; y: number; vx: number; grounded: boolean; width: number }; kit: { heldThing(): unknown } };
    const p = e.player;
    for (let i = 0; i < 30 * 30 && !(p.grounded && p.y === PANGOLIN_ROW.bank.y && p.x >= PANGOLIN_ROW.pup - 10); i++) {
      r.frame(p.x > PANGOLIN_ROW.bank.x - 60 && p.x < PANGOLIN_ROW.bank.x && p.grounded ? { right: true, press: true, jump: true } : { right: true, jump: !p.grounded });
    }
    for (let i = 0; i < 15; i++) r.frame();
    r.frame({ punch: true });
    for (let i = 0; i < 10; i++) r.frame();
    assert.ok(e.kit.heldThing(), 'he holds the pup');
    // (walking left off the bank's left end at the carry pace; the frame his feet leave it, the thumb turns back right)
    let off = false;
    for (let i = 0; i < 30 * 6 && !off; i++) {
      r.frame({ left: true });
      off = !p.grounded;
    }
    assert.ok(off, `he walked off the bank's end (at ${Math.round(p.x)}, ${Math.round(p.y)})`);
    const vxOff = p.vx;
    let back = false;
    for (let i = 0; i < 30 && !back; i++) {
      r.frame({ right: true });
      back = p.grounded && p.y === PANGOLIN_ROW.bank.y;
    }
    assert.ok(vxOff < 0, `he was going away as he slipped off (vx ${Math.round(vxOff)})`);
    assert.ok(back, `turning back, he took the lip and stands on the bank (at ${Math.round(p.x)}, ${Math.round(p.y)})`);
  });
}
