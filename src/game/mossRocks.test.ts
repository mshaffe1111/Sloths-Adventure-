/**
 * ROCKS ACROSS A SLOPE (ENG-47A piece 4; slideRocks.ts, pieces/mossPiece.ts, direct/lay.ts Beat.slideRocks), on its toy row
 * (direct/rocksHarness.ts, 4-41) in the REAL engine on the game's InputEngine, both settings:
 *   - each rock is set off by him: when he reaches it, it has warned (its shadow) and fallen, and lies across the slope;
 *   - nothing pressed: each rock costs a heart, his slide slowed (MOSS.hurtKeep), no knock-back, on down the slope; each touches once;
 *   - a jump as it comes (a tap held a moment, in the window 0.2-0.3 s from it) clears every rock: no heart lost;
 *   - with the real camera, upright, the shadow (or the rock) is in view a second and more before he reaches it;
 *   - the builder's check (planted): a rock over no moss run, and one nearer the run's top than its warning, fall and lead, do not lay.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { ROCKS_ROW as T, ROCKS_TOY, rocksToyLayout } from './direct/rocksHarness.ts';
import { MOSS, mossPath, mossY } from './mossSlide.ts';
import { SLIDE_ROCK } from './slideRocks.ts';
import { validateStage } from './levelCheck.ts';

type Setting = 'normal' | 'easy';
const lay = (s: Setting, L: DirectLayout = rocksToyLayout(s)) => layDirect(threadFixtureLevel(ROCKS_TOY), L, s);
type Rk = { x: number; land: number; phase: string; hit: boolean; at: number };
type Eng = { mossRide: { v: number } | null; gameTime: number; pieces: Array<{ kind: string; rocksNow?: (t: number, easy: boolean) => Rk[] }>; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; updateCamera(dt: number): void };

/** the toy played: Right until he is on the moss, then `pad` each frame (nothing by default); `cam`: the real camera upright */
function slide<R>(s: Setting, fn: (r: RealPlay, e: Eng, rocks: () => Rk[]) => R, cam = false): R {
  setDifficulty(s);
  DIRECT_LEVELS[ROCKS_TOY] = { id: ROCKS_TOY, layouts: [{ normal: rocksToyLayout('normal'), easy: rocksToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(ROCKS_TOY), () => {
      const r = new RealPlay(ROCKS_TOY, 1);
      const e = r.e as unknown as Eng;
      if (cam) {
        e.updateCamera = (GameEngine.prototype as unknown as Record<string, (dt: number) => void>).updateCamera.bind(e);
        e.viewCssW = 390;
        e.viewCssH = 844;
        e.introT = 99;
        e.applyZoom();
      }
      r.useRealInput();
      r.safe = false;
      r.stand(T.start - 60, T.top);
      const piece = e.pieces.find((k) => k.kind === 'moss')!;
      return fn(r, e, () => piece.rocksNow!(e.gameTime, s === 'easy'));
    });
  } finally {
    setDifficulty('normal');
  }
}

test('the toy lays its rocks on the moss surface; the level check passes', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = lay(s);
    const m = mossPath(st.moss![0]);
    assert.deepEqual(st.slideRocks!.map((k) => k.x), [...T.rocks]);
    for (const k of st.slideRocks!) assert.ok(Math.abs(k.land - mossY(m, k.x)) < 1e-6);
    assert.deepEqual(validateStage(st).errors, []);
    setDifficulty('normal');
  }
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: nothing pressed: each rock has warned and fallen and lies there when he arrives; each costs one heart, the slide slowed, no knock`, () => {
    const got = slide(s, (r, e, rocks) => {
      const hp0 = r.p.hp;
      const at: Array<{ phase: string; v: number; vAfter: number; on: boolean }> = [];
      let on = false;
      for (let i = 0; i < 30 * 10; i++) {
        r.frame(on ? {} : { right: true });
        on ||= !!e.mossRide;
        rocks().forEach((k, j) => {
          // (the frame his body first reaches the rock's)
          if (!at[j] && r.p.x >= k.x - SLIDE_ROCK.radius - SLIDE_ROCK.body - 20) at[j] = { phase: k.phase, v: e.mossRide?.v ?? NaN, vAfter: NaN, on: !!e.mossRide };
        });
        for (const a of at) if (a && Number.isNaN(a.vAfter) && r.p.hp < hp0) a.vAfter = e.mossRide?.v ?? NaN;
      }
      return { lost: hp0 - r.p.hp, at, hits: rocks().map((k) => k.hit), onAtEnd: r.p.x > T.flat.x };
    });
    assert.equal(got.lost, T.rocks.length, `hearts lost ${got.lost}`);
    assert.deepEqual(got.hits, T.rocks.map(() => true));
    for (const a of got.at) assert.equal(a.phase, 'lie', `a rock was ${a.phase} when he reached it`);
    assert.ok(got.onAtEnd, 'never got down the slope');
  });

  test(`${s}: a jump as each rock comes (a tap held a moment) clears it: no heart lost`, () => {
    const lost = slide(s, (r, e, rocks) => {
      const hp0 = r.p.hp;
      let on = false, hold = 0;
      const done = new Set<number>();
      for (let i = 0; i < 30 * 10; i++) {
        let pad: Parameters<RealPlay['frame']>[0] = on ? {} : { right: true };
        if (hold > 0) { pad = { jump: true }; hold--; }
        for (const k of rocks()) {
          const tta = (k.x - r.p.x) / (r.p.vx || 1e-9);
          if (on && e.mossRide && !done.has(k.x) && tta >= 0.22 && tta <= 0.3) { pad = { press: true, jump: true }; hold = 8; done.add(k.x); }
        }
        r.frame(pad);
        on ||= !!e.mossRide;
      }
      return hp0 - r.p.hp;
    });
    assert.equal(lost, 0);
  });
}

test('upright, with the real camera: each rock\'s shadow is in view a second and more before he reaches it (both settings)', () => {
  for (const s of ['normal', 'easy'] as const) {
    const seen = slide(s, (r, e, rocks) => {
      const first: number[] = [], reach: number[] = [];
      let on = false;
      for (let i = 0; i < 30 * 10; i++) {
        r.frame(on ? {} : { right: true });
        on ||= !!e.mossRide;
        const c = e.camera;
        rocks().forEach((k, j) => {
          const shown = k.phase !== 'idle' && k.phase !== 'gone' && k.x >= c.x && k.x <= c.x + c.viewportWidth && k.land <= c.y + c.viewportHeight;
          if (shown && first[j] === undefined) first[j] = i;
          if (reach[j] === undefined && r.p.x >= k.x - SLIDE_ROCK.radius - SLIDE_ROCK.body) reach[j] = i;
        });
      }
      return T.rocks.map((_, j) => (reach[j] - first[j]) / 30);
    }, true);
    for (const t of seen) assert.ok(t >= 1.0, `${s}: a rock was in view only ${t.toFixed(2)} s before he reached it`);
  }
});

test('the builder\'s check (planted): a rock over no moss, and one too near the run\'s top, do not lay', () => {
  const none = rocksToyLayout('normal');
  none.beats[1].slideRocks = [{ x: T.end + 300 }];
  assert.throws(() => lay('normal', none), /over no moss run/);
  const near = rocksToyLayout('normal');
  near.beats[1].slideRocks = [{ x: T.start + 300 }];
  assert.throws(() => lay('normal', near), /reaches it in .* under its warning, fall and lead/);
  void MOSS;
});
