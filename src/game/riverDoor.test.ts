/**
 * THE HIDDEN DOOR (ENG-37B P4 and its painted art; doorArt.ts, pieces/riverDoorPiece.ts) on the REAL engine on the door toy
 * (direct/doorHarness.ts, 3-85), both settings: a. a stop at the door's lip wakes the sleeping glowworm line down the tunnel, EVERY light of
 * it, NEAREST FIRST, with the engine's own wake (zones.ts glowReaches, engine.ts stepGlowworms; no new code: the tunnel is under 1050 px);
 * b. it is NEVER a gate: walked without a stop, nothing wakes and he is through the tunnel and at the exit all the same; c. the line sits
 * on the tunnel wall's painted specks, inside a stop's reach up; d. the art's sizes are Pokey's scale (the mouth ~2.9 Pokey tall-ish,
 * the river behind the ground) and the lay checks refuse a door with no floor, a tunnel run backwards, and art out of the world.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, riverDoorFaults, type Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DOOR, DOOR_LINE_Y, DOOR_TOY, doorLineXs, doorToyLayout } from './direct/doorHarness.ts';
import { GLOW_REACH } from './zones.ts';
import { MOUTH, RIVER, TUNNEL } from './doorArt.ts';
import { riverDoorBoxes } from './pieces/riverDoorPiece.ts';
import type { Zone } from './zones.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const POKEY_H = 89;
type Eng = { glowWake: Map<number, number>; gameTime: number; currentStage: { zones: Zone[] }; isGameOver: boolean };

function withToy<T>(setting: Setting, fn: (sim: RealPlay, e: Eng) => T): T {
  const id = DOOR_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: doorToyLayout('normal'), easy: doorToyLayout('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      return fn(sim, sim.e as unknown as Eng);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const line = (e: Eng) => e.currentStage.zones.find((z) => z.kind === 'dark')!.lights!.filter((l) => l.sleep);

test('a. a stop at the door\'s lip wakes the whole line down the tunnel, nearest first (the engine\'s own wake: no new code)', () => {
  for (const setting of SETTINGS) withToy(setting, (sim, e) => {
    // (walked up to the lip from the hall, as a player does: facing the tunnel, then still)
    for (let i = 0; i < 30 * 12 && sim.p.x < DOOR.mouth - 10; i++) sim.frame({ right: true });
    for (let i = 0; i < 30; i++) sim.frame({});
    assert.ok(Math.abs(sim.p.x - DOOR.mouth) < 60, `${setting}: he stands at the lip (x ${Math.round(sim.p.x)})`);
    const lights = line(e);
    assert.equal(lights.length, doorLineXs().length, 'every light of the line is a sleeping glowworm');
    for (const l of lights) assert.ok(e.glowWake.has(l.id!), `${setting}: the light at x ${l.x} woke from one stop at the lip`);
    const at = lights.map((l) => ({ x: l.x, t: e.glowWake.get(l.id!)! })).sort((a, b) => a.x - b.x);
    for (let i = 1; i < at.length; i++) assert.ok(at[i].t > at[i - 1].t, `${setting}: nearest first (x ${at[i].x} at ${at[i].t.toFixed(3)} after x ${at[i - 1].x} at ${at[i - 1].t.toFixed(3)})`);
    // (a line, not a flash: the far end lights a good half second after the near end, at the wake's own speed)
    const spread = at.at(-1)!.t - at[0].t;
    assert.ok(Math.abs(spread - (at.at(-1)!.x - at[0].x) / GLOW_REACH.speed) < 0.05, `${setting}: down the line at ${GLOW_REACH.speed} px/s (${spread.toFixed(2)} s end to end)`);
  });
});

test('b. never a gate: walked straight through with no stop, nothing wakes, and he is through the tunnel to the exit', () => {
  for (const setting of SETTINGS) withToy(setting, (sim, e) => {
    let i = 0;
    for (; i < 30 * 40 && sim.p.x < DOOR.exit - 20; i++) sim.frame({ right: true });
    assert.ok(sim.p.x >= DOOR.exit - 20, `${setting}: at the exit (x ${Math.round(sim.p.x)}) in ${(i / 30).toFixed(1)} s`);
    assert.equal(line(e).filter((l) => e.glowWake.has(l.id!)).length, 0, `${setting}: walked through, no light woke (it waits on nothing)`);
    assert.equal(sim.died, false, 'nothing in the dark costs him');
  });
});

test('c. the line hangs on the tunnel wall\'s painted specks, inside one stop\'s reach (up and ahead) from the lip', () => {
  assert.equal(DOOR_LINE_Y, DOOR.y - TUNNEL.speckUp);
  assert.ok(TUNNEL.speckUp <= GLOW_REACH.up, `the specks ${TUNNEL.speckUp} px over the floor, inside the reach up ${GLOW_REACH.up}`);
  assert.ok(DOOR.line.x1 - DOOR.mouth <= GLOW_REACH.ahead, `the far end ${DOOR.line.x1 - DOOR.mouth} px ahead of the lip, inside ${GLOW_REACH.ahead}`);
  assert.ok(DOOR.line.x1 < DOOR.tunnel && DOOR.line.x0 > DOOR.mouth, 'the whole line is inside the tunnel');
  const b = riverDoorBoxes({ x: DOOR.mouth, floor: DOOR.y, tunnel: DOOR.tunnel, river: DOOR.river });
  const speckY = b.tunnel.y + TUNNEL.speck * TUNNEL.h;
  assert.ok(Math.abs(speckY - DOOR_LINE_Y) <= 1, `on the band's specks row (y ${speckY.toFixed(1)} vs ${DOOR_LINE_Y})`);
});

test('d. the art at Pokey\'s scale, and the lay checks refuse a door with no floor, a tunnel backwards, art out of the world', () => {
  assert.ok(MOUTH.h / POKEY_H > 2 && MOUTH.h / POKEY_H < 3, `the mouth is ${(MOUTH.h / POKEY_H).toFixed(1)} Pokey tall: a doorway he walks into`);
  assert.ok(TUNNEL.h / POKEY_H > 3 && TUNNEL.h / POKEY_H < 5, `the tunnel band ${(TUNNEL.h / POKEY_H).toFixed(1)} Pokey tall`);
  assert.ok(RIVER.w >= 1500 && RIVER.w <= 1700, 'the river room ~1600 wide (the README)');
  const st = layDirect(threadFixtureLevel(DOOR_TOY), doorToyLayout('normal'), 'normal');
  assert.equal(st.riverDoors?.length, 1);
  assert.deepEqual(riverDoorFaults(st.riverDoors!, st.platforms, doorToyLayout('normal')), [], 'the toy passes');
  const L = doorToyLayout('normal');
  assert.match(riverDoorFaults([{ x: DOOR.mouth, floor: DOOR.y - 100, tunnel: DOOR.tunnel }], st.platforms, L).join(';'), /no floor laid/);
  assert.match(riverDoorFaults([{ x: DOOR.mouth, floor: DOOR.y, tunnel: DOOR.mouth - 50 }], st.platforms, L).join(';'), /before its mouth/);
  assert.match(riverDoorFaults([{ x: DOOR.mouth, floor: DOOR.y, tunnel: DOOR.tunnel, river: 200 }], st.platforms, L).join(';'), /river .* runs out of the world/);
  assert.match(riverDoorFaults([], st.platforms, { ...L, hum: { x: -5, y: 10 } }).join(';'), /hum .* outside the world/);
  assert.match(riverDoorFaults([], st.platforms, { ...L, places: [{ x: 100, y: 100, say: ' ' }] }).join(';'), /no words/);
  assert.throws(() => layDirect(threadFixtureLevel(DOOR_TOY), { ...L, beats: L.beats.map((b) => (b.riverDoors ? { ...b, riverDoors: [{ x: DOOR.mouth, floor: 300, tunnel: DOOR.tunnel }] } : b)) }, 'normal'), /river door .* no floor/);
});
