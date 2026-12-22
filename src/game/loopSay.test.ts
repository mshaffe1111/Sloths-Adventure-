/**
 * A LEVEL'S LINE ON A LOOP (ENG-37B P7; direct/lay.ts Say.beforeX -> protoStage.ts StageHint.beforeX, which the engine already honours,
 * engine.ts stage hints): a line is due once he is east of its x, so on a level that starts in the middle of a loop a line meant for a
 * place WEST of the start fired at the start. With `beforeX` it waits until he is west of that too: said once, when he walks west past
 * it, never at the start. On the door toy (direct/doorHarness.ts, 3-85) with its spawn moved east of the line, both settings; and the
 * lay check: a beforeX under its x (a line that could never be said) is refused.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DOOR_TOY, doorToyLayout } from './direct/doorHarness.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const SPAWN = 1300, AT = 500, BEFORE = 620;

/** the toy, its spawn moved east of a line laid at AT (with beforeX, and a plain one beside it for the old way), the lost watch off */
function loopToy(setting: Setting, tag: string): DirectLayout {
  const L = doorToyLayout(setting);
  delete L.places;
  L.spawn = { x: SPAWN, floor: L.spawn.floor };
  L.beats[0].says = [
    { x: AT, text: `west line ${tag}`, story: 'Dot', beforeX: BEFORE },
    { x: AT, text: `plain line ${tag}`, story: 'Dot' },
  ];
  return L;
}
function withLoop<T>(setting: Setting, tag: string, fn: (sim: RealPlay) => T): T {
  const id = DOOR_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: loopToy('normal', tag), easy: loopToy('easy', tag) }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => fn(new RealPlay(id, 1)));
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

test('a line west of the start with beforeX waits until he walks west past it, said once; without it, it fires at the start', () => {
  for (const setting of SETTINGS) withLoop(setting, `${setting}-${Date.now()}`, (sim) => {
    const said = (w: string) => sim.said.filter((l) => l.text.startsWith(w));
    for (let i = 0; i < 60; i++) sim.frame({});
    assert.equal(said('plain line').length, 1, `${setting}: the plain line (no beforeX) fires at the start, east of its x (the old fault)`);
    assert.equal(said('west line').length, 0, `${setting}: the beforeX line waits at the start (x ${Math.round(sim.p.x)})`);
    // (east first: still nothing; then west past BEFORE)
    for (let i = 0; i < 90; i++) sim.frame({ right: true });
    assert.equal(said('west line').length, 0, `${setting}: walking east, nothing`);
    for (let i = 0; i < 30 * 20 && sim.p.x > AT - 100; i++) sim.frame({ left: true });
    const w = said('west line');
    assert.equal(w.length, 1, `${setting}: said once going west (x now ${Math.round(sim.p.x)})`);
    assert.ok(w[0].x <= BEFORE && w[0].x >= AT, `${setting}: said where it belongs (x ${Math.round(w[0].x)}, between ${AT} and ${BEFORE})`);
    for (let i = 0; i < 30 * 8; i++) sim.frame({ right: true });
    for (let i = 0; i < 30 * 8; i++) sim.frame({ left: true });
    assert.equal(said('west line').length, 1, `${setting}: never again`);
  });
});

test('the lay check: a beforeX under its x could never be said, and is refused', () => {
  const L = loopToy('normal', 'check');
  L.beats[0].says = [{ x: AT, text: 'never', beforeX: AT - 1 }];
  assert.throws(() => layDirect(threadFixtureLevel(DOOR_TOY), L, 'normal'), /beforeX 499 is under its x 500/);
  L.beats[0].says = [{ x: AT, text: 'ok', beforeX: AT }];
  assert.doesNotThrow(() => layDirect(threadFixtureLevel(DOOR_TOY), L, 'normal'));
});

test('a line about ONE spot goes once he is on the ground past it (Say.passX): never before, once, and the lay check refuses one not past its x', () => {
  const L = loopToy('normal', 'check');
  L.beats[0].says = [{ x: AT, text: 'a door', teach: true, passX: AT + 100 }];
  const st = layDirect(threadFixtureLevel(DOOR_TOY), L, 'normal');
  const h = (st as unknown as { proto: { hints: Array<{ text: string; passX?: number }> } }).proto.hints.find((q) => q.text === 'a door');
  assert.equal(h?.passX, AT + 100, 'the stage hint carries it');
  L.beats[0].says = [{ x: AT, text: 'gone as it came', passX: AT }];
  assert.throws(() => layDirect(threadFixtureLevel(DOOR_TOY), L, 'normal'), /passX 500 is not past its x 500/);
});
