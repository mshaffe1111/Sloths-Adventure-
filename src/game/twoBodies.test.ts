/** Two friends that wait for their heads (ENG-STEPFOOT; 7-4, twoBodies.ts, pieces/twoBodiesPiece.ts): the rule by itself, and in the real engine on their toy (direct/twoBodiesHarness.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { headLook, Pair, seated, shoulderAt, side, TWO, twoBodiesFaults, vineEnd, type HeadGiver, type PairEvent } from './twoBodies.ts';
import { breathNow } from './faceStone.ts';
import { sound } from './audio.ts';
import { GameEngine } from './engine.ts';
import type { Pad } from './realPlay.ts';
import { BODIES as B, twoBodiesLayout } from './direct/twoBodiesHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { gets, playTwo, topOf, twoSim, type SeenTwo } from '../../tools/difficulty/twoBodiesHand.ts';
import { Hand } from '../../tools/difficulty/crackHand.ts';
import { headOf, open74 } from '../../tools/difficulty/level74Hand.ts';

const DT = 1 / 30, BOTH = ['normal', 'easy'] as const, NO = [false, false] as const, HELD = TWO.held;
const near = (a: number, b: number, by: number, say: string) => assert.ok(Math.abs(a - b) <= by, `${say}: ${a.toFixed(2)}, not ${b.toFixed(2)}`);
/** steps a pair for `s` seconds and says when each thing came */
function run(p: Pair, s: number, o: { got?: (t: number) => readonly [boolean, boolean]; on?: (t: number) => number; climbs?: (t: number) => boolean; away?: (t: number) => boolean; eye?: (t: number) => void } = {}) {
  const out: Array<{ t: number; e: PairEvent }> = [];
  for (let k = 0; k < s / DT; k++) { const t = k * DT; for (const e of p.step(DT, o.got?.(t) ?? NO, o.on?.(t) ?? -1, o.climbs?.(t) ?? false, o.away?.(t) ?? false)) out.push({ t, e }); o.eye?.(t); }
  return out;
}
const when = (l: ReturnType<typeof run>, what: string, n?: number) => l.find((q) => q.e.what === what && (n === undefined || (q.e as { n?: number }).n === n))?.t ?? NaN;
const both = (t: number): readonly [boolean, boolean] => (t === 0 ? [true, true] : NO);

test('alone it waits: the head rolls up its arm and sits down (the three-cornered one crooked first, and turns), a breath goes by, it opens its eyes, and stays sitting for ever; it looks at the empty shoulders, pats them, and round at him, again and again', () => {
  for (const n of [0, 1] as const) for (const breath of [2, 2.5]) {
    const p = new Pair(breath), seen = { friend: 0, him: 0, pats: 0 };
    let pat = 0, crooked = 0;
    const l = run(p, 40, { got: (t) => (t === 0 ? [n === 0, n === 1] : NO), eye: () => {
      const q = headLook(p, n);
      if (p.since[n] > TWO.rolls + TWO.settle && q.off > 0.9) crooked += DT;
      if (!p.awake(n)) { assert.deepEqual([q.open, q.pat], [0, 0], 'asleep till its breath is out'); return; }
      assert.deepEqual([q.climb, q.off, q.sunk], [1, 0, 1], 'it sits right');
      seen[q.at]++;
      if (q.pat > 0.5 && pat <= 0.5) seen.pats++;
      pat = q.pat;
      assert.equal(headLook(p, (1 - n) as 0 | 1).open, 0, 'no eyes on the other');
    } });
    near(when(l, 'click', n), seated(n), 0.05, 'it sits');
    near(when(l, 'wakes', n), seated(n) + breath, 0.05, 'its breath');
    assert.ok(n ? crooked > 0.4 : crooked === 0, `crooked for ${crooked.toFixed(2)} s`);
    assert.deepEqual(l.map((q) => q.e.what), ['home', 'click', 'wakes'], 'and nothing more in 40 s');
    assert.deepEqual(p.up, [0, 0]);
    assert.ok(seen.friend > seen.him && seen.him > 60 && seen.pats >= 8, JSON.stringify(seen));
  }
});

test('both home, whichever first and however close together: the last one wakes a breath after it sits, they look at each other, the three-cornered one stands up, and the round one holds out its palm, sitting, for as long as nobody comes', () => {
  for (const first of [0, 1] as const) for (const gap of [0, 0.5, 9]) {
    const p = new Pair(2), second = (1 - first) as 0 | 1, at = Math.round(gap / DT) * DT, say = `${first} first, ${gap} s apart`;
    const l = run(p, 40, { got: (t) => { const g: [boolean, boolean] = [false, false]; if (t < DT / 2) g[first] = true; if (Math.abs(t - at) < DT / 2) g[second] = true; return g; } });
    const last = Math.max(when(l, 'wakes', 0), when(l, 'wakes', 1));
    near(when(l, 'wakes', second), gap + seated(second) + 2, 0.07, `${say}: its own breath`);
    near(when(l, 'looks'), last + TWO.opens, 0.07, `${say}: once its eyes are open`);
    near(when(l, 'stands'), when(l, 'looks') + TWO.looks, 0.07, `${say}: a look`);
    near(when(l, 'holds'), when(l, 'stands') + TWO.stand, 0.07, `${say}: and up`);
    assert.deepEqual([p.phase, p.up, p.vine, p.held(0), p.held(1)], ['holds', [0, 1], 0, true, false], `${say}: the round one sits, the vine is curled up`);
    assert.deepEqual([headLook(p, 0).at, headLook(p, 1).open], ['him', 1]);
  }
});

/** a pair with both heads home, its two palms held out */
const ready = () => { const p = new Pair(2); run(p, 12, { got: both }); assert.equal(p.phase, 'holds'); return p; };
test('two steps and the vine: the second palm is held out as he stands on the first; as he comes on to the second the round one stands up and has the vine come down; the other takes hold once he climbs; off it, a breath, and all begins again', () => {
  const p = ready(), say = () => `held ${p.held(0)} ${p.held(1)}, up ${p.up.map((u) => u.toFixed(1)).join()}, vine ${p.vine.toFixed(1)}`;
  const a = run(p, 9, { on: () => 0 });
  near(a.find((q) => q.e.what === 'held')!.t, TWO.moves, 0.07, 'the second, at once');
  assert.deepEqual([p.up, p.vine, p.held(0), p.held(1)], [[0, 1], 0, true, true], `it never stands up under him: ${say()}`);
  const b = run(p, 12, { on: () => 1 });
  near(when(b, 'draws'), 0, 0.05, 'the vine, as he comes on to it'); assert.ok(when(b, 'drawn') < 1.7, `down after ${when(b, 'drawn').toFixed(1)} s`);
  assert.deepEqual([p.grip, vineEnd(p), p.held(0), p.held(1), p.up], [[1, 0], TWO.drawn, false, true, [1, 1]], `however long he stands there: ${say()}`);
  // (on it, the other's hand comes too, and both hold it as long as he climbs)
  const c = run(p, 15, { climbs: () => true });
  assert.deepEqual([c.length, p.grip, p.vine, p.at], [0, [1, 1], 1, true], say());
  const d = run(p, 6);
  near(when(d, 'lets'), 2, 0.1, 'they let go a breath after he is off it');
  assert.deepEqual([p.held(0), p.held(1), p.up, p.vine, p.grip], [true, false, [0, 1], 0, [0, 0]], say());
  assert.ok(run(p, 9, { on: (t) => (t < 3 ? 0 : 1) }).some((q) => q.e.what === 'drawn'), 'and the second time');
});

test('nothing is ever taken from under him, whatever he does and however long: a palm he stands on stays, and on the second the vine comes', () => {
  let r = 7; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  let second = 0;
  for (let n = 0; n < 150; n++) {
    const p = ready();
    let on = -1, climbs = false;
    for (let k = 0; k < 16; k++) {
      // (from the floor on to the first; from the first on to the second; from there on to the vine, or down; only where there is something)
      const want = rnd();
      if (climbs) { climbs = want < 0.4; on = !climbs && want > 0.7 && p.held(1) ? 1 : -1; }
      else if (on === 1) { if (want < 0.4 && p.vine === 1) { climbs = true; on = -1; } else if (want > 0.7) on = -1; }
      else if (on === 0) { if (want < 0.6 && p.held(1)) on = 1; else if (want > 0.85) on = -1; }
      else if (want < 0.7 && p.held(0)) on = 0;
      const stay = on;
      run(p, rnd() * 3, { on: () => stay, climbs: () => climbs, eye: () => { if (stay >= 0) assert.ok(p.held(stay as 0 | 1), `case ${n}: palm ${stay + 1} is gone from under him`); if (climbs) assert.ok(p.vine === 1, `case ${n}: the vine leaves him`); } });
    }
    if (on === 1) { second++; run(p, 2, { on: () => 1 }); assert.equal(p.vine, 1, `case ${n}`); }
    // (and left alone it is all there again)
    run(p, 6); assert.deepEqual([p.held(0), p.held(1), p.vine, p.up[0]], [true, false, 0, 0], `case ${n}`);
  }
  assert.ok(second > 20, `${second}`);
});

test('their arms are as long as ART-W6 draws them: no palm held out and no fist on the vine is further from its shoulder than it reaches', () => {
  // (a palm's wrist is 43 px under its top, a fist's 42: twoHeadsArt.ts wristOf)
  const p = ready(), far = (n: 0 | 1, x: number, up: number) => { const s = shoulderAt(p, n, n ? -1 : 1); return Math.hypot(x - s.x, up - s.up); };
  let most = 0, seen = 0;
  const eye = () => { for (const n of [0, 1] as const) for (const [there, x, y] of [[p.held(n), side(n) * TWO.col, HELD[n] - 43], [p.grip[n] === 1 && p.up[n] === 1, TWO.vine, TWO.fist[n] - 42]] as const) if (there) { const d = far(n, x, y); most = Math.max(most, d); seen++; assert.ok(d <= TWO.reach + 1, `friend ${n}, ${x} over, ${y} up: ${d.toFixed(0)} px`); } };
  run(p, 4, { on: () => 0, eye }); run(p, 5, { on: () => 1, eye }); run(p, 4, { climbs: () => true, eye }); run(p, 7, { eye });
  assert.ok(most > 150 && seen > 400, `${most.toFixed(0)} px at the most, ${seen}`);
  assert.ok(TWO.fist.every((y) => y > TWO.drawn + 40), 'the vine hangs on out of them');
});

test('he is out: a moment, and they let go, sit down close together and sleep, their heads leaning; back down to them, a breath, and they are there for him again; a hop that touches the edge changes nothing', () => {
  const p = ready();
  run(p, 4, { on: () => 0 }); run(p, 5, { on: () => 1 }); run(p, 3, { climbs: () => true });
  run(p, 6, { away: (t) => t % 1.5 < 0.2, climbs: (t) => t % 1.5 >= 0.2 });
  assert.equal(p.phase, 'holds', 'on it and off it');
  const l = run(p, 8, { away: () => true });
  near(when(l, 'sits'), TWO.leaves, 0.07, 'at once');
  near(when(l, 'sleeps'), TWO.leaves + TWO.stand, 0.1, 'and asleep');
  assert.deepEqual(l.map((q) => q.e.what), ['sits', 'sleeps'], 'they do not hold their palms out once more before they sit');
  assert.deepEqual([p.up, p.hand, p.close, p.vine, headLook(p, 0).open, headLook(p, 1).open, headLook(p, 0).lean], [[0, 0], [0, 0], 1, 0, 0, 0, 1]);
  const m = run(p, 8);
  near(when(m, 'again'), 2, 0.07, 'back down');
  assert.deepEqual([p.phase, p.up, p.close, p.held(0), p.held(1)], ['holds', [0, 1], 0, true, false]);
});

test('what a level may not lay, in words', () => {
  const row = { x: 1000, floor: 1720, sky: 680 }, floors = [{ x0: 0, x1: 900, y: 1720 }, { x0: 900, x1: 2000, y: 1720 }, { x0: 1052, x1: 2000, y: 680 }], left = [...floors.slice(0, 2), { x0: 0, x1: 1000, y: 680 }];
  assert.deepEqual([twoBodiesFaults(row, floors), twoBodiesFaults(row, left)], [[], []], 'the edge on either side of the vine');
  const bad = (r: Partial<typeof row>, f = floors) => twoBodiesFaults({ ...row, ...r }, f).join('; ');
  assert.match(bad({}, floors.filter((q) => q.x0 !== 900)), /no floor laid at y 1720 from hand to hand/);
  for (const sky of [720, 640]) assert.match(bad({ sky }, floors.map((q) => (q.y === 680 ? { ...q, y: sky } : q))), /is \d+ px over their floor: 1010 to 1070/);
  assert.match(bad({}, floors.filter((q) => q.y !== 680)), /no edge at y 680 that begins/);
  for (const x0 of [1300, 1080, 1030]) assert.match(bad({}, floors.map((q) => (q.y === 680 ? { ...q, x0 } : q))), /no edge at y 680 that begins/, `x0 ${x0}`);
  assert.match(bad({}, [...floors, { x0: 900, x1: 1100, y: 680 }]), /lies over their vine/);
  assert.match(bad({}, [...floors, { x0: 1500, x1: 1700, y: 1300 }]), /a step past them/);
  // (and the lay asks it)
  assert.throws(() => chairToy('7-97', (s) => { const l = twoBodiesLayout(s); return { ...l, beats: l.beats.map((b) => ({ ...b, twoBodies: { ...b.twoBodies!, sky: B.sky + 60 } })) } as DirectLayout; }, 'normal'), /px over their floor: 1010/);
});

test('in the engine: any hand brings both home, whichever first, and climbs out, on both settings; one that dawdles 6 s on both palms and at the foot of the vine too, for they are taken from nobody; nobody is hurt', () => {
  for (const set of BOTH) for (const who of ['sure', 'child'] as const) for (const first of [0, 1] as const) { const q = playTwo(set, who, 1 + first, first); assert.ok(q.out && !q.hurt && !q.falls, `${set}, ${who}, head ${first} first: ends at ${q.at}`); }
  const slow = playTwo('normal', 'child', 3, 0, 6);
  assert.ok(slow.out && !slow.falls, `dawdling: ${slow.at}`);
});

const noHeads = (s: Setting): DirectLayout => { const l = twoBodiesLayout(s); return { ...l, beats: l.beats.map(({ standInHeads: _, ...b }) => b) } as DirectLayout; };
/** the friends with their palms held out, `n` of them, the vine curled up or drawn down, and nothing moving */
function set(s: SeenTwo, n: 1 | 2, vine: 0 | 1 = 0) {
  const p = s.two.pair;
  Object.assign(p, { since: [60, 60], phase: 'holds', t: 0, close: 0, up: [vine, 1], hand: [1, n - 1], vine, at: vine > 0, next: n > 1, grip: [vine, 0], off: 0, idle: 0, on: 0, gone: 0 });
  s.two.row.palms.forEach((id, k) => { topOf(s.sim, id).broken = !p.held(k as 0 | 1); });
  s.two.vine.bottomY = B.floor - (vine ? TWO.drawn : TWO.curled);
}
test('three steps alike: the floor, the first palm, the second, the vine\'s end, each between 100 and 140 px over the last (SCOUT-W7)', () => {
  for (const [a, b] of [[0, HELD[0]], [HELD[0], HELD[1]], [HELD[1], TWO.drawn]]) assert.ok(b - a >= 100 && b - a <= 140, `${a} to ${b}`);
});

const palmX = (k: number) => B.x + side(k) * TWO.col, vineX = B.x + TWO.vine;

test('no step is skipped: the second palm is not reached from the floor, nor the drawn vine from the floor or the first palm, nor the curled one from anywhere, nor the edge but by the vine; by any jump, leaf or lip, up held or not, on either setting. Each step gives the next', () => {
  for (const setting of BOTH) {
    const s = twoSim(setting, noHeads), floor = { x0: B.x - 260, x1: B.x + 260, y: B.floor }, on = (k: number) => ({ x0: palmX(k) - TWO.half + 2, x1: palmX(k) + TWO.half - 2, y: B.floor - HELD[k] });
    let tries = 0;
    for (const [name, from, to, n, vine] of [
      ['the floor to the second', floor, HELD[1], 2, 0], ['the floor to the drawn vine', floor, HELD[1], 2, 1],
      ['the first to the vine, the second held out too', on(0), HELD[1] + 40, 2, 0], ['the second to the curled vine or the edge', on(1), HELD[1] + 60, 2, 0],
    ] as const) {
      const q = gets(s, from, B.floor - to, () => set(s, n, vine), from.x1 - from.x0 > 200 ? 52 : 19, 3);
      tries += q.tries;
      assert.deepEqual(q.there, [], `${setting}, ${name}`);
    }
    // (the drawn vine from the first palm's own place: its hand is at the vine by then, so stand him in the air there)
    const s2 = twoSim(setting, noHeads), drawn = TWO.drawn, ends = TWO as { drawn: number };
    const hung = (end: number): number => {
      let n = 0; ends.drawn = end;
      try {
        for (let x = palmX(0) - 40; x <= palmX(0) + 40; x += 8) for (let again = 5; again < 26; again += 2) {
          const ready = () => { set(s2, 2, 1); topOf(s2.sim, s2.two.row.palms[0]).broken = false; };
          ready(); s2.sim.stand(x, B.floor - HELD[0]);
          for (let k = 0; k < 45 && !s2.sim.p.climbing; k++) { ready(); const off = s2.sim.p.x - vineX; s2.sim.frame({ right: off < -5, left: off > 5, jump: true, up: true, press: k === 0 || k === again }); }
          if (s2.sim.p.climbing) n++;
          s2.sim.p.climbing = false;
        }
      } finally { ends.drawn = drawn; }
      return n;
    };
    assert.equal(hung(drawn), 0, `${setting}: from the first palm past the second on to the vine`);
    // (the same search does get hold of a vine 160 over his feet: the plant)
    assert.ok(hung(HELD[0] + 160) > 40, `${setting}: the search finds no vine at all`);
    assert.ok(tries > 700, `${tries} tries`);
    // (the same search finds the way at once, where there is one: the plant)
    assert.ok(gets(s, floor, B.floor - HELD[0], () => set(s, 1), 52, 4).there.length > 0, `${setting}: the floor does not give the first`);
    assert.ok(gets(s, on(0), B.floor - HELD[1], () => set(s, 2), 38, 4).there.length > 0, `${setting}: the first does not give the second`);
    assert.ok(gets(s, on(1), B.floor - HELD[1] - 60, () => set(s, 2, 1), 38, 4).there.some((q) => q.startsWith('the vine')), `${setting}: the second does not give the vine`);
  }
});

test('straight up, twice, takes the vine from anywhere on the second palm, end to end; it climbs to the edge and puts him on it, whichever side that begins, and whichever way he faces', () => {
  for (const setting of BOTH) for (const lip of [1, -1] as const) for (const face of [1, -1] as const) for (const x of [palmX(1) - TWO.half - 8, palmX(1) - 20, palmX(1), palmX(1) + TWO.half + 8]) {
    const lay = (q: Setting): DirectLayout => { const l = noHeads(q); return { ...l, beats: l.beats.map((b) => ({ ...b, floors: b.floors!.map((f) => (f.y !== B.sky ? f : lip > 0 ? f : f.x0 === 0 ? { ...f, x1: vineX - 26 } : { ...f, x0: vineX + 160 })) })) } as DirectLayout; };
    const s = twoSim(setting, lay), h = new Hand(s, 0, 1), { sim } = s, say = `${setting}, the edge ${lip}, facing ${face}, from x ${x - B.x}`;
    assert.equal(s.two.row.lip, lip);
    set(s, 2, 1); sim.stand(x, B.floor - HELD[1]); sim.p.facing = face; h.wait(0.2);
    assert.ok(sim.p.grounded && !sim.p.climbing, `${say}: he stands there`);
    h.frame({ press: true, jump: true, up: true });
    for (let k = 0; k < 40 && !sim.p.climbing; k++) h.frame({ jump: true, up: true, ...(k === 10 ? { press: true } : {}) });
    assert.ok(sim.p.climbing && Math.abs(sim.p.x - vineX) < 1, `${say}: not on it, x ${Math.round(sim.p.x)}`);
    for (let k = 0; k < 150 && !(sim.p.grounded && Math.abs(sim.p.y - B.sky) < 2); k++) h.frame(sim.p.climbing ? { up: true } : {});
    h.wait(0.5);
    const bloom = (sim.e as unknown as { collectibles: Array<{ x: number; y: number; collected?: boolean }> }).collectibles.filter((q) => Math.abs(q.x - vineX) < 21 && q.y < B.floor - 700);
    assert.deepEqual(bloom.map((q) => !!q.collected), [true, true], `${say}: a petal left behind`);
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - B.sky) < 2 && (sim.p.x - vineX) * lip > 0, `${say}: at x ${Math.round(sim.p.x - B.x)}, ${Math.round(B.floor - sim.p.y)} up`);
  }
});

test('their knees are a floor while both sit there whole (never in the way of a head), a palm only while it is held out; no head or shoulder ever; and a palm never moves, nor he on it, however long he stands there', () => {
  for (const setting of BOTH) {
    const s = twoSim(setting, noHeads), h = new Hand(s, 0, 1), { sim, two } = s, r = two.row, there = (ids: readonly number[]) => ids.map((id) => !topOf(sim, id).broken);
    h.wait(1);
    assert.deepEqual([there(r.laps), there(r.palms)], [[false, false], [false, false]]);
    two.pair.since = [60, NaN]; h.wait(1);
    assert.deepEqual(there(r.laps), [false, false], 'one is home, the other head may still roll past');
    two.pair.since = [60, 0]; h.wait(0.1);
    assert.deepEqual(there(r.laps), [true, true]);
    sim.stand(B.x - TWO.neck, B.floor - TWO.lap); h.wait(0.3);
    assert.ok(Math.abs(sim.p.y - B.floor + TWO.lap) < 2, 'he may sit on a knee');
    for (let k = 0; (two.pair.phase as string) !== 'holds' && k < 300; k++) { assert.equal(there(r.palms)[1], false, two.pair.phase); h.frame({}); }
    h.frame({});
    assert.deepEqual([there(r.laps), there(r.palms)], [[false, false], [true, false]]);
    const tall = sim.platforms.filter((q) => !q.broken && q.y < B.floor - 20 && q.y > B.sky + 60 && !r.palms.includes(q.id));
    assert.deepEqual(tall.map((q) => [q.x, q.y]), [], 'nothing else to stand on');
    for (const k of [0, 1]) {
      const palm = topOf(sim, r.palms[k]); assert.equal(palm.y, B.floor - HELD[k]);
      sim.stand(palmX(k), palm.y);
      for (const t0 = sim.t; sim.t < t0 + 9; ) { h.frame({}); assert.ok(sim.p.grounded && !palm.broken && sim.p.y === B.floor - HELD[k], `${setting}, palm ${k + 1}: at ${B.floor - sim.p.y}`); }
    }
    assert.equal(h.hurt, 0);
  }
});

test('off a palm or off the vine he lands on their floor, unhurt; a breath later they let go, and soon the first palm is held out again: nobody is ever stuck', () => {
  for (const setting of BOTH) for (const from of ['the first', 'the second', 'the vine'] as const) {
    const s = twoSim(setting, noHeads), h = new Hand(s, 0, 1), { sim, two } = s, breath = breathNow(setting === 'easy');
    if (from === 'the vine') { set(s, 2, 1); sim.climb(two.vine, B.floor - 800); h.wait(TWO.takes + 0.6); assert.ok(sim.p.climbing && two.pair.grip[1] === 1, 'both have it'); assert.deepEqual(two.row.palms.map((id) => topOf(sim, id).broken), [true, true], 'and no palm is left in the air'); h.frame({ press: true, jump: true, left: true }); while (!sim.p.grounded && sim.t < 30) h.frame({ left: true }); }
    else { const k = from === 'the first' ? 0 : 1; set(s, k ? 2 : 1, k ? 1 : 0); sim.stand(palmX(k), B.floor - HELD[k]); h.wait(0.2); h.down(B.floor - 1, k ? 'right' : 'left'); }
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - B.floor) < 2 && h.hurt === 0, `${setting}, ${from}: at ${Math.round(sim.p.y)}`);
    h.wait(breath + TWO.stand + TWO.moves + 0.3);
    assert.deepEqual([[two.pair.held(0), two.pair.held(1)], two.pair.vine, two.pair.up], [[true, false], 0, [0, 1]], `${setting}, ${from}`);
  }
});

test('while he is on the vine its end never leaves him, however low he hangs and however long', () => {
  for (const setting of BOTH) {
    const s = twoSim(setting, noHeads), h = new Hand(s, 0, 1), { sim, two } = s;
    set(s, 2, 1); sim.climb(two.vine, B.floor - TWO.drawn - 4);
    for (let k = 0; k < 9 / DT; k++) { h.frame({}); assert.ok(sim.p.climbing && two.vine.bottomY >= B.floor - TWO.drawn - 0.5, `${setting}, ${(k * DT).toFixed(1)} s`); }
  }
});

test('a head is asked for till it comes, taken once, and rolls up from where it lay; and two petals bloom on the vine', () => {
  const s = twoSim('normal', noHeads), h = new Hand(s, 0, 1), { sim, two } = s, host = (sim.e as unknown as { pieceHost: { headGiver: () => HeadGiver | null } }).pieceHost, asked = [0, 0];
  let ready = false;
  host.headGiver = () => ({ takeHead: (n) => { asked[n]++; return n || !ready ? null : { x: B.x - TWO.home + 4, y: B.floor - 64, turn: 7.1 }; } });
  h.wait(1);
  assert.ok(asked[0] > 20 && !two.pair.home(0));
  ready = true; h.wait(0.2);
  const n0 = asked[0]; h.wait(2);
  assert.deepEqual([two.pair.home(0), asked[0]], [true, n0], 'it is the body\'s now');
  assert.ok(asked[1] > n0, 'and the other is still waited for');
  const petals = (sim.e as unknown as { collectibles?: Array<{ x: number; y: number; type: string }>; currentStage: { collectibles: Array<{ x: number; y: number; type: string }> } }).currentStage.collectibles;
  assert.deepEqual(TWO.petals.map(([d, y]) => petals.some((q) => Math.abs(q.x - vineX - d) < 1 && Math.abs(q.y - (B.floor - y)) < 1)), [true, true]);
});

test('the view holds both of them from the first, whole; as he climbs, him, and what he goes to next; far off it is his own', () => {
  const s = twoSim('normal', noHeads), h = new Hand(s, 0, 1), { sim } = s, seen: Array<{ x0: number; x1: number; y0: number; y1: number }> = [], host = (sim.e as unknown as { pieceHost: { frame(b: unknown): void } }).pieceHost;
  host.frame = (b) => { seen.push(b as never); };
  const holds = (y0: number, y1: number, say: string) => assert.ok(seen.length && seen.every((b) => b.x0 <= B.x - TWO.neck - 100 && b.x1 >= B.x + TWO.neck + 100 && b.y0 <= y0 && b.y1 >= y1), `${say}: ${JSON.stringify(seen.at(-1))}`);
  sim.stand(700, B.floor); h.wait(0.3);
  holds(B.floor - TWO.sits - TWO.head, B.floor, 'two bodies, room for a head on each');
  for (const k of [0, 1]) { set(s, k ? 2 : 1); sim.stand(palmX(k), B.floor - HELD[k]); seen.length = 0; h.wait(0.2); holds(B.floor - (k ? 600 : HELD[1] + 60), sim.p.y, `on palm ${k + 1}`); }
  set(s, 2, 1); sim.climb(s.two.vine, B.floor - 800); seen.length = 0; h.wait(0.2); holds(B.sky - 60, sim.p.y, 'on the vine, the edge');
  sim.stand(1900, B.floor); seen.length = 0; h.wait(0.5);
  assert.equal(seen.length, 0, 'far off');
  // (up there, standing or running on at once: both of them whole and him, from his first step till he is at the door)
  const door = sim.e.currentStage.exitTotemX;
  for (const go of [false, true]) {
    sim.stand(B.x, B.floor); h.wait(0.1); set(s, 2, 1);
    sim.stand(vineX + 40, B.sky); let slept = 0;
    for (let k = 0; k < 9 / DT; k++) {
      seen.length = 0; h.frame(go && sim.p.x < door - TWO.byDoor - 20 ? { right: true } : {});
      const b = seen.at(-1) as unknown as { x0: number; x1: number; y0: number; y1: number; wide?: number } | undefined, t = k * DT;
      if (s.two.pair.phase === 'sleeps' && b) slept += DT;
      assert.ok(b && b.wide === TWO.wideLast && b.y0 < sim.p.y - 80 && b.y1 >= B.floor - TWO.lap && b.x0 < B.x - TWO.close - 100 && b.x1 > sim.p.x + 40, `${go ? 'he runs on' : 'he stands'}, ${t.toFixed(1)} s: ${JSON.stringify(b)}`);
    }
    assert.ok(slept > 6, `asleep in the picture for ${slept.toFixed(1)} s`);
  }
});

test('asleep they snore, the low one, the high one, turn about, heard from the edge and fainter as he goes; awake never', () => {
  const s = twoSim('normal', noHeads), h = new Hand(s, 0, 1), { sim, two } = s, was = sound.playHeadSnore, heard: Array<{ t: number; n: number; loud: number }> = [];
  sound.playHeadSnore = (n, loud) => { heard.push({ t: sim.t, n, loud }); };
  try {
    set(s, 2, 1); sim.stand(vineX + 40, B.sky);
    while (two.pair.phase !== 'sleeps') h.frame({});
    assert.equal(heard.length, 0); const t0 = sim.t;
    h.wait(9);
    assert.deepEqual(heard.map((q) => q.n), [0, 1, 0, 1, 0, 1]);
    near(heard[0].t - t0, TWO.snores[0], 0.07, 'soon'); near(heard[2].t - heard[0].t, TWO.snores[1], 0.07, 'its own time');
    assert.ok(heard.every((q) => q.loud > 0.4), `loud enough from up there: ${heard[0].loud.toFixed(2)}`);
    const n = heard.length; sim.stand(1950, B.sky); h.wait(4); assert.ok(heard.length > n && heard.at(-1)!.loud < heard[0].loud - 0.05, 'fainter');
    sim.stand(B.x, B.floor); h.wait(4); const m = heard.length; h.wait(5); assert.equal(heard.length, m, 'awake');
  } finally { sound.playHeadSnore = was; }
});

test('in 7-4 itself, both real heads at home, he runs at once: on every phone, either way up, both friends and he are in the picture from his first steps till he is at the door; they sleep on behind him, and nothing jerks', () => {
  for (const [w, h] of [[390, 844], [320, 568], [844, 390], [568, 320]]) {
    const r = open74('normal', true), k = headOf(r), own = GameEngine.prototype as unknown as { updateCamera(dt: number): void }, say = `${w} x ${h}`;
    const e = r.e as unknown as { camera: { x: number; y: number }; zoom: number; frameWide: number; applyZoom(): void; pieces: Array<{ kind: string }>; currentStage: { exitTotemX: number } }, two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as SeenTwo['two'];
    Object.assign(e, { viewCssW: w, viewCssH: h }); e.applyZoom();
    k.pair.balls.forEach((b) => { b.ended = true; });
    for (const n of [0, 1] as const) assert.ok(k.takeHead(n));
    Object.assign(two.pair, { since: [60, 60], phase: 'holds', t: 0, up: [1, 1], hand: [1, 1], next: true, at: true, vine: 1, grip: [1, 0] });
    // (the last of his climb, as he does it)
    r.climb(two.vine, two.row.sky + 330);
    const M = two.row.x, door = e.currentStage.exitTotemX, frame = (pad: Pad) => { r.frame(pad); own.updateCamera.call(e, DT); };
    for (let t = 0; t < 6 && !(r.p.grounded && r.p.y < two.row.sky + 3); t += DT) frame({ up: true });
    assert.ok(r.p.grounded, `${say}: he is not up`);
    let n = 0, was = e.frameWide;
    let stood = false;
    for (let t = 0; t < 8 && r.p.x < door - TWO.byDoor - 5; t += DT) {
      // (and one that stops on his way, by the word over the road: they sleep on, in his sight)
      if (!stood && r.p.x > M + 1000) { stood = true; for (let q = 0; q < 4; q += DT) { frame({}); assert.equal(two.pair.phase, 'sleeps', `${say}: they wake behind him`); } }
      frame({ right: true }); const c = e.camera, z = e.zoom, half = TWO.neck + (TWO.close - TWO.neck) * two.pair.close + 114, at = `${say}, ${t.toFixed(1)} s, ${Math.round(r.p.x - M)} px on`;
      assert.ok(Math.abs(e.frameWide - was) < 0.12, `${at}: the view jerks`); was = e.frameWide;
      if (t < 0.6) continue;
      n++;
      assert.ok((M - half - c.x) * z >= -1 && (M + half - c.x) * z <= w + 1, `${at}: the friends stand from ${((M - half - c.x) * z).toFixed(0)} to ${((M + half - c.x) * z).toFixed(0)}`);
      assert.ok((two.row.floor - TWO.lap - c.y) * z <= h, `${at}: their laps are under the picture`);
      assert.ok((r.p.x - c.x) * z > 10 && (r.p.x - c.x) * z < w - 10 && (r.p.y - 60 - c.y) * z > 0, `${at}: he is out of it`);
      assert.ok(90 * z > (w < h ? 16 : 13), `${at}: he is ${(90 * z).toFixed(0)} px high`);
      if (t > 1.8) assert.equal(two.pair.phase, 'sleeps', at);
    }
    assert.ok(n > 90, `${say}: ${n} frames`);
  }
});
