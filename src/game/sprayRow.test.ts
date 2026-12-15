/**
 * THE SPRAY LIFT (ENG-42A P3; pieces/fallsPiece.ts, direct/lay.ts Beat.sprays, on the spray toy direct/sprayHarness.ts, 4-86):
 *   - a spray is World 4's warm air, ONE list for the engine and the level check (proto.w4.updrafts is the stage's updrafts), as 4-7 lays it;
 *   - the level check rides it to the high ledge, and without it the high ledge is out of reach (the lift is the only way up);
 *   - the builder's check refuses a spray with no floor, one too short to lift, or one with a shelf in its column;
 *   - flown in the REAL engine on the game's InputEngine, both settings: step off the low path into the spray with Jump held, the leaf
 *     opens, the spray lifts him past the high ledge with margin and he drifts onto it;
 *   - the falls piece draws the fall behind the ground and the spray behind him (its layers).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, sprayFaults, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { SPRAY_ROW as T, SPRAY_TOY, sprayToyLayout } from './direct/sprayHarness.ts';
import { FALLS_PIECE } from './pieces/fallsPiece.ts';

type Setting = 'normal' | 'easy';
const lay = (s: Setting, L: DirectLayout = sprayToyLayout(s)) => layDirect(threadFixtureLevel(SPRAY_TOY), L, s);

test('a spray is World 4\'s warm air: one list for the engine and the level check', () => {
  const st = lay('normal') as ReturnType<typeof lay> & { proto: { w4?: { updrafts?: unknown[] } } };
  assert.equal(st.updrafts!.length, 1);
  assert.deepEqual(st.updrafts![0], { x0: T.basin0 + T.sprayIn, x1: T.basin1, top: T.high - T.over, bottom: T.basin });
  assert.equal(st.proto.w4?.updrafts, st.updrafts, 'the engine lifts in the very air the check rides');
  assert.deepEqual(st.sprays, st.updrafts, 'and the piece draws it there');
  assert.equal(st.cascades!.length, 1);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the level check rides the spray to the high ledge; without it the high ledge is out of reach`, () => {
    setDifficulty(s);
    const st = lay(s);
    assert.deepEqual(validateStage(st).errors, []);
    const none = validateStage({ ...st, updrafts: [] });
    assert.ok(none.errors.some((e) => /exit platform .* not reachable/.test(e)), JSON.stringify(none.errors));
    setDifficulty('normal');
  });
}

test('the builder\'s check: a spray on no floor, too short, or with a shelf in its column does not lay', () => {
  const ok = { platforms: lay('normal').platforms, world: { width: T.width, height: 1300 } };
  const u = { x0: T.basin0 + T.sprayIn, x1: T.basin1, top: T.high - T.over, bottom: T.basin };
  assert.deepEqual(sprayFaults([], [u], ok.platforms, ok.world), []);
  assert.match(sprayFaults([], [{ ...u, bottom: T.basin - 40 }], ok.platforms, ok.world).join(), /stands on no floor/);
  assert.match(sprayFaults([], [{ ...u, top: T.basin - 100 }], ok.platforms, ok.world).join(), /no lift/);
  const shelf = [...ok.platforms, { id: 99, x: u.x0 + 20, y: 600, width: 80, height: 24, type: 'solid' }];
  assert.match(sprayFaults([], [u], shelf as never, ok.world).join(), /stands in its column/);
  const bad = sprayToyLayout('normal');
  bad.beats[1].sprays = [{ ...bad.beats[1].sprays![0], floor: T.basin - 40 }];
  assert.throws(() => lay('normal', bad), /spray .* stands on no floor/);
});

test('the falls piece: the fall behind the ground, the spray behind him', () => {
  const p = FALLS_PIECE.start(lay('normal'), {} as never)!;
  assert.ok(p);
  assert.deepEqual([...p.layers], ['under', 'world']);
});

/** a real flight: from a stand on the low path, walk right off its lip into the spray with Jump held, ride it to its top, then steer
 *  onto the high ledge; up to 12 s. `top`: his feet's highest (the lift's reach over the ledge is its margin) */
function fly(s: Setting) {
  setDifficulty(s);
  DIRECT_LEVELS[SPRAY_TOY] = { id: SPRAY_TOY, layouts: [{ normal: sprayToyLayout('normal'), easy: sprayToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPRAY_TOY), () => {
      const r = new RealPlay(SPRAY_TOY, 1);
      r.useRealInput();
      r.stand(T.basin0 - 160, T.low);
      let top = Infinity, landed: { x: number; y: number } | null = null, leafAt = -1, pressed = false;
      for (let i = 0; i < 360 && !landed; i++) {
        // (a jump pressed at the lip and kept held: the touch layer's press, then his thumb stays on the glass)
        // (in the column he lets the stick go and rides it up; once the rise stops (its top) he steers right, onto the ledge)
        const near = r.p.x >= T.basin0 - 30;
        const riding = r.p.x >= T.basin0 + T.sprayIn + 40 && !(top < T.high && r.p.vy >= 0);
        r.frame({ right: !riding, ...(near ? (pressed ? { jump: true } : { press: true, jump: true }) : {}) });
        if (near) pressed = true;
        if (!r.p.grounded) top = Math.min(top, r.p.y);
        if ((r.e as unknown as { glide: { on: boolean } }).glide.on && leafAt < 0) leafAt = i;
        if (r.p.grounded && Math.abs(r.p.y - T.high) < 1 && r.p.x > T.basin1) landed = { x: r.p.x, y: r.p.y };
      }
      return { landed, top, leafAt };
    });
  } finally {
    delete DIRECT_LEVELS[SPRAY_TOY];
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: flown in the real engine, the spray lifts his open leaf past the high ledge and he drifts onto it`, (t) => {
    const f = fly(s);
    t.diagnostic(`${s}: leaf open at frame ${f.leafAt}, feet rose to ${Math.round(f.top)} (${Math.round(T.high - f.top)} px over the ledge), landed at x ${Math.round(f.landed?.x ?? -1)}`);
    assert.ok(f.leafAt >= 0, 'the leaf opened');
    assert.ok(f.landed, `he landed on the high ledge (his highest feet ${Math.round(f.top)})`);
    assert.ok(T.high - f.top >= 60, `with margin: his feet rose ${Math.round(T.high - f.top)} px over the ledge`);
  });
}
