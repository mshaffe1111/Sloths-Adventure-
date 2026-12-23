/**
 * THE RUDE PIECES' RULES AND ROWS (ENG-W5G; w5Rude.ts, w5RudeLay.ts), pure: the lead's words verbatim; each piece's one state from one maker; the pour is
 * a beat late on the road and true up on a cloth; the flower's count; the cup's hint; the tug never comes out onto him and never twice; every bad
 * placement is refused by the maker, each planted here. The real engine: w5RudePlay.test.ts. The bots: rudeRow.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { withFixtureConfig } from './realPlay.ts';
import {
  bellSeen, CAMP, CLOTH, CUP, cupAt, drawerSpan, HALF, inPour, inWay, newCamp, newCloth, newCupper, newPourer, newThirsty, newTug, politeNow, POUR, pourSecs, RUDE_LINES,
  stepCamp, stepCloth, stepCupper, stepPourer, stepThirsty, stepTug, THIRST, TUG, tugOut, tugShows, type Cloth, type Cupper, type Pourer, type Tug,
} from './w5Rude.ts';
import { RUDE_TOYS } from './direct/rudeHarness.ts';
import { W5_DOT_LINES } from './w5Lines.ts';

const DT = 1 / 30;

test("the lead's words, verbatim, each held once and known to Dot's lines", () => {
  assert.deepEqual({ ...RUDE_LINES }, {
    cloth: 'Slide down and creep under the cloth.', tug: "Stand by the ribbon. I'll do it.", pour: 'He pours, then he rests. Go then.', cup: "Stand still. He'll take the hint.", refuse: "Not here. They'd wake.",
    duck: 'Duck! Your leaf will keep you dry.',
  });
  for (const [id, text] of [['w5.cloth', RUDE_LINES.cloth], ['w5.tug', RUDE_LINES.tug], ['w5.pour', RUDE_LINES.pour], ['w5.cup', RUDE_LINES.cup], ['w5.duck', RUDE_LINES.duck]]) {
    assert.equal(W5_DOT_LINES.find((r) => r[0] === id)?.[5], text, id);
  }
});

// ───────────── the cloth ─────────────
const C: Cloth = { x0: 1000, x1: 1400, y: 900 };
const at = (x: number, down = false, more = {}) => ({ x, feet: 900, grounded: true, down, ...more });
test('the cloth: a duck anywhere within its mouth goes in, early or late; under it the duck may be let go; out past an end he is out', () => {
  for (const x of [1000 - HALF - CLOTH.mouth + 2, 940, 1000 - HALF, 1400 + HALF, 1400 + HALF + CLOTH.mouth - 2]) assert.ok(stepCloth(C, newCloth(), at(x, true)).under, `ducked at ${x}`);
  assert.ok(!stepCloth(C, newCloth(), at(1000 - HALF - CLOTH.mouth - 4, true)).under, 'further off a duck is a duck');
  assert.ok(stepCloth(C, newCloth(), at(1000 - 300, true, { steer: 1 })).under && !stepCloth(C, newCloth(), at(1000 - 300, true, { steer: -1 })).under, 'ducked early and steering toward it he creeps up to it; away from it not');
  assert.ok(!stepCloth(C, newCloth(), at(1000 - HALF)).under, 'not without a duck');
  let s = stepCloth(C, newCloth(), at(985, true));
  for (let x = 985; x < 1400 + HALF - 2; x += 3) { s = stepCloth(C, s, at(x)); assert.ok(s.under, `under it at ${x}, the duck let go`); }
  for (let x = 1400; x > 1000 - HALF + 2; x -= 3) { s = stepCloth(C, s, at(x)); assert.ok(s.under, `turned round, at ${x}`); }
  assert.ok(!stepCloth(C, s, at(1000 - HALF - 3)).under, 'out at the end he came in by');
  assert.ok(!stepCloth(C, newCloth(), at(1200, true, { feet: 900 - CLOTH.up })).under, 'on its top a duck is only a duck');
});

// ───────────── the pouring butler ─────────────
const B: Pourer = { x0: 1000, x1: 1600, y: 900, perch: 700, side: 1 };
/** a walk past him at v px/s from x: how many pours land on him */
function past(v: number, x0: number, start: number, easy: boolean, secs = 14): { hits: number; pours: number } {
  let s = newPourer({ ...B, start }), x = x0, hits = 0, pours = 0;
  for (let t = 0; t < secs && x < B.x1 + 60; t += DT) {
    x += v * DT;
    const r = stepPourer(B, s, { x, feet: 900, grounded: true, easy }, DT);
    s = r.s;
    hits += +r.hit;
    pours += +r.poured;
  }
  return { hits, pours };
}
test('the pour is always a beat late: creeping or running on through his range, from any moment of his count, not one lands on him', () => {
  let poured = 0;
  for (const easy of [false, true]) for (const v of [CLOTH.creep, 160, 285]) for (let st = 0; st < 1.6; st += 0.1) {
    const r = past(v, B.x0 - 100, st, easy);
    assert.equal(r.hits, 0, `${v} px/s, start ${st.toFixed(1)}, easy ${easy}`);
    poured += r.pours;
  }
  assert.ok(poured > 60, `and he did pour (${poured} pours)`);
});
test('planted: he tips wherever the spout happens to be, not only behind one who is going on: a pour lands ahead of a creeper and on him (RED)', () => {
  let hits = 0;
  const keep = POUR.behind;
  (POUR as { behind: number }).behind = -9999;
  try { for (const v of [CLOTH.creep, 160, 285]) for (let st = 0; st < 1.6; st += 0.1) hits += past(v, B.x0 - 100, st, false).hits; } finally { (POUR as { behind: number }).behind = keep; }
  assert.ok(hits > 0, `planted: ${hits} hits`);
});
test('standing still in his range he is poured on; up on the cloth in front of him the pour is true even at a run; short of the range never', () => {
  assert.ok(past(0, 1300, 0, false).hits > 0, 'stood still: poured on');
  assert.equal(past(0, B.x0 - POUR.bark, 0, false).hits, 0, 'on the bark before it: never');
  let s = newPourer(B), x = 1000, hits = 0;
  for (let k = 0; k < 6; k++) for (x = 1000; x < 1600; x += 200 * DT) { const r = stepPourer(B, s, { x, feet: 900 - CLOTH.up, grounded: true, easy: false }, DT); s = r.s; hits += +r.hit; }
  assert.ok(hits > 0, `on top, walking: ${hits} pours true`);
  assert.ok(inPour(B, 1300, { x: 1310, feet: 900 }) && !inPour(B, 1300, { x: 1300, feet: B.perch }), 'his own perch is dry');
  for (const easy of [false, true]) assert.ok(pourSecs('rest', easy) + pourSecs('lift', easy) + pourSecs('tip', easy) >= 3, 'a slow three he can go in');
});

// ───────────── the flower, the cup ─────────────
test('the thirsty flower: three pours on Normal, one on Easy, then it stands; a pour that misses waters nothing; a good while by it and the butler sees to it', () => {
  for (const easy of [false, true]) {
    let s = newThirsty(), n = 0;
    while (s.up < 0 && n < 9) { const r = stepThirsty({ x: 1500, y: 900 }, s, { x: 1400, feet: 900, easy, pours: [1500 + THIRST.reach] }, DT); s = r.s; n++; }
    assert.equal(n, THIRST.need[easy ? 1 : 0], `easy ${easy}`);
    const miss = stepThirsty({ x: 1500, y: 900 }, newThirsty(), { x: 1400, feet: 900, easy, pours: [1500 + THIRST.reach + 1] }, DT);
    assert.equal(miss.s.drunk, 0);
    let w = newThirsty(), t = 0;
    while (!politeNow(w, easy) && t < 60) { w = stepThirsty({ x: 1500, y: 900 }, w, { x: 1300, feet: 900, easy, pours: [] }, DT).s; t += DT; }
    assert.ok(Math.abs(t - THIRST.polite[easy ? 1 : 0]) < 0.2, `politeness after ${t.toFixed(1)} s`);
  }
});
const K: Cupper = { x: 2000, y: 900, dir: -1 };
const cup = (b: Cupper, x: number, still: boolean, secs = 6) => { let s = newCupper(); const out = { drank: 0, bowed: 0 }; for (let t = 0; t < secs; t += DT) { const r = stepCupper(b, s, { x, feet: 900, grounded: true, still }, DT); s = r.s; out.drank += +r.drank; out.bowed += +r.bowed; } return { s, ...out }; };
test('the cup: stood still before him he takes the hint and it is gone for good; walked into it is drunk once; the last one bows once, however he is passed', () => {
  assert.deepEqual([cup(K, 1880, true).s.phase, cup(K, 1880, true).s.how], ['done', 'still']);
  assert.equal(cup(K, 1880, false).s.phase, 'offer', 'he waits, politely, for one who only dithers');
  const d = cup(K, cupAt(K, { phase: 'offer', t: 9, still: 0, how: null }).x, false);
  assert.deepEqual([d.drank, d.s.phase, d.s.how], [1, 'done', 'drank']);
  assert.equal(cup(K, 2000 + CUP.past + 5, false).s.how, 'past');
  for (const [x, still] of [[1880, true], [1956, false], [2060, false]] as const) assert.equal(cup({ ...K, bow: true }, x, still, 12).bowed, 1, `one bow (x ${x})`);
  assert.equal(cup(K, 1880, true, 12).bowed, 0);
});

// ───────────── the tug ─────────────
const G: Tug = { kind: 'drawer', x: 3000, y: 900, side: 1, up: TUG.up };
function tug(g: Tug, x: number, o: { still?: boolean; easy?: boolean; under?: boolean; push?: number } = {}, secs = 12) {
  let s = newTug(), t = 0, pulls = 0, pulledAt = -1, onto = 0;
  for (; t < secs; t += DT) {
    const r = stepTug(g, s, { x, feet: g.y, still: o.still ?? true, easy: !!o.easy, under: !!o.under }, DT);
    s = r.s;
    x += r.ease + (o.push ?? 0) * DT;
    if (r.pulled) { pulls++; pulledAt = t; if (inWay(g, { x, feet: g.y })) onto++; }
  }
  return { s, x, pulls, pulledAt, onto };
}
test('the tug: still by the ribbon about 0.8 s and Dot does it, once; from ANY spot by it the drawer never comes out onto him (he is eased clear along his floor)', () => {
  const d = drawerSpan(G);
  for (let x = G.x - TUG.reach + 2; x < G.x + TUG.reach; x += 4) {
    const r = tug(G, x);
    assert.equal(r.pulls, 1, `x ${x}: once`);
    assert.equal(r.onto, 0, `x ${x}: never onto him`);
    assert.ok(tugOut(r.s) && (r.x + HALF <= d.x0 || r.x - HALF >= d.x1), `x ${x}: clear of it at ${r.x.toFixed(0)}`);
    assert.ok(r.pulledAt < TUG.ask + TUG.look + TUG.fly + TUG.yank + 0.6, `x ${x}: in ${r.pulledAt.toFixed(2)} s`);
  }
  // (watched 8.5 s, not 12, since the 10 s rule: accepted by the lead, 12-22 1:31 PM ET)
  assert.equal(tug(G, G.x + TUG.reach + 5, {}, TUG.alone.normal - 0.5).pulls, 0, 'not from further off (until she does it unasked)');
});
test('planted: the ease taken out: from a spot in its way the drawer waits and he is never freed of the wait (RED), and he pushing into it is never hit', () => {
  const keep = TUG.ease;
  (TUG as { ease: number }).ease = 0;
  try { assert.equal(tug(G, G.x + 80).pulls, 0, 'planted: she waits for ever'); } finally { (TUG as { ease: number }).ease = keep; }
  assert.equal(tug(G, G.x + 80, { push: 285 }).onto, 0);
});
test('unasked: on Easy she does it herself after a while near it; on Normal she shows the ribbon at 5 s and has done it by 11; one she will not pull she never pulls', () => {
  const e = tug(G, G.x - 100, { still: false, easy: true });
  assert.ok(e.pulls === 1 && e.pulledAt < TUG.alone.easy + 2, `Easy, by herself at ${e.pulledAt.toFixed(1)} s`);
  // the lead's ruling, 12-22, 1:07 PM ET: "a piece never holds a player for good". On Normal (which only ever showed it, before): shown at 5 s,
  // not pulled before 10 s near it, pulled by 11 s, standing (further off than asking reaches) or moving; one she refuses stays refused
  for (const [x, still] of [[G.x - 100, false], [G.x - TUG.reach - 20, true]] as const) {
    assert.ok(!tugShows(G, tug(G, x, { still }, 4.9).s, false) && tugShows(G, tug(G, x, { still }, 5.1).s, false), `Normal, from ${x}: shown at 5 s`);
    const n = tug(G, x, { still });
    assert.ok(n.pulls === 1 && n.pulledAt >= 10 && n.pulledAt <= 11, `Normal, from ${x}: by herself at ${n.pulledAt.toFixed(1)} s`);
    assert.equal(n.onto, 0);
  }
  for (const easy of [false, true]) { const r = tug({ ...G, refuse: true }, G.x - 100, { easy }); assert.deepEqual([r.pulls, r.s.phase], [0, 'no']); }
  assert.equal(tug({ kind: 'cloth', x: 1000, y: 900, cloth: 0 }, 1000, { under: true }).pulls, 0, 'never off over his head');
});

// ───────────── the camp ─────────────
test('the note lifts to one who stands by the chair, is given once; the bell is seen from far below, inside the view, and slides to its true place', () => {
  let s = newCamp(), given = 0;
  for (let t = 0; t < 6; t += DT) { const r = stepCamp({ x: 500, y: 700, dir: 1, chair: 'pink' }, s, { x: 440, feet: 700, still: true }, DT); s = r.s; given += +r.given; }
  assert.deepEqual([given, s.phase], [1, 'given']);
  for (const [hw, hh] of [[260, 560], [560, 260]]) for (let d = 0; d < CAMP.far - 20; d += 40) {
    const b = bellSeen({ x: 0, y: 0 }, { x: -d * 0.6, y: d * 0.8, hw, hh })!;
    assert.ok(b && Math.abs(b.x + d * 0.6) <= hw * 0.73 && Math.abs(b.y - d * 0.8) <= hh * 0.73, `seen at ${d} px, inside a ${hw * 2} x ${hh * 2} view`);
  }
  const near = bellSeen({ x: 100, y: 100 }, { x: 60, y: 160, hw: 260, hh: 560 })!;
  assert.deepEqual([near.x, near.y, near.size], [100, 100, 1], 'on the screen: where it is');
  assert.equal(bellSeen({ x: 0, y: 0 }, { x: CAMP.far + 10, y: 0, hw: 260, hh: 560 }), null);
});

// ───────────── the maker refuses a bad placement ─────────────
const S = 'moss_stone' as const;
const base = (beat: Partial<DirectLayout['beats'][number]>, floors = [{ x0: 0, x1: 4000, y: 900, style: S }]): DirectLayout => ({
  width: 4000, height: 1300, spawn: { x: 160, floor: 900 }, exit: { x: 3800, floor: 900 }, beats: [{ name: 'A', x0: 0, x1: 4000, floors, ...beat }],
});
const lay = (L: DirectLayout) => withFixtureConfig(threadFixtureLevel(RUDE_TOYS.cloth.id), () => layDirect(threadFixtureLevel(RUDE_TOYS.cloth.id), L, 'normal'));
const deck = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: S, thin: 34 });
const road = { x0: 0, x1: 4000, y: 900, style: S };
const GOOD: Array<[string, DirectLayout]> = [
  ['a cloth', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }] })],
  ['a pouring butler over a cloth', base({ cloths: [{ x0: 800, x1: 1200, floor: 900 }], butlers2: [{ kind: 'pour', x0: 850, x1: 1150, floor: 900, perch: 700 }] })],
  ['a flower in his range', base({ butlers2: [{ kind: 'pour', x0: 850, x1: 1300, floor: 900, perch: 700 }], thirsty: [{ x: 1250, floor: 900 }] })],
  ['a cup, a drawer, a tagged pot', base({ butlers2: [{ kind: 'cup', x: 1000, floor: 900 }], tugs: [{ kind: 'drawer', x: 1500, floor: 900 }], tagPots: [{ x: 2000, floor: 900, tag: 'Mr. Pokey' }] })],
  ['the camp', base({ sleepers: [{ x: 1000, floor: 900 }, { x: 1300, floor: 900, note: 'w5_note' }] })],
];
for (const [what, L] of GOOD) test(`laid: ${what}`, () => { lay(L); });
const BAD: Array<[string, DirectLayout, RegExp]> = [
  ['a short cloth', base({ cloths: [{ x0: 800, x1: 900, floor: 900 }] }), /shorter than/],
  ['a cloth over a gap', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }] }, [{ x0: 0, x1: 1000, y: 900, style: S }, { x0: 1060, x1: 4000, y: 900, style: S }]), /no floor/],
  ['a cloth on soft ground', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }] }, [{ x0: 0, x1: 1000, y: 900, style: S }, { x0: 1000, x1: 4000, y: 900, style: S, soft: true } as never]), /soft ground/],
  ['a flag in a cloth', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }], flags: [{ x: 900, floor: 900 }] }), /a flag in it/],
  ['a shelf over a cloth, not said', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }] }, [road, { x0: 820, x1: 1080, y: 500, style: S, thin: 310 } as never]), /low: true/],
  ['low, but he still fits over it', base({ cloths: [{ x0: 800, x1: 1100, floor: 900, low: true }] }, [road, { x0: 820, x1: 1080, y: 500, style: S, thin: 270 } as never]), /still fits/],
  ['two cloths mouth to mouth', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }, { x0: 1200, x1: 1500, floor: 900 }] }), /safe gap/],
  ['a trolley through a cloth', base({ cloths: [{ x0: 800, x1: 1100, floor: 900 }], trolleys: [{ x0: 700, x1: 1300, floor: 900 }] }), /roll through the table|squeeze/],
  ['a butler too high for a sideways screen', base({ butlers2: [{ kind: 'pour', x0: 850, x1: 1150, floor: 900, perch: 620 }] }), /sideways phone/],
  ['a floor where his bough is', base({ butlers2: [{ kind: 'pour', x0: 850, x1: 1150, floor: 900, perch: 700 }] }, [road, deck(780, 1260, 700)]), /no floor there/],
  ['a flag where he pours', base({ butlers2: [{ kind: 'pour', x0: 850, x1: 1150, floor: 900, perch: 700 }], flags: [{ x: 1000, floor: 900 }] }), /where he pours/],
  ['a narrow range', base({ butlers2: [{ kind: 'pour', x0: 850, x1: 900, floor: 900, perch: 700 }] }), /could not be late/],
  ['a flower nobody waters', base({ thirsty: [{ x: 1000, floor: 900 }] }), /nobody could water it/],
  ['a drawer too high for a hop', base({ tugs: [{ kind: 'drawer', x: 1500, floor: 900, up: 130 }] }), /one plain hop/],
  ['a drawer with no room past it', base({ tugs: [{ kind: 'drawer', x: 1500, floor: 900 }] }, [{ x0: 0, x1: 1640, y: 900, style: S }, { x0: 1700, x1: 4000, y: 900, style: S }]), /no floor/],
  ['a flag where the drawer comes out', base({ tugs: [{ kind: 'drawer', x: 1500, floor: 900 }], flags: [{ x: 1580, floor: 900 }] }), /onto him/],
  ['a tug on no cloth', base({ tugs: [{ kind: 'cloth', cloth: 'none' }] }), /does not lay/],
  ['a cup where a butler pours', base({ butlers2: [{ kind: 'pour', x0: 850, x1: 1150, floor: 900, perch: 700 }, { kind: 'cup', x: 1200, floor: 900 }] }), /stand still where/],
  ['a long tag', base({ tagPots: [{ x: 2000, floor: 900, tag: 'Mr. Pokey Sloth Esquire' }] }), /letters/],
  ['a note that is no note', base({ sleepers: [{ x: 1000, floor: 900, note: 'w5_book' }] }), /no note/],
];
for (const [what, L, re] of BAD) test(`refused: ${what}`, () => { assert.throws(() => lay(L), re); });

test('every maker gives the same state twice (ROOM-RESTART)', () => {
  for (const f of [newCloth, () => newPourer(B), newThirsty, newCupper, newTug, newCamp]) assert.deepEqual(f(), f());
});

test('a line of the level may wait on a tug, a cup, a flower or the note; on a name nobody laid it is refused', () => {
  const on = (m: string) => base({ tugs: [{ kind: 'drawer', x: 1500, floor: 900, id: 'top' }], says: [{ x: 1200, text: 'Sorry! Not sorry. Sorry!', on: m }] });
  lay(on('rude:top'));
  assert.throws(() => lay(on('rude:nobody')), /waits on/);
});

test('nobody is held for good: one who hops by the ribbon and never stands still is shown where at 5 s, and on Normal it is out between 10 and 11 (ruled 12-22), on Easy as ever; his hops count, another storey does not, and one she refuses stays refused', () => {
  const g: Tug = { kind: 'drawer', x: 960, y: 900, side: 1 };
  const hops = (o: { easy?: boolean; refuse?: boolean; floor?: number; x?: number } = {}) => {
    let s = newTug(), shown = -1, asked = -1, pulled = -1;
    const floor = o.floor ?? 900, q = { ...g, refuse: o.refuse };
    for (let t = 0; t < 40; t += DT) {
      const feet = floor - 170 * Math.abs(Math.sin(t * Math.PI));
      if (shown < 0 && tugShows(q, s, !!o.easy)) shown = t;
      const r = stepTug(q, s, { x: o.x ?? 840, feet, stood: floor, still: false, easy: !!o.easy, under: false }, DT);
      s = r.s;
      if (r.asked && asked < 0) asked = t;
      if (r.pulled && pulled < 0) pulled = t;
    }
    return { shown, asked, pulled, phase: s.phase };
  };
  const n = hops(), e = hops({ easy: true });
  assert.ok(Math.abs(n.shown - 5) < 0.1 && n.pulled >= 10 && n.pulled <= 11, `Normal: ${JSON.stringify(n)}`);
  assert.ok(e.shown < 0 && Math.abs(e.asked - 4) < 0.1 && e.pulled > 0, `Easy: ${JSON.stringify(e)}`);
  for (const easy of [false, true]) assert.deepEqual([hops({ easy, refuse: true }).asked, hops({ easy, refuse: true }).phase], [-1, 'in'], 'refused');
  assert.equal(hops({ floor: 760 }).asked, -1, 'hopping on the floor above');
  assert.equal(hops({ x: 960 - TUG.near - 10 }).asked, -1, 'not near');
});
