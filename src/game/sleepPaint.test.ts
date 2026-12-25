/** 8-7's toy in its own paint (sleepArt.ts; direct/sleepwalkHarness.ts sleepPainted; ENG-W6HERD): the paint moves nothing, and nobody sees it who does not ask for it */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import './headlessDom.ts';
import AT from '../assets/w8/sleepers.json' with { type: 'json' };
import { layDirect } from './direct/lay.ts';
import { sleepFrom, SLEEP_TOY, sleepFixture, sleepLayout, sleepPainted, type SleepWay } from './direct/sleepwalkHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SleepwalkPiece } from './pieces/sleepwalkPiece.ts';
import { drawBough, stepsOf } from './sleepArt.ts';

const WAYS: SleepWay[] = ['level', 'tree', 'five', 'six', 'ground', 'meet', 'door', 'bridge'];
for (const way of WAYS) test(`${way}: in paint every floor is where it is in gray, and the rule is the same row`, () => {
  const lay = (L: ReturnType<typeof sleepLayout>) => layDirect(threadFixtureLevel(SLEEP_TOY), L, 'normal').platforms.map((p) => [p.x, p.y, p.width, p.height].join(' ')), gray = lay(sleepLayout(way)), own = lay(sleepPainted(way)), more = own.filter((p) => !gray.includes(p));
  assert.deepEqual(gray.filter((p) => !own.includes(p)), []); const row = sleepLayout(way).sleepwalk!, end = Math.max(...row.boxes.map((b) => b.x1));
  // (over the ground one bank more, behind the last tree: nobody comes there)
  assert.equal(more.length, row.ground ? 1 : 0); for (const p of more) assert.ok(+p.split(' ')[0] >= end - 40);
  const bare = (q: object): unknown => JSON.parse(JSON.stringify(q, (k, v) => (k === 'painted' ? undefined : v))); assert.deepEqual(bare(sleepPainted(way).sleepwalk!), bare(row));
});
test('gray as ever for whoever does not ask: the page, the fixture, the world it borrows', () => {
  assert.equal(sleepFrom(), '7-1'); assert.equal(sleepFixture('normal').gray, true); assert.equal(sleepFixture('normal').sleepwalk!.painted, undefined);
  for (const way of WAYS) { assert.equal(sleepLayout(way).gray, true); assert.equal(sleepLayout(way).sleepwalk!.painted, undefined); assert.equal(sleepPainted(way).gray, undefined); }
  assert.ok(!readFileSync(new URL('../toy/SleepwalkToyApp.tsx', import.meta.url), 'utf8').includes('ainted'));
});
test('every part the painter asks for is in the picture, inside it, and as big as it should be beside him', () => {
  const at = AT as unknown as Record<string, number[]>, need = ['dot', 'tree', 'bark', 'trunk', 'riml0', 'riml1', 'rimr0', 'rimr1', 'nest', 'knot', 'stump', 'post', 'float', 'bush', ...[0, 1, 2, 3, 4].map((n) => `leaf${n}`), ...[0, 1, 2].map((n) => `step${n}`), '2a', '2c', ...[0, 1, 3, 4, 5, 6].flatMap((n) => ['a', 'b', 'c', 's'].map((p) => `${n}${p}`)), 'ham', 'hama', ...['look', 'oh', 'gasp', 'smile'].map((f) => `ham${f}`), 'curl', ...[0, 1, 2, 3, 4].map((n) => `yawn${n}`)];
  for (const n of need) { const p = at[n]; assert.ok(p, n); assert.ok(p[0] >= 0 && p[1] >= 0 && p[2] > 0 && p[3] > 0 && p[0] + p[2] <= 1536 && p[1] + p[3] <= 1900, n); } assert.deepEqual(Object.keys(at).sort(), [...need].sort());
  for (const n of [0, 1, 3, 4, 5, 6]) for (const f of ['a', 'b']) { const p = at[`${n}${f}`], foot = p[5] + p[7]; assert.ok(p[7] > 40 && p[7] < 62, `${n}${f} ${p[7]}`); assert.ok(foot > -1 && foot < 4, `${n}${f}: its foot ${foot}`); }
});
test('the hammock is Pokey, and at his size: his head as wide on every face, his yawn as tall as he stands (89), and no strand hangs before the picture where his creeper does', () => {
  const at = AT as unknown as Record<string, number[]>;
  for (const f of ['look', 'oh', 'gasp', 'smile']) assert.ok(Math.abs(at[`ham${f}`][6] - 42) < 2 && at[`ham${f}`][7] > 38 && at[`ham${f}`][7] < 43, f);
  for (const n of [0, 1, 2, 3, 4]) { const p = at[`yawn${n}`]; assert.ok(p[7] > 80 && p[7] < 98 && Math.abs(p[5] + p[7]) < 3, `yawn${n} ${p[7]} ${p[5] + p[7]}`); }
  assert.equal(new SleepwalkPiece(sleepPainted('level').sleepwalk!, false).noStrands, true); assert.equal(new SleepwalkPiece(sleepLayout('level').sleepwalk!, false).noStrands, undefined);
});
test('a foot of theirs finds a step all the way up, on every stair', () => {
  for (const l of [...sleepPainted('tree').sleepwalk!.ladders!, ...sleepPainted('level').sleepwalk!.ground!.up!.ladders!]) { const s = stepsOf(l); assert.ok(s.length >= 8); assert.ok(l.y0 - s[0].y < 20 && s.at(-1)!.y - l.y1 < 22); s.slice(1).forEach((q, i) => assert.ok(s[i].y - q.y === 16 && Math.abs(q.x - s[i].x) < 30)); }
  assert.equal(typeof drawBough, 'function');
});
test('in the game itself the guide does not send him about while he goes to and fro for them: there are never two of Dot', () => {
  for (const L of [sleepLayout('tree'), sleepPainted('tree')]) assert.equal(new SleepwalkPiece(L.sleepwalk!, false).helps, true);
});
