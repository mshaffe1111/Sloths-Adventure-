/**
 * NO FOUND WAY ASKS WHAT THE GAME DOES NOT ALLOW (wayFaults.ts), in every level of the game, on both settings, by the way every reader takes (tools/inspect/eraRoll.ts pickRoute; a rolled level: its first
 * layout). What is known stands in wayFaults.known.json, level by level with its exact number: MORE FAILS, AND SO DOES LESS until the number there is taken down with it. knowncheck.mjs lets no entry be added.
 *   npx tsx --test tools/validate/wayFaults.test.ts      (about a minute and a half)
 */
import '../../src/game/headlessDom.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import type { Platform } from '../../src/game/types.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { pickRoute } from '../inspect/eraRoll.ts';
import type { Route } from '../inspect/route.ts';
import type { Stage } from '../inspect/stages.ts';
import { KINDS, wayFaults } from './wayFaults.ts';

const K = JSON.parse(fs.readFileSync(new URL('./wayFaults.known.json', import.meta.url), 'utf8')) as { known: Array<{ id: string; count: number }>; notRead: Array<{ level: string; why: string }> };
const floor = (x0: number, x1: number, y: number, more: Partial<Platform> = {}) => ({ id: x0 + y, x: x0, y, width: x1 - x0, height: 24, type: 'solid', ...more }) as Platform;
const go = (kind: string, x0: number, y0: number, x1: number, y1: number, plat?: Platform) => ({ kind, x0, y0, x1, y1, dt: Math.hypot(x1 - x0, y1 - y0) / 285, plat }) as Route['segs'][number];
const kinds = (platforms: Platform[], segs: Route['segs'], heartFalls?: Stage['heartFalls']) => wayFaults({ platforms, heartFalls } as never, segs).map((f) => f.kind);

test('PLANTS: each of the four is found where it is, and not beside it', () => {
  const up = floor(100, 700, 300), mid = floor(640, 760, 430), down = floor(0, 2000, 580);
  assert.deepEqual(kinds([up, down], [go('drop', 400, 300, 400, 580)]), ['own']); assert.deepEqual(kinds([up, down], [go('drop', 700, 300, 700, 580)]), [], 'off its end');
  assert.deepEqual(kinds([mid, down], [go('jump', 500, 300, 700, 580)]), ['between']); assert.deepEqual(kinds([mid, down], [go('jump', 500, 300, 900, 580)]), [], 'past it');
  const bed = [{ x0: 800, x1: 1000, y: 580 }];
  assert.deepEqual(kinds([up, down], [go('hop', 700, 300, 900, 580)], bed), ['hurt']); assert.deepEqual(kinds([up, down], [go('hop', 700, 300, 1100, 580)], bed), []);
  assert.deepEqual(kinds([up, down], [go('hop', 700, 300, 900, 580)], [{ ...bed[0], soft: true }]), [], 'a soft one costs nothing');
  // (a run is over 285 px in a second: 340 px of wood that holds 1.1 s goes under him, in one walk or in two; 160 px do not, nor 340 that hold 1.4)
  const wood = (w: number, creak?: number) => floor(0, w, 300, { type: 'fragile', creak }), walk = (p: Platform, ...cut: number[]) => [0, ...cut].map((x, i) => go('walk', x, 300, cut[i] ?? p.width, 300, p));
  assert.deepEqual(kinds([], walk(wood(340))), ['rotten']); assert.deepEqual(kinds([], walk(wood(340), 170)), ['rotten']); assert.deepEqual(kinds([], walk(wood(160))), []); assert.deepEqual(kinds([], walk(wood(340, 1.4))), []);
  assert.deepEqual(kinds([], walk(wood(160, 0.25))), ['rotten'], 'and 160 px that hold a quarter of a second do');
});

test('every level, both settings: no found way goes through a floor, onto a floor that hurts or on over wood that will not hold, but for the known ones, each with its exact number', () => {
  const now: Record<string, number> = {}, skip = new Set(K.notRead.map((q) => q.level));
  for (const l of generateAllLevels()) if (!skip.has(l.id)) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const st = new RealPlay(l.id, 1).stage as Stage;
    for (const f of wayFaults(st, pickRoute(st.config.objectiveType, st).used.route.segs)) { const id = `${l.id}|${s}|${f.kind}`; now[id] = (now[id] ?? 0) + 1; }
  }
  setDifficulty('normal');
  if (process.env.WAY_FAULTS_PRINT) console.log(JSON.stringify(Object.entries(now).map(([id, count]) => ({ id, count }))));
  const known = Object.fromEntries(K.known.map((k) => [k.id, k.count])), said = (id: string) => `${id}: ${now[id] ?? 0}, known ${known[id] ?? 0}`;
  const all = [...new Set([...Object.keys(now), ...Object.keys(known)])];
  assert.deepEqual(all.filter((id) => (now[id] ?? 0) > (known[id] ?? 0)).map(said), [], 'a found way asks what the game does not allow: cure the way-finder (tools/inspect/route.ts), or the number of a level laid anew goes to its owner');
  assert.deepEqual(all.filter((id) => (now[id] ?? 0) < (known[id] ?? 0)).map(said), [], 'better than known: take the number in wayFaults.known.json down with it');
  assert.ok(all.every((id) => KINDS.some((k) => id.endsWith(`|${k}`))));
});
