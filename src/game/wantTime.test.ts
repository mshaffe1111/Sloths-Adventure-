/**
 * wantTime: the least time a want's own test holds a quick player at the wall it opens (ENG-CAM39 job 11, the lead 12-14: the release's
 * roll guard said 3-9 takes a quick player 97 s; its route model walked through every want's wall, and the fastest real bot takes 157 s).
 * Every number here is a kind's own (wants/kinds.ts, lead.ts LEAD, wantPlay.ts CALM_WALK); the stages are synthetic, except the last
 * test, which holds the guard's model of the one stage that has every kind.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { wantFloor, wantHolds, type WantTimeStage } from './wantTime.ts';
import { WANT_KINDS } from './wants/kinds.ts';
import { LEAD } from './lead.ts';
import { CALM_WALK } from './wantPlay.ts';

/** a route that walks at `v` px/s from x 0: its own time between two x (NaN past its end, as eraRoll's ownX) */
const walking = (v: number, end = 20000) => (x0: number, x1: number) => (x0 > end || x1 > end ? NaN : Math.max(0, x1 - Math.max(0, x0)) / v);
const own = walking(250);
const ground = { id: 1, x: 0, y: 1000, width: 20000, height: 90, type: 'solid' as const };
const bank = { id: 2, x: 3000, y: 900, width: 400, height: 190, type: 'solid' as const };
const stage = (more: Partial<WantTimeStage['proto']> & { rooms?: unknown[] }): WantTimeStage =>
  ({ platforms: [ground, bank], proto: { wants: more.wants ?? [], leads: more.leads ?? [] }, kit: { rooms: (more.rooms ?? []) as never } }) as WantTimeStage;

test('a hang want holds him its test seconds at its wall', () => {
  const st = stage({ wants: [{ id: 'b', kind: 'fruitBat', x: 1000, floor: 1000, hook: { x0: 800, x1: 900, up: 160 }, opens: { x: 1100, floor: 1000 } }] });
  const t = WANT_KINDS.fruitBat.test as { seconds: number };
  assert.equal(wantFloor(st, own), t.seconds);
});

test('a led want holds him while it walks its span at its pace, less his own time from where it hears him to its wall', () => {
  const st = stage({ leads: [{ id: 's', x: 2000, floor: 1000, home: 3800 }], wants: [{ id: 's', kind: 'blindSalamander', x: 3800, floor: 1000, opens: { x: 4000, floor: 1000 } }] });
  const want = 1800 / LEAD.pace.normal - own(2000 - LEAD.hear, 4000);
  assert.ok(want > 0);
  assert.ok(Math.abs(wantFloor(st, own) - want) < 1e-9, `${wantFloor(st, own)} vs ${want}`);
  // (its own pace, when its row gives one)
  const slow = stage({ leads: [{ id: 's', x: 2000, floor: 1000, home: 3800, pace: { normal: 60, easy: 60 } }], wants: [{ id: 's', kind: 'blindSalamander', x: 3800, floor: 1000, opens: { x: 4000, floor: 1000 } }] });
  assert.ok(Math.abs(wantFloor(slow, own) - (1800 / 60 - own(2000 - LEAD.hear, 4000))) < 1e-9);
});

test('a delivered want: an item past its want is carried back to it and he walks that stretch again; an item before it costs nothing', () => {
  const room = (itemX: number) => ({
    id: 'give-m', exit: 'm',
    pieces: [{ kind: 'item', id: 'm-pup', variant: 'pup', at: { on: 1, at: itemX / 20000 } }, { kind: 'trader', id: 'm', at: { on: 1, at: 2500 / 20000 }, wants: 'pup', keep: true }],
  });
  const want = { id: 'm', kind: 'pangolinMum', x: 2500, floor: 1000, lane: { x0: 2000, x1: 2600 }, opens: { x: 4500, floor: 1000 } };
  assert.ok(Math.abs(wantFloor(stage({ wants: [want], rooms: [room(3200)] }), own) - 2 * own(2500, 3200)) < 1e-9);
  assert.equal(wantFloor(stage({ wants: [want], rooms: [room(1800)] }), own), 0);
});

test('an endured want: its rounds of sitting, then its calm walk down and along to its bar, less his own time over that stretch', () => {
  const st = stage({ wants: [{ id: 'c', kind: 'jaguarCub', x: 5000, floor: 860, seat: { x0: 4860, x1: 4920, y: 860 }, opens: { x: 5500, floor: 1000, h: 330 } }] });
  const t = WANT_KINDS.jaguarCub.test as { rounds: { normal: number }; sit: { seconds: number } };
  const wallW = Math.round((22 * 330) / 110);
  const foot = 5500 - wallW / 2 - 30;
  const calm = CALM_WALK.go + (1000 - 860) / CALM_WALK.down + (foot - 5000) / CALM_WALK.walk;
  const want = t.rounds.normal * t.sit.seconds + Math.max(0, calm - own(5000, 5500));
  assert.ok(Math.abs(wantFloor(st, own) - want) < 1e-9, `${wantFloor(st, own)} vs ${want}`);
});

test('nothing holds him at a wall his route never reaches, or a want that opens nothing', () => {
  const far = stage({ wants: [{ id: 'b', kind: 'fruitBat', x: 25000, floor: 1000, hook: { x0: 24800, x1: 24900, up: 160 }, opens: { x: 25100, floor: 1000 } }] });
  assert.equal(wantFloor(far, own), 0);
  const none = stage({ wants: [{ id: 'b', kind: 'fruitBat', x: 1000, floor: 1000, hook: { x0: 800, x1: 900, up: 160 } }] });
  assert.equal(wantFloor(none, own), 0);
  assert.equal(wantFloor({ platforms: [ground] } as WantTimeStage, own), 0);
});

test('wantHolds names each want it counts, with its kind and seconds (the report reads it)', () => {
  const st = stage({ wants: [{ id: 'b', kind: 'fruitBat', x: 1000, floor: 1000, hook: { x0: 800, x1: 900, up: 160 }, opens: { x: 1100, floor: 1000 } }] });
  assert.deepEqual(wantHolds(st, own).map((h) => [h.id, h.test]), [['b', 'hangNear']]);
});

// (the one stage with every kind: the guard's quick seconds for it are a floor, at or over the length rule and never over a real quick
//  run: the fastest of the cast's bots on it took 157.3 s (DIRECT-39, castBots seeds 1-12, both settings, 12-14))
test('3-9: the guard counts its wants, and stays a floor under the fastest real run', async () => {
  const { generateAllLevels } = await import('./worldsData.ts');
  const { guardRoll } = await import('../../tools/inspect/eraRoll.ts');
  const c = generateAllLevels().find((l) => l.id === '3-9')!;
  const r = guardRoll(c, 1);
  assert.ok(r.quick >= r.floor, `${r.quick.toFixed(1)} s for a quick player (needs ${r.floor})`);
  assert.ok(r.quick <= 157.3, `${r.quick.toFixed(1)} s is over the fastest real run (157.3 s)`);
});
