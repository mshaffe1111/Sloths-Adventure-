/**
 * WHAT A HAND-MADE LEVEL OWES (direct/registry.ts), asked of every one of them. A stage that is laid by hand leaves the rolled lists (gen2/game.ts), and with
 * them the checks that were asked of its rolls. Most have a shared holder that reads every level the game plays: levels.test.ts (the checker, flags),
 * easyMode.test.ts (Easy's 70% hold, a heart at every flag, fewer animals), flagSpan.test.ts, stageQuality.test.ts (how long it takes), fallEnds.test.ts,
 * flowerReach.test.ts. The rest is here:
 *   the opening     no animal and nothing timed that hurts within his first five seconds
 *   once            Easy's build is Easy as laid: easyStage cuts, slows and adds nothing of its own to it (but hearts at flags)
 *   a fight's goal  counts what stands before the shrine, and at most four fifths of it
 *   its sheets      every animal in it has its pictures asked for before it starts, whatever the switches
 *   its vines       from World 6 on: a climbing vine stands in front of a bough, never in it
 *   its rolls       none: no curated seeds, no old generator's seed
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { easyStage } from './easyMode.ts';
import { withGoals } from './goals.ts';
import { isGen2Stage } from './gen2/game.ts';
import { stageSheets } from './stageSheets.ts';
import { CLIMB_CLEAR } from './vineTop.ts';
import { MODEL_TYPICAL, walkSpeed } from './stageTime.ts';

const LEVELS = generateAllLevels().filter((l) => !l.secret && DIRECT_LEVELS[l.id]);
const SETTINGS = ['normal', 'easy'] as const;
const built = (l: (typeof LEVELS)[number], s: 'normal' | 'easy') => withGoals(generateStage({ ...l, unlocked: true }, s));

/** what is wrong in the opening: his spawn, and the way he goes from it, five seconds of walking */
function openingFaults(st: GeneratedStage): string[] {
  const far = 5 * walkSpeed(MODEL_TYPICAL) - 60, out: string[] = [];
  const near = (x0: number, x1: number, y: number) => x0 < st.spawnX + far && x1 > st.spawnX - far && Math.abs(y - st.spawnY) < 260;
  for (const e of st.enemies) if (near(e.patrolMinX ?? e.x, e.patrolMaxX ?? e.x, e.y)) out.push(`a ${e.type} at x ${Math.round(e.x)}, ${Math.round(e.x - st.spawnX)} px from the start`);
  for (const z of st.zones ?? []) if (z.kind !== 'dark' && near(z.x0, z.x1, Math.max(z.top, Math.min(z.bottom, st.spawnY)))) out.push(`a ${z.kind} at x ${z.x0}, ${Math.round(z.x0 - st.spawnX)} px from the start`);
  return out;
}

test('the opening: no animal and nothing timed that hurts within five seconds of the start, on both settings', () => {
  const bad: string[] = [];
  for (const l of LEVELS) for (const s of SETTINGS) for (const f of openingFaults(built(l, s))) bad.push(`${l.id} ${s}: ${f}`);
  assert.deepEqual(bad, []);
});

/** what easyStage changed of it (its animals, their tells, its zones, its floors) */
const laid = (st: GeneratedStage) => ({ animals: st.enemies.map((e) => [e.type, e.x, e.attackCooldown]), zones: st.zones ?? [], floors: st.platforms.map((p) => [p.id, p.x, p.y, p.width]) });
function softenedFaults(raw: GeneratedStage, st: GeneratedStage): string[] {
  const a = laid(raw), b = laid(st);
  return (['animals', 'zones', 'floors'] as const).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
}
test('Easy is made easy once: easyStage leaves a hand-made level its animals, zones and floors', () => {
  assert.deepEqual(LEVELS.flatMap((l) => softenedFaults(built(l, 'easy'), easyStage(built(l, 'easy'))).map((k) => `${l.id}: its ${k}`)), []);
});

function goalFaults(st: GeneratedStage): string[] {
  if (st.config.objectiveType !== 'gauntlet' && st.config.objectiveType !== 'purge') return [];
  const before = st.enemies.filter((e) => e.x <= st.exitTotemX + 35).length;
  return st.config.targetCount > Math.round(before * 0.8) ? [`goal ${st.config.targetCount} of ${before}`] : [];
}
test('a fight counts what stands before the shrine, and at most four fifths of it', () => {
  assert.deepEqual(LEVELS.flatMap((l) => SETTINGS.flatMap((s) => goalFaults(s === 'easy' ? easyStage(built(l, s)) : built(l, s)).map((f) => `${l.id} ${s}: ${f}`))), []);
});

type Cfg = (typeof LEVELS)[number];
const sheetsOf = (l: Cfg): string[] => stageSheets(l, { hand: true, paint: true });
/** the animals that have a sheet of their own anywhere (an old tree and a pangolin's mum are drawn by their pieces) */
const SHEETED = new Set(generateAllLevels().flatMap((l) => sheetsOf(l)).flatMap((k) => (/^(foe|anim):/.test(k) ? [k.slice(k.indexOf(':') + 1)] : [])));
function sheetFaults(l: Cfg, animals: Iterable<string>, on: readonly string[]): string[] {
  const out = on.includes(`kit:${l.worldIndex}`) ? [] : [`no kit:${l.worldIndex}`];
  for (const e of new Set(animals)) if (SHEETED.has(e) && !on.includes(`foe:${e}`) && !on.includes(`anim:${e}`)) out.push(`${e} has no sheet`);
  return out;
}
const animalsOf = (l: Cfg) => SETTINGS.flatMap((s) => built(l, s).enemies.map((q) => q.type as string));
test('its sheets are asked for before it starts: its world\'s kit, and every animal in it; and it is on no rolled list', () => {
  assert.deepEqual(LEVELS.flatMap((l) => [...sheetFaults(l, animalsOf(l), sheetsOf(l)), ...(isGen2Stage(l) ? ['still on the rolled list'] : [])].map((f) => `${l.id}: ${f}`)), []);
});

/** a climbing vine whose top is in a bough or on its face: he climbs into the wood (gen2/pipeline.ts clearClimbs keeps rolled ones clear) */
/**
 * A WAY THROUGH THE WOOD THAT IS MEANT (9-9; twoHands.ts HoardRow `loose`, `ropes`; ENG-W6MUD, 12-30): loose boards over a shaft, with gaps between them, that give as he steps on them, and the lip his rolled rope is let down
 * over. The level says so by its own row, at that very place; the floor there is no thicker than a board; and the climb ends exactly at its top, where he steps out on it. A thicker one, one no row names, a climb that ends in it: a fault
 */
const BOARD = 16;
function wayThrough(st: GeneratedStage, v: GeneratedStage['vines'][number], p: { x: number; y: number; width: number; height: number }): boolean {
  if (p.height > BOARD || Math.abs(v.topY - p.y) > 1) return false;
  return !!st.hoards?.some((h) => h.ropes?.includes(v.id) || h.row.loose?.some((q) => q.floor === p.y && v.x > q.x0 && v.x < q.x1));
}
function boughFaults(st: GeneratedStage): string[] {
  const near = CLIMB_CLEAR / 2;
  return st.vines.filter((v) => v.vineType === 'tree_climb').flatMap((v) => {
    const p = st.platforms.find((q) => q.type === 'solid' && !q.broken && v.x >= q.x - near && v.x <= q.x + q.width + near && v.topY >= q.y - 2 && v.topY < q.y + q.height && !wayThrough(st, v, q));
    return p ? [`the vine at ${Math.round(v.x)} tops out in the bough ${Math.round(p.x)}-${Math.round(p.x + p.width)}`] : [];
  });
}
test('from World 6 on: every climbing vine stands in front of a bough, never in it or on its face', () => {
  // (the rolled lists asked it of Worlds 5 to 8. World 5's hand-made levels left them before this file was: on 12-23 5-4, 5-7 on Easy and 5-9 each have vines
  //  that top out in wood, told to their builder; Worlds 1 to 4 were never asked)
  assert.deepEqual(LEVELS.filter((l) => l.worldIndex >= 6).flatMap((l) => SETTINGS.flatMap((s) => boughFaults(built(l, s)).map((f) => `${l.id} ${s}: ${f}`))), []);
});

test('planted: an animal and a gust at the start, an animal cut and a floor widened on Easy, a goal of all there is, an animal whose sheet nobody asked for, a vine into a bough: each is caught', () => {
  const withFoe = LEVELS.find((l) => built(l, 'normal').enemies.length > 3 && animalsOf(l).some((e) => SHEETED.has(e)))!, st = built(withFoe, 'normal');
  const foe = { ...st.enemies[0], x: st.spawnX + 200, y: st.spawnY, patrolMinX: st.spawnX + 180, patrolMaxX: st.spawnX + 260 };
  assert.equal(openingFaults({ ...st, enemies: [foe] }).length, 1);
  assert.equal(openingFaults({ ...st, enemies: [], zones: [{ kind: 'wind', x0: st.spawnX + 100, x1: st.spawnX + 300, top: st.spawnY - 200, bottom: st.spawnY + 20 } as never] }).length, 1);
  assert.deepEqual(softenedFaults(st, { ...st, enemies: st.enemies.slice(1), platforms: st.platforms.map((p, i) => (i ? p : { ...p, width: p.width + 20 })) }), ['animals', 'floors']);
  assert.equal(goalFaults({ ...st, exitTotemX: 1e6, config: { ...st.config, objectiveType: 'gauntlet', targetCount: st.enemies.length } }).length, 1);
  const wood = st.platforms.find((p) => p.type === 'solid')!, vine = (dx: number) => boughFaults({ ...st, platforms: [wood], vines: [{ id: 1, x: wood.x - dx, topY: wood.y + 1, bottomY: wood.y + 300, vineType: 'tree_climb' } as never] }).length;
  assert.deepEqual([vine(-20), vine(CLIMB_CLEAR)], [1, 0]);
  // (loose boards: only the thin floor the level's own row names, only to its top)
  const hoard = built(LEVELS.find((l) => built(l, 'normal').hoards?.some((h) => h.row.loose))!, 'normal'), row = hoard.hoards!.find((h) => h.row.loose)!.row.loose![0], x = (row.x0 + row.x1) / 2;
  const boards = (height: number, dy = 0, rows = hoard.hoards) => boughFaults({ ...hoard, hoards: rows, platforms: [{ ...wood, x: row.x0, y: row.floor, width: row.x1 - row.x0, height }], vines: [{ id: 999, x, topY: row.floor + dy, bottomY: row.floor + 300, vineType: 'tree_climb' } as never] }).length;
  assert.deepEqual([boards(14), boards(40), boards(14, 6), boards(14, 0, [])], [0, 1, 1, 1]);
  const kind = animalsOf(withFoe).find((e) => SHEETED.has(e))!;
  assert.deepEqual(sheetFaults(withFoe, [kind], sheetsOf(withFoe).filter((k) => !k.endsWith(`:${kind}`))), [`${kind} has no sheet`]);
});
