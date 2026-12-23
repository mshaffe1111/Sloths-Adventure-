/**
 * 5-5's pieces, their rules (ENG-W5F; w5Dare.ts): the post's gesture and its never-by-accident, the steam's clock and its promise that a
 * resting pot never drops who was in it before it thinned, room restart, every fault in words, the words themselves. Each check is planted.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { GLIDE, glideBrake, glideLift, glideStep, newGlide } from './glide.ts';
import { PHYS } from './physics.ts';
import {
  BASKET, basketFaults, basketHops, carriesOrchid, DARE_TEACH, leafArc, lidHop, newPost, newSteam, orchidCount, POST, postFaults, STEAM, steamAt, steamFaults, steamLifts, steamOf, steamPeriod, stepPost, stepSteam,
  type BasketRow, type PostInput, type PostState, type Steam, type SteamRow,
} from './w5Dare.ts';

const DT = 1 / 30;
const at: PostInput = { dx: 0, dy: 0, free: true, duck: false, vx: 0, saved: true, carries: 0, easy: false };
/** plays a script of [seconds, what is different] at a post; what it did, and when */
function play(wilted: boolean, script: Array<[number, Partial<PostInput>]>, step = stepPost): { did: string | null; t: number; s: PostState } {
  const p = wilted ? { wilted: true as const } : {};
  let s = newPost(p), t = 0, did: string | null = null, when = 0;
  for (const [secs, o] of script) for (let i = 0; i < Math.round(secs / DT); i++) {
    const r = step(p, s, { ...at, ...o }, DT);
    s = r.s; t += DT;
    if (r.did && !did) { did = r.did; when = t; }
  }
  return { did, t: when, s };
}

test('the orchid: standing at the post, then the crouch held, takes it; on Easy a bud stays', () => {
  const r = play(false, [[0.5, {}], [1, { duck: true }]]);
  assert.equal(r.did, 'took');
  assert.ok(Math.abs(r.t - 0.5 - POST.hold) < 0.1, `after ${POST.hold} s of holding (${r.t})`);
  assert.equal(r.s.phase, 'bare');
  assert.equal(play(false, [[0.5, {}], [1, { duck: true, easy: true }]]).s.phase, 'bud');
});

/** every way a child gets there without meaning it */
const ACCIDENTS: Array<[string, Array<[number, Partial<PostInput>]>]> = [
  ['walks past', [[0.2, { dx: -80 }], [0.3, { vx: 285 }], [0.2, { dx: 80 }]]],
  ['lands on it with the thumb down, and holds', [[0.3, { free: false, duck: false }], [3, { duck: true }]]],
  ['wakes there with a finger down', [[3, { duck: true }]]],
  ['slides in from the side crouched', [[0.5, { dx: -90, duck: true, vx: 200 }], [3, { duck: true }]]],
  ['a quick dip, twice', [[0.5, {}], [0.4, { duck: true }], [0.5, {}], [0.4, { duck: true }], [1, {}]]],
  ['holds, but is let go of the ground', [[0.5, {}], [0.6, { duck: true }], [0.1, { free: false }], [2, { duck: true }]]],
  ['crouches just past it', [[0.5, { dx: POST.reach + 10 }], [3, { dx: POST.reach + 10, duck: true }]]],
  ['crouches before it has saved him', [[0.5, { saved: false }], [3, { saved: false, duck: true }]]],
];
test('NEVER BY ACCIDENT: none of the ways he gets there without meaning it takes one (planted: no settling, it does)', () => {
  for (const [name, script] of ACCIDENTS) assert.equal(play(false, script).did, null, name);
  for (const [name, script] of ACCIDENTS.slice(0, 7)) assert.equal(play(true, script.map(([t, o]) => [t, { carries: 1, ...o }])).did, null, `wilted: ${name}`);
  const careless: typeof stepPost = (p, s, i, dt) => stepPost(p, { ...s, armed: true }, i, dt);
  assert.ok(ACCIDENTS.filter(([, script]) => play(false, script, careless).did).length >= 3, 'planted: an unarmed crouch counts');
});

test('the wilted post wakes only for who carries an orchid, by the same crouch; the count goes down by it', () => {
  const hold: Array<[number, Partial<PostInput>]> = [[0.5, {}], [1.2, { duck: true }]];
  assert.equal(play(true, hold).did, null, 'nothing to plant');
  assert.equal(play(true, hold.map(([t, o]) => [t, { ...o, carries: 1 }])).did, 'planted');
  const posts = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0, wilted: true as const }];
  const st = (...ph: PostState['phase'][]) => ph.map((phase) => ({ ...newPost({}), phase }));
  assert.deepEqual(orchidCount(posts, st('bare', 'bud', 'bare')), { picked: 2, carries: 2, of: 2 });
  assert.deepEqual(orchidCount(posts, st('bare', 'whole', 'planted')), { picked: 1, carries: 0, of: 2 });
  assert.equal(carriesOrchid({ orchids: { got: 1, of: 2 } }), true);
  assert.equal(carriesOrchid({ orchids: { got: 0, of: 2 } }), false);
  assert.equal(carriesOrchid({}), false, 'a stage with no posts');
});

const ROW: SteamRow = { x: 1000, floor: 1070, top: 730, high: 570, breath: { rest: 1.6 } };
test('a pot: rest, rattle, a pour that swells high then settles low, a thinning, a sink; a steady one is always there', () => {
  for (const easy of [false, true]) {
    const s = steamOf(ROW, easy), seen: string[] = [];
    for (let t = 0; t < steamPeriod(s); t += DT) { const p = steamAt(s, t).phase; if (seen[seen.length - 1] !== p) seen.push(p); }
    assert.deepEqual(seen, ['rest', 'rattle', 'pour', 'thin', 'sink']);
    assert.ok(s.breath!.rattle >= 1.2, 'seen and heard 1.2 s before it pours');
  }
  // (the lid's hops: all of them, each quicker than the last)
  const len: number[] = [];
  for (let u = 0; u < 1; u += 0.001) { const { n, q } = lidHop(u); len[n] = (len[n] ?? 0) + 1; assert.ok(q >= 0 && q <= 1); }
  assert.equal(len.length, STEAM.hops);
  for (let i = 1; i < len.length; i++) assert.ok(len[i] < len[i - 1], `hop ${i}: ${len}`);
  const steady = steamOf({ x: 0, floor: 1000, top: 600 }, false);
  for (const t of [0, 3, 1e4]) assert.ok(steamLifts(steady, t, 0, 700));
});

/** the engine's own air step in the column with the leaf held: where he is when the pot lets go of him, and whether he was let down before
 *  he had reached the low top */
function ride(s: Steam, t0: number, y0: number): { y: number; left: number } {
  let y = y0, vy: number = GLIDE.fallSpeed, t = t0;
  const g = newGlide();
  g.fallT = 1;
  for (let i = 0; i < 900; i++, t += DT) {
    const lift = steamLifts(s, t, s.x, y - 32);
    if (!lift && steamAt(s, t).phase === 'sink') return { y, left: g.left };
    // (engine.ts: gravity, softer near a standstill with Jump held; the leaf's brake; the lift)
    vy += (vy < 0 ? PHYS.gravUp : PHYS.gravDown) * (Math.abs(vy) < 90 ? 0.72 : 1) * DT;
    const cap = glideStep(g, { has: true, airborne: true, held: true, vy, lift }, DT);
    vy = glideBrake(vy, cap, DT);
    if (lift) vy = glideLift(vy, DT);
    y += vy * DT;
    if (y > s.floor) return { y: s.floor, left: 0 };
  }
  return { y, left: g.left };
}
test('A RESTING POT NEVER DROPS HIM UNWARNED: in it at any height before it thins, he is carried to its low top and has a whole leaf left', () => {
  // (lower than 14 px over the pot's own bark he is standing on it: nothing to drop)
  let n = 0, least = Infinity;
  const worst = (s: Steam) => {
    let low = -Infinity;
    const b = s.breath!, from = b.rest + b.rattle + b.rise, thin = from + b.high + b.ease + b.low;
    for (let t = from; t < thin; t += 0.1) for (let y = s.floor - 14; y > s.top + 60; y -= 20) { const r = ride(s, t, y); low = Math.max(low, r.y); least = Math.min(least, r.left); n++; }
    return low - s.top;
  };
  for (const easy of [false, true]) for (const r of [ROW, { ...ROW, high: undefined }, { ...ROW, top: 500, high: undefined }]) {
    const w = worst(steamOf(r, easy));
    assert.ok(w < 70, `the lowest he is let go: ${Math.round(w)} px under its low top`);
  }
  assert.ok(n > 1000, `${n} rides`);
  assert.ok(least > GLIDE.maxTime - 0.15, `the least leaf left: ${least.toFixed(2)} of ${GLIDE.maxTime} s`);
  const short = steamOf(ROW, false);
  short.breath!.thin = 0.3; short.breath!.low = 0;
  assert.ok(worst(short) > 100, 'planted: a short thinning drops him');
});

test('ROOM-RESTART: a pot made twice is the same, and started again mid-pour it is a fresh one, frame by frame, for 10 s', () => {
  const s = steamOf({ ...ROW, breath: { rest: 1.6, offset: 2 } }, false);
  assert.deepEqual(newSteam(s), newSteam(s));
  let used = newSteam(s);
  for (let i = 0; i < 137; i++) used = stepSteam(used, i % 3 === 0, DT);
  used = newSteam(s);
  let fresh = newSteam(s);
  for (let i = 0; i < 300; i++) {
    assert.deepEqual([used, steamAt(s, used.t)], [fresh, steamAt(s, fresh.t)]);
    used = stepSteam(used, false, DT); fresh = stepSteam(fresh, false, DT);
  }
});

const solid = (x: number, y: number, width: number, height = 400, o: object = {}) => ({ x, y, width, height, type: 'solid' as const, ...o });
const has = (faults: string[], re: RegExp) => assert.ok(faults.some((f) => re.test(f)), `${re} in ${JSON.stringify(faults)}`);
test('the posts\' faults, each planted', () => {
  const floor = [solid(0, 900, 9000)], P = (x: number, wilted?: true) => ({ x, y: 900, ...(wilted ? { wilted } : {}) }), F = (x: number) => ({ x, y: 900 });
  assert.deepEqual(postFaults([P(500), P(1500), P(3500), P(4400, true)], floor, [F(2500)], []), []);
  has(postFaults([P(500)], [solid(0, 900, 540)], [], []), /no hard floor/);
  has(postFaults([P(500)], [solid(0, 900, 9000, 400, { soft: true })], [], []), /no hard floor/);
  has(postFaults([P(500)], [...floor, solid(480, 880, 80, 20, { soft: true })], [], []), /no hard floor/);
  has(postFaults([P(500)], floor, [], [{ x: 600, y: 900, what: 'stump' }]), /stump at 600/);
  has(postFaults([P(500)], floor, [F(700)], []), /another rest/);
  has(postFaults([P(500), P(1500), P(2500)], floor, [], []), /number 3 in a row/);
  has(postFaults([P(500), P(4400, true)], floor, [], []), /no real rest/);
  // (the first wilted post may lean on a kept golden one; a second may not: its orchid may have gone to the first)
  assert.deepEqual(postFaults([P(500), P(1400, true)], floor, [], []), []);
  has(postFaults([P(500), P(1200, true), P(1900, true)], floor, [], []), /1900 has no real rest/);
});
test('the steam\'s faults, each planted', () => {
  const world = { width: 4000, height: 1400 }, near = [solid(0, 900, 760), solid(1240, 900, 800), solid(850, 1070, 300)];
  const bad = (r: Partial<SteamRow>, pl = near) => steamFaults([steamOf({ ...ROW, ...r }, false)], pl, world);
  assert.deepEqual(bad({}), []);
  has(bad({ top: 950, high: undefined }), /no ride/);
  has(bad({ high: 700 }), /not 80 px over/);
  has(bad({ breath: undefined }), /steady pot has one height/);
  has(bad({ breath: { rest: 0.4 } }), /rest 0.4 s/);
  has(bad({}, [near[0], near[1]]), /no hard floor at 1070/);
  has(bad({}, [...near, solid(960, 800, 60, 20)]), /stands in its column/);
  has(bad({}, [solid(0, 900, 300), near[2]]), /reaches no ledge/);
  has(steamFaults([steamOf(ROW, false), steamOf({ ...ROW, x: 1100 }, false)], [...near, solid(1150, 1070, 200)], world), /shares its air/);
});
test('the basket row\'s faults, each planted; the arc lands on every rim', () => {
  const pl = [solid(0, 900, 1000), solid(2080, 1010, 800)];
  const r: BasketRow = { from: { x: 1000, floor: 900 }, baskets: [{ x: 1200, y: 880 }, { x: 1560, y: 960 }, { x: 1800, y: 930 }], to: { x: 2080, floor: 1010 } };
  for (const easy of [false, true]) assert.deepEqual(basketFaults(r, pl, new Set(), easy), []);
  const bad = (o: Partial<BasketRow>, p = pl) => basketFaults({ ...r, ...o }, p, new Set(), false);
  has(bad({ from: { x: 960, floor: 900 } }), /ends at its start/);
  has(bad({ to: { x: 2300, floor: 1010 } }), /begins at its end/);
  has(bad({ baskets: [r.baskets[0]] }), /not a row/);
  has(bad({ baskets: [{ x: 1200, y: 800 }, r.baskets[1], r.baskets[2]] }), /past the leaf/);
  has(bad({ baskets: [{ x: 1200, y: 880 }, { x: 1450, y: 880 }, r.baskets[2]] }), /one height/);
  has(bad({ baskets: [r.baskets[0], { x: 1620, y: 960 }, { x: 1870, y: 930 }] }), /leaves him short of 1560/);
  has(bad({}, [...pl, solid(1150, 760, 100, 20)]), /in its air/);
  for (const h of basketHops(r, BASKET.w)) {
    const arc = leafArc(h), end = arc[arc.length - 1];
    assert.ok(arc.length && Math.abs(end.x - h.mid) <= 40, `the arc onto ${h.mid} ends at ${Math.round(end?.x)}`);
  }
});

test('the words are as the lead wrote them, verbatim (direct-55.txt; the first post card, 12-23 10:49 AM)', () => {
  assert.deepEqual(DARE_TEACH, { post: 'Duck to pick it. It wakes sleeping stumps! But this rest goes.', warmSteam: 'Warm steam! Open your leaf and ride it.', plant: "Duck to plant one. It'll wake up." });
  assert.ok(STEAM.wEasy > STEAM.w && BASKET.wEasy > BASKET.w, 'Easy is softer');
});
