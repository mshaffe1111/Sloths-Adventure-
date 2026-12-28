/**
 * World 9's open rock (openRock.ts) is for its laid levels alone: no shipped stage of the old generator, and no stage of another world, may ever have it (the lead, 12-27: "no pixel of any LIVE level may move").
 *   npx tsx --test src/game/openRock.test.ts
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const { generateAllLevels } = await import('./worldsData.ts');
const { generateStage } = await import('./stageGenerator.ts');
const { DIRECT_LEVELS } = await import('./direct/registry.ts');
const { hillsDown, hillsWant, isOpenRock, openRock, setOpenRock } = await import('./openRock.ts');
const { bankOpen, groundCeilings, pitsOf, setKitWorld } = await import('./protoArt.ts');
type Platform = import('./types.ts').Platform;

test('of all stages of the game only World 9\'s laid ones have it, on both settings', () => {
  const laid = new Set(Object.values(DIRECT_LEVELS).map((d) => (d as { id: string }).id).filter((id) => id.startsWith('9-')));
  const has: string[] = []; let seen = 0;
  for (const cfg of generateAllLevels()) for (const s of ['normal', 'easy'] as const) { seen++; if (isOpenRock(cfg.worldIndex, generateStage(cfg, s) as { direct?: true })) has.push(cfg.id); }
  assert.ok(seen > 150, `only ${seen} stages were looked at`);
  assert.deepEqual([...new Set(has)].sort(), [...laid].sort());
});

const P = (id: string, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as unknown as Platform;
// a low place between two rocks, 200 deep
const LOW = [P('a', 0, 400, 600, 900), P('low', 600, 600, 500, 700), P('b', 1100, 400, 600, 900)];
const look = () => { const cs = groundCeilings(LOW); return { pits: pitsOf(LOW, cs).size, wall: !!bankOpen(LOW[2], LOW, undefined, cs)?.isWall }; };

test('open rock has no pit\'s shade in a low place and no wall\'s picture on a rock\'s left side; everywhere else both stay', () => {
  setKitWorld(9);
  try {
    const was = look(); assert.ok(was.pits > 0 && was.wall, `without it: ${JSON.stringify(was)}`);
    setOpenRock(true); assert.ok(openRock()); assert.deepEqual(look(), { pits: 0, wall: false });
  } finally { setOpenRock(false); }
  assert.deepEqual(look(), { pits: look().pits, wall: true }); assert.ok(look().pits > 0);
});

test('the hills stay where they are over ground that covers their foot, and go all the way down over a deep place', () => {
  const at = (y: number, w = 390, h = 844) => hillsWant([P('g', 0, y, 5000, 900)], 0, 0, w, h);
  assert.equal(at(0.7 * 844), 0); assert.equal(at(0.5 * 844), 0); assert.equal(at(2000), 1); assert.ok(at(0.78 * 844) > 0.4 && at(0.78 * 844) < 0.7);
  assert.equal(at(0.8 * 390, 844, 390), 0); assert.equal(at(390, 844, 390), 1);
  assert.equal(hillsWant([P('ledge', 0, 800, 500, 40)], 0, 0, 390, 844), 0, 'a ledge is no ground');
  let u = 0; for (let i = 0; i < 60; i++) { const n = hillsDown(u, 1, 1 / 30); assert.ok(n >= u && n <= 1); u = n; } assert.ok(u > 0.99);
});
