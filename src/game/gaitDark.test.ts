/**
 * OUT OF THE DARK AND BACK INTO IT (ENG-33J; gait.ts GaitDef.fromDark, intoDark; pieces/gaitPiece.ts): one creature walking a circle
 * is laid as several bodies, and only one of them is ever there. A body that comes out of the dark is NOTHING until he comes to its
 * stretch (not drawn, no print, no shadow, no frame, no foot), then walks in from past the view's edge; one that goes into the dark
 * walks on past its stretch and is GONE for good the step the whole of it is out of the view. Nothing appears or goes on the screen.
 *   - the piece on a host whose view the test holds (every paint call recorded): the two faults of the base, the walk-in, the hand-over
 *     of one creature's bodies, what "the drawn box" is (every coordinate the drawer paints, every pose, both ways), the lay's refusals;
 *   - the DARK ROW (direct/gaitHarness.ts DARK_LEVEL) PLAYED in the real engine with its own camera, upright and sideways, Normal and
 *     Easy: never two giants in view, and no body appears or goes with any of its box in the view.
 * Rows that say neither word are today's rows: gaitRow, gaitRest, gaitDraw, gaitFollowCam, gaitCamera and gaitTime's tests, unchanged.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DARK, DARK_LEVEL, EASY, GAIT_TOY, NORMAL, TOY, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { layDirect, type DirectLayout, type Giant } from './direct/lay.ts';
import { DARK_S, checkGait, darkOf, darkStrides, gaitX, gaitsFaults, listening, walkOffEnd, walkOffFaults, walkingIn, type GaitDef, type GaitSet } from './gait.ts';
import { DARK_PAD, drawFootShadow, drawGait, gaitSpan } from './gaitDraw.ts';
import { GaitPiece, has, rearmost, type GaitRun } from './pieces/gaitPiece.ts';
import { footBeat } from './footBeat.ts';
import type { PieceHost } from './stagePiece.types.ts';

const DT = 1 / 30;
const SET: GaitSet = { stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, shadow: 0.6, spare: 0, after: 1, beats: [{ steps: 5, stop: 2 }, { steps: 3, stop: 2, kind: 'look' }, { steps: 2, stop: 1.4, kind: 'sniff' }, { steps: 1, stop: 1.6, half: true }] };
const BASE: GaitDef = { id: 1, beat: 'giant', x: 2000, y: 500, dir: -1, stride: 50, far: 1500, tall: 300, from: 1000, to: 3000, normal: SET, easy: { ...SET, stepS: 0.9, beats: SET.beats.slice(0, 3) } };

/** a canvas that only remembers WHERE it was painted on: the left and right of every path filled or stroked (a stroke's own width,
 *  an ellipse's and an arc's radius and a curve's control points counted: never less than what shows) */
function recorder() {
  const R = { x0: Infinity, x1: -Infinity, paints: 0, alpha: 1 };
  let p0 = Infinity, p1 = -Infinity;
  const see = (x: number, r = 0) => { p0 = Math.min(p0, x - r); p1 = Math.max(p1, x + r); };
  // (`alpha`: the faintest anything was painted this frame: a giant the dark is closing over; its prints are painted whole)
  const put = (grow: number) => { if (p0 <= p1) { R.x0 = Math.min(R.x0, p0 - grow); R.x1 = Math.max(R.x1, p1 + grow); R.paints++; R.alpha = Math.min(R.alpha, ctx.globalAlpha); } };
  const saved: number[] = [];
  const ctx = {
    lineWidth: 1, lineCap: '', lineJoin: '', fillStyle: '', strokeStyle: '', globalAlpha: 1,
    save() { saved.push(ctx.globalAlpha); }, restore() { ctx.globalAlpha = saved.pop() ?? 1; },
    beginPath() { p0 = Infinity; p1 = -Infinity; },
    moveTo(x: number) { see(x); }, lineTo(x: number) { see(x); },
    quadraticCurveTo(cx: number, _cy: number, x: number) { see(cx); see(x); },
    bezierCurveTo(ax: number, _ay: number, bx: number, _by: number, x: number) { see(ax); see(bx); see(x); },
    ellipse(x: number, _y: number, rx: number, ry: number) { see(x, Math.max(rx, ry)); },
    arc(x: number, _y: number, r: number) { see(x, r); },
    fill() { put(0); }, stroke() { put(this.lineWidth / 2); },
  };
  return { R, ctx: ctx as unknown as CanvasRenderingContext2D, clear() { R.x0 = Infinity; R.x1 = -Infinity; R.paints = 0; R.alpha = 1; } };
}

/** the piece on a host the test holds: where he is, what the view shows */
function rig(defs: GaitDef[], heroX: number, view: { x: number; w: number }) {
  const player = { x: heroX, y: defs[0].y, vx: 0, vy: 0, grounded: true, height: 48 };
  const framed: number[] = [];
  const v = { x: view.x, y: 0, w: view.w, h: 450, zoom: 1 };
  const host = { t: 0, easy: false, player, platforms: [], view: v, frame() { framed.push(host.t); }, setBack() {}, respawnAt() {}, shake() {} } as unknown as PieceHost & { t: number };
  const stage = {};
  const piece = new GaitPiece(defs, false, stage);
  const rec = recorder();
  const step = () => { piece.step(DT, host); (host as { t: number }).t += DT; };
  /** what the piece paints this frame, both its layers */
  const draw = () => { rec.clear(); piece.draw(rec.ctx, 'world', host); piece.draw(rec.ctx, 'front', host); return rec.R; };
  const span = (r: GaitRun) => gaitSpan(r.def, r.tall, r.hind, gaitX(r.def, r.s), { x0: 0, x1: 0 });
  const shows = (r: GaitRun) => { const S = span(r); return has(r) && S.x1 >= v.x && S.x0 <= v.x + v.w; };
  return { piece, host, player, v, step, draw, span, shows, framed, beat: (name: string) => footBeat(stage, name) };
}

test('RED ON THE BASE, a waiting body drawn early: one that comes out of the dark is NOTHING before he comes to its stretch, with the place it will start in the middle of the view: not a path painted, no print, no frame asked, no footfall', () => {
  const { piece, step, draw, framed, beat } = rig([{ ...BASE, fromDark: true }], 600, { x: 1600, w: 800 });
  const r = piece.runs[0];
  let paints = 0;
  for (let f = 0; f < 90; f++) { step(); paints += draw().paints; }
  assert.deepEqual([r.s.phase, has(r), paints, r.used.length, framed.length, beat('giant').steps], ['wait', false, 0, 0, 0, 0], 'phase, has a body, paths painted in 90 frames, prints on the floor, frames asked, footfalls');
});

test('RED ON THE BASE, a body past its end still drawn: one that goes into the dark walks on past his stretch with no stop, and is GONE for good: the step the whole of its drawn box is out of the view, or, kept in view, when the dark has closed over it past its path\'s end. Nothing painted, no footfall, no frame, ever after', () => {
  for (const dir of [1, -1] as const) for (const seen of [true, false]) {
    // (it walks the way he goes, or toward him and on behind him; `seen`: the view holds its whole way, or he looks away from it)
    const def: GaitDef = dir > 0 ? { ...BASE, dir, x: 600, from: 300, to: 1200, far: 500, intoDark: true } : { ...BASE, dir, x: 1700, from: 300, to: 1200, far: 500, intoDark: true };
    const { piece, player, v, step, draw, span, framed, beat } = rig([def], 400, seen ? { x: -2000, w: 6000 } : { x: 300, w: 1200 });
    const r = piece.runs[0], ph = (): string => r.s.phase, tag = `dir ${dir}, ${seen ? 'kept in view' : 'he looks away'}:`;
    for (let f = 0; f < 10; f++) step();
    assert.equal(ph(), 'walk', `${tag} he is on its stretch and it walks`);
    player.x = 1300;
    // (he looks away: the view turns from it once it is well on its way)
    let wentAt = -1, stops = 0, shown = 0, dimWas = 0, alphaWas = 1, fadeFrames = 0;
    for (let f = 0; f < 30 * 120 && wentAt < 0; f++) {
      if (!seen && f === 90) v.x = dir > 0 ? -1500 : 2600;
      const was = has(r);
      step();
      if (ph() !== 'home' && ph() !== 'gone') stops++;
      const S = span(r), inView = S.x1 >= v.x && S.x0 <= v.x + v.w;
      if (inView) shown++;
      if (was && !has(r)) {
        wentAt = f;
        // (NO POP: on the frame it went it was out of the view, or the frame before showed it all but nothing)
        assert.ok(!inView || alphaWas < 0.01, `${tag} on the frame it went its box ${S.x0.toFixed(0)}..${S.x1.toFixed(0)} was ${inView ? 'in' : 'outside'} the view ${v.x}..${v.x + v.w}, and the frame before painted it at ${alphaWas.toFixed(4)} of itself`);
        assert.equal(seen, dimWas > 0.9, `${tag} the dark had closed ${dimWas.toFixed(2)} over it`);
      }
      const R = draw();
      if (has(r)) {
        const dim = darkOf(def, r.set, r.s);
        // (the dark only ever closes: it is never painted stronger than the frame before)
        if (inView && dim > 0) { fadeFrames++; assert.ok(R.alpha <= alphaWas + 1e-9 && R.alpha < 1, `${tag} frame ${f}: painted at ${R.alpha.toFixed(3)} of itself, the frame before ${alphaWas.toFixed(3)}`); alphaWas = R.alpha; }
        dimWas = dim;
      }
    }
    assert.ok(wentAt > 0 && ph() === 'gone', `${tag} it is gone (frame ${wentAt}, phase ${ph()})`);
    assert.equal(stops, 0, `${tag} it walked off with no stop`);
    if (seen) {
      assert.ok(Math.abs(fadeFrames - DARK_S * 30) <= 2, `${tag} the dark closed over it in ${fadeFrames} frames (${DARK_S} s)`);
      assert.ok(r.s.moved > def.far && r.s.moved <= def.far + darkStrides(def) * def.stride, `${tag} it walked on past its path's end, ${(r.s.moved - def.far) / def.stride} strides (never more than ${darkStrides(def)})`);
      assert.ok((gaitX(def, r.s) - walkOffEnd(def)!) * dir <= 0, `${tag} and never past where the lay says its walk off ends (x ${walkOffEnd(def)})`);
    } else assert.ok(shown > 60, `${tag} it was seen walking off, ${shown} frames`);
    // (gone for good: he walks back along the whole floor and nothing of it is there: only the prints it laid)
    const feet = beat('giant').steps, asked = framed.length;
    for (let f = 0; f < 300; f++) {
      player.x = 1300 + (dir > 0 ? f * 12 : -f * 4);
      v.x = player.x - 300;
      v.w = 800;
      step();
      const R = draw();
      assert.equal(has(r), false);
      // (what is painted now is prints alone, whole: none faint, none the size of a body)
      assert.ok(R.paints === 0 || (R.alpha === 1 && R.x1 - R.x0 <= v.w + 200), 'only prints');
    }
    assert.deepEqual([beat('giant').steps, framed.length, r.s.phase], [feet, asked, 'gone'], `${tag} footfalls, frames asked and phase after it went`);
  }
});

test('a CLOSING that goes into the dark, kept in view the whole way: after its last stamp and its `out` footfalls the dark closes over it as it walks on, in DARK_S, and it is gone; it never walks past where the lay says its walk off ends', () => {
  for (const easy of [false, true]) {
    const set: GaitSet = { ...SET, stepS: easy ? 0.9 : 0.8, beats: [{ steps: 2, stop: 0 }], hold: 1 };
    const def: GaitDef = { ...BASE, dir: 1, x: 2000, from: 1500, to: 2400, far: 100, normal: { ...set, stepS: 0.8 }, easy: { ...set, stepS: 0.9 }, closing: { sniff: 0.6, steps: 2, out: 2, wall: 9 }, intoDark: true };
    assert.deepEqual(checkGait(def), []);
    const { piece, step, draw } = rig([def], 1600, { x: -2000, w: 9000 });
    const r = piece.runs[0], tag = easy ? 'easy:' : 'normal:';
    r.set = set;
    let alphaWas = 1, fadeFrames = 0, wentAt = -1, wholeAfterOut = 0;
    for (let f = 0; f < 30 * 60 && wentAt < 0; f++) {
      const was = has(r);
      step();
      if (was && !has(r)) { wentAt = f; assert.ok(alphaWas < 0.01, `${tag} the frame before it went painted it at ${alphaWas.toFixed(4)} of itself`); break; }
      const R = draw(), dim = darkOf(def, set, r.s);
      if (dim > 0) { fadeFrames++; assert.ok(R.alpha <= alphaWas + 1e-9 && R.alpha < 1, `${tag} frame ${f}: painted at ${R.alpha.toFixed(3)}, the frame before ${alphaWas.toFixed(3)}`); alphaWas = R.alpha; }
      else if (r.s.phase === 'off' && r.s.step >= 4) wholeAfterOut++;
    }
    assert.ok(wentAt > 0 && r.s.broke && r.s.phase === 'gone', `${tag} its stamp broke the wall and it is gone (frame ${wentAt})`);
    assert.ok(Math.abs(fadeFrames - DARK_S * 30) <= 2 && wholeAfterOut <= 1, `${tag} the dark closed over it in ${fadeFrames} frames (${DARK_S} s), from its \`out\`th footfall on`);
    assert.ok(gaitX(def, r.s) > def.x + def.far + 4 * def.stride && gaitX(def, r.s) <= walkOffEnd(def)!, `${tag} its lead foot stood last at x ${gaitX(def, r.s)}: past its out (x ${def.x + def.far + 4 * def.stride}), not past where the lay says its walk off ends (x ${walkOffEnd(def)})`);
  }
});

test('it WALKS IN from past the view\'s edge: where its `x` would show as he comes to its stretch, it sets off a whole number of four strides further back, walks in to `x` with no stop, and its script starts there with the foot it would have lifted; where `x` is out of the view it sets off from `x`', () => {
  for (const dir of [1, -1] as const) for (const wide of [false, true]) {
    // (he comes to its stretch at 1000; it would stand 10 strides and its head's reach past him the way he looks at it)
    const def: GaitDef = { ...BASE, dir, x: dir < 0 ? 2000 : 0, from: dir < 0 ? 1000 : 1000, to: dir < 0 ? 3000 : -1000, fromDark: true };
    const view = wide ? { x: -400, w: 2800 } : { x: 800, w: 400 };
    const { piece, player, v, step, draw, span, shows } = rig([def], dir < 0 ? 990 : 1010, view);
    const r = piece.runs[0], tag = `dir ${dir}, ${wide ? 'its x in the view' : 'its x out of the view'}:`;
    for (let f = 0; f < 5; f++) { step(); assert.equal(draw().paints, 0); }
    // (he walks onto its stretch: a step's worth, not a put-back)
    player.x = dir < 0 ? 1010 : 990;
    step();
    const back = -r.s.moved, S = span(r);
    assert.equal(has(r), true, `${tag} he came to its stretch and it is there`);
    assert.equal(shows(r), false, `${tag} on the frame it appeared its box ${S.x0.toFixed(0)}..${S.x1.toFixed(0)} was outside the view ${v.x}..${v.x + v.w}`);
    if (!wide) assert.equal(back, 0, `${tag} it set off from its x`);
    else {
      assert.ok(back > 0 && back % (4 * def.stride) === 0, `${tag} it set off ${back} px back, a whole number of four strides`);
      assert.ok(dir < 0 ? S.x0 - (v.x + v.w) < 4 * def.stride + 2 : v.x - S.x1 < 4 * def.stride + 2, `${tag} and no further back than it had to`);
    }
    // (it walks in: a footfall every step, no stop, to its x; there its script starts: its first beat's five footfalls, then the stop)
    let stopsIn = 0, at0 = -1, firstStop = -1, falls = 0;
    const steps0 = r.s.feet;
    for (let f = 0; f < 30 * 60 && firstStop < 0; f++) {
      const wasIn = walkingIn(r.s);
      step();
      draw();
      if (wasIn && r.s.phase !== 'walk') stopsIn++;
      if (at0 < 0 && r.s.moved >= 0) { at0 = f; falls = r.s.feet - steps0; assert.deepEqual([r.s.step, r.s.beat, r.s.foot % 4, gaitX(def, r.s)], [0, 0, 0, def.x], `${tag} at its x: no footfall of its script counted yet, its first beat, its first foot, standing on x`); }
      if (r.s.phase === 'stop') firstStop = f;
      for (const ux of r.used) assert.equal(Math.abs(Math.round((ux - def.x) / def.stride) % 2), 1, `${tag} a print at ${ux} is on its one line (every second stride's place)`);
    }
    assert.equal(stopsIn, 0, `${tag} no stop as it walked in`);
    assert.equal(falls, back / def.stride, `${tag} ${falls} footfalls to walk in ${back} px`);
    assert.equal(gaitX(def, r.s), def.x + dir * 5 * def.stride, `${tag} its first stop is five strides past its x, as the row says`);
    assert.ok(r.used.length > 0, `${tag} its prints are on the floor as its feet lay them (${r.used.length})`);
  }
});

test('it hears nothing while the whole of it is out of the view: a move in its listen window is a miss only once some of it shows', () => {
  const def: GaitDef = { ...BASE, fromDark: true };
  const run = (w: number) => {
    const { piece, player, step } = rig([def], 1050, { x: 800, w });
    // (his thumb is down the whole time: stillness reads his speed)
    player.vx = 200;
    for (let f = 0; f < 30 * 5; f++) step();
    return piece.runs[0].s;
  };
  // (its first stop, five strides in, is at 1750 from 4 s to 6 s: its head's reach is 264 px ahead of that, at 1486: outside a view
  //  that ends at 1200, inside one that ends at 1600. Its x, 2000, is outside both: it set off from there)
  assert.deepEqual([run(400).misses, run(400).phase, run(400).moved], [0, 'stop', 250], 'out of the view: stopped, its window open, and it hears nothing');
  assert.deepEqual([run(800).misses, run(800).moved], [1, 250], 'in the view: it hears him');
});

test('ONE CREATURE, ONE BODY: one that comes out of the dark does not come while another body of its beat is still about; on the step that one is gone, it sets off, past the view\'s edge. Never two bodies, and no body appears or goes in the view', () => {
  const A: GaitDef = { ...BASE, id: 1, dir: 1, x: 600, from: 300, to: 500, far: 200, intoDark: true };
  // (the second's stretch starts past where the first's walk off ends, x 950: the lay holds that)
  const B: GaitDef = { ...BASE, id: 2, dir: -1, x: 1500, from: 1000, to: 2600, fromDark: true, intoDark: true };
  assert.deepEqual(gaitsFaults([A, B]), []);
  const { piece, player, v, step, draw, shows } = rig([A, B], 400, { x: 500, w: 800 });
  const [a, b] = piece.runs;
  for (let f = 0; f < 5; f++) step();
  // (he is past the first one's stretch and inside the second's at once: the first walks off through the view)
  player.x = 1050;
  let both = 0, heldFrames = 0, bAt = -1, aGone = -1, dimA = 0;
  for (let f = 0; f < 30 * 90 && bAt < 0; f++) {
    const hadA = has(a), hadB = has(b);
    step();
    draw();
    if (has(a) && has(b)) both++;
    if (has(a) && b.s.phase === 'wait') heldFrames++;
    // (the first goes in the view here, the dark closed over it: it was painted at nothing the frame before)
    if (hadA && !has(a)) { aGone = f; assert.ok(!shows(a) || dimA > 0.97, `the first went with the dark ${dimA.toFixed(3)} closed over it`); }
    dimA = darkOf(A, a.set, a.s);
    if (!hadB && has(b)) { bAt = f; assert.equal(shows(b), false, 'the second appeared outside the view'); }
  }
  assert.ok(heldFrames > 100, `the second waited in the dark while the first walked off (${heldFrames} frames)`);
  assert.deepEqual([both, bAt - aGone], [0, 0], 'frames with two bodies; the second set off on the very step the first was gone');
  assert.ok(-b.s.moved > 0 && v.x + v.w < gaitX(B, b.s) - 0.8 * 300, 'its x (1500) showed, so it set off from further back');
});

test('THE DRAWN BOX holds every coordinate the drawer paints, in every pose, both ways: walking, the foot in the air and its shadow, a stop\'s look back and sniff, the half-step, the tell and the stamp\'s dust, walking off, lying down and asleep', () => {
  for (const dir of [1, -1] as const) for (const kind of ['script', 'sleeps', 'intoDark'] as const) {
    const def: GaitDef = { ...BASE, dir, x: dir > 0 ? 2000 : 8000, from: dir > 0 ? 400 : 9600, to: dir > 0 ? 6000 : 4000, far: 1500, ...(kind === 'sleeps' ? { sleeps: true as const } : kind === 'intoDark' ? { intoDark: true as const } : {}) };
    const { piece, player, host, step } = rig([def], dir > 0 ? 900 : 9000, { x: -1e6, w: 2e6 });
    const r = piece.runs[0], rec = recorder(), seen = new Set<string>();
    let worst = Infinity;
    for (let f = 0; f < 30 * 70; f++) {
      // (his thumb goes down in every second stop: the tell, the stamp and its dust; and past its stretch for the last third)
      player.vx = r.s.phase === 'stop' && r.s.beat % 2 === 1 ? 200 : 0;
      if (f === 30 * 45) player.x = dir > 0 ? 6100 : 3900;
      step();
      seen.add(r.s.phase);
      rec.clear();
      drawGait(rec.ctx, 'world', r, host.t, player.x);
      drawGait(rec.ctx, 'front', r, host.t, player.x);
      const L = piece.landing(r);
      if (L && L.left <= r.set.shadow) drawFootShadow(rec.ctx, L.x, def.y, r.tall, 1 - L.left / r.set.shadow);
      const S = gaitSpan(def, r.tall, r.hind, gaitX(def, r.s), { x0: 0, x1: 0 });
      assert.ok(rec.R.x0 >= S.x0 && rec.R.x1 <= S.x1, `dir ${dir} ${kind} frame ${f} (${r.s.phase}): painted ${rec.R.x0.toFixed(1)}..${rec.R.x1.toFixed(1)}, its box ${S.x0.toFixed(1)}..${S.x1.toFixed(1)}`);
      worst = Math.min(worst, rec.R.x0 - S.x0, S.x1 - rec.R.x1);
    }
    for (const ph of kind === 'sleeps' ? ['walk', 'stop', 'tell', 'stamp', 'home', 'settle', 'asleep'] : kind === 'intoDark' ? ['walk', 'stop', 'tell', 'stamp', 'home'] : ['walk', 'stop', 'tell', 'stamp', 'rest']) assert.ok(seen.has(ph), `dir ${dir} ${kind}: the run showed its ${ph} (${[...seen]})`);
    assert.ok(worst >= DARK_PAD - 1e-6, `dir ${dir} ${kind}: with ${worst.toFixed(1)} px to spare (the pad is ${DARK_PAD})`);
  }
});

test('the lay refuses what cannot be: out of the dark with `after` or a `trail`; into the dark with `sleeps` or a stretch after it; one out of the dark while an earlier body of its beat stays where its stretch ends. The dark row lays clean, and a body\'s `then` stretches keep the words to their own stretch', () => {
  const has1 = (list: string[], part: string) => assert.ok(list.some((m) => m.includes(part)), `"${part}" in ${JSON.stringify(list)}`);
  has1(checkGait({ ...BASE, id: 2, fromDark: true, after: 1 }), 'out of the dark and it is `after`');
  has1(checkGait({ ...BASE, fromDark: true, trail: 4 }), 'out of the dark and it has a `trail`');
  has1(checkGait({ ...BASE, intoDark: true, sleeps: true }), 'into the dark and it sleeps');
  assert.deepEqual(checkGait({ ...BASE, fromDark: true, intoDark: true }), []);
  const one: GaitDef = { ...BASE, id: 1, dir: 1, x: 600, from: 300, to: 500, far: 200 };
  const two: GaitDef = { ...BASE, id: 2, dir: 1, x: 800, from: 600, to: 900, far: 200, after: 1 };
  has1(gaitsFaults([{ ...one, intoDark: true }, two]), 'that one goes into the dark');
  const out: GaitDef = { ...BASE, id: 3, x: 3000, from: 1400, to: 2600, fromDark: true };
  has1(gaitsFaults([one, out]), 'gait 3 comes out of the dark, and gait 1');
  has1(gaitsFaults([one, two, out]), 'gait 3 comes out of the dark, and gait 2');
  assert.deepEqual(gaitsFaults([one, { ...two, intoDark: true }, out]), [], 'a body whose last stretch goes into the dark is gone by then');
  // (it never WALKS OFF into the next one's stretch, nor through the shrine: its path's end and the footfalls the dark takes to
  //  close, 3 at Normal's 0.8 s a step; a closing's `out` footfalls the same)
  assert.equal(walkOffEnd({ ...two, intoDark: true }), 800 + 200 + 3 * 50);
  has1(gaitsFaults([one, { ...two, intoDark: true }, { ...out, from: 1100 }]), "gait 2 walks off to x 1150 (past its path's end, and 3 footfalls as the dark closes over it), past gait 3's `from` (1100)");
  const shut: GaitDef = { ...BASE, id: 4, dir: 1, x: 4000, from: 3000, to: 4300, far: 100, closing: { sniff: 1, steps: 4, out: 6, wall: 9 }, normal: { ...SET, hold: 4 }, easy: { ...SET, stepS: 0.9, hold: 3 } };
  assert.equal(walkOffEnd(shut), 4000 + 100 + 10 * 50);
  assert.deepEqual(walkOffFaults([shut], 4600), [], 'the shrine past where its walk off ends');
  has1(walkOffFaults([shut], 4599), "gait 4 walks off to x 4600 (its closing's 4 footfalls to the wall and 6 out), past the shrine at x 4599");
  has1(walkOffFaults([{ ...shut, intoDark: true }], 4700), 'and 3 as the dark closes over it), past the shrine at x 4700');
  for (const setting of ['normal', 'easy'] as const) {
    const st = layDirect(gaitCfg, DARK_LEVEL.layouts[0][setting]);
    assert.deepEqual(st.gaits!.map((g) => [!!g.fromDark, !!g.intoDark, !!g.closing]), [[false, true, false], [true, true, false], [true, true, true]]);
  }
  // (ONE BODY out of the dark, over two stretches, into the dark: the first stretch alone comes out of it, the last alone goes into it)
  const base = DARK_LEVEL.layouts[0].normal as DirectLayout, row = base.beats[0].giants![0] as Giant;
  const chain: Giant = { ...row, trail: undefined, intoDark: undefined, fromDark: true, then: [{ from: 2600, to: 3600, far: 12 * TOY.stride, intoDark: true }] };
  const st = layDirect(gaitCfg, { ...base, beats: [{ ...base.beats[0], giants: [chain] }] });
  assert.deepEqual(st.gaits!.map((g) => [!!g.fromDark, !!g.intoDark, g.after ?? 0]), [[true, false, 0], [false, true, 1]]);
});

test('NO FOOT LANDS ON A PRINT WHOSE SHADOW HAS NOT SHOWN ITS FULL LEAD, whenever he passes the end of its stretch: the pass swept over every frame of a whole turn of the script, Normal and Easy, for a body that then sleeps, one that goes into the dark and a plain one; a half-step\'s foot in the air comes down on its own print first', () => {
  for (const kind of ['sleeps', 'intoDark', 'plain'] as const) for (const easy of [false, true]) {
    const set = easy ? EASY : NORMAL, turn = Math.ceil(set.beats.reduce((n, b) => n + b.steps * set.stepS + b.stop, 0) * 30);
    let falls = 0, short = 0, worst = Infinity, where = '';
    for (let pass = 30; pass < 30 + turn + 30; pass++) {
      const def: GaitDef = { id: 1, beat: 'g', x: 1400, y: 770, dir: 1, stride: 84, far: 40 * 84, from: 700, to: 3000, normal: NORMAL, easy: EASY, ...(kind === 'sleeps' ? { sleeps: true as const } : kind === 'intoDark' ? { intoDark: true as const } : {}) };
      const { piece, player, step } = rig([def], 800, { x: -1e6, w: 2e6 });
      (piece as unknown as { easy: boolean }).easy = easy;
      const r = piece.runs[0];
      r.set = set;
      // (what the screen showed before each step: the print the foot in the air has its shadow on, and for how long it has)
      let shownX = NaN, shownFor = 0;
      for (let f = 0; f < pass + 30 * 6; f++) {
        if (f === pass) player.x = 3100;
        const feet0 = r.s.feet, was = r.s.phase, L = piece.landing(r), sx = L && L.left <= set.shadow ? L.x : NaN;
        if (sx === shownX) shownFor += Number.isNaN(sx) ? 0 : DT;
        else { shownX = sx; shownFor = Number.isNaN(sx) ? 0 : DT; }
        step();
        if (r.s.feet === feet0 || f < pass - 60) continue;
        // (the print the foot came down on is the beat's: footBeat's x)
        const lead = Math.abs(r.beat.x - shownX) < 1e-6 ? shownFor : 0;
        falls++;
        if (lead < worst) { worst = lead; where = `he passed on frame ${pass}; frame ${f}, ${was} to ${r.s.phase}: the foot came down at ${r.beat.x}, its shadow had been at ${shownX} for ${shownFor.toFixed(2)} s`; }
        // (the shadow shows from `shadow` s before the landing: to the frame, a step either way)
        if (lead < set.shadow - 2 * DT - 1e-9) short++;
      }
    }
    assert.equal(short, 0, `${kind} ${easy ? 'easy' : 'normal'}: ${short} of ${falls} footfalls landed on a print whose shadow had shown under ${set.shadow} s (the least ${worst.toFixed(2)} s: ${where})`);
    assert.ok(falls > (kind === 'plain' ? 500 : 2000), `${kind} ${easy ? 'easy' : 'normal'}: ${falls} footfalls timed`);
  }
});

const UPRIGHT = { w: 390, h: 844 } as const, SIDEWAYS = { w: 844, h: 390 } as const;

/**
 * the dark row in the real engine with its own camera running (realPlay.ts turns it off), at a phone's size, an honest thumb. Past
 * the first one's stretch he LINGERS behind it until it has gone ('linger', and 'beside': he is then set down right beside where the
 * second would stand), or walks straight on UNDER it and out-paces it ('pass')
 */
function playDark(setting: 'normal' | 'easy', size: { w: number; h: number }, mode: 'linger' | 'beside' | 'pass' | 'follow') {
  const beside = mode === 'beside';
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      const e = sim.e;
      delete e.updateCamera;
      e.canvas.getBoundingClientRect = () => ({ width: size.w, height: size.h, left: 0, top: 0 });
      e.resizeCanvas();
      const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
      const [away, back, close] = piece.runs;
      sim.stand(760, TOY.floor);
      const seen = { frames: 0, two: 0, most: 0, popped: [] as string[], came: [0, 0, 0], went: [0, 0, 0], inView: [0, 0, 0], backs: [0, 0, 0], waitedFor: 0, maxWide: 1, trod: 0, misses: 0, end: '', heardUnseen: 0, shadowUnseen: 0, firstSeen: [-1, -1, -1], firstListen: [-1, -1, -1], passedUnder: 0, followed: 0, followedSeen: 0, faded: [0, 0, 0] };
      const inView = (r: GaitRun) => {
        const S = gaitSpan(r.def, r.tall, r.hind, gaitX(r.def, r.s), { x0: 0, x1: 0 }), left = e.camera.x as number, right = left + (e.camera.viewportWidth as number);
        // (the box less its pad: what is painted)
        return has(r) && S.x1 - DARK_PAD >= left && S.x0 + DARK_PAD <= right;
      };
      let stage = 0, jumped = false;
      const dimWas = [0, 0, 0];
      for (let f = 0; f < 30 * 240; f++) {
        const had = piece.runs.map((r) => has(r));
        let pad = {};
        if (stage === 0) {
          // (he follows the first, a pace behind its hindmost foot, his thumb down only while it walks; past its stretch he lets it go)
          if (away.s.phase === 'home' || away.s.phase === 'gone') stage = 1;
          else pad = { right: away.beat.walking && sim.p.x < rearmost(away) - 60 && (away.s.phase === 'walk') };
        }
        if (stage === 1) {
          if (!has(away)) stage = 2;
          else if (mode === 'pass') { pad = { right: true }; if (sim.p.x > rearmost(away) && sim.p.x < gaitX(away.def, away.s)) seen.passedUnder++; }
          // (the FOLLOWER, what the stage teaches: he goes on walking while it walks, 200 px behind its hindmost foot, and so keeps it in his view)
          else if (mode === 'follow') { pad = { right: away.beat.walking && sim.p.x < rearmost(away) - 200 }; seen.followed++; if (inView(away)) seen.followedSeen++; }
          else seen.waitedFor++;
        }
        if (stage === 2) {
          // (he walks on to the second's stretch; `beside`: he is set down deep in it, right beside where it would stand)
          if (beside && !jumped) { sim.stand(DARK.back.x - 2 * TOY.stride, TOY.floor); jumped = true; }
          if (has(back)) stage = 3; else pad = { right: true };
        }
        // (the second is coming: he stands and watches it walk in, four seconds of it in the view or until its lead is three strides
        //  off, then he is set down past its stretch)
        if (stage === 3 && ((seen.inView[1] >= 30 && gaitX(back.def, back.s) - sim.p.x < 3 * TOY.stride) || seen.inView[1] >= 120 || back.s.phase === 'home')) { sim.stand(DARK.back.to + 80, TOY.floor); stage = 4; }
        // (he walks on until he sees the third, standing where its closing starts, and there he stops)
        if (stage === 4) { if (close.s.phase === 'stand' && inView(close)) stage = 5; else pad = { right: true }; }
        // (the closing: he holds still; the wall broken, he watches it walk off into the dark, and walks out)
        if (stage === 5 && close.s.broke && !has(close)) pad = { right: true };
        sim.frame(pad);
        seen.frames++;
        seen.maxWide = Math.max(seen.maxWide, e.frameWide as number);
        const n = piece.runs.filter(inView).length;
        seen.most = Math.max(seen.most, n);
        if (n > 1) seen.two++;
        piece.runs.forEach((r, i) => {
          if (inView(r)) { seen.inView[i]++; if (seen.firstSeen[i] < 0) seen.firstSeen[i] = f; }
          // (one out of the dark hears nothing, and no shadow of its foot shows, while the whole of it is out of the view)
          if (r.dark && has(r)) {
            const open = listening(r.set, r.s), L = piece.landing(r), left = e.camera.x as number, right = left + (e.camera.viewportWidth as number);
            if (open && seen.firstListen[i] < 0) seen.firstListen[i] = f;
            if (open && !inView(r) && r.link.unseen) seen.heardUnseen++;
            if (!inView(r) && L && L.left <= r.set.shadow && L.x + 1.9 * L.half >= left && L.x - 1.9 * L.half <= right) seen.shadowUnseen++;
          }
          if (!had[i] && has(r)) { seen.came[i]++; seen.backs[i] = -r.s.moved; if (inView(r)) seen.popped.push(`body ${i + 1} APPEARED in view, frame ${f}`); }
          // (the frame it went: where it stood on its last frame is where it would have been painted)
          //  (in the view it may go only with the dark closed over it: the frame before painted it at next to nothing)
          if (had[i] && !has(r)) { seen.went[i]++; if (dimWas[i] > 0.97) seen.faded[i]++; else if (inView({ ...r, s: { ...r.s, phase: 'home' } } as GaitRun)) seen.popped.push(`body ${i + 1} WENT in view, frame ${f}, the dark ${dimWas[i].toFixed(2)} over it`); }
          dimWas[i] = darkOf(r.def, r.set, r.s);
        });
        if (e.stageComplete || sim.p.x > DARK.width - 500) { seen.end = 'out'; break; }
      }
      seen.trod = piece.runs.reduce((n, q) => n + q.trod, 0);
      seen.misses = piece.runs.reduce((n, q) => n + q.s.misses, 0);
      return { seen, phases: piece.runs.map((r) => r.s.phase), broke: close.s.broke };
    }, DARK_LEVEL);
  } finally {
    setDifficulty('normal');
  }
}

const SAID = { linger: 'he lets the first walk off', beside: 'he comes to the second right beside where it would stand', pass: 'he walks on under the first and out-paces it', follow: 'he FOLLOWS the first as it walks off, 200 px behind its hindmost foot, and keeps it in his view' } as const;
for (const [shape, size] of [['upright', UPRIGHT], ['sideways', SIDEWAYS]] as const) for (const setting of ['normal', 'easy'] as const) for (const mode of ['linger', 'beside', 'pass', 'follow'] as const) {
  test(`THE DARK ROW PLAYED, the real engine and its camera, ${shape}, ${setting}, ${SAID[mode]}: one giant walking its circle: never two in the view, each body appears and goes with all of its box outside the view, each is seen in between, and none hears him or shows a foot's shadow while the whole of it is out of the view`, () => {
    const { seen, phases, broke } = playDark(setting, size, mode);
    const tag = `${shape} ${setting} ${mode}:`, beside = mode === 'beside';
    if (process.env.DARK_SAY) console.log(tag, JSON.stringify(seen), phases.join(','));
    assert.deepEqual(seen.popped, [], `${tag} bodies that appeared or went in the view`);
    assert.deepEqual([seen.most, seen.two], [1, 0], `${tag} the most giants in the view on a frame, and frames with two`);
    assert.deepEqual([seen.came, seen.went], [[0, 1, 1], [1, 1, 1]], `${tag} the second and third came out of the dark once, all three went into it once`);
    assert.ok(seen.inView.every((n) => n > 60), `${tag} each was seen: ${seen.inView} frames in the view`);
    // (the first never stalls the second: lingering behind it, he watches it go; walking on under it, he leaves it behind)
    if (mode === 'pass') assert.ok(seen.passedUnder > 30, `${tag} he walked under the first as it walked off (${seen.passedUnder} frames between its feet)`);
    else if (mode === 'follow') {
      assert.ok(seen.followed > 30 && seen.followedSeen === seen.followed, `${tag} he followed the first as it walked off, ${seen.followed} frames, it in his view on ${seen.followedSeen} of them`);
      assert.equal(seen.faded[0], 1, `${tag} and it went in his view with the dark closed over it`);
    }
    else assert.ok(seen.waitedFor > 30, `${tag} he watched the first walk off for ${seen.waitedFor} frames`);
    assert.deepEqual([seen.heardUnseen, seen.shadowUnseen], [0, 0], `${tag} frames one out of the dark listened, and frames its foot's shadow was in the view, with the whole of it out of the view`);
    assert.ok(seen.firstSeen[1] >= 0 && (seen.firstListen[1] < 0 || seen.firstListen[1] > seen.firstSeen[1]), `${tag} the second listened first on frame ${seen.firstListen[1]} (-1: not before he left its stretch), after it came into the view on frame ${seen.firstSeen[1]}`);
    if (beside) assert.ok(seen.backs[1] > 0 && seen.backs[1] % (4 * TOY.stride) === 0, `${tag} the second's x showed: it set off ${seen.backs[1]} px further back and walked in`);
    assert.deepEqual([phases, broke, seen.end], [['gone', 'gone', 'gone'], true, 'out'], `${tag} all three gone, the wall broken, he walked out (${seen.frames} frames, widest pull-out ${seen.maxWide.toFixed(2)}, the second set off ${seen.backs[1]} px back, feet on him ${seen.trod}, misses ${seen.misses})`);
  });
}
