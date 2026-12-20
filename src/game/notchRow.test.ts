/**
 * THE FLOOR NOTCHES I-V (ENG-48A P6; pieces/notchPiece.ts, direct/notchHarness.ts toy 4-65; World 4's mix, 4-8: "each stair has its number
 * carved in the rock, I to V, no HUD"): laid by a level row, each beside its stair, drawn in the world (no HUD), and refused when numbered
 * wrong, carved twice, beside no stair, or out of the floors' order.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel, buildThreadFixtureStage } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { NOTCH_ROW, NOTCH_TOY, notchToyLayout } from './direct/notchHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { NOTCH, NOTCH_PIECE, NUMERALS, type Notch } from './pieces/notchPiece.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const T = NOTCH_ROW;
const onToy = <R>(f: () => R): R => {
  DIRECT_LEVELS[NOTCH_TOY] = { id: NOTCH_TOY, layouts: [{ normal: notchToyLayout('normal'), easy: notchToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(NOTCH_TOY), f); } finally { delete DIRECT_LEVELS[NOTCH_TOY]; }
};

test('the toy lays five notches I..V, each beside its stair, each floor higher; the level check passes it (both settings)', () => onToy(() => {
  for (const s of ['normal', 'easy'] as const) {
    const st = buildThreadFixtureStage(threadFixtureLevel(NOTCH_TOY), s) as unknown as GeneratedStage;
    const ns = st.notches ?? [];
    assert.deepEqual(ns.map((q) => q.n), [1, 2, 3, 4, 5], s);
    for (const q of ns) assert.ok(st.vines.some((v) => Math.abs(v.x - q.x) <= 120 && Math.abs(v.bottomY - q.floor) <= 4), `${s}: notch ${q.n} beside no stair`);
    for (let i = 1; i < ns.length; i++) assert.ok(ns[i].floor < ns[i - 1].floor, `${s}: notch ${ns[i].n} not higher`);
    const v = validateStage(st as never);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
}));

test('the notch piece carves each numeral in the world, NOTCH.up over its floor, and draws nothing far from him', () => onToy(() => {
  const st = buildThreadFixtureStage(threadFixtureLevel(NOTCH_TOY), 'normal') as unknown as GeneratedStage;
  const said: Array<{ text: string; x: number; y: number }> = [];
  const ctx = new Proxy({}, { get: (_t, k) => (k === 'fillText' ? (text: string, x: number, y: number) => said.push({ text, x, y }) : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  const piece = NOTCH_PIECE.start(st, {} as never)!;
  assert.ok(piece && piece.layers.includes('world') && !piece.layers.includes('screen'), 'drawn in the world, never on the screen (no HUD)');
  const host = (x: number) => ({ player: { x } }) as never;
  piece.draw!(ctx, 'world', host(T.width / 2));
  const texts = new Set(said.map((s) => s.text));
  assert.deepEqual([...texts].sort(), ['I', 'II', 'III', 'IV', 'V'].sort());
  for (const q of st.notches as Notch[]) assert.ok(said.some((s) => s.text === NUMERALS[q.n] && Math.abs(s.x - q.x) < 2 && Math.abs(s.y - (q.floor - NOTCH.up)) < 3), `numeral ${q.n} not at its place`);
  said.length = 0;
  piece.draw!(ctx, 'world', host(T.width + 5000));
  assert.equal(said.length, 0, 'drew notches far off screen');
}));

test('the lay refuses a notch numbered out of 1..5, carved twice, beside no stair, or lower than the one before', () => {
  const cfg = threadFixtureLevel(NOTCH_TOY);
  const lay = (edit: (L: DirectLayout) => void) => () => {
    const L = notchToyLayout('normal');
    edit(L);
    return layDirect(cfg, L, 'normal');
  };
  const ns = (L: DirectLayout) => L.beats[0].notches!;
  assert.doesNotThrow(lay(() => {}));
  assert.throws(lay((L) => { ns(L)[4].n = 6 as never; }), /numbered 1 to 5/);
  assert.throws(lay((L) => { ns(L)[1].n = 1; }), /carved twice/);
  assert.throws(lay((L) => { ns(L)[2].x += 400; }), /no climb/);
  assert.throws(lay((L) => { const a = ns(L)[1], b = ns(L)[2]; [a.n, b.n] = [b.n, a.n]; }), /not higher/);
});
