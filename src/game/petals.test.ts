/**
 * One pickup, in trails (petals.ts, petalPass.ts; Matt 2026-10-29): every stage the game builds, Worlds 1-10, Normal and Easy, rolls 1-2,
 * keeps the petal rules: at most PER_SCREEN on a screen, no solid rows, nothing the level check cannot reach, nothing below or just above a
 * required jump's arc; and a harvest still holds enough for its goal.
 */
import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import { risePetals } from './riseReach.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { dugView } from './dugView.ts';
import { hallDoorsThrough } from './hallView.ts';
import { HALL, left } from './hall.ts';
import type { SlideStage } from './w7Slide.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { busiestScreen, clumpExtras, isPetal, PER_SCREEN, petalGaps, roadGaps, roadOf, rowExtras, SPREAD_MAX, thereAndBack } from './petals.ts';
import { giftAt } from './sleepwalk.ts';
import { onChairToy } from './direct/chairsToy.ts';
import { SLEEP_TOY, sleepPainted } from './direct/sleepwalkHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PETAL, type NightTreeLaid } from './pieces/nightTreePiece.ts';
import type { SunRow } from './sunLeaves.ts';

// (the game's stages, as a browser builds them: protoStage.ts protoStageEnabled reads `location`)
const g = globalThis as { location?: unknown };
g.location ??= { search: '' };

const levels = generateAllLevels().filter((l) => l.objectiveType !== 'boss_lair');

test('every stage the game builds keeps the petal rules (Worlds 1-10, Normal and Easy, rolls 1-2)', () => {
  const bad: string[] = [];
  for (const l of levels) {
    for (const v of [1, 2]) {
      for (const d of ['normal', 'easy'] as const) {
        setLayoutVariant(v);
        let st;
        try {
          st = withGoals(generateStage({ ...l, unlocked: true }, d));
        } finally {
          setLayoutVariant(null);
        }
        if (d === 'easy') st = easyStage(st);
        const petals = st.collectibles.filter((c) => isPetal(c, st));
        // (Easy's stones and wider landings move nothing of the trail: the screen cap and the rows hold on Easy too)
        const errs = d === 'normal' ? pickupCheck(st) : [...(busiestScreen(petals).n > PER_SCREEN ? ['crowded'] : []), ...(rowExtras(petals).size ? ['rows'] : []), ...(clumpExtras(petals).size ? ['clumps'] : [])];
        for (const e of errs) bad.push(`${l.id} roll ${v} ${d}: ${e}`);
        if (st.config.objectiveType === 'harvest' && !(l.worldIndex === 8)) assert.ok(petals.length >= st.config.targetCount, `${l.id} roll ${v} ${d}: ${petals.length} petals for a goal of ${st.config.targetCount}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('the rules themselves: a crowded screen, a row and a petal below a jump are caught', () => {
  const p = (id: number, x: number, y: number) => ({ id, type: 'flower' as const, x, y, collected: false, bobPhase: 0 });
  assert.equal(busiestScreen([p(1, 0, 0), p(2, 100, 0), p(3, 200, 0), p(4, 300, 0), p(5, 400, 0), p(6, 500, 0), p(7, 600, 0)]).n, 7);
  assert.equal(busiestScreen([p(1, 0, 0), p(2, 900, 0)]).n, 1);
  assert.equal(rowExtras([p(1, 0, 0), p(2, 100, 0), p(3, 200, 0), p(4, 300, 0)]).size, 1);
  assert.equal(rowExtras([p(1, 0, 0), p(2, 200, 0), p(3, 400, 0)]).size, 0);
  assert.equal(clumpExtras([p(1, 0, 0), p(2, 30, 10), p(3, 200, 0)]).size, 1);
  assert.equal(clumpExtras([p(1, 0, 0), p(2, 90, 0)]).size, 0);
});

/** 8-1's petals lie on its leaves (sunLeaves.ts LeafRow.petal), and at every tree he goes the low way or the high one: only those of the way he goes count, and of all the ways through the level the one with the longest
 *  bare stretch. The petal beside a vine is for who leans, and never sure */
function barest(st: GeneratedStage, row: SunRow): Array<{ x: number; y: number }> {
  let out: Array<{ x: number; y: number }> = [], most = -1;
  const mine = (i: number, way: 'on' | 'up') => row.leaves.filter((l) => l.of === i && l.way === way), go = (i: number, has: Array<{ x: number; y: number }>): void => {
    if (i === row.trees.length) { const g = petalGaps(st, has, 0)[0], far = g[1] - g[0]; if (far > most) { most = far; out = has; } return; }
    const ways = (['on', 'up'] as const).map((w) => mine(i, w)).filter((l) => l.length); for (const l of ways.length ? ways : [[]]) go(i + 1, [...has, ...l.filter((q) => q.petal)]);
  };
  go(0, row.leaves.filter((l) => l.petal && !l.way)); return out;
}

/**
 * The petals he meets on his way, also those a level's own pieces hold and the stage's list has not: what lay in the rock of a hall that falls where he dug, where it comes out (dugView.ts); a Golem's hall's
 * own (hall.ts HallRow: hanging there, over the piece he comes in on, or the slalom of its rides: in the middle of each shaft); the petals of Matt's slide, all down the chute (its stretch in the level's x); those of 8-8's
 * trees, which hop out of a hollow as somebody is in bed there: a hollow holds one, or two of one cap, so with more beds to fill than one side has hollows the other side has a petal, whoever goes where. Only what is
 * sure counts (played: directLevel88.test.ts)
 */
function met(st: GeneratedStage): Array<{ x: number; y: number; late?: boolean }> {
  const s = dugView(st), out: Array<{ x: number; y: number; late?: boolean }> = s.collectibles.filter((c) => isPetal(c, s));
  if (st.sun) out.push(...barest(st, st.sun.row));
  for (const h of s.golemHalls ?? []) {
    for (const [x, y] of h.petals ?? []) out.push({ x: h.x + x, y: h.y + y });
    if (h.petal || h.open) h.cols.forEach((_c, i) => out.push({ x: h.x + left(i) + HALL.piece / 2, y: h.y }));
  }
  // (and what comes down on to him once all of the little ones are over: on the way home and up, never before; only what the stage has really laid there)
  for (const r of [s.sleepwalk, s.sleepwalk?.ground?.up]) for (const k of r?.gifts ?? []) { const at = giftAt(r!.gaps[k]); if (s.collectibles.some((c) => c.type === 'flower' && c.hidden && c.x === at.x && c.y === at.y)) out.push({ ...at, late: true }); }
  for (let q = (s as { nightTree?: NightTreeLaid }).nightTree; q; q = q.next) for (const end of [-1, 1] as const) {
    if (q.row.beasts.filter((b) => !b.twin).length > q.row.hollows.filter((h) => h.end !== end).length) out.push({ x: end < 0 ? q.row.x + PETAL.far : q.row.x + q.row.w - PETAL.far, y: q.row.floor });
  }
  // (9-2's ride in its chimneys: riseReach.ts)
  for (const r of s.rises ?? []) out.push(...risePetals(r.row));
  const slide = (s as { proto?: { slide?: SlideStage } }).proto?.slide;
  if (slide?.normal.petals.length) for (let x = slide.breaks.x0; x <= slide.outAt.x; x += 100) out.push({ x, y: slide.breaks.y });
  return out;
}

/** a stage whose exit stands by its start: measured along the way he walks, out and back and up (petals.ts roadOf) */
function roadFaults(st: GeneratedStage): string[] {
  return !thereAndBack(st) ? [] : roadGaps(roadOf(st), met(st)).map(([a, b]) => `${Math.round(b - a)} px of his road, from ${Math.round(a)}`);
}

test('spread out (Matt, 2026-10-30): the long petal-free stretches are few; every world but its special stages runs at most 2 screens without a petal', () => {
  // (4-D holds no petals by design: Dot's stage; 1-7's long liana run is left to the swing checks)
  // (5-M, Meeca's stage, holds none either; till 12-26 it passed unseen: it has no exit, and start to nowhere was 0 px)
  const open = new Set(['4-D', '5-M', '1-7']);
  const long: string[] = [];
  for (const l of levels) {
    if (open.has(l.id)) continue;
    setLayoutVariant(1);
    let st;
    try {
      st = withGoals(generateStage({ ...l, unlocked: true }, 'normal'));
    } finally {
      setLayoutVariant(null);
    }
    // (every bare stretch of the stage is named at once, not the longest alone)
    // (a hall's door he steps through sets him down in the next hall: what lies between is wall, and no way of his. The way to it and on from it counts, whichever way he goes: hallView.ts)
    const doors = hallDoorsThrough(st), way = ([a, b]: [number, number]) => { const d = doors.find((q) => q.from <= b && q.to >= a); return d ? Math.abs(a - d.from) + Math.abs(b - d.to) : b - a; };
    long.push(...roadFaults(st).map((f) => `${l.id}: ${f}`));
    for (const g of petalGaps(st, met(st))) if (way(g) > 2 * 840 + 400) long.push(`${l.id}: ${Math.round(way(g))} px from ${Math.round(g[0])}`);
  }
  assert.deepEqual(long, []);
});

test('out and back: the level that walks home again keeps the rule along its whole road, on both settings; and it is caught with no petals, with none for the way home, and with none on the way out', () => {
  for (const d of ['normal', 'easy'] as const) {
    const st = onChairToy(SLEEP_TOY, (s) => sleepPainted('level', s), d, () => generateStage({ ...threadFixtureLevel(SLEEP_TOY), unlocked: true }, d)); assert.ok(thereAndBack(st)); assert.deepEqual(roadFaults(st), [], d);
    const petals = st.collectibles.filter((c) => isPetal(c, st)), all = st.collectibles.filter((c) => c.type === 'flower'); assert.ok(petals.length >= 5 && all.length > petals.length); assert.ok(busiestScreen(all).n <= PER_SCREEN); assert.equal(rowExtras(all).size + clumpExtras(all).size, 0);
    const only = (keep: (c: (typeof all)[number]) => boolean): GeneratedStage => ({ ...st, collectibles: all.filter(keep) }); assert.equal(roadFaults(only(() => false)).length, 1); assert.ok(roadFaults(only((c) => !c.hidden)).length > 0, 'the way home is bare'); assert.ok(roadFaults(only((c) => !!c.hidden)).length > 0, 'the way out is bare');
    assert.equal(roadFaults({ ...only(() => false), sleepwalk: undefined }).length, 1, 'any stage like it, whatever it is made of'); assert.ok(roadGaps(roadOf(st), met(st), 0).every(([a, b]) => b - a <= SPREAD_MAX));
  }
});
test('planted: 8-8 with nobody in its trees has no petal on its way, and with its animals one at both ends of every tree but the first', () => {
  const st = generateStage({ ...levels.find((l) => l.id === '8-8')!, unlocked: true }, 'normal'), bare = (t: NightTreeLaid): NightTreeLaid => ({ ...t, row: { ...t.row, beasts: [] }, ...(t.next ? { next: bare(t.next) } : {}) }), w = (st as { nightTree?: NightTreeLaid }).nightTree!;
  assert.deepEqual(met({ ...st, nightTree: bare(w) } as typeof st), []); assert.ok(petalGaps(st, []).some(([a, b]) => b - a > 2 * 840 + 400));
  const two = w.next!, last = two.next!; assert.deepEqual(met(st).map((q) => q.x), [w.row.x + w.row.w - PETAL.far, ...[two, last].flatMap((t) => [t.row.x + PETAL.far, t.row.x + t.row.w - PETAL.far])]);
});

test('planted: 8-1: who goes low at every tree but one, and high there, where the high way has no petal, is asked too; and a level whose way out has none is red', () => {
  const st = generateStage({ ...levels.find((l) => l.id === '8-1')!, unlocked: true }, 'normal'), row = st.sun!.row, far = (r: SunRow) => { const g = petalGaps(st, barest(st, r), 0)[0]; return g[1] - g[0]; }, LONG = 2 * 840 + 400;
  assert.ok(far(row) <= LONG, `${far(row)}`);
  const no = (which: (l: SunRow['leaves'][number]) => boolean): SunRow => ({ ...row, leaves: row.leaves.map((l) => (which(l) ? { ...l, petal: undefined } : l)) });
  assert.ok(far(no((l) => !!l.lamp || !!l.kept)) > LONG, 'nothing on the way out'); assert.ok(far(no((l) => l.way === 'up')) > LONG, 'nothing on any high way');
});
test('planted: 9-2: its petals are its chimneys\' own: with roofs of plain rock over them the climb is bare, and named', () => {
  const st = generateStage({ ...levels.find((l) => l.id === '9-2')!, unlocked: true }, 'normal'), laid = st.rises![0], LONG = 2 * 840 + 400, far = (s: GeneratedStage) => { const g = petalGaps(s, met(s), 0)[0]; return g[1] - g[0]; };
  assert.ok(far(st) <= LONG, `${far(st)}`); assert.ok(far({ ...st, rises: [{ ...laid, row: { ...laid.row, floors: laid.row.floors.map((q) => ({ ...q, cells: q.cells.replace(/[^p]/g, 'p') })) } }] }) > LONG);
});
