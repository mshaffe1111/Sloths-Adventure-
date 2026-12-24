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

test('the finger never lights: from his first touch it gives, a little deeper under him till it bends away; put back, it stands as it stood (READ-1 and READ-2 took a lit print for "stay"; the lead, 12-23)', () => {
  for (const set of ['normal', 'easy'] as const) {
    const r = chairToy(PALM_TOY, palmToyLayout, set), face = (r.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0], ask = r.platforms.find((q) => q.id === l.ask)!, y0 = ask.y, at: number[] = [];
    r.stand(ask.x + ask.width / 2, ask.y);
    for (let f = 0; f < 90 && !ask.broken; f++) { r.frame({}); assert.equal(face.printLit(l, 0), 0); if (!ask.broken) { at.push(ask.y - y0); assert.ok(Math.abs(r.p.y - ask.y) < 0.6 && r.p.grounded, `${set}: he goes down with it (${(r.p.y - ask.y).toFixed(1)})`); } }
    assert.ok(ask.broken); for (let k = 1; k < at.length; k++) assert.ok(at[k] >= at[k - 1], 'only ever deeper');
    assert.ok(at.at(-1)! > 6 && at.at(-1)! < 12, `${set}: ${at.at(-1)!.toFixed(1)} px`);
    for (let f = 0; f < 240 && ask.broken; f++) r.frame({});
    assert.ok(!ask.broken && ask.y === y0, `${set}: whole again, where it was (${ask.y - y0})`);
  }
});

test('the palm\'s fingers lie flat whenever he stands on it, however few frames were drawn on the way (seen on a slow page: he stood among them)', () => {
  for (const every of [1, 3, 7, 11]) {
    const r = chairToy(PALM_TOY, palmToyLayout, 'normal'), face = (r.e.pieces as unknown as FacePiece[]).find((q) => q.kind === 'face')!, l = face.rows[0], flat = () => (face as unknown as { flat: boolean[] }).flat[0], end = palmToyLayout('normal').beats[0].cracks!.at(-1)!.x1;
    const { ctx } = book(), draw = () => face.draw!(ctx, 'world', { view: { x: 0, y: 0, w: 4000, h: 4000, zoom: 1 }, player: r.p, t: r.t, standingOnId: r.e.standingOnId, platforms: r.platforms } as never);
    face.missed[0] = 2; // (the palm is there as its breath is out)
    let on = 0;
    for (let f = 0; f < 420 && on < 20; f++) { r.frame({ right: r.p.x < end - 24 }); if (r.e.standingOnId === l.stone) { on++; draw(); assert.equal(flat(), true, `drawn every ${every}, ${on} frames on it`); } else if (f % every === 0) draw(); }
    assert.ok(on >= 20, 'it caught him');
  }
});
