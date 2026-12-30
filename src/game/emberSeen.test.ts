/** WHOEVER REACTS HAS A CHANCE (the lead, 12-28; Matt's hearts on 9-3 at x 11242 and 13541): every ember, fork and insect that comes at anybody in the whole level, both ways up, both settings, by when it can first be seen */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout } from './direct/level93.ts';
import { GameEngine } from './engine.ts';
import { FIRE, type Fire } from './fireLine.ts';
import { handFor, won, type Who } from '../../tools/difficulty/fireHands.ts';
import { GlassHand, type Style } from '../../tools/difficulty/glassHand.ts';

interface Met { x: number; /** s before it was at him: since its first glow (drawn at the picture's edge, at its height, when it is further off), since it came out itself, since it itself was in the picture */ first: number; out: number; seen: number }
export function meets(w: number, h: number, set: 'normal' | 'easy', who: Who, how: Style): { met: Met[]; hits: number; done: boolean } {
  const r = chairToy(LEVEL_93, level93Layout, set), e = r.e as unknown as { updateCamera(): void; applyZoom(): void; camera: { x: number; viewportWidth: number }; pieces: Array<{ fires?: { list: Fire[] } }> }; r.safe = false; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
  const inp = r.useRealInput(undefined, true), G = new GlassHand(inp, how, w, h), hand = handFor(who), known = new Map<Fire, { born: number; out: number; seen: number; met?: true }>(), met: Met[] = []; let n = 0, hits = 0;
  while (!won(r.e as never) && n++ < 30 * 200) {
    G.step(hand(r.e as never), (n * 1000) / 30, !!r.p.hanging); r.frame({}); if (r.p.hp < 5) hits++; r.p.hp = 5; r.died = false; const t = n / 30, v = e.camera;
    for (const f of e.pieces.flatMap((q) => q.fires?.list ?? [])) {
      let q = known.get(f); if (!q) known.set(f, (q = { born: t, out: Infinity, seen: Infinity })); if (f.phase !== 'fly') continue;
      q.out = Math.min(q.out, t); if (f.x > v.x && f.x < v.x + v.viewportWidth) q.seen = Math.min(q.seen, t); if (!q.met && Math.abs(f.x - r.p.x) < FIRE.r + FIRE.half) { q.met = true; met.push({ x: Math.round(r.p.x), first: t - q.born, out: t - q.out, seen: t - q.seen }); }
    }
  }
  return { met, hits, done: won(r.e as never) };
}
const bad = (q: ReturnType<typeof meets>, upright: boolean) => q.met.filter((m) => m.first < 0.9 || m.out < 0.7 || m.seen < 0.68).map((m) => `x ${m.x}: glows ${m.first.toFixed(2)}, out ${m.out.toFixed(2)}, in the picture ${m.seen.toFixed(2)} s before it is at him`);
test('NONE IS AT ANYBODY less than 0.9 s after its first glow is seen, nor 0.7 s after it is out and in the picture itself, on a phone upright and sideways, both settings, whoever runs; planted: no such rule, and it is told where', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) for (const set of ['normal', 'easy'] as const) for (const who of ['matt', 'child', 'late'] as const) { const q = meets(w, h, set, who, 'quick'); assert.ok(q.done && q.met.length > 40, `${w}, ${set}, ${who}: ${q.met.length}`); assert.deepEqual(bad(q, h > w), [], `${w} x ${h}, ${set}, ${who}`); }
  const F = FIRE as { gleam: number }, was = F.gleam; F.gleam = Infinity; try { assert.ok(bad(meets(390, 844, 'easy', 'matt', 'quick'), true).length > 3); } finally { F.gleam = was; }
});
test('and so the one who starts 0.35 s after he sees it itself gets through, slow taps and all, upright and sideways, no heart', () => { for (const [w, h] of [[390, 844], [844, 390]]) for (const how of ['slow', 'swipe'] as const) { const q = meets(w, h, 'normal', 'matt', how); assert.ok(q.done && q.hits === 0, `${w}, ${how}: ${q.hits} hearts`); } });
test('WHEREVER HE STANDS ON HER THE PICTURE SHOWS WHERE SHE GOES: upright and sideways, at her tail, her middle and her head, still on her way or there already, her whole face and what lies before it are in it; and when she is there, the rock', async () => {
  const { S93: T } = await import('./direct/level93.ts');
  for (const [w, h] of [[390, 844], [844, 390]]) for (const i of [0, 1]) for (const at of [30, 0.5, -40]) for (const there of [false, true]) {
    const r = chairToy(LEVEL_93, level93Layout, 'normal'), e = r.e as unknown as { updateCamera(dt?: number): void; applyZoom(): void; camera: { x: number; viewportWidth: number }; pieces: Array<{ kind: string; fires?: { clear(): void } }> }; e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
    const K = e.pieces.find((q) => q.kind === 'stickInsect') as unknown as { rows: Array<{ steps: unknown[] }>; roots: Array<{ x0: number; x1: number }>; runs: Array<{ k: number; won: number; dx: number; phase: string }> }, s = K.runs[i], n = K.rows[i].steps.length; if (there) Object.assign(s, { k: n, won: n, dx: n * 112, phase: 'home' });
    r.stand(K.roots[i].x0 + 150, T.y); r.frame({}); const R = K.roots[i]; r.stand(at === 0.5 ? (R.x0 + R.x1) / 2 : at > 0 ? R.x0 + at : R.x1 + at, T.y); for (let k = 0; k < 75; k++) { r.frame({}); for (const q of e.pieces) q.fires?.clear(); r.p.hp = 5; }
    const right = e.camera.x + e.camera.viewportWidth; assert.ok(r.p.grounded && right > R.x1 + 78 + (there ? 24 : 0) && r.p.x > e.camera.x + 20, `${w}, ride ${i + 1}, ${at}, ${there ? 'there' : 'on the way'}: he ${Math.round(r.p.x)}, her head ${Math.round(R.x1)}, the picture ends ${Math.round(right)}`);
  }
});
