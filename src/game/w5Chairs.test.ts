/**
 * THE POLITE CHAIRS' RULES (ENG-W5C; w5Chairs.ts), pure, and what the maker refuses (lay.ts): each check with its plant (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { ChairsPlay } from './w5ChairsPlay.ts';
import { CHAIR_TOY, chairToyLayout, chairsToyLayout, cushionToyLayout, diningToyLayout, ladderToyLayout } from './direct/chairsHarness.ts';
import { chairGap, CHAIRS, chairParts, LADDER, ladderStop, newStretch, onRoad, stepChairs, watched, type ChairInput, type ChairStretch, type StretchState } from './w5Chairs.ts';
import { PHYS } from './physics.ts';
import { W5_TEACH } from './w5Kit.ts';
import type { Platform, PlayerState } from './types.ts';

const DT = 1 / 30, Y = 900;
const ROW: ChairStretch = { x0: 1000, x1: 2600, y: Y, at: [1100, 1400, 1700] };
type Him = { x: number; vx: number; y: number; facing: -1 | 1; steer: -1 | 0 | 1; grounded: boolean };
const him = (x: number, o: Partial<Him> = {}): Him => ({ x, vx: 0, y: Y, facing: 1, steer: 0, grounded: true, ...o });
const inp = (h: Him, easy = false, held = false, seat = -1): ChairInput => ({ mid: h.x, feet: h.y, vx: h.vx, steer: h.steer, facing: h.facing, grounded: h.grounded, held, seat, easy });
/** run a stretch for `secs` with him as `at` says each frame */
function run(row: ChairStretch, secs: number, at: (t: number, st: StretchState) => Him, easy = false, each?: (a: StretchState, b: StretchState, h: Him, ev: ReturnType<typeof stepChairs>['ev']) => void, st = newStretch(row)): StretchState {
  for (let i = 0; i < secs / DT; i++) {
    const h = at(i * DT, st), r = stepChairs(row, st, inp(h, easy), DT);
    each?.(st, r.st, h, r.ev);
    st = r.st;
  }
  return st;
}
const hops = (a: StretchState, b: StretchState) => b.chairs.map((c, i) => c.phase === 'hop' && (a.chairs[i].phase !== 'hop' || c.t < a.chairs[i].t));

test("the lead's words, verbatim", () => {
  assert.equal(W5_TEACH.follow, 'It moved! Look at it and it stops.');
  assert.equal(W5_TEACH.back, "The wooden back is safe. The seat isn't.");
});

test('a child who walks right through without stopping is never followed, let alone caught: at a run, a stroll and a dawdle just over the line, both settings', () => {
  for (const easy of [false, true]) for (const v of [PHYS.maxRun, 200, CHAIRS.dawdleV + 5]) {
    let bows = 0;
    const st = run(ROW, 2200 / v, (t) => him(700 + v * t, { vx: v, steer: 1 }), easy, (a, b) => { bows += b.chairs.filter((c, i) => c.bow > a.chairs[i].bow).length; });
    assert.ok(st.chairs.every((c) => c.phase === 'beside') && !st.caught, `${v} px/s: ${st.chairs.map((c) => c.phase)}`);
    assert.equal(bows, 3, 'each bowed once as he passed');
  }
  // planted: a dawdle slower than the line wakes one
  assert.ok(run(ROW, 20, (t) => him(700 + 80 * t, { vx: 80, steer: 1 })).chairs.some(onRoad), 'planted: at 80 px/s they come');
});

test('one slow beat: every chair hops only on it, together; at most a hop a beat (Easy: one in two); always far slower than his run', () => {
  for (const easy of [false, true]) {
    const at: number[] = [];
    run(ROW, 40, () => him(1950), easy, (a, b) => hops(a, b).forEach((h, i) => { if (h) at.push(b.t, i); }));
    assert.ok(at.length > 12, 'they came');
    const every = CHAIRS.beat * CHAIRS.every[easy ? 'easy' : 'normal'];
    for (let i = 0; i < at.length; i += 2) assert.ok((at[i] + 1e-6) % every < DT + 2e-6, `a hop at ${at[i].toFixed(2)} is off the beat`);
    for (let k = 0; k < 3; k++) { const mine = at.filter((_, i) => i % 2 === 0 && at[i + 1] === k); for (let i = 1; i < mine.length; i++) assert.ok(mine[i] - mine[i - 1] > every - DT * 1.5, 'one hop a beat'); }
  }
  assert.ok(CHAIRS.farHop / CHAIRS.beat < PHYS.maxRun / 3);
});

test('looked at, it freezes: in the air it comes down first, then not a pixel till he looks away, and then only after its moment (longer on Easy)', () => {
  for (const easy of [false, true]) {
    let turned = -1;
    let st = newStretch(ROW);
    // (till one is in mid-hop toward him)
    for (let i = 0; i < 30 * 60 && !(st.chairs.some((c) => c.hop === 'creep' && c.phase === 'hop' && c.t > 0.1)); i++) st = stepChairs(ROW, st, inp(him(1950), easy), DT).st;
    const k = st.chairs.findIndex((c) => c.phase === 'hop');
    assert.ok(k >= 0);
    st = run(ROW, CHAIRS.hopT + DT * 2, () => him(1950, { facing: -1 }), easy, undefined, st);
    assert.equal(st.chairs[k].phase, 'stand', 'down');
    assert.ok(st.chairs[k].pose > 0, 'in a silly pose');
    const x = st.chairs.map((c) => c.x);
    st = run(ROW, 10, () => him(1950, { facing: -1 }), easy, undefined, st);
    assert.deepEqual(st.chairs.map((c) => c.x), x, 'furniture for 10 s');
    run(ROW, 8, () => him(1950), easy, (a, b) => { if (turned < 0 && hops(a, b).some(Boolean)) turned = b.t - st.t; }, st);
    assert.ok(turned >= CHAIRS.after[easy ? 'easy' : 'normal'], `${turned.toFixed(2)} s after he looked away`);
  }
  assert.ok(CHAIRS.after.easy > CHAIRS.after.normal * 2);
  assert.equal(watched(ROW, { x: 1100 }, { mid: 1500, feet: Y, facing: 1 }), false, 'behind his back');
});

/** a wanderer: runs, stops, turns and hops by his seed; every frame's faults */
function wander(row: ChairStretch, seed: number, easy: boolean, secs = 60, plant?: (a: StretchState) => void): string[] {
  const bad: string[] = [];
  let r = seed * 7919 + 13, next = 0, h = him(row.x0 + 100 + (seed * 137) % (row.x1 - row.x0 - 200)), vy = 0;
  const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const what = { steer: 0 as -1 | 0 | 1 };
  let caught = 0;
  run(row, secs, (t) => {
    if (t >= next) {
      next = t + 0.3 + rnd() * 4;
      const q = rnd();
      what.steer = q < 0.45 ? 0 : q < 0.75 ? 1 : -1;
      if (h.grounded && rnd() < 0.3) { vy = -640; h = { ...h, grounded: false }; }
      if (what.steer === 0 && rnd() < 0.4) h = { ...h, facing: -h.facing as -1 | 1 };
    }
    const vx = what.steer * 285;
    if (h.x < row.x0 - 60) what.steer = 1; else if (h.x > row.x1 + 60) what.steer = -1;
    if (!h.grounded) vy += (vy < 0 ? 1900 : 2500) * DT;
    const y = h.grounded ? Y : Math.min(Y, h.y + vy * DT);
    h = { x: h.x + vx * DT, vx, y, facing: (what.steer || h.facing) as -1 | 1, steer: what.steer, grounded: h.grounded || (y >= Y && vy > 0) };
    return h;
  }, easy, (a, b, p, ev) => {
    plant?.(b);
    if (ev.seated >= 0) caught++;
    b.chairs.forEach((c, i) => {
      const o = a.chairs[i], dx = c.x - o.x;
      if (c.x - CHAIRS.w / 2 < row.x0 - 0.5 || c.x + CHAIRS.w / 2 > row.x1 + 0.5) bad.push('left its stretch');
      for (const k of b.chairs.slice(i + 1)) if (onRoad(c) && onRoad(k) && Math.abs(k.x - c.x) < CHAIRS.w) bad.push('two overlap');
      const toward = dx !== 0 && (p.x - o.x) * dx > 0;
      if (toward && c.hop !== 'seat' && c.hop !== 'out' && c.hop !== 'sorry' && chairGap(c.x, p.x) < 1.9 && chairGap(c.x, p.x) < chairGap(o.x, p.x)) bad.push('pushed him');
      // (a seat's slide called off, and the hop back beside the path, are not solid: nothing to land on)
      if (toward && !p.grounded && Math.abs(p.x - o.x) < CHAIRS.air && o.phase === 'hop' && c.hop !== 'sorry' && c.hop !== 'seat') bad.push('moved under a landing');
      if (hops([a, b][0], b)[i] && c.hop === 'creep') {
        const d = Math.sign(c.to - c.from), other = b.chairs.find((k, j) => j !== i && onRoad(k) && (k.x - p.x) * d > 0 && chairGap(k.x, p.x) < CHAIRS.pocket);
        if (other && (p.x - c.from) * d > 0 && chairGap(c.to, p.x) < CHAIRS.pocket - 0.5) bad.push('shut him in');
      }
    });
  });
  if (caught > 1) bad.push(`caught ${caught} times`);
  return [...new Set(bad)];
}
test('400 wanderers (200 seeds, both settings, a minute each): never pushed, never landed under, never shut in from both sides, never two on one spot, never off the stretch, caught at most once', () => {
  for (let seed = 1; seed <= 200; seed++) for (const easy of [false, true]) assert.deepEqual(wander(ROW, seed, easy), [], `seed ${seed} ${easy}`);
});
test('planted: the pocket rule out, two shut him in; the once-a-stretch rule out, he is caught again (RED)', () => {
  const C = CHAIRS as { pocket: number };
  const pocket = C.pocket;
  let shut = 0, again = 0;
  try {
    C.pocket = -1e9;
    // (judged by the real number: a chair 60 px off on his other side, one coming up behind)
    const row: ChairStretch = { ...ROW, at: [1200, 1700], lane: 'left' };
    run(row, 20, () => him(1560), false, (_a, b) => { if (b.chairs.every((c) => chairGap(c.x, 1560) < 150)) shut++; });
  } finally {
    C.pocket = pocket;
  }
  const row: ChairStretch = { ...ROW, at: [1200, 1700], lane: 'left' };
  let real = 0;
  run(row, 20, () => him(1560), false, (_a, b) => { if (b.chairs.every((c) => chairGap(c.x, 1560) < 150)) real++; });
  assert.ok(shut > 0, 'planted: shut in');
  assert.equal(real, 0, 'as it is: never');
  for (let seed = 1; seed <= 20; seed++) if (wander(ROW, seed, false, 60, (st) => { st.caught = false; }).some((q) => q.startsWith('caught'))) again++;
  assert.ok(again > 0, 'planted: caught again');
});

test('ROOM RESTART: newStretch twice is the same; a restart in the middle of a hop equals a fresh start, frame by frame, for 10 s', () => {
  assert.deepEqual(newStretch(ROW), newStretch(ROW));
  const mk = () => {
    const row: ChairStretch = { ...ROW, ids: ROW.at.map((_, i) => ({ seat: 10 + i * 2, back: 11 + i * 2 })) };
    const plats = row.ids!.flatMap((q) => [q.seat, q.back]).map((id) => ({ id, x: 0, y: 0, width: 1, height: 400, type: 'solid' }) as Platform);
    return { play: new ChairsPlay({ followers: [row] }, plats), plats };
  };
  const p = { x: 2100, y: Y, vx: 0, vy: 0, facing: 1, grounded: true, climbing: false } as unknown as PlayerState;
  const host = { t: 0, player: p, steer: 0 as const, tip() {}, sfx() {} };
  const box = { x0: 0, x1: 5000, y0: 0, y1: 2000 };
  const used = mk(), fresh = mk();
  fresh.play.restartRoom(box);
  let n = 0;
  while (!(used.play.view[0].st.chairs.some((c) => c.phase === 'hop' && c.t > 0.15 && c.hop === 'creep')) && n++ < 1000) used.play.step(DT, host, false);
  assert.ok(n < 1000, 'in the middle of a hop');
  Object.assign(p, { x: 2100, y: Y });
  // planted: with no restart they are not the same
  assert.notDeepEqual(used.play.view[0].st, fresh.play.view[0].st);
  used.play.restartRoom({ x0: 0, x1: 900, y0: 0, y1: 2000 });
  assert.notDeepEqual(used.play.view[0].st, fresh.play.view[0].st, 'a stretch outside the box is let be');
  used.play.restartRoom(box);
  for (let i = 0; i < 300; i++) {
    assert.deepEqual(used.play.view[0].st, fresh.play.view[0].st, `frame ${i}`);
    assert.deepEqual(used.plats, fresh.plats, `platforms, frame ${i}`);
    used.play.step(DT, host, false);
    Object.assign(p, { x: 2100, y: Y });
    fresh.play.step(DT, host, false);
    Object.assign(p, { x: 2100, y: Y });
  }
});

// ───────────────────────────── what the maker refuses ─────────────────────────────

const lay = (L: DirectLayout, s: Setting = 'normal') => layDirect(threadFixtureLevel(CHAIR_TOY), L, s);
const with1 = (over: Partial<NonNullable<Beat['chairs']>[number]>, more: Partial<Beat> = {}): DirectLayout => {
  const L = chairToyLayout('normal'), b = L.beats[0];
  return { ...L, beats: [{ ...b, chairs: [{ ...b.chairs![0], ...over }], ...more }, ...L.beats.slice(1)] };
};
test('the five toys lay, both settings', () => {
  for (const s of ['normal', 'easy'] as const) for (const f of [chairToyLayout, chairsToyLayout, diningToyLayout, cushionToyLayout, (q: Setting) => ladderToyLayout(q)]) assert.doesNotThrow(() => lay(f(s), s));
});
for (const [what, L, re] of [
  ['a gap under a stretch', with1({}, { floors: [{ x0: 0, x1: 1500, y: Y }, { x0: 1600, x1: 2300, y: Y }] }), /a gap or an edge/],
  ['no bark past its end', with1({ x1: 2250 }, { floors: [{ x0: 0, x1: 2300, y: Y }, ], }), /./],
  ['soft ground on it', with1({}, { floors: [{ x0: 0, x1: 1500, y: Y }, { x0: 1500, x1: 2300, y: Y, soft: true }] }), /soft ground/],
  ['a chair outside its stretch', with1({ at: [910] }), /outside its stretch/],
  ['two chairs on one spot', with1({ at: [1100, 1150] }), /too close/],
  ['no chair', with1({ at: [] }), /no chair/],
  ['a still chair with a card', with1({ still: true, card: 'No.' }), /still chairs/],
  ['a flag on it', with1({}, { flags: [{ x: 1500, floor: Y }] }), /flag at 1500/],
  ['a ledge low over it', with1({}, { floors: [{ x0: 0, x1: 2300, y: Y }, { x0: 1300, x1: 1500, y: Y - 150, thin: 24 }] }), /low over it/],
  ['a prop on it', with1({}, { props: [{ kind: 'pot', x: 1500, floor: Y }] }), /stands on it/],
] as const) test(`refused: ${what}`, () => { if (what === 'no bark past its end') { const q = with1({ x1: 2250 }); q.beats[1] = { ...q.beats[1], floors: [{ x0: 2300, x1: 3700, y: Y - 80 }], chairs: [], flags: [] }; assert.throws(() => lay(q), /polite chairs/); return; } assert.throws(() => lay(L), re); });
test('refused: a ladder ledge outside the flown heights, per setting; no face; a dining seat between nothing; a third height with no step; a cushion over a pond with no flag', () => {
  const [lo, hi] = LADDER.ledge.normal;
  for (const up of [lo - 1, hi + 1, 170]) assert.throws(() => lay(ladderToyLayout('normal', up)), /its ledge is/);
  for (const up of [220, LADDER.ledge.easy[1] + 1]) assert.throws(() => lay(ladderToyLayout('easy', up), 'easy'), /its ledge is/);
  const L = ladderToyLayout('normal');
  L.beats[0].chairs![0].ladder!.x += 40;
  assert.throws(() => lay(L), /no ledge with a solid face/);
  const D = diningToyLayout('normal'), d = D.beats[0].dining!;
  assert.throws(() => lay({ ...D, beats: [{ ...D.beats[0], petals: [], dining: d.filter((q, i) => !(q.kind === 'back' && i === d.findIndex((k) => k.kind === 'back'))) }, D.beats[1]] }), /not between two wooden backs/);
  assert.throws(() => lay({ ...D, beats: [{ ...D.beats[0], petals: [], dining: [{ kind: 'back', x: 1000, floor: Y, tier: 3 }] }, D.beats[1]] }), /third height/);
  const C = cushionToyLayout('normal');
  assert.throws(() => lay({ ...C, beats: C.beats.map((b) => (b.name.startsWith('C') ? { ...b, flags: [] } : b)) }), /no teaching pool/);
});
test("a cushion is the engine's bouncy platform and never soft; its look is its own", () => {
  const st = lay(cushionToyLayout('normal'));
  const c = st.platforms.filter((q) => q.type === 'bouncy');
  assert.equal(c.length, 2);
  assert.ok(c.every((q) => !q.soft && q.art === 'kit'));
});
test('the ladder stop: the back a step from the ledge, him never pinned between', () => {
  const s: ChairStretch = { x0: 900, x1: 1936, y: 1100, at: [1100], ladder: { x: 2000, y: 880 } };
  const { back, seat } = chairParts(s, { x: ladderStop(s), face: 1 });
  assert.equal(2000 - seat.x1, LADDER.clear);
  assert.ok(LADDER.clear > CHAIRS.half * 2 + 20 && 2000 - back.x1 < 130);
});
