/** STAR AND EMBER ASK THE SAME ANSWER (the lead, 12-28, after READ-1 tapped at the star beside her head, went under, tapped again at the ember, and met it on top, for 18 s): whoever turns when the star shows is safe when the ember comes. The whole of 9-3, both settings */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout } from './direct/level93.ts';
import { FIRE, type Fire } from './fireLine.ts';
import type { EmberBranchPiece } from './pieces/emberBranchPiece.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
import { handFor, won } from '../../tools/difficulty/fireHands.ts';

/** he runs as a child does, and his only tap for each star on his side comes `after` it shows (s), or `cone` after the ember itself is out, if he is on its side still */
function plays(set: 'normal' | 'easy', o: { after?: number; cone?: number }): { door: boolean; taps: number; touched: number[] } {
  const r = chairToy(LEVEL_93, level93Layout, set), e = r.e, hand = handFor('child'), P = e.pieces.filter((q: { kind: string }) => q.kind === 'emberBranch' || q.kind === 'stickInsect') as unknown as Array<EmberBranchPiece | StickInsectPiece>, seen = new Map<Fire, { at: number; out: boolean }>(); r.safe = false; let n = 0, due = 0, taps = 0;
  while (!won(e as never) && n++ < 30 * 260) {
    const t = n / 30, p = r.p, list = P.flatMap((q) => q.fires.list);
    // (a row shows all its stars at once: he answers them as he counts them, the nearest first, one tap for each and never two in one)
    list.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)); const busy = () => due > 0 || [...seen.values()].some((s) => s.at > t && s.at < Infinity);
    for (const q of list) {
      let s = seen.get(q); if (!s && !busy() && (q.spec.side < 0) === !!p.hanging && (p.x - q.x) * Math.sign(q.vx) > 0 && p.clawTurn === undefined && !(e as unknown as { clawNext: unknown }).clawNext) seen.set(q, (s = { at: o.after === undefined ? Infinity : t + o.after, out: false })); if (!s) continue;
      if (q.phase === 'fly' && !s.out) { s.out = true; if (o.cone !== undefined) s.at = t + o.cone; } if (t >= s.at && (q.past || (!due && (q.spec.side < 0) === !!p.hanging && p.clawTurn === undefined))) { s.at = Infinity; if (!q.past) due++; }
    }
    // (with nothing about he comes up again by himself, where he has to)
    const pad = hand(e as never) as { punch?: boolean }, quiet = !list.some((q) => q.phase !== 'gone' && !q.past), punch = due > 0 || (quiet && !!pad.punch); if (due) { due--; taps++; } r.frame({ ...pad, punch }); if (p.hp < 3) p.hp = 5;
  }
  return { door: won(e as never), taps, touched: P.flatMap((q) => q.fires.log.filter((k) => k.what === 'touch').map((k) => Math.round(k.x))) };
}
test('ONE TAP, at the star, a third of a second later, or at the ember itself, and it goes by him, everywhere; planted: a tap about the second of two is not kept till the first is by, and he turns into that', () => {
  for (const set of ['normal', 'easy'] as const) for (const [name, o] of [['at the star', { after: 0.05 }], ['0.3 s later', { after: 0.35 }], ['at the ember', { cone: 0.3 }]] as const) { const q = plays(set, o); assert.ok(q.door && q.taps > 30, `${set}, ${name}: ${JSON.stringify(q)}`); assert.deepEqual(q.touched, [], `${set}, ${name}`); }
  const F = FIRE as { keeps: number }, was = F.keeps; F.keeps = 0; try { assert.ok(plays('normal', { after: 0.05 }).touched.length > 2); } finally { F.keeps = was; }
});
test('WHERE HE MEETS HER a second tap, at the ember, does not bring him back into what he has turned away from: it is kept till that has gone by; at her tail, in the middle and at her head, both settings; planted', () => {
  const meets = (set: 'normal' | 'easy', row: number, place: number) => {
    const r = chairToy(LEVEL_93, level93Layout, set), e = r.e, K = e.pieces.find((q: { kind: string }) => q.kind === 'stickInsect') as unknown as StickInsectPiece, at = K.roots[row]; r.safe = false; r.stand(at.x0 + place * (at.x1 - at.x0), at.y); let n = 0, first: Fire | undefined, taps = [-1, -1], turned = false, after = -1;
    while (n++ < 30 * 8 && after < 6) { first ??= K.fires.list[0]; if (first && taps[0] < 0) taps = [n + 3, -1]; if (first?.phase === 'fly' && taps[1] < 0) taps[1] = n + 9; r.frame({ punch: n === taps[0] || n === taps[1] }); turned ||= !!r.p.hanging; if (first?.past || first?.hit) after++; }
    return { turned, hit: !!first?.hit, past: !!first?.past };
  };
  for (const set of ['normal', 'easy'] as const) for (const row of [0, 1]) for (const place of [0.1, 0.5, 0.95]) assert.deepEqual(meets(set, row, place), { turned: true, hit: false, past: true }, `${set}, insect ${row}, ${place}`);
  const F = FIRE as { keeps: number }, was = F.keeps; F.keeps = 0; try { assert.ok(meets('normal', 0, 0.5).hit); } finally { F.keeps = was; }
});
