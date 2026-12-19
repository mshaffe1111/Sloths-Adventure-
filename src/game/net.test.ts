/**
 * THE CLIMBABLE NET's rules (ENG-45A piece 1; net.ts): held anywhere in its box, climbed up, down and across at its own slow speeds, never
 * into a hole, never past its edges; a grab just past a side slides him on; tied up (`off`) it is not there to hold. The real engine on
 * the toy row: netRow.test.ts.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { NET, holdable, netGrab, netVault, stepNetStill, stepOnNet, stillOnNet, type Net } from './net.ts';

const net: Net = { id: 1, x0: 100, x1: 500, top: 100, bottom: 600, holes: [{ x0: 280, x1: 340, y0: 250, y1: 330 }] };
const dt = 1 / 30;

test('held anywhere in its box by his hands, his feet never under its bottom; not in a hole, not tied up', () => {
  assert.equal(holdable(net, 200, 400), true);
  assert.equal(holdable(net, 90, 400), false);
  assert.equal(holdable(net, 200, NET.hands + 90), false, 'hands over the top');
  assert.equal(holdable(net, 200, 610), false, 'feet under the bottom');
  assert.equal(holdable(net, 310, 290 + NET.hands), false, 'hands in the hole');
  assert.equal(holdable({ ...net, off: true }, 200, 400), false);
});

test('up, down and across at the net speeds, slow beside a trunk; stopped, he stays', () => {
  let s = stepOnNet(net, 200, 500, 0, -1, dt);
  assert.ok(Math.abs(500 - s.y - NET.up * dt) < 1e-9);
  s = stepOnNet(net, 200, 500, 0, 1, dt);
  assert.ok(Math.abs(s.y - 500 - NET.down * dt) < 1e-9);
  s = stepOnNet(net, 200, 500, 1, 0, dt);
  assert.ok(Math.abs(s.x - 200 - NET.side * dt) < 1e-9);
  s = stepOnNet(net, 200, 500, 1, -1, dt);
  assert.ok(s.x > 200 && s.y < 500, 'both ways at once');
  s = stepOnNet(net, 200, 500, 0, 0, dt);
  assert.deepEqual([s.x, s.y, s.moved], [200, 500, 0]);
  assert.ok(NET.up < 220 && NET.side < 120, 'slower than a trunk and a rope');
});

test('never past its edges: at the top, the bottom and the sides it says so and holds him there', () => {
  let s = stepOnNet(net, 499, 300, 1, 0, 1);
  assert.equal(s.x, 500);
  assert.equal(s.atSide, 1);
  s = stepOnNet(net, 200, net.top + NET.hands + 1, 0, -1, 1);
  assert.equal(s.y, net.top + NET.hands);
  assert.equal(s.atTop, true);
  s = stepOnNet(net, 200, 599, 0, 1, 1);
  assert.equal(s.y, 600);
  assert.equal(s.atBottom, true);
});

test('a hole stops his hands at its edge, the other way goes on', () => {
  // climbing up into the hole from under it: he stops at its bottom edge
  const s = stepOnNet(net, 310, 330 + NET.hands + 40, 0, -1, 1);
  assert.ok(s.y - NET.hands >= 330 + NET.holeMargin - 1, `stopped under the hole (${s.y - NET.hands})`);
  // across toward it at a height beside it: stopped at its side
  const a = stepOnNet(net, 250, 290 + NET.hands, 1, 0, 1);
  assert.ok(a.x <= 280 - NET.holeMargin + 1, `stopped beside it (${a.x})`);
});

test('a grab inside it, or just past a side, takes it; one far off, or a tied-up net, does not', () => {
  assert.deepEqual(netGrab([net], 200, 400)?.x, 200);
  assert.equal(netGrab([net], 100 - NET.grabSide + 2, 400)?.x, 100);
  assert.equal(netGrab([net], 100 - NET.grabSide - 10, 400), null);
  assert.equal(netGrab([{ ...net, off: true }], 200, 400), null);
});

test('holding still is counted only while he does not move on it', () => {
  let h = 0;
  for (let i = 0; i < 6; i++) h = stepNetStill(h, true, 0, dt);
  assert.ok(stillOnNet({ climbing: true, netId: 1, netStill: h }));
  assert.equal(stepNetStill(h, true, 2, dt), 0);
  assert.equal(stillOnNet({ climbing: true, netStill: 1 }), false, 'on a vine is not on a net');
});

test('up at the top vaults onto a ledge beside it, not one far off or too high', () => {
  const plats = [{ x: 500, y: 400, width: 200 }, { x: 900, y: 400, width: 200 }, { x: 400, y: 200, width: 200 }];
  assert.equal(netVault(plats, 498, 400 + 10), plats[0]);
  assert.equal(netVault([plats[1]], 498, 410), null);
  assert.equal(netVault([plats[2]], 450, 410), null);
});
