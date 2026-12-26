/** THE THORN GATE LAID BY HAND (direct/lay.ts Beat.thornGate, secret.ts; ENG-W6A): the old generator put it into its stage by itself, and a hand-made level has none it does not lay. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { GLOW_TOY, glowToyLayout } from './direct/firefliesHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const cfg = threadFixtureLevel(GLOW_TOY);
/** the first pool's toy with a ledge of its own over its start, and a gate `dx` px from the ledge's middle */
const withGate = (dx = 0, flag?: number, twice = false): DirectLayout => {
  const L = glowToyLayout('normal'), x = L.spawn.x + 60, floor = L.spawn.floor - 190, first = L.beats[0];
  const gated = { ...first, floors: [...first.floors!, { x0: x - 90, x1: x + 90, y: floor, thin: 26 }], thornGate: { x: x + dx, floor }, ...(flag === undefined ? {} : { flags: [{ x: x + flag, floor }] }) };
  return { ...L, beats: [gated, ...L.beats.slice(1).map((b, i) => (twice && !i ? { ...b, thornGate: { x, floor } } : b))] };
};

test('it stands where the level lays it, on ground of its own', () => {
  const L = withGate(), s = layDirect(cfg, L, 'normal'), g = s.collectibles.filter((c) => c.type === 'thorn_gate'), at = L.beats[0].thornGate!;
  assert.equal(g.length, 1);
  assert.deepEqual([g[0].x, g[0].y, g[0].collected], [at.x, at.floor - 40, false]);
  assert.equal(layDirect(cfg, glowToyLayout('normal'), 'normal').collectibles.some((c) => c.type === 'thorn_gate'), false, 'none where none is laid');
});

test('laid wrong it is refused in words: half over the edge, by a flag, or a second one', () => {
  assert.throws(() => layDirect(cfg, withGate(50), 'normal'), /thorn gate .* no solid ground of its own/);
  assert.throws(() => layDirect(cfg, withGate(0, 40), 'normal'), /thorn gate .* from a flag/);
  assert.throws(() => layDirect(cfg, withGate(0, undefined, true), 'normal'), /thorn gate .* not the only one/);
});
