/**
 * ENG-WAITHELP: EVERY WORLD 4 WAIT PLACE SAYS WHERE (the lead's rule 12-20: every place he must wait or stand still is SHOWN, and if he
 * waits still in the wrong place, Dot says where; Matt got stuck on 4-5 at the tear, live 0.10.15, and ENG-SLITCUE's job 3 found the same
 * fault at every other World 4 wait place). The tear's cue made one piece (w4Kit.ts WAIT_CUE, stepWaitCue; w4Play.ts stepKnotWait):
 * near the piece, keeping still off its place for 2 s, Dot goes to the place and waits there, the view eases over, and she says the row's
 * line once a stage (dotLinesData.ts 'w4.wait.*'); in the place it is never said and the piece works; the card comes down the moment the
 * piece is done (W4Host.unsay). The REAL engine on each piece's toy row, both settings, with the page's queue (slitCue.test.ts's harness):
 *   row 1  a knot on a net (4-51) and a timed knot on a net (4-53)   "Not there! Hang still on the glowing spot."
 * Loads on a base without the change (only the toys, the engine and the words), where the cue's tests are RED.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_KNOT_ROW, NET_KNOT_TOY, netKnotToyLayout } from './direct/netKnotHarness.ts';
import { NET_TIME_ROW, NET_TIME_TOY, netTimeToyLayout } from './direct/netTimeHarness.ts';
import { NET_SLIT_TOY } from './direct/netSlitHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GuideQueue, TIPS_GAP_MS, CALM, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent } from './tipMemory.ts';
import type { DotKnot } from './w4Kit.ts';

/** the lead's words (the brief, 12-20) */
const NET_KNOT = 'Not there! Hang still on the glowing spot.';

type S = 'normal' | 'easy';
type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type W4 = { knots: Array<{ phase: string }>; w4: { knots: DotKnot[] }; dotOut(): boolean; look(px: number, feetY: number): { x: number; y: number; u: number } | null };
const w4 = (r: RealPlay) => (r.e as unknown as { w4: W4 }).w4;

/** a toy row: its id and how it is laid (DIRECT_LEVELS entry) */
type Toy = { id: string; level: () => Record<string, unknown> };
const TOY_NET: Toy = { id: NET_KNOT_TOY, level: () => ({ layouts: [{ normal: netKnotToyLayout('normal'), easy: netKnotToyLayout('easy') }] }) };
const TOY_TIME: Toy = { id: NET_TIME_TOY, level: () => ({ layouts: [{ normal: netTimeToyLayout('normal'), easy: netTimeToyLayout('easy') }] }) };

/** the line on Dot's card now (the page's queue) */
let cardNow: () => string | null = () => null;

/** the toy, on a fresh save; Dot's queue as the page builds it (Tips on Normal, Help on Easy: dotGuideHelp.ts dotHelp's defaults) */
function play<R>(toy: Toy, s: S, fn: (r: RealPlay, card: () => Array<{ text: string; t: number }>, clock: () => number) => R): R {
  setDifficulty(s);
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  DIRECT_LEVELS[toy.id] = { id: toy.id, ...toy.level() } as never;
  try {
    return withFixtureConfig(threadFixtureLevel(toy.id), () => {
      const r = new RealPlay(toy.id, 1);
      const e = r.e as unknown as E;
      const q = new GuideQueue(true, s === 'normal' ? TIPS_GAP_MS : CALM.gapMs);
      q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
      const dot = new DotSay(q, s === 'normal' ? 'reminders' : 'teach', new Set(), new Set());
      let clock = 0;
      const shown: Array<{ text: string; t: number }> = [];
      const was = e.callbacks.onGuide;
      e.callbacks.onGuide = (text: string, sec: number, passed?: boolean, opts: E = {}) => {
        was?.(text, sec, passed, opts);
        if (passed) { const pl = engineGuideLine(text, toy.id, { dot: true }); if (pl) q.clear((w) => w.key === pl.key, clock); return; }
        if (!text) return;
        const gl = engineGuideLine(text, toy.id, { dot: true, ms: sec * 1000, ...opts });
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
    delete DIRECT_LEVELS[toy.id];
    setDifficulty('normal');
    forgetSent();
    try { localStorage.clear(); } catch { /* none */ }
  }
}

/** a row: its toy, its words, how he gets off the place (and keeps still there), into the place, and when the piece is done */
type Row = { name: string; toy: Toy; words: string; off: (r: RealPlay) => void; place: (r: RealPlay) => void; done: (r: RealPlay) => boolean; at: (r: RealPlay) => { x: number; feet: number } };

/** row 1: up the first net at its far (left) side, to its top: on the knot's net, a few cells off its glowing spot */
const netOff = (T: typeof NET_KNOT_ROW) => (r: RealPlay) => {
  r.stand(T.net1.x0 + 40, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= T.net1.top + 90); i++) r.frame({ up: true });
  assert.equal(r.p.netId, 1, 'on the knot\'s net');
  assert.ok(r.p.x < T.spot.x0 - 60, `off its spot (${r.p.x.toFixed(0)})`);
};
/** row 1: onto the first net, up to the knot's glowing spot (netKnotTeach.test.ts hangUnderNetKnot's way) */
const netPlace = (T: typeof NET_KNOT_ROW) => (r: RealPlay) => {
  r.stand(860, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= T.spot.feet + 1 && r.p.x >= T.spot.x0 + 30); i++) r.frame({ up: true, right: true });
  assert.ok(r.p.netId === 1 && r.p.x >= T.spot.x0 && r.p.x <= T.spot.x1, `on its spot (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
};
const knotGone = (r: RealPlay) => w4(r).knots[0].phase !== 'tied';
const spotOf = (T: typeof NET_KNOT_ROW) => () => ({ x: (T.spot.x0 + T.spot.x1) / 2, feet: T.spot.feet });

const ROWS: Row[] = [
  { name: 'row 1, a knot on a net (4-51)', toy: TOY_NET, words: NET_KNOT, off: netOff(NET_KNOT_ROW), place: netPlace(NET_KNOT_ROW), done: knotGone, at: spotOf(NET_KNOT_ROW) },
  { name: 'row 1, a timed knot on a net (4-53)', toy: TOY_TIME, words: NET_KNOT, off: netOff(NET_TIME_ROW), place: netPlace(NET_TIME_ROW), done: knotGone, at: spotOf(NET_TIME_ROW) },
];

for (const row of ROWS) {
  for (const s of ['normal', 'easy'] as const) {
    test(`${row.name}, ${s}: still off the place, Dot goes to it after 2 s and says where (on the card within 3 s), once; the view eases over`, () => {
      play(row.toy, s, (r, card, clock) => {
        row.off(r);
        const t0 = clock();
        const at: number[] = [];
        let outAt = -1;
        for (let i = 0; i < 30 * 12; i++) {
          const n = r.said.filter((q) => q.text === row.words).length;
          r.frame({});
          if (r.said.filter((q) => q.text === row.words).length > n) at.push(+(clock() - t0).toFixed(2));
          if (outAt < 0 && w4(r).dotOut()) outAt = +(clock() - t0).toFixed(2);
        }
        const onCard = card().filter((q) => q.text === row.words).map((q) => +(q.t - t0).toFixed(2));
        console.log(`# ${row.name}, ${s}: engine said it at ${JSON.stringify(at)} s; on the card at ${JSON.stringify(onCard)} s; Dot out at ${outAt} s`);
        assert.ok(at.length >= 1, `Dot never said where (said: ${JSON.stringify(r.said.map((q) => q.text))})`);
        assert.ok(at[0] >= 1.99 && at[0] <= 2.4, `2 s after he kept still, not sooner (${at[0]})`);
        assert.equal(at.length, 1, 'said once in 12 s still there');
        assert.ok(onCard.length === 1 && onCard[0] <= 3, `on the card once, within 3 s (${JSON.stringify(onCard)})`);
        assert.ok(outAt >= 1.99 && outAt <= 2.4, `Dot out at the place at 2 s (${outAt})`);
        const look = w4(r).look(r.p.x, r.p.y);
        const pl = row.at(r);
        assert.ok(look && look.u === 1 && Math.abs(look.x - (r.p.x + pl.x) / 2) < 1, `the view frames the place with him (${JSON.stringify(look)})`);
        assert.ok(!row.done(r), 'nothing worked off the place');
        // (he moves and keeps still again: not said again)
        for (let i = 0; i < 15; i++) r.frame({ down: true });
        for (let i = 0; i < 30 * 4; i++) r.frame({});
        assert.equal(r.said.filter((q) => q.text === row.words).length, 1, 'not again after he moves and stops again');
      });
    });

    test(`${row.name}, ${s}: in the place it is never said, and the piece works`, () => {
      play(row.toy, s, (r) => {
        row.place(r);
        for (let i = 0; i < 30 * 6 && !row.done(r); i++) r.frame({});
        assert.ok(row.done(r), 'the piece worked');
        assert.equal(r.said.filter((q) => q.text === row.words).length, 0, 'never said in the place');
      });
    });

    test(`${row.name}, ${s}: the card comes down the moment the piece is done`, () => {
      play(row.toy, s, (r, card) => {
        row.off(r);
        for (let i = 0; i < 30 * 3 && cardNow() !== row.words; i++) r.frame({});
        assert.equal(cardNow(), row.words, `the line is on the card (shown: ${JSON.stringify(card())})`);
        row.place(r);
        let n = 0;
        for (; n < 30 * 6 && !row.done(r); n++) r.frame({});
        assert.ok(row.done(r), 'the piece worked');
        assert.ok(r.passed.some((q) => q.text === row.words), `the engine took it down (passed: ${JSON.stringify(r.passed)})`);
        assert.notEqual(cardNow(), row.words, 'not on the card once done');
        for (let i = 0; i < 30 * 3; i++) r.frame({});
        assert.notEqual(cardNow(), row.words, 'and it does not come back');
      });
    });
  }
}

test('the lines as the page builds them: Dot\'s, on Tips and on Help', async () => {
  const { helpAllows } = await import('./dotGuideHelp.ts');
  for (const words of [NET_KNOT]) {
    const gl = engineGuideLine(words, NET_SLIT_TOY, { who: 'Dot', laid: true, dot: true }) as GuideLine;
    assert.ok(gl, `a line: ${words}`);
    assert.equal(gl.who, 'Dot');
    for (const h of ['reminders', 'teach'] as const) assert.ok(helpAllows(gl, h, new Set()), `${words}: ${h}`);
  }
});
