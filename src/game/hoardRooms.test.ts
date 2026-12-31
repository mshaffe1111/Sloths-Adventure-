/** 9-9's TWO NEW ROOMS on the real engine (direct/level99.ts; ENG-W6MUD): the pipe he is too big for, and the two shafts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { HOARD_TOY, hoardLayout } from './direct/hoardHarness.ts';
import { level99, S99, type Way99 } from './direct/level99.ts';
import { HAND, IN, settled, wayOut } from './hoardWays.ts';
import { GameEngine } from './engine.ts';
import { HANDS2, hoardFaults, TwoHands, type HoardRow } from './twoHands.ts';
import { ROPE_SAYS, type HoardsPiece } from './pieces/twoHandsPiece.ts';
import type { Setting } from './direct/lay.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand99 } from '../../tools/testlink/w99hand.mjs';

const NAMES: Way99[] = ['one', 'two', 'pipe', 'shaft', 'boards', 'three'], P = S99.pipe, B = S99.boards, F = S99.floor, L = S99.ledge;
const open = (way: Way99, set: Setting = 'normal') => {
  const r = chairToy(HOARD_TOY, (s) => hoardLayout(s, way), set), q = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'twoHands') as unknown as HoardsPiece, X = S99.at[way as 'one'];
  for (let k = 0; k < 6; k++) r.frame({});
  const room = q.rooms[NAMES.indexOf(way)], it = room.it;
  const hold = (i: number) => { Object.assign(it.things[i], { is: 'held', shape: -1, free: false }); it.held.push(i); };
  return { r, q, room, it, X, hold, wait: (s: number, pad: Record<string, boolean> = {}) => { for (let k = 0; k < 30 * s; k++) r.frame({ ...pad }); } };
};
const STICK = 0, LID = 1;

test('THE PIPE: with its lid on the hole nothing moves; he gets in at neither end, run, hop or push; the lid off, and the coals bring him his stick, out before the mouth', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, it, X, wait } = open('pipe', set), T = it.things;
    wait(6); assert.equal(T[STICK].x, X + P.stick); assert.equal(T[LID].is, 'in');
    for (const [from, dir] of [[P.pipe - 60, 1], [P.end + 40, -1]] as const) {
      r.stand(X + from, F);
      for (let k = 0; k < 30 * 3; k++) { r.frame(dir > 0 ? { right: true } : { left: true }); assert.ok(r.p.x < X + P.pipe || r.p.x > X + P.end || r.p.y <= P.top + 2, `${set}: in the pipe at ${(r.p.x - X).toFixed(0)}, ${r.p.y.toFixed(0)}`); }
    }
    r.stand(X + P.hole, F); wait(0.3); r.frame({ punch: true }); wait(0.3);
    assert.deepEqual([...it.held], [LID]);
    // (he goes back over it, and there it is)
    r.stand(X + P.pipe - 120, F); wait(5);
    assert.ok(it.held.includes(STICK) || (T[STICK].is === 'lies' && T[STICK].x > X + P.shelf && T[STICK].x < X + P.pipe), `${set}: the stick ${T[STICK].is} at ${(T[STICK].x - X).toFixed(0)}`);
  }
});
test('... and with his lid left up on the pipe he still gets by its mouth: the coals go out before it', () => {
  const { r, it, X, hold, wait } = open('pipe'), T = it.things;
  Object.assign(T[LID], { is: 'lies', shape: -1, x: X + P.pipe + 200, y: P.top, free: true }); hold(STICK);
  r.stand(X + P.shelf + 60, F); let t = 0;
  for (; t < 30 * 8 && r.p.y > P.top + 2; t++) r.frame({ right: true, ...(r.p.grounded && Math.abs(r.p.vx) < 5 ? { press: true, jump: true } : { jump: true }) });
  assert.ok(t < 30 * 8, `after 8 s he is at ${(r.p.x - X).toFixed(0)}, ${r.p.y.toFixed(0)}`);
  wait(0.1);
});
test('TWO SHAFTS: let go anywhere on the boards, facing either way, each thing falls into its own place by itself; the wrong one lies there; and what lies in the first cellar the coals roll over to the other', () => {
  for (const [i, x0, x1] of [[LID, B.a0, B.a1], [STICK, B.b0, B.b1]] as const) for (const facing of [1, -1] as const) for (let x = x0 + (facing < 0 ? 40 : 10); x < x1 - (facing > 0 ? 40 : 10); x += 18) { // (at the very edge, facing the ground beside it, he lays it down there)
    const { r, it, X, hold, wait } = open('boards'); hold(i); if (i === LID) it.things[STICK].x = X + 60;
    r.stand(X + x, L); r.p.facing = facing; wait(0.1); r.frame({ punch: true }); wait(1.4);
    assert.equal(it.things[i].is, 'in', `the ${it.things[i].kind} let go at ${x}, facing ${facing}: ${it.things[i].is} at ${(it.things[i].x - X).toFixed(0)}`);
  }
  const { r, it, X, hold, wait } = open('boards'); hold(STICK); it.things[LID].x = X + 60;
  r.stand(X + B.hole - 20, L); wait(0.1); r.frame({ punch: true }); wait(1.2);
  assert.equal(it.things[STICK].is === 'in', false, 'a stick is no lid');
  wait(6); assert.ok(it.things[STICK].is === 'lies' && it.things[STICK].x > X + B.b0, `the coals have it at ${(it.things[STICK].x - X).toFixed(0)}`);
});
test('NO DEAD END, on the engine: from every place of the two new rooms, whatever he holds, wherever the rest lies, somebody slow is on his way within 15 s, and out', () => {
  for (const way of ['pipe', 'boards'] as const) for (const set of ['normal', 'easy'] as const) {
    const row = level99(set).beats[NAMES.indexOf(way)].hoard!, m = row.map!, places = m.places.map((_, i) => i).filter((i) => i !== m.end), all: Array<{ him: number; at: number[] }> = [];
    const where = (i: number) => [HAND, ...row.shapes.flatMap((s, k) => (s.kind === row.things[i].kind ? [IN + k] : [])), ...places];
    for (const him of places) for (const a of where(0)) for (const b of where(1)) if (m.places[him].name !== 'in the pipe') all.push({ him, at: [a, b] });
    // (every eleventh of them, others on Easy; the whole list was played on 12-29: tools' law, 1047 on each setting)
    for (let n = set === 'easy' ? 5 : 0; n < all.length; n += 11) {
      const { him, at } = all[n], { r, it, X, hold } = open(way, set), mid = (i: number, off = 0) => { const p = m.places[i]; return Math.max(p.x0 + 24, Math.min(p.x1 - 24, (p.x0 + p.x1) / 2 + off)); };
      r.stand(mid(him), m.places[him].floor);
      at.forEach((a, i) => { if (a === HAND) hold(i); else if (a >= IN) Object.assign(it.things[i], { is: 'in', shape: a - IN, x: row.shapes[a - IN].x, y: row.shapes[a - IN].floor, free: false }); else Object.assign(it.things[i], { is: 'lies', shape: -1, x: mid(a, 60 * i - 10), y: m.places[a].floor, free: true }); });
      const h = hand99(r.e, null, 'late', 1); let best = Infinity, still = 0, k = 0;
      for (; k < 30 * 90 && r.p.x < m.places[m.end].x0 + 20; k++) {
        const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump });
        const s = r.p.grounded ? it.state({ x: r.p.x, y: r.p.y, facing: 1, climbing: false }) : null, left = s && wayOut(row, m, s);
        if (left && left.length < best) { best = left.length; still = 0; } else still++;
        assert.ok(still < 30 * 15, `${way} ${set}: from '${m.places[him].name}', ${JSON.stringify(at)}: nothing done for 15 s, '${h.last}' at ${(r.p.x - X).toFixed(0)}, ${r.p.y.toFixed(0)}`);
      }
      assert.ok(r.p.x >= m.places[m.end].x0, `${way} ${set}: from '${m.places[him].name}', ${JSON.stringify(at)}: not out`);
    }
  }
});
test('a thing may begin in a shape: it must lie exactly there; lost, it is there again; one just taken out does not go back in at a second tap', () => {
  const row: HoardRow = { things: [{ kind: 'lid', x: 300, floor: 0, in: 0 }], shapes: [{ kind: 'lid', x: 300, floor: 0 }], doors: [] };
  assert.deepEqual(hoardFaults(row), []);
  assert.match(hoardFaults({ ...row, things: [{ ...row.things[0], x: 310 }] }).join(), /not in shape 0/);
  const it = new TwoHands(row, () => 0), him = { x: 300, y: 0, facing: 1 as const, climbing: false };
  assert.equal(it.tap(him)?.[0].what, 'out'); assert.deepEqual(it.tap(him), [], 'felt late, tapped twice: it stays in his hand');
  for (let k = 0; k < 20; k++) it.step(1 / 30, him);
  assert.equal(it.tap(him)?.[0].what, 'fits', '... and half a second later he may put it back');
  Object.assign(it.things[0], { is: 'lost', shape: -1, t: 0.1 }); for (let k = 0; k < 9; k++) it.step(1 / 30, him);
  assert.equal(it.filled(0), 0);
});
test('on paper the coals of an open hole empty the pipe, and those of a covered one do not', () => {
  const m = level99('normal').beats[2].hoard!.map!, name = (n: number) => m.places[n]?.name, pipe = m.places.findIndex((p) => p.name === 'in the pipe');
  assert.equal(name(settled(m, { him: 0, at: [pipe, IN], held: [] }).at[0]), 'in the pipe');
  assert.equal(name(settled(m, { him: 0, at: [pipe, HAND], held: [1] }).at[0]), 'before the pipe');
});
test('A VINE GOES THROUGH LOOSE BOARDS AND THROUGH NO OTHER FLOOR, and loose boards hold him', () => {
  let n = 0;
  for (const b of level99('normal').beats) for (const c of (b.climbs ?? []) as Array<{ x: number; top: number; bottom: number }>) {
    const over = b.floors!.filter((f) => f.x0 < c.x && f.x1 > c.x && f.y >= c.top - 2 && f.y < c.bottom - 2);
    for (const f of over) { n++; assert.ok((f.thin ?? 99) <= 16 && b.hoard!.loose?.some((q) => q.floor === f.y && q.x0 <= c.x && q.x1 >= c.x), `${b.name}: the vine at ${c.x} goes through a floor that is not loose`); }
  }
  assert.ok(n >= 4, `${n}`);
  const { r, X, wait } = open('boards'); r.stand(X + B.hole, L); wait(2); assert.ok(Math.abs(r.p.y - L) < 1);
});
test('NOBODY WHO KNOWS NOTHING GETS THROUGH, and nobody is lost for it: a thumb that holds right for ever, one that rests, one that holds right and taps, flicks and pulls blindly; whole, and a slow hand gets each of them out', () => {
  for (const way of NAMES) for (const [who, seeds, secs] of [['right', 1, 30], ['rests', 1, 10], ['blind', 2, 60]] as const) for (let seed = 1; seed <= seeds; seed++) {
    const { r } = open(way), h = hand99(r.e, null, who, seed), hp = r.p.hp, on = (n: number, g: ReturnType<typeof hand99>, done: () => boolean) => { let k = 0; for (; k < 30 * n && !done(); k++) { const p = g.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); } return k / 30; };
    on(secs, h, () => false);
    if (who !== 'blind') assert.ok(r.p.x < S99.at[way as 'one'] + 2700, `${way}: ${who} is through, at ${r.p.x.toFixed(0)}`);
    assert.equal(r.p.hp, hp);
    const n = NAMES.indexOf(way), out = [S99.at.two, S99.at.pipe, S99.at.shaft, S99.at.boards, S99.at.three, S99.at.door][n];
    const t = on(90, hand99(r.e, null, 'late', 1), () => r.p.x > out + 30); assert.ok(t < 90, `${way}: after ${who} ${seed} a slow hand is not out, at ${(r.p.x - S99.at[way as 'one']).toFixed(0)}, ${r.p.y.toFixed(0)}`);
  }
  // (from the porch: 4 minutes of it, and he is still in the first two rooms; 8 minutes of 16 such thumbs on each setting, 12-29: none came further)
  const { r } = open('one'), h = hand99(r.e, null, 'blind', 3); for (let k = 0; k < 30 * 240; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); }
  assert.ok(r.p.x < S99.at.pipe);
});
test('IN THE PIPE nobody says a word till he has been there 15 s; then Dot does, once, 8 words at most; and who has lifted the lid never hears it', () => {
  const { room, wait } = open('pipe'), said = () => room.told.filter((q) => q.what === 'hint').length;
  assert.ok(NAMES.every((_, n) => (level99('normal').beats[n].hoard!.hints ?? []).every((h) => h.text.split(' ').length <= 8)), '8 words at most');
  wait(1.4, { right: true }); wait(12.5); assert.equal(said(), 0); wait(4); assert.equal(said(), 1); wait(30); assert.equal(said(), 1);
  const b = open('pipe'); b.r.stand(b.X + P.hole, F); b.r.frame({ punch: true }); b.wait(20); assert.equal(b.it.filled(0), -1); assert.equal(b.room.told.some((q) => q.what === 'hint'), false);
});
test('SEEN FIRST: who runs straight in without the lid has had the coal, or its light on the floor, in the picture for 0.9 s before it has him, both ways up', () => {
  for (const [w, h] of [[390, 844], [844, 390]]) for (const [way, x, held] of [['one', S99.one.step + 10, [0, 1]], ['two', 2440, [1]], ['three', 990, [0, 1]]] as const) for (let wait = 0; wait < 60; wait += 7) {
    const { r, room, X, hold } = open(way), e = r.e as unknown as { updateCamera(): void; applyZoom(): void; viewCssW: number; viewCssH: number; introT: number; camera: { x: number; viewportWidth: number } };
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
    if (way === 'one') room.it.things[2].x = X + 1300;
    held.forEach(hold); r.stand(X + x, L);
    let seen = -1, k = 0, hit = false; const lit = new Map<object, number>();
    for (; k < 30 * 12 && !hit; k++) {
      r.frame(k > 20 + wait ? { right: true } : {}); const c = e.camera;
      // (its light is still plain 240 px before it)
      for (const o of room.tools.coals) if (!o.home && !lit.has(o) && Math.min(o.x, o.x + Math.sign(o.vx) * (HANDS2.light - 20)) < c.x + c.viewportWidth && o.x > c.x - 260) lit.set(o, k);
      if (room.told.some((t) => t.what === 'bump')) { hit = true; seen = [...lit].sort((a, b) => Math.abs((a[0] as { x: number }).x - r.p.x) - Math.abs((b[0] as { x: number }).x - r.p.x))[0][1]; }
    }
    assert.ok(hit && (k - seen) / 30 >= 0.9, `${way} ${w} wide, after ${wait}: ${((k - seen) / 30).toFixed(2)} s`);
  }
});
test('INTO NEITHER SLIT, however he comes down along its corner: 480 falls at the pipe and at the wall between the cellars, either end, thumb or none', () => {
  for (const [way, x0, x1, top] of [['pipe', P.pipe, P.end, P.top], ['boards', B.a1, B.b0, L]] as const) { const { r, X } = open(way); for (const side of [1, -1]) for (let x = 0; x < 50; x += 5) for (const up of [0, 25, 40, 70]) for (const vx of [0, 120, 285]) {
    r.p.x = X + (side > 0 ? x0 - x : x1 + x); r.p.y = F - up; r.p.vx = side * vx; r.p.vy = 200; r.p.grounded = !up; for (let k = 0; k < 24; k++) r.frame(k > 8 ? { [side > 0 ? 'right' : 'left']: true } : {});
    assert.ok(r.p.y <= top + 30 || r.p.x <= X + x0 - 18 || r.p.x >= X + x1 + 18, `${way} ${side} ${x} ${up} ${vx}: at ${(r.p.x - X).toFixed(0)}, ${r.p.y.toFixed(0)}`);
  } }
});
test('a flick beside a vine takes hold of it for a moment, and costs him nothing; who climbs with both hands full lets one go', () => {
  const { r, it, X, hold } = open('boards'); hold(STICK); hold(LID); r.stand(X + B.vineB, F); for (let k = 0; k < 5; k++) r.frame({});
  let held = false; for (let k = 0; k < 9; k++) { r.frame({ up: true }); held ||= !!r.p.climbing; } r.frame({ right: true, press: true, jump: true }); for (let k = 0; k < 20; k++) r.frame({ right: true });
  assert.ok(held); assert.equal(it.held.length, 2);
  r.stand(X + B.vineB, F); for (let k = 0; k < 20; k++) r.frame({ up: true }); assert.equal(it.held.length, 1);
});
test('THE STICK NEVER STAYS IN THE SLIT between the cellars: he covers the hole while it is on its way, and it rolls on out to where he can take it', () => {
  for (let at = B.a1 - 4; at <= B.b0 + 4; at += 12) { const { r, it, X, wait } = open('boards'); Object.assign(it.things[LID], { is: 'in', shape: 0, x: X + B.hole, y: F, free: false }); Object.assign(it.things[STICK], { is: 'lies', x: X + at, y: F, free: true }); r.stand(X + 60, L); wait(2); assert.ok(it.things[STICK].is === 'lies' && it.things[STICK].x >= X + B.b0 + 4, `from ${at} it lies at ${(it.things[STICK].x - X).toFixed(0)}`); r.stand(X + B.vineB, F); for (let k = 0; k < 40 && !it.held.length; k++) r.frame({ left: true }); assert.deepEqual([...it.held], [STICK], `from ${at}`); }
});
test('HE LETS THE STICK FALL OFF THE PIPE\'S END, the hole open: it is spat out on his side, beyond the hole, and lies there; no coal takes it back through the pipe', () => {
  for (let x = P.end - 70; x <= P.end + 60; x += 10) { const { r, it, X, hold, wait } = open('pipe'); hold(LID); hold(STICK); r.stand(X + x, x < P.end + 12 ? P.top : F); r.p.facing = 1; r.frame({ punch: true }); wait(6);
    const s = it.things[STICK]; assert.ok(s.is === 'held' || (s.is === 'lies' && (s.x > X + P.hole + 34 || (s.y === P.top))), `from ${x}: ${s.is} at ${(s.x - X).toFixed(0)}, ${s.y}`); }
});
test('A TAP IS TAUGHT WHERE IT IS FIRST WORTH SOMETHING: both hands full and the lid at his feet, a second later Dot says so; and in the loft, all three before him, "Which two?", gone as soon as he holds two', () => {
  const a = open('one'), said = (q: ReturnType<typeof open>) => q.room.told.filter((t) => t.what === 'hint').length;
  a.hold(0); a.hold(1); a.r.stand(a.X + S99.one.lid - 30, L); a.wait(0.6); assert.equal(said(a), 0); a.wait(0.8); assert.equal(said(a), 1); a.wait(8); assert.equal(said(a), 1);
  const d = open('one'); d.hold(0); d.hold(1); d.r.stand(d.X + S99.one.lid - 75, L); d.wait(1.4); assert.equal(said(d), 1, 'also from two steps off');
  const f = open('one'); f.hold(0); f.hold(1); f.r.stand(f.X + S99.one.lid - 75, L); f.wait(0.4); f.r.frame({ punch: true }); f.wait(1, { right: true }); f.wait(5); assert.equal(said(f), 0, 'who has tapped by himself never hears it');
  const b = open('one'); b.hold(0); b.r.stand(b.X + S99.one.lid - 30, L); b.wait(4); assert.equal(said(b), 0, 'he has a hand free: nothing to say');
  const c = open('two'); c.r.stand(c.X + 430, S99.loft); c.wait(1); assert.equal(said(c), 1); c.wait(3, { right: true }); assert.ok(c.it.held.length === 2 && said(c) === 1);
});
test('BOXES: from everywhere about them, looking either way, a tap takes out what is within 60 px on both sides, whichever way he looks (the lead, 12-30: SCOUT-W7 tapped with his back to it, got nothing, and thought the sock gone for good); of two in reach the one he looks at first', () => {
  let outs = 0;
  for (const way of ['shaft', 'three', 'boards', 'two'] as const) {
    const row = level99('normal').beats[NAMES.indexOf(way)].hoard!, all = row.shapes.map((s) => row.things.findIndex((t) => t.kind === s.kind));
    for (let k = 1; k < row.shapes.length; k++) for (let n = 0; n < k; n++) if (row.shapes[k].floor === row.shapes[n].floor) assert.ok(Math.abs(row.shapes[k].x - row.shapes[n].x) >= 120, way);
    for (const s of row.shapes) for (let d = -130; d <= 130; d += 5) for (const facing of [1, -1] as const) {
      const it = new TwoHands(row, () => s.floor), him = { x: s.x + d, y: s.floor, facing, climbing: false };
      row.shapes.forEach((q, n) => Object.assign(it.things[all[n]], { is: 'in', shape: n, x: q.x, y: q.floor, free: false, t: -1 }));
      const e = it.tap(him)?.find((q) => q.what === 'out'), at = `${way} ${s.kind} ${d} ${facing}`;
      if (e && 'thing' in e) { outs++; const q = row.shapes[all.indexOf(e.thing)], w = Math.abs(q.x - him.x); assert.ok(w <= 60, `${at}: out of one ${w.toFixed(0)} px off`); }
      if (Math.abs(d) <= 60) assert.ok(e && 'thing' in e && all[row.shapes.indexOf(s)] === e.thing, `${at}: nothing came out of it`);
    }
  }
  assert.ok(outs > 100);
});
test('WHAT ROLLS OUT OF THE PIPE IS HEARD ONCE, as it comes out; and nobody says "This way" to who goes back for a thing', () => {
  const { r, it, X, wait } = open('pipe'), step = it.step.bind(it); let lands: number[] = []; it.step = (dt, him) => { const o = step(dt, him); for (const e of o) if (e.what === 'lands' && e.thing === STICK) lands.push(it.things[STICK].x - X); return o; };
  r.stand(X + P.hole, F); wait(0.3); r.frame({ punch: true }); wait(0.3); r.stand(X + P.pipe - 200, F); wait(6);
  assert.ok(it.held.includes(STICK) || it.things[STICK].x < X + P.pipe, `it came out: ${it.things[STICK].is} at ${it.things[STICK].x - X}`); assert.ok(lands.length <= 2 && lands.every((x) => x < P.pipe), JSON.stringify(lands)); lands = []; wait(4); assert.deepEqual(lands, []);
  assert.equal((r.e as unknown as { guideView(o: object): { lostWatch?: boolean } }).guideView({ flags: {} }).lostWatch, true);
});
test('FROM THE END OF THE PIPE he reaches down to the box beside it: a tap there takes the lid out, another, later, puts it back, on both settings; from the middle of the pipe, and from a ledge a storey over a box, it is not his', () => {
  for (const set of ['normal', 'easy'] as const) for (const off of [-8, 0, 10, 16]) {
    const { r, it, X, wait } = open('pipe', set), at = X + P.end + off; r.stand(at, P.top); wait(0.2); assert.ok(r.p.grounded && Math.abs(r.p.y - P.top) < 2, `${set}: he stands on its end, ${off}`);
    r.frame({ punch: true }); wait(0.2); assert.deepEqual([...it.held], [LID], `${set}: from ${off} px past its end`);
    wait(1.2); r.stand(at, P.top); r.frame({ punch: true }); wait(0.2); assert.equal(it.things[LID].is, 'in', `${set}: and in again, from ${off}`);
  }
  const { r, it, X, wait } = open('pipe'); r.stand(X + P.pipe + 200, P.top); wait(0.2); r.frame({ punch: true }); wait(0.3); assert.equal(it.things[LID].is, 'in');
  for (const way of NAMES) { const o = open(way); o.room.row.shapes.forEach((s, k) => { if (o.it.filled(k) < 0) return; assert.equal(o.it.near({ x: s.x, y: s.floor - 154, facing: 1, climbing: false }), -1, `${way}: ${k} from a storey over it`); }); }
});
test('THE STICK IS 9-1\'S: one flick puts him on it, thumb lifted at once, and leaning he is over the ledge; the thumb left up keeps him on it; lifted, he stands, and steering does not keep him on it; and it takes him over no hot floor', () => {
  for (const set of ['normal', 'easy'] as const) for (const [way, step] of [['one', S99.one.step], ['two', S99.two.step], ['pipe', P.step], ['three', S99.three.step]] as const) {
    const { r, room, it, X, hold } = open(way, set); hold(it.things.findIndex((t) => t.kind === 'stick')); r.stand(X + step - 90, F); for (let k = 0; k < 8; k++) r.frame({});
    // (one flick: the thumb is off the glass again after a tenth of a second; then the other leans him at the wall)
    for (let k = 0; k < 4; k++) r.frame({ press: k === 0, jump: true }); for (let k = 0; k < 18; k++) r.frame({});
    let up = false; for (let k = 0; k < 60 && !up; k++) { r.frame({ right: true }); up = r.p.grounded && r.p.y <= L; }
    assert.ok(up && room.tools.count.bounces >= 1, `${way} ${set}: at ${r.p.y.toFixed(0)}, ${room.tools.count.bounces} bounces`);
  }
  const { r, room, X, hold, wait } = open('one'); hold(1); r.stand(X + 1200, F); wait(0.3); for (let k = 0; k < 4; k++) r.frame({ press: k === 0, jump: true }); wait(4); assert.equal(room.tools.count.bounces, 1, 'nobody touches the glass: once, and he stands'); assert.ok(r.p.grounded);
  const n = room.tools.count.bounces; for (let k = 0; k < 4; k++) r.frame({ press: k === 0, jump: true }); for (let k = 0; k < 150; k++) r.frame(k % 20 < 10 ? { right: true } : { left: true }); assert.equal(room.tools.count.bounces, n + 1, 'who only steers in the air bounces once');
  for (let k = 0; k < 90; k++) r.frame({ press: k === 0, jump: true }); assert.ok(room.tools.count.bounces >= 3, 'the thumb stays: on and on');
});
test('NO STICK AND NO DOUBLE HOP TAKES HIM OVER A WALL, a low roof or a hot floor: 5 thumbs in each room that bounce, hop again at the top and lean on, with nothing but the stick', () => {
  for (const [way, from, floor, end] of [['one', S99.one.step + 20, L, S99.one.door], ['one', S99.one.hot - 80, F, S99.one.cool], ['two', S99.two.step + 20, L, S99.two.last], ['pipe', P.step + 20, L, P.door], ['shaft', B4X.hot - 80, F, B4X.cool], ['three', S99.three.hot - 120, L, S99.three.cool], ['two', S99.two.hot - 80, F, S99.two.cool]] as const) for (let seed = 1; seed <= 5; seed++) {
    const { r, it, X, hold } = open(way); hold(it.things.findIndex((t) => t.kind === 'stick')); r.stand(X + from, floor); let s = seed * 7919; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    let on = 0; for (let k = 0; k < 30 * 20; k++) { const press = (k % (18 + seed * 3)) === 0 || rnd() < 0.05; if (press) on = 12; r.frame({ right: true, press, jump: on-- > 0 }); assert.ok(r.p.x < X + end, `${way} ${seed}: past it at ${(r.p.x - X).toFixed(0)}, ${r.p.y.toFixed(0)}`); }
  }
});
const B4X = S99.shaft;
test('NOBODY GETS BACK OVER A DOOR THAT FELL SHUT BEHIND HIM, stick or no: he was shut out of his own room', () => {
  for (const way of ['two', 'pipe', 'shaft', 'boards', 'three'] as const) for (let seed = 1; seed <= 4; seed++) {
    const { r, it, X, hold } = open(way), i = it.things.findIndex((t) => t.kind === 'stick'); if (seed % 2) hold(i); let s = seed * 7919; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    r.stand(X + 100, r.p.y); let on = 0; for (let k = 0; k < 30 * 15; k++) { const press = k % (14 + seed * 5) === 0 || rnd() < 0.06; if (press) on = 10; r.frame({ left: true, press, jump: on-- > 0 }); assert.ok(r.p.x > X - 110, `${way} ${seed}: back over it, at ${(r.p.x - X).toFixed(0)}, ${r.p.y.toFixed(0)}`); }
  }
});
test('HEARD, NOT ONLY LAID (ENG-W5H, 9-5): every line of the level comes out of the engine itself (onGuide), where and when it is meant', () => {
  const says = (way: Way99, set: Setting, go: (o: ReturnType<typeof open>) => void) => { const o = open(way, set), out: string[] = []; (o.r.e as unknown as { callbacks: { onGuide?: (t: string) => void } }).callbacks.onGuide = (t) => { if (t) out.push(t); }; go(o); return out; };
  const tap = says('one', 'normal', (o) => { o.hold(0); o.hold(1); o.r.stand(o.X + S99.one.lid - 60, L); o.wait(6); }); assert.ok(tap.includes('Tap to put one down. Nothing gets lost.'), JSON.stringify(tap));
  const two = says('two', 'normal', (o) => { o.r.stand(o.X + 440, S99.loft); o.wait(6); }); assert.ok(two.includes("You've only got two hands! Which two?"), JSON.stringify(two));
  const lid = says('pipe', 'normal', (o) => { o.r.stand(o.X + 300, F); o.wait(20); }); assert.ok(lid.includes('What if you lift the lid?'), JSON.stringify(lid));
  const stick = (set: Setting) => says('one', set, (o) => { o.hold(1); o.r.stand(o.X + S99.one.step - 90, F); o.wait(13); }); assert.ok(stick('easy').includes('Flick up, with the stick!')); assert.ok(!stick('normal').includes('Flick up, with the stick!'), 'only on Easy');
});

test('DOT AND FLICKER TALK IN THE PORCH, all four lines: who is not in the picture is not heard (speaker.ts), so he rides on the strap, in every room, both ways up', async () => {
  const { RealPlay } = await import('./realPlay.ts'), { stageLine } = await import('./wayside.ts'), { speakerOn } = await import('./speaker.ts');
  const talk = stageLine(9, 9)!; assert.deepEqual([talk, ...talk.more!].map((q) => q.who), ['Dot', 'Flicker', 'Dot', 'Flicker']);
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const r = new RealPlay('9-9', 1), e = r.e as unknown as { viewCssW: number; viewCssH: number; applyZoom(): void; updateCamera?: unknown; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; guideView(o: object): { w5?: never[]; dotAway?: boolean } };
    delete e.updateCamera; e.viewCssW = w; e.viewCssH = h; e.applyZoom();
    for (const [x, y] of [[r.stage.spawnX, r.stage.spawnY], ...r.stage.checkpoints!.map((c) => [c.x, c.y])]) {
      r.stand(x, y); for (let k = 0; k < 90; k++) r.frame({}); const v = e.guideView({ flags: {} }), c = e.camera;
      assert.ok(!v.dotAway && speakerOn('Flicker', v.w5 ?? [], r.p.x, { x0: c.x, x1: c.x + c.viewportWidth, y0: c.y, y1: c.y + c.viewportHeight }), `${w}: he is not in the picture at ${x}`);
    }
  }
});
test('... AND ON NORMAL TOO, before any chat (the lead, 12-30): each hint goes out as help, which her settings Help and Tips both say and Quiet does not, though it was sent as a tip Tips never said; and it is taken back once it is over', async () => {
  const { engineGuideLine } = await import('./dotLines.ts'), { helpAllows } = await import('./dotGuideHelp.ts');
  const o = open('two', 'normal'), sent: Array<[string, Record<string, unknown> | undefined]> = []; (o.r.e as unknown as { callbacks: { onGuide?: (t: string, ms: number, x?: unknown, g?: Record<string, unknown>) => void } }).callbacks.onGuide = (t, _ms, _x, g) => { sent.push([t, g]); };
  o.r.stand(o.X + 440, S99.loft); o.wait(4); const [text, g] = sent.find((q) => q[0])!; assert.equal(text, "You've only got two hands! Which two?");
  const line = engineGuideLine(text, '9-9', { dot: true, ms: 6000, ...(g as object) })!, plain = engineGuideLine(text, '9-9', { dot: true, ms: 6000 })!;
  assert.deepEqual((['teach', 'reminders', 'quiet'] as const).map((h) => helpAllows(line, h, new Set())), [true, true, false]); assert.equal(helpAllows(plain, 'reminders', new Set()), false, 'as a tip it was never said there');
  o.hold(0); o.hold(1); o.wait(0.5); assert.ok(sent.some(([, q]) => q?.closes === `hoard:${text}`), 'both hands full: it is over');
});
test("SCOUT-W7'S OWN WAY, 12-30: with his back to the sock's hole, 51 px on one side and 38 on the other, a tap takes it out", () => {
  for (const set of ['normal', 'easy'] as const) for (const [off, left] of [[-51, true], [38, false]] as const) {
    const { r, it, X, wait } = open('two', set), k = S99.two.shape, sock = it.things.findIndex((t) => t.kind === 'sock'); Object.assign(it.things[sock], { is: 'in', shape: 0, x: X + k, y: F, free: false, t: -1 });
    r.stand(X + k + off, F); wait(0.2); r.p.facing = left ? -1 : 1; r.frame({ punch: true }); wait(0.2); assert.ok(it.held.includes(sock), `${set}: from ${off}`);
  }
});
test('A ROPE HE HAS LET DOWN never empties his full hands by a hop, wherever he hops from: SCOUT-W7\'s own way, pressed against the wall 3 px from it, every length of flick from 0.07 to 0.37 s, and beside it; only his thumb held up takes it; with a hand free a hop does, as ever; and who hops there in vain is told', () => {
  for (const way of ['three', 'one', 'pipe', 'two'] as const) for (const set of ['normal', 'easy'] as const) {
    const go = (...kinds: string[]) => { const o = open(way, set), rope = o.room.row.ropes![0], v = o.r.stage.vines.find((q) => Math.abs(q.x - rope.x) < 2)!, said: string[] = []; (o.r.e as unknown as { callbacks: { onGuide?: (t: string) => void } }).callbacks.onGuide = (t) => { if (t) said.push(t); };
      o.it.made |= 1; v.off = false; for (const k of kinds) o.hold(o.it.things.findIndex((t) => t.kind === k)); return { ...o, rope, said }; };
    const other = way === 'pipe' ? 'lid' : 'sock', at = `${way} ${set}`;
    for (const kinds of [[other, 'stick'], ...(way === 'pipe' ? [] : [['sock', 'lid']])]) for (const off of [null, -20, -45, -60]) for (let held = 2; held <= 11; held += 3) {
      const o = go(...kinds); o.r.stand(o.rope.x + (off ?? -40), F); if (off === null) o.wait(0.6, { right: true }); const x = o.r.p.x; if (off === null) assert.ok(Math.abs(x - o.rope.x) < 8, `${at}: the wall is ${(x - o.rope.x).toFixed(0)} px from it`);
      for (let n = 0; n < 5; n++) { for (let k = 0; k < 40; k++) o.r.frame({ right: off === null, press: k === 3, jump: k >= 3 && k < 3 + held }); if (o.r.p.y < F - 4) o.r.stand(x, F); }
      assert.equal(o.it.count.thrown, 0, `${at} ${kinds}: from ${off ?? 'the wall'}, his flick held ${(held / 30).toFixed(2)} s`); assert.equal(o.it.held.length, 2);
      if (!kinds.includes('stick') && off !== -60 && off !== -45) assert.ok(o.said.includes(ROPE_SAYS), `${at}: five hops in vain, and nobody says how`); }
    // (his thumb held up, a flick left up or slid up and held; the stick takes him over the ledge first, with both things)
    if (way !== 'pipe') for (const off of [-3, -30]) { const u = go('sock', 'lid'); u.r.stand(u.rope.x + off, F); u.wait(0.2); u.r.frame({ press: true, jump: true }); let k = 0; for (; k < 45 && !u.r.p.climbing; k++) u.r.frame({ jump: true }); assert.ok(u.r.p.climbing, `${at}: held up from ${off}`); assert.ok(k / 30 >= HANDS2.wish - 0.1); }
    const s = go(other, 'stick'); s.r.stand(s.rope.x - 33, F); s.wait(0.2); for (let k = 0; k < 24 && !s.r.p.climbing; k++) s.r.frame({ up: true }); assert.ok(s.r.p.climbing, `${at}: slid up and held`);
    const f = go('lid'); f.r.stand(f.rope.x - 34, F); f.wait(0.2); f.r.frame({ press: true, jump: true }); for (let k = 0; k < 14 && !f.r.p.climbing; k++) f.r.frame({ jump: true }); assert.ok(f.r.p.climbing, `${at}: a hand free, beside it`);
  }
});
test('WHO COMES BACK TO A ROOM FINDS IT WHOLE (the lead, 12-30): after closing the game he stands at its flag, every thing in its first place, and gets out from there; all seven rooms, late, sloppy and wild, on both settings, and nothing in them costs him a heart, a fall or a step back', async () => {
  const { HOARD_PLAYS, hoardCosts } = await import('./direct/hoardCosts.ts'), { RealPlay } = await import('./realPlay.ts'), { setDifficulty } = await import('./difficulty.ts');
  try {
    for (const set of ['normal', 'easy'] as const) { setDifficulty(set); assert.equal(new RealPlay('9-9', 1).stage.checkpoints!.length, 6); for (let k = -1; k < 6; k++) for (const play of HOARD_PLAYS) assert.deepEqual(hoardCosts(new RealPlay('9-9', 1), k, play), [], set); }
    // (planted: the stick of the second room gone from its place)
    setDifficulty('normal'); const r = new RealPlay('9-9', 1), q = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'twoHands') as unknown as HoardsPiece; r.frame({});
    q.rooms[1].it.things[1].x += 50; assert.match(hoardCosts(r, 0, HOARD_PLAYS[0]).join('; '), /the stick of room 2 is not where it was laid/);
  } finally { setDifficulty('normal'); }
});
