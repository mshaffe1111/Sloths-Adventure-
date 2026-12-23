/**
 * THE GOLEM'S HALLS (7-9; hall.ts, pieces/hallPiece.ts): the rule against the gray page's own, for every place the pieces of halls 3, 6 and 8 can be in (hall.book.json, written by
 * design/v2/w7-halls-page/game.js at b87c687f1); and HALL 3 on the real engine: what a good hand does, and hands that try anything. The three never hold him, never stand over nothing,
 * never get lost, and he is out from wherever any thumb left them.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameEngine } from './engine.ts';
import { chairToy } from './direct/chairsToy.ts';
import { HALL3, HALL3_TOY, hall3ToyLayout, PLACE } from './direct/hallHarness.ts';
import { HALL, colAt, hallFaults, left, wayAt, wide, would, type HallRow, type HallRun, type Piece } from './hall.ts';
import type { HallPiece } from './pieces/hallPiece.ts';
import type { RealPlay } from './realPlay.ts';

const ROWS: Record<string, HallRow> = {
  3: HALL3,
  6: { floors: 4, cols: [[0], [1], [0]], solid: [[1, 2], [1, 3], [0, 2]], hands: ['R1', 'R2', 'R3'], in: [-1, 0], out: [1, 3] },
  8: { floors: 4, cols: [[0, 2], [1, 3], [0, 2]], solid: [[1, 2]], hands: ['L1', 'L2', 'L3', 'R1', 'R3'], in: [1, 0], out: [1, 3] },
};
const piece = (id: number, c: number, g: number): Piece => ({ id, c, g, y: 0, n: 0, t: 0, armed: true, hold: null, glow: 9, reach: 0, grab: [0, 0], up: [0, 0, 0, 0], legs: [0, 0, 0, 0] });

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

interface Toy { sim: RealPlay; h: HallPiece; s: () => HallRun; x: () => number; y: () => number }
function toy(setting: 'normal' | 'easy' = 'normal'): Toy {
  const sim = chairToy(HALL3_TOY, hall3ToyLayout, setting), h = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'hall') as unknown as HallPiece;
  return { sim, h, s: () => h.runs[0], x: () => sim.p.x - PLACE.x, y: () => sim.p.y - PLACE.y };
}
const isOut = (t: Toy) => (t.sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
/** a hand that knows: on to the piece, stand, up, out */
function good(t: Toy): Record<string, boolean> {
  const s = t.s(), x = t.x();
  if (s.ride) return {};
  if (s.g === HALL3.out[1]) return { left: true };
  return { right: x < 322, left: x > 350 };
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
  const r = HALL3, W = wide(r), hp = t.sim.p.hp, was = t.s().three.map((q) => q.x);
  let first = true, hx = t.x();
  return () => {
    const s = t.s(), at = `${note}, ${t.sim.t.toFixed(2)} s`, p = t.sim.p;
    assert.ok(p.hp === hp, `${at}: he lost a heart`);
    s.three.forEach((q, i) => {
      assert.ok(wayAt(r, s, q.x) !== null, `${at}: sentry ${i} stands over nothing at ${q.x.toFixed(0)}`);
      assert.ok(q.x > -PLACE.pass[s.g === 1 ? 0 : 1] && q.x < W, `${at}: sentry ${i} is in a wall at ${q.x.toFixed(0)}`);
      if (!first) assert.ok(Math.abs(q.x - was[i]) <= HALL.march / 30 + 0.01, `${at}: sentry ${i} jumped from ${was[i]} to ${q.x}`);
      if (s.ride) assert.equal(colAt(r, q.x), s.ride.q.c, `${at}: sentry ${i} is off the piece that rides`);
      was[i] = q.x;
    });
    first = false;
    const way = s.ride ? s.ride.q.g * HALL.floor + s.ride.q.y : wayAt(r, s, t.x());
    assert.ok(way !== null, `${at}: he is over nothing at ${t.x().toFixed(0)}`);
    if (p.grounded) assert.ok(Math.abs(t.y() - way) < 8, `${at}: he stands at ${t.y().toFixed(0)}, their floor is at ${way.toFixed(0)}, x ${t.x().toFixed(0)}`);
    assert.ok(t.y() < way + 8, `${at}: he is under their floor, ${t.y().toFixed(0)}`);
    // (brought in from its very end in a few steps)
    if (s.ride && (s.ride.ph !== 'down' && s.ride.ph !== 'up' || s.ride.t > 0.2)) assert.ok(t.x() >= left(s.ride.q.c) + HALL.rim - 0.01 && t.x() <= left(s.ride.q.c) + HALL.piece - HALL.rim + 0.01, `${at}: he is off the piece that rides, at ${t.x().toFixed(0)}`);
    // (the engine's own landing help between two flush floors is up to 21 px in a step; nothing of the hall's moves him then)
    if (!s.ride) assert.ok(Math.abs(t.x() - hx) <= 24, `${at}: he was moved from ${hx.toFixed(0)} to ${t.x().toFixed(0)}`);
    hx = t.x();
  };
}

for (const setting of ['normal', 'easy'] as const) test(`${setting}: he walks on, stands, and all four ride up; out over the way in; a hop on the way catches the petal`, () => {
  const t = toy(setting), see = watch(t, setting);
  let stood = 0, up = -1;
  while (!isOut(t) && t.sim.t < 30) {
    const s = t.s(), pad = good(t);
    if (!s.ride && s.g === 1 && t.x() >= 322) stood += 1 / 30;
    if (s.ride && up < 0) up = t.sim.t;
    t.sim.frame({ ...pad, press: !!s.ride && s.ride.t > 1 && s.ride.t < 1.04, jump: !!s.ride && s.ride.t > 1 && s.ride.t < 1.3 }); see();
  }
  assert.ok(isOut(t) && t.sim.t < 12, `${t.sim.t}`);
  assert.deepEqual(t.s().rides.map((q) => q.kind), ['up']);
  assert.equal(t.h.caught, 1);
  assert.ok(stood < 2.4, `he waited ${stood.toFixed(1)} s for them on the piece`);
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

test('it goes with him anywhere on the piece where the three find room behind him; nearer the edge they wait, and one step in is enough', () => {
  const goes: number[] = [], not: number[] = [];
  for (let to = 240; to <= 432; to += 6) {
    const t = toy();
    while (t.x() < to && t.sim.t < 5) t.sim.frame({ right: true });
    const at = t.x();
    while (t.sim.t < 11 && !t.s().ride) t.sim.frame({});
    (t.s().ride ? goes : not).push(Math.round(at - left(1)));
    if (!t.s().ride) { while (t.x() < left(1) + 95) t.sim.frame({ right: true }); for (let i = 0; i < 90 && !t.s().ride; i++) t.sim.frame({}); assert.ok(t.s().ride, `a step in from ${at.toFixed(0)}`); }
  }
  assert.ok(Math.min(...goes) <= 84 && Math.max(...goes) >= 176, `goes ${goes}`);
  console.log(`  goes from ${Math.min(...goes)} to ${Math.max(...goes)} px in, of ${HALL.piece}; waits at ${not}`);
  assert.ok(!not.length || Math.max(...not) < Math.min(...goes), `not ${not}`);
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

test('upright the view stands still on the hall while a floor rides, all of it in the picture; sideways the whole hall is shown once they have come to rest', () => {
  for (const [w, h] of [[360, 640], [390, 844], [430, 932], [844, 390]]) {
    const t = toy(), e = t.sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, c = e.camera;
    e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e);
    e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
    const ys: number[] = [], up = h > w;
    let whole = 0;
    while (t.s().g === 1 && t.sim.t < 15) {
      t.sim.frame(good(t));
      if (t.s().ride && t.s().ride!.t > 0.3) ys.push(c.y);
      const sees = c.x <= PLACE.x && c.x + c.viewportWidth >= PLACE.x + wide(HALL3) && c.y <= PLACE.y - 90 && c.y + c.viewportHeight >= PLACE.y + 2 * HALL.floor + HALL.thick;
      if (sees) whole++;
      if (up && t.s().ride && t.s().ride!.t > 0.3) assert.ok(sees, `${w} by ${h}, ${t.sim.t.toFixed(1)} s: the hall is cut: x ${c.x.toFixed(0)}, y ${c.y.toFixed(0)}, ${c.viewportWidth.toFixed(0)} by ${c.viewportHeight.toFixed(0)}`);
    }
    assert.ok(ys.length > 20 && whole > 15, `${w} by ${h}: ${ys.length}, ${whole}`);
    if (up) assert.ok(Math.max(...ys) - Math.min(...ys) < 3, `${w} by ${h}: the view went ${(Math.max(...ys) - Math.min(...ys)).toFixed(0)} px with the floor`);
  }
});

const PLAYS = Number(process.env.HALL_PLAYS ?? 200);
test(`${PLAYS} hands that try anything for 5 to 35 s: nobody is held, over nothing or left behind; when he stands still they come; and a good hand gets everybody out from there`, () => {
  const count = { rides: 0, back: 0, out: 0, up: 0, petals: 0 };
  let slow = 0;
  for (let k = 0; k < PLAYS; k++) {
    const roll = cycle(k + 1), t = toy(k % 4 === 3 ? 'easy' : 'normal'), thumb = anyThumb(roll), see = watch(t, `hand ${k}`), till = 5 + roll() * 30;
    while (t.sim.t < till && !isOut(t)) { t.sim.frame(thumb()); see(); }
    if (isOut(t)) count.out++;
    else {
      // he stands still: within five seconds they are at his heels, or they ride with him
      for (let i = 0; i < 150; i++) { t.sim.frame({}); see(); }
      for (const q of t.s().three) assert.ok(t.s().ride || Math.abs(q.x - t.x()) < 3 * HALL.gap + 20, `hand ${k}: a sentry is left at ${q.x.toFixed(0)}, he stands at ${t.x().toFixed(0)}`);
      const from = t.sim.t;
      while (!isOut(t) && t.sim.t - from < 30) { t.sim.frame(good(t)); see(); }
      assert.ok(isOut(t), `hand ${k}: not out from x ${t.x().toFixed(0)}, floor ${t.s().g}`);
      slow = Math.max(slow, t.sim.t - from);
    }
    const kinds = t.s().rides.map((q) => q.kind);
    count.rides += kinds.length; count.back += kinds.filter((q) => q === 'back').length; count.up += kinds.filter((q) => q === 'up').length; count.petals += t.h.caught;
  }
  console.log(`  ${PLAYS} hands: ${JSON.stringify(count)}; the good hand's slowest way out ${slow.toFixed(1)} s`);
  assert.ok(count.up > PLAYS * 0.8 && count.back > PLAYS * 0.05, JSON.stringify(count));
  assert.ok(slow < 14, `${slow}`);
});

test('a hall written wrong says so', () => {
  assert.deepEqual(hallFaults(HALL3, 'h'), []);
  assert.match(hallFaults({ ...HALL3, cols: [[], [2]] }, 'h').join(), /plain floor/);
  assert.match(hallFaults({ ...HALL3, cols: [[], [3]] }, 'h').join(), /floor 3 of 3/);
  assert.match(hallFaults({ ...HALL3, cols: [[], []] }, 'h').join(), /no piece/);
  assert.match(hallFaults({ ...HALL3, out: [-1, 5] }, 'h').join(), /door out/);
});
