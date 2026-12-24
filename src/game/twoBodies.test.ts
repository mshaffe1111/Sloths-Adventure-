/** Two friends that wait for their heads (ENG-STEPFOOT; 7-4, twoBodies.ts, pieces/twoBodiesPiece.ts): the rule by itself, and in the real engine on their toy (direct/twoBodiesHarness.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fistUp, headLook, Pair, Palm, palmUp, seated, shoulderAt, side, TWO, twoBodiesFaults, vineEnd, type HeadGiver, type PairEvent } from './twoBodies.ts';
import { breathNow } from './faceStone.ts';
import { sound } from './audio.ts';
import { BODIES as B, twoBodiesLayout } from './direct/twoBodiesHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { gets, playTwo, topOf, twoSim, type SeenTwo } from '../../tools/difficulty/twoBodiesHand.ts';
import { Hand } from '../../tools/difficulty/crackHand.ts';
import { headOf, open74 } from '../../tools/difficulty/level74Hand.ts';

const DT = 1 / 30, BOTH = ['normal', 'easy'] as const, NO = [false, false] as const, LOW = TWO.low, UP = LOW.map((y) => y + TWO.rise);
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

test('both home, whichever first and however close together: the last one wakes a breath after it sits, they look at each other, the three-cornered one stands up, and two low palms are held out, and stay', () => {
  for (const first of [0, 1] as const) for (const gap of [0, 0.5, 9]) {
    const p = new Pair(2), second = (1 - first) as 0 | 1, at = Math.round(gap / DT) * DT, say = `${first} first, ${gap} s apart`;
    const l = run(p, 40, { got: (t) => { const g: [boolean, boolean] = [false, false]; if (t < DT / 2) g[first] = true; if (Math.abs(t - at) < DT / 2) g[second] = true; return g; } });
    const last = Math.max(when(l, 'wakes', 0), when(l, 'wakes', 1));
    near(when(l, 'wakes', second), gap + seated(second) + 2, 0.07, `${say}: its own breath`);
    near(when(l, 'looks'), last + TWO.opens, 0.07, `${say}: once its eyes are open`);
    near(when(l, 'stands'), when(l, 'looks') + TWO.looks, 0.07, `${say}: a look`);
    near(when(l, 'holds'), when(l, 'stands') + TWO.stand, 0.07, `${say}: and up`);
    assert.deepEqual([p.phase, p.up, p.vine, p.palms.map((q) => q.phase).join()], ['holds', [0, 1], 0, 'low,low'], `${say}: the round one still sits, the vine is curled up`);
    assert.deepEqual([headLook(p, 0).at, headLook(p, 1).open], ['him', 1]);
  }
});

test('a palm: trodden on, it goes up a breath later, whether he is still on it or not; it stays while he is on it and a breath longer; it goes down, and is there again', () => {
  for (const breath of [2, 2.5]) for (const stays of [true, false]) {
    const q = new Palm(breath), l: Array<[number, string]> = [];
    for (let k = 0; k < 30 / DT; k++) { const t = k * DT, e = q.step(DT, t < (stays ? 9 : 0.2)); if (e) l.push([t, e]); }
    assert.deepEqual(l.map((x) => x[1]), ['trod', 'rises', 'up', 'falls', 'low']);
    near(l[1][0], breath, 0.05, 'a breath late'); near(l[2][0] - l[1][0], TWO.moves, 0.05, 'so fast');
    near(l[3][0], (stays ? 9 : l[2][0]) + breath, 0.07, 'a breath after he has gone');
  }
  // (its hand wanted for the vine: away instead, a breath after he has gone, never from under him; let go again, it comes back up there and goes down)
  const w = new Palm(2), l: Array<[number, string]> = [];
  for (let k = 0; k < 20 / DT; k++) { const t = k * DT, e = w.step(DT, t < 5, t > 3 && t < 12); if (e) l.push([t, e]); }
  assert.deepEqual(l.map((x) => x[1]), ['trod', 'rises', 'up', 'away', 'falls', 'low']);
  near(l[3][0], 7, 0.07, 'a breath after he has gone'); near(l[4][0], 12, 0.07, 'let go');
  // (he comes down on it as it goes down: it goes down with him, and that is a foot on it)
  const q = new Palm(2); let t = 0;
  const till = (phase: string, on: boolean) => { const t0 = t; for (; q.phase !== phase && t < 60; t += DT) q.step(DT, on); return t - t0; };
  till('trod', true); till('falls', false); till('low', true); near(till('rises', true), 2, 0.1, 'and up again a breath later');
});

/** a pair with both heads home, its two palms held out */
const ready = () => { const p = new Pair(2); run(p, 12, { got: both }); assert.equal(p.phase, 'holds'); return p; };
test('two palms and the vine: the round one stands up as its palm goes up; as the second goes up, its free hand has the vine come down; the other takes hold once he climbs; off it, a breath, and all begins again', () => {
  const p = ready(), say = () => `${p.palms.map((q) => q.phase).join()}, up ${p.up.map((u) => u.toFixed(1)).join()}, vine ${p.vine.toFixed(1)}`;
  const a = run(p, 3.6, { on: () => 0 });
  near(when(a, 'rises'), 2, 0.07, 'a breath');
  assert.deepEqual([p.up, p.vine], [[1, 1], 0], say());
  const b = run(p, 6, { on: () => 1 });
  near(b.find((q) => q.e.what === 'rises')!.t, 2, 0.07, 'the second, a breath');
  near(when(b, 'draws'), when(b, 'rises'), 0.07, 'the vine comes as it goes up'); near(when(b, 'drawn') - when(b, 'draws'), TWO.draws, 0.07, 'so fast');
  assert.deepEqual([p.grip, vineEnd(p), palmUp(p, 1)], [[1, 0], TWO.drawn, TWO.low[1] + TWO.rise], say());
  // (however long he stands there it is held; on it, the other's palm waits a breath and its hand comes too, and both hold it as long as he climbs)
  const c = run(p, 15, { climbs: () => true });
  near(c[0].t, 2, 0.07, `the second hand: ${c[0].e.what}`);
  assert.deepEqual([c.length, p.grip, p.vine, p.at], [1, [1, 1], 1, true], say());
  const d = run(p, 6);
  near(when(d, 'lets'), 2, 0.1, 'they let go a breath after he is off it');
  assert.deepEqual([p.palms.map((q) => q.phase).join(), p.up, p.vine, p.grip], ['low,low', [0, 1], 0, [0, 0]], say());
  assert.ok(run(p, 9, { on: (t) => (t < 3 ? 0 : 1) }).some((q) => q.e.what === 'drawn'), 'and the second time');
});

test('the vine comes for whoever stands on the second palm as it is up, whatever he did before: back and forth between the two, off and on again as they go down', () => {
  let r = 7; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let n = 0; n < 120; n++) {
    const p = ready();
    // (he can be on the second only from the first while that is over 90 px up, or already)
    let on = -1;
    for (let k = 0; k < 14; k++) { const to = Math.floor(rnd() * 3) - 1; on = to === 1 && on !== 1 && !(on === 0 && palmUp(p, 0) > 90 && p.palms[1].phase !== 'away') ? on : to; if (on >= 0 && p.palms[on].phase === 'away') on = -1; run(p, rnd() * 3, { on: () => on }); }
    if (on !== 1) continue;
    run(p, 6.5, { on: () => 1 });
    assert.deepEqual([p.palms[1].phase, p.vine], ['up', 1], `case ${n}`);
  }
});

test('their arms are as long as ART-W6 draws them: at every step no palm and no fist is further from its shoulder than it reaches; the fists are on the vine', () => {
  const p = ready(), far = (n: 0 | 1, x: number, up: number) => { const s = shoulderAt(p, n, n ? -1 : 1); return Math.hypot(x - s.x, up - s.up); };
  let most = 0;
  const eye = () => {
    for (const n of [0, 1] as const) {
      if (p.phase !== 'holds') continue;
      // (a palm's wrist is 32 px under its top; flat on the floor it lies beside it, and the hand bends as it is lifted)
      const y = palmUp(p, n), d = p.palms[n].phase === 'away' ? far(n, TWO.vine, fistUp(p, n) - 15) : far(n, side(n) * TWO.col, y - 32 * Math.min(1, (y - TWO.low[0]) / 60));
      most = Math.max(most, d); assert.ok(d <= TWO.reach + 1, `friend ${n}, ${p.palms[n].phase}: ${d.toFixed(0)} px`);
    }
    if (p.vine === 1) for (const n of [0, 1] as const) assert.ok(fistUp(p, n) >= TWO.drawn - 34 && fistUp(p, n) <= TWO.drawn + 20);
  };
  run(p, 4, { on: () => 0, eye }); run(p, 5, { on: () => 1, eye }); run(p, 4, { climbs: () => true, eye }); run(p, 7, { eye });
  assert.ok(most > 180, `${most.toFixed(0)} px at the most`);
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
  assert.deepEqual([p.up, p.out, p.close, p.vine, headLook(p, 0).open, headLook(p, 1).open, headLook(p, 0).lean], [[0, 0], 0, 1, 0, 0, 0, 1]);
  const m = run(p, 8);
  near(when(m, 'again'), 2, 0.07, 'back down');
  assert.deepEqual([p.phase, p.up, p.close, p.palms.every((q) => q.phase === 'low')], ['holds', [0, 1], 0, true]);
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

test('in the engine: any hand brings both home, whichever first, and climbs out, on both settings; one that dawdles 6 s on both palms and at the foot of the vine too; nobody is hurt', () => {
  for (const set of BOTH) for (const who of ['sure', 'child'] as const) for (const first of [0, 1] as const) { const q = playTwo(set, who, 1 + first, first); assert.ok(q.out && !q.hurt && !q.falls, `${set}, ${who}, head ${first} first: ends at ${q.at}`); }
  const slow = playTwo('normal', 'child', 3, 0, 6);
  assert.ok(slow.out && !slow.falls, `dawdling: ${slow.at}`);
});

const noHeads = (s: Setting): DirectLayout => { const l = twoBodiesLayout(s); return { ...l, beats: l.beats.map(({ standInHeads: _, ...b }) => b) } as DirectLayout; };
/** the friends with their palms held out, the first `up` of them up, the vine curled up or drawn down, and nothing moving */
function set(s: SeenTwo, up: number, vine = 0) {
  const p = s.two.pair;
  Object.assign(p, { since: [60, 60], phase: 'holds', t: 0, out: 1, close: 0, up: [up ? 1 : 0, 1], vine, at: vine > 0, grip: [vine, 0] });
  p.palms.forEach((q, k) => { q.phase = k ? (up > 1 ? 'up' : 'low') : vine ? 'away' : up ? 'up' : 'low'; q.u = k < up ? 1 : 0; q.t = 0; });
  s.two.row.palms.forEach((id, k) => { const q = topOf(s.sim, id); q.broken = p.palms[k].phase === 'away'; q.y = B.floor - LOW[k] - (k < up ? TWO.rise : 0); });
  s.two.vine.bottomY = B.floor - (vine ? TWO.drawn : TWO.curled);
}
const palmX = (k: number) => B.x + side(k) * TWO.col, vineX = B.x + TWO.vine;

test('the second palm is not reached from the floor nor from the first while that lies low, nor the curled vine from anything, nor the edge but by the vine: by any jump, leaf or lip, up held or not, on either setting. The first up gives the second, the drawn vine is taken from the second', () => {
  for (const setting of BOTH) {
    const s = twoSim(setting, noHeads), on = (k: number, up: boolean) => ({ x0: palmX(k) - TWO.half + 2, x1: palmX(k) + TWO.half - 2, y: B.floor - (up ? UP[k] : LOW[k]) });
    let tries = 0;
    for (const [name, from, to, n] of [
      ['the floor to the second', { x0: B.x - 260, x1: B.x + 260, y: B.floor }, LOW[1], 0], ['the first, low, to the second', on(0, false), LOW[1], 0], ['the first, up, to the vine', on(0, true), LOW[1] + 40, 1],
      ['the second, low, to the vine', on(1, false), LOW[1] + 40, 0], ['the second, up, to the curled vine or the edge', on(1, true), UP[1] + 60, 2],
    ] as const) {
      const q = gets(s, from, B.floor - to, () => set(s, n), from.x1 - from.x0 > 200 ? 52 : 19, 3);
      tries += q.tries;
      assert.deepEqual(q.there, [], `${setting}, ${name}`);
    }
    assert.ok(tries > 900, `${tries} tries`);
    // (the same search finds the way at once, where there is one: the plant)
    assert.ok(gets(s, on(0, true), B.floor - LOW[1], () => set(s, 1), 38, 4).there.length > 0, `${setting}: the first, up, gives nothing`);
    assert.ok(gets(s, on(1, true), B.floor - UP[1] - 60, () => set(s, 2, 1), 38, 4).there.some((q) => q.startsWith('the vine')), `${setting}: the vine drawn down is not taken`);
  }
});

test('straight up takes the vine from anywhere on the second palm, end to end; it climbs to the edge and puts him on it, whichever side that begins, and whichever way he faces', () => {
  for (const setting of BOTH) for (const lip of [1, -1] as const) for (const face of [1, -1] as const) for (const x of [palmX(1) - TWO.half - 8, palmX(1) - 20, palmX(1), palmX(1) + TWO.half + 8]) {
    const lay = (q: Setting): DirectLayout => { const l = noHeads(q); return { ...l, beats: l.beats.map((b) => ({ ...b, floors: b.floors!.map((f) => (f.y !== B.sky ? f : lip > 0 ? f : f.x0 === 0 ? { ...f, x1: vineX - 26 } : { ...f, x0: vineX + 160 })) })) } as DirectLayout; };
    const s = twoSim(setting, lay), h = new Hand(s, 0, 1), { sim } = s, say = `${setting}, the edge ${lip}, facing ${face}, from x ${x - B.x}`;
    assert.equal(s.two.row.lip, lip);
    set(s, 2, 1); sim.stand(x, B.floor - UP[1]); sim.p.facing = face; h.wait(0.2);
    assert.ok(sim.p.grounded && !sim.p.climbing, `${say}: he stands there`);
    h.frame({ press: true, jump: true, up: true });
    for (let k = 0; k < 15 && !sim.p.climbing; k++) h.frame({ jump: k < 5, up: k < 5 });
    assert.ok(sim.p.climbing && Math.abs(sim.p.x - vineX) < 1, `${say}: not on it, x ${Math.round(sim.p.x)}`);
    for (let k = 0; k < 150 && !(sim.p.grounded && Math.abs(sim.p.y - B.sky) < 2); k++) h.frame(sim.p.climbing ? { up: true } : {});
    h.wait(0.5);
    const bloom = (sim.e as unknown as { collectibles: Array<{ x: number; y: number; collected?: boolean }> }).collectibles.filter((q) => Math.abs(q.x - vineX) < 21 && q.y < B.floor - 700);
    assert.deepEqual(bloom.map((q) => !!q.collected), [true, true], `${say}: a petal left behind`);
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - B.sky) < 2 && (sim.p.x - vineX) * lip > 0, `${say}: at x ${Math.round(sim.p.x - B.x)}, ${Math.round(B.floor - sim.p.y)} up`);
  }
});

test('their knees are a floor while both sit there whole (never in the way of a head), a palm only while they hold it out; no head or shoulder ever; a palm takes him up with it, his feet on it at every step', () => {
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
    for (let k = 0; (two.pair.phase as string) !== 'holds' && k < 300; k++) { assert.deepEqual(there(r.palms), [false, false], two.pair.phase); h.frame({}); }
    h.frame({});
    assert.deepEqual([there(r.laps), there(r.palms)], [[false, false], [true, true]]);
    const tall = sim.platforms.filter((q) => !q.broken && q.y < B.floor - 20 && q.y > B.sky + 60 && !r.palms.includes(q.id));
    assert.deepEqual(tall.map((q) => [q.x, q.y]), [], 'nothing else to stand on');
    const palm = topOf(sim, r.palms[0]), y0 = palm.y;
    sim.stand(palmX(0), y0);
    const t0 = sim.t;
    for (; two.pair.palms[0].phase !== 'up' && sim.t < t0 + 6; ) { h.frame({}); assert.ok(sim.p.grounded && Math.abs(sim.p.y - palm.y) < 1.5, `${setting}: off it by ${(sim.p.y - palm.y).toFixed(1)} px, ${two.pair.palms[0].phase}`); }
    near(y0 - sim.p.y, TWO.rise, 1.5, 'so high');
    near(sim.t - t0, breathNow(setting === 'easy') + TWO.moves, 0.15, 'a breath, and up');
    assert.equal(h.hurt, 0);
  }
});

test('off a palm or off the vine he lands on their floor, unhurt; a breath later they let go, and soon both palms lie low again: nobody is ever stuck', () => {
  for (const setting of BOTH) for (const from of ['the first', 'the second', 'the vine'] as const) {
    const s = twoSim(setting, noHeads), h = new Hand(s, 0, 1), { sim, two } = s, breath = breathNow(setting === 'easy');
    if (from === 'the vine') { set(s, 2, 1); sim.climb(two.vine, B.floor - 800); h.wait(breath + 0.3); assert.ok(sim.p.climbing && two.pair.palms[1].phase === 'away', 'both have it'); assert.deepEqual(two.row.palms.map((id) => topOf(sim, id).broken), [true, true], 'and no palm is left in the air'); h.frame({ press: true, jump: true, left: true }); while (!sim.p.grounded && sim.t < 30) h.frame({ left: true }); }
    else { const k = from === 'the first' ? 0 : 1; set(s, k + 1); sim.stand(palmX(k), B.floor - UP[k]); h.wait(0.2); h.down(B.floor - 1, k ? 'right' : 'left'); }
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - B.floor) < 2 && h.hurt === 0, `${setting}, ${from}: at ${Math.round(sim.p.y)}`);
    h.wait(breath + TWO.stand + 0.4);
    assert.deepEqual([two.pair.palms.map((q) => q.phase), two.pair.vine, two.pair.up], [['low', 'low'], 0, [0, 1]], `${setting}, ${from}`);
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
  for (const k of [0, 1]) { set(s, k + 1); sim.stand(palmX(k), B.floor - UP[k]); seen.length = 0; h.wait(0.2); holds(B.floor - (k ? TWO.curled : LOW[1]) - 60, sim.p.y, `on palm ${k + 1}`); }
  set(s, 2, 1); sim.climb(s.two.vine, B.floor - 800); seen.length = 0; h.wait(0.2); holds(B.sky - 60, sim.p.y, 'on the vine, the edge');
  sim.stand(1900, B.floor); seen.length = 0; h.wait(0.5);
  assert.equal(seen.length, 0, 'far off');
  // (up there, standing or running on at once: both of them whole and him, wider than any other frame, from his first step till they are asleep; then he goes on in his own view)
  for (const go of [false, true]) {
    sim.stand(B.x, B.floor); h.wait(0.1); set(s, 2, 1); const e = sim.e as unknown as { pieceHost: { view: { w: number; h: number } } }; Object.defineProperty(e.pieceHost, 'view', { configurable: true, value: { x: 0, y: 0, w: 844, h: 390, zoom: 1 } });
    sim.stand(vineX + 40, B.sky); let slept = 0;
    for (let k = 0; k < 9 / DT; k++) {
      seen.length = 0; h.frame(go && sim.p.x < 1900 ? { right: true } : {});
      const b = seen.at(-1) as unknown as { x0: number; x1: number; y0: number; y1: number; wide?: number } | undefined, t = k * DT;
      if (s.two.pair.phase === 'sleeps' && b) slept += DT;
      if (t > 0.1 && t < (go ? 1.6 : 6)) assert.ok(b && b.wide === TWO.wideLast && b.y0 < sim.p.y - 80 && b.y1 >= B.floor - TWO.lap && b.x0 < B.x - TWO.close - 100 && b.x1 > sim.p.x, `${go ? 'he runs on' : 'he stands'}, ${t.toFixed(1)} s: ${JSON.stringify(b)}`);
      if (t > 7 || sim.p.x > vineX + TWO.far[1] + 12) assert.ok(!b, `still held at ${t.toFixed(1)} s`);
    }
    assert.ok(slept > (go ? 0.3 : 4), `asleep in the picture for ${slept.toFixed(1)} s`);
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

test('in 7-4 itself, both real heads at home: from the edge the view is the friends\', wide, till he is well on his way to the door, then his own; the heads\' piece asks for it no more', () => {
  const r = open74('normal', true), k = headOf(r), e = r.e as unknown as { camFrame: { wide?: number; y1: number } | null; pieces: Array<{ kind: string }>; pieceHost: object }, two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as SeenTwo['two'];
  Object.defineProperty(e.pieceHost, 'view', { configurable: true, value: { x: 0, y: 0, w: 844, h: 390, zoom: 1 } });
  k.pair.balls.forEach((b) => { b.ended = true; });
  for (const n of [0, 1] as const) assert.ok(k.takeHead(n));
  Object.assign(two.pair, { since: [60, 60], phase: 'holds', t: 0, out: 1, up: [1, 1] });
  r.stand(two.vine.x + 45, two.row.sky);
  for (let t = 0; t < 2.6; t += DT) {
    r.frame({ right: true }); const on = r.p.x - two.vine.x, f = e.camFrame;
    if (t > 0.1 && on < TWO.far[1] - 20) assert.ok(f?.wide === TWO.wideLast && f.y1 >= two.row.floor - TWO.lap, `${t.toFixed(1)} s, ${Math.round(on)} px on: ${JSON.stringify(f)}`);
    if (on > TWO.far[1] + 20) assert.equal(f, null, `${Math.round(on)} px on`);
  }
});
