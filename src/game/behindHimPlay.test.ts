/** 9-8's GRAY TOY on the real engine (direct/behindHarness.ts; ENG-W5D), played by three hands (tools/testlink/w98hand.mjs): every one of them gets to the end, on both settings, and nobody is
 *  ever stuck; a gate never comes down on him; standing still anywhere costs nothing but the way from the last knot. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { behindLayout, behindRoute, S98, THREAD98_TOY, type Way98 } from './direct/behindHarness.ts';
import { BEHIND, behindFaults } from './behindHim.ts';
import type { RealPlay } from './realPlay.ts';
import type { BehindHimPiece } from './pieces/behindHimPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand98 } from '../../tools/testlink/w98hand.mjs';

const heartsOf = (r: RealPlay) => r.p.hp;
const open = (way: Way98, set: 'normal' | 'easy') => {
  const r = chairToy(THREAD98_TOY, (s) => behindLayout(s, way), set), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void } };
  const q = e.pieces.find((k) => k.kind === 'behindHim') as unknown as BehindHimPiece, end = { won: false };
  e.callbacks.onVictory = () => { end.won = true; };
  for (let k = 0; k < 25; k++) r.frame({});
  return { r, q, end };
};

test('three hands, both settings, eight ways each: all of them hold the last ring, it stands beside them, and goes out with them', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['late', 'child', 'never']) for (let seed = 1; seed <= 8; seed++) {
    const { r, q, end } = open('whole', set), h = hand98(r.e, behindRoute('whole'), who, seed), hearts = heartsOf(r);
    let k = 0, was = [...q.up];
    for (; k < 30 * 120 && !end.won; k++) {
      r.frame(h.pad());
      // (it never comes down on him)
      q.row.gates.forEach((g, n) => { if (Math.abs(r.p.x - g.x) < 28 && r.p.y > g.top && r.p.y <= g.floor) assert.ok(q.up[n] >= was[n], `${set} ${who} ${seed}: gate ${n} comes down on him`); });
      was = [...q.up];
    }
    assert.ok(end.won, `${set} ${who} ${seed}: not at the end after ${(k / 30).toFixed(0)} s, step ${h.n}, zings ${q.it.count.zings}`);
    assert.ok(q.it.stays && q.it.stood >= BEHIND.opens, 'it stands beside him, and he has looked at it');
    assert.ok(Math.abs(q.beside!.x - r.p.x) < 120 && Math.abs(q.beside!.y - (r.p.y - 30)) < 30, `it goes out with him: at ${q.beside!.x.toFixed(0)}, he at ${r.p.x.toFixed(0)}`);
    assert.equal(heartsOf(r), hearts, 'it takes no heart');
    assert.ok(k / 30 < 90);
  }
});

test('he stands still on every storey: a breath, and he is at the last knot again, whole, with nothing burning', () => {
  for (const [way, at] of [['whole', S98.plain], ['turn', S98.turn], ['hop', S98.hop], ['row', S98.row], ['under', S98.far], ['two', S98.two]] as const) {
    const { r, q } = open(way, 'normal'), K = { ...q.it.home }, hearts = heartsOf(r);
    assert.equal(K.floor, at);
    for (let k = 0; k < 9; k++) r.frame({ right: true });
    let n = 0;
    for (; n < 90 && !q.it.count.zings; n++) r.frame({});
    assert.ok(n / 30 > 1 && n / 30 < 1.6, `${way}: it had him after ${(n / 30).toFixed(2)} s`);
    for (let k = 0; k < 40; k++) r.frame({});
    assert.ok(Math.abs(r.p.x - K.x) < 3 && Math.abs(r.p.y - K.floor) < 3, `${way}: at (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}), the knot at (${K.x}, ${K.floor})`);
    assert.ok(hearts > 0); assert.equal(heartsOf(r), hearts);
    assert.ok(q.it.lit.every((l) => l === 0) && q.it.it === null);
  }
});

test('HE GOES BACK to a knot he has left and stands there: it waits, for as long as he likes', () => {
  const { r, q } = open('two', 'normal');
  for (let k = 0; k < 14; k++) r.frame({ right: true });
  for (let k = 0; k < 90 && r.p.x > q.it.home.x + 12; k++) r.frame({ left: true });
  for (let k = 0; k < 30 * 15; k++) r.frame({});
  assert.equal(q.it.count.zings, 0);
  assert.equal(q.it.rests, true);
});

test('he walks through under a lantern that hangs high, and nothing lights: only the hop does it', () => {
  const { r, q } = open('hop', 'normal');
  for (let k = 0; k < 90 && r.p.x < 788; k++) r.frame({ right: true });
  for (let k = 0; k < 90 && !q.it.count.zings; k++) r.frame({});
  assert.equal(q.it.count.zings, 1);
  assert.equal(q.it.count.lit, 0);
});

test('A RING, long before the end: he holds it, and it goes at less than half its pace, and what burns burns slower with it; he lets go, and it runs', () => {
  const pace = (holds: boolean) => {
    const { r, q } = open('row', 'normal'), R = q.row.rings![0];
    for (let k = 0; k < 200 && Math.abs(r.p.x - R.x) > 6; k++) r.frame({ [R.side < 0 ? 'left' : 'right']: true });
    for (let k = 0; k < 60 && !q.it.it; k++) r.frame({ [R.side < 0 ? 'left' : 'right']: true });
    const x = q.it.it!.x;
    for (let k = 0; k < 15; k++) r.frame(holds ? { [R.side < 0 ? 'left' : 'right']: true } : {});
    assert.equal(q.it.held, holds);
    return Math.abs(q.it.it!.x - x);
  };
  const slow = pace(true), fast = pace(false);
  assert.ok(slow > 10 && slow < fast * 0.6, `${slow.toFixed(0)} px and ${fast.toFixed(0)} in half a second`);
});

test('TWO LAMPS NEVER FALL TO ONE JUMP: from everywhere on that floor, both ways, one hop or two', () => {
  const { r, q } = open('row', 'normal'), L = q.row.lanterns, floor = r.p.y;
  let one = 0;
  for (let x = 440; x < 830; x += 10) for (const way of ['left', 'right'] as const) for (const second of [0, 8, 11, 14]) {
    r.p.x = x; r.p.y = floor; r.p.vx = way === 'left' ? -285 : 285; r.p.vy = 0;
    q.respawn();
    r.frame({ [way]: true }); 
    const hit = new Set<number>();
    r.frame({ [way]: true, press: true, jump: true });
    for (let k = 1; k < 60; k++) {
      r.frame({ [way]: true, jump: k < 26, press: k === second });
      for (const n of [3, 4]) if (Math.abs(r.p.x - L[n].x) < L[n].near! && Math.abs(r.p.y - BEHIND.up - L[n].y) < BEHIND.tall) hit.add(n);
      if (k > 6 && r.p.grounded) break;
    }
    one += hit.size === 1 ? 1 : 0;
    assert.ok(hit.size < 2, `from ${x} to the ${way}, the second hop after ${second} steps: both`);
  }
  assert.ok(one > 20, `${one} jumps reach one of them`);
});

test('the first lamp stays lit once it has burned: a catch does not shut its gate again', () => {
  const { r, q } = open('whole', 'normal'), h = hand98(r.e, behindRoute('whole'), 'late', 1);
  for (let k = 0; k < 900 && !q.it.lit[0]; k++) r.frame(h.pad());
  assert.ok(q.it.lit[0] > 0);
  for (let k = 0; k < 400 && !q.it.count.zings; k++) r.frame({});
  for (let k = 0; k < 300; k++) r.frame({});
  assert.equal(q.it.count.zings, 1);
  assert.equal(q.it.open(0), true);
});

test('he lets go of the last ring before it has stopped, and it comes on and has him; he holds, and he may stand for good', () => {
  const run = (holds: number) => {
    const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1);
    let held = 0, n = 0;
    for (; n < 600 && !q.it.count.zings && !end.won; n++) { if (q.it.held) held++; r.frame(held > holds ? {} : h.pad()); }
    return { q, end };
  };
  assert.equal(run(8).q.it.count.zings, 1);
  const on = run(999);
  assert.ok(on.end.won && on.q.it.count.zings === 0);
});

test('OUT WITH HIM: from the open gate to the door is about a second and a half of walk, and all of it is at his side; he never lets the thumb wait for it', () => {
  const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1);
  for (let k = 0; k < 600 && !(q.it.stays && q.it.stood >= BEHIND.opens); k++) r.frame(h.pad());
  let n = 0, far = 0;
  const gone = { touch: 0, him: 0, it: 0 };
  for (; n < 200 && !end.won && r.e.gameState !== 'victory'; n++) { r.frame({ right: true }); if (!q.exitHolds() && !gone.touch) { if (n > 6) far = Math.max(far, Math.abs(q.beside!.x - r.p.x)); } else gone.touch ||= n; if (!q.seen.him) gone.him ||= n; if (!q.seen.it) gone.it ||= n; }
  // (at the door: he is in its light first, and it goes in after him, a step later; the card waits for both)
  assert.ok(gone.him > 0 && gone.it - gone.him > 9 && gone.it - gone.him < 24 && n >= gone.it, `he is in after ${gone.him} steps, it after ${gone.it}, the end after ${n}`);
  assert.ok(gone.touch / 30 > 1.3 && gone.touch / 30 < 2, `${(gone.touch / 30).toFixed(2)} s`);
  assert.ok(far < 60, `${far.toFixed(0)} px from him`);
});

test('HE HOLDS A RING in the pose his paws meet it in: drawn within a step of where he stands, never by the way he does not push', () => {
  for (const way of ['row', 'last'] as const) {
    const { r, q } = open(way, 'normal'), L = q.row.rings![way === 'row' ? 0 : 1], push = { [L.side < 0 ? 'left' : 'right']: true };
    const h = way === 'last' ? hand98(r.e, behindRoute('last'), 'never', 1) : null;
    assert.equal(q.grips, null);
    for (let k = 0; k < 300 && !q.it.held; k++) { r.frame(h ? h.pad() : push); }
    for (let k = 0; k < 6; k++) r.frame(push);
    const g = q.grips!;
    assert.ok(g, `${way}: he holds it`);
    assert.ok(Math.abs(g.stands - r.p.x) <= 12, `${way}: drawn at ${g.stands}, he stands at ${r.p.x.toFixed(0)}`);
    assert.equal(g.side, L.side);
  }
});

test('a row that cannot be played is said', () => {
  const row = behindLayout('normal').beats[0].behind!;
  assert.deepEqual(behindFaults(row), []);
  assert.equal(behindFaults({ ...row, knots: [] }).length, 1);
  assert.equal(behindFaults({ ...row, gates: [{ x: 0, top: 0, floor: 200, by: [9] }] }).length, 1);
  assert.equal(behindFaults({ ...row, lanterns: [...row.lanterns, { x: row.knots[1].x + 20, y: row.knots[1].floor - 40 }] }).length, 1);
});
