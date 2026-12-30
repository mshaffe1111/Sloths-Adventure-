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
const { HANGS, hangSide, HILLS, hillsFoot, isOpenRock, landUpAt, openRock, setOpenRock } = await import('./openRock.ts');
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

test('the hills go down exactly to the lowest ground in sight, and a ground at the side draws them down before it comes in', () => {
  const W = 390, H = 844, FOOT = 560, at = (rocks: Platform[], x = 0) => hillsFoot(rocks, x, 0, W, H, FOOT), G = (y: number, x = -3000, w = 9000) => P('g', x, y, w, 900);
  assert.equal(at([G(400)]), FOOT, 'the ground covers their foot: they lie as they always do');
  assert.equal(at([G(700)]), 700 + HILLS.under); assert.equal(at([G(2000)]), H, 'never under the foot of the view');
  assert.equal(at([G(400), P('ledge', 0, 800, 200, 40)]), FOOT, 'a ledge is no ground');
  assert.equal(at([G(400, -3000, 3100), G(400, 300)]), H, 'between two rocks with nothing below: seen through');
  // walking to a low place no step of them is bigger than a few px a step of his
  let was = at([G(400, -3000, 4000), G(760, 1000)], 0), top = was;
  for (let x = 1; x < 1400; x++) { const now = at([G(400, -3000, 4000), G(760, 1000)], x); assert.ok(Math.abs(now - was) < 1.2, `at ${x} it leaps ${now - was}`); was = now; top = Math.max(top, now); }
  assert.equal(top, 760 + HILLS.under); assert.equal(at([G(400, -3000, 4000), G(760, 1000)], 1000 - W), 760 + HILLS.under, 'there as its edge comes in');
});

test('before a high wall the view goes up and comes back in small steps, and stands as ever everywhere else', () => {
  const rows = [{ x0: 1000, x1: 1800, up: 115 }]; assert.equal(landUpAt(rows, 1000), 0); assert.equal(landUpAt(rows, 1400), 115); assert.equal(landUpAt(rows, 1800), 0); assert.equal(landUpAt([], 1400), 0);
  for (let x = 900; x < 1900; x++) assert.ok(Math.abs(landUpAt(rows, x + 1) - landUpAt(rows, x)) < 1);
});

test('a hanging rock\'s side is whole columns: from its top to its foot without a gap, never out past its end, never under its underside, the left one the mirror image of the right', () => {
  for (const which of [0, 1]) for (const tall of [HANGS, 700, 1230, 2000]) {
    const L = hangSide(1000, 1, 0, tall, which), R = hangSide(1000, -1, 0, tall, which);
    assert.ok(L.pics[0].y <= 0, `${which} ${tall}: it begins at the top`);
    for (let i = 1; i < L.pics.length; i++) assert.ok(Math.abs(L.pics[i - 1].y + L.pics[i - 1].sh * (600 / 1024) - L.pics[i].y) < 0.01, 'one picture ends where the next begins');
    for (const [x, y] of L.line) assert.ok(x >= 1000 && x <= 1000 + 100 && y <= tall, `${which} ${tall}: ${x}, ${y}`);
    const side = L.line.slice(0, -3); for (let i = 1; i < side.length; i++) assert.ok(side[i][1] >= side[i - 1][1] - 0.01, 'down, and only down');
    assert.deepEqual(R.line.map(([x, y]) => [Math.round(2000 - x), y]), L.line.map(([x, y]) => [Math.round(x), y]));
  }
});

test("the columns' picture is fetched where a rock hangs with its side seen, and nowhere else: two of World 9's levels (nine asked for it, seven for nothing; 12-30); the lists the levels wait for say the same", async () => {
  const { RealPlay } = await import('./realPlay.ts'), { rockSides } = await import('./openRock.ts'), { setDifficulty } = await import('./difficulty.ts'), L = JSON.parse((await import('node:fs')).readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }, side = L.files.indexOf('ground/w9side.webp');
  for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const has = Array.from({ length: 9 }, (_, i) => `9-${i + 1}`).filter((id) => { new RealPlay(id, 1); return rockSides(); }); assert.deepEqual(has, ['9-1', '9-9'], s); } setDifficulty('normal');
  assert.ok(side >= 0); assert.deepEqual(Object.entries(L.levels).filter(([, v]) => v.some((g) => g.includes(side))).map(([id]) => id), ['9-1', '9-9']);
});
