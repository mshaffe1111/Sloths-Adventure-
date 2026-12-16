/**
 * THE LAST LIP (ENG-47A piece 6; pieces/edgeExitPiece.ts, the engine's carryPieces, direct/lay.ts Beat.edgeExit), on its toy row
 * (direct/edgeHarness.ts, 4-43) in the REAL engine, both settings:
 *   - at the shrine on the lip's edge the ending plays: he walks to the edge, steps off, the leaf opens and he sails down into the white,
 *     out from the edge; the stage's clear waits for it, then comes; no life is lost on the way down (it is no fall), Dot says nothing;
 *   - a tap during it ends it at once (the clear comes);
 *   - the builder's check (planted): an edge no floor ends at, and a ledge under the sail, do not lay.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { EDGE_ROW as T, EDGE_TOY, edgeToyLayout } from './direct/edgeHarness.ts';
import { EDGE_EXIT } from './pieces/edgeExitPiece.ts';

type Setting = 'normal' | 'easy';
const lay = (s: Setting, L: DirectLayout = edgeToyLayout(s)) => layDirect(threadFixtureLevel(EDGE_TOY), L, s);
type Eng = { mossRide: { v: number } | null; exitTotemReached: boolean; isGameOver: boolean; lives: number; gameTime: number };

/** from the top to the shrine (Right on the floors, nothing on the slope); `tapAt`: seconds into the ending a tap ends it */
function ending(s: Setting, tapAt?: number) {
  setDifficulty(s);
  DIRECT_LEVELS[EDGE_TOY] = { id: EDGE_TOY, layouts: [{ normal: edgeToyLayout('normal'), easy: edgeToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(EDGE_TOY), () => {
      const r = new RealPlay(EDGE_TOY, 1);
      const e = r.e as unknown as Eng;
      r.useRealInput();
      r.stand(T.start - 60, T.top);
      const lives0 = e.lives;
      let at = NaN, said = 0, maxY = -Infinity, maxX = -Infinity;
      for (let i = 0; i < 30 * 30 && !e.isGameOver; i++) {
        const tap = tapAt !== undefined && !Number.isNaN(at) && e.gameTime - at >= tapAt && e.gameTime - at < tapAt + 1 / 30;
        r.frame(tap ? { press: true, jump: true } : { right: !e.exitTotemReached && (!e.mossRide || e.mossRide.v === 0) });
        if (e.exitTotemReached && Number.isNaN(at)) { at = e.gameTime; said = r.said.length; }
        if (!Number.isNaN(at)) { maxY = Math.max(maxY, r.p.y); maxX = Math.max(maxX, r.p.x); }
      }
      return { reached: !Number.isNaN(at), over: e.isGameOver, held: e.gameTime - at, drop: maxY - T.floor, out: maxX - T.edge, lives: lives0 - e.lives, said: r.said.slice(said).map((q) => q.text) };
    });
  } finally {
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: at the lip's shrine he steps off and sails down into the white; the clear waits for it; no life lost, no word`, () => {
    setDifficulty(s);
    assert.deepEqual(validateStage(lay(s)).errors, []);
    setDifficulty('normal');
    const g = ending(s);
    assert.ok(g.reached && g.over, JSON.stringify(g));
    assert.ok(g.held >= EDGE_EXIT.drift, `the clear came ${g.held.toFixed(2)} s after the shrine, before the sail down was over`);
    assert.ok(g.held <= EDGE_EXIT.drift + 2, `the ending held ${g.held.toFixed(2)} s`);
    assert.ok(g.drop >= T.drop - 2, `he sailed down only ${g.drop.toFixed(0)} px`);
    assert.ok(g.out > 100, `he sailed out only ${g.out.toFixed(0)} px from the edge`);
    assert.equal(g.lives, 0, 'a life lost in the ending');
    assert.deepEqual(g.said, [], 'Dot spoke');
  });

  test(`${s}: a tap during the ending ends it at once`, () => {
    const g = ending(s, 1.0);
    assert.ok(g.over && g.held < 1.3, `the clear came ${g.held.toFixed(2)} s after the shrine`);
    assert.equal(g.lives, 0);
  });
}

test('the builder\'s check (planted): an edge no floor ends at, and a ledge under the sail, do not lay', () => {
  const nofloor = edgeToyLayout('normal');
  nofloor.beats[2].edgeExit = { x: T.edge - 200, floor: T.floor, dir: 1, drop: T.drop };
  assert.throws(() => lay('normal', nofloor), /no floor at .* ends there/);
  const ledge = edgeToyLayout('normal');
  ledge.beats[2].floors = [...ledge.beats[2].floors!, { x0: T.edge + 100, x1: T.edge + 300, y: T.floor + 300, style: 'moss_stone', thin: 24 }];
  assert.throws(() => lay('normal', ledge), /sail down meets platform/);
});
