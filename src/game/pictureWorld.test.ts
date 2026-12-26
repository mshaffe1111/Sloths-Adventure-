/** THE STAGE STAYS DIMMED ROUND A PICTURE WHILE WHAT HE DUG FALLS (pictures/pictureRun.ts, pieces/dugHallPiece.ts; the lead's play of 7-6 painted, 12-24: one flat slate lay there) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAME, PictureRun } from './pictures/pictureRun.ts';
import { PICTURE_KINDS } from './pictures/kinds.ts';
import { MATERIALS } from './pictures/materials.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { pictureHand } from '../../tools/difficulty/pictureHand.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';

/** a pen that writes down the pictures it lays and the fills over the whole of a `w` x `h` screen, each with how strong */
function pen(w: number, h: number) {
  const out: Array<{ what: 'world' | 'fill'; a: number; y: number }> = [], still: Record<string, unknown> = { globalAlpha: 1, imageSmoothingQuality: 'high' }; let box = false;
  const g = new Proxy(still, { get: (t, k: string) => k in t ? t[k] : k === 'drawImage' ? (_: unknown, ...a: number[]) => { if (a.length === 4 && a[2] === w) out.push({ what: 'world', a: t.globalAlpha as number, y: a[1] }); }
    : k === 'fillRect' ? (_x: number, _y: number, fw: number, fh: number) => { if (fw === w && fh === h) out.push({ what: 'fill', a: t.globalAlpha as number, y: 0 }); }
    : k === 'rect' ? (_x: number, _y: number, fw: number) => { box = fw === w; } : k === 'fill' ? () => { if (box) out.push({ what: 'fill', a: t.globalAlpha as number, y: 0 }); box = false; }
    : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => undefined, set: (t, k: string, v) => { t[k] = v; return true; } });
  return { g: g as unknown as CanvasRenderingContext2D, out };
}
test('from the picture\'s last frame to the fall: the same stage at the same place, as dark as before and no darker; on a screen of another size it says no; given back, its memory is gone', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const kind = PICTURE_KINDS['dig-second'], over: number[] = [], run = new PictureRun(kind.make(1), MATERIALS.stone, () => over.push(1), true), cv = { width: 780, height: 1688 }, back = { cv: cv as unknown as CanvasImageSource, feet: h * 0.6, x: 200, z: 1 }, wall = { x: 100, y: 200, w: 90, h: 90 };
    for (let k = 0; k < 60; k++) run.step(1 / 30, null);
    const a = pen(w, h); run.draw(a.g, w, h, wall, true, back);
    assert.ok(a.out.some((q) => q.what === 'world')); assert.deepEqual(a.out.filter((q) => q.what === 'fill').map((q) => q.a), [FRAME.dim]);
    (run.game as unknown as { game: { done: boolean } }).game.done = true;
    // (all the while it is held after he is done: never darker)
    for (let k = 0; k < 30 && !over.length; k++) { run.step(1 / 30, null); if (over.length) break; const b = pen(w, h); run.draw(b.g, w, h, wall, true, back); assert.deepEqual(b.out, a.out, `${(k / 30).toFixed(2)} s after`); }
    assert.equal(over.length, 1); assert.ok(run.lent);
    const look = run.look(), c = pen(w, h);
    assert.equal(look.world!(c.g, w, h), true); assert.deepEqual(c.out, a.out, 'the hall draws the very same');
    const d = pen(h, w); assert.equal(look.world!(d.g, h, w), false); assert.deepEqual(d.out, []);
    look.free!(); assert.equal(cv.width, 0); assert.equal(look.world!(pen(w, h).g, w, h), false);
  }
});
test('and in the game: while the hall falls it has its stage to lay round the picture; once it is open that is given back', () => {
  const r = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig-second', 1), 'normal'), H = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'dugHall') as unknown as DugHallPiece, hand = pictureHand(r, 'sure', 1), at = H as unknown as { look: { free?(): void; world?: unknown } | null };
  let freed = 0, fell = false;
  for (let f = 0; f < 240 * 30 && (H.mode as string) !== 'open'; f++) {
    r.frame(hand.pad() ?? { right: true });
    if (at.look?.free && !fell) { fell = true; assert.ok(at.look.world); const was = at.look.free; at.look.free = () => { freed++; was(); }; }
  }
  assert.ok(fell); assert.deepEqual([H.mode, freed, at.look], ['open', 1, null]);
});
