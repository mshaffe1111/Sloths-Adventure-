/**
 * THE IN-STAGE STORY PANEL (ENG-41A P1; stagePanel.ts, storyStage.ts, direct/lay.ts Beat.panels, engine.ts panelTick / stepPanel /
 * hurryPanel), on the panel ledge (direct/panelHarness.ts, 4-81), on the REAL engine (RealPlay), both settings:
 *   - each line up for its typing and a moment to read it, never under 3 s or over 9 s (the lead, 12-12); a tap finishes the typing,
 *     the next moves on; no tap is needed;
 *   - play holds at a laid spot when he stands or holds on there, never in the air; nothing moves while it holds (he, the clock), and
 *     then play goes on; a panel plays once a visit (walked over again, it is quiet);
 *   - the card sits away from him and Dot (panelSide);
 *   - the builder's check refuses a spot in the air, on a crumbling floor, by a foe's way or under a falling rock, an unknown or doubled id.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PANEL_TOY, PANEL_ROW as T, panelToyLayout } from './direct/panelHarness.ts';
import { hurryHold, lineSecs, PANEL, panelDue, panelFaults, panelSide, startHold, stepHold, type PanelSpot } from './stagePanel.ts';
import { STAGE_PANELS, stagePanelLines } from './storyStage.ts';
import type { StagePanelView } from './engine.ts';
import { setIntroCardUp } from './introCard.ts';

type Setting = 'easy' | 'normal';
const DT = 1 / 30;

test('a line is up for its typing and a moment to read, never under 3 s or over 9 s', () => {
  for (const l of stagePanelLines()) {
    const s = lineSecs(l);
    assert.ok(s >= PANEL.floor && s <= PANEL.ceiling, `"${l.text.slice(0, 30)}": ${s}`);
  }
  assert.equal(lineSecs({ speaker: 'Pokey', text: 'I\'m looking down.' }), PANEL.floor, 'a short line: the floor');
  assert.equal(lineSecs({ speaker: 'Narrator', text: 'x '.repeat(400) }), PANEL.ceiling, 'a very long line: the ceiling');
});

test('the hold: no tap needed; a tap finishes the typing, the next moves on', () => {
  const lines = STAGE_PANELS['cost.top'];
  const h = startHold('cost.top', lines);
  let steps = 0;
  while (stepHold(h, DT)) steps++;
  const want = lines.reduce((s, l) => s + lineSecs(l), 0);
  assert.ok(Math.abs((steps + 1) * DT - want) <= DT * lines.length + 1e-9, `untouched it lasts its lines' time: ${(steps + 1) * DT} vs ${want}`);
  const g = startHold('cost.top', lines);
  stepHold(g, 0.2);
  assert.ok(hurryHold(g));
  assert.equal(g.line, 0, 'the first tap only finishes the typing');
  assert.equal(g.t, g.typed[0]);
  assert.ok(hurryHold(g));
  assert.equal(g.line, 1, 'the next tap moves on');
  hurryHold(g); hurryHold(g); hurryHold(g);
  assert.equal(hurryHold(g), false, 'past the last line the hold is over');
});

test('due at a spot within reach, once; the card goes on the side away from him', () => {
  const spots: PanelSpot[] = [{ id: 'a', x: 1000, y: 600 }];
  assert.equal(panelDue(spots, new Set(), 1000 + PANEL.reach + 1, 600), undefined);
  assert.equal(panelDue(spots, new Set(), 1000 - PANEL.reach, 600)?.id, 'a');
  assert.equal(panelDue(spots, new Set(), 1000, 600 - PANEL.feet - 1), undefined, 'not with his feet far over it');
  assert.equal(panelDue(spots, new Set(['a']), 1000, 600), undefined, 'played already');
  // upright (390 x 844): he low on the screen, the card on top; he high, under him
  assert.equal(panelSide({ x0: 100, y0: 450, x1: 300, y1: 620 }, 390, 844), 'top');
  assert.equal(panelSide({ x0: 100, y0: 120, x1: 300, y1: 300 }, 390, 844), 'bottom');
  // sideways (844 x 390): he left of the middle, the card on the right; right of it, on the left
  assert.equal(panelSide({ x0: 250, y0: 150, x1: 470, y1: 300 }, 844, 390), 'right');
  assert.equal(panelSide({ x0: 420, y0: 150, x1: 640, y1: 300 }, 844, 390), 'left');
});

test('the builder\'s check refuses a spot in the air, on a crumbling floor, by a foe, under a rock, an unknown or doubled id (planted)', () => {
  const g = {
    platforms: [{ x: 0, y: 600, width: 1000, type: 'solid' }, { x: 1000, y: 600, width: 200, type: 'fragile' }],
    vines: [{ x: 1400, topY: 300, bottomY: 600 }],
    enemies: [] as Array<{ x: number; y: number; patrolMinX?: number; patrolMaxX?: number }>,
    known: new Set(['a', 'b']),
  };
  assert.deepEqual(panelFaults([{ id: 'a', x: 500, y: 600 }, { id: 'b', x: 1400, y: 450 }], g), [], 'a floor and a climb are fine');
  const one = (s: PanelSpot, extra: Partial<typeof g> & { rocks?: Array<{ x: number; land: number }> } = {}) => panelFaults([s], { ...g, ...extra });
  assert.match(one({ id: 'a', x: 500, y: 400 }).join(), /on no floor and no climb/, 'in the air');
  assert.match(one({ id: 'a', x: 1100, y: 600 }).join(), /fragile/, 'on a crumbling floor');
  assert.match(one({ id: 'a', x: 500, y: 600 }, { enemies: [{ x: 640, y: 600, patrolMinX: 600, patrolMaxX: 800 }] }).join(), /foe's way/, 'by a foe');
  assert.match(one({ id: 'a', x: 500, y: 600 }, { rocks: [{ x: 560, land: 600 }] }).join(), /falling rock/, 'under a rock');
  assert.match(one({ id: 'zz', x: 500, y: 600 }).join(), /no such panel/, 'unknown id');
  assert.match(panelFaults([{ id: 'a', x: 300, y: 600 }, { id: 'a', x: 500, y: 600 }], g).join(), /laid twice/, 'doubled');
});

test('the level\'s own check: a toy with a panel laid in the air does not lay (planted)', () => {
  const cfg = threadFixtureLevel(PANEL_TOY);
  assert.doesNotThrow(() => layDirect(cfg, panelToyLayout('normal'), 'normal'));
  const bad: DirectLayout = panelToyLayout('normal');
  bad.beats[1].panels = [{ id: 'cost.ledge', x: T.ledgeAt, floor: T.ledge - 200 }];
  assert.throws(() => layDirect(cfg, bad, 'normal'), /panel 'cost.ledge'.*on no floor and no climb/);
});

function ledge(setting: Setting) {
  setDifficulty(setting);
  DIRECT_LEVELS[PANEL_TOY] = { id: PANEL_TOY, layouts: [{ normal: panelToyLayout('normal'), easy: panelToyLayout('easy') }] };
  const r = withFixtureConfig(threadFixtureLevel(PANEL_TOY), () => new RealPlay(PANEL_TOY, 1));
  // (no armour: the panel waits for him unhurt, as the lesson cards do; nothing on the toy can hurt him)
  r.safe = false;
  (r.e as unknown as { player: { invincibleTimer: number } }).player.invincibleTimer = 0;
  const e = r.e as unknown as { player: { x: number; y: number; grounded: boolean; climbing: boolean; hanging?: boolean }; gameTime: number; panelHolding: string | null; hurryPanel(): void; callbacks: { onStagePanel?: (v: StagePanelView | null) => void }; stop(): void };
  const views: Array<StagePanelView | null> = [];
  e.callbacks.onStagePanel = (v) => views.push(v);
  /** every hold that started: where he was and whether he stood or held on */
  const starts: Array<{ id: string; x: number; y: number; firm: boolean; t: number }> = [];
  let was: string | null = null;
  const frame = (pad: Parameters<typeof r.frame>[0] = {}) => {
    r.frame(pad);
    const now = e.panelHolding;
    if (now && now !== was) starts.push({ id: now, x: e.player.x, y: e.player.y, firm: e.player.grounded || e.player.climbing || !!e.player.hanging, t: e.gameTime });
    was = now;
  };
  /** wait out a hold with the thumbs busy (nothing moves); its length in frames */
  const waitOut = (pad: Parameters<typeof r.frame>[0] = { right: true }) => {
    const x = e.player.x, y = e.player.y, t = e.gameTime;
    let n = 0;
    while (e.panelHolding && n < 900) {
      frame(pad);
      n++;
      if (e.panelHolding) {
        assert.equal(e.player.x, x, 'he does not move in a hold');
        assert.equal(e.player.y, y);
        assert.equal(e.gameTime, t, 'the stage clock holds');
      }
    }
    return n;
  };
  return { r, e, views, starts, frame, waitOut, done() { e.stop(); delete DIRECT_LEVELS[PANEL_TOY]; setDifficulty('normal'); } };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`${setting}: the toy's five panels hold play, in order, at their spots, never in the air; each once a visit; then play goes on`, () => {
    const s = ledge(setting);
    try {
      const { e, frame, waitOut, starts, views } = s;
      // the low floor to the vine, then up it: the hang's panel, holding on
      for (let i = 0; i < 300 && e.player.x < T.vine - 6; i++) frame({ right: true });
      for (let i = 0; i < 300 && !e.panelHolding; i++) frame({ up: true });
      assert.equal(e.panelHolding, 'cost.hang', 'the hang\'s panel, on the vine');
      const n = waitOut({ up: true, jump: true });
      const want = STAGE_PANELS['cost.hang'].reduce((a, l) => a + lineSecs(l), 0);
      assert.ok(Math.abs(n * DT - want) <= 2 * DT + 1e-9, `no tap: it lasts its lines' time (${(n * DT).toFixed(2)} vs ${want.toFixed(2)})`);
      // up onto the ledge, then a running jump OVER the ledge's spot: never a hold in the air; it holds once he stands at it
      for (let i = 0; i < 400 && e.player.x < T.ledgeAt - 170; i++) frame(e.player.y > T.ledge + 4 ? { up: true, right: true } : { right: true });
      assert.equal(e.panelHolding, null);
      frame({ right: true, press: true, jump: true });
      let airborne = 0;
      for (let i = 0; i < 90 && !e.player.grounded; i++) { frame({ right: true, jump: true }); airborne++; assert.ok(e.panelHolding === null || e.player.grounded, 'no hold in the air'); }
      assert.ok(airborne > 5, 'he jumped');
      for (let i = 0; i < 300 && !e.panelHolding; i++) frame(e.player.x > T.ledgeAt ? { left: true } : { right: true });
      assert.equal(e.panelHolding, 'cost.ledge');
      let taps = 0;
      while (e.panelHolding && taps < 10) { e.hurryPanel(); taps++; frame(); }
      assert.equal(taps, 4, 'two lines: a tap to finish each line\'s typing, a tap to move on');
      // the step up, the top: two panels back to back at one spot, then the horn's
      for (let i = 0; i < 600 && starts.length < 3; i++) {
        if (e.panelHolding) waitOut();
        else frame(e.player.x > T.step - 90 && e.player.y > T.top + 4 && e.player.grounded ? { right: true, press: true, jump: true } : { right: true, jump: e.player.y > T.top + 4 && !e.player.grounded });
      }
      for (let i = 0; i < 900 && starts.length < 5; i++) e.panelHolding ? waitOut() : frame({ right: true });
      waitOut();
      assert.deepEqual(starts.map((q) => q.id), ['cost.hang', 'cost.ledge', 'cost.top', 'cost.sorry', 'cost.horn']);
      for (const q of starts) assert.ok(q.firm, `${q.id}: he stood or held on (x ${Math.round(q.x)}, y ${Math.round(q.y)})`);
      assert.equal(views.filter((v) => v === null).length, 5, 'the app is told each hold is over');
      assert.ok(views.every((v) => v === null || ['top', 'bottom', 'left', 'right'].includes(v.side)));
      // back over the top's spot and on to the exit: quiet
      for (let i = 0; i < 300 && e.player.x > T.topAt - 120; i++) frame({ left: true });
      for (let i = 0; i < 600 && e.player.x < T.exit - 20; i++) frame({ right: true });
      assert.equal(starts.length, 5, 'a panel plays once a visit');
      assert.ok(e.player.x >= T.exit - 20, 'and play goes on to the exit');
    } finally {
      s.done();
    }
  });
}

for (const setting of ['normal', 'easy'] as const) {
  test(`${setting}: a panel never opens over the stage's intro card: the hold waits for it to finish`, () => {
    const s = ledge(setting);
    try {
      const { e, frame } = s;
      setIntroCardUp(true);
      for (let i = 0; i < 300 && e.player.x < T.vine - 6; i++) frame({ right: true });
      for (let i = 0; i < 60; i++) frame({ up: e.player.y > T.hangFeet });
      assert.ok(Math.abs(e.player.y - T.hangFeet) <= PANEL.feet && e.player.climbing, `he holds the vine at the hang's spot (y ${Math.round(e.player.y)})`);
      assert.equal(e.panelHolding, null, 'no hold while the intro card is up');
      setIntroCardUp(false);
      frame();
      assert.equal(e.panelHolding, 'cost.hang', 'the card done, the hold starts');
    } finally {
      setIntroCardUp(false);
      s.done();
    }
  });
}
