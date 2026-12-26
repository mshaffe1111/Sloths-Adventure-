/**
 * DOT SHOWS THE WAY OVER (ENG-42A P7; pieces/showPiece.ts, direct/lay.ts Beat.shows; on the leaf toy direct/leafHarness.ts, 4-85, at the
 * step-off): the first time he stands at the spot she flies from by his head across to where he will land, hovers there and comes back;
 * once a visit (walked over again, she stays); no words and no hold (play goes on); the guide draws no second Dot while she is out.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { LEAF_ROW as T, LEAF_TOY, leafGaps, leafToyLayout } from './direct/leafHarness.ts';
import { SHOW, SHOW_PIECE, showAt, type ShowSpot } from './pieces/showPiece.ts';
import { offLight } from './dotLight.ts';

type Setting = 'normal' | 'easy';

test('her flight: out from his head to over the landing, a moment there, and back to him; then she is with him', () => {
  const s: ShowSpot = { x: 800, floor: 700, to: { x: 1250, floor: 760 } };
  const at0 = showAt(s, 800, 608, 0)!;
  assert.deepEqual([Math.round(at0.x), Math.round(at0.y)], [800, 608], 'from by his head');
  const there = showAt(s, 800, 608, SHOW.out + SHOW.hover / 2)!;
  assert.ok(Math.abs(there.x - 1250) < 1 && Math.abs(there.y - (760 - SHOW.over)) <= 3, 'over the landing');
  assert.equal(there.face, 1, 'looking the way he goes');
  const end = showAt(s, 800, 608, SHOW.out + SHOW.hover + SHOW.back - 1e-6)!;
  assert.ok(Math.abs(end.x - 800) < 1, 'back by him');
  assert.equal(showAt(s, 800, 608, SHOW.out + SHOW.hover + SHOW.back), null, 'then with him');
  assert.equal(showAt(s, 800, 608, -0.1), null);
});

test('the builder\'s check: a landing on no floor, or out of his view, does not lay', () => {
  const bad = leafToyLayout('normal');
  const sh = bad.beats[0].shows![0];
  bad.beats[0].shows = [{ ...sh, to: { ...sh.to, floor: sh.to.floor - 50 } }];
  assert.throws(() => layDirect(threadFixtureLevel(LEAF_TOY), bad, 'normal'), /landing .* on no floor/);
  bad.beats[0].shows = [{ ...sh, to: { x: sh.x + 1600, floor: 820 } }];
  assert.throws(() => layDirect(threadFixtureLevel(LEAF_TOY), bad, 'normal'), /out of his view/);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine, at the step-off she flies over to his landing and back, once, while play goes on`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[LEAF_TOY] = { id: LEAF_TOY, layouts: [{ normal: leafToyLayout('normal'), easy: leafToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(LEAF_TOY), () => {
        const r = new RealPlay(LEAF_TOY, 1);
        const piece = (r.e as unknown as { pieces: Array<{ kind: string; at: number[]; dot: { x: number; y: number } | null }> }).pieces.find((p) => p.kind === 'show')!;
        assert.ok(piece, 'the show is on the stage');
        const g = leafGaps(s)[0];
        const spot = { x: g.x0 - T.showBack, land: { x: g.x1 + T.showLand, y: g.far - SHOW.over } };
        r.stand(T.spawn, T.floors[0]);
        let i = 0, nearest = Infinity, held = 0, frames = 0;
        // (he walks up and stands there: she goes as he comes within reach of the spot; the clock runs on, nothing holds)
        const t0 = r.t;
        for (let k = 0; k < 30 * 4 + 300; k++) {
          const walking = r.p.x < spot.x - 10 && i++ < 300;
          r.frame(walking ? { right: true } : {});
          if (!walking && r.t > t0 + 30 * 4 / 30 + 4) break;
          if (piece.dot) {
            frames++;
            nearest = Math.min(nearest, Math.hypot(piece.dot.x - spot.land.x, piece.dot.y - spot.land.y));
            const L = offLight();
            (r.e as unknown as { pieces: Array<{ dotLight?: (h: unknown, o: unknown) => void }> }).pieces.forEach((p) => p.dotLight?.({}, L));
            if (L.held) held++;
          }
        }
        assert.ok(r.t > t0 + 3.5, 'play went on');
        assert.ok(Math.abs(piece.at[0] - t0) < 10, 'she went at the step-off');
        assert.ok(nearest < 10, `she hovered over his landing (${Math.round(nearest)} px off)`);
        assert.ok(frames >= 30 * (SHOW.out + SHOW.hover + SHOW.back) - 2 && held === frames, `out for her whole flight, the guide's Dot hidden (${frames}, ${held})`);
        assert.equal(piece.dot, null, 'back with him');
        const at = piece.at[0];
        // (walked away and back: she does not go again)
        for (let k = 0; k < 40; k++) r.frame({ left: true });
        for (let k = 0; k < 40; k++) r.frame({ right: true });
        while (Math.abs(r.p.x - spot.x) > 20 && i++ < 600) r.frame(r.p.x < spot.x ? { right: true } : { left: true });
        for (let k = 0; k < 30; k++) r.frame({});
        assert.equal(piece.at[0], at, 'once a visit');
        assert.equal(piece.dot, null);
      });
    } finally {
      delete DIRECT_LEVELS[LEAF_TOY];
      setDifficulty('normal');
    }
  });
}

test('he runs on to the next spot while she is still out from the last (DIRECT-55, 5-5): she flies the new one, and the view frames the new one\'s landing, on every frame', () => {
  // (5-5's own two at 15c44b3ac: 544 px apart, under 2 s at a run, and a flight is 3 s)
  const shows: ShowSpot[] = [{ x: 17669, floor: 900, to: { x: 18100, floor: 1046 } }, { x: 18213, floor: 1046, to: { x: 18813, floor: 1192 } }];
  const piece = SHOW_PIECE.start({ shows } as never, {} as never) as unknown as { at: number[]; dot: { x: number; y: number } | null; step(dt: number, h: unknown): void };
  const player = { x: 17500, y: 900 };
  let view: { x0: number; x1: number; y0: number; y1: number } | null = null, both = 0, t = 0;
  const secs = SHOW.out + SHOW.hover + SHOW.back;
  for (let k = 0; k < 30 * 9; k++) {
    t += 1 / 30;
    if (player.x < 18213) player.x += 285 / 30;
    if (player.x > 18150) player.y = 1046;
    view = null;
    piece.step(1 / 30, { player, t, frame: (v: typeof view) => { view = v; } });
    const out = shows.map((_, i) => t - piece.at[i] < secs), now = out[1] ? 1 : out[0] ? 0 : -1;
    if (out[0] && out[1]) both++;
    if (now < 0) { assert.equal(view, null, 'she is home: the view is let go'); continue; }
    const v = view as unknown as { x0: number; x1: number; y0: number; y1: number }, to = shows[now].to;
    assert.ok(v, 'a view while she is out');
    assert.ok(v.x0 <= Math.min(player.x, to.x) && v.x1 >= Math.max(player.x, to.x) && v.y1 >= to.floor, `${t.toFixed(2)} s, show ${now + 1}: the view ${Math.round(v.x0)} to ${Math.round(v.x1)} leaves out ${to.x}`);
  }
  assert.ok(both > 20, `both were out for ${both} frames`);
});
