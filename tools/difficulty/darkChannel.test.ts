// npx tsx --test tools/difficulty/darkChannel.test.ts   (CI: gates.yml, the engine tools' tests)
/**
 * The meter's DARK channel (ENG-COV31; METER-COVERAGE #28, the reading term; score.ts darkChallenges): the glowworms' dark (gen2/dark.ts)
 * is priced RIM BY RIM from the dark's own rule. Each stop the route makes at a rim whose landing's glowworm sleeps (beats.ts 'dark rims')
 * is one press against a deadline, deadlineBits(open): open is the time the laid stage gives him to take his thumb off and still stand
 * short of the rim, the rule's own reaction (dark.ts DARK_LAND_REACT) plus the room past the rule's stopping distance (darkStop) at a run.
 * A rim whose landing is lit on a clock (a spore puff's glow, ADR-004) is a window he waits for: windowBits(period, the rule's go window).
 * And the SPORE cloud (score.ts sporeChallenges; #30) is a timed crossing on its own clock, the falling pod's form (podCrossing) on the
 * cloud's own clear spell (zones.ts sporeClearTime); a miss only slows him.
 * Planted: a dark the channel cannot read (no glowworms; a stage gen2 did not lay; a stop no rim owns) is REFUSED, never priced as
 * nothing; the coverage table without a channel or a bot is a coveragecheck fault. On bcc1e31dc 3-1 was refused: unpriced zone:dark,
 * and behind it zone:spore.
 */
import '../../src/game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DARK_AHEAD, DARK_LAND_REACT, darkRims, darkStop } from '../../src/game/gen2/dark.ts';
import { SPORE, sporeClearTime, sporeClock } from '../../src/game/zones.ts';
import { PHYS } from '../../src/game/physics.ts';
import { darkChallenges, darkOpen, deadlineBits, podCrossing, scoreStage, sporeChallenges, UnpricedPiece, windowBits } from './score.ts';
import { judge, resolves, vocabulary, type Table } from './coveragecheck.ts';
import { sampleRoute, type Beat } from '../inspect/beats.ts';
import type { Route } from '../inspect/route.ts';

const SETTINGS = ['normal', 'easy'] as const;
const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} vs ${b}`);

// ───────────── the toy: a ledge in a glowworm dark, a step off its right end down onto a floor whose glowworm sleeps ─────────────
const ledge = { id: 1, x: 0, y: 500, width: 600, height: 30, type: 'solid' };
const floor = { id: 2, x: 560, y: 700, width: 700, height: 30, type: 'solid' };
const worm = { id: 7, x: 630, y: 610, r: 190, sleep: true };
const dark = (lights: object[], glow = true) => ({ kind: 'dark', x0: -200, x1: 1500, top: 100, bottom: 1000, baseY: 700, dir: 1, period: 1, warn: 0, active: 1, force: 0, offset: 0, lights, ...(glow ? { glow: true } : {}) });
const toy = (lights: object[] = [worm], glow = true, gen2 = true) => ({ platforms: [ledge, floor], zones: [dark(lights, glow)], config: { levelWidth: 4000 }, ...(gen2 ? { gen2: {} } : {}) });
/** he comes onto the ledge at `from`, walks to its right end and steps off it */
const way = (from: number): Route => ({ segs: [
  { kind: 'walk', x0: from, y0: 500, x1: 600, y1: 500, dt: (600 - from) / PHYS.maxRun, plat: ledge },
  { kind: 'drop', x0: 600, y0: 500, x1: 624, y1: 700, dt: 0.5, from: ledge, plat: floor },
  { kind: 'walk', x0: 624, y0: 700, x1: 1200, y1: 700, dt: 2, plat: floor },
] } as unknown as Route);
const zoneBeat = { t: 0, x: 100, y: 500, letter: 'Z', what: 'darkness: wake the glowworms, find the way', fam: 'zone:dark' } as unknown as Beat;
const rimBeat = (x = 600, y = 500) => ({ t: 2, x, y, letter: 'Z', what: 'stands at a dark rim until the glowworms over the landing wake', fam: 'beat:dark rims' }) as unknown as Beat;
const run = (st: object, route: Route, beats: Beat[], setting: 'normal' | 'easy' = 'normal') => darkChallenges(st, route, sampleRoute(route), beats, setting, false, 'toy');
const priced = (from: number, setting: 'normal' | 'easy', st: object = toy()) => run(st, way(from), [zoneBeat, rimBeat()], setting);

test('the toy is the dark\'s own: gen2/dark.ts reads the ledge\'s right end as a rim whose landing\'s glowworm sleeps', () => {
  const rims = darkRims(toy() as never).filter((r) => r.piece === ledge && r.dir === 1);
  assert.equal(rims.length, 1);
  assert.equal(rims[0].light, worm);
  assert.equal(rims[0].onto, floor);
});

test('darkOpen: the rule\'s own reaction at its stopping distance or under, and the spare room past it at a run on top', () => {
  for (const s of SETTINGS) {
    near(darkOpen(0, s), DARK_LAND_REACT[s], `${s}: no room`);
    near(darkOpen(darkStop(s), s), DARK_LAND_REACT[s], `${s}: the rule's stopping distance`);
    near(darkOpen(darkStop(s) + PHYS.maxRun, s), DARK_LAND_REACT[s] + 1, `${s}: a second's run to spare`);
  }
  assert.ok(darkOpen(0, 'easy') > darkOpen(0, 'normal'), 'Easy\'s rule gives the longer reaction (DARK_AHEAD\'s factor)');
});

test('a stop at a sleeping rim is one press against a deadline on the room the laid stage gives; a retry; the zone\'s beat adds nothing', () => {
  for (const s of SETTINGS) {
    const out = priced(100, s);
    assert.deepEqual(out.map((c) => [c.kind, c.cost, c.threat]), [['dark-stop', 'retry', false]], s);
    near(out[0].bits, deadlineBits(darkOpen(500, s)), `${s}: 500 px of room`);
    assert.equal(out[0].x, 600);
    assert.deepEqual(out[0].ys, [500, 500]);
    assert.match(out[0].note, /room 500 px/);
  }
});

test('less room reads harder, never past the rule\'s own reaction; Easy never over Normal', () => {
  const bits = (from: number, s: 'normal' | 'easy') => priced(from, s)[0].bits;
  for (const s of SETTINGS) {
    assert.ok(bits(0, s) < bits(300, s) && bits(300, s) < bits(480, s), `${s}: 600 px < 300 px < 120 px of room`);
    near(bits(580, s), deadlineBits(DARK_LAND_REACT[s]), `${s}: 20 px of room is the rule's reaction`);
    near(bits(600 - darkStop(s), s), deadlineBits(DARK_LAND_REACT[s]), `${s}: at the rule's stopping distance`);
  }
  for (const from of [0, 300, 480, 580]) assert.ok(bits(from, 'easy') <= bits(from, 'normal') + 1e-9, `from ${from}`);
});

test('a hurt floor under the rim makes a blind step off cost a heart (the stage\'s own heartFalls), soft where it is soft', () => {
  assert.equal(priced(100, 'normal', { ...toy(), heartFalls: [{ x0: 590, x1: 700, soft: false }] })[0].cost, 'heart');
  assert.equal(priced(100, 'normal', { ...toy(), heartFalls: [{ x0: 590, x1: 700, soft: true }] })[0].cost, 'soft');
});

test('a dark with no stop on the route asks nothing; a stage with no dark asks nothing', () => {
  assert.deepEqual(run(toy(), way(100), [zoneBeat]), []);
  assert.deepEqual(run({ platforms: [ledge, floor], zones: [] }, way(100), []), []);
});

test('planted: a dark the channel cannot read is refused (UnpricedPiece), never priced as nothing', () => {
  const refuses = (piece: string, f: () => unknown, what: string) => assert.throws(f, (e: unknown) => e instanceof UnpricedPiece && e.piece === piece, what);
  refuses('zone:dark', () => priced(100, 'normal', toy([{ x: 630, y: 610, r: 190 }], false)), 'the fireflies\' dark (no glowworms)');
  refuses('zone:dark', () => priced(100, 'normal', toy([worm], true, false)), 'a glowworm dark gen2 did not lay (beats.ts counts no rims there)');
  refuses('beat:dark rims', () => run(toy(), way(100), [zoneBeat, rimBeat(3000, 500)]), 'a stop no move of the route makes');
  refuses('beat:dark rims', () => run({ ...toy(), platforms: [ledge, { ...floor, x: 2000 }] }, way(100), [zoneBeat, rimBeat()]), 'a stop no rim of the laid stage owns');
});

// ───────────── the same toy with a spore puff on the floor: its glow is the landing's light, on the puff's clock ─────────────
const puff = { kind: 'spore', x0: 560, x1: 860, top: 480, bottom: 740, baseY: 700, dir: 1, period: SPORE.period, warn: SPORE.warn, active: SPORE.active, offset: 0, force: 0, emit: [710] };
const glowOf = (z: typeof puff) => ({ x: 640, y: 610, r: 190, clock: sporeClock(z) });

test('a rim whose landing is lit on a clock is a window he waits for: the rule\'s go window (lit, less DARK_AHEAD) out of the period', () => {
  const st = toy([glowOf(puff)]);
  assert.equal(darkRims(st as never).find((r) => r.piece === ledge && r.dir === 1)!.light!.clock!.len, SPORE.warn + SPORE.active, 'the toy\'s rim is lit on the puff\'s clock');
  for (const s of SETTINGS) {
    // (beats.ts counts no stop at a clocked rim: no beat names it, the channel finds it on the route)
    const out = run(st, way(100), [zoneBeat], s);
    assert.deepEqual(out.map((c) => [c.kind, c.cost, c.threat, c.x]), [['dark-wait', 'retry', false, 600]], s);
    near(out[0].bits, windowBits(SPORE.period, SPORE.warn + SPORE.active - DARK_AHEAD[s]), `${s}: the go window`);
  }
  // (a longer lit window is the easier wait)
  const long = run(toy([glowOf({ ...puff, active: SPORE.active + 1 })]), way(100), [zoneBeat])[0].bits;
  assert.ok(long < run(st, way(100), [zoneBeat])[0].bits);
  // (planted: a way that never goes over the rim waits for nothing)
  assert.deepEqual(run(st, { segs: way(100).segs.slice(0, 1) } as Route, [zoneBeat]), []);
});

test('a spore cloud is a timed crossing on its own clock: the clear spell less his time in it, out of the period; a miss only slows him', () => {
  const st = { zones: [puff] };
  const route = way(100), samples = sampleRoute(route);
  const out = sporeChallenges(st, samples);
  assert.equal(out.length, 1, 'once for the stretch the route spends in it');
  const inWay = Number(/([\d.]+)s in its way/.exec(out[0].note)![1]);
  assert.ok(inWay > 0.5 && inWay < 2, `the drop into its box and the walk through it: ${inWay} s`);
  const first = samples.find((q) => q.x >= puff.x0 && q.x <= puff.x1 && q.y >= puff.top - 30 && q.y <= puff.bottom + 30)!;
  assert.equal(out[0].x, first.x);
  assert.ok(Math.abs(out[0].bits - windowBits(SPORE.period, podCrossing(SPORE.period, sporeClearTime(puff), inWay).open)) < 0.01, out[0].note);
  assert.deepEqual([out[0].kind, out[0].cost, out[0].stakes, out[0].threat], ['hazard', 'retry', 1, true]);
  // (a longer cloud leaves the shorter clear spell: harder; a cloud the route never enters asks nothing)
  assert.ok(sporeChallenges({ zones: [{ ...puff, active: 3.4 }] }, samples)[0].bits > out[0].bits);
  assert.deepEqual(sporeChallenges({ zones: [{ ...puff, x0: 3000, x1: 3300 }] }, samples), []);
  // (a crossing longer than one clear spell is taken in parts, each its own press)
  const slow = sampleRoute({ segs: [{ kind: 'walk', x0: 560, y0: 700, x1: 860, y1: 700, dt: 9, plat: floor }] } as unknown as Route);
  assert.ok(sporeChallenges(st, slow).length >= 2);
});

test('3-1 end to end (seed 1, both settings): scored, its dark priced stop by stop on the rule\'s numbers, its spore clouds on their clocks', () => {
  const top: Record<string, number> = {};
  for (const s of SETTINGS) {
    const r = scoreStage('3-1', s, 1, new Map());
    const stops = r.challenges.filter((c) => c.kind === 'dark-stop');
    assert.ok(stops.length >= 3, `${s}: ${stops.length} stops: ${JSON.stringify(r.count)}`);
    assert.ok(r.pieces.includes('zone:dark') && r.pieces.includes('beat:dark rims'), r.pieces.join(' '));
    // (never over the rule's own reaction, plus the crumble's bit where he stands on crumbling wood; never free)
    for (const c of stops) assert.ok(c.bits > 0 && c.bits <= deadlineBits(DARK_LAND_REACT[s]) + 1 + 1e-9, `${s}: ${c.note} ${c.bits}`);
    assert.equal(r.challenges.filter((c) => c.kind === 'hazard' && /dark/.test(c.note)).length, 0, `${s}: no dark beat left at a hazard's price`);
    // (its spore clouds: each a timed crossing that costs no heart; its puff-lit rims, where the route goes over one, on the puff's clock)
    const clouds = r.challenges.filter((c) => /^spore cloud/.test(c.note));
    assert.ok(clouds.length >= 1 && r.pieces.includes('zone:spore'), `${s}: ${clouds.length} clouds`);
    for (const c of clouds) assert.deepEqual([c.kind, c.cost], ['hazard', 'retry'], c.note);
    for (const c of r.challenges.filter((q) => q.kind === 'dark-wait')) near(c.bits, windowBits(SPORE.period, SPORE.warn + SPORE.active - DARK_AHEAD[s]), `${s}: ${c.note}`);
    top[s] = Math.max(...stops.map((c) => c.bits - (/ crumble/.test(c.note) ? 1 : 0)));
  }
  assert.ok(top.easy <= top.normal + 1e-9, `Easy's hardest stop ${top.easy} never over Normal's ${top.normal}`);
});

test('planted: the coverage table without the dark\'s or the spore\'s channel or bot is a coveragecheck fault on a stage that lays them', () => {
  const table = JSON.parse(fs.readFileSync(new URL('../../reference/design/meter-coverage.json', import.meta.url), 'utf8')) as Table;
  const uses = new Map([['zone:dark', new Set(['toy'])], ['beat:dark rims', new Set(['toy'])], ['zone:spore', new Set(['toy'])]]);
  const about = (t: Table) => judge(vocabulary(), t, [], uses, []).faults.filter((f) => /zone:dark|beat:dark rims|move:creep|zone:spore/.test(f));
  assert.deepEqual(about(table), [], 'with the rows: no fault');
  for (const id of ['zone:dark', 'beat:dark rims', 'zone:spore']) for (const half of ['bot', 'channel'] as const) {
    const bare = { ...table, pieces: { ...table.pieces, [id]: { ...table.pieces[id], [half]: null } } };
    assert.ok(about(bare).some((f) => f.startsWith(`(b) ${id} on toy: no ${half}`)), `${id} without its ${half}: (b)`);
  }
  for (const id of ['zone:dark', 'beat:dark rims', 'move:creep']) {
    const { [id]: _gone, ...rest } = table.pieces;
    assert.ok(about({ ...table, pieces: rest }).some((f) => f.startsWith(`(a) ${id}: in the code, no entry`)), `${id} with no entry: (a)`);
  }
  // (the bot the rows name is the first-timer's dark stop, and it is there)
  assert.equal(table.pieces['zone:dark'].bot, 'tools/inspect/firsttimer.ts#FirstTimerRun.glowWait');
  assert.equal(resolves(table.pieces['zone:dark'].bot!), null);
  assert.equal(resolves(table.pieces['zone:dark'].channel!), null);
  assert.equal(table.pieces['zone:spore'].channel, 'tools/difficulty/score.ts#sporeChallenges');
});
