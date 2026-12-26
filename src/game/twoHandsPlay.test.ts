/** 9-9's GRAY BASE on the real engine (direct/hoardHarness.ts; ENG-W5D): the way through with three hands (tools/testlink/w99hand.mjs), and 60 who do whatever comes into their heads. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { H99, HOARD_MAP, HOARD_TOY, hoardLayout } from './direct/hoardHarness.ts';
import type { TwoHandsPiece } from './pieces/twoHandsPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand99 } from '../../tools/testlink/w99hand.mjs';

const open = () => {
  const r = chairToy(HOARD_TOY, hoardLayout, 'normal'), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void }; swingId: number }, end = { won: false };
  e.callbacks.onVictory = () => { end.won = true; };
  for (let k = 0; k < 20; k++) r.frame({});
  return { r, e, end, q: e.pieces.find((k) => k.kind === 'twoHands') as unknown as TwoHandsPiece };
};

test('three hands ask the rule for the way and go it: both doors, all three tools', () => {
  for (const who of ['sure', 'late', 'child']) for (let seed = 1; seed <= 12; seed++) {
    const { r, end, q } = open(), h = hand99(r.e, HOARD_MAP, who, seed);
    let k = 0;
    for (; k < 30 * 90 && !end.won; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); }
    const T = q.tools.count;
    assert.ok(T.hops > 5 && T.bounces >= 3 && T.clangs > 0, JSON.stringify(T));
    assert.ok(end.won, `${who} ${seed}: at '${h.last}', ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}; ${JSON.stringify(q.it.count)}`);
  }
});

test('a tap with something in his hands is no punch; with empty hands it is', () => {
  const { r, e, q } = open();
  let n = e.swingId;
  r.frame({ punch: true }); for (let k = 0; k < 20; k++) r.frame({});
  assert.equal(e.swingId, n + 1);
  assert.equal(q.it.count.put, 0);
  for (let k = 0; k < 40 && !q.it.held.length; k++) r.frame({ right: true });
  n = q.it.count.put;
  r.frame({ punch: true }); for (let k = 0; k < 20; k++) r.frame({});
  assert.equal(q.it.count.put, n + 1);
  assert.equal(q.it.held.length, 0);
});

test('he takes the key out and runs for the door as it comes down: it is a wall before he is there', () => {
  for (let at = 1868 - 34; at <= 1868 + 34; at += 4) {
    const { r, q } = open(), T = q.it.things;
    Object.assign(T[0], { is: 'in', shape: 0, x: 1868, y: H99.floor });
    r.p.x = at; r.p.y = H99.floor;
    for (let k = 0; k < 40; k++) r.frame({});
    assert.equal(q.it.open(0), true);
    r.p.x = at;
    r.frame({ punch: true, right: true });
    for (let k = 0; k < 40; k++) r.frame({ right: true });
    // (too far off as the tap counts: it was none, and the door stays open)
    if (!q.it.held.length) { assert.ok(at > 1880 && q.it.open(0)); continue; }
    assert.ok(r.p.x < H99.door, `from ${at} he is through, at ${r.p.x.toFixed(0)}`);
  }
});

test('THE COAL: without the lid it takes him back out, however he pushes, and never a heart; with the lid he walks up to its hole, and the lid on it ends it', () => {
  for (const lid of [false, true]) {
    const { r, q } = open(), hp = r.p.hp;
    r.p.x = H99.step + 40; r.p.y = H99.ledge;
    if (lid) { q.it.things[2].is = 'held'; q.it.held.push(2); }
    let far = 0;
    for (let k = 0; k < 30 * 12; k++) { r.frame({ right: r.p.x < H99.hole - 10 }); if (r.p.y <= H99.ledge + 4) far = Math.max(far, r.p.x); }
    assert.equal(r.p.hp, hp);
    if (!lid) { assert.ok(far < H99.hole - 60, `he got as far as ${far.toFixed(0)}`); assert.ok(q.tools.count.bumps > 1); continue; }
    assert.ok(far > H99.hole - 40 && q.tools.count.bumps === 0 && q.tools.count.clangs > 0);
    r.frame({ punch: true }); for (let k = 0; k < 90; k++) r.frame({});
    assert.equal(q.it.open(1), true);
    assert.equal(q.tools.coals.length, 0);
  }
});

test('24 who run, hop, climb and tap at random for 60 s: no thing in a wall, no way lost for more than a moment, and from wherever each of them is then, a hand gets to the end', () => {
  const sum = { put: 0, thrown: 0, fits: 0, out: 0, lost: 0 }, tools = { hops: 0, bounces: 0, bumps: 0, clangs: 0 };
  for (let seed = 1; seed <= 24; seed++) {
    const { r, q, end } = open();
    let s = seed * 7919, left = 0, no = 0, pad: Record<string, boolean> = {};
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    // (half of them begin half way: under the ledge, with two things out of their places)
    if (seed % 2) { r.p.x = 2100; r.p.y = H99.floor; const T = q.it.things; Object.assign(T[0], { is: 'in', shape: 0, x: 1868, y: H99.floor }); for (const [k, x] of [[1, 2050], [2, 2200]] as const) Object.assign(T[k], { x, y: H99.floor }); }
    for (let k = 0; k < 30 * 60 && !end.won; k++) {
      if (left-- <= 0) { const d = rnd(); left = 4 + Math.floor(rnd() * 40); pad = d < 0.3 ? { left: true } : d < 0.68 ? { right: true } : d < 0.78 ? { down: true } : d < 0.84 ? { up: true } : d < 0.94 ? { right: true, jump: true } : {}; if (pad.jump) pad.press = true; }
      r.frame({ ...pad, ...(rnd() < 0.03 ? { punch: true } : {}) });
      delete pad.press;
      for (const t of q.it.things) if (t.is === 'lies') assert.ok(t.x > 400 && t.x < 2960 && !(t.y === H99.floor && t.x > H99.step), `${seed}: the ${t.kind} at (${t.x.toFixed(0)}, ${t.y.toFixed(0)})`);
      const st = r.p.grounded ? q.it.state({ x: r.p.x, y: r.p.y, facing: 1, climbing: false }) : null;
      if (st) no = q.it.plan({ x: r.p.x, y: r.p.y, facing: 1, climbing: false }) ? 0 : no + 1;
      assert.ok(no < 60, `${seed}: 2 s with no way to the end`);
    }
    for (const w of ['put', 'thrown', 'fits', 'out', 'lost'] as const) sum[w] += q.it.count[w];
    for (const w of ['hops', 'bounces', 'bumps', 'clangs'] as const) tools[w] += q.tools.count[w];
    const h = hand99(r.e, null, 'late', seed);
    let k = 0;
    for (; k < 30 * 120 && !end.won; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); }
    assert.ok(end.won, `${seed}: not out after ${(k / 30).toFixed(0)} s: '${h.last}' at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}; ${q.it.things.map((t) => `${t.kind} ${t.is} ${t.x.toFixed(0)}`).join(', ')}`);
  }
  assert.ok(sum.put > 150 && sum.fits > 3 && sum.out > 5 && tools.hops > 50 && tools.bounces > 5, `they tried it all: ${JSON.stringify({ ...sum, ...tools })}`);
});
