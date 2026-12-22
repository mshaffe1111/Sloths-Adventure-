/**
 * ENG-SLITCUE: A PLAYER CAN'T FIND THE TEAR (Matt, 12-19 10:39 PM on the live 0.10.15, 4-5 step 6: "4-5 is unbeatable. There is nothing to
 * signal dot to drop the additional netting the 2nd time."). He hung still at the top right of the slit's net, beside the far bundle, whose
 * knot only the slit frees: nothing happened and nobody said why. Now (w4Net.ts SLIT_CUE, w4Play.ts):
 *   - hanging still on a shut slit's net (or by the far knot it frees) anywhere but its hold place for SLIT_CUE.stuck (2 s), Dot says
 *     where: "Not there! Hang still here, by the tear." (dotLinesData.ts 'w4.slit.where'), ONCE a stage (the page's own rule, dotSay.ts
 *     REPEAT.plain); never in the place; never once the slit is open; and it is taken down once the far knot is free (W4Host.unsay);
 *   - while he is on its net and it is shut, Dot is out at the tear (W4Play.dotOut: her line is said from there, no second Dot by him).
 * The REAL engine on the slit's toy row (direct/netSlitHarness.ts, 4-52), both settings; and the page's path for the line (engineGuideLine,
 * DotSay, GuideQueue on Tips and on Help: queueLaid.test.ts 5d's harness), a fresh save: it must START on the card within 3 s of his wait.
 * Loads on a base without the change (only the toy, the engine and the words), where every test here is RED.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_SLIT_ROW as T, NET_SLIT_TOY, netSlitToyLayout } from './direct/netSlitHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GUIDE, GuideQueue, TIPS_GAP_MS, CALM, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import type { Slit } from './w4Net.ts';

/** the lead's words (the brief, 12-19) */
const WHERE = 'Not there! Hang still here, by the tear.';

type S = 'normal' | 'easy';
type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type W4 = { knots: Array<{ phase: string }>; slits: Array<{ phase: string }>; w4: { slits: Slit[] }; dotOut(): boolean; look(px: number, feetY: number): { x: number; u: number } | null };
const w4 = (r: RealPlay) => (r.e as unknown as { w4: W4 }).w4;

/** the toy, on a fresh save; `page`: Dot's queue as the page builds it (Tips on Normal, Help on Easy: dotGuideHelp.ts dotHelp's defaults) */
function play<R>(s: S, fn: (r: RealPlay, card: () => Array<{ text: string; t: number }>, clock: () => number) => R): R {
  setDifficulty(s);
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  DIRECT_LEVELS[NET_SLIT_TOY] = { id: NET_SLIT_TOY, layouts: [{ normal: netSlitToyLayout('normal'), easy: netSlitToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_SLIT_TOY), () => {
      const r = new RealPlay(NET_SLIT_TOY, 1);
      const e = r.e as unknown as E;
      // (the page's path for every line the engine says: engineGuideLine, DotSay, the calm queue with the page's settings)
      const q = new GuideQueue(true, s === 'normal' ? TIPS_GAP_MS : CALM.gapMs);
      q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
      const dot = new DotSay(q, s === 'normal' ? 'reminders' : 'teach', new Set(), new Set());
      let clock = 0;
      const shown: Array<{ text: string; t: number }> = [];
      const was = e.callbacks.onGuide;
      e.callbacks.onGuide = (text: string, sec: number, passed?: boolean, opts: E = {}) => {
        was?.(text, sec, passed, opts);
        // (a line whose moment has passed goes, up or waiting, as DotGuide.tsx passedLine takes it down)
        if (passed) { const pl = engineGuideLine(text, NET_SLIT_TOY, { dot: true }); if (pl) q.clear((w) => w.key === pl.key, clock); return; }
        if (!text) return;
        const gl = engineGuideLine(text, NET_SLIT_TOY, { dot: true, ms: sec * 1000, ...opts });
        if (gl) dot.say(gl, clock);
      };
      const frame0 = r.frame.bind(r);
      (r as unknown as { frame: typeof r.frame }).frame = (inp) => {
        const out = frame0(inp);
        clock += 1000 / 30;
        q.tick(clock, { danger: false, moveCount: () => 0, px: r.p.x } as never);
        q.onScreen(clock);
        dot.keep(clock);
        for (const ev of q.drain()) if (ev.type === 'start') shown.push({ text: ev.show.line.text, t: clock / 1000 });
        return out;
      };
      cardNow = () => q.cur?.line.text ?? null;
      return fn(r, () => shown, () => clock / 1000);
    });
  } finally {
    delete DIRECT_LEVELS[NET_SLIT_TOY];
    setDifficulty('normal');
    forgetSent();
    try { localStorage.clear(); } catch { /* none */ }
  }
}

/** where Matt stood: up the slit's net to its top, at its far (right) side, beside the far knot's bundle; then let go of the thumb */
function toTopRight(r: RealPlay) {
  r.stand(T.net1.x1 - 30, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  let last = Infinity;
  for (let i = 0; i < 30 * 8; i++) {
    r.frame({ up: true });
    if (r.p.netId === 1 && Math.abs(r.p.y - last) < 0.01) break;
    last = r.p.y;
  }
  assert.equal(r.p.netId, 1, 'on the slit\'s net');
  assert.ok(r.p.x > T.net1.x1 - 60 && r.p.y < T.net1.top + 100, `at its top right (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
}

/** to the slit's place as the stage laid it (its own x0..x1 and feet) */
function toPlace(r: RealPlay) {
  const sl = w4(r).w4.slits[0];
  r.stand((sl.x0 + sl.x1) / 2, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= sl.feet); i++) r.frame({ up: true });
  assert.ok(r.p.netId === 1 && Math.abs(r.p.y - sl.feet) < 6, `at the slit's place (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
}

/** the line on Dot's card now (the page's queue) */
let cardNow: () => string | null = () => null;
const saidWhere = (r: RealPlay) => r.said.filter((q) => q.text === WHERE);

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: hanging still where Matt stood, Dot says where after 2 s (on the card within 3 s, the page's queue), and only once`, () => {
    play(s, (r, card, clock) => {
      toTopRight(r);
      const t0 = clock();
      const engineAt: number[] = [];
      for (let i = 0; i < 30 * 26; i++) {
        const n = saidWhere(r).length;
        r.frame({});
        if (saidWhere(r).length > n) engineAt.push(+(clock() - t0).toFixed(2));
      }
      console.log(`# ${s}: engine said it at ${JSON.stringify(engineAt)} s after he hung still; on the card at ${JSON.stringify(card().filter((q) => q.text === WHERE).map((q) => +(q.t - t0).toFixed(2)))} s`);
      assert.ok(engineAt.length >= 1, `Dot never said where (engine said: ${JSON.stringify(r.said.map((q) => q.text))})`);
      assert.ok(engineAt[0] >= 2 && engineAt[0] <= 2.4, `the first time 2 s after he hung still, not sooner (at ${engineAt[0]} s)`);
      assert.equal(engineAt.length, 1, `said once in 26 s still there, never again (Matt 10-29: the same words once a stage): ${JSON.stringify(engineAt)}`);
      const first = card().find((q) => q.text === WHERE);
      assert.ok(first, `the line reached the card (shown: ${JSON.stringify(card())})`);
      assert.ok(first!.t - t0 <= 3, `on the card within 3 s of his wait (${(first!.t - t0).toFixed(2)} s)`);
      assert.equal(card().filter((q) => q.text === WHERE).length, 1, 'on the card once');
      // (he moves and hangs still again: not said again)
      for (let i = 0; i < 30; i++) r.frame({ left: true });
      for (let i = 0; i < 30 * 4; i++) r.frame({});
      assert.equal(saidWhere(r).length, 1, 'not again after he moves and stops again');
      assert.equal(w4(r).slits[0].phase, 'shut', 'nothing opened');
    });
  });

  test(`${s}: in the slit's place it is never said; the tear opens and the far knot is picked`, () => {
    play(s, (r) => {
      toPlace(r);
      for (let i = 0; i < 30 * 8; i++) r.frame({});
      assert.equal(saidWhere(r).length, 0, 'never said in the place');
      assert.equal(w4(r).slits[0].phase, 'done', 'she slipped through');
      assert.equal(w4(r).knots[0].phase, 'free', 'and picked the far knot');
      // (and once it is open, hanging still anywhere on that net says nothing)
      toTopRight(r);
      for (let i = 0; i < 30 * 6; i++) r.frame({});
      assert.equal(saidWhere(r).length, 0, 'never said once it is open');
    });
  });

  test(`${s}: while he is on the slit's net and it is shut, Dot is out at the tear (on the floor she is not); hanging still, the view frames the tear`, () => {
    play(s, (r) => {
      r.stand(T.net1.x0 - 120, T.floor);
      for (let i = 0; i < 10; i++) r.frame({});
      assert.equal(w4(r).dotOut(), false, 'on the floor, before the net: Dot by him');
      toTopRight(r);
      r.frame({});
      assert.equal(w4(r).dotOut(), true, 'on the net, at its top right: Dot out at the tear');
      // (and hanging still there, the view eases over to frame the tear with him: W4Play.look, between him and the hold place)
      for (let i = 0; i < 45; i++) r.frame({});
      const sl = w4(r).w4.slits[0], cx = (sl.x0 + sl.x1) / 2;
      const look = w4(r).look(r.p.x, r.p.y);
      assert.ok(look && look.u === 1 && look.x < r.p.x && look.x > cx, `the view frames the tear with him (${JSON.stringify(look)})`);
    });
  });

  test(`${s}: climbing about on the net (never still 2 s) says nothing`, () => {
    play(s, (r) => {
      toTopRight(r);
      // (left and right along the top, a second each way, for 10 s)
      for (let i = 0; i < 30 * 10; i++) r.frame(Math.floor(i / 30) % 2 ? { left: true } : { right: true });
      assert.equal(saidWhere(r).length, 0);
    });
  });
}

test('the line as the page builds it: Dot\'s, on Tips and on Help (and with the story switch on, Quiet)', async () => {
  const { helpAllows } = await import('./dotGuideHelp.ts');
  const gl = engineGuideLine(WHERE, NET_SLIT_TOY, { who: 'Dot', laid: true, dot: true }) as GuideLine;
  assert.ok(gl, 'a line');
  assert.equal(gl.who, 'Dot');
  for (const h of ['reminders', 'teach'] as const) assert.ok(helpAllows(gl, h, new Set()), h);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the "Not there!" card comes down the moment the far knot is free (W4Host.unsay; the lead's ruling 12-20)`, () => {
    play(s, (r, card) => {
      toTopRight(r);
      for (let i = 0; i < 30 * 3 && cardNow() !== WHERE; i++) r.frame({});
      assert.equal(cardNow(), WHERE, `the line is on the card (shown: ${JSON.stringify(card())})`);
      toPlace(r);
      let freedAt = -1;
      for (let i = 0; i < 30 * 8 && freedAt < 0; i++) {
        r.frame({});
        if (w4(r).knots[0].phase === 'free') freedAt = i;
      }
      assert.ok(freedAt >= 0, 'the far knot was freed');
      assert.ok(r.passed.some((q) => q.text === WHERE), `the engine took it down (passed: ${JSON.stringify(r.passed)})`);
      assert.notEqual(cardNow(), WHERE, 'not on the card once the knot is free');
      for (let i = 0; i < 30 * 3; i++) r.frame({});
      assert.notEqual(cardNow(), WHERE, 'and it does not come back');
    });
  });
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the "Not there!" card comes down the moment he is at the tear, before it opens (ENG-MIDPLAY, the lead 12-20)`, () => {
    play(s, (r, card, clock) => {
      toTopRight(r);
      for (let i = 0; i < 30 * 3 && cardNow() !== WHERE; i++) r.frame({});
      assert.equal(cardNow(), WHERE, `the line is on the card (shown: ${JSON.stringify(card())})`);
      const up = clock();
      toPlace(r);
      r.frame({});
      assert.equal(w4(r).knots[0].phase, 'tied', 'the far knot is still tied');
      assert.ok(r.passed.some((q) => q.text === WHERE), `the engine took it down as he got to the tear (passed: ${JSON.stringify(r.passed)})`);
      while (cardNow() === WHERE && clock() - up < GUIDE.minShowMs / 1000 + 0.1) r.frame({});
      assert.notEqual(cardNow(), WHERE, 'not on the card while he is at the tear');
      for (let i = 0; i < 30 * 3; i++) r.frame({});
      assert.notEqual(cardNow(), WHERE, 'and it does not come back');
    });
  });
}
