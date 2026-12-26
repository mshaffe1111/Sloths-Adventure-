/** Whose finger the pad is, and the buttons' (padControl.ts PadFingers): no thumb is ever dead on the Pad style (the lead, 2026-12-24). The live page showed each of these dead: tools/qa/padFingers.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAD, PAD_FINGERS, PadFingers, PadInput } from './padControl.ts';

(globalThis as unknown as { window: unknown }).window ??= globalThis;
type B = 'jump' | 'punch' | 'kick';
function rig() {
  const s = { dir: 'none', duck: false, up: 0, rel: 0, shown: false, at: [0, 0, 0, 0] as number[], down: new Set<B>(), pressed: [] as B[] };
  const P = new PadInput({ onVine: false, triggerTouchMove: (d) => { s.dir = d; }, triggerTouchDuck: (on) => { s.duck = on; }, triggerTouchUp: () => { s.up++; }, releaseTouchUp: () => { s.rel++; }, triggerTouchClimb: () => {}, triggerHaptic: () => {}, triggerTouchPunch: () => {}, triggerTouchMega: () => {}, setHold: () => {} });
  const F = new PadFingers<B>(P, { shown: (on) => { s.shown = on; }, place: (...q) => { s.at = q; }, press: (b) => { s.down.add(b); s.pressed.push(b); if (b === 'jump') P.jumpButton(true); }, letGo: (b) => { s.down.delete(b); if (b === 'jump') P.jumpButton(false); } });
  return { s, P, F, push: (id: number, x0: number, x1: number, y = 600) => { for (let k = 1; k <= 5; k++) F.padMove(id, x0 + ((x1 - x0) * k) / 5, y); } };
}

test('one thumb: it pushes, turns, and lets go, the ring under it', () => {
  const { s, F, push } = rig();
  F.padDown(1, 90, 600); assert.ok(s.shown); push(1, 90, 130); assert.equal(s.dir, 'right'); assert.deepEqual(s.at, [90, 600, 40, 0]);
  push(1, 130, 40); assert.equal(s.dir, 'left'); F.up(1); assert.equal(s.dir, 'none'); assert.ok(!s.shown);
});
test('one that only rests there, a hand at the edge too, has the pad no longer than till the next one lands or pushes; and it may take it back with a push', () => {
  for (const x of [5, 90]) {
    const { s, F, push } = rig();
    F.padDown(1, x, 400); F.padDown(2, 120, 600); push(2, 120, 160); assert.equal(s.dir, 'right'); assert.equal(s.at[0], 120, 'the ring is under the one that pushes');
    F.up(1); assert.equal(s.dir, 'right'); push(2, 160, 80); assert.equal(s.dir, 'left'); F.up(2); assert.equal(s.dir, 'none');
    F.padDown(1, x, 400); F.padDown(2, 120, 600); push(1, x, x + PAD.dead + 4, 400); assert.equal(s.dir, 'right', 'the first pushes after all');
  }
});
test('while one runs him, another that lands or drifts there changes nothing; a clear push takes over; up and down it takes nothing', () => {
  const { s, F, push } = rig();
  F.padDown(1, 60, 600); push(1, 60, 100); F.padDown(2, 150, 500); push(2, 150, 150 - PAD_FINGERS.over + 4, 500); assert.equal(s.dir, 'right');
  for (let y = 500; y > 400; y -= 10) F.padMove(2, 145, y); assert.equal(s.dir, 'right'); assert.equal(s.up, 0);
  F.up(2); F.padDown(3, 150, 500); push(3, 150, 150 - PAD_FINGERS.over - 4, 500); assert.equal(s.dir, 'left');
});
test('one that waited there has the pad when the other lifts, with the push it has: resting he stops and its next push runs him; pushed, he runs on', () => {
  const { s, F, push } = rig();
  F.padDown(1, 60, 600); push(1, 60, 100); F.padDown(2, 150, 500); F.up(1); assert.equal(s.dir, 'none'); assert.ok(s.shown); push(2, 150, 180, 500); assert.equal(s.dir, 'right'); F.up(2);
  F.padDown(1, 60, 600); push(1, 60, 100); F.padDown(2, 150, 500); push(2, 150, 175, 440); F.up(1); assert.equal(s.dir, 'right'); assert.equal(s.up, 0, 'it lies higher than it landed: no jump'); F.up(2); assert.equal(s.dir, 'none'); assert.ok(!s.shown);
});
test('a button a finger rests on answers the next finger too, and is let go when the last one lifts; one thumb the phone reports twice is one press', () => {
  const { s, F } = rig();
  F.btnDown(1, 'jump', 0); assert.equal(s.up, 1); F.btnDown(2, 'jump', 40); assert.equal(s.up, 1);
  F.btnDown(3, 'jump', 900); assert.equal(s.up, 2, 'a new jump'); assert.ok(s.down.has('jump')); F.up(3); F.up(2); assert.ok(s.down.has('jump')); F.up(1); assert.ok(!s.down.has('jump')); assert.equal(s.rel, 2);
  F.btnDown(1, 'kick', 2000); F.btnDown(2, 'kick', 2600); F.btnDown(3, 'punch', 2700); assert.deepEqual(s.pressed, ['jump', 'jump', 'kick', 'kick', 'punch']);
});
test('a finger whose lift was never reported is let go as the next one lands', () => {
  const { s, F, push } = rig();
  F.padDown(1, 60, 600); push(1, 60, 100); F.btnDown(2, 'jump', 0); F.keepOnly([7]); assert.equal(s.dir, 'none'); assert.ok(!s.shown && !s.down.size);
  F.padDown(7, 90, 600); push(7, 90, 50); assert.equal(s.dir, 'left'); F.clear(); assert.equal(s.dir, 'none'); F.padMove(7, 10, 600); assert.equal(s.dir, 'none');
});
