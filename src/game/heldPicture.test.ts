/** THE PICTURE STANDS WHILE HE TURNS (READ-2 and the lead, 12-29: it went after him each time he turned over or under, a quarter of the phone, and the next ember was not where the eye had left it): all of 9-3, as a child plays it, by the real recogniser and the real camera */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import { HELD } from './emberBranch.ts';
import { GameEngine } from './engine.ts';
import { handFor, won } from '../../tools/difficulty/fireHands.ts';
import { GlassHand } from '../../tools/difficulty/glassHand.ts';

/** each turn, over or under: where, and how far the branch he turns round has moved on the glass (CSS px, up or down) in the 0.7 s from its first frame; and was he ever cut off */
export function turns(w: number, h: number, set: 'normal' | 'easy'): { done: boolean; all: Array<{ x: number; px: number; to: string }>; cut: string[] } {
  const r = chairToy(LEVEL_93, level93Layout, set), e = r.e as unknown as { updateCamera(): void; applyZoom(): void; camera: { x: number; y: number; viewportHeight: number }; pieces: Array<{ kind: string; roots?: Array<{ x0: number; x1: number; y: number; thick: number }> }> }; r.safe = false; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
  const G = new GlassHand(r.useRealInput(undefined, true), 'quick', w, h), hand = handFor('child'), all: Array<{ x: number; px: number; to: string }> = [], cut: string[] = []; let n = 0, was = false, open: { x: number; y: number; from: number; px: number; to: string; left: number } | null = null; const c = e.camera, on = (y: number) => ((y - c.y) / c.viewportHeight) * h;
  while (!won(r.e as never) && n++ < 30 * 220) {
    G.step(hand(r.e as never), (n * 1000) / 30, !!r.p.hanging); r.frame({}); if (r.p.hp < 3) r.p.hp = 5; const p = r.p, turning = p.clawTurn !== undefined;
    if (turning && !was) { const y = e.pieces.flatMap((q) => q.roots ?? []).filter((q) => p.x > q.x0 - 40 && p.x < q.x1 + 40).map((q) => q.y).sort((a, b) => Math.abs(a - p.y + 40) - Math.abs(b - p.y + 40))[0]; if (open) all.push(open); open = { x: Math.round(p.x), y, from: on(y), px: 0, to: p.hanging ? 'under' : 'over', left: 21 }; } was = turning;
    if (open) { open.px = Math.max(open.px, Math.abs(on(open.y) - open.from)); if (--open.left <= 0) { all.push(open); open = null; } }
    if ((p.hanging || p.grounded) && n > 60) { const top = on(p.y - 84), foot = on(p.y); if (top < 0 || foot > h) cut.push(`${Math.round(p.x)}: ${Math.round(top)} to ${Math.round(foot)}`); }
  }
  return { done: won(r.e as never), all, cut };
}
if (process.env.SAY) for (const off of [true, false]) for (const [w, h] of [[844, 390], [667, 375], [390, 844], [360, 640]] as const) { HELD.off = off; const q = turns(w, h, 'normal'); HELD.off = false; const s = [...q.all].sort((a, b) => b.px - a.px); console.log(off ? 'before' : 'after', w, q.done, q.all.length, 'turns, middle', s[s.length >> 1].px.toFixed(0), 'worst', s.slice(0, 7).map((k) => `${k.px.toFixed(0)}@${k.x}${k.to}`).join(' '), 'cut', q.cut.slice(0, 4).join('; ')); }
test('AT EVERY TURN OF THE WHOLE LEVEL, both settings, on four phones, upright and sideways: the branch he turns round moves by 12 px of the glass at the most (but once, upright, where the picture opens for the two roads), and he is never cut off; planted: without the held height it goes up and down by a fifth of the phone', () => {
  for (const [w, h] of [[844, 390], [667, 375], [390, 844], [360, 640]] as const) for (const set of ['normal', 'easy'] as const) { const q = turns(w, h, set), looks = T.looks[0], name = `${w} by ${h}, ${set}`; assert.ok(q.done && q.all.length > 50, `${name}: ${q.all.length} turns`); assert.deepEqual(q.all.filter((k) => k.px > 12 && !(h > w && k.x > looks - 90 && k.x < looks + 90)).map((k) => `${k.x} ${k.to}: ${Math.round(k.px)}`), [], name); assert.deepEqual(q.cut, [], name); }
  HELD.off = true; try { assert.ok(turns(844, 390, 'normal').all.filter((k) => k.px > 78).length > 20, 'planted'); } finally { HELD.off = false; }
});
