/**
 * ENG-SLITCUE job 1, SHOW THE PLACE (w4Net.ts slitMark, slitWaitAt, dotAtSlit `waiting`; w4Play.ts drawSlit, drawSpotMark): a shut slit
 * shows the knot spot's own glowing mark at its hold place (the same drawing as a knot's spot: drawSpotMark), lit while it is shut or she
 * is in it, fading once she is through as a freed knot's mark does; while he is on its net Dot waits at the tear's near edge, facing him,
 * and glides into its middle as he holds it. Drawn onto a recording context. RED on a base without the change (these exports are new).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawKnot, drawSlit, drawSlitDot } from './w4Play.ts';
import { KNOT_MARK_FADE, DOT_HELP, type DotKnot } from './w4Kit.ts';
import { SLIT, SLIT_CUE, SLIT_EASY, SLIT_WHERE, dotAtSlit, newSlitCue, slitMark, slitWaitAt, stepSlitCue, type Slit, type SlitTimes } from './w4Net.ts';

/** a context that records each ellipse (its middle and the alpha it was drawn at) */
function recorder() {
  const ellipses: Array<{ x: number; y: number; rx: number; alpha: number }> = [];
  const ctx = new Proxy({ strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1, lineCap: 'butt' } as Record<string, unknown>, {
    get(o, k) {
      if (k in o) return o[k as string];
      if (k === 'ellipse') return (x: number, y: number, rx: number) => ellipses.push({ x, y, rx, alpha: Number(o.globalAlpha) });
      if (k === 'createRadialGradient') return () => ({ addColorStop() {} });
      return () => undefined;
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, ellipses };
}

/** 4-5's slit as laid (direct/level45.ts X.slit, w4Net.ts slitSpot): his middle 8328..8368, feet 2682 */
const S: Slit = { x: 8412, y: 2612, side: -1, x0: 8328, x1: 8368, feet: 2682, knot: 0 };
const markAt = (st: Parameters<typeof drawSlit>[2], t: number, T: SlitTimes = SLIT) => {
  const { ctx, ellipses } = recorder();
  drawSlit(ctx, S, st, t, T);
  return ellipses.filter((e) => e.x === (S.x0 + S.x1) / 2 && e.y === S.feet - 2);
};

test("the words are the lead's, in one row of dotLinesData.ts", () => {
  assert.equal(SLIT_WHERE, 'Not there! Hang still here, by the tear.');
});

test("a shut slit's hold place shows the knot spot's glowing mark; once she is through it fades as a freed knot's does", () => {
  assert.equal(slitMark({ phase: 'shut', t: 0 }, 0), 1);
  assert.equal(slitMark({ phase: 'through', t: 0.3 }, 0), 1);
  assert.equal(slitMark({ phase: 'done', t: 0 }, 0), 1);
  assert.equal(slitMark({ phase: 'done', t: 0 }, KNOT_MARK_FADE), 0);
  const shut = markAt({ phase: 'shut', t: 0 }, 1);
  assert.ok(shut.length >= 2, `the glow and its rim at his hold place (${JSON.stringify(shut)})`);
  assert.ok(shut.every((e) => e.alpha === 1), 'fully lit while shut');
  assert.ok(shut[0].rx >= 34, 'at least a knot spot\'s size');
  const fading = markAt({ phase: 'done', t: 0, doneAt: 10 } as never, 10 + KNOT_MARK_FADE / 2);
  assert.ok(fading.length && fading.every((e) => e.alpha > 0 && e.alpha < 1), 'fading once she is through');
  assert.equal(markAt({ phase: 'done', t: 0, doneAt: 10 } as never, 10 + KNOT_MARK_FADE + 0.1).length, 0, 'gone once faded');
  // (Easy's wider place, a wider mark)
  assert.ok(markAt({ phase: 'shut', t: 0 }, 1, SLIT_EASY)[0].rx > shut[0].rx, 'wider on Easy');
});

test('a knot\'s spot is drawn as before (the mark now one function both use)', () => {
  const k: DotKnot = { x: 1000, y: 200, x0: 900, x1: 980, ground: 700, releases: { kind: 'vine', id: 1 } };
  const { ctx, ellipses } = recorder();
  drawKnot(ctx, k, { phase: 'tied', t: 0 }, 1, DOT_HELP);
  const at = ellipses.filter((e) => e.x === 940 && e.y === 698);
  assert.equal(at.length, 2, 'its glow and its rim');
  assert.equal(at[0].rx, 56);
});

test('Dot waits at the tear\'s near edge, at its middle\'s height, facing him, while he is on its net; glides to its middle as he holds it', () => {
  const w = slitWaitAt(S);
  assert.equal(w.x, S.x + S.side * SLIT_CUE.edge);
  assert.ok(w.x > S.x0 && w.x < S.x, 'between his place and the tear\'s middle');
  assert.equal(dotAtSlit(S, { phase: 'shut', t: 0 }, 0, SLIT, false), null, 'not out before he is on its net');
  const d = dotAtSlit(S, { phase: 'shut', t: 0 }, 0, SLIT, true)!;
  assert.equal(d.x, w.x);
  assert.equal(d.y, S.y - 10);
  assert.equal(d.face, S.side, 'facing him');
  const mid = dotAtSlit(S, { phase: 'shut', t: SLIT_CUE.glide }, 0, SLIT, true)!;
  assert.equal(mid.x, S.x, 'in its middle once he has held it a moment');
  const half = dotAtSlit(S, { phase: 'shut', t: SLIT_CUE.glide / 2 }, 0, SLIT, true)!;
  assert.ok(half.x < S.x && half.x > w.x, 'on her way');
  // (drawn: a frame is asked for at the near edge)
  const { ctx } = recorder();
  drawSlitDot(ctx, S, { phase: 'shut', t: 0 }, 0, SLIT, true);
});

test('the cue: said after 2 s still in the wrong place, not before, not again within 12 s; moving starts it again', () => {
  let c = newSlitCue();
  let said: number[] = [];
  let clock = 0;
  const run = (secs: number, stuck: boolean) => {
    for (let i = 0; i < Math.round(secs * 30); i++) {
      clock += 1 / 30;
      const n = stepSlitCue(c, stuck, 1 / 30, clock);
      if (n.say) said.push(+clock.toFixed(2));
      c = { t: n.t, at: n.at };
    }
  };
  run(1.9, true);
  assert.deepEqual(said, [], 'not before 2 s');
  run(0.2, true);
  assert.equal(said.length, 1, 'at 2 s');
  run(9, true);
  assert.equal(said.length, 1, 'not again within 12 s');
  run(3.5, true);
  assert.equal(said.length, 2, 'again 12 s after');
  assert.ok(said[1] - said[0] >= 12 - 1e-6);
  said = [];
  run(0.5, false);
  run(1.9, true);
  assert.deepEqual(said, [], 'moving starts the 2 s again');
});
