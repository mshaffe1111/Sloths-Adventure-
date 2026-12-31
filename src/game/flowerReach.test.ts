import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import { onAThrow } from './troopView.ts';
import { onAFlight } from './swoopView.ts';
import { onATree } from './bentTreeView.ts';
import type { Collectible, Platform } from './types.ts';
import { badPickups, fixPickups, reachable } from './flowerReach.ts';
import { stickTakes } from './stickReach.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { buildProtoStage } from './protoStage.ts';
import { skillHeldAt } from './skills.ts';
import { validateAsJudged } from './levelCheck.ts';
import { MOSS_PICK, mossPath, mossY } from './mossSlide.ts';
import { MOSS_ROW, mossToyRun } from './direct/mossHarness.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { mudDug } from './softMud.ts';
import { stageAt } from './tide.ts';
import { lit, swimsTo } from './swimsTo.ts';
import { swimView } from './openWater.ts';
import { neighbourView } from './neighbours.ts';
import { driftView } from './basketRow.ts';
import { climbView, throwReach } from './climbView.ts';
import { dugView } from './dugView.ts';

const plat = (id: number, x: number, y: number, width: number, height = 26): Platform => ({ id, x, y, width, height, type: 'solid' });
const flower = (id: number, x: number, y: number): Collectible => ({ id, type: 'flower', x, y, collected: false, bobPhase: 0 });

test('a flower tucked under a low branch moves up onto the branch', () => {
  const ground = plat(1, 0, 580, 2000, 90);
  const branch = plat(2, 600, 512, 120, 28);
  const items = [flower(1, 650, 548)];
  const w = { platforms: [ground, branch], vines: [] };
  assert.equal(badPickups(w, items).length, 1);
  assert.equal(fixPickups(w, items), 1);
  assert.equal(items[0].y, 512 - 34);
  assert.ok(items[0].x >= 616 && items[0].x <= 704);
  assert.equal(badPickups(w, items).length, 0);
});

test('a flower under a branch over the water, with nothing to land on, is out of reach', () => {
  const left = plat(1, 0, 580, 500, 90);
  const right = plat(2, 1500, 580, 500, 90);
  const branch = plat(3, 700, 420, 400);
  const w = { platforms: [left, right, branch], vines: [], waterY: 730 };
  // well under the branch and below the banks: he could only get it by falling in
  assert.equal(reachable(w, 900, 650), false);
  // on the branch, and beside the bank on a jump's arc: fine
  assert.equal(reachable(w, 900, 420 - 34), true);
  assert.equal(reachable(w, 600, 520), true);
});

test('a jump arc over a gap and a let-go arc off a swing count as reachable', () => {
  const w = { platforms: [plat(1, 0, 580, 500, 90), plat(2, 800, 580, 500, 90)], vines: [], waterY: 730 };
  assert.equal(reachable(w, 650, 470), true);
  const vine = { id: 1, x: 760, topY: 200, bottomY: 610, swaySpeed: 0, swayPhase: 0, vineType: 'swing_liana' as const };
  const swing = { platforms: [plat(1, 0, 580, 500, 90), plat(2, 1100, 580, 500, 90)], vines: [vine], waterY: 730 };
  assert.equal(reachable(swing, 1060, 420), true);
});

test('a petal over a moss run he comes onto is his; one out of his reach above it is not; with a route, only a run the route leads onto', () => {
  // (4-95's run, mossHarness.ts: from the top floor's end at (400, 500) down to the rest pool's level moss at y 860 (x 1600-2000) and on to
  //  its lip at x 2850; the landing floor far past it. Nothing to stand on within a jump of the rest pool but the moss itself)
  const run = mossToyRun();
  const top = plat(1, 0, MOSS_ROW.top, MOSS_ROW.start, 90);
  const land = plat(2, MOSS_ROW.land0.normal, MOSS_ROW.land, 1300, 90);
  const w = { platforms: [top, land], vines: [], moss: [run] };
  const x = (MOSS_ROW.rest0 + MOSS_ROW.rest1) / 2, sy = MOSS_ROW.restY;
  // (on the slide, a petal 40 px over the moss: he slides through it)
  assert.equal(reachable(w, x, sy - 40), true, 'a petal on the run counts');
  assert.equal(reachable({ ...w, moss: undefined }, x, sy - 40), false, 'without the moss nothing reaches it (the case: no stand-in floor near)');
  assert.deepEqual(badPickups(w, [flower(1, x, sy - 40)]), []);
  // (and down the first slope, the moss's own height there)
  const m = mossPath(run), sx = 900, ssy = mossY(m, sx);
  assert.equal(reachable(w, sx, ssy - 60), true);
  // (300 px over the rest pool: a jump off the moss rises about 108; out of reach, as the level check says)
  assert.equal(reachable(w, x, sy - 300), false, 'a petal far over the run does not count');
  assert.equal(reachable(w, x, sy - MOSS_PICK.over - 2), false);
  assert.equal(reachable(w, x, sy + 40), false, 'under the moss is not his');
  // (with the route given: the run counts when a floor on the route leads onto it, the top floor's end; not when none does)
  assert.equal(reachable({ ...w, onRoute: new Set([1]) }, x, sy - 40), true);
  assert.equal(reachable({ ...w, onRoute: new Set([2]) }, x, sy - 40), false, 'a run no floor on the route leads onto does not count');
});

/**
 * A stage's pickups out of his reach, as he meets the stage: soft mud is dug (softMud.ts), a tide is out before he brings it and in after (tide.ts), and
 * clear water is swum (openWater.ts): a pickup in it is his where his body fits beside it, in a room of the water that is open to its top. So one in the
 * earth, in a rock, or in a chamber nothing leads into stays out of reach; gray gives nothing, but where a light ever falls on it (waterLight.ts) it is
 * swum like clear water, there and no wider (SCOUT-W6, 6-9; asked at Normal's narrower light on both settings).
 */
function outOfReach(st: GeneratedStage, glide: boolean): Collectible[] {
  // (as the level check walks it, by the same views: a climbing stone is a ledge at each of its places and a nose throws him, climbView.ts; clear water is a floor at its top, and its bed none, openWater.ts swimView; the animals' backs that carry him are
  //  floors, neighbours.ts; so is the raft that drifts, basketRow.ts)
  const seen = (q: GeneratedStage) => swimView(neighbourView(driftView(climbView(q))));
  const world = (q: GeneratedStage) => ({ platforms: seen(q).platforms, vines: q.vines, ropes: seen(q).ropes, claws: q.clawRoots, waterY: q.waterY, glide, moss: q.moss });
  // (a hall that falls where he dug, dug as he can: its petals lie where they come out, dugView.ts)
  const met = dugView(mudDug(st)), out = stageAt(met, () => false);
  // (under gray nothing is his, however near its bed: it puts him back before he is down)
  const gray = (q: GeneratedStage, c: Collectible) => !!q.openWater?.some((w) => w.kind === 'gray' && !lit(w, c.x) && c.x > w.x0 && c.x < w.x1 && c.y > w.y + 14 && c.y < w.bed);
  const off = (q: GeneratedStage, list: Collectible[]) => { const b = new Set(badPickups(world(q), list)); return list.filter((c) => b.has(c) || gray(q, c)); };
  let bad = off(out, met.collectibles.filter((c) => c.type === 'flower' || c.type === 'fruit' || c.type === 'leaf'));
  // (a sneeze throws him higher than any jump: what lies in that throw is his, climbView.ts throwReach)
  if (bad.length && met.noses?.length) bad = bad.filter((c) => !met.noses!.some((n) => { const up = n.y - c.y; return up > 0 && Math.abs(c.x - n.x) <= throwReach(n.rise, Math.max(0, up - 40)); }));
  // (close under the next floor, but beside a climbing stone's place with room for his head: he stands there and has it at his chest. Flown on 7-2's six, both settings)
  if (bad.length && met.climbStones?.length) { const P = climbView(met).platforms; bad = bad.filter((c) => !P.some((p) => p.leaves && c.x > p.x && c.x < p.x + p.width && Math.abs(p.y - 20 - c.y) <= 30 && !P.some((o) => o !== p && o.type === 'solid' && c.x > o.x && c.x < o.x + o.width && o.y < p.y && o.y + o.height > p.y - 54))); }
  // (a tower where his friend goes the other way has each stone only while it is there: the level check walks it step by step, waysCheck.ts, and names what he cannot get)
  if (bad.length && met.ways?.length) { const named = validateAsJudged(st).errors; bad = bad.filter((c) => named.some((e) => e.startsWith(`${c.type} #${c.id} `))); }
  // (two worlds on one tree: a petal hangs in one of them, and the level check walks each as it stands, dreamCheck.ts, and names what he cannot get)
  if (bad.length && met.dream) { const named = validateAsJudged(st).errors; bad = bad.filter((c) => named.some((e) => e.startsWith(`${c.type} #${c.id} `))); }
  if (!bad.length || !met.openWater?.some((w) => w.kind === 'clear' || w.lights?.length || met.tides?.length)) return bad;
  const inn = stageAt(met, () => true), swum = swimsTo(inn);
  bad = bad.filter((c) => !swum(c.x, c.y));
  // (and what stands on the way home, over the sea or out of it, with the tide in)
  return met.tides?.length ? off(inn, bad) : bad;
}

test('mud is dug and clear water is swum: a petal in the way he digs or swims is his; planted in the earth, in a rock and in a shut chamber it is not', () => {
  const P = (id: number, x0: number, x1: number, y: number, height: number, more: Partial<Platform> = {}): Platform => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid', ...more });
  // a bank, a deep clear pool with a rock hanging in it, a hollow in its bed under a lid, and a bank
  const pool = { kind: 'clear' as const, x0: 500, x1: 2500, y: 784, bed: 1500 };
  const plats = [P(1, 0, 500, 770, 900), P(2, 2500, 3200, 770, 900), P(3, 500, 1500, 1500, 300, { bed: true }), P(4, 1500, 1560, 1300, 500), P(5, 1560, 1900, 1500, 300, { bed: true }), P(6, 1900, 1960, 1300, 500), P(7, 1500, 1960, 1260, 40), P(8, 1960, 2500, 1500, 300, { bed: true }), P(9, 900, 1100, 700, 500)];
  const st = (items: Collectible[], more: object = {}) => ({ platforms: plats, vines: [], collectibles: items, openWater: [pool], ...more }) as unknown as GeneratedStage;
  const red = (x: number, y: number, more: object = {}) => outOfReach(st([flower(1, x, y)], more), true).length > 0;
  assert.equal(red(700, 1300), false, 'deep in open clear water');
  assert.equal(red(1000, 1330), false, 'under the hanging rock');
  assert.equal(red(700, 1300, { openWater: [{ ...pool, kind: 'gray' }] }), true, 'the same, in gray');
  const lamp = { openWater: [{ ...pool, kind: 'gray', lights: [{ x: 700, r: 140 }] }] };
  assert.equal(red(700, 1300, lamp), false, 'the same, in gray a light falls on');
  assert.equal(red(820, 1300, lamp), false, 'by the edge of the light');
  assert.equal(red(1300, 1300, lamp), true, 'in the dark part of the same water');
  assert.equal(red(700, 1620, lamp), true, 'in the light, in the earth under the bed');
  assert.equal(red(1000, 950), true, 'inside the hanging rock');
  assert.equal(red(700, 1620), true, 'in the earth under the bed');
  assert.equal(red(250, 1200), true, 'in the bank');
  assert.equal(red(1730, 1400), true, 'in a chamber nothing leads into');
  // a wall of mud on dry land with a petal in it, and the same wall of rock
  const land = [P(1, 0, 2000, 770, 300), P(2, 900, 1100, 200, 410)], wall = P(3, 950, 1050, 610, 160);
  const at = (mud: boolean) => outOfReach({ platforms: [...land, { ...wall, ...(mud ? { mud: { push: 0 } } : {}) }], vines: [], collectibles: [flower(1, 1000, 730)], ...(mud ? { softMud: [{ id: 'a', kind: 'wall', x0: 950, x1: 1050, top: 610, floor: 770, plat: 3 }] } : {}) } as unknown as GeneratedStage, true).length;
  assert.equal(at(true), 0, 'in the mud: he digs it out');
  assert.equal(at(false), 1, 'in a rock of the same size: never');
});

test('a petal he passes hanging under a marked root is his, from end to end of it; under a root that is only a floor, too low, or past its end it is not (DIRECT-62, 6-2)', () => {
  const P = (id: number, x0: number, x1: number, y: number): Platform => ({ id, x: x0, y, width: x1 - x0, height: 38, type: 'solid' });
  // (a bank, a root 600 px long over gray, a bank: under it no floor to jump from, and none to come down on)
  const root = { id: 5, x0: 500, x1: 1100, y: 560, thick: 38, roll: true as const }, gray = { kind: 'gray' as const, x0: 500, x1: 1100, y: 784, bed: 1100 };
  const red = (x: number, y: number, more: object = {}) => outOfReach({ platforms: [P(1, 0, 500, 560), P(2, 1100, 1700, 560), P(5, 500, 1100, 560)], vines: [], collectibles: [flower(1, x, y)], openWater: [gray], clawRoots: [{ ...root, ...more }] } as unknown as GeneratedStage, false).length > 0;
  for (const x of [520, 800, 1080]) for (const under of [4, 36, 68]) assert.equal(red(x, 598 + under), false, `x ${x}, ${under} px under it`);
  assert.equal(red(800, 634, { roll: undefined, catch: true }), false, 'one he can only catch');
  assert.equal(red(800, 634, { roll: undefined }), true, 'not marked: no way under it');
  assert.equal(red(800, 598 + 140), true, 'under his feet');
});

test('a petal in the arc of a hop off an animal\'s back is his; with the animal gone, or far over it, it is not (6-3, ENG-W6A\'s find)', () => {
  const P = (id: number, x0: number, x1: number, y: number): Platform => ({ id, x: x0, y, width: x1 - x0, height: 300, type: 'solid' });
  // (two banks 1,200 px apart over gray, and she lies in the middle)
  const gray = { kind: 'gray' as const, x0: 500, x1: 1700, y: 784, bed: 1100 }, her = { rows: [{ row: { who: 'manatee', x: 1100 }, y: 784, back: 99 }], herds: [] };
  const red = (y: number, neighbours?: object) => outOfReach({ platforms: [P(1, 0, 500, 760), P(2, 1700, 2200, 760)], vines: [], collectibles: [flower(1, 1100, y)], openWater: [gray], ...(neighbours ? { neighbours } : {}) } as unknown as GeneratedStage, false).length > 0;
  assert.equal(red(660, her), false, 'over her back');
  assert.equal(red(660), true, 'she is not there');
  assert.equal(red(330, her), true, 'far over her');
});

test('a petal planted in the earth of every level with mud or a tide goes red, and only that one', () => {
  for (const l of generateAllLevels()) {
    const st = generateStage(l);
    if (!st.softMud?.length && !st.tides?.length) continue;
    const deep = st.platforms.filter((p) => p.type === 'solid' && !p.mud && p.height > 260 && p.width > 200).sort((a, b) => b.width - a.width)[0];
    if (deep) assert.deepEqual(outOfReach({ ...st, collectibles: [...st.collectibles, flower(99001, deep.x + deep.width / 2, deep.y + 170)] }, true).map((c) => c.id), [99001], l.id);
    // (and in a rock grown round one of its own petals, one he can get as the level is laid: the only way where a level has no earth so thick, 6-8's boughs; asked of every level.
    //  What else the rock has buried goes red with it, nothing outside it does.
    //  A level that lays no petal, 6-7, is given one over the floor he starts on)
    const own = st.collectibles.filter((c) => c.type === 'flower'), at = own[own.length >> 1] ?? flower(99003, st.spawnX, st.spawnY - 40), all = own.length ? st.collectibles : [...st.collectibles, at];
    const rock = { ...plat(99002, at.x - 200, at.y - 170, 400, 400) }, inRock = (c: Collectible) => c.x > rock.x && c.x < rock.x + rock.width && c.y > rock.y && c.y < rock.y + rock.height;
    assert.deepEqual(outOfReach({ ...st, collectibles: all }, true), [], `${l.id}: as it is laid`);
    const red = outOfReach({ ...st, collectibles: all, platforms: [...st.platforms, rock] }, true);
    assert.ok(red.some((c) => c.id === at.id), `${l.id}: the petal at ${Math.round(at.x)},${Math.round(at.y)} in the middle of a rock counts as his`);
    assert.deepEqual(red.filter((c) => !inRock(c)).map((c) => c.id), [], `${l.id}: nothing outside the rock`);
  }
});

test('every flower, fruit and leaf in every stage is somewhere he can get it', () => {
  const levels = generateAllLevels();
  const bad: string[] = [];
  for (const l of levels) {
    for (const v of [1, 2]) {
      setLayoutVariant(v);
      const st = generateStage(l);
      // (the stage's moss runs too: a petal over a run he slides is his, as the level check counts it)
      // (a petal in the air of 8-3 is his if a throw that a friend catches brings him by it, and only then: troopView.ts onAThrow, red with one moved off in directLevel83.test.ts;
      //  one in the air of 8-6 if a flight from the crown before it brings him by it and on: swoopView.ts onAFlight, red with one moved off in directLevel86.test.ts;
      //  one at the leaves of a tree of 9-7 if he sits in them: bentTreeView.ts onATree, red with one moved off in directLevel97.test.ts)
      for (const c of outOfReach(st, skillHeldAt('glide', (l.worldIndex - 1) * 10 + l.miniIndex))) if (!(c.thrown && st.troop && onAThrow(st.troop, c)) && !(st.swoop && onAFlight(st.swoop, c)) && !(st.bentTrees && onATree(st.bentTrees, c)) && !(st.stick && stickTakes(st, c.x, c.y, false))) bad.push(`${l.id}/${v} ${c.type} (${Math.round(c.x)}, ${Math.round(c.y)})`);
      if (v === 1) {
        // (as the game judges it: 1-1 on its flown arcs, levelCheck.ts validateAsJudged; changed, INT-1-1)
        const errs = validateAsJudged(st).errors.filter((e) => /out of reach|inside platform|overlap/.test(e));
        if (errs.length) bad.push(`${l.id}: ${errs[0]}`);
      }
    }
  }
  setLayoutVariant(null);
  // (1-9 since 11-14: the old hand-built 1-6's proto plan went, R-165.238, and the hand-built 1-7 with BUILD-17)
  for (const [id, plan] of [['1-9', '1-9'], ['1-1', '1-1']] as const) {
    for (const seed of [1, 2, 7]) {
      const st = buildProtoStage(levels.find((l) => l.id === id)!, seed, plan);
      for (const c of badPickups({ platforms: st.platforms, vines: st.vines, waterY: st.waterY }, st.collectibles)) bad.push(`${plan}/${seed} ${c.type} (${Math.round(c.x)}, ${Math.round(c.y)})`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});
