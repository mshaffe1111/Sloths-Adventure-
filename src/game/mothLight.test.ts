/** MOTHS GO TO LIGHT (pieces/mothLightPiece.ts; ENG-W5F): 8-5's lamps in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { mayHurt } from './mayHurt.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import { MOTH_LIGHT, type MothLightPiece } from './pieces/mothLightPiece.ts';

/** at lamp `k` he lets go after `deg` of her round (0: where she comes on to it, on the near side; 90: the top, or the foot where she goes round the other way) with a flick whose finger lifts `off` s later
 *  (DIRECT-64: an ordinary one, 0.1 to 0.25 s; 99: it stays, and his leaf opens), and this thumb after it; `before`: where he let go at the lamp before, over the same gap */
const go = (k: number, deg: number, off: number, then: Pad, before = 90, lean: -1 | 0 | 1 = 1) => {
  const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout('light', z), 'normal')), p = sim.p, big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), piece = (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')!;
  const L = piece.lamps, first = L[k].after ? k - 1 : k, bank = L.slice(0, first).filter((z) => !z.after).length, round = () => (Math.abs(piece.a - Math.PI) * 180) / Math.PI, SIDE: Pad = lean > 0 ? { right: true } : lean < 0 ? { left: true } : {}, FLICK: Pad = { ...SIDE, jump: true };
  sim.stand(big[bank].x + big[bank].width - 200, big[bank].y);
  if (first) { sim.frame({}); piece.m.x = L[first].waits.x; piece.m.y = L[first].waits.y; }
  let since = -1, one = first === k;
  for (let t = 0; t < 16; t += DT) {
    let pad: Pad = since >= 0 ? ((since += DT) < off ? FLICK : { ...then }) : piece.has || !p.grounded ? {} : { right: true };
    if (!one && piece.has && piece.at === first && round() >= before) { pad = { ...FLICK, press: true }; one = true; }
    if (piece.has && piece.at === k && since < 0 && round() >= deg) { pad = { ...FLICK, press: true }; since = 0; }
    sim.frame(pad);
    const end = piece.log.some((l) => l.what === 'fell') ? 'fell' : since < 0 || pad.press ? '' : piece.has ? (piece.at > k ? 'the next lamp' : 'her hands') : p.grounded && p.x > big[bank + 1].x - 12 ? 'over' : p.grounded && since > 0.4 ? 'his bank' : '';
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
    assert.ok(held >= Math.max(...s), `lamp ${k + 1}: held ${held.toFixed(2)} s, a flick ${Math.max(...s).toFixed(2)} s`);
  }
});
// (the lead, 12-25, after DIRECT-55: he was back in her hands a quarter of a second later, as if nothing had happened)
// (the lead, 12-25, 5:19 PM, after READ-1 flew back with his thumb on the ledge: "nothing ever ignores his thumb". Before, too early was back on his bank whatever his thumb said)
test('too early at the first two: his thumb on the ledge, and he is over; on his bank, or nowhere, and he is back there. On the way down and along the foot he falls', () => {
  for (const k of [0, 1]) for (const deg of [30, 50]) for (const off of [0.1, 0.25]) { assert.equal(go(k, deg, off, {}, 90, 0).end, 'his bank', `lamp ${k + 1}, ${deg}, no thumb`); assert.equal(go(k, deg, off, { left: true }, 90, -1).end, 'his bank', `lamp ${k + 1}, ${deg}, left`); }
  for (const k of [0, 1]) for (const deg of [80, 110]) assert.equal(go(k, deg, 0.1, { left: true }, 90, -1).end, 'his bank', `lamp ${k + 1}, ${deg}, left where he could be over`);
  for (const k of [0, 1]) for (const [off, then] of FLICKS) { for (const deg of [30, 50]) assert.equal(go(k, deg, off, then).end, 'over', `lamp ${k + 1}, ${deg}`); for (const deg of [210, 250]) assert.equal(go(k, deg, off, then).end, 'fell', `lamp ${k + 1}, ${deg}`); }
});
test('who never lets go is carried round five times, and then the fireflies go to sleep and he falls', () => {
  assert.equal(go(0, 1e9, 0.1, {}).end, 'fell');
  assert.equal(go(0, 4 * 360 + 130, 0.1, RIGHT).end, 'over', 'in the fifth round he still can');
});
test('the petal: a little early he has it, and is just over; later it is out of his way, and too early, without a thumb, he is back without it', () => {
  for (const [off, then] of FLICKS) { for (const deg of [72, 82]) assert.deepEqual(go(1, deg, off, then), { end: 'over', petal: true, at: 1 }, `${deg}`); assert.deepEqual(go(1, 45, off, {}, 90, 0), { end: 'his bank', petal: false, at: 1 }); assert.deepEqual(go(1, 140, off, then), { end: 'over', petal: false, at: 1 }); }
});
test('from lamp to lamp: he lets go at the first, into the dark, and she comes after him, however he flicks', () => {
  for (const [off, then] of FLICKS) for (const deg of [75, 100, 130]) assert.deepEqual(go(2, deg, off, then), { end: 'the next lamp', petal: false, at: 3 }, `${deg} ${off}`);
});
test('round the last one she goes the other way: what was right before is wrong here', () => {
  for (const [off, then] of FLICKS) for (const deg of [60, 75, 90]) assert.notEqual(go(3, deg, off, then).end, 'over', `${deg}`);
});
test('who falls at the last lamp is back on the bank before both, and she with him', () => { const q = go(3, 80, 0.25, RIGHT); assert.deepEqual([q.end, q.at], ['fell', 2]); });

/** he hangs at lamp `g` of this toy (behind it the bank he came from), and lets go `deg` degrees round from her near side, the finger off after 0.12 s, with this thumb: what comes of it, and has she had him again before it was over */
const letsGo = (part: 'light' | 'throw', g: number, deg: number, thumb: Pad) => {
  const sim = mayHurt(chairToy(MOTH_TOY, (z) => mothLayout(part, z), 'normal')), p = sim.p, piece = (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')!, i = piece as unknown as { flew: boolean; lits: number[] }, L = piece.lamps[g], m = piece.m;
  const big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), bank = big[L.after ? g - 1 : g], dir = L.dir ?? 1, a0 = L.foot ? Math.PI / 2 : Math.PI, hp = p.hp;
  sim.stand(L.jar?.x ?? bank.x + bank.width - 150, bank.y); for (let k = 0; k < 6; k++) sim.frame({});
  piece.at = g; if (L.jar) piece.jar = 'hooked'; i.lits.fill(0); i.lits[g] = 1; m.mode = 'held'; piece.a = a0; m.x = L.x + Math.cos(a0) * L.r; m.y = L.y + Math.sin(a0) * L.r; piece.has = i.flew = true; p.grounded = false; p.x = m.x; p.y = m.y + 120;
  let off = NaN, rising = false, took = 0, was = true, home = 0;
  for (let t = 0; t < 12; t += DT) {
    let pad: Pad = {};
    if (Number.isNaN(off) && ((piece.a - Math.PI) * 180 * dir) / Math.PI >= deg) { pad = { ...thumb, press: true, jump: true }; off = t; rising = m.vy < -20 && (m.vx < 0 || m.y < L.y + 0.9 * L.r); } else if (off >= 0) pad = { ...thumb, jump: t - off < 0.12 };
    sim.frame(pad);
    if (home > 0) { if (piece.log.some((l) => l.what === 'fell') || p.y > bank.y + 12) return { end: 'fell', rising, took, after: false, lost: p.hp < hp }; if ((home += DT) > 1) return { end: 'back', rising, took, after: false, lost: false }; continue; }
    if (off >= 0) { if (piece.has && !was) took++; was = piece.has; if (piece.log.some((l) => l.what === 'fell')) return { end: 'fell', rising, took, after: piece.at > g, lost: p.hp < hp }; if (p.grounded && !(p.x > bank.x + bank.width - 12 && p.y < bank.y - 20) && piece.at === g) { home = DT; continue; } // (his thumb still pushes: a second later he stands there yet)
      if (p.grounded || (took && piece.at > g)) return { end: p.x > bank.x + bank.width - 12 && p.y < bank.y - 20 ? 'over' : piece.at > g ? 'with her' : 'back', rising, took, after: piece.at > g, lost: false }; }
  }
  return { end: 'nowhere', rising, took, after: false, lost: false };
};
test('let-goes all round the circle: she never takes him back by herself at the same lamp; let go as she carries him up he is over, or back on his bank, or she comes after him to the next lamp: never a fall (DIRECT-55)', () => {
  for (const [part, n] of [['light', 4], ['throw', 3]] as const) for (let g = 0; g < n; g++) for (const thumb of [{}, { right: true }] as Pad[]) {
    const ends = new Set<string>();
    for (let deg = 370; deg < 730; deg += 15) {
      const q = letsGo(part, g, deg, thumb), where = `${part} ${g + 1}, ${deg - 360} degrees, ${JSON.stringify(thumb)}: ${q.end}`;
      assert.notEqual(q.end, 'nowhere', where); if (!q.after) assert.equal(q.took, 0, `${where}, taken back`); assert.equal(q.lost, false, where);
      if (q.rising) assert.notEqual(q.end, 'fell', where);
      ends.add(q.end);
    }
    assert.ok(ends.has('over') || ends.has('with her'), `${part} ${g + 1}: somewhere it takes him on`);
  }
});
