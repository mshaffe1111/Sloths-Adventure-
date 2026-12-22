/**
 * ENG-AIRFAST2 (the lead, 12-20 4:07 PM): the level check's air reach memo (levelCheck.ts AIR_REACH, kept across checks) is bounded. It
 * kept 1 MB per key for the whole session and its key held each stage's own arcs, so every stage built could add one (a cache that only
 * grows is a leak; PERFORMANCE-RULES: no growth from stage to stage). Now the arcs are put on at the lookup and at most AIR_REACH_KEEP
 * move sets are kept, the least recently used dropped. A dropped set is filled again from the reach tables: the same answers.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { levelConfig } from './realPlay.ts';
import { generateStage } from './stageGenerator.ts';
import { AIR_REACH_KEEP, airReachHeld, validateStage, type JumpArcs } from './levelCheck.ts';
import type { Platform, Vine } from './types.ts';

const plat = (id: number, x: number, x1: number, y: number, height: number): Platform => ({ id, x, y, width: x1 - x, height, type: 'solid' } as Platform);
/** levelCheckPocket.test.ts's toy: a vine beside a full-height wall, a pocket under a ledge (the air test is asked) */
function toy(mission = 31) {
  const base = generateStage({ ...levelConfig('4-1'), unlocked: true }, 'normal');
  const platforms: Platform[] = [plat(1, 200, 1000, 1000, 46), plat(2, 1000, 1970, 760, 46), plat(4, 1070, 1900, 1000, 46), plat(5, 1900, 1970, 500, 1300),
    plat(6, 1970, 2600, 1000, 46), plat(3, 1000, 1070, 760, 1040)];
  const vines: Vine[] = [{ id: 1, x: 980, topY: 760, bottomY: 1000, vineType: 'tree_climb' } as Vine];
  return {
    ...base, platforms, vines, ropes: [], collectibles: [], enemies: [], zones: [], updrafts: [], links: [], lanes: [], kit: undefined,
    spawnX: 300, spawnY: 1000, exitTotemX: 2500, exitTotemY: 1000, checkpoints: [],
    // (`mission`: which stage of the game it plays as: the early help eases off with it, so each is a move set of its own, airBound.ts)
    config: { ...base.config, worldIndex: Math.ceil(mission / 10), miniIndex: ((mission - 1) % 10) + 1, levelWidth: 2800, levelHeight: 1800 },
  } as unknown as typeof base;
}
const arcs = (g: number): JumpArcs => ({ single: { gap: g, climb: { block: 40, thin: 40 } }, double: { gap: g + 90, climb: { block: 90, thin: 90 } } });
/** eight move sets: Normal's help on eight stages (ENG-AIRREACH: a held jump asks the full jump's own flights, so a hold is no set of its own) */
const SETS = [6, 9, 12, 15, 18, 21, 24, 31];
const said = (v: ReturnType<typeof validateStage>) => JSON.stringify({ e: v.errors, r: [...v.reachableIds].sort((a, b) => a - b) });

test('the air reach memo holds at most AIR_REACH_KEEP move sets, and a stage\'s arcs add none', () => {
  const st = toy();
  let peak = 0;
  for (const m of SETS) {
    validateStage(toy(m), { rooms: false, slots: false });
    peak = Math.max(peak, airReachHeld().keys);
  }
  assert.equal(peak, AIR_REACH_KEEP, `${SETS.length} move sets fill it`);
  console.log(`# ${SETS.length} move sets: peak ${peak} kept, ${airReachHeld().bytes} bytes`);
  assert.ok(peak <= AIR_REACH_KEEP, `kept ${peak} move sets (at most ${AIR_REACH_KEEP})`);
  assert.ok(airReachHeld().bytes <= AIR_REACH_KEEP * 2 * 65536 * 8);
  validateStage(st, { rooms: false, slots: false });
  const before = airReachHeld().keys;
  validateStage(st, { rooms: false, slots: false, hold: 0.7 });
  assert.equal(airReachHeld().keys, before, 'nor does a held walk');
  for (let g = 100; g < 300; g += 10) validateStage(st, { rooms: false, slots: false, arcs: arcs(g) });
  assert.equal(airReachHeld().keys, before, '20 stages\' arcs kept no more');
});

test('a move set dropped from the memo and filled again answers the same', () => {
  const st = toy();
  const first = SETS.map((m) => said(validateStage(toy(m), { rooms: false, slots: false })));
  // (the first sets were dropped by the later ones: asked again in the other order, each is filled again)
  const again = [...SETS].reverse().map((m) => said(validateStage(toy(m), { rooms: false, slots: false }))).reverse();
  assert.deepEqual(again, first);
  const withArcs = [100, 200, 150].map((g) => said(validateStage(st, { rooms: false, slots: false, arcs: arcs(g) })));
  const withArcsAgain = [150, 100, 200].map((g) => said(validateStage(st, { rooms: false, slots: false, arcs: arcs(g) })));
  assert.deepEqual([withArcsAgain[1], withArcsAgain[2], withArcsAgain[0]], withArcs);
});

// ENG-AIRFAST2: a flood is kept across checks by everything it reads (airPath.ts FloodCache); one is never handed to air that differs.
// Each pair below differs in ONE thing the flood reads (a wall only, a lid only, the reach only: the strip, its tops and the window the
// same) and answers differently, so a key that left that thing out would hand the first pair's flood to the second.
test('a kept flood answers only the same air: a wall, a lid or the reach that differs, or a wall moved in place, gets its own', async () => {
  const { airFrom, FloodCache } = await import('./airPath.ts');
  const P = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as Platform;
  const wallA = P(1, 0, 500, 200, 400), wallB = P(2, 260, 500, 200, 400), wallBAway = P(2, 600, 500, 200, 400);
  const piece = P(3, 300, 700, 100, 20), under = P(5, 650, 760, 100, 20);
  const roof = P(4, 150, 650, 1100, 20), roofAway = P(4, 700, 650, 1100, 20);
  const world = (walls: Platform[], lids: Platform[]) => ({ walls, lids, half: 16, height: 48, land: 20, lo: 0, hi: 3000 });
  const from = { x0: 200, x1: 260, y0: 500, y1: 500 };
  // (two reaches alike at the take-off's height and at the bottom, so the window is the same; the narrow one holds him over the take-off)
  const wide = () => 600, narrow = (dy: number) => (dy === 0 || dy <= -400 ? 600 : 5);
  let floods = new FloodCache(10_000);
  const ask = (w: ReturnType<typeof world>, reach: (dy: number) => number, id: string, p: Platform, cached: boolean) =>
    airFrom(from, w, 100, reach, 900, [...w.walls, ...w.lids, piece, under], cached ? { floods, reachId: id } : undefined)(p);
  type Case = [string, ReturnType<typeof world>, (dy: number) => number, string, Platform];
  const pairs: Array<[Case, Case]> = [
    [['the slot', world([wallA, wallB], [wallA]), wide, 'wide', piece], ['wall B away (the wall only)', world([wallA, wallBAway], [wallA]), wide, 'wide', piece]],
    [['under a roof', world([wallA], [wallA, roof]), wide, 'wide', under], ['the roof moved (the lid only)', world([wallA], [wallA, roofAway]), wide, 'wide', under]],
    [['wide reach', world([wallA, wallBAway], [wallA]), wide, 'wide', piece], ['narrow reach (the reach only)', world([wallA, wallBAway], [wallA]), narrow, 'narrow', piece]],
  ];
  for (const [a, b] of pairs) {
    const fa = ask(a[1], a[2], a[3], a[4], false), fb = ask(b[1], b[2], b[3], b[4], false);
    assert.notEqual(fa, fb, `${a[0]} / ${b[0]}: the toy answers differently`);
    floods = new FloodCache(10_000);
    assert.equal(ask(a[1], a[2], a[3], a[4], true), fa, a[0]);
    assert.equal(ask(b[1], b[2], b[3], b[4], true), fb, b[0]);
    assert.equal(ask(a[1], a[2], a[3], a[4], true), fa, `${a[0]} again`);
  }
  // a wall moved in place after its flood was kept: the next ask sees the wall where it is now
  floods = new FloodCache(10_000);
  const wb = { ...wallB }, w1 = world([wallA, wb], [wallA]);
  assert.equal(ask(w1, wide, 'wide', piece, true), ask(world([wallA, wallB], [wallA]), wide, 'wide', piece, false));
  wb.x = 600;
  assert.equal(ask(w1, wide, 'wide', piece, true), ask(world([wallA, wallBAway], [wallA]), wide, 'wide', piece, false), 'the moved wall');
  // a kept flood half flooded (a yes found early), then the wall it was made with moved in place, then the same air asked again (a new
  // wall where the first stood): its rows not yet made must see the wall where it stood when the flood was made (the kept flood's copy)
  floods = new FloodCache(10_000);
  const deep = P(6, 300, 880, 100, 20);
  const wc = { ...wallBAway }, w2 = world([wallA, wc], [wallA]);
  assert.equal(ask(w2, wide, 'wide', piece, true), ask(world([wallA, wallBAway], [wallA]), wide, 'wide', piece, false));
  wc.x = 260;
  assert.equal(ask(world([wallA, { ...wallBAway }], [wallA]), wide, 'wide', deep, true), ask(world([wallA, wallBAway], [wallA]), wide, 'wide', deep, false), 'the same air after the first wall moved');
  // bounded by rows
  floods = new FloodCache(200);
  for (let i = 0; i < 20; i++) ask(world([wallA, P(2, 300 + 40 * i, 500, 200, 400)], [wallA]), wide, 'wide', piece, true);
  assert.ok(floods.size > 1 && floods.size < 20 && floods.heldRows <= 200, `${floods.size} floods, ${floods.heldRows} rows`);
});

// ENG-LOADFAST (the lead, 12-21 2:18 PM): a world's print holds everything a flood reads of it, so a take-off asked again in a world with
// the same print is handed its kept flood by a short key; one wall, one lid or one piece moved 1 px, a height 1 px taller, or two pieces
// swapped is another world (a miss: the flood is found again only by its whole key, gathered afresh).
test('a world\'s print: the same numbers hit; a wall, a lid or a piece moved 1 px, or two pieces swapped, miss', async () => {
  const { airFrom, airWorld, FloodCache, AIR_PRINT_KEEP, airPrintsHeld } = await import('./airPath.ts');
  const P = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as Platform;
  const walls = () => [P(1, 0, 500, 200, 400), P(2, 260, 500, 200, 400)];
  const lids = () => [P(1, 0, 500, 200, 400), P(4, 150, 650, 1100, 20)];
  const pieces = () => [...walls(), P(4, 150, 650, 1100, 20), P(3, 300, 700, 100, 20), P(5, 650, 760, 100, 20)];
  const make = (w: Platform[], l: Platform[], ps: Platform[]) => ({ world: airWorld({ walls: w, lids: l, half: 16, height: 48, land: 20, lo: 0, hi: 3000 }, ps), ps });
  const floods = new FloodCache(10_000);
  const from = { x0: 200, x1: 260, y0: 500, y1: 500 };
  const ask = (m: ReturnType<typeof make>) => airFrom(from, m.world, 100, () => 600, 900, m.ps, { floods, reachId: 'wide' })(m.ps[4]);
  const first = make(walls(), lids(), pieces());
  const said = ask(first);
  const same = make(walls(), lids(), pieces());
  assert.equal(same.world.id, first.world.id, 'the same numbers in new pieces: the same print');
  let hits = floods.quickHits;
  assert.equal(ask(same), said);
  assert.equal(floods.quickHits, hits + 1, 'the same world asked again: a hit');
  const moved = (list: Platform[], i: number, k: keyof Platform, by = 1) => list.map((p, j) => (j === i ? { ...p, [k]: (p[k] as number) + by } : p));
  const swapped = pieces();
  [swapped[2], swapped[3]] = [swapped[3], swapped[2]];
  const changes: Array<[string, ReturnType<typeof make>]> = [
    ['one wall 1 px right', make(moved(walls(), 1, 'x'), lids(), pieces())],
    ['one wall 1 px taller', make(moved(walls(), 1, 'height'), lids(), pieces())],
    ['one lid 1 px down', make(walls(), moved(lids(), 1, 'y'), pieces())],
    ['one lid 1 px wider', make(walls(), moved(lids(), 1, 'width'), pieces())],
    ['one piece 1 px right', make(walls(), lids(), moved(pieces(), 3, 'x'))],
    ['one piece 1 px down', make(walls(), lids(), moved(pieces(), 3, 'y'))],
    ['two pieces swapped', make(walls(), lids(), swapped)],
    ['his body 1 px wider', { world: airWorld({ walls: walls(), lids: lids(), half: 17, height: 48, land: 20, lo: 0, hi: 3000 }, pieces()), ps: pieces() }],
    ['the strip 1 px shorter', { world: airWorld({ walls: walls(), lids: lids(), half: 16, height: 48, land: 20, lo: 0, hi: 2999 }, pieces()), ps: pieces() }],
  ];
  for (const [what, m] of changes) {
    assert.notEqual(m.world.id, first.world.id, `${what}: another print`);
    hits = floods.quickHits;
    ask(m);
    assert.equal(floods.quickHits, hits, `${what}: no quick hit`);
  }
  // bounded: at most AIR_PRINT_KEEP prints kept, whatever is built
  for (let i = 0; i < 3 * AIR_PRINT_KEEP; i++) make(moved(walls(), 0, 'x', 1000 + i), lids(), pieces());
  assert.ok(airPrintsHeld().prints <= AIR_PRINT_KEEP, `${airPrintsHeld().prints} prints kept (at most ${AIR_PRINT_KEEP})`);
});

test('quick keys are bounded and go with their flood', async () => {
  const { airFrom, airWorld, FloodCache } = await import('./airPath.ts');
  const P = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as Platform;
  const piece = P(3, 300, 700, 100, 20);
  const ask = (floods: InstanceType<typeof FloodCache>, i: number, j: number) => {
    const walls = [P(1, 0, 500, 200, 400), P(2, 300 + 40 * i, 500, 200, 400)];
    const ps = [...walls, piece];
    return airFrom({ x0: 200, x1: 260, y0: 500 + j, y1: 500 + j }, airWorld({ walls, lids: [walls[0]], half: 16, height: 48, land: 20, lo: 0, hi: 3000 }, ps), 100, () => 600, 900, ps, { floods, reachId: 'wide' })(piece);
  };
  // (rows bound: floods dropped, and their quick keys with them)
  const byRows = new FloodCache(200, 10_000);
  for (let i = 0; i < 40; i++) ask(byRows, i % 20, 0);
  assert.ok(byRows.size < 20, `${byRows.size} floods kept`);
  assert.equal(byRows.deadAliases(), 0, `quick keys of dropped floods (of ${byRows.aliasCount})`);
  // (count bound)
  const byCount = new FloodCache(1_000_000, 8);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) ask(byCount, i, j);
  assert.ok(byCount.aliasCount <= 8, `${byCount.aliasCount} quick keys (at most 8)`);
});

// ENG-LOADFAST: a flood made with one reach is handed to another only where the two give the same number at every height the flood reads
// (levelCheck.ts airAgrees). (ENG-AIRREACH: the pair that differed only far down was the held jump and the full one, 8,596 px under the
// take-off, a rounding of the old closed-form tables. A held walk now asks the full jump's own set, so the pair here is made: the full
// jump's flights, and the same ones a px longer from that height down.)
test('two reaches share a flood only where they agree at every height it reads', async () => {
  const { airAgreeProbe, airReachOfBound, airReachProbe } = await import('./levelCheck.ts');
  const { flyBound } = await import('./airBound.ts');
  const flights = flyBound({ setting: 'easy', assist: 1, dbl: true, glide: false });
  const BEND = -8596;
  const bent = { ...flights, ledge: { ...flights.ledge, at: (d: number) => flights.ledge.at(d) + (d <= BEND ? 1 : 0) } };
  const full = airReachOfBound('full', flights), other = airReachOfBound('bent', bent);
  assert.equal(airAgreeProbe(other, full, 'ledge', -2000, 300), true, 'the two over 1-1\'s heights');
  // (the first height they differ, found by asking every one: the probe must refuse any span holding it)
  let first = NaN;
  for (let d = 0; d >= -12_000; d--) if (airReachProbe(other, 'ledge', d) !== airReachProbe(full, 'ledge', d)) { first = d; break; }
  assert.equal(first, BEND, 'they differ from there down');
  assert.equal(airAgreeProbe(other, full, 'ledge', first, 0), false, 'a span holding the first difference');
  assert.equal(airAgreeProbe(other, full, 'ledge', first + 1, 0), true, 'the span just short of it');
  assert.equal(airAgreeProbe(other, full, 'ledge', -20_000, 0), false, 'never past it once found');
  // arcs: they reach past his own flights at no height when they are flown ones (1-1's), and at the heights they cover when they are not
  const arcs = (g: number) => airReachOfBound(`arcs ${g}`, flights, g);
  const arcsDiffer = (a: ReturnType<typeof arcs>) => { for (let d = -2000; d <= 300; d++) if (airReachProbe(a, 'ledge', d) !== airReachProbe(full, 'ledge', d)) return true; return false; };
  assert.equal(arcsDiffer(arcs(287)), false, '1-1\'s widest arc is inside his furthest flight');
  assert.equal(airAgreeProbe(arcs(287), full, 'ledge', -2000, 300), true);
  assert.equal(arcsDiffer(arcs(5000)), true);
  assert.equal(airAgreeProbe(arcs(5000), full, 'ledge', -2000, 300), false, '5000 px arcs');
  // a climb's reach is its own (the leap)
  assert.equal(airAgreeProbe(other, full, 'climb', -20_000, 300), true);
});
