/** MOTHS GO TO LIGHT (pieces/mothLightPiece.ts; ENG-W5F): 8-5's lamps in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { MOTH_LIGHT, type MothLightPiece } from './pieces/mothLightPiece.ts';

/** at lamp `k` he lets go after `deg` of her round (0: where she comes on to it, on the near side; 90: the top, or the foot where she goes round the other way) with a flick whose finger lifts `off` s later
 *  (DIRECT-64: an ordinary one, 0.1 to 0.25 s; 99: it stays, and his leaf opens), and this thumb after it; `before`: where he let go at the lamp before, over the same gap */
const go = (k: number, deg: number, off: number, then: Pad, before = 90) => {
  const sim = chairToy(MOTH_TOY, (z) => mothLayout('light', z), 'normal'), p = sim.p, big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), piece = (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')!;
  const L = piece.lamps, first = L[k].after ? k - 1 : k, bank = L.slice(0, first).filter((z) => !z.after).length, round = () => (Math.abs(piece.a - Math.PI) * 180) / Math.PI, FLICK: Pad = { right: true, jump: true };
  sim.stand(big[bank].x + big[bank].width - 200, big[bank].y);
  if (first) { sim.frame({}); piece.m.x = L[first].waits.x; piece.m.y = L[first].waits.y; }
  let since = -1, one = first === k;
  for (let t = 0; t < 16; t += DT) {
    let pad: Pad = since >= 0 ? ((since += DT) < off ? FLICK : { ...then }) : piece.has || !p.grounded ? {} : { right: true };
    if (!one && piece.has && piece.at === first && round() >= before) { pad = { ...FLICK, press: true }; one = true; }
    if (piece.has && piece.at === k && since < 0 && round() >= deg) { pad = { ...FLICK, press: true }; since = 0; }
    sim.frame(pad);
    const end = piece.log.some((l) => l.what === 'fell') ? 'fell' : since < 0 || pad.press ? '' : piece.has ? (piece.at > k ? 'the next lamp' : 'her hands') : p.grounded && p.x > big[bank + 1].x - 12 ? 'over' : '';
    if (end) return { end, petal: piece.got[0] > 0, at: piece.at };
  }
  return { end: piece.has ? 'still with her' : 'nowhere', petal: piece.got[0] > 0, at: piece.at };
};
const RIGHT: Pad = { right: true };
/** every way an ordinary flick ends: the finger off sooner or later, the other thumb pushing on or none on the glass */
const FLICKS: ReadonlyArray<readonly [number, Pad]> = [[0.1, RIGHT], [0.25, RIGHT], [0.1, {}], [0.25, {}]];
const good = (k: number, off: number, then: Pad) => { const a: number[] = []; for (let d = 0; d < 360; d += 10) if (go(k, d, off, then).end === 'over') a.push(d); return a; };

test('an ordinary flick gets him over at every lamp, whether his finger lifts sooner or later and whether a thumb still pushes: 0.35 s of good moments a round and more; and who holds on has more of them, never fewer', () => {
  for (const k of [0, 1, 3]) {
    const s = FLICKS.map(([off, then]) => (good(k, off, then).length * 10 * MOTH_LIGHT.round) / 360), held = (good(k, 99, { right: true, jump: true }).length * 10 * MOTH_LIGHT.round) / 360;
    assert.ok(Math.min(...s) >= 0.35, `lamp ${k + 1}: ${s.map((q) => q.toFixed(2)).join(', ')} s`);
    assert.ok(held > Math.max(...s), `lamp ${k + 1}: held ${held.toFixed(2)} s, a flick ${Math.max(...s).toFixed(2)} s`);
  }
});
test('too early at the first two he is only back in her hands; on the way down and along the foot he falls', () => {
  for (const k of [0, 1]) for (const [off, then] of FLICKS) { for (const deg of [30, 60]) assert.equal(go(k, deg, off, then).end, 'her hands', `lamp ${k + 1}, ${deg}`); for (const deg of [210, 250]) assert.equal(go(k, deg, off, then).end, 'fell', `lamp ${k + 1}, ${deg}`); }
});
test('who never lets go is carried round five times, and then the fireflies go to sleep and he falls', () => {
  assert.equal(go(0, 1e9, 0.1, {}).end, 'fell');
  assert.equal(go(0, 4 * 360 + 130, 0.1, RIGHT).end, 'over', 'in the fifth round he still can');
});
test('the petal: a little early he has it, and is back in her hands; at the moment that brings him over it is out of his way', () => {
  for (const [off, then] of FLICKS) { for (const deg of [60, 75]) assert.deepEqual(go(1, deg, off, then), { end: 'her hands', petal: true, at: 1 }, `${deg}`); assert.deepEqual(go(1, 140, off, then), { end: 'over', petal: false, at: 1 }); }
});
test('from lamp to lamp: he lets go at the first, into the dark, and she comes after him, however he flicks', () => {
  for (const [off, then] of FLICKS) for (const deg of [75, 100, 130]) assert.deepEqual(go(2, deg, off, then), { end: 'the next lamp', petal: false, at: 3 }, `${deg} ${off}`);
});
test('round the last one she goes the other way: what was right before is wrong here', () => {
  for (const [off, then] of FLICKS) for (const deg of [80, 95, 110]) assert.notEqual(go(3, deg, off, then).end, 'over', `${deg}`);
});
test('who falls at the last lamp is back on the bank before both, and she with him', () => { const q = go(3, 110, 0.25, RIGHT); assert.deepEqual([q.end, q.at], ['fell', 2]); });
