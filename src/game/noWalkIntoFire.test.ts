/** THE LAW (the lead, 12-28, after READ-1 and a blind thumb lost nine of fifteen hearts at the low road's end): in 9-3 nobody goes off an end by walking. Every branch, every insect wherever she is on her way, every rock and step, from both sides, on top and hanging, right held and left held */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T, type level93PaintLayout } from './direct/level93.ts';
import { BRANCH, wayOn } from './emberBranch.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
type Set2 = Parameters<typeof level93PaintLayout>[0];

/** who walked into the fire, of how many */
function walks(set: Set2): { tried: number; bad: string[] } {
  const r = chairToy(LEVEL_93, level93Layout, set), e = r.e, B = e.pieces.find((q: { kind: string }) => q.kind === 'emberBranch') as unknown as EmberBranchPiece, K = e.pieces.find((q: { kind: string }) => q.kind === 'stickInsect') as unknown as StickInsectPiece, inp = r.useRealInput(undefined, true), bad: string[] = []; r.safe = false; let tried = 0;
  // (nothing burns while he walks: only the ends are asked)
  const f = (n: number) => { for (let i = 0; i < n; i++) { r.frame({}); r.p.hp = 5; for (const q of [B.fires, K.fires]) q.clear(); for (const l of B.bark) for (const q of l) q.black = false; for (const l of K.rain) l.length = 0; } };
  const from = (name: string, x0: number, x1: number, y: number, hangs: boolean) => {
    for (const way of ['right', 'left'] as const) for (const off of [(x1 - x0) / 2, 80, 30]) for (const under of hangs ? [false, true] : [false]) {
      (e as unknown as { claw: null }).claw = null; r.p.hanging = false; inp.triggerTouchMove('none'); r.stand(way === 'right' ? x1 - off : x0 + off, y); f(2); if (under) { inp.triggerBranch('under'); f(12); } const n = B.log.length; tried++;
      inp.triggerTouchMove(way); let low = -Infinity; for (let i = 0; i < 70; i++) { f(1); low = Math.max(low, r.p.y); } inp.triggerTouchMove('none'); if (B.log.slice(n).some((q) => q.what === 'sinks') || low > T.lava + 4) bad.push(`${set}, ${name}, ${way} held from ${Math.round(way === 'right' ? x1 - off : x0 + off)}${under ? ', hanging' : ''}`);
    }
  };
  B.roots.forEach((q, i) => { if (!q.alive) from(`branch ${i}`, q.x0, q.x1, q.y, true); });
  for (const q of e.platforms) if (!q.roof && q.type === 'solid' && q.y < T.lava && ((q.height > 100 && q.width > 90) || q.height === 26)) from(`the ground at ${Math.round(q.x)}`, q.x, q.x + q.width, q.y, false);
  // (she, at each place she stops at on both her ways)
  K.rows.forEach((w, i) => { const s = K.runs[i], h = { x0: K.roots[i].x0 - s.dx, x1: K.roots[i].x1 - s.dx }; if (w.comes) { Object.assign(s, { phase: 'home', lift: 0 }); f(1); from(`insect ${i}`, K.roots[i].x0, K.roots[i].x1, T.y, true); return; }
    for (const part of w.next ? [0, 1] as const : [0] as const) { const steps = part ? w.next!.steps : w.steps, base = part ? w.next!.x - h.x0 : 0; for (let k = 0; k <= steps.length; k += k < steps.length - 1 ? 3 : 1) { const put = () => Object.assign(s, { phase: k < steps.length ? 'waits' : 'home', part, k, won: k, base, dx: base + k * 112, t: 0, hits: 0, lift: 0, off: 0 }); put(); f(1); for (const way of ['right', 'left'] as const) for (const under of [false, true]) { put(); f(1); (e as unknown as { claw: null }).claw = null; r.p.hanging = false; inp.triggerTouchMove('none'); r.stand(way === 'right' ? K.roots[i].x1 - 60 : K.roots[i].x0 + 60, T.y); f(2); if (under) { inp.triggerBranch('under'); f(12); } const n = B.log.length; tried++; inp.triggerTouchMove(way); f(40); inp.triggerTouchMove('none'); if (B.log.slice(n).some((q) => q.what === 'sinks')) bad.push(`${set}, insect ${i}, part ${part}, step ${k}, ${way} held${under ? ', hanging' : ''}`); } } } });
  return { tried, bad };
}
test('NOBODY GOES OFF AN END BY WALKING: every branch, insect, rock and step of 9-3, both ways, on top and hanging, both settings; planted: no such rule, and he walks into the fire', () => {
  for (const set of ['normal', 'easy'] as const) { const o = walks(set); assert.ok(o.tried > 200, `${o.tried}`); assert.deepEqual(o.bad, []); }
  const G = BRANCH.brinks as { stops: number }, was = G.stops; G.stops = -400; try { assert.ok(walks('normal').bad.length > 5); } finally { G.stops = was; }
});
test('what counts as a way on: level across a small gap; what he comes down on, walking or running; a branch his claws have as he goes by; else he stops', () => {
  const floor = (x: number, y: number, width = 100) => ({ x, y, width }); assert.equal(wayOn(500, 1, 760, []), Infinity); assert.equal(wayOn(500, 1, 760, [floor(516, 760)]), 0); assert.equal(wayOn(500, -1, 760, [floor(384, 760)]), 0); assert.equal(wayOn(500, 1, 760, [floor(560, 760)]), Infinity);
  assert.equal(wayOn(500, 1, 760, [floor(480, 900, 400)]), 0); assert.equal(wayOn(500, 1, 760, [floor(500, 1100, 400)]), Infinity, 'too far down'); assert.equal(wayOn(500, 1, 760, [{ ...floor(516, 760), broken: true }]), Infinity); const fast = wayOn(500, 1, 664, [floor(574, 838, 106)]); assert.ok(fast > 150 && fast < 285, `${fast}: only at a run`);
  assert.equal(wayOn(500, 1, 760, [], [{ x0: 540, x1: 900, y: 664, thick: 38, catch: true }]), 0); assert.equal(wayOn(500, 1, 760, [], [{ x0: 540, x1: 900, y: 664, thick: 38, catch: true, off: true }]), Infinity);
});
