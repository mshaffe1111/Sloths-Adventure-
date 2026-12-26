/** THE LIGHT FLIES AWAY (pieces/mothFlyPiece.ts; ENG-W5F; the lead's yes and rules, 12-26), on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { FLY_WAY, MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { FLY, flyAt, lasts, wavesOf, type MothFlyPiece } from './pieces/mothFlyPiece.ts';
import type { OneMothPiece } from './pieces/oneMothPiece.ts';

type Set = 'normal' | 'easy';
/** which flight: 0 from the bank to the island, 1 from the island on */
type Which = 0 | 1;
const toy = (set: Set, k: Which = 0) => { const sim = chairToy(MOTH_TOY, (z) => mothLayout('fly', z), set), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), one = (sim.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as OneMothPiece, piece = one.legs[k] as unknown as MothFlyPiece; sim.stand(big[k].x + big[k].width - (k ? 260 : 330), big[k].y); for (let i = 0; k && i < 3; i++) sim.frame({}); return { sim, p: sim.p, big, one, piece, edge: big[k].x + big[k].width, bank: big[k] }; };
const what = (q: MothFlyPiece) => q.log.map((l) => l.what);
/** he goes to her and pushes off `at` s after his hands closed: over, or how long till he stands (where?) and she waits again; `slow`: he pushed off on the slow wave; `saw`: so long it was slow by then (s) */
function push(set: Set, k: Which, at: number, steer: -1 | 0 | 1 = 1): { over: boolean; back: number; slow: boolean; saw: number; home: boolean } {
  const { sim, p, piece, edge, bank } = toy(set, k); let held = 0, n = 0, off = -1, slow = false, saw = 0;
  for (let t = 0; t < 16; t += DT) {
    if (piece.has) held += DT; if (piece.slow && off < 0) saw += DT; const go = held >= at; if (go && off < 0) { off = t; slow = piece.slow; } if (go) n++;
    if (what(piece).includes('over')) return { over: true, back: 0, slow, saw, home: false }; if (off >= 0 && n > 5 && p.grounded && piece.m.mode === 'wait' && piece.fly.is === 'waits') return { over: false, back: t - off, slow, saw, home: p.x > bank.x && p.x < edge && Math.abs(p.y - bank.y) < 3 };
    sim.frame(go ? { press: n === 1, jump: n < 7, right: steer > 0, left: steer < 0 } : { right: held > 0 || p.x < edge - 40 });
  }
  return { over: false, back: 99, slow, saw, home: false };
}
const NAMES = ['to the island', 'from the island'] as const;

test('one wave in three is slow, half as fast as the others and slower still on Easy: the third to the island, another one from there', () => {
  for (const k of [0, 1] as const) for (const easy of [false, true]) { const W = wavesOf(!!k, easy), i = W.findIndex((w) => w.slow); assert.equal(W.filter((w) => w.slow).length, 1); assert.equal(i, k ? 1 : 2); for (const w of W) if (!w.slow) assert.ok(W[i].s >= 1.9 * w.s); let was = flyAt(0, W); for (let t = DT; t < lasts(W); t += DT) { const q = flyAt(t, W); assert.ok(Math.hypot(q.on - was.on, q.up - was.up) / DT < 480); was = q; } }
  assert.ok(wavesOf(true, true)[1].s > wavesOf(true, false)[1].s);
});
for (const k of [0, 1] as const) for (const [set, least, most] of [['normal', 0.8, 1.2], ['easy', 1.4, 2.3]] as const) test(`${set}, ${NAMES[k]}: only the slow wave brings him over, for ${least} to ${most} s, and he has seen it slow for half a second and more; whether his thumb points there or not`, () => {
  for (const steer of [1, 0] as const) { let n = 0, first = 99; for (let at = 0.8; at < lasts(wavesOf(!!k, set === 'easy')) / (set === 'easy' ? FLY.kind.slower : 1); at += 0.1) { const q = push(set, k, at, steer); if (q.over) { n++; first = Math.min(first, q.saw); assert.ok(q.slow, `pushed off at ${at.toFixed(1)} s`); } }
    assert.ok(n / 10 >= least - 0.01 && n / 10 <= most + 0.01, `${(n / 10).toFixed(1)} s, thumb ${steer}`); assert.ok(first >= 0.5, `it had been slow for ${first.toFixed(1)} s`); }
});
test('too early, too late, his thumb back, or never: within 2.5 s he stands again on the floor he left, the island too, and she waits', () => {
  for (const k of [0, 1] as const) for (const set of ['normal', 'easy'] as const) { const W = wavesOf(!!k, set === 'easy'), end = lasts(W) / (set === 'easy' ? FLY.kind.slower : 1); for (const at of [0.9, 1.6, ...(k ? [end - 0.9, end - 0.4] : [2.4])]) for (const steer of [1, 0] as const) { const q = push(set, k, at, steer); if (q.slow) continue; assert.ok(!q.over && q.home && q.back <= 2.5, `${set}, ${NAMES[k]}, ${at.toFixed(1)} s, ${steer}: ${JSON.stringify(q)}`); } }
  for (const k of [0, 1] as const) { const h = push('normal', k, 0.9, -1); assert.ok(!h.over && h.home && h.back <= 2.5, `home: ${JSON.stringify(h)}`); }
  for (const k of [0, 1] as const) { const { sim, p, piece, edge, bank } = toy('normal', k); let dark = -1, back = -1; for (let t = 0; t < 16 && back < 0; t += DT) { sim.frame({ right: dark < 0 && (piece.has || p.x < edge - 40) }); if (dark < 0 && what(piece).includes('dark')) dark = t; if (dark >= 0 && p.grounded && piece.fly.is === 'waits' && piece.m.mode === 'wait') back = t - dark; }
    assert.ok(back > 0 && back <= 2.5 && p.x > bank.x && p.x < edge, `never, ${NAMES[k]}: ${back.toFixed(1)} s`); }
});
test('a second flick right after his hands closed does nothing', () => {
  for (const [set, soon] of [['normal', [0.3, 0.5, 0.7]], ['easy', [0.3, 0.7, 1.1]]] as const) for (const s of soon) {
    const { sim, p, piece, edge } = toy(set); while (p.x < edge - 150) sim.frame({ right: true }); for (let k = 0; k < 90 && !(piece.fly.is === 'waits' && piece.m.mode === 'wait'); k++) sim.frame({});
    let n = 0; for (; n * DT < s; n++) sim.frame({ right: true, press: n === 0, jump: n < 5 }); assert.ok(piece.has, `${set} ${s}`); for (let k = 0; k < 6; k++) sim.frame({ press: k === 0, jump: true }); assert.ok(piece.has, `${set}, again after ${s} s`);
  }
});
test('in the whole toy: the last jar he threw stands open and dark, its firefly before the far edge; an island, where it rests, and the second flight; and then comes the goodbye', () => {
  const L = mothLayout('whole', 'normal'), i = L.moths!.findIndex((m) => m.fly), f = L.moths![i].fly!, lamp = L.moths![i - 1].lamps!.at(-1)!; assert.ok(lamp.opens && lamp.jar); assert.deepEqual([f.jar.x, f.jar.y], [lamp.x, lamp.y]); assert.ok(L.moths![i + 2].ends);
  for (const g of [f, L.moths![i + 1].fly!]) { const top = L.beats.flatMap((b) => b.floors ?? []).find((q) => Math.abs(q.x0 - g.ledge) < 1)!; assert.equal(top.y, g.top); }
  assert.ok(f.rests && f.rests.x > f.ledge && f.rests.x < f.ledge + FLY_WAY.island); assert.deepEqual(L.moths![i + 1].fly!.jar, f.rests); assert.ok(L.moths![i + 1].fly!.second);
});
