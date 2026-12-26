/** THE LIGHT FLIES AWAY (pieces/mothFlyPiece.ts; ENG-W5F; the lead's yes and rules, 12-26), on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { FLY_WAY, MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { FLY, flyAt, flyLasts, type MothFlyPiece } from './pieces/mothFlyPiece.ts';

type Set = 'normal' | 'easy';
const toy = (set: Set) => { const sim = chairToy(MOTH_TOY, (z) => mothLayout('fly', z), set), big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), piece = (sim.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'mothFly') as unknown as MothFlyPiece; sim.stand(big[0].x + big[0].width - 330, big[0].y); return { sim, p: sim.p, big, piece, edge: big[0].x + big[0].width }; };
const what = (q: MothFlyPiece) => q.log.map((l) => l.what);
/** he goes to her and pushes off `at` s after his hands closed: over, or how long till he stands and she waits again; `wave`: the one he pushed off on */
function push(set: Set, at: number, steer: -1 | 0 | 1 = 1, twice = 0): { over: boolean; back: number; wave: number; held: number } {
  const { sim, p, piece, edge } = toy(set); let held = 0, n = 0, off = -1, wave = -1;
  for (let t = 0; t < 14; t += DT) {
    if (piece.has) held += DT; const go = held >= at; if (go && off < 0) { off = t; wave = piece.wave; } if (go) n++;
    const c = what(piece); if (c.includes('over')) return { over: true, back: 0, wave, held }; if (off >= 0 && n > 5 && p.grounded && piece.m.mode === 'wait' && piece.fly.is === 'waits') return { over: false, back: t - off, wave, held };
    sim.frame(go ? { press: n === 1 || (twice > 0 && n === twice), jump: n < 7, right: steer > 0, left: steer < 0 } : { right: held > 0 || p.x < edge - 40 });
  }
  return { over: false, back: 99, wave, held };
}

test('the first two waves are alike; the third is half as fast, and he can see that well before the good moment', () => {
  assert.equal(FLY.waves[0].s, FLY.waves[1].s); assert.ok(FLY.waves[2].s >= 1.9 * FLY.waves[0].s);
  let was = flyAt(0); for (let t = DT; t < flyLasts; t += DT) { const q = flyAt(t); assert.ok(Math.hypot(q.on - was.on, q.up - was.up) / DT < 460 && q.on >= was.on); was = q; }
});
for (const [set, least, most] of [['normal', 0.8, 1.1], ['easy', 1.2, 1.7]] as const) test(`${set}: only the slow wave brings him over, on its way up and on its top, for ${least} to ${most} s; whether his thumb points there or not`, () => {
  for (const steer of [1, 0] as const) { let n = 0, first = 99; for (let at = 0.8; at < 6.6; at += 0.1) { const q = push(set, at, steer); if (q.over) { n++; first = Math.min(first, at); assert.equal(q.wave, 2, `pushed off at ${at.toFixed(1)} s`); } }
    assert.ok(n / 10 >= least - 0.01 && n / 10 <= most + 0.01, `${(n / 10).toFixed(1)} s, thumb ${steer}`); const slow = (FLY.waves[0].s + FLY.waves[1].s) / (set === 'easy' ? FLY.kind.slower : 1); assert.ok(first - slow >= 0.5, `it goes slower ${(first - slow).toFixed(1)} s before`); }
});
test('too early, his thumb back, or never: he is back on his bank and she waits again within 2.5 s', () => {
  for (const set of ['normal', 'easy'] as const) { for (const at of [0.9, 1.6, 2.4]) for (const steer of [1, 0] as const) { const q = push(set, at, steer); assert.ok(!q.over && q.back <= 2.5, `${set}, ${at} s, ${steer}: ${q.back.toFixed(1)} s`); } }
  const h = push('normal', 0.9, -1); assert.ok(!h.over && h.back <= 2.5, `home: ${h.back.toFixed(1)}`);
  const { sim, p, piece, edge } = toy('normal'); let dark = -1, back = -1; for (let t = 0; t < 14 && back < 0; t += DT) { sim.frame({ right: dark < 0 && (piece.has || p.x < edge - 40) }); if (dark < 0 && what(piece).includes('dark')) dark = t; if (dark >= 0 && p.grounded && piece.fly.is === 'waits' && piece.m.mode === 'wait') back = t - dark; }
  assert.ok(back > 0 && back <= 2.5, `never: ${back.toFixed(1)} s`);
});
test('a second flick right after his hands closed does nothing', () => {
  for (const [set, soon] of [['normal', [0.3, 0.5, 0.7]], ['easy', [0.3, 0.7, 1.1]]] as const) for (const s of soon) {
    const { sim, p, piece, edge } = toy(set); while (p.x < edge - 150) sim.frame({ right: true }); for (let k = 0; k < 90 && !(piece.fly.is === 'waits' && piece.m.mode === 'wait'); k++) sim.frame({});
    let n = 0; for (; n * DT < s; n++) sim.frame({ right: true, press: n === 0, jump: n < 5 }); assert.ok(piece.has, `${set} ${s}`); for (let k = 0; k < 6; k++) sim.frame({ press: k === 0, jump: true }); assert.ok(piece.has, `${set}, again after ${s} s`);
  }
});
test('in the whole toy: the last jar he threw stands open and dark, its firefly before the far edge; and past the gap comes the goodbye', () => {
  const L = mothLayout('whole', 'normal'), i = L.moths!.findIndex((m) => m.fly), f = L.moths![i].fly!, lamp = L.moths![i - 1].lamps!.at(-1)!; assert.ok(lamp.opens && lamp.jar); assert.deepEqual([f.jar.x, f.jar.y], [lamp.x, lamp.y]); assert.ok(L.moths![i + 1].ends);
  const top = L.beats.flatMap((b) => b.floors ?? []).find((q) => Math.abs(q.x0 - f.ledge) < 1)!; assert.equal(top.y, f.top); assert.equal(f.ledge - f.x + FLY_WAY.waits[0], FLY_WAY.gap);
});
