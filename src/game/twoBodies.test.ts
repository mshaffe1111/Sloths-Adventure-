/** Two friends that wait for their heads (ENG-STEPFOOT; 7-4, twoBodies.ts, pieces/twoBodiesPiece.ts): the rule by itself, and in the real engine on their toy (direct/twoBodiesHarness.ts). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { headLook, Pair, Palm, seated, side, TWO, twoBodiesFaults, type HeadGiver, type PairEvent } from './twoBodies.ts';
import { breathNow } from './faceStone.ts';
import { BODIES as B, twoBodiesLayout } from './direct/twoBodiesHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { gets, playTwo, topOf, twoSim, type SeenTwo } from '../../tools/difficulty/twoBodiesHand.ts';
import { Hand } from '../../tools/difficulty/crackHand.ts';

const DT = 1 / 30, BOTH = ['normal', 'easy'] as const, NO = [false, false] as const, LOW = TWO.low, UP = LOW.map((y) => y + TWO.rise);
const near = (a: number, b: number, by: number, say: string) => assert.ok(Math.abs(a - b) <= by, `${say}: ${a.toFixed(2)}, not ${b.toFixed(2)}`);
/** steps a pair for `s` seconds and says when each thing came */
function run(p: Pair, s: number, o: { got?: (t: number) => readonly [boolean, boolean]; on?: (t: number) => number; away?: (t: number) => boolean; eye?: (t: number) => void } = {}) {
  const out: Array<{ t: number; e: PairEvent }> = [];
  for (let k = 0; k < s / DT; k++) { const t = k * DT; for (const e of p.step(DT, o.got?.(t) ?? NO, o.on?.(t) ?? -1, o.away?.(t) ?? false)) out.push({ t, e }); o.eye?.(t); }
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
    assert.equal(p.up, 0);
    assert.ok(seen.friend > seen.him && seen.him > 60 && seen.pats >= 8, JSON.stringify(seen));
  }
});

test('both home, whichever first and however close together: the last one wakes a breath after it sits, they look at each other, stand up, and hold out four low palms, and hold them', () => {
  for (const first of [0, 1] as const) for (const gap of [0, 0.5, 9]) {
    const p = new Pair(2), second = (1 - first) as 0 | 1, at = Math.round(gap / DT) * DT, say = `${first} first, ${gap} s apart`;
    const l = run(p, 40, { got: (t) => { const g: [boolean, boolean] = [false, false]; if (t < DT / 2) g[first] = true; if (Math.abs(t - at) < DT / 2) g[second] = true; return g; } });
    const last = Math.max(when(l, 'wakes', 0), when(l, 'wakes', 1));
    near(when(l, 'wakes', second), gap + seated(second) + 2, 0.07, `${say}: its own breath`);
    near(when(l, 'looks'), last + TWO.opens, 0.07, `${say}: once its eyes are open`);
    near(when(l, 'stands'), when(l, 'looks') + TWO.looks, 0.07, `${say}: a look`);
    near(when(l, 'holds'), when(l, 'stands') + TWO.stand, 0.07, `${say}: and up`);
    assert.deepEqual([p.phase, p.up, p.palms.map((q) => q.phase).join()], ['holds', 1, 'low,low,low,low'], say);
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
  // (he comes down on it as it goes down: it goes down with him, and that is a foot on it)
  const q = new Palm(2); let t = 0;
  const till = (phase: string, on: boolean) => { const t0 = t; for (; q.phase !== phase && t < 60; t += DT) q.step(DT, on); return t - t0; };
  till('trod', true); till('falls', false); till('low', true); near(till('rises', true), 2, 0.1, 'and up again a breath later');
});

test('he is out: a breath, and they sit down close together and sleep, their heads leaning; back down to them, a breath, and they stand for him again; a hop that touches the edge changes nothing', () => {
  const p = new Pair(2);
  run(p, 12, { got: both });
  run(p, 6, { away: (t) => t % 1.5 < 1.2 });
  assert.equal(p.phase, 'holds', 'on it and off it');
  const l = run(p, 8, { away: () => true });
  near(when(l, 'sits'), 2, 0.07, 'a breath');
  near(when(l, 'sleeps'), 2 + TWO.stand, 0.1, 'and asleep');
  assert.deepEqual([p.up, p.close, headLook(p, 0).open, headLook(p, 1).open, headLook(p, 0).lean], [0, 1, 0, 0, 1]);
  const m = run(p, 8);
  near(when(m, 'again'), 2, 0.07, 'back down');
  assert.deepEqual([p.phase, p.up, p.close, p.palms.every((q) => q.phase === 'low')], ['holds', 1, 0, true]);
});

test('what a level may not lay, in words', () => {
  const row = { x: 1000, floor: 1720, sky: 680 }, floors = [{ x0: 0, x1: 900, y: 1720 }, { x0: 900, x1: 2000, y: 1720 }, { x0: 1125, x1: 2000, y: 680 }];
  assert.deepEqual(twoBodiesFaults(row, floors), []);
  const bad = (r: Partial<typeof row>, f = floors) => twoBodiesFaults({ ...row, ...r }, f).join('; ');
  assert.match(bad({}, floors.filter((q) => q.x0 !== 900)), /no floor laid at y 1720 from hand to hand/);
  for (const sky of [720, 640]) assert.match(bad({ sky }, floors.map((q) => (q.y === 680 ? { ...q, y: sky } : q))), /out of reach from the last palm while it is low/);
  assert.match(bad({}, floors.filter((q) => q.y !== 680)), /no edge laid/);
  assert.match(bad({}, floors.map((q) => (q.y === 680 ? { ...q, x0: 1300 } : q))), /no edge laid/);
  assert.match(bad({}, [...floors, { x0: 1500, x1: 1700, y: 1300 }]), /a step past them/);
  // (and the lay asks it)
  assert.throws(() => chairToy('7-97', (s) => { const l = twoBodiesLayout(s); return { ...l, beats: l.beats.map((b) => ({ ...b, twoBodies: { ...b.twoBodies!, sky: B.sky + 60 } })) } as DirectLayout; }, 'normal'), /out of reach from the last palm/);
});

test('in the engine: any hand brings both home, whichever first, and climbs out, on both settings; one that dawdles 6 s on every palm too; nobody is hurt', () => {
  for (const set of BOTH) for (const who of ['sure', 'child'] as const) for (const first of [0, 1] as const) { const q = playTwo(set, who, 1 + first, first); assert.ok(q.out && !q.hurt && !q.falls, `${set}, ${who}, head ${first} first: ends at ${q.at}`); }
  const slow = playTwo('normal', 'child', 3, 0, 6);
  assert.ok(slow.out && !slow.falls, `dawdling: ${slow.at}`);
});

const noHeads = (s: Setting): DirectLayout => { const l = twoBodiesLayout(s); return { ...l, beats: l.beats.map(({ standInHeads: _, ...b }) => b) } as DirectLayout; };
/** the friends standing, these palms up, the rest low, and nothing moving */
function set(s: SeenTwo, up: readonly number[]) {
  const p = s.two.pair;
  p.since = [60, 60]; p.phase = 'holds'; p.up = 1; p.close = 0; p.t = 0;
  p.palms.forEach((q, k) => { q.phase = up.includes(k) ? 'up' : 'low'; q.u = up.includes(k) ? 1 : 0; q.t = 0; });
  s.two.row.palms.forEach((id, k) => { const q = topOf(s.sim, id); q.broken = false; q.y = B.floor - LOW[k] - (up.includes(k) ? TWO.rise : 0); });
}
const palmX = (k: number) => B.x + side(k) * TWO.col;

test('no palm is reached from the one before while that lies low, nor the second from the floor, nor the edge from the last: by any jump, leaf or lip, on either setting. Up, each gives the next', () => {
  for (const setting of BOTH) {
    const s = twoSim(setting, noHeads), on = (k: number, up: boolean) => ({ x0: palmX(k) - TWO.half + 2, x1: palmX(k) + TWO.half - 2, y: B.floor - (up ? UP[k] : LOW[k]) });
    let tries = 0;
    for (const [name, from, to] of [['the floor to the second', { x0: B.x - 260, x1: B.x + 260, y: B.floor }, LOW[1]], ...[0, 1, 2, 3].map((k) => [`palm ${k + 1}, low`, on(k, false), LOW[k + 1] ?? B.floor - B.sky] as const)] as const) {
      const q = gets(s, from, B.floor - to, () => set(s, []), from.x1 - from.x0 > 200 ? 52 : 19, 3);
      tries += q.tries;
      assert.deepEqual(q.there, [], `${setting}, ${name}`);
    }
    assert.ok(tries > 900, `${tries} tries`);
    // (the same search finds the way at once, where there is one: the plant)
    for (const k of [0, 1, 2, 3]) assert.ok(gets(s, on(k, true), B.floor - (LOW[k + 1] ?? B.floor - B.sky), () => set(s, [k]), 38, 4).there.length > 0, `${setting}: palm ${k + 1} up gives nothing`);
  }
});

test('a lap is a floor till they stand, a palm only while they hold it out; no head or shoulder ever; a palm takes him up with it, his feet on it at every step', () => {
  for (const setting of BOTH) {
    const s = twoSim(setting, noHeads), h = new Hand(s, 0, 1), { sim, two } = s, r = two.row, there = (ids: readonly number[]) => ids.map((id) => !topOf(sim, id).broken);
    h.wait(1);
    assert.deepEqual([there(r.laps), there(r.palms)], [[true, true], [false, false, false, false]]);
    two.pair.since = [60, 60];
    sim.stand(B.x - TWO.neck, B.floor - TWO.lap); h.wait(0.3);
    assert.ok(sim.p.y < B.floor - 60, 'he may sit in a lap');
    for (let k = 0; (two.pair.phase as string) !== 'holds' && k < 300; k++) { assert.deepEqual(there(r.palms), [false, false, false, false], two.pair.phase); h.frame({}); }
    h.frame({});
    assert.deepEqual([there(r.laps), there(r.palms)], [[false, false], [true, true, true, true]]);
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

test('off any palm he lands on their floor, unhurt, and a breath later all of them lie low again: nobody is ever stuck', () => {
  for (const setting of BOTH) for (const k of [1, 2, 3]) {
    const s = twoSim(setting, noHeads), h = new Hand(s, 0, 1), { sim, two } = s;
    set(s, [0, 1, 2, 3].slice(0, k + 1));
    sim.stand(palmX(k), B.floor - UP[k]); h.wait(0.2);
    h.down(B.floor - 1, side(k) < 0 ? 'left' : 'right');
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - B.floor) < 2 && h.hurt === 0, `${setting}, palm ${k + 1}: at ${Math.round(sim.p.y)}`);
    h.wait(breathNow(setting === 'easy') + TWO.moves + 0.3);
    assert.deepEqual(two.pair.palms.map((q) => q.phase), ['low', 'low', 'low', 'low'], `${setting}, palm ${k + 1}`);
  }
});

test('a head is asked for till it comes, taken once, and rolls up from where it lay; and four petals hang over the palms, one hop up', () => {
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
  assert.deepEqual(LOW.map((y, k) => petals.some((q) => Math.abs(q.x - palmX(k)) < 1 && Math.abs(q.y - (B.floor - y - TWO.petal)) < 1)), [true, true, true, true]);
});

test('the view holds both of them from the first, whole; as he climbs, him, and the next palm where it lies; far off it is his own', () => {
  const s = twoSim('normal', noHeads), h = new Hand(s, 0, 1), { sim } = s, seen: Array<{ x0: number; x1: number; y0: number; y1: number }> = [], host = (sim.e as unknown as { pieceHost: { frame(b: unknown): void } }).pieceHost;
  host.frame = (b) => { seen.push(b as never); };
  const holds = (y0: number, y1: number, say: string) => assert.ok(seen.length && seen.every((b) => b.x0 <= B.x - TWO.neck - 100 && b.x1 >= B.x + TWO.neck + 100 && b.y0 <= y0 && b.y1 >= y1), `${say}: ${JSON.stringify(seen.at(-1))}`);
  sim.stand(700, B.floor); h.wait(0.3);
  holds(B.floor - TWO.sits - TWO.head, B.floor, 'two bodies, room for a head on each');
  for (const k of [0, 1, 2]) { set(s, [k]); sim.stand(palmX(k), B.floor - UP[k]); seen.length = 0; h.wait(0.2); holds(B.floor - LOW[k + 1] - 60, sim.p.y, `on palm ${k + 1}`); }
  sim.stand(1900, B.floor); seen.length = 0; h.wait(0.5);
  assert.equal(seen.length, 0, 'far off');
});
