/**
 * The walking giant's pose (gaitDraw.ts gaitLook), read from the gait's own state on the real piece (pieces/gaitPiece.ts) stepped at
 * 30 steps a second: every foot comes down on a print of the one line of prints, a hind foot where a front foot stood; the foot in
 * the air only ever moves the way it walks; its hips and shoulders never jump; its head lifts for the stop, swings to him for the
 * tell, back along its path for a look, down for a sniff; and the pose is one record a giant, written in place (no garbage a frame).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GaitPiece, rearmost } from './pieces/gaitPiece.ts';
import { FEET, LEG_SEE, drawGait, drawMark, drawPrint, drawWall, footStart, gaitLook, hindOf, seatFaults } from './gaitDraw.ts';
import { paintGiantInTests, paintRecorder } from './gaitPaintRecorder.ts';
import { GIANT_BODY, GIANT_LEGS, GIANT_LIE, PRINT_ART, RING_ART, WALL_ART } from './giantArtData.ts';
import { footBeat } from './footBeat.ts';
import { HERO_DRAWN, TALL_UNSET, tallOf, type GaitDef, type GaitSet } from './gait.ts';
import { HERO_SPRITE_SCALE, HERO_UNITS } from './heroSprite.ts';
import type { PieceHost } from './stagePiece.types.ts';

const DT = 1 / 30;
const SET: GaitSet = { stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, shadow: 0.6, spare: 0, after: 1, beats: [{ steps: 5, stop: 2 }, { steps: 3, stop: 2, kind: 'look' }, { steps: 2, stop: 1.4, kind: 'sniff' }] };
const DEF: GaitDef = { id: 1, beat: 'giant', x: 2000, y: 500, dir: 1, stride: 50, far: 5000, tall: 300, from: 400, to: 9000, normal: SET, easy: { ...SET, stepS: 0.9 } };

/** the view: the whole of its walk (a giant ahead of him with none of it in his view stands for him, gait.ts KEEP_IN, ENG-33Q: these
 *  tests are of its pose as it walks) */
const VIEW = { x: 0, y: 0, w: 20000, h: 450, zoom: 1 } as const;
function rig(def: GaitDef, heroX = 900) {
  const player = { x: heroX, y: 500, vx: 0, vy: 0, grounded: true, height: 48 };
  const host = { t: 0, easy: false, player, platforms: [], view: VIEW, frame() {}, show() {}, setBack() {}, respawnAt() {}, shake() {} } as unknown as PieceHost & { t: number };
  const stage = {};
  const piece = new GaitPiece([def], false, stage);
  const beat = footBeat(stage, def.beat);
  const step = () => { piece.step(DT, host); (host as { t: number }).t += DT; return gaitLook(piece.runs[0], host.t, player.x); };
  return { piece, host, player, step, beat, run: piece.runs[0] };
}

test('a hind foot lands an ODD number of strides behind the lead print, about its body\'s length: on a print a front foot has used', () => {
  assert.equal(hindOf(DEF, 300), 350);
  assert.equal(hindOf({ ...DEF, stride: 56 }, 300), 280, '5 strides: 6 would be nearer its length, and would lay a second line of prints');
  assert.equal(hindOf({ ...DEF, stride: 84 }, 445.5), 420);
  assert.deepEqual(FEET.map((_, i) => footStart(DEF, i, 350)), [1850, 1550, 1950, 1650], 'its stance as the stretch starts: fronts a half step apart, hinds a body behind them');
});

test('every foot comes down on the one line of prints, a hind foot where a front foot stood; the foot in the air only moves forward', () => {
  for (const dir of [1, -1] as const) {
    const def = { ...DEF, dir, x: dir > 0 ? 2000 : 8000, from: dir > 0 ? 400 : 9000, to: dir > 0 ? 9000 : 400 };
    const { step, run, beat } = rig(def, dir > 0 ? 900 : 8500);
    const stood = new Set<number>(), was = [0, 0, 0, 0];
    let landed = 0, count = 0;
    for (let f = 0; f < 30 * 40; f++) {
      const L = step();
      for (let i = 0; i < 4; i++) {
        if (f > 0) assert.ok((L.feet[i] - was[i]) * dir >= -1e-9, `foot ${i} never slides back (frame ${f})`);
        was[i] = L.feet[i];
        assert.ok(L.lift[i] >= 0 && L.lift[i] <= 0.2 * run.tall);
      }
      if (beat.steps > count) {
        count = beat.steps;
        const i = (run.s.feet - 1) % 4, x = run.feet[i];
        assert.equal((x - def.x) % def.stride === 0, true, `footfall ${count}: foot ${i} lands on the print line at ${x}`);
        assert.equal(beat.x, x, 'the beat says where it landed');
        // (a hind foot: on a print a front foot has stood on)
        // (the prints behind where its stretch starts were there before it: it walks the same line round and round)
        if (i % 2) { assert.ok(stood.has(x) || (x - def.x) * dir <= 0, `hind foot ${i} at ${x} lands where a front foot stood`); if (stood.has(x)) landed++; } else stood.add(x);
      }
    }
    assert.ok(landed >= 8 && count >= 20, `${landed} hind landings of ${count} footfalls`);
  }
});

test('THE PROPERTY (the lead, 12-05), counted: once its hindmost foot has left a print, no foot lands on it again for the rest of the stretch: the walk, the look-back, the half-step and marking time, both ways, both settings', () => {
  const beats = [{ steps: 5, stop: 1.5 }, { steps: 3, stop: 1.5, kind: 'look' as const }, { steps: 1, stop: 1.5, half: true as const }, { steps: 4, stop: 1.2, kind: 'sniff' as const }];
  for (const easy of [false, true]) for (const dir of [1, -1] as const) {
    // (it marks time after 20 strides: its feet still fall, in place)
    const def: GaitDef = { ...DEF, dir, x: dir > 0 ? 2000 : 8000, from: dir > 0 ? 400 : 9000, to: dir > 0 ? 9000 : 400, far: 20 * 50, normal: { ...SET, beats }, easy: { ...SET, stepS: 0.9, shadow: 0.9, beats: beats.filter((b) => !b.half) } };
    const player = { x: dir > 0 ? 900 : 8500, y: 500, vx: 0, vy: 0, grounded: true, height: 48 };
    const host = { t: 0, easy, player, platforms: [], view: VIEW, frame() {}, show() {}, setBack() {}, respawnAt() {}, shake() {} } as unknown as PieceHost & { t: number };
    const stage = {};
    const piece = new GaitPiece([def], easy, stage), run = piece.runs[0], beat = footBeat(stage, def.beat);
    const left = new Set<number>();
    let count = 0, landings = 0, inPlace = 0;
    for (let f = 0; f < 30 * 90; f++) {
      piece.step(DT, host);
      (host as { t: number }).t += DT;
      if (beat.steps === count) continue;
      count = beat.steps;
      landings++;
      const x = beat.x;
      assert.equal(left.has(x), false, `${easy ? 'easy' : 'normal'} dir ${dir} footfall ${count}: a foot landed at ${x}, a print its hindmost foot had left`);
      assert.ok(run.used.includes(x), `footfall ${count} at ${x} is on its one line of prints`);
      if (run.feet.filter((q) => q === x).length && beat.weight === 0.5) inPlace++;
      // (every print of its line now behind its hindmost foot is left for good)
      for (const ux of run.used) if ((ux - rearmost(run)) * dir < 0) left.add(ux);
    }
    assert.ok(landings >= 60 && left.size >= 8, `${landings} landings, ${left.size} prints left behind`);
    assert.equal(run.s.moved, def.far, 'and it had reached its path\'s end and marked time there');
    if (!easy) assert.ok(inPlace >= 2, `${inPlace} half-steps came down on their own prints`);
  }
});

test('its hips and shoulders ride at its own steady pace and never jump: under 3 px a frame, and every foot stays within a leg\'s reach of its joint', () => {
  const { step } = rig(DEF);
  let ws = NaN, wh = NaN;
  for (let f = 0; f < 30 * 30; f++) {
    const L = step();
    if (f > 0) assert.ok(Math.abs(L.shoulder - ws) < 3 && Math.abs(L.hip - wh) < 3, `frame ${f}: shoulder ${(L.shoulder - ws).toFixed(2)}, hip ${(L.hip - wh).toFixed(2)}`);
    ws = L.shoulder;
    wh = L.hip;
    for (let i = 0; i < 4; i++) assert.ok(Math.abs(L.feet[i] - (i % 2 ? L.hip : L.shoulder)) <= 0.5 * 300 * 0.75, `frame ${f}: foot ${i} is ${Math.round(Math.abs(L.feet[i] - (i % 2 ? L.hip : L.shoulder)))} px from its joint`);
    assert.equal(L.shoulder - L.hip, 350, 'its body keeps its length');
  }
});

test('its head: low on the walk, lifting for the stop, up through it; back along its path for a look; down for a sniff', () => {
  const { step, run } = rig(DEF);
  const seen = { walkLow: false, up: false, back: 0, sniff: 0, backElsewhere: 0 };
  for (let f = 0; f < 30 * 22; f++) {
    const L = step();
    const kind = run.set.beats[run.s.beat % 3].kind;
    if (run.s.phase === 'walk' && run.s.step === 0 && L.up === 0) seen.walkLow = true;
    if (run.s.phase === 'stop' && L.up === 1) seen.up = true;
    if (run.s.phase === 'stop' && kind === 'look') seen.back = Math.max(seen.back, L.back);
    else seen.backElsewhere = Math.max(seen.backElsewhere, L.back);
    if (run.s.phase === 'stop' && kind === 'sniff') seen.sniff = Math.max(seen.sniff, L.sniff);
    assert.equal(L.turn, 0, 'no tell while he is still');
  }
  assert.deepEqual([seen.walkLow, seen.up, seen.back, seen.backElsewhere], [true, true, 1, 0]);
  assert.ok(seen.sniff > 0.4 && seen.sniff < 0.5);
});

test('the tell swings its head to HIM, whichever side he is on, and its leading front foot is raised for the stamp', () => {
  for (const heroX of [1500, 2600]) {
    const { step, run, player } = rig(DEF, heroX);
    let told = false;
    for (let f = 0; f < 30 * 8 && !told; f++) {
      // (he moves once its first stop listens)
      player.vx = run.s.phase === 'stop' && run.s.t > 0.6 ? 100 : 0;
      const L = step();
      if (run.s.phase === 'tell' && run.s.t > 0.3) {
        told = true;
        assert.equal(L.turn, 1);
        assert.equal(L.toHim, heroX > L.shoulder ? 1 : -1);
        assert.ok(Math.max(L.lift[0], L.lift[2]) > 0.1 * run.tall, 'a front foot is up');
        assert.equal(L.lift[1] + L.lift[3], 0);
      }
    }
    assert.equal(told, true);
  }
});

test('the pose is one record a giant, written in place: the same object and the same arrays every frame', () => {
  const { step } = rig(DEF);
  const a = step(), feet = a.feet, lift = a.lift;
  for (let f = 0; f < 60; f++) {
    const b = step();
    assert.ok(b === a && b.feet === feet && b.lift === lift);
  }
});

test('it stands FIVE times his drawn height unless its data says otherwise, and that height is the inventory\'s measure of him', () => {
  assert.ok(Math.abs(HERO_DRAWN - HERO_UNITS * HERO_SPRITE_SCALE) < 1e-9, 'gait.ts HERO_DRAWN is heroSprite.ts\'s drawn height (the inventory\'s pokey_units, 89.1)');
  assert.equal(TALL_UNSET, 5 * HERO_DRAWN);
  assert.equal(tallOf({}), 445.5);
  assert.equal(tallOf({ tall: 300 }), 300);
  const { run } = rig({ ...DEF, tall: undefined, stride: 84 });
  assert.equal(run.tall, 445.5);
  assert.equal(run.hind, 420, 'its body about its own height, an odd number of strides');
});

// ---- ONE BODY OVER SEVERAL STRETCHES (ENG-33D) ----

test('footStart, first foot given: the same four places as any stance, each foot a stride behind the one that landed after it, the first to lift the furthest back of its pair', () => {
  const hind = hindOf(DEF, 300);
  for (const first of [0, 1, 2, 3]) {
    const at = FEET.map((_, i) => footStart(DEF, i, hind, first));
    // (taking the hind feet's set-back out, the four stand 0, 1, 2 and 3 strides behind its lead, the first to lift 3 behind)
    const back = at.map((x, i) => (DEF.x - x - (i % 2 ? hind : 0)) / DEF.stride);
    assert.deepEqual([...back].sort(), [0, 1, 2, 3]);
    assert.equal(back[first], 3);
    assert.equal(back[(first + 3) % 4], 0, 'the last to have landed stands at its lead');
  }
  assert.deepEqual(FEET.map((_, i) => footStart(DEF, i, hind, 0)), FEET.map((_, i) => footStart(DEF, i, hind)), 'a body of its own: as before');
});

test('seatFaults, one body: a frog line may sit on any print the body has marked, the stretches before it and after it too; with the stretches not joined the same seats are refused', () => {
  const a: GaitDef = { ...DEF, id: 1, far: 1000, to: 3000 }, b: GaitDef = { ...DEF, id: 2, after: 1, x: 3000, from: 3200, to: 6000, far: 800 };
  // (seats from 15 prints behind the second stretch's start to 5 past it: 30 strides back, far more than its own body's 4 strides and no trail)
  const prints = Array.from({ length: 21 }, (_, k) => ({ x: b.x + (2 * (k - 15) + 1) * b.stride, y: b.y }));
  const line = { id: 1, beat: 'giant', prints, slots: [9, 11] };
  assert.deepEqual(seatFaults([a, b], [line]), [], 'the floor behind its second stretch is floor its first stretch marked');
  assert.ok(seatFaults([a, { ...b, after: undefined }], [line]).some((m) => /floor no foot of a giant on its beat "giant" has marked/.test(m)), 'two bodies: refused, as before');
  assert.ok(seatFaults([a, b], [{ ...line, prints: prints.map((p) => ({ x: p.x + b.stride, y: p.y })) }]).some((m) => /not a print of a giant/.test(m)), 'between two prints: refused');
});

// ---- THE PAINTED GIANT (ENG-33T): what the drawer paints is its pictures, measured where they land (gaitPaintRecorder.ts) ----
paintGiantInTests();
/** 3-3's giant: its stride, and five of him tall (gait.ts TALL_UNSET) */
const DEF33: GaitDef = { ...DEF, stride: 84, tall: undefined, far: 6000, to: 12000 };
const LEG_URL = new Map(GIANT_LEGS.map((g, i) => [g.url, i] as const));
const BODY_URL = new Set<string>([...Object.values(GIANT_BODY.frames).map((f) => f.url), GIANT_LIE.url]);

test('RED ON THE BASE (code-drawn stand-in shapes): the giant is ITS PAINTED PICTURES, every frame, both ways: its body (or lying, its lying picture) and its legs, and no path but a stamp\'s dust and a spared miss\'s rumble lines (code-drawn touches); every planted sole stands on its print', () => {
  for (const dir of [1, -1] as const) {
    const def: GaitDef = { ...DEF33, dir, x: dir > 0 ? 2000 : 10000, from: dir > 0 ? 400 : 11600, to: dir > 0 ? 11600 : 400 };
    const { step, run, player } = rig(def, dir > 0 ? 900 : 11000);
    const rec = paintRecorder();
    let frames = 0, planted = 0, worst = 0, worstFar = 0, legs = 0;
    for (let f = 0; f < 30 * 40; f++) {
      // (his thumb down in every second stop: the tell, the stamp and its dust)
      player.vx = run.s.phase === 'stop' && run.s.beat % 2 === 1 ? 200 : 0;
      const L = step();
      rec.clear();
      drawGait(rec.ctx, 'world', run, L.at, player.x);
      assert.equal(rec.R.paths, 0, `dir ${dir} frame ${f} (${run.s.phase}): the body's layer painted ${rec.R.paths} paths`);
      assert.ok(rec.R.pics.some((q) => BODY_URL.has(q.url)), `dir ${dir} frame ${f}: its painted body was drawn`);
      const pics = [...rec.R.pics];
      rec.clear();
      drawGait(rec.ctx, 'front', run, L.at, player.x);
      const touch = (L.dust >= 0 && L.dust < 0.7) || (L.rumble >= 0 && L.rumble < 0.7);
      if (!touch) assert.equal(rec.R.paths, 0, `dir ${dir} frame ${f} (${run.s.phase}): the front layer painted ${rec.R.paths} paths with no dust or rumble`);
      frames++;
      if (L.down > 0) continue;
      for (const q of [...pics, ...rec.R.pics]) {
        const i = LEG_URL.get(q.url);
        if (i === undefined) continue;
        legs++;
        if (L.lift[i] > 0) continue;
        const g = GIANT_LEGS[i], sole = q.at(g.foot[0], g.foot[1]), off = Math.max(Math.abs(sole.x - L.feet[i]), Math.abs(sole.y - def.y));
        planted++;
        if (process.env.SOLE_SAY && off > 2) console.log('SOLE', dir, g.name, run.s.phase, run.s.foot % 4, (sole.x - L.feet[i]).toFixed(1), (sole.y - def.y).toFixed(1));
        if (g.far && i % 2) worstFar = Math.max(worstFar, off); else worst = Math.max(worst, off);
      }
    }
    assert.ok(frames === 30 * 40 && legs > 30 * 40 * 3, `dir ${dir}: ${frames} frames, ${legs} legs painted`);
    assert.ok(planted > 30 * 40 * 2 && worst <= 3 && worstFar <= 8, `dir ${dir}: ${planted} planted soles, the furthest ${worst.toFixed(1)} px off its print (3 or less), a far hind one ${worstFar.toFixed(1)} (8 or less: behind the body)`);
  }
});

test('RED ON THE BASE (stand-ins): its prints, its ring and its wall are their painted pictures; the cave light on a held print and a lit ring is the one code-drawn touch; the whole wall\'s painted face stands exactly on the face he walks up to, its top under the roof, its foot on the floor; the broken heap at its scale on the floor', () => {
  const rec = paintRecorder();
  for (const held of [false, true]) {
    rec.clear();
    drawPrint(rec.ctx, 500, 400, 89, 1, held);
    assert.deepEqual([rec.R.pics.map((q) => q.url), rec.R.paths > 0], [[PRINT_ART.url], held], `a print, held ${held}`);
    assert.ok(Math.abs(rec.R.pics[0].y1 - 404) < 0.5 && Math.abs((rec.R.pics[0].x0 + rec.R.pics[0].x1) / 2 - 500) < 0.5, 'laid flat at its print, a little into the floor');
    rec.clear();
    drawMark(rec.ctx, 500, 400, 45, held);
    assert.deepEqual([rec.R.pics.map((q) => q.url), rec.R.paths > 0], [[RING_ART.url], held], `the ring, lit ${held}`);
  }
  for (const dir of [1, -1] as const) {
    const wall = { x: 1000, y: 350, w: 56, h: 420 }, face = dir > 0 ? wall.x : wall.x + wall.w;
    rec.clear();
    drawWall(rec.ctx, wall, dir, false);
    assert.ok(rec.R.pics.length >= 3 && rec.R.pics.every((q) => q.url === WALL_ART.whole.url) && rec.R.paths === 0, `dir ${dir}: the whole wall is its picture (${rec.R.pics.length} pieces of it)`);
    // (its column's painted face, on every band drawn: where he stops)
    for (const q of rec.R.pics) {
      const at = q.at(WALL_ART.whole.face, 100);
      if (at.y >= wall.y && at.y <= wall.y + wall.h - 40) assert.ok(Math.abs(at.x - face) < 0.5, `dir ${dir}: its face at ${at.x.toFixed(1)}, the wall piece's at ${face}`);
    }
    assert.ok(Math.abs(rec.R.y0 - wall.y) < 0.5 && Math.abs(rec.R.y1 - (wall.y + wall.h)) < 0.5, `dir ${dir}: from ${rec.R.y0.toFixed(1)} to ${rec.R.y1.toFixed(1)}, the wall piece ${wall.y} to ${wall.y + wall.h}`);
    const mid = rec.R.pics[rec.R.pics.length - 1].at(WALL_ART.whole.column.mid, 300).x;
    rec.clear();
    drawWall(rec.ctx, wall, dir, true);
    assert.ok(rec.R.pics.length === 1 && rec.R.pics[0].url === WALL_ART.broken.url && rec.R.paths === 0, `dir ${dir}: broken, the heap`);
    assert.ok(Math.abs(rec.R.y1 - (wall.y + wall.h)) < 0.5 && Math.abs(rec.R.pics[0].at(WALL_ART.broken.column.mid, 300).x - mid) < 0.5, `dir ${dir}: the heap on the floor, its middle on the whole column's`);
  }
});

/**
 * ONE HEAD AT A TIME (ENG-33U, the lead's ruling: two heads showed through every head-lift, the still of the half-step at 3-3's heel):
 * the body frames are whole bodies whose heads stand in different places; at no frame are two of them painted both over 15% strong.
 * Every head state is walked: the announce's lift, the stop, a look back, a sniff, the tell's turn to him and the stamp. RED on the base.
 */
test('ONE HEAD AT A TIME: through every head-lift, look, sniff, tell and stamp (both ways, 40 s each), no frame paints two body frames both over 15% strong; the head states all came', () => {
  for (const dir of [1, -1] as const) {
    const def: GaitDef = { ...DEF33, dir, x: dir > 0 ? 2000 : 10000, from: dir > 0 ? 400 : 11600, to: dir > 0 ? 11600 : 400 };
    const { step, run, player } = rig(def, dir > 0 ? 900 : 11000);
    const rec = paintRecorder();
    let two = 0, mid = 0, frames = 0;
    const kinds = new Set<string>();
    for (let f = 0; f < 30 * 40; f++) {
      player.vx = run.s.phase === 'stop' && run.s.beat % 2 === 1 ? 200 : 0;
      const L = step();
      rec.clear();
      drawGait(rec.ctx, 'world', run, L.at, player.x);
      const bodies = rec.R.pics.filter((q) => BODY_URL.has(q.url) && q.url !== GIANT_LIE.url && q.alpha > 0.15);
      if (bodies.length > 1) two++;
      if ((L.up > 0.2 && L.up < 0.8) || (L.turn > 0.2 && L.turn < 0.8) || (L.back > 0.2 && L.back < 0.8) || (L.sniff > 0.1 && L.sniff < 0.35)) mid++;
      kinds.add(run.s.phase);
      frames++;
    }
    assert.ok(mid > 30 && kinds.has('tell') && kinds.has('stamp') && kinds.has('stop'), `dir ${dir}: ${mid} frames part way through a head's move; phases ${[...kinds]}`);
    assert.equal(two, 0, `dir ${dir}: frames of ${frames} with two body frames both over 15% strong`);
  }
});

/**
 * HE READS AT ITS FEET (ENG-33U, the lead's ruling; ENG-33T's bar): its near legs are painted over him, and at its heel (12 px behind its
 * hindmost foot) or under a near leg its leg and claws all but hid him. A near leg he is behind is see-through, down to LEG_SEE, eased by
 * how near his middle is to it (no pop as he walks by it); far from him it is whole. RED on the base (every near leg at full strength).
 */
test('HE READS AT ITS FEET: a near leg he stands at (12 px behind its sole, or on it) is see-through (LEG_SEE); 200 px off it is whole; walked past it 2 px at a time its strength never jumps more than 0.06 a step; its far legs and body are untouched; and up over its middle nothing changes', () => {
  const near = [0, 3];
  for (const dir of [1, -1] as const) {
    const def: GaitDef = { ...DEF33, dir, x: dir > 0 ? 2000 : 10000, from: dir > 0 ? 400 : 11600, to: dir > 0 ? 11600 : 400 };
    const { step, run, player } = rig(def, dir > 0 ? 900 : 11000);
    // (it walks a few steps and stands in its first stop: all four feet down)
    for (let f = 0; f < 30 * 30 && run.s.phase !== 'stop'; f++) step();
    const L = step();
    const rec = paintRecorder();
    const legAlpha = (i: number, x: number, y = def.y) => {
      rec.clear();
      drawGait(rec.ctx, 'front', run, L.at, x, y);
      return rec.R.pics.find((q) => q.url === GIANT_LEGS[i].url)!.alpha;
    };
    for (const i of near) {
      const sole = L.feet[i];
      assert.ok(legAlpha(i, sole - dir * 12) <= LEG_SEE + 0.02, `dir ${dir} near leg ${i}: at its heel, ${legAlpha(i, sole - dir * 12).toFixed(2)} strong`);
      assert.ok(legAlpha(i, sole) <= LEG_SEE + 0.02, `dir ${dir} near leg ${i}: on its sole`);
      assert.equal(legAlpha(i, sole - dir * 200 - (i === 3 ? dir * 100 : 0)), 1, `dir ${dir} near leg ${i}: well off it, whole`);
      assert.equal(legAlpha(i, sole - dir * 12, def.y - 0.6 * run.tall), 1, `dir ${dir} near leg ${i}: he is up over its middle: whole`);
      let worst = 0, was = legAlpha(i, sole - 150);
      for (let x = sole - 150; x <= sole + 150; x += 2) { const a = legAlpha(i, x); worst = Math.max(worst, Math.abs(a - was)); was = a; }
      assert.ok(worst <= 0.06, `dir ${dir} near leg ${i}: the most its strength changed in 2 px of his walk was ${worst.toFixed(3)}`);
    }
    // (its far legs and its body: whole, wherever he is)
    rec.clear();
    drawGait(rec.ctx, 'world', run, L.at, L.feet[1], def.y);
    assert.ok(rec.R.pics.every((q) => q.alpha === 1), `dir ${dir}: the world layer at full strength`);
  }
});
