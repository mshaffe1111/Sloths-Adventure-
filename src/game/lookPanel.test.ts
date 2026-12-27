/**
 * The look down a story panel closes on (pieces/lookDownPiece.ts PANEL_LOOK; ENG-SPIREFOOT; the lead, 12-21): a look spot that shares its
 * place with a panel plays as the panel closes, for everyone. In the REAL engine on the spire's top toy (direct/spireTopHarness.ts) with 4-9's
 * panel laid on its look spot, Right HELD the whole way, both settings:
 *   - the view goes down to the white under the foot and comes back to where it was, about 3 s; he stands where he stood, whole; then the key
 *     still held walks him on, with no new press; once a visit;
 *   - a new press in its first PANEL_LOOK.free s changes nothing; after that it brings the view home in PANEL_LOOK.quick s, he is off only
 *     then, and the press is spent; letting go is no press;
 *   - a jump pressed on the view's way home, after the press that ended it, is his: he stands till the view is back, then takes off (6-1's fault in stepTravel, 12-24: it was thrown away); a jump that ended it, alone, is spent;
 *   - a spot with no panel keeps its own rule (spireTop.test.ts holds it whole).
 * Plants (reference/qa-reports/ENG-SPIREFOOT/logs): the old rule (nothing plays as the panel closes).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { lookAtPanel, LOOK_DOWN_PIECE, PANEL_LOOK, panelLookU, startPanelLook, stepPanelLook } from './pieces/lookDownPiece.ts';
import { SPIRE_TOP_TOY, spireTopLayout, spireTopSpec } from './direct/spireTopHarness.ts';
import { LEVEL_49, PANEL_49 } from './direct/level49.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

const DT = 1 / 30, P = PANEL_LOOK, WHOLE = P.down + P.hold + P.back;
const withPanel = (s: Setting): DirectLayout => {
  const L = spireTopLayout(s), b = L.beats.find((q) => q.looks)!, l = b.looks![0];
  b.panels = [{ id: PANEL_49, x: Math.round((l.x0 + l.x1) / 2), floor: l.floor }];
  return L;
};
type Eng = { camera: { y: number; viewportHeight: number }; panelHold: unknown; panelLook: unknown; panelHolding: string | null; introT: number };
type Row = { t: number; camY: number; x: number; y: number; hp: number; look: boolean };
/** he walks right from the flag side with the key held all the way; the panel plays itself out; `press(t)` gives the pad while the look runs */
function walk(s: Setting, press: (t: number) => object = () => ({ right: true }), after = 60): { rows: Row[]; from: number; vh: number; e: Eng; r: RealPlay } {
  setDifficulty(s);
  DIRECT_LEVELS[SPIRE_TOP_TOY] = { id: SPIRE_TOP_TOY, layouts: [{ normal: withPanel('normal'), easy: withPanel('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_TOP_TOY), () => {
      const r = new RealPlay(SPIRE_TOP_TOY, 1), e = r.e as unknown as Eng, row = r.stage.looks![0];
      // (no armour: a panel waits for him unhurt, stagePanel.test.ts; nothing on the toy can hurt him)
      r.safe = false;
      r.p.invincibleTimer = 0;
      r.useRealInput(undefined, true);
      r.stand(row.x0 - 130, row.floor);
      let n = 0;
      for (; n < 200 && !e.panelHolding; n++) r.frame({ right: true });
      assert.ok(e.panelHold, `${s}: walking right he came to the panel (x ${r.p.x})`);
      for (n = 0; n < 900 && e.panelHold; n++) r.frame({ right: true });
      const from = e.camera.y, rows: Row[] = [];
      for (let i = 0; i < 140 + after; i++) {
        rows.push({ t: i * DT, camY: e.camera.y, x: r.p.x, y: r.p.y, hp: r.p.hp, look: !!e.panelLook });
        r.frame(press(i * DT));
      }
      return { rows, from, vh: e.camera.viewportHeight, e, r };
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_TOP_TOY];
    setDifficulty('normal');
  }
}
const lookSecs = (rows: Row[]) => rows.filter((q) => q.look).length * DT;

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: Right held the whole way: the view goes down to the white and back while he is held, then he walks on; once`, () => {
    const { rows, from, vh, e, r } = walk(s), look = rows.filter((q) => q.look), foot = spireTopSpec().foot;
    assert.ok(look.length, `${s}: nothing played as the panel closed`);
    assert.ok(Math.abs(lookSecs(rows) - WHOLE) < 0.1, `${s}: ${lookSecs(rows)} s, not ${WHOLE}`);
    const low = Math.max(...look.map((q) => q.camY)) + vh;
    // (the white is solid from about 130 px under the foot: spireFoot.test.ts)
    assert.ok(low >= foot + 180, `${s}: the view's foot reached y ${low}; the white is under ${foot}`);
    assert.deepEqual([...new Set(look.map((q) => `${q.x} ${q.y} ${q.hp}`))].length, 1, `${s}: he moved or was hurt while it played`);
    for (let i = 1; i < look.length; i++) assert.ok(Math.abs(look[i].camY - look[i - 1].camY) < 90, `${s}: a jump of ${look[i].camY - look[i - 1].camY} px at ${look[i].t}`);
    const then = rows.slice(rows.indexOf(look[look.length - 1]) + 1);
    assert.equal(then[0].camY, from, `${s}: the view is back where it was`);
    assert.ok(then[20].x > look[0].x + 80, `${s}: the held key walks him on (x ${look[0].x} -> ${then[20].x})`);
    // (once a visit: back on the spot, standing still, nothing plays, neither rule)
    const row = r.stage.looks![0];
    r.stand((row.x0 + row.x1) / 2, row.floor);
    for (let i = 0; i < 90; i++) { r.frame({}); assert.ok(!e.panelLook && !(e as unknown as { camFrame: unknown }).camFrame, `${s}: it played again`); }
  });

  test(`${s}: a new press after ${P.free} s brings the view home in ${P.quick} s and he is off only then; one before that, or letting go, does nothing`, () => {
    const tap = (at: number) => (t: number) => ({ right: true, ...(Math.abs(t - at) < DT / 2 ? { punch: true } : {}) });
    const early = walk(s, tap(0.2));
    assert.ok(Math.abs(lookSecs(early.rows) - WHOLE) < 0.1, `${s}: a press at 0.2 s ended it (${lookSecs(early.rows)} s)`);
    const go = walk(s, (t) => (t < 0.8 ? { right: true } : {}));
    assert.ok(Math.abs(lookSecs(go.rows) - WHOLE) < 0.1, `${s}: letting go ended it (${lookSecs(go.rows)} s)`);
    const cut = walk(s, tap(1)), look = cut.rows.filter((q) => q.look), then = cut.rows[look.length];
    assert.ok(Math.abs(lookSecs(cut.rows) - 1 - P.quick) < 0.1, `${s}: a press at 1 s: over at ${lookSecs(cut.rows)} s`);
    assert.equal(then.camY, cut.from, `${s}: he is off with the view home`);
    assert.equal(new Set(look.map((q) => q.x)).size, 1, `${s}: he moved before the view was back`);
    assert.ok(cut.rows[look.length + 20].x > look[0].x + 80, `${s}: then he walks on`);
  });
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a jump pressed on the view's way home is kept: he stands till it is back, then takes off; the jump that ended it is spent`, () => {
    // (`cut`: a blow ends it then; null: nothing does before the jump)
    const jumped = (cut: number | null, at: number) => {
      const { rows } = walk(s, (t) => ({ right: true, ...(cut !== null && Math.abs(t - cut) < DT / 2 ? { punch: true } : {}), ...(t > at - DT / 2 ? { jump: true, press: t < at + DT / 2 } : {}) }));
      const look = rows.filter((q) => q.look), then = rows.slice(look.length, look.length + 12);
      assert.equal(new Set(look.map((q) => `${q.x} ${q.y}`)).size, 1, `${s}: he moved before the view was back`);
      const up = then.find((q) => q.y < look[0].y - 1);
      return { rise: look[0].y - Math.min(...then.map((q) => q.y)), on: up ? up.x - look[0].x : Infinity };
    };
    for (const [cut, at] of [[1, 1 + DT], [1, 1 + 5 * DT], [1, 1 + 10 * DT]] as const) {
      const j = jumped(cut, at);
      assert.ok(j.rise > 60, `${s}: ended at ${cut}, jump at ${at.toFixed(2)} s: he rises ${Math.round(j.rise)} px`);
      assert.ok(j.on < 40, `${s}: off the ground where he stood, not ${Math.round(j.on)} px on`);
    }
    assert.ok(jumped(null, 1).rise < 1, `${s}: the look's press, not his`);
  });
}

test('a press ends it and a jump comes on its way home: he stands till the view is home, then jumps; a jump that ended it, alone, is still spent', () => {
  for (const s of ['normal', 'easy'] as const) {
    // (the first press at 1 s, the jump `late` s after it, both held on, as a thumb does)
    for (const late of [0.1, 0.2, 0.3]) {
      const { rows } = walk(s, (t) => ({ right: true, ...(Math.abs(t - 1) < DT / 2 ? { punch: true } : {}), ...(t > 1 + late - DT / 2 ? { jump: true, ...(t < 1 + late + DT / 2 ? { press: true } : {}) } : {}) }));
      const look = rows.filter((q) => q.look), then = rows.slice(look.length, look.length + 12);
      assert.equal(new Set(look.map((q) => `${q.x} ${q.y}`)).size, 1, `${s}: he stands while it comes home`);
      const up = look[0].y - Math.min(...then.map((q) => q.y));
      assert.ok(up > 60, `${s}: a jump ${late} s after the press: he rises ${Math.round(up)} px`);
    }
    const { rows } = walk(s, (t) => (t > 1 - DT / 2 ? { jump: true, ...(t < 1 + DT / 2 ? { press: true } : {}) } : {}));
    const look = rows.filter((q) => q.look), then = rows.slice(look.length, look.length + 12);
    assert.ok(look[0].y - Math.min(...then.map((q) => q.y)) < 1, `${s}: the jump that ended it is spent`);
  }
});

test('a spot with no panel keeps its own piece; one a panel stands on is the panel\'s; 4-9\'s look is its panel\'s on both settings', () => {
  const spot = { x: 350, y: 700, id: 'p' }, on = { x0: 300, x1: 420, floor: 700, down: 1700 }, off = { ...on, x0: 900, x1: 1000 };
  const start = (looks: unknown[], panels?: unknown[]) => LOOK_DOWN_PIECE.start({ looks, panels } as never, {} as never) as unknown as { states(): unknown[] } | null;
  assert.equal(start([on, off])!.states().length, 2);
  assert.equal(start([on, off], [spot])!.states().length, 1);
  assert.equal(start([on], [spot]), null);
  assert.equal(lookAtPanel([on], { x: 350, y: 430 }), undefined, 'a panel on the ring above is not at it');
  for (const s of ['normal', 'easy'] as const) {
    const beats = LEVEL_49.layouts[0][s].beats, looks = beats.flatMap((b) => b.looks ?? []), p = beats.flatMap((b) => b.panels ?? [])[0];
    assert.equal(lookAtPanel(looks, { x: p.x, y: p.floor }), looks[0], `4-9 ${s}`);
  }
});

test('the view\'s ease: down, on the white, back, never past either end; with less motion asked for, a cut there and a cut back', () => {
  const l = startPanelLook(false);
  let was = 0, on = true, n = 0;
  for (; on && n < 200; n++) {
    on = stepPanelLook(l, false, DT);
    const u = panelLookU(l);
    assert.ok(u >= 0 && u <= 1 && Math.abs(u - was) < 0.05, `u ${was} -> ${u} at ${l.t}`);
    if (l.t > P.down && l.t < P.down + P.hold) assert.equal(u, 1);
    was = u;
  }
  assert.ok(was < 1e-6, 'home at its end');
  const c = startPanelLook(true), us = new Set<number>();
  for (on = true, n = 0; on && n < 200; n++) { on = stepPanelLook(c, false, DT); us.add(panelLookU(c)); }
  assert.deepEqual([...us].sort(), [0, 1]);
  assert.ok(Math.abs(n * DT - P.still) < 0.05);
  const q = startPanelLook(true);
  for (let i = 0; i < 20; i++) stepPanelLook(q, false, DT);
  assert.equal(stepPanelLook(q, true, DT), false, 'a press ends the still one at once');
});
