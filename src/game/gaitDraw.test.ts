/**
 * The walking giant's pose (gaitDraw.ts gaitLook), read from the gait's own state on the real piece (pieces/gaitPiece.ts) stepped at
 * 30 steps a second: every foot comes down on a print of the one line of prints, a hind foot where a front foot stood; the foot in
 * the air only ever moves the way it walks; its hips and shoulders never jump; its head lifts for the stop, swings to him for the
 * tell, back along its path for a look, down for a sniff; and the pose is one record a giant, written in place (no garbage a frame).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GaitPiece, type GaitBeat } from './pieces/gaitPiece.ts';
import { FEET, footStart, gaitLook, hindOf } from './gaitDraw.ts';
import { footBeat } from './footBeat.ts';
import type { GaitDef, GaitSet } from './gait.ts';
import type { PieceHost } from './stagePiece.types.ts';

const DT = 1 / 30;
const SET: GaitSet = { stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, spare: 0, after: 1, beats: [{ steps: 5, stop: 2 }, { steps: 3, stop: 2, kind: 'look' }, { steps: 2, stop: 1.4, kind: 'sniff' }] };
const DEF: GaitDef = { id: 1, beat: 'giant', x: 2000, y: 500, dir: 1, stride: 50, far: 5000, tall: 300, from: 400, to: 9000, normal: SET, easy: { ...SET, stepS: 0.9 } };

function rig(def: GaitDef, heroX = 900) {
  const player = { x: heroX, y: 500, vx: 0, vy: 0, grounded: true, height: 48 };
  const host = { t: 0, easy: false, player, platforms: [], view: { x: 0, y: 0, w: 800, h: 450, zoom: 1 }, setBack() {}, respawnAt() {}, shake() {} } as unknown as PieceHost & { t: number };
  const stage = {};
  const piece = new GaitPiece([def], false, 48, stage);
  const beat = footBeat(stage, def.beat) as GaitBeat;
  const step = () => { piece.step(DT, host); (host as { t: number }).t += DT; return gaitLook(piece.runs[0], host.t, player.x); };
  return { piece, host, player, step, beat, run: piece.runs[0] };
}

test('a hind foot lands a whole number of strides behind the lead print: about its body\'s length', () => {
  assert.equal(hindOf(DEF, 300), 350);
  assert.equal(hindOf({ ...DEF, stride: 56 }, 300), 336);
  assert.deepEqual(FEET.map((_, i) => footStart(DEF, i, 350)), [1850, 1550, 1950, 1650], 'its stance as the stretch starts: fronts a half step apart, hinds a body behind them');
});

test('every foot comes down on the one line of prints, a hind foot where a front foot stood; the foot in the air only moves forward', () => {
  for (const dir of [1, -1] as const) {
    const def = { ...DEF, dir, x: dir > 0 ? 2000 : 8000, from: dir > 0 ? 400 : 9000, to: dir > 0 ? 9000 : 400 };
    const { step, run, beat } = rig(def, dir > 0 ? 900 : 8500);
    const stood = new Set<number>(), was = [0, 0, 0, 0];
    let landed = 0, count = 0;
    for (let f = 0; f < 30 * 40; f++) {
      const L = step();
      for (let i = 0; i < 4; i++) {
        if (f > 0) assert.ok((L.feet[i] - was[i]) * dir >= -1e-9, `foot ${i} never slides back (frame ${f})`);
        was[i] = L.feet[i];
        assert.ok(L.lift[i] >= 0 && L.lift[i] <= 0.2 * run.tall);
      }
      if (beat.steps > count) {
        count = beat.steps;
        const i = (run.s.feet - 1) % 4, x = run.feet[i];
        assert.equal((x - def.x) % def.stride === 0, true, `footfall ${count}: foot ${i} lands on the print line at ${x}`);
        assert.equal(beat.x, x, 'the beat says where it landed');
        // (a hind foot: on a print a front foot has stood on)
        // (the prints behind where its stretch starts were there before it: it walks the same line round and round)
        if (i % 2) { assert.ok(stood.has(x) || (x - def.x) * dir <= 0, `hind foot ${i} at ${x} lands where a front foot stood`); if (stood.has(x)) landed++; } else stood.add(x);
      }
    }
    assert.ok(landed >= 8 && count >= 20, `${landed} hind landings of ${count} footfalls`);
  }
});

test('its hips and shoulders ride at its own steady pace and never jump: under 3 px a frame, and every foot stays within a leg\'s reach of its joint', () => {
  const { step } = rig(DEF);
  let ws = NaN, wh = NaN;
  for (let f = 0; f < 30 * 30; f++) {
    const L = step();
    if (f > 0) assert.ok(Math.abs(L.shoulder - ws) < 3 && Math.abs(L.hip - wh) < 3, `frame ${f}: shoulder ${(L.shoulder - ws).toFixed(2)}, hip ${(L.hip - wh).toFixed(2)}`);
    ws = L.shoulder;
    wh = L.hip;
    for (let i = 0; i < 4; i++) assert.ok(Math.abs(L.feet[i] - (i % 2 ? L.hip : L.shoulder)) <= 0.5 * 300 * 0.75, `frame ${f}: foot ${i} is ${Math.round(Math.abs(L.feet[i] - (i % 2 ? L.hip : L.shoulder)))} px from its joint`);
    assert.equal(L.shoulder - L.hip, 350, 'its body keeps its length');
  }
});

test('its head: low on the walk, lifting for the stop, up through it; back along its path for a look; down for a sniff', () => {
  const { step, run } = rig(DEF);
  const seen = { walkLow: false, up: false, back: 0, sniff: 0, backElsewhere: 0 };
  for (let f = 0; f < 30 * 22; f++) {
    const L = step();
    const kind = run.set.beats[run.s.beat % 3].kind;
    if (run.s.phase === 'walk' && run.s.step === 0 && L.up === 0) seen.walkLow = true;
    if (run.s.phase === 'stop' && L.up === 1) seen.up = true;
    if (run.s.phase === 'stop' && kind === 'look') seen.back = Math.max(seen.back, L.back);
    else seen.backElsewhere = Math.max(seen.backElsewhere, L.back);
    if (run.s.phase === 'stop' && kind === 'sniff') seen.sniff = Math.max(seen.sniff, L.sniff);
    assert.equal(L.turn, 0, 'no tell while he is still');
  }
  assert.deepEqual([seen.walkLow, seen.up, seen.back, seen.backElsewhere], [true, true, 1, 0]);
  assert.ok(seen.sniff > 0.4 && seen.sniff < 0.5);
});

test('the tell swings its head to HIM, whichever side he is on, and its leading front foot is raised for the stamp', () => {
  for (const heroX of [1500, 2600]) {
    const { step, run, player } = rig(DEF, heroX);
    let told = false;
    for (let f = 0; f < 30 * 8 && !told; f++) {
      // (he moves once its first stop listens)
      player.vx = run.s.phase === 'stop' && run.s.t > 0.6 ? 100 : 0;
      const L = step();
      if (run.s.phase === 'tell' && run.s.t > 0.3) {
        told = true;
        assert.equal(L.turn, 1);
        assert.equal(L.toHim, heroX > L.shoulder ? 1 : -1);
        assert.ok(Math.max(L.lift[0], L.lift[2]) > 0.1 * run.tall, 'a front foot is up');
        assert.equal(L.lift[1] + L.lift[3], 0);
      }
    }
    assert.equal(told, true);
  }
});

test('the pose is one record a giant, written in place: the same object and the same arrays every frame', () => {
  const { step } = rig(DEF);
  const a = step(), feet = a.feet, lift = a.lift;
  for (let f = 0; f < 60; f++) {
    const b = step();
    assert.ok(b === a && b.feet === feet && b.lift === lift);
  }
});
