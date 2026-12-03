/**
 * R-165.663 (the lead's ruling A, 12-03): going down a tower a way-down trunk RISES out of its floor (gen2 tower.ts riseTrunks, on
 * t-eng-intro31-b: Vine.risen px, the floor at topY + risen, whole). Its look stays a way down: the dark's light (engine.ts, R-165.662),
 * Dot's climb-down pick (lessons.ts) and the snapped trunk top with its teal hole (w3CapsArt.ts, drawn at v.topY: the risen top) all
 * read the floor at topY + risen (vinePair.ts wayDownTrunk, w3CapsArt.ts throughFloor). The other way: a flush trunk is read as before,
 * and a trunk with wood `risen` under its top that is NOT marked risen (one standing on a floor) is still no way down.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wayDownTrunk } from './vinePair.ts';
import { throughFloor } from './w3CapsArt.ts';

const FLOOR = [{ x: 300, y: 1600, width: 900 }];
const risen = { x: 600, topY: 1490, bottomY: 2000, risen: 110, vineType: 'tree_climb' as const };
const flush = { x: 600, topY: 1600, bottomY: 2000, vineType: 'tree_climb' as const };
const standing = { x: 600, topY: 1490, bottomY: 1600, vineType: 'tree_climb' as const };

test('a risen way-down trunk is a way down: the light, Dot\'s pick and the snapped top read its floor at topY + risen', () => {
  assert.equal(wayDownTrunk(risen, FLOOR), true, 'wayDownTrunk: the risen trunk is a way down');
  assert.equal(throughFloor(risen, FLOOR), true, 'throughFloor: the risen trunk goes down through its floor (its snapped top and hole are drawn)');
});

test('the other way: a flush trunk is read as before, and an unmarked trunk standing on the floor is no way down', () => {
  assert.equal(wayDownTrunk(flush, FLOOR), true);
  assert.equal(throughFloor(flush, FLOOR), true);
  assert.equal(wayDownTrunk(standing, FLOOR), false);
  assert.equal(throughFloor(standing, FLOOR), false);
});
