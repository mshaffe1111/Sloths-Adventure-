/** 7-1's beats 1 to 7 in gray (ENG-STEPFOOT; direct/openDoorHarness.ts, greatDoor.ts): the first door, and that nobody is stuck, hurt, or past a gate he did not ask. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DOOR, greatDoorFaults, greatDoorLook, newGreatDoorRun, stepGreatDoor } from './greatDoor.ts';
import { breathNow, faceFaults, faceLook, GATE, layFace, newFaceRun, stepFace } from './faceStone.ts';
import { CRACK } from './crackTile.ts';
import { SEVEN as T } from './direct/openDoorHarness.ts';
import { EIGHT } from './direct/crackHarness.ts';
import { overUnasked, playSeven, ROWS, Runner, sevenSim, type SeenSeven } from '../../tools/difficulty/openDoorHand.ts';
import { crackSim } from '../../tools/difficulty/crackHand.ts';

type FrameBox = { x0: number; x1: number; y0: number; y1: number };
const DT = 1 / 30, BOTH = ['normal', 'easy'] as const, F = T.floor;
const boxes = (s: SeenSeven) => { const h = (s.sim.e as unknown as { pieceHost: { frame(b: FrameBox): void } }).pieceHost, out: FrameBox[] = []; h.frame = (b) => { out.push(b); }; return out; };

test('the first door by itself: trodden on it does nothing for a breath, then ONE eye, then the yawn; awake it stays, and trodden on again it blinks', () => {
  const r = newGreatDoorRun(), look = () => greatDoorLook(r);
  for (let k = 0; k < 300; k++) assert.equal(stepGreatDoor(r, DT, false, 2), null, 'nobody trod on it');
  assert.equal(stepGreatDoor(r, DT, true, 2), 'trod');
  for (let k = 1; k < 60; k++) { assert.equal(stepGreatDoor(r, DT, k < 20, 2), null); assert.deepEqual([look().near, look().far, look().mouth], [0, 0, 0], 'nothing happens'); }
  assert.ok(look().toe === 1, 'but the toe has given');
  assert.equal(stepGreatDoor(r, DT, false, 2), 'eye');
  let one = false;
  while (r.phase === 'eye') { stepGreatDoor(r, DT, false, 2); if (r.phase === 'eye') { assert.ok(look().far === 0 && look().mouth === 0); one ||= look().near === 1; } }
  assert.ok(one, 'one eye, wide open, the mouth shut');
  while (r.phase === 'yawn') stepGreatDoor(r, DT, false, 2);
  for (let k = 0; k < 900; k++) stepGreatDoor(r, DT, false, 2);
  assert.deepEqual([r.phase, look().mouth, look().near], ['awake', 1, 1], 'half a minute on it is still awake');
  assert.equal(stepGreatDoor(r, DT, true, 2), 'blink');
  assert.equal(look().near, 0);
  for (let k = 0; k < 10; k++) stepGreatDoor(r, DT, true, 2);
  assert.equal(look().near, 1);
});

test('in the engine: the jaw is a wall till the yawn, the way in after it, whether he went for the petal or only stood there; the view holds him, the petal and the whole face from the first', () => {
  for (const set of BOTH) for (const goes of [true, false]) {
    const s = sevenSim(set), h = new Runner(s, 0, 1), { sim, door } = s, seen = boxes(s), run = door.runs[0];
    assert.ok(h.run(T.one.toe));
    for (let k = 0; k < 20; k++) h.frame({ right: true });
    assert.ok(sim.p.x < T.one.door - DOOR.w / 2, `${set}: he is in the shut mouth`);
    assert.ok(seen.every((b) => b.x0 <= T.one.petal - 20 && b.x1 >= T.one.door + DOOR.w / 2 && b.y0 <= F - DOOR.h), 'petal and face are in the view');
    if (goes) h.run(T.one.petal);
    assert.ok(h.wait(5, () => run.phase === 'eye'));
    assert.ok(Math.abs(door.log.find((q) => q.what === 'eye')!.t - door.log[0].t - breathNow(set === 'easy')) < 0.1, 'a breath, and not less');
    const n = seen.length;
    assert.ok(h.wait(4, () => run.phase === 'awake'));
    assert.ok(seen.length > n && seen.slice(n).every((b) => b.x0 < sim.p.x && b.x1 >= T.one.door + DOOR.w / 2), 'he and its eye in one view');
    assert.ok(h.run(T.one.door + 200, 5), `${set}: not through its mouth (x ${Math.round(sim.p.x)})`);
    const m = seen.length;
    h.wait(1);
    assert.equal(seen.length, m, 'through it, the view is his again');
    assert.equal(h.hurt, 0);
  }
});

test('nobody misses the eye: run off while it says nothing, it waits for him to be by it', () => {
  const s = sevenSim('normal'), h = new Runner(s, 0, 1), run = s.door.runs[0];
  h.run(T.one.toe);
  h.run(120);
  h.wait(8);
  assert.equal(run.phase, 'breath');
  h.run(T.one.door - DOOR.by + 10);
  h.wait(0.2);
  assert.equal(run.phase, 'eye');
});

test('what a level may not lay, in words: a door with no floor through it, its toe in its wall or too far off to be a doorstep; a stone over a gate that stands out past it', () => {
  const floors = [{ x0: 0, x1: 2000, y: 900 }], ok = { x: 790, floor: 900, toe: 610 };
  assert.deepEqual(greatDoorFaults(ok, floors), []);
  for (const [bad, say] of [[{ ...ok, floor: 800 }, /no floor laid/], [{ ...ok, toe: 640 }, /lies in its wall/], [{ ...ok, toe: 400 }, /no doorstep/]] as const) assert.match(greatDoorFaults(bad, floors).join('; '), say);
  const face = { x: 400, floor: 900, rise: 174, answer: { x: 800, floor: 900, gate: 200 } }, half = GATE.w / 2, over = (wide: number, roof?: true) => faceFaults(face, [...floors, { x0: 800 - wide, x1: 800 + wide, y: 300, thin: 400, ...(roof ? { roof } : {}) }], 1400);
  assert.deepEqual(over(half), []);
  assert.deepEqual(over(half + 200, true), []);
  assert.match(over(half + 8).join('; '), /stands out past it/);
});

test('the seven are played to the end by every hand on both settings, each gate with time to spare, and nobody is hurt', () => {
  for (const set of BOTH) for (const who of ['sure', 'ordinary', 'child'] as const) for (const seed of [1, 2, 3, 4]) {
    const q = playSeven(set, who, seed), say = `${set}, ${who} ${seed}`;
    assert.ok(q.done && q.hurt === 0, `${say}: ends at ${q.at}`);
    for (const [gate, left] of Object.entries(q.spare)) assert.ok(left > 1, `${say}: ${left.toFixed(1)} s to spare at gate ${gate}`);
  }
});

test('no gate is passed unasked: not over it, not up behind the stone over it, by any run, flick or leaf, on either setting (beat 8\'s gate too)', () => {
  for (const set of BOTH) {
    const s = sevenSim(set), at = (name: string, ...a: Parameters<typeof overUnasked> extends [unknown, ...infer R] ? R : never) => { const q = overUnasked(s, ...a); assert.deepEqual(q.over, [], `${set}, ${name}, ${q.tries} tries`); assert.ok(q.tries - q.asked > 100); };
    at('gate 2', F, [{ x0: 1272, x1: 1296, up: 58 }, { x0: 1412, x1: 1440, up: 58 }], T.two.gate + 60, 12, 4);
    at('gate 5', F, [{ x0: 3245, x1: 3275, up: 56 }, { x0: 3500, x1: 3560, up: 0 }], T.five.gate + 60, 15, 4);
    at('the near gate of 6', F, [{ x0: 4026, x1: 4070, up: T.up }, { x0: 4180, x1: 4250, up: 0 }], T.six.nearGate + 60, 14, 4);
    at('the far gate of 6', F, [{ x0: 4625, x1: 4655, up: 56 }], T.six.farGate + 60, 10, 4);
    at('gate 7', F, [{ x0: 5300, x1: 5400, up: 0 }], T.seven.gate + 60, 20, 4);
    const q = overUnasked(crackSim(set), EIGHT.floor - 7 * EIGHT.step, [{ x0: 860, x1: 980, up: 0 }], EIGHT.gate + 60, 20, 4);
    assert.deepEqual(q.over, [], `${set}, beat 8's gate`);
  }
});

test('nobody is ever stuck: out of the hollow, the shaft, the pit with the face, and from between the two gates, on both settings', () => {
  for (const set of BOTH) {
    const s = sevenSim(set), h = new Runner(s, 0, 1), { sim } = s, up = () => sim.p.grounded && sim.p.y <= F + 1;
    // 3: stood on till it falls: down a step, and out by either side
    for (const d of [-1, 1]) {
      s.crack.respawn?.((sim.e as unknown as { pieceHost: never }).pieceHost);
      sim.stand(1820, F); h.wait(CRACK.hold + 1.2);
      assert.ok(sim.p.y > F + 10 && sim.p.y < F + 44, `${set}: he went down ${sim.p.y - F} px`);
      assert.ok(h.run(1820 + d * 130, 5) && up(), `${set}: out of the hollow, ${d}`);
    }
    // 4: down the shaft, back along its floor, up its ledge and through the thin road
    for (const k of [0, 1, 3]) {
      const x = (T.four.tiles[k] + T.four.tiles[k + 1]) / 2;
      sim.stand(x, F); h.wait(CRACK.hold + 1.5);
      assert.ok(sim.p.y > F + 100, `${set}: tile ${k + 1} did not take him down`);
      assert.ok(h.run(T.four.back + 60, 8));
      const at = (y: number) => sim.platforms.find((q) => !q.broken && Math.abs(q.y - y) < 1 && T.four.back + 50 >= q.x && T.four.back + 50 <= q.x + q.width)!;
      assert.ok((h.hop(at(F + T.four.deep - T.four.ledge)) || up() /* (on Easy one double flick takes him all the way) */) && h.hop(at(F)) && up(), `${set}: not up out of the shaft (${Math.round(sim.p.x)}, ${Math.round(F - sim.p.y)})`);
    }
    // 7: down with the tile, out by either side
    sim.stand((T.seven.crack[0] + T.seven.crack[1]) / 2, F); h.wait(CRACK.hold + 1.5);
    assert.ok(sim.p.y > F + 100);
    for (const d of [-1, 1]) { sim.stand((T.seven.crack[0] + T.seven.crack[1]) / 2, F + T.seven.deep - CRACK.h); assert.ok(h.run((d < 0 ? T.seven.crack[0] : T.seven.crack[1]) + d * 60, 6) && up(), `${set}: out of the pit, ${d} (${Math.round(sim.p.x)}, ${Math.round(F - sim.p.y)})`); }
    // 6: both gates shut on him: up the step, and over the low stone back to the faces
    s.face.respawn((sim.e as unknown as { pieceHost: never }).pieceHost);
    sim.stand(T.six.nearGate + 60, F);
    assert.ok(h.hop(sim.platforms.find((q) => q.x === T.six.out[0] && q.y === F - 100)!), `${set}: not on to the step`);
    let out = 0, n = 0;
    for (let again = 6; again <= 20; again += 2) { sim.stand(T.six.out[0] + 20, F - 100); n++; for (let k = 0; k < 90 && sim.p.x > T.six.nearGate - 40; k++) h.frame({ left: true, jump: true, press: k === 0 || k === again }); if (sim.p.x <= T.six.nearGate - 40) out++; }
    assert.ok(out >= n - 2, `${set}: ${out} of ${n} plain double flicks take him back out`);
    assert.equal(h.hurt, 0);
  }
});

test('beat 7: hopped over, the tile has pressed nothing and the gate stays shut; he goes back, it takes him down on the face, and the gate opens for good', () => {
  for (const set of BOTH) {
    const s = sevenSim(set), h = new Runner(s, 0, 1), { sim } = s, run = s.face.runs[ROWS.seven];
    sim.stand(T.seven.crack[1] + 40, F); h.wait(4);
    assert.equal(run.up, 0);
    h.run((T.seven.crack[0] + T.seven.crack[1]) / 2);
    assert.ok(h.wait(8, () => run.phase === 'rest'), `${set}: the gate did not open`);
    h.wait(12);
    assert.ok(run.up >= GATE.fits, `${set}: it shut again`);
    assert.ok(h.run(T.seven.crack[1] + 60, 6) && h.run(T.exit - 60, 6));
  }
});

test('a gate with a rest of its own: it opens as every gate does, stands so long and no longer, and the light goes out with it; Easy never the shorter', () => {
  const row = (rest?: { normal: number; easy: number }) => ({ x: 400, floor: 900, rise: 174, answer: { x: 800, floor: 900, gate: 200, ...(rest ? { rest } : {}) } }), floors = [{ x0: 0, x1: 2000, y: 900 }];
  const shut = (rest: { normal: number; easy: number } | undefined, easy: boolean) => {
    let id = 1;
    const l = layFace(row(rest), (p) => ({ ...p, id: id++ }), undefined, easy), r = newFaceRun();
    let t = 0, opened = NaN, lit = NaN;
    for (stepFace(l, r, DT, true, false, breathNow(easy)); t < 20; t += DT) {
      stepFace(l, r, DT, false, false, breathNow(easy));
      if (r.phase === 'rest' && Number.isNaN(opened)) opened = t;
      if (!Number.isNaN(opened)) { if (Number.isNaN(lit) && faceLook(r, l.gate).light <= 0.01) lit = t; if (r.up < GATE.fits) return { open: opened, stood: t - opened, lit: lit - opened }; }
    }
    throw new Error('it never shut');
  };
  for (const easy of [false, true]) {
    const rest = { normal: 1.2, easy: 1.9 }, was = shut(undefined, easy), now = shut(rest, easy), want = GATE.rest[easy ? 'easy' : 'normal'] - rest[easy ? 'easy' : 'normal'];
    assert.ok(Math.abs(was.open - now.open) < 0.01, 'it opens as late as any');
    assert.ok(Math.abs(was.stood - now.stood - want) < 0.07, `${easy ? 'Easy' : 'Normal'}: shorter by ${(was.stood - now.stood).toFixed(2)} s, not ${want.toFixed(2)}`);
    assert.ok(Math.abs(now.lit - now.stood) < 0.1, 'its light is out as he no longer fits');
  }
  assert.deepEqual(faceFaults(row({ normal: 1.2, easy: 1.2 }), floors, 1400), []);
  for (const bad of [{ normal: 1.2, easy: 1.1 }, { normal: 0.1, easy: 2 }]) assert.match(faceFaults(row(bad), floors, 1400).join('; '), /Easy never the shorter/);
  assert.match(faceFaults({ x: 400, floor: 900, rise: 100, answer: { x: 700, floor: 900, rest: { normal: 1, easy: 2 } } }, floors, 1400).join('; '), /only a gate/);
});
