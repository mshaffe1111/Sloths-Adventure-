/**
 * THE DRIFTING FEATHER (ENG-42A P1; pieces/featherPiece.ts, direct/lay.ts Beat.feathers; the feather toy direct/featherHarness.ts, 4-84):
 *   - as he passes its spot it lets go high over the near edge and drifts down the leaf's line onto the far ledge, rocking both ways (its
 *     two tilts) and landing still; it lies there for good (a respawn leaves it);
 *   - scenery only: the stage's ground is the same with it or without it (no hit box, never blocks);
 *   - in the REAL engine, both settings: it lands where he will land; he glides over to it, the falls' first panel plays beside it
 *     ('falls.feather', P5), then the Sovereign's further on;
 *   - while a card is up the guide's Dot is not drawn (P11: she is in the card's picture), so she is never over the card;
 *   - the builder's check refuses a feather landing on no floor, letting go too low, or let go past where it starts.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { FEATHER_ROW as T, FEATHER_TOY, featherToyLayout } from './direct/featherHarness.ts';
import { FEATHER, featherAt, type FeatherRow } from './pieces/featherPiece.ts';

type Setting = 'normal' | 'easy';
const row: FeatherRow = { x: T.let, from: { x: T.edge, y: T.near - T.up }, to: { x: T.farEdge + T.land, floor: T.far } };

test('it drifts down the leaf\'s line, rocking both ways, and lands still where he will land, for good', () => {
  assert.equal(featherAt(row, -0.1), null, 'not before it lets go');
  const a = featherAt(row, 0)!;
  assert.ok(Math.abs(a.y - row.from.y) < 1 && Math.abs(a.x - row.from.x) <= FEATHER.sway, 'it lets go over the near edge, high');
  let lo = Infinity, hi = -Infinity, lastY = -Infinity;
  for (let t = 0; t < FEATHER.drift; t += 1 / 30) {
    const f = featherAt(row, t)!;
    lo = Math.min(lo, f.rot); hi = Math.max(hi, f.rot);
    assert.ok(f.y >= lastY - 1e-9, 'always down, never up');
    lastY = f.y;
    // (on the line from its start to its landing, give or take its sway)
    const u = (f.y - row.from.y) / (row.to.floor - FEATHER.lie - row.from.y);
    const lineX = row.from.x + (row.to.x - row.from.x) * u;
    assert.ok(Math.abs(f.x - lineX) <= FEATHER.sway + 1, `on the leaf's line at ${t.toFixed(2)} s`);
  }
  assert.ok(hi - FEATHER.rest > 0.4 && FEATHER.rest - lo > 0.4, `it rocks both ways (${lo.toFixed(2)}..${hi.toFixed(2)})`);
  const end = featherAt(row, FEATHER.drift - 1 / 30)!;
  assert.ok(Math.abs(end.rot - FEATHER.rest) < 0.06 && Math.abs(end.x - row.to.x) < 3, 'still as it lands');
  for (const t of [FEATHER.drift, FEATHER.drift + 60, 1e5]) assert.deepEqual(featherAt(row, t), { x: row.to.x, y: row.to.floor - FEATHER.lie, rot: FEATHER.rest, lying: true });
});

test('scenery only: the ground is the same with the feather or without it, and the level check is too', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(FEATHER_TOY), featherToyLayout(s), s);
    const bare = featherToyLayout(s);
    delete bare.beats[0].feathers;
    const st0 = layDirect(threadFixtureLevel(FEATHER_TOY), bare, s);
    assert.deepEqual(st.platforms, st0.platforms);
    assert.deepEqual(st.feathers, [row]);
    assert.deepEqual(validateStage(st).errors, []);
  }
  setDifficulty('normal');
});

test('the builder\'s check: a landing on no floor, a let-go too low, or let go past its start does not lay', () => {
  const tryRow = (f: FeatherRow) => { const L = featherToyLayout('normal'); L.beats[0].feathers = [f]; return () => layDirect(threadFixtureLevel(FEATHER_TOY), L, 'normal'); };
  assert.doesNotThrow(tryRow(row));
  assert.throws(tryRow({ ...row, to: { ...row.to, floor: T.far - 30 } }), /lands on no floor/);
  assert.throws(tryRow({ ...row, from: { ...row.from, y: T.far - 120 } }), /under 200/);
  assert.throws(tryRow({ ...row, x: T.edge + 100 }), /he never sees it fall/);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine it lands where he will land; he glides over, its line plays beside it, then the Sovereign's`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[FEATHER_TOY] = { id: FEATHER_TOY, layouts: [{ normal: featherToyLayout('normal'), easy: featherToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(FEATHER_TOY), () => {
        const r = new RealPlay(FEATHER_TOY, 1);
        // (no armour: a panel waits for him unhurt, as stagePanel.test.ts flies it; nothing on the toy can hurt him)
        r.safe = false;
        (r.e as unknown as { player: { invincibleTimer: number } }).player.invincibleTimer = 0;
        const e = r.e as unknown as { pieces: Array<{ kind: string; at: number[]; where(i: number): ReturnType<typeof featherAt>; respawn?: unknown }>; panelHolding: string | null; hurryPanel(): void };
        const piece = e.pieces.find((p) => p.kind === 'feather')!;
        assert.ok(piece && piece.respawn === undefined, 'on the stage; a respawn leaves it lying');
        const panels: Array<{ id: string; x: number; lying: boolean }> = [];
        let was: string | null = null, pressed = false, heldInHold = 0, framesInHold = 0;
        const shownAfter: boolean[] = [];
        for (let i = 0; i < 30 * 40 && r.p.x < T.sovereignAt + 100; i++) {
          // (he walks; at the edge he presses Jump and holds it: the leaf carries him over; a panel's lines are hurried along)
          const atEdge = r.p.x > T.edge - 40 && r.p.grounded && r.p.y < T.far;
          r.frame({ right: true, ...(atEdge && !pressed ? { press: true, jump: true } : pressed ? { jump: true } : {}) });
          if (atEdge) pressed = true;
          if (e.panelHolding && e.panelHolding !== was) panels.push({ id: e.panelHolding, x: Math.round(r.p.x), lying: !!piece.where(0)?.lying });
          // (P11: while a card is up the guide's Dot is not drawn, so she is never over it; once it goes, she is back)
          const light = (r.e as unknown as { guideView(o: object): { light: { held?: boolean } } }).guideView({}).light;
          if (e.panelHolding) heldInHold += light.held ? 1 : 0, framesInHold++;
          else if (was && !e.panelHolding) shownAfter.push(!light.held);
          was = e.panelHolding;
          if (e.panelHolding) e.hurryPanel();
        }
        t.diagnostic(`${s}: let go at ${piece.at[0].toFixed(2)} s; panels ${JSON.stringify(panels)}; he ended at ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`);
        assert.ok(piece.at[0] >= 0, 'it let go');
        assert.deepEqual(panels.map((p) => p.id), ['falls.feather', 'falls.sovereign']);
        assert.ok(framesInHold > 0 && heldInHold === framesInHold, `the guide's Dot hidden on every frame a card is up (${heldInHold}/${framesInHold})`);
        assert.ok(shownAfter.length === 2 && shownAfter.every(Boolean), `and back once each card goes (${JSON.stringify(shownAfter)})`);
        assert.ok(panels[0].lying && Math.abs(panels[0].x - row.to.x) < 160 && Math.abs(panels[0].x - row.to.x) > FEATHER.w / 2, 'its line plays where it lies, he beside it (not on it)');
        assert.deepEqual(piece.where(0), { x: row.to.x, y: row.to.floor - FEATHER.lie, rot: FEATHER.rest, lying: true });
      });
    } finally {
      delete DIRECT_LEVELS[FEATHER_TOY];
      setDifficulty('normal');
    }
  });
}
