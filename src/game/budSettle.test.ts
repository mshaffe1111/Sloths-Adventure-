/**
 * THE BUD'S PAD SETTLES (ENG-43A-settle; DIRECT-43's dead end, the lead's ruling 12-15 3:44 PM): a bud whose pad stayed at its top for
 * good stranded him if he walked back across it and stepped off its near end into the room below (4-3's rooms 3 and 7, the 4-30 and
 * 4-32 toys): the pad gone up, no way back, Restart only.
 *   - in the REAL engine, both settings (4-30): he rides it up, walks back across it and off its near end; left empty, it settles back to
 *     its floor, its bloom open; he walks on and waits again, it lifts him again, and he goes on to the shrine;
 *   - the level check walks that back (puzzleCheck.ts patienceLocks): with pads that never settle, both bud toys are a dead end, named;
 *     with the engine's settle, neither is.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { kitSolved, patienceLocks } from './puzzleCheck.ts';
import { BUD_ROW as T, BUD_TOY, budToyLayout } from './direct/budHarness.ts';
import { STILL_TOY, stillToyLayout } from './direct/stillHarness.ts';
import type { GeneratedStage } from './stageGenerator.ts';

/** the level check's graph for a set of platforms, as levelCheck.ts validateStage builds it for patienceLocks */
const graphFor = (laid: GeneratedStage) => (platforms: GeneratedStage['platforms']) => {
  const plain = { ...kitSolved(laid), proto: { ...(laid as { proto?: object }).proto, w4: { ...(laid as { proto?: { w4?: object } }).proto?.w4, patience: undefined } } } as GeneratedStage;
  let g: CheckGraph | null = null;
  validateStage({ ...plain, platforms }, { walls: [], slots: false, inspect: (x) => { g = x; } });
  return g!;
};

test('the level check walks back off a risen pad: pads that never settle are a dead end on both bud toys, named; the settle clears it', () => {
  for (const [id, L] of [[BUD_TOY, budToyLayout('normal')], [STILL_TOY, stillToyLayout('normal')]] as Array<[string, DirectLayout]>) {
    const laid = layDirect(threadFixtureLevel(id), L, 'normal');
    const stuck = patienceLocks(laid, graphFor(laid), { settles: false });
    assert.ok(stuck.some((e) => /walking back off the start end of spot \d \(bud at x \d+\.\.\d+\)'s risen pad/.test(e)), `${id}: a pad that stays up is a dead end, named (${JSON.stringify(stuck)})`);
    assert.deepEqual(patienceLocks(laid, graphFor(laid)), [], `${id}: with the engine's settle, no dead end`);
    assert.ok(validateStage(laid).ok, `${id}: ${validateStage(laid).errors.join('; ')}`);
  }
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine he rides it up, walks back off its near end; it settles back, open; a second wait lifts him; on to the shrine`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[BUD_TOY] = { id: BUD_TOY, layouts: [{ normal: budToyLayout('normal'), easy: budToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(BUD_TOY), () => {
        const r = new RealPlay(BUD_TOY, 1);
        const pad = r.platforms.find((q) => q.art === 'bud' && q.x === T.pad0)!;
        // ride it up to the high floor
        for (let i = 0; i < 30 * 20 && r.p.x < T.pad0 + 50; i++) r.frame({ right: true });
        for (let i = 0; i < 30 * 14 && pad.y > T.high; i++) r.frame({});
        assert.ok(pad.y === T.high && Math.abs(r.p.y - T.high) < 2, `rode it up (${pad.y}, he ${r.p.y})`);
        // walk back across it and off its near end: down into the room below
        for (let i = 0; i < 30 * 4 && !(r.p.grounded && Math.abs(r.p.y - T.low) < 2); i++) r.frame({ left: true });
        for (let i = 0; i < 10; i++) r.frame({});
        assert.ok(r.p.grounded && Math.abs(r.p.y - T.low) < 2 && r.p.x < T.pad0, `off its near end, on the low floor (${r.p.x}, ${r.p.y})`);
        // left empty it settles back to its floor, its bloom open
        let f = 0;
        for (; f < 30 * 12 && pad.y < T.low; f++) r.frame({});
        t.diagnostic(`${s}: settled back in ${(f / 30).toFixed(1)} s`);
        assert.equal(pad.y, T.low, 'it settled back to its floor');
        assert.equal(r.e.w4!.spot(0).level, 1, 'its bloom stays open');
        // he walks on and waits: it lifts him again, and he goes on to the shrine
        for (let i = 0; i < 30 * 4 && r.p.x < T.pad0 + 50; i++) r.frame({ right: true });
        for (let i = 0; i < 30 * 14 && pad.y > T.high; i++) r.frame({});
        assert.ok(pad.y === T.high && Math.abs(r.p.y - T.high) < 2, `a second wait lifted him (${pad.y}, he ${r.p.y})`);
        for (let i = 0; i < 30 * 40 && !(r.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) r.frame(r.e.w4!.exitShut() === null || r.p.x < T.great0 ? { right: true } : {});
        assert.ok((r.e as unknown as { exitTotemReached: boolean }).exitTotemReached, 'on to the shrine: no dead end');
      });
    } finally {
      delete DIRECT_LEVELS[BUD_TOY];
      setDifficulty('normal');
    }
  });
}
