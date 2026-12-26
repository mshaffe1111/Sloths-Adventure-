/** The cracked tile and the gate that answers late (ENG-STEPFOOT; crackTile.ts, faceStone.ts GATE), and 7-1's two hardest beats laid in gray on them (direct/crackHarness.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CRACK, crackFaults, nearness, newCrackRun, stepCrack, waveFaults, type CrackRow } from './crackTile.ts';
import { sound } from './audio.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { CrackPiece } from './pieces/crackPiece.ts';
import { FACE, GATE, faceLook, newFaceRun, stepFace } from './faceStone.ts';
import { roofHold, ROOF_HEAD } from './roofHold.ts';
import { CLEAR, wholeBox, wholeFaults } from './pieces/wholePiece.ts';
import { crackWaveLayout, EIGHT, NINE, WAVE, WAVE_CRACK_TOY } from './direct/crackHarness.ts';
import { GameEngine } from './engine.ts';
import type { Setting } from './direct/lay.ts';
import type { Platform } from './types.ts';
import { crackSim, fastEight, floorAt, Hand, nineFloors, playEight, playNine, runNine, type Seen } from '../../tools/difficulty/crackHand.ts';

const DT = 1 / 30, BOTH = ['normal', 'easy'] as const, near = (a: number, b: number, by: number, say: string) => assert.ok(Math.abs(a - b) <= by, `${say}: ${a.toFixed(2)}, not ${b}`);
const Y = EIGHT.floor - 7 * EIGHT.step, X = (x: number) => NINE.x + x, KEYS = ['T1', 'T2', 'T3', 'T4'] as const;
const plat = (s: Seen, id: number) => s.sim.platforms.find((q) => q.id === id)!;

test('a tile: it goes CRACK.hold s after his first foot whether he stays or steps back, falls whole, lies there CRACK.h thick, and never grows back by itself', () => {
  for (const set of BOTH) for (const stays of [true, false]) {
    const s = crackSim(set), h = new Hand(s, 0, 1), { sim, crack } = s, row = crack.rows[0], tile = plat(s, row.tile), slab = plat(s, row.slab), E = EIGHT;
    sim.stand(E.tile.x0 - 30, tile.y);
    while (h.on() !== tile.id) h.frame({ right: true });
    const trod = sim.t;
    if (!stays) h.walk(E.tile.x0 - 40, 10, 3); 
    while (!tile.broken) h.frame({});
    near(sim.t - trod, CRACK.hold, 0.07, 'it held');
    assert.equal(slab.broken, true, 'nothing lies below yet');
    while (crack.runs[0].phase !== 'down') h.frame({});
    assert.ok(sim.t - trod < CRACK.hold + 0.8, 'down inside a second');
    assert.deepEqual([slab.broken, slab.y, slab.type], [false, E.floor - CRACK.h, 'solid']);
    assert.equal(h.hurt, 0);
    if (!stays) assert.equal(sim.p.y, tile.y, 'he stepped back and stands where he was');
    h.walk(stays ? sim.p.x : E.tile.x0 - 60, 20, 2);
    h.wait(45);
    assert.equal(tile.broken, true, 'gone for good, in view or out of it');
    assert.deepEqual(crack.log.filter((l) => l.row === 0).map((l) => l.what), ['trod', 'falls', 'lands']);
  }
});

test('who stands under a falling tile is lifted on to it, never hurt; whole again at the flag and at a put-back', () => {
  const s = crackSim('normal'), h = new Hand(s, 0, 1), { sim, crack } = s, row = crack.rows[0], tile = plat(s, row.tile), slab = plat(s, row.slab), E = EIGHT;
  sim.stand(E.tile.x0 + 60, E.floor);
  h.wait(0.3);
  tile.fragileTimer = 0.1;
  h.wait(1.2);
  assert.equal(crack.runs[0].phase, 'down');
  assert.deepEqual([h.on(), sim.p.y, h.hurt], [slab.id, slab.y, 0]);
  h.walk(E.flag, 20);
  h.wait(0.1);
  assert.deepEqual([tile.broken, slab.broken], [false, true], 'whole at the flag');
  h.wait(1);
  assert.equal(crack.runs[0].phase, 'whole');
  tile.fragileTimer = 0.1;
  h.wait(1.2);
  if (crack.runs[0].phase === 'down') assert.fail('he stands at the flag: it goes home as soon as it lands');
  // (a put-back, wherever the piece had it)
  sim.stand(E.tile.x0 + 60, E.floor);
  tile.fragileTimer = 0.1;
  h.wait(1.2);
  assert.equal(slab.broken, false);
  (sim.e as unknown as { crumbledWhole(): void }).crumbledWhole();
  h.wait(0.1);
  assert.deepEqual([tile.broken, slab.broken, crack.runs[0].phase], [false, true, 'back']);
});

test('the rule by itself: gone and made whole at any moment, one step sets it right', () => {
  const l = { y: 100, rest: 400 }, r = newCrackRun(l);
  assert.equal(stepCrack(l, r, DT, true, false), 'falls');
  assert.equal(stepCrack(l, r, DT, false, false), 'home');
  assert.equal(stepCrack(l, r, DT, true, false), 'falls');
  let n = 0;
  while (stepCrack(l, r, DT, true, false) !== 'lands') assert.ok(++n < 40);
  assert.equal(r.y, l.rest);
  for (let k = 0; k < 900; k++) assert.equal(stepCrack(l, r, DT, true, false), null);
  assert.equal(stepCrack(l, r, DT, true, true), 'home');
});

test('what a level may not lay, in words', () => {
  const floors = [{ x0: 0, x1: 500, y: 800 }, { x0: 0, x1: 100, y: 600, thin: 24 }], c = { x0: 200, x1: 300, y: 500, lands: 800 };
  assert.deepEqual(crackFaults(c, floors), []);
  assert.match(crackFaults({ ...c, x0: 50 }, floors).join(), /in the way of its fall/);
  assert.match(crackFaults({ ...c, x1: 600 }, floors).join(), /no floor laid/);
  assert.match(crackFaults({ ...c, y: 740 }, floors).join(), /no room for him/);
  assert.match(crackFaults({ ...c, hold: 0.3 }, floors).join(), /a trap/);
  assert.match(crackFaults({ ...c, x1: 230 }, floors).join(), /no footing/);
  assert.deepEqual(wholeFaults({ x0: 0, x1: 620, y0: 200, y1: 870 }, 1000), []);
  assert.equal(wholeFaults({ x0: 0, x1: 900, y0: 200, y1: 870 }).length, 1);
  assert.match(wholeFaults({ x0: 0, x1: 620, y0: 90, y1: 760 }).join(), /under the progress bar upright/);
  assert.match(wholeFaults({ x0: 0, x1: 620, y0: 200, y1: 870 }, 700).join(), /under the progress bar sideways/);
});

test('a gate: opens a breath after its face hears him, he fits under it for 3.4 s more (Easy 4.3), it sags and drops; a weight holds it open for good, and opens it even as it sags', () => {
  for (const [breath, rest, fits] of [[2, GATE.rest.normal, 5.8], [2.5, GATE.rest.easy, 7.2]] as const) {
    const l = { rise: 174, gate: { h: 200, rest } };
    let r = newFaceRun(), t = 0, opened = NaN, shut = NaN;
    for (; t < 12; t += DT) { stepFace(l, r, DT, t < 0.2, false, breath); if (Number.isNaN(opened) && r.up >= GATE.fits) opened = t; if (!Number.isNaN(opened) && Number.isNaN(shut) && r.up < GATE.fits) shut = t; }
    near(opened, breath + GATE.opens * (GATE.fits / l.rise), 0.12, 'he fits from');
    near(shut, fits, 0.15, 'he fits to');
    assert.deepEqual([r.phase, r.up], ['shut', 0]);
    // the weight: from the start, and laid on it at every moment of the gate's round
    for (let at = 0; at < 9; at += 0.31) {
      r = newFaceRun();
      for (t = 0; t < 30; t += DT) { stepFace(l, r, DT, t < 0.2, false, breath, false, t >= at); if (t > at + breath + 1.2) assert.equal(r.up, l.rise, `the weight at ${at.toFixed(1)} s: not open at ${t.toFixed(1)}`); }
    }
  }
  // (a lift is as it was: no gate, no weight)
  const r = newFaceRun();
  let top = 0;
  for (let t = 0; t < 12; t += DT) { stepFace({ rise: 230 }, r, DT, t < 0.2, false, 2); top = Math.max(top, r.up); }
  assert.deepEqual([top, r.phase], [230, 'shut']);
  assert.equal(FACE.rest, 2);
});

test('the light runs back: whole as the gate stands open, out evenly from the gate to the face, gone as he no longer fits; a weight keeps it; asked again it is lit from the face, and the gate opens as it arrives', () => {
  for (const [breath, rest, from, to] of [[2, GATE.rest.normal, 2.4, 5.8], [2.5, GATE.rest.easy, 2.9, 7.2]] as const) {
    const l = { rise: 174, gate: { h: 200, rest } };
    let r = newFaceRun();
    for (let t = 0; t < 9; t += DT) {
      stepFace(l, r, DT, t < 0.2, false, breath);
      const light = faceLook(r, l.gate).light;
      if (t > from + 0.1 && t < to) near(light, 1 - (t - from) / (to - from), 0.03, `the light at ${t.toFixed(1)} s`);
      if (t > to + 0.1) assert.equal(light, 0, `dark at ${t.toFixed(1)} s`);
      if (light > 0.02 && t > from) assert.ok(r.up >= GATE.fits - 8, `lit at ${t.toFixed(1)} s and he does not fit`);
    }
    r = newFaceRun();
    for (let t = 0; t < 30; t += DT) { stepFace(l, r, DT, false, false, breath, false, true); if (t > from + 0.1) assert.equal(faceLook(r, l.gate).light, 1, 'a tile on the face'); }
    // asked again at every moment from the gate's opening on: heard at once, open a breath later whatever it did meanwhile, and a round like the first after it
    for (let at = from + 0.2; at < to + 0.4; at += 0.23) {
      r = newFaceRun();
      let heard = 0, opens = 0;
      for (let t = 0; t < at + breath + 0.6; t += DT) {
        const ev = stepFace(l, r, DT, t < 0.2 || (t >= at && t < at + 0.2), false, breath), light = faceLook(r, l.gate).light;
        if (ev === 'heard') heard++;
        if (ev === 'move') opens++;
        if (t > at + 0.1 && t < at + breath - 0.1) near(light, (t - at) / breath, 0.05, `asked again at ${at.toFixed(1)}, the light at ${t.toFixed(1)} s`);
      }
      assert.deepEqual([heard, opens, r.up], [2, 2, l.rise], `asked again at ${at.toFixed(1)}`);
    }
  }
  // (a lift's light is as it was)
  const r = newFaceRun(); r.phase = 'rest'; r.t = 1;
  assert.equal(faceLook(r).light, 1);
});

test('the room stands clear of the progress bar: under it upright, to its right sideways, and asks the view for no more than it can give', () => {
  const room = { x0: 1700, x1: 2320, y0: 200, y1: 870 };
  assert.deepEqual(wholeBox(room, { w: 708, h: 1532 }), room, 'the engine keeps a framed box under the HUD band');
  const v = { w: 1928, h: 891 }, b = wholeBox(room, v), wide = v.w, left = b.x0 - 44;
  near((room.x0 - left) / wide, CLEAR.across, 0.001, 'its left edge across the view');
  assert.ok((room.x1 - left) / wide < 0.94, 'and it ends before the menu leaf');
  assert.ok(b.x1 - b.x0 + 80 + 8 <= wide + 0.01, 'no wider a view than there is');
  assert.deepEqual(wholeBox(room, { w: 1168, h: 540 }), room, 'not while the view is still too narrow');
});

test('in the engine, sideways, the room comes to stand to the bar\'s right, and upright under it', () => {
  for (const [w, h] of [[844, 390], [390, 844]] as const) {
    const s = crackSim('normal'), { sim } = s, e = sim.e as unknown as { viewCssW: number; viewCssH: number; introT: number; zoom: number; camera: { x: number; y: number }; applyZoom(): void; updateCamera: () => void };
    // (the camera stands still in a headless play: the real one)
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    sim.stand(X(NINE.flag), Y);
    for (let k = 0; k < 240; k++) { e.viewCssW = w; e.viewCssH = h; e.introT = 99; sim.frame({}); e.applyZoom(); }
    const left = (X(0) - e.camera.x) * e.zoom / w, top = (Y - NINE.tall - e.camera.y) * e.zoom;
    if (w > h) near(left, CLEAR.across, 0.02, 'its left edge across the view'); else assert.ok(top > 125, `its roof ${top.toFixed(0)} px down the screen`);
  }
});

test('a gate never comes down on him: it waits over him, and shuts when he is out', () => {
  for (const set of BOTH) {
    const s = crackSim(set), h = new Hand(s, 0, 1), { sim, face } = s, r = face.runs[0], gate = plat(s, face.rows[0].stone), top = Y;
    r.phase = 'rest'; r.up = face.rows[0].rise; r.t = 0;
    h.wait(0.1);
    sim.stand(EIGHT.gate, top);
    h.wait(9);
    assert.ok(gate.y + gate.height <= top - 89, `its foot is ${top - gate.y - gate.height} over the floor, in his head`);
    assert.deepEqual([h.hurt, Math.abs(sim.p.x - EIGHT.gate) < 3], [0, true]);
    h.walk(EIGHT.gate + 90, 10, 3);
    h.wait(1.5);
    assert.equal(r.up, 0, 'shut behind him');
    h.wait(0.2);
    for (let k = 0; k < 60; k++) h.frame({ left: true });
    assert.ok(sim.p.x > EIGHT.gate + EIGHT.step * 0 + 36, 'and shut is shut');
  }
});

test('come up to a shut gate, it opens its eyes, looks at the stone he should ask, and shuts them; it does not open', () => {
  const s = crackSim('normal'), h = new Hand(s, 0, 1), { sim, face } = s, r = face.runs[0];
  sim.stand(EIGHT.gate - 200, Y);
  h.wait(0.3);
  assert.equal(r.peek, 0);
  h.walk(EIGHT.gate - 60, 10, 3);
  assert.ok(r.peek > 0 && r.phase === 'shut');
  h.wait(1.2);
  assert.deepEqual([r.peek, r.phase, r.up], [0, 'shut', 0], 'once, and shut again');
  assert.deepEqual(face.log.map((l) => l.what), ['peek']);
});

test('from his first foot on a tile over a face till its eyes have opened, the view is asked to hold him, the tile and the face; a tile over plain floor asks nothing', () => {
  const s = crackSim('normal'), h = new Hand(s, 0, 1), { sim, crack } = s, E = EIGHT, tile = plat(s, crack.rows[0].tile);
  sim.stand(E.tile.x0 - 30, tile.y);
  h.wait(0.2);
  const host = (sim.e as unknown as { pieceHost: { frame(b: object): void } }).pieceHost, asked: Array<{ x0: number; x1: number; y0: number; y1: number }> = [], real = host.frame;
  host.frame = (b) => { asked.push(b as never); real(b as never); };
  while (h.on() !== tile.id) h.frame({ right: true });
  h.walk(E.tile.x0 - 40, 10, 3);
  while (crack.runs[0].phase !== 'down') { const n = asked.length; h.frame({}); if (asked.length === n) assert.fail(`nothing asked, ${crack.runs[0].phase}`); }
  h.wait(CRACK.seen - 0.1);
  const b = asked.at(-1)!;
  assert.ok(b.x0 < sim.p.x && b.x1 > E.tile.x1 && b.y0 < tile.y - 80 && b.y1 >= E.floor + FACE.h, JSON.stringify(b));
  h.wait(0.3);
  const n = asked.length;
  h.wait(1);
  assert.equal(asked.length, n, 'and then it lets go');
});

test('beat 8: whoever asks with his own foot and runs finds it shut; the tile dropped on the face opens it for good; nobody is hurt', () => {
  for (const set of BOTH) for (const who of ['sure', 'child'] as const) for (const seed of [1, 2, 3]) {
    if (who === 'sure') for (const ks of [[1, 2, 3, 4, 5, 6], [2, 4, 6], [1, 3, 5]]) { const late = fastEight(set, ks, seed); assert.ok(Number.isNaN(late) || late > 1, `${set}: the quickest runner by ledges ${ks}: ${late.toFixed(1)} s late`); }
    const q = playEight(set, who, seed);
    assert.ok(q.late > 0, `${set}, ${who} ${seed}: ${q.late.toFixed(1)} s late`);
    assert.deepEqual([q.through, q.hurt], [true, 0], `${set}, ${who} ${seed}`);
  }
});

test('beat 9: the one order goes out, on both settings, for every hand; asking with his own foot and running round does not', () => {
  for (const set of BOTH) {
    for (const who of ['sure', 'ordinary', 'child'] as const) for (const seed of [1, 2]) { const q = playNine(set, who, seed); assert.ok(q.out && !q.hurt, `${set}, ${who} ${seed}: ${q.at}`); }
    for (const which of ['A', 'B'] as const) { const late = runNine(set, 'sure', 1, which); assert.ok(late > 1, `${set}: ${late.toFixed(1)} s late at gate ${which}`); }
  }
});

/** the room with these tiles fallen, the others whole, the gates shut but for a weight */
function lay(s: Seen, gone: readonly number[]) {
  KEYS.forEach((_, k) => {
    const l = s.crack.rows[k + 1], tile = plat(s, l.tile), slab = plat(s, l.slab), on = gone.includes(k);
    tile.broken = on; tile.fragileTimer = undefined; tile.regrowAt = undefined; slab.broken = !on;
    Object.assign(s.crack.runs[k + 1], { phase: on ? 'down' : 'whole', t: 9, y: on ? l.rest : l.y, v: 0 });
  });
  for (const i of [1, 2]) Object.assign(s.face.runs[i], { phase: gone.includes(i === 1 ? 1 : 3) ? 'rest' : 'shut', t: 0, up: gone.includes(i === 1 ? 1 : 3) ? s.face.rows[i].rise : 0 });
}

test('beat 9: from every floor, whatever has fallen, he can get back to the flag, and there the room is as it was: nobody is ever stuck (the model\'s 25 states and more)', () => {
  const s = crackSim('normal'), f = nineFloors(s.sim), from: Array<[string, number, number, (g: readonly number[]) => boolean]> = [
    ['the flag\'s floor', 120, 0, () => true], ['the middle road', 318, NINE.mid, () => true], ['the upper road', 152, NINE.high, () => true],
    // (behind gate A he only ever is with a weight on A)
    ['behind gate A', 490, NINE.mid, (g) => g.includes(1)], ['the under-room', 560, 0, () => true],
  ];
  let n = 0;
  for (let m = 0; m < 16; m++) {
    const gone = [0, 1, 2, 3].filter((k) => m & (1 << k));
    for (const [name, x, up, ok] of from) {
      if (!ok(gone)) continue;
      n++;
      lay(s, gone);
      const h = new Hand(s, 0, 1), { sim } = s, t0 = sim.t, say = `${name}, fallen ${gone.map((k) => KEYS[k]).join(' ') || 'none'}`;
      sim.stand(X(x), Y - up);
      // down by the left, on to the flag's floor; from behind the gate too, or down T4's hole and round
      while (sim.t - t0 < 30 && !(sim.p.grounded && Math.abs(sim.p.y - Y) < 24 && sim.p.x < X(280)) && !(sim.p.y > Y - 30 && sim.p.x > X(300))) h.frame({ [up === NINE.high ? 'right' : 'left']: true });
      if (sim.p.x > X(290)) assert.ok(h.round(), `${say}: no way round (${Math.round(sim.p.x - NINE.x)}, ${Math.round(Y - sim.p.y)} up)`);
      else assert.ok(h.walk(X(NINE.flag), 14, 10), `${say}: not to the flag`);
      h.wait(CRACK.hold + 1);
      h.wait(8);
      for (let k = 1; k <= 4; k++) assert.deepEqual([!!plat(s, s.crack.rows[k].tile).broken, !!plat(s, s.crack.rows[k].slab).broken], [false, true], `${say}: ${KEYS[k - 1]} is not whole at the flag`);
      for (const i of [1, 2]) assert.equal(s.face.runs[i].up, 0, `${say}: gate ${i === 1 ? 'A' : 'B'} still stands open`);
      assert.equal(h.hurt, 0);
    }
  }
  assert.ok(n >= 70 && !!f.S, `${n} places`);
});

test('beat 9: HEIGHT holds him: no way up a rise with its tile gone, from the floor or a fallen tile, by late jumps, leaf or lip, on either setting', () => {
  for (const set of BOTH as readonly Setting[]) {
    const s = crackSim(set), { sim } = s, f = nineFloors(sim), over = (y: number) => sim.p.grounded && sim.p.y <= y + 1;
    const rises: Array<[string, readonly number[], number, number, number, number]> = [
      ['the flag\'s floor to the middle road', [0], 185, 276, f.S.y - CRACK.h, f.D.y], ['the under-room to the middle road', [0, 1, 3], 345, 595, f.S.y - CRACK.h, f.D.y], ['the middle road to the upper', [2], 285, 335, f.D.y, f.W.y],
    ];
    for (const [name, gone, x0, x1, y, goal] of rises) for (let x = x0; x <= x1; x += (x1 - x0) / 5) for (const d of [-1, 0, 1]) for (const turn of [0, 10]) for (let again = 7; again < 24; again += 2) {
      lay(s, gone);
      sim.stand(X(x), y);
      for (let k = 0; k < 60; k++) {
        const to = turn && k > turn ? -d : d;
        sim.frame({ ...(to < 0 ? { left: true } : to > 0 ? { right: true } : {}), jump: true, press: k === 0 || k === again });
        assert.ok(!over(goal), `${set}, ${name}: up from ${Math.round(x)}, toward ${d}, turned at ${turn}, again at ${again}`);
        if (sim.p.grounded && k > 8) break;
      }
    }
  }
});

test('a roof is stone from below: his drawn head stops at it, its end is a wall in the air, and its top and what lies under it are as any block\'s', () => {
  const roof = { x: 100, y: 0, width: 300, height: 100 } as Platform, p = { x: 200, y: 250, vx: 0, vy: -900, grounded: false };
  const step = (dt = DT) => { const x0 = p.x, y0 = p.y; p.x += p.vx * dt; p.y += p.vy * dt; return roofHold(p, [roof], x0, y0); };
  for (let k = 0; k < 12; k++) { step(); assert.ok(p.y >= 100 + ROOF_HEAD - 0.01, `feet at ${p.y}`); }
  assert.deepEqual([p.y, p.vy], [100 + ROOF_HEAD, 0]);
  Object.assign(p, { x: 60, y: 120, vx: 600, vy: 0 });
  for (let k = 0; k < 6; k++) step();
  assert.deepEqual([p.x, p.vx], [100 - 19, 0]);
  Object.assign(p, { x: 200, y: 0, vx: 200, vy: 0, grounded: true });
  assert.equal(step(), false, 'he stands on it');
  // (in the room: he does not go up through it, however he jumps on the upper road)
  const s = crackSim('easy'), { sim } = s;
  for (let again = 5; again < 20; again += 3) { sim.stand(X(60), Y - NINE.high); for (let k = 0; k < 50; k++) { sim.frame({ jump: true, press: k === 0 || k === again }); assert.ok(sim.p.y - ROOF_HEAD >= Y - NINE.tall - 1, `his head ${Math.round(Y - NINE.tall - sim.p.y + ROOF_HEAD)} px in the roof`); } }
});

/** the loose road: ten tiles, the first one's fall sets off the rest */
function road(set: Setting) {
  const sim = chairToy(WAVE_CRACK_TOY, crackWaveLayout, set), crack = (sim.e.pieces as unknown as CrackPiece[]).find((q) => q.kind === 'crack')!, s = { sim, crack } as unknown as Seen, W = WAVE, on = W.road + W.tile * W.count;
  const heard: Array<{ t: number; fx: string; db: number; pan: number }> = [], was = sound.playFar;
  sound.playFar = (fx, db, pan) => { heard.push({ t: sim.t, fx, db, pan }); };
  return { sim, crack, s, h: new Hand(s, 0, 1), on, heard, done: () => { sound.playFar = was; }, fell: () => crack.log.filter((l) => l.what === 'falls') };
}
const lateOf = (k: number, set: Setting) => (k * WAVE.tile) / WAVE.pace[set];

test('a wave: his foot on the first, and it goes after its hold; then each of the others in its turn, trodden on or not, whether he stands off or runs over; whole again at the flag, all of it, and it waits for his foot again', () => {
  for (const set of BOTH) {
    const r = road(set), { sim, crack, h, fell } = r;
    try {
      sim.stand(WAVE.road - 40, WAVE.floor); h.wait(4);
      assert.equal(fell().length, 0, 'nothing goes by itself');
      // (a foot on the first, and back)
      while (h.on() !== crack.rows[0].tile) h.frame({ right: true });
      const trod = sim.t; h.walk(WAVE.road - 60, 12, 3); h.wait(6);
      near(fell()[0].t - trod, CRACK.hold, 0.07, 'the first');
      assert.deepEqual(fell().map((l) => l.row), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (const l of fell()) near(l.t - fell()[0].t, lateOf(l.row, set), 0.05, `${set}, tile ${l.row}`);
      assert.ok(crack.rows.every((l) => plat(r.s, l.tile).broken && !plat(r.s, l.slab).broken), 'all of them lie below');
      h.walk(WAVE.flag, 12, 6); h.wait(0.3);
      assert.ok(crack.rows.every((l) => !plat(r.s, l.tile).broken && plat(r.s, l.slab).broken), 'whole again');
      const n = fell().length; h.wait(8);
      assert.equal(fell().length, n, 'and it waits');
      // (over it again: made whole as the wave is on its way, it is over)
      while (h.on() !== crack.rows[0].tile) h.frame({ right: true });
      h.walk(WAVE.road - 60, 12, 3);
      while (fell().length < n + 4) h.frame({});
      crack.respawn((sim.e as unknown as { pieceHost: never }).pieceHost); h.wait(6);
      assert.equal(fell().length, n + 4, 'a put-back ends it');
    } finally { r.done(); }
  }
});

test('he who runs is over it with every tile gone behind him, none under him; who stands still on any of them goes down with it, unhurt, and the gully leads back to the flag', () => {
  for (const set of BOTH) {
    const r = road(set), { sim, h, on } = r;
    try {
      sim.stand(WAVE.road - 200, WAVE.floor);
      while (sim.p.x < on + 60 && sim.p.y < WAVE.floor + 4) h.frame({ right: true });
      assert.ok(sim.p.x >= on + 60 && h.hurt === 0, `${set}: he is over, at x ${Math.round(sim.p.x)}`);
      h.wait(2); assert.equal(r.fell().length, WAVE.count);
    } finally { r.done(); }
    for (const k of [1, 5, 9]) {
      const q = road(set);
      try {
        q.sim.stand(WAVE.road - 200, WAVE.floor);
        while (q.sim.p.x < WAVE.road + WAVE.tile * k + 60) q.h.frame({ right: true });
        const t0 = q.sim.t; while (q.sim.p.y < WAVE.floor + 40 && q.sim.t < t0 + 3) q.h.frame({});
        assert.ok(q.sim.t - t0 <= CRACK.hold + 0.4, `${set}, tile ${k}: it held him ${(q.sim.t - t0).toFixed(2)} s`);
        q.h.wait(1); assert.equal(q.h.hurt, 0);
        q.h.walk(120, 14, 12); assert.ok(q.sim.p.x < WAVE.road - 200, 'back under the road');
      } finally { q.done(); }
    }
  }
});

test('he hears it come: each tile louder than the one before as it gains on him, and from behind; where he stands and waits it comes right up to him', () => {
  for (const set of BOTH) {
    const r = road(set), { sim, h, on, heard } = r;
    try {
      sim.stand(WAVE.road - 200, WAVE.floor);
      while (sim.p.x < on - 10) h.frame({ right: true });
      const c = heard.filter((q) => q.fx === 'crumble');
      assert.ok(c.length >= 7, `${c.length} heard on the way`);
      for (let i = 1; i < c.length; i++) assert.ok(c[i].db > c[i - 1].db + (set === 'easy' ? 0.1 : 0.5) && c[i].pan < -0.4, `${set}: ${c.map((q) => `${q.db.toFixed(1)}/${q.pan.toFixed(1)}`).join(' ')}`);
    } finally { r.done(); }
  }
  const r = road('normal');
  try {
    r.sim.stand(WAVE.road + WAVE.tile * 6 + 60, WAVE.floor); plat(r.s, r.crack.rows[6].tile).fragileTimer = undefined; r.crack.rows.forEach((l) => { plat(r.s, l.tile).hold = 99; });
    plat(r.s, r.crack.rows[0].tile).fragileTimer = 0.1; r.h.wait(2.4);
    const c = r.heard.filter((q) => q.fx === 'crumble').map((q) => q.db);
    assert.equal(c[0], -CRACK.loud.soft); assert.equal(c.at(-1), 0, c.join());
  } finally { r.done(); }
  assert.deepEqual([nearness(0), nearness(CRACK.loud.near), nearness(CRACK.loud.far), nearness(900)], [1, 1, 0, 0]);
});

test('what a wave may not be, in words', () => {
  const t = (k: number, after?: { normal: number; easy: number }, of = 100): CrackRow => ({ x0: 100 + 120 * k, x1: 220 + 120 * k, y: 500, lands: 700, ...(after ? { wave: { of, after } } : {}) });
  assert.deepEqual(waveFaults([t(0), t(1, { normal: 0.4, easy: 0.5 }), t(2, { normal: 0.8, easy: 1 })]), []);
  assert.deepEqual(waveFaults([t(0), t(-1, { normal: 0.4, easy: 0.5 })]), [], 'to the left as well');
  assert.match(waveFaults([t(0), t(1, { normal: 0.4, easy: 0.5 }, 130)]).join(), /no other tile of its beat begins at x 130/);
  assert.match(waveFaults([t(0, { normal: 1, easy: 1 }), t(1, { normal: 0.4, easy: 0.5 })]).join(), /no other tile.*is in a wave itself/s);
  assert.match(waveFaults([t(0), t(1, { normal: 0.4, easy: 0.3 })]).join(), /Easy never the shorter/);
  assert.match(waveFaults([t(0), t(1, { normal: 0.9, easy: 0.9 }), t(2, { normal: 0.8, easy: 1 })]).join(), /goes no later \(normal\)/);
  assert.match(waveFaults([t(0), t(1, { normal: 0.4, easy: 0.4 }), t(9, { normal: 2, easy: 4 })]).join(), /a straight run is off it only -1\.\d+ s before it goes \(normal\)/);
  const l = crackWaveLayout('normal');
  assert.throws(() => chairToy(WAVE_CRACK_TOY, () => ({ ...l, beats: l.beats.map((b) => ({ ...b, cracks: b.cracks!.map((c) => (c.wave ? { ...c, wave: { of: 7, after: c.wave.after } } : c)) })) }), 'normal'), /begins at x 7/);
});

test('upright, while the wave runs and he is on its road, the tiles that go behind him are in the picture; before it, past it, and sideways the view is his own', () => {
  for (const set of BOTH) for (const upright of [true, false]) {
    const r = road(set), { sim, h, on, crack } = r, e = sim.e as unknown as { pieceHost: { view: object; frame(b: unknown): void } }, seen: Array<{ x0: number; x1: number }> = [];
    try {
      Object.defineProperty(e.pieceHost, 'view', { configurable: true, value: upright ? { x: 0, y: 0, w: 440, h: 950, zoom: 1 } : { x: 0, y: 0, w: 844, h: 390, zoom: 1 } });
      e.pieceHost.frame = (b) => { seen.push(b as never); };
      sim.stand(WAVE.road - 200, WAVE.floor);
      let shown = 0;
      while (sim.p.x < on + 200) {
        const n = r.fell().length; seen.length = 0; h.frame({ right: true });
        const b = seen.at(-1);
        if (!r.fell().length || sim.p.x > on + 16) assert.equal(b, undefined, `${set}: held at x ${Math.round(sim.p.x)}`);
        if (r.fell().length > n && n && b) { const t = plat(r.s, crack.rows[r.fell().at(-1)!.row].tile); if (b.x0 < t.x + t.width - 40) shown++; }
      }
      if (upright) assert.ok(shown >= 6, `${set}: ${shown} seen as they let go`); else assert.equal(shown, 0);
    } finally { r.done(); }
  }
});
