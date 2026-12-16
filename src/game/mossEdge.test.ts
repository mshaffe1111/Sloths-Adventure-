/**
 * THE LAST LIP (ENG-47A piece 6; pieces/edgeExitPiece.ts, the engine's carryPieces, direct/lay.ts Beat.edgeExit), on its toy row
 * (direct/edgeHarness.ts, 4-43) in the REAL engine, both settings:
 *   - at the shrine on the lip's edge the ending plays: he walks to the edge, steps off, the leaf opens and he sails down into the white,
 *     out from the edge; the stage's clear waits for it, then comes; no life is lost on the way down (it is no fall: a fall reported in
 *     mid-sail takes no life and does not move him, the engine's heroCarried guard), Dot says nothing;
 *   - a tap during it ends it at once (the clear comes);
 *   - the builder's check (planted): an edge no floor ends at, a ledge under the sail, and a white that would hide him early (its top
 *     more than EDGE_EXIT.sink over the sail's end), do not lay;
 *   - the carry hook moves nothing else (lead's condition 1, 9:11 PM ET): with no piece carrying him (1-1, which lays none, and this row
 *     before its shrine), a fall costs one life and sets him back at his flag exactly as the engine always did.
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
import { makeEngine } from './engineCoreHarness.ts';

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
      // (the engine's own loseLife, not RealPlay's stand-in: "no life lost" must be the engine's word, not the harness's)
      delete (r.e as { loseLife?: unknown }).loseLife;
      r.useRealInput();
      r.stand(T.start - 60, T.top);
      const lives0 = e.lives;
      let at = NaN, said = 0, maxY = -Infinity, maxX = -Infinity, poked = false, pokeMoved = 0;
      for (let i = 0; i < 30 * 30 && !e.isGameOver; i++) {
        const tap = tapAt !== undefined && !Number.isNaN(at) && e.gameTime - at >= tapAt && e.gameTime - at < tapAt + 1 / 30;
        r.frame(tap ? { press: true, jump: true } : { right: !e.exitTotemReached && (!e.mossRide || e.mossRide.v === 0) });
        if (e.exitTotemReached && Number.isNaN(at)) { at = e.gameTime; said = r.said.length; }
        if (!Number.isNaN(at)) { maxY = Math.max(maxY, r.p.y); maxX = Math.max(maxX, r.p.x); }
        // (a fall reported in mid-sail, as anything below the stage's floor line would: the carry keeps the life and the place)
        if (!Number.isNaN(at) && !poked && e.gameTime - at >= 1.5 && !e.isGameOver) {
          poked = true;
          const x = r.p.x;
          (e as unknown as { loseLife(r: string): void }).loseLife('pit');
          pokeMoved = Math.abs(r.p.x - x);
        }
      }
      return { reached: !Number.isNaN(at), over: e.isGameOver, held: e.gameTime - at, drop: maxY - T.floor, out: maxX - T.edge, lives: lives0 - e.lives, poked, pokeMoved, said: r.said.slice(said).map((q) => q.text) };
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
    assert.ok(g.poked, 'the mid-sail fall was never reported');
    assert.equal(g.lives, 0, 'a life lost in the ending');
    assert.ok(g.pokeMoved < 10, `the mid-sail fall moved him ${g.pokeMoved.toFixed(0)} px`);
    assert.deepEqual(g.said, [], 'Dot spoke');
  });

  test(`${s}: a tap during the ending ends it at once`, () => {
    const g = ending(s, 1.0);
    assert.ok(g.over && g.held < 1.3, `the clear came ${g.held.toFixed(2)} s after the shrine`);
    assert.equal(g.lives, 0);
  });
}

test('the builder\'s check (planted): an edge no floor ends at, a ledge under the sail, and a white that hides him early, do not lay', () => {
  const nofloor = edgeToyLayout('normal');
  nofloor.beats[2].edgeExit = { x: T.edge - 200, floor: T.floor, dir: 1, drop: T.drop };
  assert.throws(() => lay('normal', nofloor), /no floor at .* ends there/);
  const ledge = edgeToyLayout('normal');
  ledge.beats[2].floors = [...ledge.beats[2].floors!, { x0: T.edge + 100, x1: T.edge + 300, y: T.floor + 300, style: 'moss_stone', thin: 24 }];
  assert.throws(() => lay('normal', ledge), /sail down meets platform/);
  // (the white 300 px under the lip of a 700 px sail: he would be hidden behind it for the ending's last two seconds)
  const early = edgeToyLayout('normal');
  early.beats[2].mist = { x0: T.edge, x1: T.width, top: T.floor + 300 };
  assert.throws(() => lay('normal', early), /the last lip's white \(top 1300\) must lie 200 px or less over the sail's end/);
});

/** a fall with no piece carrying him: one life, then (after the life-lost beat) one set-back, at his flag: the engine's own loseLife and
 *  stepDown, as before the carry hook */
function fallNotCarried(e: unknown, frame: () => void) {
  const g = e as { lives: number; heroCarried: boolean; checkpoint: { x: number; y: number }; player: { x: number; y: number }; loseLife(r: string): void; respawnAtCheckpoint(...a: unknown[]): void };
  const lives = g.lives;
  let respawns = 0;
  const respawn = g.respawnAtCheckpoint.bind(g);
  g.respawnAtCheckpoint = (...a: unknown[]) => { respawns++; return respawn(...a); };
  g.player.x += 400;
  g.loseLife('pit');
  const lost = lives - g.lives;
  for (let i = 0; i < 90 && respawns === 0; i++) frame(); // (the life-lost beat, stepDown, then the flag)
  return { carried: g.heroCarried, lost, respawns, dx: Math.abs(g.player.x - g.checkpoint.x) };
}

test('the carry hook moves nothing else: no piece carrying him, a fall costs one life and sets him back at his flag (1-1, and 4-43 before its shrine)', () => {
  const { e } = makeEngine('1-1');
  (e as unknown as { update(dt: number): void }).update(1 / 30);
  const a = fallNotCarried(e, () => (e as unknown as { update(dt: number): void }).update(1 / 30));
  assert.deepEqual({ carried: a.carried, lost: a.lost, respawns: a.respawns }, { carried: false, lost: 1, respawns: 1 }, '1-1');
  assert.ok(a.dx < 80, `1-1: set back ${a.dx.toFixed(0)} px from his flag`);
  DIRECT_LEVELS[EDGE_TOY] = { id: EDGE_TOY, layouts: [{ normal: edgeToyLayout('normal'), easy: edgeToyLayout('easy') }] };
  const b = withFixtureConfig(threadFixtureLevel(EDGE_TOY), () => {
    const r = new RealPlay(EDGE_TOY, 1);
    r.safe = false;
    delete (r.e as { loseLife?: unknown }).loseLife; // (RealPlay stands in for loseLife: this is the engine's own, from its prototype)
    r.stand(T.start - 60, T.top);
    for (let i = 0; i < 5; i++) r.frame({});
    return fallNotCarried(r.e, () => r.frame({}));
  });
  assert.deepEqual({ carried: b.carried, lost: b.lost, respawns: b.respawns }, { carried: false, lost: 1, respawns: 1 }, '4-43 before the shrine');
  assert.ok(b.dx < 80, `4-43: set back ${b.dx.toFixed(0)} px from his flag`);
});
