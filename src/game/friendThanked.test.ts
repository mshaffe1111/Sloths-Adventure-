/** WHOEVER THANKED HIM IN 7-5 FINDS HIM AWAKE IN 7-8 (friendThanked.ts; the lead, 12-23): kept in the save at once, never taken back, on the real engine from the one toy (7-75) to the other (7-43). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { layDirect } from './direct/lay.ts';
import { HALL, SENTRY_TOY, sentryToyLayout } from './direct/sentryHarness.ts';
import { FOOT_TOY, footLayout } from './direct/footHarness.ts';
import { keepThanks, THANKED_KEY, wasThanked } from './friendThanked.ts';
import { isAdventureKey, isSaveKey } from './saveFile.ts';
import { memStorage, withLocalStorage } from './saveFill.ts';
import type { DirectLayout } from './direct/lay.ts';
import type { WaysPiece } from './pieces/waysPiece.ts';

type Mem = ReturnType<typeof memStorage>;
const on = <T>(id: string, L: DirectLayout, mem: Mem, fn: () => T): T => { const had = DIRECT_LEVELS[id]; DIRECT_LEVELS[id] = { id, layouts: [{ normal: L, easy: L }] }; try { return withLocalStorage(mem, () => withFixtureConfig(threadFixtureLevel(id), fn)); } finally { if (had) DIRECT_LEVELS[id] = had; else delete DIRECT_LEVELS[id]; } };
/** 7-5's hall: he knocks on the clean one, and stays, or is gone as the moss goes up */
const hall = (mem: Mem, stays: boolean, keeps = true) => { const L = sentryToyLayout('normal'); L.beats[0].sentries = L.beats[0].sentries!.map((q) => (q.id === 'first' && keeps ? { ...q, keeps: true as const } : q)); on(SENTRY_TOY, L, mem, () => { const r = new RealPlay(SENTRY_TOY, 1); r.safe = false; const put = (x: number) => Object.assign(r.p, { x, y: HALL.floor, vx: 0, vy: 0, grounded: true, facing: 1, invincibleTimer: 0 }); put(HALL.first - 40); r.wait(0.2); r.frame({ punch: true }); r.wait(0.3); if (!stays) put(HALL.first - 420); r.wait(4); }); };
/** 7-8's foot: is he awake as Pokey comes, and is he in by himself with no knock */
const foot = (mem: Mem) => { const L = footLayout('normal'); L.beats[0].twoWays = L.beats[0].twoWays!.map((q) => ({ ...q, asleep: 'unthanked' as const })); return on(FOOT_TOY, L, mem, () => { const r = new RealPlay(FOOT_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'ways') as unknown as WaysPiece, eyes = k.runs[0].eyes; r.safe = false; r.wait(0.2); const face = k.runs[0].face, sat = k.runs[0].idle > 0.1; r.wait(6); return { eyes, face, sat, in: k.runs[0].at !== 'out0', knocks: k.log.filter((e) => e.what === 'knock' || e.what === 'hears').length }; }); };

test('he stays beside him till the moss is up, and is thanked: in the save at once; gone by then, nothing; a later play in which he runs on takes nothing back', () => {
  const mem = memStorage(); hall(mem, false); assert.equal(mem.getItem(THANKED_KEY), null); hall(mem, true, false); assert.equal(mem.getItem(THANKED_KEY), null, 'one who does not keep it'); hall(mem, true); assert.equal(mem.getItem(THANKED_KEY), '1'); hall(mem, false); assert.equal(mem.getItem(THANKED_KEY), '1');
});

test('in 7-8 his friend is awake at his door for him, looks for him, and goes in with no knock; for everybody else he is there all the same, and sleeps', () => {
  const mem = memStorage(); assert.deepEqual(foot(mem), { eyes: 0, face: 1, sat: false, in: false, knocks: 0 }); hall(mem, true); assert.deepEqual(foot(mem), { eyes: 1, face: -1, sat: false, in: true, knocks: 0 });
});

test('it goes with a save file, a new game starts without it, and a phone that keeps nothing plays on', () => {
  assert.ok(isSaveKey(THANKED_KEY) && isAdventureKey(THANKED_KEY)); const full = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('full'); } }; keepThanks(full); assert.equal(wasThanked(full), false); assert.equal(wasThanked(null), false); keepThanks(null);
  let writes = 0; const s = { getItem: () => '1', setItem: () => { writes++; } }; keepThanks(s); assert.equal(writes, 0, 'written once');
  const L = sentryToyLayout('normal'); L.beats[0].sentries!.push({ x: 900, floor: HALL.floor, dust: 1, keeps: true }); assert.throws(() => layDirect(threadFixtureLevel(SENTRY_TOY), L, 'normal'), /he sleeps on, and thanks nobody/);
});
