/** THE GREAT HAND, BURIED (pieces/greatHandArt.ts; 7-6's last floor; ENG-W7DIG): how it looks is for eyes. Here: it is drawn in every state without a broken number and leaves the canvas as it
 *  was, nothing of the palm stands up in his way, and a row that is a hand plays like the same row of stone */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawGreatFinger, drawGreatPalm, HAND } from './pieces/greatHandArt.ts';
import { chairToy } from './direct/chairsToy.ts';
import { PALM_TOY, palmToyLayout } from './direct/palmHarness.ts';
import type { FacePiece } from './pieces/facePiece.ts';
import type { DirectLayout } from './direct/lay.ts';

/** a canvas that keeps a book: the top of all that is drawn, how much glows, saves and restores */
function book() {
  let depth = 0, top = Infinity, glow = 0;
  const s: Record<string, unknown> = { globalAlpha: 1 }, ctx = new Proxy(s, {
    get: (t, k) => k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : k in t ? t[k as string] : (...q: unknown[]) => {
      for (const v of q) assert.ok(typeof v !== 'number' || Number.isFinite(v), `${String(k)}(${q.join(', ')})`);
      if (k === 'roundRect' || k === 'moveTo' || k === 'lineTo') if (!depth) top = Math.min(top, q[1] as number);
      if (k === 'stroke' && t.strokeStyle === HAND.light) glow += t.globalAlpha as number;
    },
    set: (t, k, v) => { assert.ok(typeof v !== 'number' || Number.isFinite(v), String(k)); t[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, said: () => ({ depth, top, glow, alpha: s.globalAlpha }) };
}
test('finger and palm: drawn at any height with the canvas left as it was; the more it has heard the more of it glows; the palm is flat, nothing of it over the line he stands on', () => {
  for (const foot of [200, 260, 700, 1900]) {
    let was = -1;
    for (const light of [0, 0.3, 0.6, 1]) {
      const a = book(), b = book(); drawGreatFinger(a.ctx, 100, 180, 104, foot, light, 3, light); drawGreatPalm(b.ctx, 204, 180, 244, foot, light);
      for (const q of [a.said(), b.said()]) assert.deepEqual([q.depth, q.alpha], [0, 1]);
      assert.ok(b.said().top >= 180, `it stands up to ${b.said().top}`);
      const glow = a.said().glow + b.said().glow; assert.ok(glow > was); was = glow;
    }
  }
  const dark = book(); drawGreatPalm(dark.ctx, 0, 0, 244, 500, 0); assert.equal(dark.said().glow, 0);
});

test('a hand is only a look: the last floor plays the same, frame by frame, as with the stones it was tried with', () => {
  const stone = (s: 'normal' | 'easy'): DirectLayout => { const L = palmToyLayout(s); return { ...L, beats: L.beats.map((b) => ({ ...b, faces: b.faces?.map(({ hand: _, ...f }) => f) })) }; };
  for (const set of ['normal', 'easy'] as const) {
    const a = chairToy(PALM_TOY, palmToyLayout, set), b = chairToy(PALM_TOY, stone, set), face = (r: typeof a) => (r.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!;
    assert.deepEqual([face(a).rows[0].hand, face(b).rows[0].hand], [true, undefined]);
    for (let f = 0; f < 420; f++) { const pad = f < 200 ? { right: true } : {}; a.frame(pad); b.frame(pad); assert.deepEqual([a.p.x, a.p.y, a.p.hp, face(a).runs[0].phase], [b.p.x, b.p.y, b.p.hp, face(b).runs[0].phase], `${set}, frame ${f}`); }
    assert.notEqual(face(a).log.length, 0, 'and it heard him');
    const { ctx, said } = book(), host = { view: { x: 0, y: 0, w: 4000, h: 4000, zoom: 1 }, player: a.p, t: 1, standingOnId: -1, platforms: a.platforms } as never;
    a.frame({}); face(a).draw!(ctx, 'world', host); assert.equal(said().depth, 0);
  }
});

test('the print says GO: full as he lands on the finger, it runs out, never fills, and is empty as the finger bends away (READ-1 waited on it)', () => {
  for (const set of ['normal', 'easy'] as const) {
    const r = chairToy(PALM_TOY, palmToyLayout, set), face = (r.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0], ask = r.platforms.find((q) => q.id === l.ask)!, lit: number[] = [];
    assert.equal(face.printLit(l, 0), 0, 'dark before he comes');
    r.stand(ask.x + ask.width / 2, ask.y);
    for (let f = 0; f < 90 && !ask.broken; f++) { r.frame({}); if (face.runs[0].phase !== 'shut') lit.push(face.printLit(l, 0)); }
    assert.ok(ask.broken); assert.ok(lit[0] > 0.9, `${set}: full at once (${lit[0].toFixed(2)})`);
    for (let k = 1; k < lit.length; k++) assert.ok(lit[k] <= lit[k - 1], 'only ever less');
    assert.ok(lit.at(-1)! < 0.08, `${set}: empty as it goes (${lit.at(-1)!.toFixed(2)})`);
    for (let f = 0; f < 60; f++) { r.frame({}); if (face.runs[0].phase !== 'shut') assert.ok(face.printLit(l, 0) < 1e-6); }
  }
});
