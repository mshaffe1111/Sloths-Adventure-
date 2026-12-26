/**
 * THE GOLEM'S HALLS (7-9; hall.ts, pieces/hallPiece.ts): the rule against the gray page's own, for every place the pieces of halls 3, 6 and 8 can be in (hall.book.json, written by
 * design/v2/w7-halls-page/game.js at b87c687f1); and HALL 3 on the real engine: what a good hand does, and hands that try anything. The three never hold him, never stand over nothing,
 * never get lost, and he is out from wherever any thumb left them.
 */
import { hallRests } from './hallView.ts';
import { holdsThem } from './hallArt.ts';
import { StruggleWatch } from './dotGuideWatch.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { BROW, breathOf, gripAt, levelAt, PARTS } from './brow.ts';
import { setIntroCardUp } from './introCard.ts';
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameEngine } from './engine.ts';
import { chairToy } from './direct/chairsToy.ts';
import { HALL1, HALL1_TOY, hall1ToyLayout, HALL2, HALL2_TOY, hall2ToyLayout, HALL4, HALL4_TOY, hall4ToyLayout, LEVEL_79_TOY, hallsToyLayout, HALL3, HALL3_TOY, hall3ToyLayout, HALL6, HALL6_TOY, hall6ToyLayout, HALL7, HALL7_TOY, hall7ToyLayout, HALL8, HALL8_TOY, hall8ToyLayout, PLACE } from './direct/hallHarness.ts';
import { shaft } from './hallPalm.ts';
import { HALL, colAt, eyesOf, newHall, placeKey, stepHall, hallFaults, hisPiece, hisWay, hopOf, left, walkRun, wayAt, wayOut, wide, would, type HallLaid, type HallRow, type HallRun, type Piece } from './hall.ts';
import type { HallPiece } from './pieces/hallPiece.ts';
import type { RealPlay } from './realPlay.ts';

const ROWS: Record<string, HallRow> = {
  3: HALL3,
  6: HALL6,
  7: HALL7,
  8: HALL8,
};
const piece = (id: number, c: number, g: number): Piece => ({ id, c, g, y: 0, n: 0, t: 0, need: 0.35, armed: true, hold: null, glow: 9, reach: 0, grab: [0, 0], up: [0, 0, 0, 0], legs: [0, 0, 0, 0], stir: 0 });

test("the rule is the gray page's, for every piece in every place halls 3, 6 and 8 can be in: which way, who goes along, and every hand", () => {
  const book = JSON.parse(readFileSync(new URL('./hall.book.json', import.meta.url), 'utf8')) as Record<string, Array<[string, number, number, string, string, string]>>;
  let n = 0;
  for (const [k, list] of Object.entries(book)) for (const [place, c, g, kind, along, hands] of list) {
    const ps = place.split('|').flatMap((a, col) => [...a].map((f) => piece(0, col, Number(f)))), w = would(ROWS[k], ps, ps.find((q) => q.c === c && q.g === g)!);
    assert.deepEqual([w.kind, w.ps.map((q) => q.g).join(''), w.hs.map((h) => h.map(Number).join('')).join('|')], [kind, along, hands], `hall ${k}, ${place}, column ${c}, floor ${g}`);
    n++;
  }
  assert.equal(n, 722);
});

test("the next piece is DIRECT-54's, from every place in his table: which one, up or down, how many rides are left, and that he can walk to it", () => {
  const book = JSON.parse(readFileSync(new URL('./hall.next.json', import.meta.url), 'utf8')) as Record<string, Record<string, [string, number, string, number] | null>>;
  let n = 0;
  for (const [k, list] of Object.entries(book)) for (const [key, want] of Object.entries(list)) {
    const [, places, g, at] = /^(.*) floor (\d) at (\d)$/.exec(key)!, r = ROWS[k], ps = places.split('|').flatMap((a, c) => a.split(',').filter(Boolean).map((f) => piece(0, c, Number(f))));
    const o = wayOut(r, ps, Number(g), Number(at) * (HALL.piece + HALL.ledge) + HALL.ledge / 2)!, q = ps.find((u) => u.c === o.next && u.g === Number(g));
    assert.deepEqual(q ? ['ABC'[q.c], q.g, would(r, ps, q).kind, o.rides] : null, want, `hall ${k}, ${key}`);
    if (q) { const [a, b] = walkRun(r, ps, q.g, Number(at) * (HALL.piece + HALL.ledge) + HALL.ledge / 2); assert.ok(q.c >= a && q.c < b, `hall ${k}, ${key}: he can't walk to it`); }
    n++;
  }
  assert.equal(n, 61);
});

interface Toy { sim: RealPlay; h: HallPiece; readonly r: HallLaid; s: () => HallRun; x: () => number; y: () => number }
const TOYS = { 0: [LEVEL_79_TOY, hallsToyLayout, HALL1], 1: [HALL1_TOY, hall1ToyLayout, HALL1], 2: [HALL2_TOY, hall2ToyLayout, HALL2], 4: [HALL4_TOY, hall4ToyLayout, HALL4], 3: [HALL3_TOY, hall3ToyLayout, HALL3], 6: [HALL6_TOY, hall6ToyLayout, HALL6], 7: [HALL7_TOY, hall7ToyLayout, HALL7], 8: [HALL8_TOY, hall8ToyLayout, HALL8] } as const;
function toy(setting: 'normal' | 'easy' = 'normal', hall: keyof typeof TOYS = 3): Toy {
  const [id, lay] = TOYS[hall], sim = chairToy(id, lay, setting), h = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'hall') as unknown as HallPiece;
  return { sim, h, get r() { return h.rows[h.now]; }, s: () => h.runs[h.now], x: () => sim.p.x - h.rows[h.now].x, y: () => sim.p.y - h.rows[h.now].y };
}
const isOut = (t: Toy) => (t.sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
/** a hand that knows: on to the next piece with the three behind him, stand, hop if it lies still; then out */
function good(t: Toy): Record<string, boolean> {
  const s = t.s(), x = t.x(), p = t.sim.p;
  if (!p.grounded) return { jump: true };
  if (s.ride || t.h.palms.lifts) return {};
  // (down on a lower floor by himself: on to the hand under the hole he came through, and still)
  if (t.h.palms.alone(s)) {
    const f = t.h.palms.f, q = t.h.palms.list.find((o) => o.ph === 'lies' && o.from === f);
    assert.ok(q, `no hand for him on floor ${f}, x ${x.toFixed(0)}`);
    const [a, b] = shaft(t.r, q.c), to = (a + b) / 2, d = Math.sign(to - x);
    if (Math.abs(to - x) < 12) return {};
    return { right: d > 0, left: d < 0, ...(colAt(t.r, x + d * 26) !== q.c && wayAt(t.r, { ...s, g: f }, x + d * 26) === null ? { press: true, jump: true } : {}) };
  }
  const go = (to: number) => ({ right: x < to - 4, left: x > to + 4 }), out = wayOut(t.r, s.pieces, s.g, x), k = out?.next ?? null, [a, b] = walkRun(t.r, s.pieces, s.g, x);
  // (over a hole from them: back to them, through it if need be)
  const them = s.three[0].x, [c, d] = walkRun(t.r, s.pieces, s.g, them);
  if (c !== a || d !== b) return go(them);
  assert.ok(out, 'no way out from here');
  // (up the stair behind the wall, while somebody is left up there to ride)
  if (t.r.stair && s.g === t.r.floors - 1 && out.rides) return { right: true };
  if (k === null) return t.r.out[0] < 0 ? { left: true } : { right: true };
  const on = hisPiece(t.r, s, x);
  const to = left(k) + 95 + (them < left(k) + 95 ? 12 : -12);
  if (on?.c === k && Math.abs(x - to) <= 8 && Math.abs(p.vx) < 20) return s.three.every((q) => colAt(t.r, q.x) === k && !q.goes) && (!on.armed || s.first === k) ? { press: true, jump: true } : {};
  return go(to);
}
const cycle = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
/** any thumb: a push either way or none, held a while; hops, one or two, short or held; a pull down */
function anyThumb(roll: () => number) {
  let n = 0, pad: Record<string, boolean> = {}, press = 0, hold = 0;
  return (): Record<string, boolean> => {
    if (n-- <= 0) { const z = roll(); pad = z < 0.36 ? { right: true } : z < 0.66 ? { left: true } : z < 0.95 ? {} : { down: true }; n = Math.floor(2 + roll() * roll() * 70); if (roll() < 0.45) press = 1 + Math.floor(roll() * 12); }
    const now = press > 0 && --press === 0;
    if (now) { hold = Math.floor(roll() * 14); if (roll() < 0.3) press = 4 + Math.floor(roll() * 10); }
    return { ...pad, press: now, jump: hold-- > 0 };
  };
}
/** what must hold on every step, whatever he does */
function watch(t: Toy, note: string) {
  const hp = t.sim.p.hp, was = t.s().three.map((q) => q.x);
  let first = true, stoodWas = false, hx = t.x(), gone = 0, fresh = 0, down = 0;
  let now = -1, ways = 0;
  return () => {
    const r = t.r, W = wide(r), door = (d: -1 | 1, g: number) => Math.max(r.stair === d ? 130 : 0, r.in[0] === d && r.in[1] === g ? r.pass[0] : 0, r.out[0] === d && r.out[1] === g ? r.pass[1] : 0);
    // (through a door, or up the stair: they come out of it anew)
    const went = t.h.log.filter((q) => q.what === 'door' || q.what === 'stair').length;
    if (t.h.now !== now || went !== ways) { now = t.h.now; ways = went; fresh = 30; }
    if (fresh > 0) { fresh--; first = true; }
    const s = t.s(), at = `${note}, ${t.sim.t.toFixed(2)} s`, p = t.sim.p;
    assert.ok(p.hp === hp, `${at}: he lost a heart`);
    assert.ok(t.h.petals.filter((q) => !q.got && q.t > 0).length <= 6, `${at}: more than six petals to see`);
    const stands = !s.ride && Math.abs(p.vx) < 20 && hisPiece(r, s, p.x - r.x) !== null, stood = stands || stoodWas;
    stoodWas = stands;
    s.three.forEach((q, i) => {
      assert.ok(wayAt(r, s, q.x) !== null, `${at}: sentry ${i} stands over nothing at ${q.x.toFixed(0)}`);
      assert.ok(q.x > -door(-1, s.g) && q.x < W + door(1, s.g), `${at}: sentry ${i} is in a wall at ${q.x.toFixed(0)}`);
      // (they walk; they run only the last of the way to him who stands on a piece: the lead, 9:50 PM)
      const runs = stood && Math.abs(q.x - (p.x - r.x)) < HALL.run.last + 3 * HALL.gap + 20;
      if (!first) assert.ok(Math.abs(q.x - was[i]) <= (runs ? HALL.run.pace : HALL.march) / 30 + 0.01, `${at}: sentry ${i} jumped from ${was[i]} to ${q.x}, he at ${(p.x - r.x).toFixed(0)}, ${p.vx.toFixed(0)}, ${!!s.ride}`);
      if (s.ride) assert.equal(colAt(r, q.x), s.ride.q.c, `${at}: sentry ${i} is off the piece that rides`);
      was[i] = q.x;
    });
    first = false;
    const way = hisWay(r, s, t.x());
    const alone = t.h.palms.alone(s) || t.h.palms.list.some((q) => q.ph === 'lifts' || q.ph === 'top'), falls = alone || way === null || (!s.ride && (t.y() > way + 24 || (!p.grounded && t.y() > way && wayAt(r, s, t.x()) === null)));
    // (a hop pressed as he comes down leaves the floor in the step he touches it)
    gone = falls && !p.grounded && !(p.vy < -600 && Math.abs(t.y() - Math.round(t.y() / HALL.floor) * HALL.floor) < 1) ? gone + 1 : 0;
    // (down through a hole: he stands on the floor he sees there, or on the hand that lifts him; into the dark under the lowest: back beside them in a moment. Two hops over one and the fall last under 2.5 s)
    down = falls && p.grounded && alone ? down + 1 : 0;
    if (down > 1) assert.ok(Math.abs(t.y() - t.h.palms.f * HALL.floor) < 8 || t.h.palms.list.some((q) => Math.abs(q.y - t.y()) < 10 || (q.ph === 'lifts' && Math.abs(q.to * HALL.floor - t.y()) < 1)), `${at}: he stands on nothing we know, at ${t.x().toFixed(0)}, ${t.y().toFixed(0)}, floor ${t.h.palms.f}`);
    assert.ok(gone < 75, `${at}: he is off their floor for ${(gone / 30).toFixed(1)} s, at ${t.x().toFixed(0)}, ${t.y().toFixed(0)}`);
    const all = s.three.map((q) => String(walkRun(r, s.pieces, s.g, q.x)));
    assert.ok(new Set(all).size === 1, `${at}: a hole parts the three, ${all}`);
    if (falls) { hx = t.x(); return; }
    if (p.grounded) assert.ok(Math.abs(t.y() - way) < 8, `${at}: he stands at ${t.y().toFixed(0)}, their floor is at ${way.toFixed(0)}, x ${t.x().toFixed(0)}`);
    assert.ok(t.y() < way + 8, `${at}: he is under their floor, ${t.y().toFixed(0)}`);
    // (brought in from its very end in a few steps)
    if (s.ride && (s.ride.ph === 'feel' || s.ride.ph === 'home' || s.ride.t > 0.2)) assert.ok(t.x() >= left(s.ride.q.c) + HALL.rim - 0.01 && t.x() <= left(s.ride.q.c) + HALL.piece - HALL.rim + 0.01, `${at}: he is off the piece that rides, at ${t.x().toFixed(0)}`);
    // (the engine's own landing help between two flush floors is up to 21 px in a step; nothing of the hall's moves him then)
    if (!s.ride && !fresh && !t.h.log.slice(-3).some((q) => q.what === 'missed' && t.sim.t - q.t < 0.1)) assert.ok(Math.abs(t.x() - hx) <= 24, `${at}: he was moved from ${hx.toFixed(0)} to ${t.x().toFixed(0)}`);
    hx = t.x();
  };
}

for (const setting of ['normal', 'easy'] as const) test(`${setting}: he walks on, stands, and all four ride up; out over the way in; to and fro on the way gets all four petals`, () => {
  const t = toy(setting), see = watch(t, setting);
  let stood = 0, up = -1;
  while (!isOut(t) && t.sim.t < 30) {
    const s = t.s(), pad = good(t);
    if (!s.ride && s.g === 1 && t.x() >= 322) stood += 1 / 30;
    if (s.ride && up < 0) up = t.sim.t;
    t.sim.frame(s.ride ? chase(t) : pad); see();
  }
  assert.ok(isOut(t) && t.sim.t < 12, `${t.sim.t}`);
  assert.deepEqual(t.s().rides.map((q) => q.kind), ['up']);
  assert.equal(t.h.caught, 4);
  assert.ok(stood < 2.4, `he waited ${stood.toFixed(1)} s for them on the piece`);
  // (in a chain the four gave 700, and a whole level of them 34,800 points: the lead, 10:16 PM)
  assert.equal((t.sim.e as unknown as { runScore: number }).runScore, 400, 'a petal of the slalom counts plain');
});

test('up there he hops: down with them, no hand, back up; they look down, then at him; nothing is lost, and the way out is as it was', () => {
  const t = toy(), see = watch(t, 'again'), looks: string[] = [];
  let hopped = -1;
  while (!isOut(t) && t.sim.t < 40) {
    const s = t.s(), top = s.g === 0 && !s.ride && s.rides.length === 1;
    if (top && hopped < 0) hopped = t.sim.t;
    t.sim.frame(top || s.ride ? { press: top && t.sim.t === hopped } : good(t)); see();
    const l = s.three.map((q) => q.look).join('');
    if (l !== looks[looks.length - 1]) looks.push(l);
  }
  assert.ok(isOut(t));
  assert.deepEqual(t.s().rides.map((q) => q.kind), ['up', 'back']);
  assert.deepEqual(looks.slice(0, 4), ['000', '111', '222', '000']);
});

test('wherever he stops on the piece, it goes: where there is no room behind him, those without go round behind him to his other side', () => {
  const waits: string[] = [];
  let round = 0, longest = 0;
  for (const setting of ['normal', 'easy'] as const) for (let to = 226; to <= 432; to += 5) {
    const t = toy(setting), see = watch(t, `stops at ${to}`);
    while (t.x() < to && t.sim.t < 5) { t.sim.frame({ right: true }); see(); }
    while (Math.abs(t.sim.p.vx) > 1) { t.sim.frame({}); see(); }
    const at = t.x(), from = t.sim.t, already = !!t.s().ride, side = () => t.s().three.filter((q) => q.x > t.x()).length;
    while (t.sim.t < from + 10 && !t.s().ride) { t.sim.frame({}); see(); }
    assert.ok(t.s().ride, `${setting}: he stands ${(at - left(1)).toFixed(0)} px in, the three at ${t.s().three.map((q) => q.x.toFixed(0))}`);
    if (side()) round++;
    // (only those for whom there is no room go round)
    const inn = at - left(1), fit = inn - 13 >= 66 ? 3 : Math.max(0, Math.floor((inn - 5) / HALL.gap));
    if (!already && inn > 0 && inn < HALL.piece - 40) assert.equal(side(), 3 - fit, `${inn.toFixed(0)} px in`);
    // (nobody is still behind him as it goes: each has his own place)
    const xs = t.s().three.map((q) => q.x).sort((a, b) => a - b);
    assert.ok(already || xs.every((x, i) => (!i || x - xs[i - 1] > 15) && Math.abs(x - at) > 15), `${setting}, ${(at - left(1)).toFixed(0)} px in: he at ${at.toFixed(0)}, they at ${xs.map((x) => x.toFixed(0))}`);
    longest = Math.max(longest, t.sim.t - from);
    if (to % 25 === 1) waits.push(`${(at - left(1)).toFixed(0)} px in: ${(t.sim.t - from).toFixed(1)} s, ${side()} round`);
  }
  console.log(`  ${waits.join('; ')}`);
  assert.ok(round > 10, `${round}`);
  assert.ok(longest < 5, `${longest}`);
});

test('no pixel where a piece never goes: in every hall, on the first piece he comes to, wherever he stands (ENG-BOTS2 found four, 65 to 68 px in)', () => {
  const by = Number(process.env.HALL_PX ?? 1);
  let most = 0, n = 0;
  for (const hall of [3, 4, 6, 7, 8] as const) {
    const first = toy('normal', hall), r = first.r, d = -r.in[0], g = r.in[1], cs = r.cols.map((a, c) => (a.includes(g) ? c : -1)).filter((c) => c >= 0).sort((a, b) => (a - b) * d), c = cs[0];
    for (let o = 4; o <= HALL.piece - 4; o += by) {
      const t = toy('normal', hall), to = d > 0 ? left(c) + o : left(c) + HALL.piece - o;
      while ((to - t.x()) * d > 24 && t.sim.t < 8) t.sim.frame({ right: d > 0, left: d < 0 });
      while (Math.abs(t.sim.p.vx) > 1) t.sim.frame({});
      t.sim.p.x += to - t.x();
      const from = t.sim.t;
      while (!t.s().ride && t.sim.t - from < 9) t.sim.frame({});
      assert.ok(t.s().ride, `hall ${hall}: he stands ${o} px in and nothing goes; the three at ${t.s().three.map((q) => q.x.toFixed(0))}, the piece from ${left(c)}`);
      most = Math.max(most, t.sim.t - from); n++;
    }
  }
  console.log(`  ${n} places, the longest till it goes ${most.toFixed(1)} s`);
  assert.ok(most < 6, `${most}`);
});

test('and no pixel of any piece, in any place a hall can come to: he walks on to it from the left and from the right, stands, and it goes, right or wrong', () => {
  const dt = 1 / 30, by = Number(process.env.HALL_PX ?? 1);
  let stands = 0, places = 0, most = 0;
  for (const [hall, row] of [[1, HALL1], [2, HALL2], [3, HALL3], [4, HALL4], [6, HALL6], [7, HALL7], [8, HALL8]] as const) {
    let r: HallRow = row;
    const s0 = newHall(r, r.in[0] < 0 ? -60 : wide(r) + 60), seen = new Set<string>(), todo: Array<{ at: Array<[number, number]>; g: number; x: number }> = [{ at: s0.pieces.map((q) => [q.c, q.g]), g: r.in[1], x: r.in[0] < 0 ? 5 : wide(r) - 5 }];
    for (let i = 0; i < todo.length; i++) {
      const { at, g, x: x0 } = todo[i];
      // (a floor that shuts where a piece went down from it)
      if (row.lid) r = { ...row, solid: [...row.solid, ...s0.pieces.filter((q, k) => at[k][1] !== q.g).map((q) => [q.c, q.g] as const)] };
      const ps = s0.pieces.map((q, k) => ({ ...q, c: at[k][0], g: at[k][1] })), [a, b] = walkRun(r, ps, g, x0), key = `${placeKey(ps, g)} ${a}`;
      if (seen.has(key)) continue;
      seen.add(key); places++;
      for (const q of ps) if (q.g === g && q.c >= a && q.c < b) {
        const w = would(r, ps, q), go = w.kind === 'down' ? 1 : w.kind === 'up' ? -1 : 0;
        if (go) todo.push({ at: ps.map((o) => [o.c, w.ps.some((u) => u.id === o.id) ? o.g + go : o.g]), g: g + go, x: left(q.c) + HALL.piece / 2 });
        // (he slows down as he stops, as he does: with a dead stop every one of the three found his place to the pixel, and the fault was not to be seen)
        for (const side of [-1, 1] as const) for (let o = 3; o <= HALL.piece - 3; o += by) {
          const s = newHall(r, x0), to = left(q.c) + o, far = side < 0 ? (q.c > a ? left(q.c) - 100 : left(q.c) + 6) : q.c < b - 1 ? left(q.c) + HALL.piece + 100 : left(q.c) + HALL.piece - 6;
          s.g = g; s.met = Infinity; s.first = null; let x = far;
          s.pieces.forEach((u, k) => { u.c = at[k][0]; u.g = at[k][1]; u.y = 0; });
          s.three.forEach((z, k) => { z.x = Math.max(left(a) - 10, Math.min(left(b - 1) + HALL.piece + 10, far + side * 32 * (k + 1))); z.wait = 0; });
          while (!s.ride && s.t < 9) { const m = to - x, moves = Math.abs(m) > 0.5; if (moves) x += Math.sign(m) * Math.min(Math.min(285, Math.max(24, Math.abs(m) * 7)) * dt, Math.abs(m)); stepHall(r, s, dt, { x, stands: true, moves, hops: false }); }
          assert.ok(s.ride, `hall ${hall}, ${placeKey(ps, g)}: he stands ${o} px in on column ${q.c}, from ${side < 0 ? 'the left' : 'the right'}, and nothing goes; the three at ${s.three.map((z) => z.x.toFixed(0))}, the piece from ${left(q.c)}`);
          stands++; most = Math.max(most, s.t);
        }
      }
    }
  }
  console.log(`  ${stands} stands on the pieces of ${places} places; the longest till it goes ${most.toFixed(1)} s`);
  assert.ok(places >= 27 && most < 4, `${places}, ${most}`);
});

test('a hand never takes him along while he only crosses it; an open door takes him who stands in it (READ-2)', () => {
  // to and fro over the one piece of hall 3, the three with him, never standing: it never goes
  const t = toy('normal', 3), see = watch(t, 'crosses'), mid = left(1) + 95;
  while (t.x() < mid) { t.sim.frame({ right: true }); see(); }
  let d = 1, four = 0;
  for (let i = 0; i < 30 * 20; i++) { if (t.x() > mid + 70) d = -1; else if (t.x() < mid - 70) d = 1; t.sim.frame({ right: d > 0, left: d < 0 }); see(); if (t.s().pieces[0].n === 4 && Math.abs(t.sim.p.vx) > 20) four++; assert.ok(!t.s().ride, `it went under him as he walked, ${t.sim.t.toFixed(1)} s`); }
  assert.ok(four > 60, `${four}`);
  // up with it; and he stops in the open doorway: through he goes
  while (!t.s().rides.length) { t.sim.frame({}); see(); }
  while (t.x() > 16) t.sim.frame({ left: true });
  assert.ok(t.x() > -8);
  const u = toy('normal', 0);
  // (in the whole level: through the first door by standing in it)
  while (u.h.now === 0 && u.sim.t < 30) { const w = wide(u.r), there = u.s().g === 1 && !u.s().ride; u.sim.frame(there ? { right: u.x() < w - 18 } : good(u)); }
  assert.equal(u.h.now, 1);
});

test('nobody is left behind: in hall 4 he gets over the holes to the door by himself, and it stays shut, one eye open, till all three hands are down (READ-2; the lead, 8:47 PM)', () => {
  for (const setting of ['normal', 'easy'] as const) {
    const t = toy(setting, 4), r = t.r;
    while (!t.s().rides.some((q) => q.kind === 'down') && t.sim.t < 30) t.sim.frame(good(t));
    // (left over both holes by double jumps, as often as it takes)
    let there = 0;
    for (let i = 0; i < 30 * 40 && !there; i++) {
      const x = t.x(), p = t.sim.p, ps = t.s().pieces, hole = p.grounded && wayAt(r, t.s(), x - 26) === null;
      if (t.s().g !== 1 || t.s().ride || ps.filter((q) => q.g === 1).length > 1) break;
      const fell = t.h.log.filter((q) => q.what === 'missed').length;
      t.sim.frame({ left: true, press: hole || (!p.grounded && p.vy > 0 && p.vy < 90), jump: true });
      // (fallen and back beside the three: the push he fell with is an old one and does nothing (freshThumb.ts), so this hand lifts and pushes again, as a person does)
      if (t.h.log.filter((q) => q.what === 'missed').length > fell) t.sim.frame({});
      if (t.x() < 20 && t.sim.p.grounded) there = t.sim.t;
    }
    // (on Easy these jumps carry him differently: he is set there)
    if (!there && setting === 'easy') { Object.assign(t.sim.p, { x: r.x + 11, y: r.y + HALL.floor, vx: 0, vy: 0, grounded: true }); t.sim.frame({}); t.sim.frame({}); there = 1; }
    assert.ok(there, `${setting}: he never got there`);
    for (let i = 0; i < 90; i++) { t.sim.frame({ left: true }); assert.ok(t.x() > 0 && !isOut(t), `${setting}: he went out without them`); }
    assert.equal(eyesOf(r, t.s(), t.x(), 1), 1);
  }
});

test('THE HELD THUMB ITSELF, in hall 4 on Easy: he falls once into the dark, and then 60 s of it do nothing: no second fall, no heart, not out without them; the hall goes on as for one who stands, and a new push moves him', () => {
  const t = toy('easy', 4), missed = () => t.h.log.filter((q) => q.what === 'missed').length, e = t.sim.e as unknown as { lives: number; statHeartsLost: number }, was = [t.sim.p.hp, e.lives];
  while (!t.s().rides.some((q) => q.kind === 'down') && t.sim.t < 30) t.sim.frame(good(t));
  for (let i = 0; i < 30 * 40 && !missed(); i++) t.sim.frame({ left: true });
  assert.equal(missed(), 1, 'he walked into a hole');
  t.sim.frame({ left: true });
  let from = t.x();
  for (let i = 0; i < 30 * 60; i++) { t.sim.frame({ left: true }); assert.ok(Math.abs(t.x() - from) < 3 || t.s().ride, `he walked: ${from} to ${t.x()}`); if (t.s().ride) from = t.x(); }
  assert.deepEqual([missed(), isOut(t), t.sim.p.hp, e.lives, e.statHeartsLost], [1, false, was[0], was[1], 0]);
  while (t.s().ride) t.sim.frame({ left: true });
  const x = t.x(), d = x > wide(t.r) / 2 ? 'left' : 'right';
  t.sim.frame({});
  for (let i = 0; i < 4; i++) t.sim.frame({ [d]: true });
  assert.ok(Math.abs(t.x() - x) > 4, `a new push: ${x} to ${t.x()}`);
});

test('he walks on while one goes round: they fall in behind him as ever', () => {
  for (const after of [0.1, 0.3, 0.6]) for (const dir of ['left', 'right']) {
    const t = toy(), see = watch(t, `${after} ${dir}`);
    while (t.x() < 262) { t.sim.frame({ right: true }); see(); }
    while (!t.s().three.some((q) => q.round) && t.sim.t < 12) { t.sim.frame({}); see(); }
    for (let i = 0; i < after * 30; i++) { t.sim.frame({}); see(); }
    assert.ok(!t.s().ride, 'not yet');
    for (let i = 0; i < 20; i++) { t.sim.frame({ [dir]: true }); see(); }
    for (let i = 0; i < 200 && !t.s().ride; i++) { t.sim.frame({}); see(); }
    assert.ok(t.s().ride || t.s().three.every((q) => Math.abs(q.x - t.x()) < 116));
  }
});

test('hall 4, the longest way for them: he stops with his toes on the far piece, and it goes in under 4 s', () => {
  for (const inn of [14, 40, 76, 100]) {
    const t = toy('normal', 4);
    while (t.x() < left(2) + inn) t.sim.frame({ right: true });
    const from = t.sim.t;
    while (!t.s().ride && t.sim.t < from + 9) t.sim.frame({});
    assert.ok(t.sim.t - from < 4, `${inn} px in: ${(t.sim.t - from).toFixed(1)} s`);
  }
});

test('hall 6: he hops over the hole on to the far piece and stands: the three stay at their edge, the first in line looks at him, nobody goes round through the air', () => {
  const t = toy('easy', 6), see = watch(t, 'over the hole');
  while (t.x() < 60) { t.sim.frame({ right: true }); see(); }
  for (let i = 0; i < 60; i++) { t.sim.frame({}); see(); }
  // (a run along the first piece, a hop at its end, a second one in the air)
  while (t.x() < 210) { t.sim.frame({ right: true }); see(); }
  for (let i = 0; i < 90 && !(i > 5 && t.sim.p.grounded); i++) { t.sim.frame({ right: t.x() < 540, press: i === 0 || i === 11, jump: true }); see(); }
  for (let i = 0; i < 40 && t.x() > 500; i++) { t.sim.frame({ left: true }); see(); }
  for (let i = 0; i < 5; i++) { t.sim.frame({}); see(); }
  assert.ok(t.sim.p.grounded && colAt(HALL6, t.x()) === 2 && Math.abs(t.y()) < 8, `he is at ${t.x().toFixed(0)}, ${t.y().toFixed(0)}`);
  for (let i = 0; i < 150; i++) { t.sim.frame({}); see(); }
  assert.ok(t.s().three.every((q) => q.x < 240) && t.s().three.some((q) => q.look === 2) && !t.s().ride, `${t.s().three.map((q) => `${q.x.toFixed(0)} looks ${q.look}`)}`);
});

test('under a floor he hits his head, he is not in it', () => {
  const t = toy();
  while (t.x() < 100) t.sim.frame({ right: true });
  let top = 999;
  for (let i = 0; i < 60; i++) { t.sim.frame({ press: i === 0 || i === 11, jump: true }); top = Math.min(top, t.y()); }
  assert.ok(top >= HALL.thick + 72, `his feet at ${top.toFixed(0)}, the floor over him ends at ${HALL.thick}`);
});

test("Easy's second jump reaches no floor over them, from anywhere under it: he never leaves the three below", () => {
  for (const x0 of [60, 190, 215, 240, 300, 400, 427]) for (const second of [8, 11, 14, 18]) for (const dir of ['left', 'right']) {
    const t = toy('easy');
    while (t.x() < x0 && t.sim.t < 5) t.sim.frame({ right: true });
    t.s().three.length = 0;
    for (let i = 0; i < 20; i++) t.sim.frame({});
    for (let i = 0; i < 70; i++) { t.sim.frame({ press: i === 0 || i === second, jump: true, [dir]: i > 12 }); assert.ok(!t.sim.p.grounded || t.y() > 190, `from ${x0}, ${dir}, second at ${second}: he stands at ${t.y().toFixed(0)}`); }
  }
});

test("a second jump begun while the piece still feels for a hand reaches no floor either: he comes down with the three", () => {
  for (const dir of ['left', 'right']) for (const at of [0.02, 0.06, 0.1, 0.14, 0.2, 0.3]) for (const second of [4, 5, 7, 9, 12]) {
    const t = toy('easy', 6);
    while (!(t.s().ride?.ph === 'feel' && t.s().ride!.t >= at) && t.sim.t < 30) t.sim.frame(t.s().ride ? { [dir === 'left' ? 'right' : 'left']: true } : good(t));
    assert.ok(t.s().ride);
    // (from the piece's other end, so that he comes to the hole's edge as the ride ends)
    for (let i = 0; i < 80; i++) { t.sim.frame({ press: i === 0 || i === second, jump: true, [dir]: true }); assert.ok(!t.sim.p.grounded || t.y() > 190, `${dir}, ${at}, ${second}: he stands at ${t.y().toFixed(0)}`); }
  }
});

test('the three are never in his way: till the first ride he is, step for step, where he would be without them', () => {
  for (let k = 0; k < 60; k++) {
    const a = toy(), b = toy(), hands = [anyThumb(cycle(900 + k)), anyThumb(cycle(900 + k))];
    b.sim.frame({}); a.sim.frame({}); b.s().three.length = 0;
    for (let i = 0; i < 30 * 20 && !a.s().ride; i++) {
      a.sim.frame(hands[0]()); b.sim.frame(hands[1]());
      if (a.s().ride) break;
      assert.deepEqual([a.sim.p.x, a.sim.p.y, a.sim.p.vx, a.sim.p.vy], [b.sim.p.x, b.sim.p.y, b.sim.p.vx, b.sim.p.vy], `hand ${k}, ${a.sim.t.toFixed(2)} s`);
    }
  }
});

for (const hall of [3, 6, 7, 8] as const) test(`hall ${hall}: upright the view stands still on it while a floor rides, all of it in the picture; sideways the whole hall is shown once they have come to rest`, () => {
  for (const [w, h] of [[360, 640], [390, 844], [430, 932], [844, 390]]) {
    const t = toy('normal', hall), r = t.r, e = t.sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, c = e.camera;
    e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e);
    e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
    const ys: number[] = [], up = h > w;
    let whole = 0, rode = 0;
    while (!isOut(t) && !(t.s().rides.length && t.s().g === r.out[1]) && t.sim.t < 40) {
      const n = t.s().rides.length;
      t.sim.frame(good(t));
      if (t.s().ride && t.s().ride!.t > 0.3) ys.push(c.y);
      if (t.s().rides.length > n) { if (up) assert.ok(Math.max(...ys) - Math.min(...ys) < 3, `${w} by ${h}: the view went ${(Math.max(...ys) - Math.min(...ys)).toFixed(0)} px with the floor, ride ${n + 1}: ${ys.map((v) => v.toFixed(0)).join(" ")}, of ${c.viewportHeight.toFixed(0)}`); rode += ys.length; ys.length = 0; }
      const sees = c.x <= PLACE.x && c.x + c.viewportWidth >= PLACE.x + wide(r) && c.y <= PLACE.y - 90 && c.y + c.viewportHeight >= PLACE.y + (r.floors - 1) * HALL.floor + HALL.thick;
      if (sees) whole++;
      if (up && t.s().ride && t.s().ride!.t > 0.3) assert.ok(sees, `${w} by ${h}, ${t.sim.t.toFixed(1)} s: the hall is cut: x ${c.x.toFixed(0)}, y ${c.y.toFixed(0)}, ${c.viewportWidth.toFixed(0)} by ${c.viewportHeight.toFixed(0)}`);
    }
    assert.ok(rode > 20 && whole > 15, `${w} by ${h}: ${rode}, ${whole}`);
  }
});

const PLAYS = Number(process.env.HALL_PLAYS ?? 100);
for (const hall of [1, 2, 3, 4, 6, 7, 8] as const) test(`hall ${hall}, ${PLAYS} hands that try anything for 5 to 35 s: nobody is held, over nothing or left behind; when he stands still they come; and a good hand gets everybody out from there`, () => {
  const count = { rides: 0, back: 0, stuck: 0, out: 0, petals: 0, missed: 0 };
  let slow = 0;
  for (let k = 0; k < PLAYS; k++) {
    const roll = cycle(k + 1), t = toy(k % 4 === 3 ? 'easy' : 'normal', hall), thumb = anyThumb(roll), see = watch(t, `hand ${k}`), till = 5 + roll() * 30;
    while (t.sim.t < till && !isOut(t)) { t.sim.frame(thumb()); see(); }
    if (isOut(t)) count.out++;
    else {
      // he stands still: within five seconds they are at his heels, or at the edge of a hole looking at him, or they ride with him
      for (let i = 0; i < 150 || (t.s().ride && i < 400); i++) { t.sim.frame({}); see(); }
      const s = t.s(), hole = String(walkRun(t.r, s.pieces, s.g, t.x())) !== String(walkRun(t.r, s.pieces, s.g, s.three[0].x));
      // (with his toes over a hole's edge: they keep 20 px further back from it)
      const near = wayAt(t.r, s, t.x()) === null ? 136 : 116;
      // (in hall 1 they stand on the hand till he steps on)
      for (const q of s.three) assert.ok(hole || t.h.palms.alone(s) || s.met < Infinity || Math.abs(q.x - t.x()) < near, `hand ${k}: a sentry is left at ${q.x.toFixed(0)}, he stands at ${t.x().toFixed(0)}`);
      const from = t.sim.t;
      while (!isOut(t) && t.sim.t - from < 60) { t.sim.frame(good(t)); see(); }
      assert.ok(isOut(t), `hand ${k}: not out from x ${t.x().toFixed(0)}, floor ${t.s().g}, pieces ${t.s().pieces.map((q) => `${q.c}:${q.g}`)}, the three at ${t.s().three.map((q) => q.x.toFixed(0))}`);
      slow = Math.max(slow, t.sim.t - from);
    }
    const kinds = t.s().rides.map((q) => q.kind), n = (w: string) => kinds.filter((q) => q === w).length;
    count.rides += kinds.length; count.back += n('back'); count.stuck += n('stuck'); count.petals += t.h.caught; count.missed += t.h.log.filter((q) => q.what === 'missed').length;
  }
  console.log(`  hall ${hall}, ${PLAYS} hands: ${JSON.stringify(count)}; the good hand's slowest way out ${slow.toFixed(1)} s`);
  assert.ok((hall === 1 || count.rides > PLAYS * 0.8) && (hall !== 3 || count.back > PLAYS * 0.05), JSON.stringify(count));
  assert.ok(slow < (hall === 3 ? 14 : 45), `${slow}`);
});

for (const setting of ['normal', 'easy'] as const) test(`hall 6, ${setting}: the hop for the petal sets off the first ride; down, up, down, down, and out, hand in hand`, () => {
  const t = toy(setting, 6), see = watch(t, setting), stood: number[] = [0];
  // (he walks on to the first piece and looks about: he need not hurry)
  while (t.x() < left(0) + 105) { t.sim.frame({ right: true }); see(); }
  for (let i = 0; i < 20; i++) { t.sim.frame({}); see(); }
  assert.equal(t.s().rides.length, 0); assert.ok(!t.s().ride);
  assert.equal(t.h.petals.length, 1);
  while (!isOut(t) && t.sim.t < 60) {
    const pad = good(t), n = t.s().rides.length;
    t.sim.frame(pad); see();
    if (t.s().rides.length > n) {
      const q = t.s().rides[n].c, g = t.s().g, hangs = t.h.petals.filter((o) => o.q && o.at === undefined && !o.got).length;
      assert.equal(hangs, HALL6.again!.some((a) => a[0] === q && a[1] === g) ? 1 : 0, `after ride ${n + 1}, column ${q}, floor ${g}`);
    }
    if (t.sim.p.grounded && !Object.values(pad).some(Boolean)) stood[stood.length - 1] += 1 / 30; else if (stood[stood.length - 1]) stood.push(0);
  }
  assert.ok(isOut(t), `${t.sim.t}`);
  assert.deepEqual(t.s().rides.map((q) => `${q.c}${q.kind}`), ['0down', '1up', '2down', '2down', '2down'].slice(0, t.s().rides.length));
  console.log(`  ${setting}: rides ${t.s().rides.map((q) => `${'ABC'[q.c]} ${q.kind}`)}, out at ${t.sim.t.toFixed(1)} s, longest standing ${Math.max(...stood).toFixed(1)} s, petals ${t.h.caught}`);
  assert.ok(Math.max(...stood) < 4);
  assert.equal(t.h.caught, 3);
});

for (const setting of ['normal', 'easy'] as const) test(`the right one stirs, ${setting}: only after ${HALL.stirs[setting === 'easy' ? 'easy' : 'after']} wrong ride(s) in the same place, only the next piece, only while he is not on it`, () => {
  const t = toy(setting, 6), see = watch(t, 'stirs'), need = HALL.stirs[setting === 'easy' ? 'easy' : 'after'];
  const until = (f: () => boolean, pad: () => Record<string, boolean>, cap = 25) => { const from = t.sim.t; while (!f()) { t.sim.frame(pad()); see(); assert.ok(t.sim.t - from < cap, `${t.sim.t}`); } };
  const still = () => !t.s().ride && t.sim.p.grounded;
  // down with A, hand in hand with B; and up again with A by a hop, which is the wrong one from there
  for (let k = 1; k <= need; k++) {
    until(() => t.s().rides.length === 2 * k - 1, () => good(t));
    assert.equal(t.s().stirs, null, `before the ${k}. wrong one`);
    for (let i = 0; i < 40; i++) { t.sim.frame({}); see(); }
    t.sim.frame({ press: true, jump: true });
    until(() => t.s().rides.length === 2 * k, () => ({}));
  }
  assert.deepEqual([...new Set(t.s().rides.map((q) => `${q.c}${q.kind}`))], ['0down', '0up']);
  // down once more: now B, beside him, lifts a finger; not A, on which he stands
  until(() => t.s().rides.length === 2 * need + 1, () => good(t));
  let most = 0, times = 0, was = 0;
  for (let i = 0; i < 84; i++) { t.sim.frame({}); see(); const q = t.s().pieces, b = q.find((u) => u.c === 1)!.stir; most = Math.max(most, b); if (b > 0.5 && was <= 0.5) times++; was = b; assert.ok(q.every((u) => u.c === 1 || u.stir < 0.01)); }
  assert.equal(t.s().stirs, 1); assert.ok(most > 0.9 && times >= 1 && times <= 2, `${most}, ${times}`);
  // on it, it counts him with its fingers instead; and once it has gone nothing stirs
  until(() => !!t.s().ride, () => good(t)); assert.equal(t.s().stirs, null);
  until(still, () => ({})); t.sim.frame({}); assert.equal(t.s().stirs, null);
});

for (const [hall, want] of [[7, ['0down', '1up', '2up']], [8, ['2down', '1up', '0down', '0down', '2down']]] as const) test(`hall ${hall}: its own way, ${want.join(', ')}, and out`, () => {
  const t = toy('normal', hall), see = watch(t, `${hall}`);
  let stood = 0, most = 0;
  while (!isOut(t) && t.sim.t < 60) { const pad = good(t); t.sim.frame(pad); see(); stood = t.sim.p.grounded && !Object.values(pad).some(Boolean) ? stood + 1 / 30 : 0; most = Math.max(most, stood); }
  assert.ok(isOut(t));
  assert.deepEqual(t.s().rides.map((q) => `${q.c}${q.kind}`), want);
  if (hall === 8) assert.deepEqual(t.s().pieces.filter((q) => q.g === 3).map((q) => [q.c, q.hold]).length, 3);
  console.log(`  hall ${hall}: out at ${t.sim.t.toFixed(1)} s, longest standing ${most.toFixed(1)} s, petals ${t.h.caught}`);
  assert.ok(most < 4);
});

test('all seven, one after the other: through every door into the next with the three at his heels, and out; how long it takes a hand that never hesitates', () => {
  const t = toy('normal', 0), see = watch(t, 'all'), at: string[] = [];
  let now = 0, from = 0, stood = 0, most = 0;
  let far = -1;
  while (!t.h.inBrow && t.sim.t < 240) {
    // (the bar at the top: a step on with every door, never back)
    assert.ok(t.h.far() >= far && Math.abs(t.h.far() - t.h.now / 8) < 1e-9); far = t.h.far();
    const pad = good(t); t.sim.frame(pad); if (t.h.inBrow) break; see();
    stood = t.sim.p.grounded && !Object.values(pad).some(Boolean) ? stood + 1 / 30 : 0; most = Math.max(most, stood);
    if (t.h.now !== now) {
      // (he comes out facing the hall, not a wall, room before him, and nothing goes by itself)
      const n = t.r, d = n.in[0], x = t.x(); assert.equal(t.sim.p.facing, -d); assert.ok(wayAt(n, t.s(), x - d * 30) !== null, `hall ${t.h.now}: a wall or a hole before him`); assert.ok(!t.s().ride);
      at.push(`${(t.sim.t - from).toFixed(1)}`); from = t.sim.t; now = t.h.now; }
  }
  assert.equal(t.h.far(), 7 / 8);
  assert.ok(t.h.inBrow, `hall ${t.h.now}, x ${t.x().toFixed(0)}, floor ${t.s().g}, ${t.sim.t.toFixed(0)} s`);
  assert.equal(t.h.now, 6);
  // (a petal of the hall's counts as any petal does; and nothing on the level is a shrine to reach: it ends by itself)
  assert.ok(t.h.caught > 0 && t.sim.p.fruitsCollected === t.h.caught, `${t.sim.p.fruitsCollected} of ${t.h.caught}`);
  assert.ok(!(t.sim.e as unknown as { collectibles: Array<{ type: string }> }).collectibles.some((c) => c.type === 'exit_totem'));
  // (and through the last door on to the ledge before the great face, the three behind him)
  for (let i = 0; i < 20; i++) t.sim.frame({});
  const b = t.h.brow!; assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.x - b.at.x + 285) < 20 && b.run.three.every((q) => q.x < t.sim.p.x - b.at.x));
  console.log(`  all seven: ${at.join(', ')}, ${(t.sim.t - from).toFixed(1)}; in all ${t.sim.t.toFixed(0)} s, longest standing ${most.toFixed(1)} s, petals ${t.h.caught}`);
  assert.ok(most < 4, `${most}`);
});

test('a life lost in any hall, or on the great face, brings him back to that hall and no earlier one, the hall as it was when he came in; so does Continue after the last life; and from there he gets on', () => {
  type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  for (const setting of ['normal', 'easy'] as const) {
    const t = toy(setting, 0), e = t.sim.e as Any, rests = hallRests(e.currentStage)!;
    // (lives that are really lost: the harness holds them otherwise)
    delete e.loseLife; e.isRunning = true; (t.sim as Any).safe = false;
    assert.equal(rests.length, 8);
    const down = () => { for (let i = 0; i < 200 && (e.down || e.irisOpen > 0); i++) t.sim.frame({}); };
    /** all that a hall is: its floors, where the hands lie, who stands where, what hangs in it */
    const hall = () => ({
      now: t.h.now, faces: t.sim.p.facing, x: Math.round(t.sim.p.x), y: Math.round(t.sim.p.y), hp: t.sim.p.hp,
      places: placeKey(t.s().pieces, t.s().g), off: t.s().pieces.map((q) => Math.round(q.y)), rides: t.s().rides.length, met: t.s().met === Infinity, first: t.s().first, f: t.h.palms.f, palms: t.h.palms.list.length,
      three: t.s().three.map((q) => wayAt(t.r, t.s(), q.x) !== null && (t.h.now === 0 || Math.abs(q.x - t.x()) < 170)), petals: t.h.petals.filter((q) => !q.got).length,
      floors: e.platforms.filter((q: Any) => q.x > t.r.x - 700 && q.x < t.r.x + 1500).map((q: Any) => [q.id, Math.round(q.y), !!q.broken].join()),
    });
    const loseAll = () => { for (let i = 0; i < 20 && !e.outOfLives; i++) { e.loseLife('hurt'); down(); } assert.ok(e.outOfLives && e.isGameOver); };
    for (let k = 0; k < 7; k++) {
      while (t.h.now < k) { t.sim.frame(good(t)); assert.ok(t.sim.t < 900, `${setting}: never got to hall ${k + 1}`); }
      while ((t.h as Any).way) t.sim.frame({});
      const was = hall(), at = `${setting}, hall ${k + 1}`;
      assert.ok(Math.hypot(was.x - rests[k].x, was.y - rests[k].y) < 4, `${at}: he came in at ${was.x}, ${was.y}`);
      // (once after the first ride has ended, once in the middle of the next or on his way out, once with his last life)
      for (const [n, how] of (['after a ride', 'on a ride', 'the last life'] as const).entries()) {
        const from = t.sim.t;
        while (t.sim.t - from < 40 && t.h.now === k && !(how === 'on a ride' ? t.s().ride && t.s().ride!.t > 0.3 : t.s().rides.length > 0)) t.sim.frame(good(t));
        assert.equal(t.h.now, k); assert.notDeepEqual(hall().places + hall().off, was.places + was.off, `${at}, ${how}: nothing had moved`);
        const lives = e.lives;
        if (n < 2) { e.loseLife('hurt'); assert.equal(e.lives, lives - 1); down(); } else { loseAll(); assert.equal(e.continueFromCheckpoint(), true); assert.ok(e.lives > 0); down(); }
        assert.deepEqual(hall(), was, `${at}, ${how}`);
        // (and nothing takes him anywhere before he has seen where he is)
        for (let i = 0; i < 20; i++) { t.sim.frame({}); assert.ok(!t.s().ride, `${at}, ${how}: carried off ${(i / 30).toFixed(1)} s after the picture is open again`); }
      }
    }
    // the great face: from its beginning, on the ledge
    while (!t.h.inBrow) t.sim.frame(good(t));
    const b = t.h.brow!, far = () => { const from = t.sim.t; while (b.run.n < 1 && t.sim.t - from < 60) { const s = b.run, x = t.sim.p.x - b.at.x, side = s.three.reduce((q, z) => q + Math.sign(z.x - x), 0) > 0 ? 1 : -1, to = !s.part || s.part.t < breathOf(s) - 0.7 ? 0 : s.y > s.n * BROW.notch + 6 ? levelAt(s.n, side, gripAt(s)) : levelAt(s.n, -PARTS[s.n][1]); t.sim.frame({ right: to - x > 10, left: to - x < -10 }); } assert.equal(b.run.n, 1, `${setting}: the feet never came`); };
    for (const last of [false, true]) {
      far();
      if (last) { loseAll(); assert.equal(e.continueFromCheckpoint(), true); } else e.loseLife('hurt');
      down();
      assert.ok(t.h.inBrow && b.run.n === 0 && b.run.y === 0 && !b.run.part && t.sim.p.grounded && Math.hypot(t.sim.p.x - rests[7].x, t.sim.p.y - rests[7].y) < 4, `${setting}, the great face${last ? ', the last life' : ''}: x ${t.sim.p.x - b.at.x}, y ${t.sim.p.y - b.at.y}, stands ${t.sim.p.grounded}, part ${b.run.n}, sunk ${b.run.y}, ${JSON.stringify(b.run.part)}, in it ${t.h.inBrow}`);
    }
    far();
  }
});

test('nobody tells him he is lost while he runs a slalom to and fro: a hand that plays it right would be called stuck, and the guide keeps quiet here', () => {
  const t = toy('normal', 0), watchHim = new StruggleWatch(), view = (t.sim.e as unknown as { guideView(o: unknown): { lostWatch?: boolean } }).guideView(emptyGuideView());
  let said = 0;
  while (!t.h.inBrow && t.sim.t < 240) { t.sim.frame(t.s()?.ride ? chase(t) : good(t)); if (watchHim.step(1000 / 30, t.sim.p.x, t.sim.p.y)) said++; }
  assert.ok(said > 0, 'the watch by itself would never have spoken: this test proves nothing');
  assert.equal(view.lostWatch, true);
});

test('the long fingers at the ends of a ride come up once and fold away once: never down and up again as the floor lands, never gone from one picture to the next', () => {
  for (const hall of [1, 3, 4, 6, 7, 8] as const) {
    const t = toy('normal', hall); let was = 0, ups = 0, rising = false, most = 0, seen = 0;
    while (!isOut(t) && t.sim.t < 60) {
      t.sim.frame(good(t));
      const s = t.s(), c = s.ride?.q ?? s.pieces.find((q) => holdsThem(s, q) > 0), v = c ? holdsThem(s, c) : 0;
      most = Math.max(most, Math.abs(v - was)); seen = Math.max(seen, v);
      if (v > was + 1e-6 && !rising) { ups++; rising = true; } else if (v < was - 1e-6) rising = false;
      was = v;
    }
    assert.ok(seen > 0.99 && most < 0.3, `hall ${hall}: ${most.toFixed(2)} in one picture`);
    assert.ok(ups <= t.s().rides.length + 1, `hall ${hall}: up ${ups} times on ${t.s().rides.length} rides`);
  }
});

test('every fall ends: dropped into each dark shaft under each hall, he is back on his feet beside the three within three seconds, no heart and no life gone (there is no water under this level)', () => {
  let shafts = 0;
  for (const setting of ['normal', 'easy'] as const) for (const [hall, row] of [[1, HALL1], [2, HALL2], [3, HALL3], [4, HALL4], [6, HALL6], [7, HALL7], [8, HALL8]] as const) {
    const low = row.floors - 1;
    for (let c = 0; c < row.cols.length; c++) {
      if (row.solid.some((q) => q[0] === c && q[1] === low) || row.cols[c].includes(low)) continue;
      const t = toy(setting, hall), hp = t.sim.p.hp, lives = (t.sim.e as unknown as { lives: number }).lives, hole = row.part?.find((q) => q[0] === c && q[1] === low);
      for (let i = 0; i < 10; i++) t.sim.frame({});
      Object.assign(t.sim.p, { x: t.r.x + left(c) + (hole ? hole[2] / 2 : 95), y: t.r.y + low * HALL.floor + 60, vx: 0, vy: 200, grounded: false });
      const from = t.sim.t; shafts++;
      while (t.sim.t - from < 3 && !(t.sim.p.grounded && t.sim.p.y <= t.r.y + low * HALL.floor + 2)) t.sim.frame({});
      assert.ok(t.sim.p.grounded && Math.min(...t.s().three.map((q) => Math.abs(q.x - t.x()))) < 80 && t.sim.p.hp === hp && (t.sim.e as unknown as { lives: number }).lives === lives, `${setting}, hall ${hall}, shaft ${c}: after ${(t.sim.t - from).toFixed(1)} s at ${t.x().toFixed(0)}, ${t.y().toFixed(0)}`);
    }
  }
  assert.ok(shafts >= 16, `${shafts}`);
});

/** the next petal of the ride's slalom: which way he runs for it */
const chase = (t: Toy): Record<string, boolean> => { const q = t.h.petals.find((o) => o.run && !o.got), dx = q ? q.x - t.sim.p.x : 0; return { right: dx > 12, left: dx < -12 }; };
test('a ride is a slalom: four petals hang in the shaft, left and right in turn, the first where he is not; who runs to and fro gets all four without a hop, who stands gets none; none is left', () => {
  for (const setting of ['normal', 'easy'] as const) for (const [hall, ride] of [[2, 0], [3, 0], [4, 0], [6, 0], [6, 1], [8, 2]] as const) {
    const plays = [true, false].map((runs) => {
      const t = toy(setting, hall), see = watch(t, `hall ${hall}`), ends = new Set<number>();
      let got = 0, first = 0;
      while (t.s().rides.length <= ride && t.sim.t < 60) {
        const on = t.s().rides.length === ride && !!t.s().ride, was = t.h.caught, side = Math.sign(t.x() - left(t.s().ride?.q.c ?? 0) - 95);
        if (on) for (const q of t.h.petals) if (q.run) { if (!ends.size) first = -side * Math.sign(q.x - t.r.x - left(t.s().ride!.q.c) - 95); ends.add(q.x); }
        t.sim.frame(on ? (runs ? chase(t) : {}) : good(t)); see();
        if (on) got += t.h.caught - was;
      }
      assert.ok(ends.size === 2 && first >= 0, `${setting}, hall ${hall}: ${ends.size}, ${first}`);
      assert.ok(!t.h.petals.some((q) => q.run && !q.got), 'one is left in the shaft');
      return got;
    });
    assert.ok(plays[0] === 4 && plays[1] <= 2, `${setting}, hall ${hall}, ride ${ride + 1}: ${plays}`);
  }
});

test('ONE RULE, ALWAYS: he stands on it, one breath, it goes. A hand that never leaves the ground on the spot rides every hall out; and its four fingers lift one after another in that breath', () => {
  for (const setting of ['normal', 'easy'] as const) for (const hall of [2, 3, 4, 6, 7, 8] as const) {
    const t = toy(setting, hall), see = watch(t, `hall ${hall}`);
    let most = 0, stood = 0;
    while (!isOut(t) && t.sim.t < 90) { const pad = good(t); if (!pad.left && !pad.right) { pad.press = pad.jump = false; } t.sim.frame(pad); see(); stood = !t.s().ride && t.sim.p.grounded && !pad.left && !pad.right ? stood + 1 / 30 : 0; most = Math.max(most, stood); }
    assert.ok(isOut(t), `${setting}, hall ${hall}: not out`);
    assert.ok(most < 3.4, `${setting}, hall ${hall}: he stood ${most.toFixed(1)} s`);
  }
  // set down on it: the fingers, one, two, three, four, and off; a step and they are down again
  const t = toy('normal', 6), up = () => t.s().pieces.find((q) => q.c === 0)!.up.filter((u) => u > 0.5).length, seen: number[] = [];
  while (t.x() < left(0) + 105) t.sim.frame({ right: true });
  while (!t.s().ride && t.sim.t < 20 && !(up() === 3)) { t.sim.frame({}); if (seen[seen.length - 1] !== up()) seen.push(up()); }
  assert.deepEqual(seen.slice(-3), [1, 2, 3], `${seen}`);
  for (let i = 0; i < 8; i++) t.sim.frame({ left: true });
  assert.ok(!t.s().ride); const from = t.sim.t;
  while (!t.s().ride && t.sim.t - from < 5) t.sim.frame({});
  assert.ok(t.s().ride && t.sim.t - from > HALL.quick - 0.1 && t.sim.t - from < HALL.quick + 1.2, `${t.sim.t - from}`);
});

test('he may think: the piece that has just brought him lies still for 5 s and more under who stands on it, in every hall; its fingers count slowly the while, and then it does go', () => {
  for (const setting of ['normal', 'easy'] as const) for (const hall of [1, 2, 3, 6, 7, 8] as const) {
    const t = toy(setting, hall), see = watch(t, `hall ${hall}`);
    while (!t.s().rides.length && t.sim.t < 30) { t.sim.frame(good(t)); see(); }
    const q = hisPiece(t.r, t.s(), t.x()), from = t.sim.t; let up = 0;
    assert.ok(q, `${setting}, hall ${hall}: he is on no piece`);
    while (!t.s().ride && t.sim.t - from < 12) { t.sim.frame({}); see(); if (t.sim.t - from < 5) up = Math.max(up, ...[q.up.filter((u) => u > 0.5).length]); }
    assert.ok(t.s().ride && t.sim.t - from > 5.2 && t.sim.t - from < 8, `${setting}, hall ${hall}: after ${(t.sim.t - from).toFixed(1)} s`);
  }
});

test('a floor he can see is a floor he can stand on: down through a hole he walks about, its door stays shut with one eye open, and the hand under the hole takes him back up to the three', () => {
  for (const setting of ['normal', 'easy'] as const) for (const [hall, col] of [[2, 2], [6, 1], [8, 1]] as const) {
    const t = toy(setting, hall), see = watch(t, `hall ${hall}`), r = t.r;
    // (to the hole: over it by a ride or two if need be, then off the edge)
    const [a, b] = shaft(r, col), mid = (a + b) / 2;
    // (in hall 2 he runs straight on over the hand)
    while (hall !== 2 && !(wayAt(r, t.s(), mid) === null && String(walkRun(r, t.s().pieces, t.s().g, t.x())) !== '' && Math.abs(t.x() - mid) < 330 && !t.s().ride && t.s().three.every((q) => Math.abs(q.x - t.x()) < 140)) && t.sim.t < 30) { t.sim.frame(good(t)); see(); }
    const g = t.s().g, caught = t.sim.p.hp;
    while (t.h.palms.f === g && t.sim.t < 40) { const d = Math.sign(mid - t.x()); t.sim.frame(Math.abs(mid - t.x()) < 8 ? {} : { right: d > 0, left: d < 0 }); see(); }
    const f = t.h.palms.f;
    assert.ok(f > g, `${setting}, hall ${hall}: he is on floor ${f}, they on ${g}`);
    if (f === r.out[1]) {
      assert.equal(eyesOf(r, t.s(), t.x(), f), 1);
      for (let i = 0; i < 90; i++) { const d = r.out[0], way = wayAt(r, { ...t.s(), g: f }, t.x() + d * 26); t.sim.frame({ right: d > 0, left: d < 0, press: way === null, jump: way === null }); see(); }
      assert.ok(t.x() > 0 && t.x() < wide(r), `${setting}, hall ${hall}: he went out alone`);
    }
    const from = t.sim.t;
    while (t.h.palms.alone(t.s()) && t.sim.t - from < 20) { t.sim.frame(good(t)); see(); }
    assert.ok(!t.h.palms.alone(t.s()) && t.sim.t - from < 7, `${setting}, hall ${hall}: ${(t.sim.t - from).toFixed(1)} s till he is back up`);
    for (let i = 0; i < 60; i++) { t.sim.frame({}); see(); }
    assert.ok(t.s().three.some((q) => Math.abs(q.x - t.x()) < 116), 'he is not beside them');
    assert.ok(!t.h.log.some((q) => q.what === 'missed') && t.sim.p.hp === caught && !t.h.palms.list.length);
  }
});

test('hall 1: this once they were there first: three on the hand, three fingers up, looking at him; he steps on, one greeting, the middle one too early; the fourth finger, and it goes; the door opens its fourth eye when all are there', () => {
  for (const setting of ['normal', 'easy'] as const) {
    const t = toy(setting, 1), see = watch(t, 'hall 1'), stood = [...HALL1.guard!], up = () => t.s().pieces[0].up.filter((u) => u > 0.5).length;
    // (he waits outside, as long as he likes)
    for (let i = 0; i < 60; i++) { t.sim.frame({}); see(); }
    assert.equal(up(), 3); assert.ok(t.s().three.every((q) => q.f === -1));
    while (t.x() < left(1) - 12) { t.sim.frame({ right: true }); see(); }
    assert.deepEqual(t.s().three.map((q) => q.x), stood); assert.deepEqual(t.h.log.map((q) => q.what).filter((q) => q !== 'on'), ['early'], 'the middle one alone, too early');
    while (t.x() < left(1) + 50) { t.sim.frame({ right: true }); see(); }
    const from = t.sim.t;
    while (!t.s().ride && t.sim.t - from < 6) { t.sim.frame({}); see(); assert.ok(t.s().ride || Math.max(...t.s().three.map((q) => q.i === 0 ? 0 : q.moss)) >= 0); }
    assert.ok(t.s().ride && up() === 4 && t.sim.t - from > 1 && t.sim.t - from < 3, `${(t.sim.t - from).toFixed(1)} s, ${up()} fingers`);
    assert.deepEqual(t.h.log.map((q) => q.what).filter((q) => q === 'moss' || q === 'early' || q === 'in line'), ['early', 'moss', 'in line']);
    while (!isOut(t) && t.sim.t < 25) { t.sim.frame(good(t)); see(); }
    assert.ok(isOut(t)); assert.equal(t.h.log.filter((q) => q.what === 'moss').length, 1);
  }
});

test("hall 1 under the goal card: nobody begins till it is gone, he on the piece already or not; then the three count, one finger after another, he the fourth", () => {
  for (const goes of [false, true]) {
    const t = toy('normal', 1), up = () => t.s().pieces[0].up.filter((u) => u > 0.5).length;
    try {
      setIntroCardUp(true);
      for (let i = 0; i < 130; i++) { t.sim.frame({ right: goes && t.x() < left(1) + 50 }); assert.ok(up() === 0 && !t.s().ride && !t.h.log.some((q) => q.what !== 'petal'), `${(i / 30).toFixed(1)} s: ${up()} up, ${t.h.log.map((q) => q.what)}, ride ${!!t.s().ride}`); }
    } finally { setIntroCardUp(false); }
    const at = [1, 2, 3, 4].map(() => 0), from = t.sim.t;
    while (!t.s().ride && t.sim.t - from < 4) { t.sim.frame({}); for (let k = 0; k < 4; k++) if (!at[k] && up() > k) at[k] = t.sim.t - from; }
    assert.ok(at[0] > 0.2 && at[1] - at[0] > 0.2 && at[2] - at[1] > 0.2 && at[2] < 1.3, `${at.map((q) => q.toFixed(2))}`);
    assert.equal(!!t.s().ride, goes); assert.equal(at[3] > at[2], goes);
  }
});

test('while the three are coming a petal lies at the far end of his piece, then one hangs over it: twice at the most in one place of the hall, however often he steps on and off', () => {
  const t = toy('normal', 3), see = watch(t, 'waits');
  let n = 0;
  const seen = new Set<unknown>();
  for (let k = 0; k < 8; k++) {
    while (t.x() < 262 && !t.s().ride) { t.sim.frame({ right: true }); see(); for (const q of t.h.petals) if (q.at !== undefined && !seen.has(q)) { seen.add(q); n++; assert.ok(q.at > 0, 'at the far end, seen from the three'); } }
    if (t.s().ride) break;
    while (t.x() > 150) { t.sim.frame({ left: true }); see(); }
  }
  assert.ok(n >= 1 && n <= 2, `${n}`);
});

test('on a ride the three copy his hop, one after the other; it is only to look at: they stay where they are, and the ride is as it was', () => {
  const plays = [false, true].map((hops) => {
    const t = toy('normal', 3), ups: number[][] = [[], [], []];
    while (!t.s().ride) t.sim.frame(good(t));
    let k = 0;
    while (t.s().ride) { t.sim.frame({ press: hops && k === 6, jump: hops && k >= 6 && k < 16 }); k++; t.s().three.forEach((q, i) => ups[i].push(hopOf(q))); }
    return { k, x: t.s().three.map((q) => q.x), at: ups.map((u) => u.findIndex((v) => v > 1)), most: Math.max(...ups.flat()) };
  });
  assert.deepEqual(plays[0].at, [-1, -1, -1]);
  assert.ok(new Set(plays[1].at).size === 3 && Math.min(...plays[1].at) > 6, `${plays[1].at}`);
  assert.ok(plays[1].most > 25);
  assert.equal(plays[0].k, plays[1].k); assert.deepEqual(plays[0].x, plays[1].x);
});

test('at a door he is held while it is dark: a thumb that pushes on does not move him till it grows light', () => {
  const t = toy('normal', 0);
  while (!t.h.log.some((q) => q.what === 'door') && t.sim.t < 30) t.sim.frame(good(t));
  let x = t.sim.p.x, hall = t.h.now, held = 0;
  for (let i = 0; i < 11; i++) { t.sim.frame({ right: true }); if (t.h.now !== hall) { hall = t.h.now; x = t.sim.p.x; } assert.ok(Math.abs(t.sim.p.x - x) < 12, `${i}: moved ${(t.sim.p.x - x).toFixed(0)}`); held++; }
  assert.equal(t.h.now, 1);
  for (let i = 0; i < 20; i++) t.sim.frame({ right: true });
  assert.ok(t.sim.p.x > x + 60 && held === 11);
});

test('through a door the picture is all dark for four frames from the one the view jumps in, and he is held for them all: the ground of the next hall is painted behind it (protoArt.ts GroundSeen, the lead, 12-24)', () => {
  const t = toy('normal', 0);
  while (!t.h.log.some((q) => q.what === 'door') && t.sim.t < 30) t.sim.frame(good(t));
  const dark: string[] = [];
  for (let i = 0; i < 20; i++) { t.sim.frame({ right: true }); if (t.h.allDark()) dark.push(`${t.h.now}${t.h.holdsHim() ? '' : ' free'}`); else assert.ok(t.h.now === 0 || dark.length > 0, 'he is through before it is dark'); }
  assert.deepEqual(dark, ['1', '1', '1', '1']);
});

test('a hall written wrong says so', () => {
  assert.deepEqual(hallFaults(HALL3, 'h'), []);
  assert.match(hallFaults({ ...HALL3, cols: [[], [2]] }, 'h').join(), /plain floor/);
  assert.match(hallFaults({ ...HALL3, cols: [[], [3]] }, 'h').join(), /floor 3 of 3/);
  assert.match(hallFaults({ ...HALL3, cols: [[], []] }, 'h').join(), /no piece/);
  assert.match(hallFaults({ ...HALL3, out: [-1, 5] }, 'h').join(), /door out/);
});
