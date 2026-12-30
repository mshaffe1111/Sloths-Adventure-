/** 9-9's GRAY BASE on the real engine (direct/hoardHarness.ts; ENG-W5D): the way through with three hands (tools/testlink/w99hand.mjs), and 60 who do whatever comes into their heads. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { H99, HOARD_MAP, HOARD_TOY, hoardLayout } from './direct/hoardHarness.ts';
import { level99, S99, type Way99 } from './direct/level99.ts';
import { deadEnds, placeOf } from './hoardWays.ts';
import type { HoardsPiece, TwoHandsPiece } from './pieces/twoHandsPiece.ts';
import type { VisitPiece } from './pieces/visitPiece.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand99 } from '../../tools/testlink/w99hand.mjs';

const open = () => {
  const r = chairToy(HOARD_TOY, (s) => hoardLayout(s), 'normal'), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void }; swingId: number }, end = { won: false };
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
    // (one flick, one bounce, and he is up: the stick is 9-1's, the lead's ruling of 12-30 after ENG-W5T's play; before that it took three, his thumb left up)
    assert.ok(T.hops > 5 && T.bounces >= 1 && T.clangs > 0, JSON.stringify(T));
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
  for (let at = H99.shape - 34; at <= H99.shape + 34; at += 4) {
    const { r, q } = open(), T = q.it.things;
    Object.assign(T[0], { is: 'in', shape: 0, x: H99.shape, y: H99.floor });
    r.p.x = at; r.p.y = H99.floor;
    for (let k = 0; k < 40; k++) r.frame({});
    assert.equal(q.it.open(0), true);
    r.p.x = at;
    r.frame({ punch: true, right: true });
    for (let k = 0; k < 40; k++) r.frame({ right: true });
    // (too far off as the tap counts: it was none, and the door stays open)
    if (!q.it.held.length) { assert.ok(at > H99.shape + 12 && q.it.open(0)); continue; }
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
    if (seed % 2) { r.p.x = H99.door + 140; r.p.y = H99.floor; const T = q.it.things; Object.assign(T[0], { is: 'in', shape: 0, x: H99.shape, y: H99.floor }); for (const [k, x] of [[1, H99.door + 90], [2, H99.door + 240]] as const) Object.assign(T[k], { x, y: H99.floor }); }
    for (let k = 0; k < 30 * 60 && !end.won; k++) {
      if (left-- <= 0) { const d = rnd(); left = 4 + Math.floor(rnd() * 40); pad = d < 0.3 ? { left: true } : d < 0.68 ? { right: true } : d < 0.78 ? { down: true } : d < 0.84 ? { up: true } : d < 0.94 ? { right: true, jump: true } : {}; if (pad.jump) pad.press = true; }
      r.frame({ ...pad, ...(rnd() < 0.03 ? { punch: true } : {}) });
      delete pad.press;
      for (const t of q.it.things) if (t.is === 'lies') assert.ok(t.x > 400 && t.x < H99.last && !(t.y === H99.floor && t.x > H99.step), `${seed}: the ${t.kind} at (${t.x.toFixed(0)}, ${t.y.toFixed(0)})`);
      const st = r.p.grounded ? q.it.state({ x: r.p.x, y: r.p.y, facing: 1, climbing: false }) : null;
      if (st) no = q.it.plan({ x: r.p.x, y: r.p.y, facing: 1, climbing: false }) ? 0 : no + 1;
      assert.ok(no < 60, `${seed}: 2 s with no way to the end: he at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}; ${q.it.things.map((t) => `${t.kind} ${t.is} ${t.x.toFixed(0)},${t.y.toFixed(0)}`).join(", ")}`);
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

test('THE HOT FLOOR LETS NOBODY OVER BUT IN THE SOCK, from either side, however he hops and glides; he yelps, sits, trots back where he came from, whole, with what he held', () => {
  for (const from of [-1, 1] as const) for (let seed = 1; seed <= 30; seed++) {
    const { r, q } = open(), H = H99, hp = r.p.hp;
    Object.assign(q.it.things[1], { x: from < 0 ? H.hot - 60 : H.cool + 60, y: H.floor });
    r.stand(from < 0 ? H.hot - 60 : H.cool + 60, H.floor);
    let s = seed * 7919, yelps = 0, sat = 0;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, on = from < 0 ? { right: true } : { left: true };
    for (let k = 0; k < 30 * 12; k++) {
      // (a hop now and then, a second in the air, the thumb left up)
      r.frame({ ...on, jump: seed > 1 && k % 30 < 24, press: seed > 1 && (k % 30 === 0 || rnd() < 0.1) });
      assert.ok(from < 0 ? r.p.x < H.cool - 60 : r.p.x > H.hot + 60, `${from} ${seed}: over, at ${r.p.x.toFixed(0)}`);
      if (q.tools.sits > 0) sat++;
    }
    yelps = q.told.filter((t) => t.what === 'yelps').length;
    assert.ok(yelps >= 2 && sat > 20, `${yelps} yelps`);
    assert.equal(r.p.hp, hp);
    assert.ok(q.it.held.includes(1) || q.it.things[1].is === 'lies');
  }
});

test('... and nothing stays lying on it: what lands there hops off, to his side', () => {
  for (const x of [H99.hot + 40, H99.hot + 200, 1405, H99.cool - 60]) {
    const { r, q } = open();
    r.stand(H99.hot - 120, H99.floor);
    Object.assign(q.it.things[0], { is: 'falls', x, y: H99.floor - 40, vx: 0, vy: 0 });
    for (let k = 0; k < 30 * 5; k++) r.frame({});
    assert.ok(q.it.things[0].is !== 'falls' && q.it.things[0].x < H99.hot, `from ${x} it lies at ${q.it.things[0].x.toFixed(0)}`);
  }
});

test('THE ROPE: rolled up there is no way up but the stick; who has stood on the ledge once has a rope for good', () => {
  const { r, q } = open(), up = () => { for (let k = 0; k < 150 && r.p.y > H99.ledge + 1; k++) r.frame({ up: true }); return r.p.y; }, foot = () => { r.stand(H99.step - 16, H99.floor); for (let k = 0; k < 5; k++) r.frame({}); };
  Object.assign(q.it.things[0], { is: 'in', shape: 0, x: H99.shape, y: H99.floor });
  foot();
  assert.ok(up() > H99.ledge + 100);
  r.stand(H99.step + 40, H99.ledge); for (let k = 0; k < 30; k++) r.frame({});
  assert.equal(q.it.made, 1);
  foot();
  assert.ok(up() <= H99.ledge + 1, `${r.p.y}`);
});

/** THE WHOLE LEVEL (direct/level99.ts) */
const whole = (way: Way99 = 'whole') => {
  const r = chairToy(HOARD_TOY, (s) => hoardLayout(s, way), 'normal'), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory?: () => void } }, end = { won: false };
  e.callbacks.onVictory = () => { end.won = true; }; for (let k = 0; k < 20; k++) r.frame({});
  return { r, e, end, q: e.pieces.find((k) => k.kind === 'twoHands') as unknown as HoardsPiece, v: e.pieces.find((k) => k.kind === 'visit') as unknown as VisitPiece };
};
test('THE WHOLE OF IT: three hands, from the porch to the knock; at every board with hooks he hangs up what he has; the one in the sock goes in with him; no heart', () => {
  for (const who of ['sure', 'late', 'child']) for (let seed = 1; seed <= 4; seed++) {
    const { r, end, q, v } = whole(), h = hand99(r.e, null, who, seed), hp = r.p.hp; let k = 0, most = 0;
    for (; k < 30 * 240 && !end.won; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); most = Math.max(most, q.rooms.reduce((n, x) => n + x.it.held.length, 0)); }
    assert.ok(end.won, `${who} ${seed}: at '${h.last}', ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`);
    // (the rule of a stage: 2:00 the floor, 4:00 the slow hand's top, the sure and the late one 165 s at most. 95 to 190 s was the gray's of five rooms; the lead, 12-29 10:49 AM)
    assert.ok(k / 30 >= 120 && k / 30 <= (who === 'child' ? 240 : 165), `${who} ${seed}: ${(k / 30).toFixed(0)} s`);
    assert.equal(most, 2, 'two hands, never three');
    assert.equal(r.p.hp, hp); assert.equal(v.it.guest.is, 'hand'); assert.equal(v.it.count.knocks, 1);
  }
});
test('every room of it has a way to its end from wherever he can bring it, on paper', () => {
  for (const b of level99('normal').beats) if (b.hoard?.map) { const m = b.hoard.map, d = deadEnds(b.hoard, m, { him: m.places.findIndex((p) => b.name === 'one thing at a time' ? p.name === 'the porch' : p.x0 === b.x0), at: b.hoard.things.map((t) => placeOf(m, t.x, t.floor)), held: [] }); assert.ok(d.all > 100 && d.dead.length === 0, `${b.name}: ${d.dead.length} of ${d.all}`); }
});
test('he goes back to a room he has left: its door is shut behind him, and he never has three things', () => {
  const { r, q } = whole('two'), S = S99.at.two;
  assert.equal(q.row.from, S);
  const back = q.rooms[0].row.doors.find((d) => d.behind)!;
  for (let k = 0; k < 30 * 6; k++) r.frame({ left: true });
  assert.ok(r.p.x > back.x, `${r.p.x.toFixed(0)}`);
});
test('who runs, hops, climbs and taps at random for 45 s in any of the new rooms: never more than two things, none in a wall; and from wherever he is then a hand gets to the end', () => {
  for (const way of ['one', 'shaft', 'three', 'door'] as const) for (let seed = 1; seed <= 6; seed++) {
    const { r, end, q } = whole(way); let s = seed * 7919 + 13, dir = 1, left = 0, up = false; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < 30 * 45 && !end.won; k++) { if (--left <= 0) { left = 8 + rnd() * 40; const d = rnd(); dir = d < 0.42 ? 1 : d < 0.8 ? -1 : 0; up = rnd() < 0.3; } const a = rnd(); r.frame({ right: dir > 0, left: dir < 0, up, down: !up && a < 0.02, press: a > 0.96, jump: a > 0.6, punch: a > 0.02 && a < 0.04 }); assert.ok(q.rooms.reduce((n, x) => n + x.it.held.length, 0) <= 2); }
    if (end.won) continue;
    const h = hand99(r.e, null, 'late', seed), at = `${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`; let k = 0;
    for (; k < 30 * 200 && !end.won; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); }
    assert.ok(end.won, `${way} ${seed}: from ${at} he is at '${h.last}', ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}, ${JSON.stringify(q.it.things.map((t) => [t.kind, t.is, Math.round(t.x), Math.round(t.y)]))}`);
  }
});
test('ON HIS STICK HE TAKES NO ROPE: it hangs there, he bounces up beside it with a thing in each hand, and has both on the ledge', () => {
  const { r, q } = open(), T = q.it;
  Object.assign(T.things[0], { is: 'in', shape: 0, x: H99.shape, y: H99.floor }); r.stand(H99.step + 60, H99.ledge); for (let k = 0; k < 20; k++) r.frame({});
  assert.equal(T.made, 1, 'the rope is down');
  r.stand(H99.step - 100, H99.floor); for (const i of [1, 2]) { T.things[i].is = 'held'; T.held.push(i); }
  r.frame({ press: true, jump: true }); for (let k = 0; k < 30 * 6 && !(r.p.grounded && r.p.y <= H99.ledge); k++) r.frame({ jump: true, right: true });
  assert.ok(r.p.y <= H99.ledge && T.held.length === 2 && T.count.thrown === 0, `${r.p.y.toFixed(0)}, ${T.held.length} in his hands`);
});
