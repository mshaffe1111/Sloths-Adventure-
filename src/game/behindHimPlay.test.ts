/** 9-8's GRAY TOY on the real engine (direct/behindHarness.ts; ENG-W5D), played by three hands (tools/testlink/w98hand.mjs): every one of them gets to the end, on both settings, and nobody is
 *  ever stuck; a gate never comes down on him; standing still anywhere costs nothing but the way from the last knot. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { behindLayout, behindRoute, S98, THREAD98_TOY, type Way98 } from './direct/behindHarness.ts';
import { by } from './direct/level98.ts';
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

test('three hands, both settings, three ways each: all of them hold the last ring, it stands beside them, and goes out with them', () => {
  for (const set of ['normal', 'easy'] as const) for (const who of ['late', 'child', 'never']) for (let seed = 1; seed <= 3; seed++) {
    const { r, q, end } = open('whole', set), h = hand98(r.e, behindRoute('whole'), who, seed), hearts = heartsOf(r);
    let k = 0, was = [...q.up];
    for (; k < 30 * 200 && !end.won; k++) {
      r.frame(h.pad());
      // (it never comes down on him)
      q.row.gates.forEach((g, n) => { if (Math.abs(r.p.x - g.x) < 28 && r.p.y > g.top && r.p.y <= g.floor) assert.ok(q.up[n] >= was[n], `${set} ${who} ${seed}: gate ${n} comes down on him`); });
      was = [...q.up];
    }
    assert.ok(end.won, `${set} ${who} ${seed}: not at the end after ${(k / 30).toFixed(0)} s, step ${h.n}, zings ${q.it.count.zings}`);
    assert.ok(q.it.stays && q.it.stood >= BEHIND.opens, 'it stands beside him, and he has looked at it');
    assert.ok(Math.abs(q.beside!.x - r.p.x) < 120 && Math.abs(q.beside!.y - (r.p.y - 30)) < 30, `it goes out with him: at ${q.beside!.x.toFixed(0)}, he at ${r.p.x.toFixed(0)}`);
    assert.equal(heartsOf(r), hearts, 'it takes no heart');
    assert.ok(k / 30 >= 119 && k / 30 < 190, `${set} ${who} ${seed}: ${(k / 30).toFixed(0)} s`);
  }
});

test('he stands still on every storey: a breath, and he is at the last knot again, whole, with nothing burning', () => {
  for (const [way, at] of [['turn', S98.turn], ['hop', S98.hop], ['cords', S98.cords], ['row', S98.row], ['throw', S98.throw], ['shaft', S98.shaft], ['slide', S98.slide], ['round', S98.round], ['under', S98.under], ['stair', S98.stair], ['run', S98.run], ['all', S98.all]] as const) {
    const { r, q } = open(way, 'normal'), K = { ...q.it.home }, hearts = heartsOf(r);
    assert.equal(K.floor, at);
    for (let k = 0; k < 9; k++) r.frame({ [way === 'all' ? 'left' : 'right']: true });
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
  const { r, q } = open('hop', 'normal');
  for (let k = 0; k < 14; k++) r.frame({ right: true });
  for (let k = 0; k < 90 && r.p.x > q.it.home.x + 12; k++) r.frame({ left: true });
  for (let k = 0; k < 30 * 15; k++) r.frame({});
  assert.equal(q.it.count.zings, 0);
  assert.equal(q.it.rests, true);
});

test('he walks through under a lantern that hangs high, and nothing lights: only the hop does it', () => {
  const { r, q } = open('hop', 'normal');
  for (let k = 0; k < 90 && r.p.x < S98.x0 + 386; k++) r.frame({ right: true });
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

test('TWO LAMPS NEVER FALL TO ONE JUMP: from everywhere on their floor, both ways, one hop or two; of the two that ride a bold run at the right moment may get both', () => {
  for (const [way, pair, rides] of [['row', by('one', 'other'), false], ['slide', by('rides1', 'rides2'), true]] as const) {
    const { r, q } = open(way, 'normal'), L = q.row.lanterns, floor = rides ? S98.slide2 : r.p.y;
    let one = 0, both = 0, all = 0;
    for (let x = 40; x < 430; x += rides ? 25 : 10) for (const to of ['left', 'right'] as const) for (const second of rides ? [0, 5, 10, 15, 20, 25, 30, 35, 40] : [0, 8, 11, 14]) {
      r.p.x = S98.x0 + x; r.p.y = floor; r.p.vx = to === 'left' ? -285 : 285; r.p.vy = 0;
      q.respawn();
      r.frame({ [to]: true });
      const hit = new Set<number>(), t0 = rides ? second / 15 : 0;
      r.frame({ [to]: true, press: true, jump: true });
      for (let k = 1; k < 60; k++) {
        r.frame({ [to]: true, jump: k < 26, press: !rides && k === second });
        for (const n of pair) if (Math.abs(r.p.x - q.it.where(n, t0)) < L[n].near! && Math.abs(r.p.y - BEHIND.up - L[n].y) < BEHIND.tall) hit.add(n);
        if (k > 6 && r.p.grounded) break;
      }
      all++; one += hit.size === 1 ? 1 : 0; both += hit.size > 1 ? 1 : 0;
      if (!rides) assert.ok(hit.size < 2, `from ${x} to the ${to}, the second hop after ${second} steps: both`);
    }
    assert.ok(one > 20, `${way}: ${one} jumps reach one of them`);
    assert.ok(both <= all * (rides ? 0.2 : 0), `${way}: ${both} of ${all} jumps reach both`);
  }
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
    for (; n < 1400 && !q.it.count.zings && !end.won; n++) { if (q.it.held) held++; r.frame(held > holds ? {} : h.pad()); }
    return { q, end };
  };
  assert.equal(run(8).q.it.count.zings, 1);
  const on = run(999);
  assert.ok(on.end.won && on.q.it.count.zings === 0);
});

test('OUT WITH HIM: from the open gate about a second and a half of walk to the cloth, all of it at his side; HIS WAY IS SEWN; the cloth comes down, and at the door he is in first and it goes in after him', () => {
  const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1), c = q.cloth!, at = { open: 0, cloth: 0, down: 0, touch: 0, him: 0, it: 0, end: 0 };
  let far = 0, sewed = 0, stood: number | undefined;
  for (let k = 0; k < 1200 && !end.won; k++) {
    if (q.it.stays && q.it.stood >= BEHIND.opens) at.open ||= k;
    r.frame(at.open ? { right: true } : h.pad());
    const beside = Math.abs(q.beside ? q.beside.x - r.p.x : 0);
    if (at.open && !at.cloth && k > at.open + 6) far = Math.max(far, beside);
    if (c.t >= 0) at.cloth ||= k;
    if (c.holds) { stood ??= r.p.x; assert.ok(Math.abs(r.p.x - stood) < 12, 'he stands before it'); if (c.needle(q.beside!)) sewed++; }
    if (c.done) at.down ||= k;
    if (q.exitHolds()) at.touch ||= k;
    if (!q.seen.him) at.him ||= k;
    if (!q.seen.it) at.it ||= k;
    at.end = k;
  }
  assert.ok(end.won);
  assert.ok((at.cloth - at.open) / 30 > 0.8 && (at.cloth - at.open) / 30 < 1.8, `${((at.cloth - at.open) / 30).toFixed(2)} s of walk`);
  assert.ok(far < 60, `${far.toFixed(0)} px from him`);
  assert.ok(sewed / 30 > 6 && (at.down - at.cloth) / 30 < 13, `it sews ${(sewed / 30).toFixed(1)} s, he stands ${((at.down - at.cloth) / 30).toFixed(1)}`);
  assert.ok(at.him > at.touch && at.it - at.him > 9 && at.it - at.him < 24 && at.end >= at.it, JSON.stringify(at));
});

test('a tap while it sews makes it quicker, a tap at the picture takes it down: nobody has to wait for it', () => {
  const secs = (taps: boolean) => {
    const { r, q, end } = open('last', 'normal'), h = hand98(r.e, behindRoute('last'), 'never', 1);
    let n = 0;
    for (let k = 0; k < 1200 && !end.won && !q.cloth!.done; k++) { const c = q.cloth!; r.frame(c.holds ? { punch: taps && k % 12 === 0 } : q.it.stays && q.it.stood >= BEHIND.opens ? { right: true } : h.pad()); if (c.holds) { n++; if (taps && k % 12 === 0) q.tap(); } }
    return n / 30;
  };
  const slow = secs(false), quick = secs(true);
  assert.ok(quick < slow * 0.5, `${quick.toFixed(1)} s and ${slow.toFixed(1)}`);
});

test('HE STANDS ON A SEESAW, IT COMES DOWN ON THE OTHER END: up he goes, higher than two hops, and lands a storey up', () => {
  const { r, q } = open('throw', 'normal'), h = hand98(r.e, behindRoute('throw'), 'late', 1);
  let top = r.p.y;
  for (let k = 0; k < 300 && q.it.knot < 6; k++) { r.frame(h.pad()); top = Math.min(top, r.p.y); }
  assert.equal(q.it.count.throws, 1);
  assert.ok(r.p.y <= S98.rest && top < S98.rest - 20);
  // (by himself he never gets up there: two hops from an end that is up)
  const b = open('throw', 'normal'), seat = b.q.it.boards[0].seat(-1);
  b.r.p.x = seat.x; b.r.p.y = seat.y;
  let best = seat.y;
  for (let k = 0; k < 60; k++) { b.r.frame({ jump: k > 1 && k < 40, press: k === 2 || k === 12 }); best = Math.min(best, b.r.p.y); }
  assert.ok(best > S98.rest + 30, `${(best - S98.rest).toFixed(0)} px under it`);
});

test('THE BUDS: shut, there is no way up; open, there is', () => {
  const { r, q } = open('stair', 'normal'), top = (x: number) => { let best = 9e9; r.p.x = S98.x0 + x; r.p.y = S98.stair; q.respawn(); for (let k = 0; k < 60; k++) { r.frame({ jump: k > 1 && k < 40, press: k === 2 || k === 12 }); best = Math.min(best, r.p.y); } return best; };
  for (const x of [320, 380, 438, 470]) assert.ok(top(x) > S98.run + 100);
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
  assert.equal(behindFaults({ ...row, gates: [{ x: 0, top: 0, floor: 200, by: [99] }] }).length, 1);
  assert.equal(behindFaults({ ...row, lanterns: [...row.lanterns, { x: row.knots[1].x + 20, y: row.knots[1].floor - 40 }] }).length, 1);
});

test('PETALS: most of them lie on the way itself, and none by a lamp that hangs high', () => {
  const { r, q } = open('whole', 'normal'), P = (r.e as unknown as { collectibles: Array<{ type: string; x: number; y: number }> }).collectibles.filter((c) => c.type === 'flower');
  assert.ok(P.length >= 28, `${P.length}`);
  for (const p of P) for (const [n, l] of q.row.lanterns.entries()) if (l.near && !l.cord) assert.ok(Math.abs(p.x - l.x) > l.near + 24 || Math.abs(p.y - l.y) > 80, `a petal at ${p.x - S98.x0}, ${p.y} by lamp ${n}`);
  const h = hand98(r.e, behindRoute('whole'), 'late', 1);
  for (let k = 0; k < 30 * 150 && !q.it.stays; k++) r.frame(h.pad());
  assert.ok(r.p.fruitsCollected !== undefined);
  const got = (r.e as unknown as { liveStats(): { floraCollected: number; floraTotal: number } }).liveStats();
  assert.ok(got.floraCollected >= (got.floraTotal - 2) * 0.85, `${got.floraCollected} of ${got.floraTotal} without looking for any`);
});

test('A FLAG IS A KNOT: opened again at one of them, he has it, and the way goes on from there', () => {
  const { r, q } = open('whole', 'normal'), F = (r.e as unknown as { currentStage: { checkpoints: Array<{ x: number; y: number }> } }).currentStage.checkpoints;
  assert.equal(F.length, 3);
  for (const f of F) {
    r.stand(f.x, f.y);
    for (let k = 0; k < 90; k++) r.frame({});
    assert.deepEqual([q.it.home.x, q.it.home.floor, q.it.count.zings, Math.round(r.p.y)], [f.x, f.y, 0, f.y]);
  }
});

test('HOLDING HELPS, once before the end: at the gate over the last seesaw it is on him as the gate goes up; with the ring in his paws he has the time of a slow child', () => {
  const secs = (holds: boolean) => {
    const { r, q } = open('all', 'normal'), h = hand98(r.e, behindRoute('all'), 'late', 1), g = q.row.gates.findIndex((x) => !x.out && x.floor === S98.last);
    let opened = -1;
    for (let k = 0; k < 900; k++) {
      const there = Math.abs(r.p.x - q.row.gates[g].x) < 34 && r.p.y === S98.last;
      r.frame(there ? (holds && q.up[g] < 1 ? { right: true } : {}) : h.pad());
      if (opened < 0 && q.up[g] >= 1) opened = k;
      if (opened >= 0 && (q.it.count.zings || k > opened + 90)) return (k - opened) / 30;
    }
    return -1;
  };
  const free = secs(false), held = secs(true);
  assert.ok(free >= 0 && free < 0.8, `without: ${free.toFixed(2)} s`);
  assert.ok(held > free + 0.3, `with it: ${held.toFixed(2)} s`);
});
