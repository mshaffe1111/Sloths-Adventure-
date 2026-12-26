/**
 * A NEW PLAYER CAN READ THE GIANT (ENG-33Q; the lead's bar for 3-3, 12-07: Matt could not get past its start). The engine's parts, on
 * the giant's script, on the piece with a host the test holds, and on the toy row in the real engine with its own camera at phone size:
 *   - IT KEEPS TO HIM (gait.ts KEEP_IN): ahead of him on its script, the whole of it out of his view, it never begins a step; it stands,
 *     all four feet down, NOT listening, and walks on once KEEP_IN of it is back in his view. Never when he is ahead of it, never when it
 *     walks toward him; a foot already in the air comes down first.
 *   - IT HEARS ONLY WHAT IT CAN SEE: every giant is told what the engine's own view shows of it (it was told only out of the dark); a
 *     move while none of it is in his view is no miss, and a tell whose giant goes out of his view as its head turns lands no stamp.
 *   - THE SIGN NEAR HIM (gait.ts hushOf, gaitDraw.ts drawHush): none while it walks, growing as its head lifts to announce a stop, whole
 *     through the stop, its tell and its stamp; none while it stands for him or is out of his view; drawn over him.
 *   - THE RULE SAID AGAIN (GaitDef.remind, gait.ts REMIND): after his 2nd put-back on a stretch, then every 3rd more.
 * Each is RED on the base (ad36ad591) and green after.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEEP_IN, REMIND, gaitX, headUp, hushOf, newGait, printsOf, remindsOn, stepGait, tallOf, type GaitDef, type GaitEvent, type GaitHero, type GaitLink, type GaitSet } from './gait.ts';
import { HUSH, drawHush, gaitSpan, hushAt } from './gaitDraw.ts';
import { GaitPiece, rearmost } from './pieces/gaitPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { RealPlay } from './realPlay.ts';
import { GAIT_LEVEL, GAIT_TOY, TOY, WALK, gaitCfg } from './direct/gaitHarness.ts';
import type { DirectLayout, DirectLevel } from './direct/lay.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';

const DT = 1 / 30;
const SET: GaitSet = { stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, shadow: 0.6, spare: 0, after: 1, beats: [{ steps: 5, stop: 2 }, { steps: 3, stop: 2, kind: 'look' }] };
const DEF: GaitDef = { id: 1, beat: 'giant', x: 2000, y: 500, dir: 1, stride: 50, far: 5000, tall: 300, from: 400, to: 9000, normal: SET, easy: { ...SET, stepS: 0.9 } };
const hero = (x: number, moving = false): GaitHero => ({ x, y: 500, grounded: true, airborne: false, moving });

/** its script alone, the link held by the test */
function script(def: GaitDef, link: GaitLink) {
  const s = newGait(def, false), out: GaitEvent[] = [], prints = printsOf(def);
  let feet = 0;
  const step = (h: GaitHero, n = 1) => { for (let i = 0; i < n; i++) { stepGait(def, SET, s, h, DT, prints, out, link); feet += out.filter((e) => e.kind === 'footfall').length; } };
  return { s, step, feet: () => feet };
}

test('IT KEEPS TO HIM: ahead of him on its script with none of it in his view it begins no step: it stands, all four feet down, not listening, no sign, until KEEP_IN of it is back in his view; then it walks on', () => {
  const link: GaitLink = { unseen: true, shown: 0 };
  const g = script(DEF, link);
  g.step(hero(900), 90);
  assert.deepEqual([g.s.phase, !!g.s.kept, g.s.moved, g.feet()], ['walk', true, 0, 0], '3 s, none of it in his view: it stands where it set off');
  assert.equal(headUp(SET, g.s), 0, 'its head is not lifted: no stop is coming');
  assert.equal(hushOf(DEF, SET, g.s, link), 0, 'no sign: it is not listening');
  Object.assign(link, { unseen: false, shown: KEEP_IN * tallOf(DEF) - 1 });
  g.step(hero(900), 60);
  assert.deepEqual([!!g.s.kept, g.s.moved], [true, 0], 'a sliver of it in his view: it still stands');
  Object.assign(link, { shown: KEEP_IN * tallOf(DEF) });
  g.step(hero(900), Math.round(SET.stepS / DT) + 2);
  assert.deepEqual([!!g.s.kept, g.s.moved, g.feet()], [false, DEF.stride, 1], 'KEEP_IN of it in his view: it walks on, a footfall a step');
});

test('IT KEEPS TO HIM, and only then: not when he is ahead of it, not when it walks toward him; a foot already in the air comes down first', () => {
  const ahead = script(DEF, { unseen: true, shown: 0 });
  ahead.step(hero(3000), 60);
  assert.ok(ahead.s.moved > 0 && !ahead.s.kept, 'he is ahead of it: it walks its script');
  const toward: GaitDef = { ...DEF, dir: -1, x: 6000 };
  const t = script(toward, { unseen: true, shown: 0 });
  t.step(hero(900), 60);
  assert.ok(t.s.moved > 0 && !t.s.kept, 'it walks toward him: it comes on into his view');
  const link: GaitLink = { unseen: false, shown: 400 };
  const mid = script(DEF, link);
  mid.step(hero(900), 12);
  assert.equal(mid.feet(), 0);
  link.unseen = true;
  link.shown = 0;
  mid.step(hero(900), 40);
  assert.deepEqual([mid.feet(), mid.s.moved, !!mid.s.kept], [1, DEF.stride, true], 'the foot in the air came down, then it stood');
});

test('IT HEARS ONLY WHAT IT CAN SEE: a tell whose giant goes out of his view as its head turns lands no stamp; it stands on in its stop', () => {
  const link: GaitLink = { unseen: false, shown: 400 };
  const g = script(DEF, link);
  // (he follows still; in its first stop he moves once the window is open)
  g.step(hero(1500), Math.round((5 * SET.stepS + SET.grace + 0.1) / DT));
  assert.equal(g.s.phase, 'stop');
  g.step(hero(1500, true), 2);
  assert.equal(g.s.phase, 'tell', 'heard while some of it is in his view');
  link.unseen = true;
  link.shown = 0;
  g.step(hero(1500, true), Math.round(SET.tell / DT) + 5);
  assert.deepEqual([g.s.phase, g.s.stamps], ['stop', 0], 'out of his view: no stamp, it stands on in its stop');
});

test('THE SIGN NEAR HIM, read from its script: none while it walks; growing as its head lifts to announce a stop; whole through the stop, the tell and the stamp; none out of his view', () => {
  const link: GaitLink = { unseen: false, shown: 400 };
  const g = script(DEF, link);
  const seen: number[] = [];
  let peakWalk = 0;
  for (let f = 0; f < Math.round((5 * SET.stepS + 1) / DT); f++) {
    g.step(hero(1500));
    const n = hushOf(DEF, SET, g.s, link);
    seen.push(n);
    if (g.s.phase === 'walk' && (5 - g.s.step) * SET.stepS - g.s.t > SET.announce + 0.05) peakWalk = Math.max(peakWalk, n);
  }
  assert.equal(peakWalk, 0, 'no sign while it walks on with no stop coming');
  assert.ok(seen.some((n) => n > 0.2 && n < 0.9), 'it grows in as the stop is announced');
  assert.equal(g.s.phase, 'stop');
  assert.equal(hushOf(DEF, SET, g.s, link), 1, 'whole through the stop');
  link.unseen = true;
  assert.equal(hushOf(DEF, SET, g.s, link), 0, 'none while it is out of his view: it hears nothing then');
});

test('THE SIGN is drawn over his head, a disc and its flake, the size HUSH says; nothing when it is 0', () => {
  const arcs: Array<{ x: number; y: number; r: number }> = [];
  let strokes = 0;
  const ctx = { globalAlpha: 1, lineWidth: 1, lineCap: '', fillStyle: '', strokeStyle: '', save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, fill() {}, stroke() { strokes++; }, arc(x: number, y: number, r: number) { arcs.push({ x, y, r }); } } as unknown as CanvasRenderingContext2D;
  drawHush(ctx, { x: 1000, y: 770 }, 0, false, 0);
  assert.deepEqual([arcs.length, strokes], [0, 0]);
  drawHush(ctx, { x: 1000, y: 770 }, 1, false, 0);
  const c = hushAt({ x: 1000, y: 770 });
  assert.deepEqual(arcs.map((a) => [a.x, a.y, a.r]), [[c.x, c.y, HUSH.r]]);
  assert.ok(c.y + HUSH.r < 770 - 89, 'over his drawn head');
  assert.ok(strokes >= 3, 'its ring and its flake');
});

/** the piece on a host the test holds: where he is, what the view shows, what the guide was told */
function rig(def: GaitDef, heroX: number, view: { x: number; w: number }) {
  const player = { x: heroX, y: def.y, vx: 0, vy: 0, grounded: true, height: 48 };
  const said: Array<{ t: number; text: string }> = [];
  const host = { t: 0, easy: false, player, platforms: [], view: { x: view.x, y: 0, w: view.w, h: 450, zoom: 1 }, frame() {}, show() {}, setBack() {}, respawnAt() {}, shake() {}, say(text: string) { said.push({ t: host.t, text }); } } as unknown as PieceHost & { t: number };
  const piece = new GaitPiece([def], false, {});
  const step = (n = 1) => { for (let i = 0; i < n; i++) { piece.step(DT, host); (host as { t: number }).t += DT; } };
  return { piece, host, player, step, said, run: piece.runs[0] };
}

test('IT HEARS ONLY WHAT IT CAN SEE, on the piece: every giant is told what the engine\'s view shows of it (not only one out of the dark); a move in its window with none of it in the view is no miss; with some of it in the view, a miss', () => {
  // (it walks toward him, so it never stands for him: its first stop, five strides in, is in the view or not by where the view is)
  const def: GaitDef = { ...DEF, dir: -1, x: 2000, from: 400, to: 3000 };
  const play = (view: { x: number; w: number }) => {
    const { piece, player, step, run } = rig(def, 1100, view);
    player.vx = 200;
    step(Math.round((5 * SET.stepS + SET.grace + 0.3) / DT));
    return { misses: run.s.misses, phase: run.s.phase, unseen: run.link.unseen, span: gaitSpan(run.def, run.tall, run.hind, gaitX(run.def, run.s), { x0: 0, x1: 0 }), knocks: piece.knocks.length };
  };
  const out = play({ x: 0, w: 1000 }), inside = play({ x: 800, w: 1000 });
  assert.ok(out.span.x0 > 1000, `out: its drawn box starts at ${Math.round(out.span.x0)}, past the view's right edge`);
  assert.deepEqual([out.unseen, out.misses], [true, 0], 'none of it in the view: it hears nothing');
  assert.deepEqual([inside.unseen, inside.misses >= 1], [false, true], 'some of it in the view: it hears him');
});

test('THE RULE SAID AGAIN: a giant with a line says it after his 2nd put-back on its stretch, then every 3rd more (2, 5, 8), and never otherwise; one with no line says nothing', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(remindsOn), [2, 5, 8]);
  assert.deepEqual(REMIND, { first: 2, every: 3 });
  for (const line of ['When it walks, we walk.', undefined]) {
    const def: GaitDef = { ...DEF, remind: line };
    const { piece, player, step, said, host } = rig(def, 1500, { x: 1000, w: 2000 });
    // (his thumb is down the whole time: every stop hears him, turns its head and stamps; the put-back is the host's, he stays put)
    player.vx = 200;
    const when: number[] = [];
    let n = 0;
    for (let f = 0; f < 30 * 120 && piece.knocks.length < 9; f++) {
      step();
      if (piece.knocks.length > n) { n = piece.knocks.length; if (said.length > when.length) when.push(n); }
      void host;
    }
    assert.ok(piece.knocks.length >= 9, `${piece.knocks.length} put-backs`);
    if (line) {
      assert.deepEqual(when, [2, 5, 8], 'said on the put-backs it is due on');
      assert.ok(said.every((q) => q.text === line));
    } else assert.equal(said.length, 0);
  }
});

/** the toy row in the real engine with its own camera running (realPlay.ts once turned it off), at a phone's size */
function toy(size: { w: number; h: number }) {
  const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
  const e = sim.e as unknown as { updateCamera?: unknown; canvas: { getBoundingClientRect: () => object }; resizeCanvas: () => void; camera: { x: number; viewportWidth: number } };
  delete e.updateCamera;
  e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
  e.resizeCanvas();
  const piece = (sim.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
  return { sim, cam: e.camera, piece, walk: piece.runs[0] };
}

test('THE TOY ROW, PLAYED upright (390x844), the real engine and its camera: he stands back at its stretch\'s start; no step of it begins while the whole of it is out of his view; it stands for him; he walks up and it walks on; it never hears him with none of it in his view', () => {
  withGaitToy(() => {
    const { sim, cam, walk } = toy({ w: 390, h: 844 });
    sim.useRealInput();
    sim.stand(WALK.from + 20, TOY.floor);
    const stepF = Math.round(walk.set.stepS / DT);
    const unseen: boolean[] = [];
    let feet = 0, bad = 0, heardUnseen = 0, misses = 0, keptSeen = 0, walkedOn = false;
    const view = () => {
      const S = gaitSpan(walk.def, walk.tall, walk.hind, gaitX(walk.def, walk.s), { x0: 0, x1: 0 });
      return S.x1 < cam.x || S.x0 > cam.x + cam.viewportWidth;
    };
    for (let f = 0; f < 30 * 40; f++) {
      // (20 s standing back; then he walks up toward it)
      const up = f >= 30 * 20 && (walk.s.kept || walk.s.phase !== 'walk' || !walkedOn);
      sim.frame({ right: up && walk.s.phase === 'walk' });
      const u = view();
      unseen.push(u);
      if (walk.s.feet > feet) {
        feet = walk.s.feet;
        // (a step that began with the whole of it out of his view: its lift, a step ago, and the frames either side)
        const b = unseen.length - 1 - stepF;
        if (b >= 1 && unseen[b - 1] && unseen[b] && unseen[b + 1]) bad++;
      }
      if (walk.s.misses > misses) { misses = walk.s.misses; if (u) heardUnseen++; }
      if (walk.s.kept) keptSeen++;
      if (f >= 30 * 20 && keptSeen && !walk.s.kept) walkedOn = true;
    }
    assert.equal(bad, 0, `${bad} steps began with the whole of it out of his view`);
    assert.ok(keptSeen > 30, `it stood for him (${keptSeen} frames)`);
    assert.ok(walkedOn, 'he came up and it walked on');
    assert.equal(heardUnseen, 0, 'never heard with none of it in his view');
  });
});

test('THE RULE SAID AGAIN on the toy row, PLAYED in the real engine (the walker given a line): a thumb held down on its stretch is put back again and again, and the guide is handed the line after his 2nd put-back, then the 5th and the 8th, a must on every help setting', () => {
  const LINE = 'When it walks, we walk. When it stops, we freeze.';
  const level: DirectLevel = { ...GAIT_LEVEL, layouts: GAIT_LEVEL.layouts.map((l) => ({ normal: withLine(l.normal, LINE), easy: withLine(l.easy, LINE) })) };
  withGaitToy(() => {
    const { sim, piece } = toy({ w: 390, h: 844 });
    sim.useRealInput();
    const musts: string[] = [];
    const og = (sim.e as unknown as { callbacks: { onGuide?: (...a: unknown[]) => void } }).callbacks;
    const was = og.onGuide;
    og.onGuide = (...a: unknown[]) => { const o = a[3] as { warn?: true } | undefined; if (a[0] === LINE && o?.warn) musts.push(LINE); was?.(...a); };
    sim.stand(WALK.from + 20, TOY.floor);
    const at: number[] = [];
    let n = 0, lifts = false;
    for (let f = 0; f < 30 * 120 && piece.knocks.length < 8; f++) {
      // (put back, the push he was caught with is an old one and does nothing (freshThumb.ts): this hand lifts for a frame and pushes again, every time)
      sim.frame(lifts ? {} : { right: true });
      lifts = piece.knocks.length > n;
      if (piece.knocks.length > n) { n = piece.knocks.length; if (sim.said.filter((q) => q.text === LINE).length > at.length) at.push(n); }
    }
    assert.ok(piece.knocks.every((k) => k.id === piece.runs[0].def.id) && piece.knocks.length >= 8, `${piece.knocks.length} put-backs, all on its stretch`);
    assert.deepEqual(at, [2, 5, 8], 'the line on the put-backs it is due on');
    assert.equal(musts.length, 3, 'each handed to the guide as a must (every help setting)');
  }, level);
  // THE HELD THUMB ITSELF: put back once, 60 s of it do nothing, and so the line is never due; a new push moves him
  withGaitToy(() => {
    const { sim, piece } = toy({ w: 390, h: 844 });
    sim.useRealInput();
    sim.stand(WALK.from + 20, TOY.floor);
    for (let f = 0; f < 30 * 20 && !piece.knocks.length; f++) sim.frame({ right: true });
    for (let f = 0; f < 30 * 60; f++) sim.frame({ right: true });
    assert.equal(piece.knocks.length, 1);
    assert.ok(Math.abs(sim.p.x - piece.knocks[0].to.x) < 3 && !sim.said.some((q) => q.text === LINE));
    sim.frame({});
    for (let i = 0; i < 6; i++) sim.frame({ right: true });
    assert.ok(sim.p.x > piece.knocks[0].to.x + 8, 'a new push');
  }, level);
});

/** the toy's layout with its walker given the rule's line */
function withLine(l: DirectLayout, line: string): DirectLayout {
  return { ...l, beats: l.beats.map((b) => ({ ...b, giants: b.giants?.map((g) => (g.x === WALK.x ? { ...g, remind: line } : g)) })) };
}

/**
 * A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM (ENG-33R, the bare new player's second dead end: a slow child under 3-3's body 2,
 * which had reached its path's end and marked time over him, walked into that foot coming down in place 8 times on one print and the
 * harness took him on). On the piece with a host the test holds: one that walks toward him reaches its path's end and marks time; he
 * stands still on the print of each of its feet in turn, then a child's slow walk takes him through under it. RED on the base (115ed27b1).
 */
function markTime(stand: boolean, foot: number) {
  const def: GaitDef = { ...DEF, dir: -1, x: 2000, far: 250, from: 400, to: 3000 };
  const { piece, player, step, run } = rig(def, 1200, { x: 1000, w: 2000 });
  // (it walks its 5 strides toward him and stops; he waits well short of it)
  step(Math.round((5 * SET.stepS + 2.5) / DT));
  const end = gaitX(run.def, run.s);
  player.x = run.feet[foot];
  const feet0 = run.s.feet, under = { frames: 0 };
  // (ENG-33U: the longest it went, walking, with no footfall, and the frames its step's clock stood still while it walked)
  let quiet = 0, quietMost = 0, frozen = 0, feetWas = run.s.feet, tWas = run.s.t, whole = 0, offShadow = 0;
  for (let f = 0; f < 30 * 14; f++) {
    // (the slow walker keeps the rule: he moves, 36 px a second, only while no sign shows over him)
    if (!stand) { const go = piece.hush(player.x).n === 0; player.vx = go ? 36 : 0; if (go) player.x += 1.2; }
    // (where the foot in the air will come down, as its shadow shows it, the frame before it lands)
    const L = piece.landing(run), at = L ? L.x : NaN, inAir = run.s.foot % 4;
    step();
    if (run.s.feet !== feetWas && !Number.isNaN(at) && Math.abs(run.feet[inAir] - at) > 0.5) offShadow++;
    if (Math.abs(player.x - run.feet[run.s.foot % 4]) < 40) under.frames++;
    if (run.s.whole) whole++;
    quiet = run.s.phase === 'walk' && run.s.feet === feetWas ? quiet + 1 : 0;
    quietMost = Math.max(quietMost, quiet);
    if (run.s.phase === 'walk' && run.s.t === tWas) frozen++;
    feetWas = run.s.feet;
    tWas = run.s.t;
  }
  return { end, trod: run.trod, knocks: piece.knocks.length, footfalls: run.s.feet - feet0, phase: run.s.phase, moved: run.s.moved, quietMost, frozen, whole, offShadow };
}

test('A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM, AND NEVER WAITS FOR HIM (ENG-33R; ENG-33U): one that walks toward him marks time at its path\'s end; he stands still on the print of each of its four feet in turn: the foot by him does not lift (a still step: it would come down on its own print, and he is in its reach), the others go on marking time, its clock never stands still and a foot of it comes down within 3 steps; none lands on him; a child\'s slow walk through under it, moving only while no sign shows, is never put back', () => {
  for (let foot = 0; foot < 4; foot++) {
    const q = markTime(true, foot);
    assert.equal(q.end, 2000 - 250, `foot ${foot}: it had reached its path's end and marks time`);
    // (set down on the print of the foot that was in the air, that foot takes a whole step a stride on, and it marks time there: it
    //  never takes the ground back. Any other foot: it marks time where it is)
    assert.equal(q.moved, q.whole > 0 ? 250 + DEF.stride : 250, `foot ${foot}: where it marks time (moved ${q.moved}, ${q.whole} frames of a whole step)`);
    assert.equal(q.offShadow, 0, `foot ${foot}: feet that came down anywhere but where their shadow showed`);
    assert.deepEqual([q.trod, q.knocks], [0, 0], `foot ${foot}: standing still on its print: feet on him, put back (footfalls meanwhile ${q.footfalls})`);
    // (ENG-33U: ENG-33R kept that foot and held the step's clock while he stood there: it waited for him for good)
    assert.equal(q.frozen, 0, `foot ${foot}: frames its step's clock stood still while it walked`);
    assert.ok(q.footfalls >= 4 && q.quietMost <= Math.round((3 * SET.stepS) / DT) + 1, `foot ${foot}: ${q.footfalls} footfalls in 14 s; the longest it walked with none was ${(q.quietMost * DT).toFixed(2)} s (3 steps: ${(3 * SET.stepS).toFixed(1)} s)`);
  }
  for (let foot = 0; foot < 4; foot++) {
    const q = markTime(false, foot);
    assert.deepEqual([q.trod, q.knocks], [0, 0], `slow walk from foot ${foot}'s print, moving only while no sign shows: feet on him, put back (footfalls meanwhile ${q.footfalls})`);
  }
});

/**
 * A STILL STEP AT THE HALF-STEP (ENG-33U; the lead's careful player on 3-3, Normal: he stood a pace behind its hind foot through its look
 * back, its half-step's foot was that foot, ENG-33R's hold kept it and held the step's clock, it stood frozen with its head low and he
 * stood with it, 338 s). On the piece with a host the test holds: one that walks his way with a half-step in its script; as the half-step
 * begins he stands at the heel of the foot due. RED on the base (e7924ecf8): its clock stood still and the stop never came.
 */
const HALF: GaitSet = { ...SET, beats: [{ steps: 3, stop: 2 }, { steps: 1, stop: 1.8, half: true }] };
function halfStep(at: 'heel' | 'far' | 'set under') {
  const def: GaitDef = { ...DEF, normal: HALF, easy: { ...HALF, stepS: 0.9 } };
  const { piece, player, step, run } = rig(def, 450, { x: 0, w: 4000 });
  // (he stands far back until its half-step's walk is about to begin on its hindmost foot, as on 3-3: the foot he follows a pace behind)
  const due = () => run.feet[run.s.foot % 4] === rearmost(run);
  for (let f = 0; f < 30 * 60 && !(run.s.phase === 'stop' && run.s.beat % 2 === 0 && run.s.t >= run.s.stopLen - 2 * DT && due()); f++) step();
  const ph0: string = run.s.phase;
  assert.ok(ph0 === 'stop' && due(), 'its half-step is about to begin on its hindmost foot');
  const i = run.s.foot % 4, print = run.feet[i];
  player.x = at === 'heel' ? print - def.dir * 10 : rearmost(run) - def.dir * 400;
  const feet0 = run.s.feet, beat0 = run.s.beat;
  let stillFrames = 0, inAir = 0, frozen = 0, tWas = NaN, convertedLeft = NaN, headTop = 0, offShadow = 0, feetWas = run.s.feet;
  const seen: string[] = [];
  for (let f = 0; f < 30 * 8; f++) {
    // (set under it: once the foot has lifted, far from him, he is set down on its print: a put-back's or a respawn's place)
    if (at === 'set under' && run.s.phase === 'walk' && run.s.beat === beat0 + 1 && run.s.t > 0.3 && !run.s.whole && Number.isNaN(convertedLeft)) player.x = print - def.dir * 10;
    // (where the foot in the air will come down, as its shadow shows it, the frame before it lands)
    const L = piece.landing(run), land = L ? L.x : NaN, air = run.s.foot % 4;
    step();
    if (run.s.feet !== feetWas && !Number.isNaN(land) && Math.abs(run.feet[air] - land) > 0.5) offShadow++;
    feetWas = run.s.feet;
    if (run.s.phase === 'walk' && run.s.beat === beat0 + 1) {
      if (run.s.still) stillFrames++;
      if (piece.landing(run)) inAir++;
      if (run.s.t === tWas) frozen++;
      headTop = Math.max(headTop, headUp(run.set, run.s));
      if (run.s.whole && Number.isNaN(convertedLeft)) convertedLeft = piece.landing(run)!.left;
    }
    tWas = run.s.t;
    if (!seen.length || seen[seen.length - 1] !== run.s.phase) seen.push(run.s.phase);
  }
  return { run, piece, print, foot: i, stillFrames, inAir, frozen, headTop, seen, footfalls: run.s.feet - feet0, convertedLeft, trod: run.trod, knocks: piece.knocks.length, offShadow };
}

test('A STILL STEP AT THE HALF-STEP (ENG-33U): he stands at the heel of the foot its half-step is due on: that foot does not lift (no foot in the air, no shadow), the step passes on its own clock with its head coming up for the stop, the stop comes on time, and the walk on after it lifts that same foot and lands it a stride on, clear of him. Far from him the half-step lifts as it always did. Nothing lands on him', () => {
  const heel = halfStep('heel');
  assert.ok(heel.stillFrames >= Math.round(SET.stepS / DT) - 2, `at its heel: a still step (${heel.stillFrames} frames)`);
  assert.equal(heel.frozen, 0, 'its step\'s clock never stood still (ENG-33R held it for as long as he stood there)');
  assert.ok(heel.headTop > 0.9, `its head came up for the stop through the still step (${heel.headTop.toFixed(2)})`);
  assert.deepEqual(heel.seen.slice(0, 4), ['stop', 'walk', 'stop', 'walk'], 'the still step, then the stop, then the walk on');
  assert.ok(heel.footfalls >= 2, `the walk on: ${heel.footfalls} footfalls after the still step`);
  assert.ok(Math.abs(heel.run.feet[heel.foot] - heel.print) >= 3 * DEF.stride, `that foot came down a stride on (${heel.print} to ${heel.run.feet[heel.foot]})`);
  assert.deepEqual([heel.trod, heel.knocks], [0, 0], 'feet on him, put back');
  const far = halfStep('far');
  assert.equal(far.stillFrames, 0, 'far from him: no still step');
  assert.ok(far.inAir >= Math.round(SET.stepS / DT) - 2, `far from him: its half-step's foot lifted (${far.inAir} frames in the air)`);
  assert.equal(far.run.feet[far.foot] === far.print || far.footfalls > 1, true, 'its half-step came back down on its own print');
});

test('SET DOWN UNDER A FOOT THAT GAINS NO GROUND (ENG-33U): its half-step\'s foot is in the air when he is set down on its print (a put-back\'s or a respawn\'s place): it never comes down on him and never waits: it takes a whole step, a stride on, its shadow showing its full lead on that print first', () => {
  const q = halfStep('set under');
  assert.ok(!Number.isNaN(q.convertedLeft), 'it took a whole step');
  assert.ok(q.convertedLeft >= SET.shadow - 1e-9, `the new print's shadow had its full lead (${q.convertedLeft.toFixed(2)} s, shadow ${SET.shadow} s)`);
  assert.equal(q.frozen, 0, 'its step\'s clock never stood still');
  assert.ok(Math.abs(q.run.feet[q.foot] - q.print) >= 3 * DEF.stride, `that foot came down a stride on (${q.print} to ${q.run.feet[q.foot]})`);
  assert.deepEqual([q.trod, q.knocks, q.offShadow], [0, 0, 0], 'feet on him, put back, feet that came down anywhere but where their shadow showed');
});
