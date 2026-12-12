/**
 * ENG-36H, the lead's condition on the count's box (12-10): while the box shows, Dot's room moves down; a card and a hover already up
 * ease out from under it and back after it, never a snap, never faster than her rest ease, and not while he presses her card.
 * The frames run as DotGuide.tsx runs them (roomTop = easeRoomTop(roomTop, room.y0, dt, pressed); her card's top at least roomTop; her
 * top pushed by roomPush), against the real room the HUD hands her (hudLayout.ts dotRoom) at the phone sizes clipcheck uses.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { boxFade, easeRoomTop, glideCard, GUIDE_GONE_MS, newCardGlide, publishRoom, ROOM_CLEAR_PX, roomPush, roomSettled, ROOM_EASE_MS, type CardGlide } from './dotRoomEase.ts';
import { centreGeo, centrePlace, chipRect, chipW, counterW, dotRoom, hudMode, type Insets } from '../components/hud/hudLayout.ts';
import { BUBBLE_TAG_H } from './dotGuidePerch.ts';

const SIZES: Array<{ w: number; h: number; ins: Insets }> = [
  { w: 390, h: 844, ins: { top: 47, bottom: 34, left: 0, right: 0 } },
  { w: 844, h: 390, ins: { top: 0, bottom: 21, left: 47, right: 47 } },
  { w: 412, h: 915, ins: { top: 48, bottom: 24, left: 0, right: 0 } },
  { w: 915, h: 412, ins: { top: 0, bottom: 21, left: 48, right: 48 } },
];
const DT = 1000 / 30;
const SHOW_MS = 3500;
type Ease = (cur: number, target: number, dt: number, held: boolean) => number;
type Push = (top: number, roomTop: number) => number;

interface Frame { t: number; roomY0: number; boxBottom: number; card: number; dot: number; top: number; box: number }
/** the box's opacity one frame on, as VineHud.tsx runs it (settled: her eased top has reached the room); `atOnce`: a planted fault */
type BoxRule = (prev: number, up: boolean, settled: boolean, dt: number) => number;
const waits: BoxRule = (prev, up, settled, dt) => (up ? boxFade(prev, settled, dt) : 0);

/** a card and a hover placed on the room's top before the find; the box shows for SHOW_MS, then 1.5 s more. `pressMs`: he presses the card then */
function frames(w: number, h: number, ins: Insets, ease: Ease = easeRoomTop, push: Push = roomPush, press?: [number, number], boxRule: BoxRule = waits): Frame[] {
  const cg = centreGeo(hudMode(w, h), h);
  const cw = counterW(cg, 'slots', 2);
  const boxW = chipW("Grandma's things 1 of 5", 5);
  const before = dotRoom(w, h, { hearts: 5, counter: cw, insets: ins }).rect.y0;
  const during = dotRoom(w, h, { hearts: 5, counter: cw, insets: ins, chip: boxW }).rect.y0;
  const chip = chipRect(centrePlace(w, h, cw, { hearts: 5, insets: ins }), cg, boxW);
  // (placed before the find, as DotGuide places them: the card's top and her top on the room's top)
  const cardNat = before, dotNat = before;
  let top = NaN;
  let box = 0;
  const out: Frame[] = [];
  for (let t = -200; t <= SHOW_MS + 1500; t += DT) {
    const up = t >= 0 && t < SHOW_MS;
    const y0 = up ? during : before;
    const held = !!press && t >= press[0] && t < press[1];
    top = ease(top, y0, DT, held);
    box = boxRule(box, up, y0 - top <= ROOM_CLEAR_PX, DT);
    out.push({ t, roomY0: y0, boxBottom: up ? chip.y + chip.h : -1, card: Math.max(Number.isFinite(top) ? top : y0, cardNat), dot: dotNat + push(dotNat, top), top, box });
  }
  return out;
}

/** every rule the lead set, as the failures it finds (empty: all kept) */
function faults(f: Frame[], w: number, h: number): string[] {
  const bad: string[] = [];
  const k = 1 - Math.exp(-DT / ROOM_EASE_MS);
  const jump = Math.max(...f.map((q) => q.roomY0)) - Math.min(...f.map((q) => q.roomY0));
  if (jump <= 0) bad.push(`${w}x${h}: the box does not move her room`);
  for (let i = 1; i < f.length; i++) {
    const a = f[i - 1], b = f[i];
    // never a snap: no frame moves her or her card more than her rest ease would (plus a pixel for the settle)
    for (const key of ['card', 'dot'] as const) if (Math.abs(b[key] - a[key]) > jump * k + 0.6) bad.push(`${w}x${h} t ${b.t.toFixed(0)}: ${key} jumped ${(b[key] - a[key]).toFixed(1)} px`);
    // the box is never seen (at any opacity) over her card, its tag, or her (the lead, 12-10: it was drawn over her words)
    if (b.box > 0 && b.boxBottom >= 0 && (b.card - BUBBLE_TAG_H < b.boxBottom || b.dot < b.boxBottom)) bad.push(`${w}x${h} t ${b.t.toFixed(0)}: the box (opacity ${b.box.toFixed(2)}) over her card`);
    // within 0.5 s of the box appearing, both are clear of it; by 1 s, on or under the room's top
    // (her card's top is under its name tag: the tag is part of the card)
    if (b.t >= 500 && b.boxBottom >= 0 && (b.card - BUBBLE_TAG_H < b.boxBottom || b.dot < b.boxBottom)) bad.push(`${w}x${h} t ${b.t.toFixed(0)}: under the box (card ${b.card.toFixed(1)}, Dot ${b.dot.toFixed(1)}, box to ${b.boxBottom})`);
    if (b.t >= 1000 && b.t < SHOW_MS && (b.card < b.roomY0 - 0.01 || b.dot < b.roomY0 - 0.01)) bad.push(`${w}x${h} t ${b.t.toFixed(0)}: above her room`);
  }
  // and back where they were placed, 1 s after the box leaves
  const end = f[f.length - 1];
  if (Math.abs(end.card - f[0].card) > 0.01 || Math.abs(end.dot - f[0].dot) > 0.01) bad.push(`${w}x${h}: not back (card ${end.card}, Dot ${end.dot})`);
  return bad;
}

test('a card and a hover already up ease out from under the count box within 0.5 s, and back after it, at every size', () => {
  for (const { w, h, ins } of SIZES) assert.deepEqual(faults(frames(w, h, ins), w, h), []);
});

test('the check catches a planted fault: no push (they stay under the box)', () => {
  for (const { w, h, ins } of SIZES) {
    const bad = faults(frames(w, h, ins, easeRoomTop, () => 0), w, h);
    // (the card follows the eased top on its own, Dot is left under the box)
    assert.ok(bad.some((b) => /under the box/.test(b)), `${w}x${h}: no push not caught`);
  }
});

test('the check catches a planted snap: the room top set at once (the card jumps)', () => {
  for (const { w, h, ins } of SIZES) {
    const bad = faults(frames(w, h, ins, (_c, t) => t), w, h);
    assert.ok(bad.some((b) => /jumped/.test(b)), `${w}x${h}: a snap not caught`);
  }
});

test('never faster than her rest ease; held while he presses her card; settles exactly', () => {
  const k = 1 - Math.exp(-DT / ROOM_EASE_MS);
  assert.equal(easeRoomTop(NaN, 120, DT), 120);
  assert.ok(Math.abs(easeRoomTop(100, 160, DT) - (100 + 60 * k)) < 1e-9);
  assert.equal(easeRoomTop(100, 160, DT, true), 100);
  assert.equal(easeRoomTop(159.7, 160, DT), 160);
  // (pressed through the box's first second: the card and Dot stay put while pressed, then ease)
  const f = frames(390, 844, SIZES[0].ins, easeRoomTop, roomPush, [0, 1000]);
  const at = (t: number) => f.find((q) => q.t >= t)!;
  assert.equal(at(500).card, f[0].card);
  assert.ok(at(1600).card > f[0].card);
  assert.equal(roomPush(150, 120), 0);
  assert.equal(roomPush(100, 120), 20);
  assert.equal(roomPush(100, NaN), 0);
});

test('the box waits for her: never seen over her card or its tag, and fades in once she is clear (about 0.5 s, then 150 ms)', () => {
  for (const { w, h, ins } of SIZES) {
    const f = frames(w, h, ins);
    assert.deepEqual(faults(f, w, h).filter((b) => /the box/.test(b)), []);
    const first = f.find((q) => q.box > 0)!;
    const full = f.find((q) => q.box >= 1)!;
    // (once she is clear: about the glide's first 0.3-0.5 s)
    assert.ok(first.t > 150 && first.t < 600, `${w}x${h}: the box first shows at ${first.t}`);
    assert.ok(full.t - first.t >= 100 && full.t - first.t <= 200, `${w}x${h}: its fade took ${full.t - first.t} ms`);
  }
});

test('the check catches a planted fault: the box at once', () => {
  for (const { w, h, ins } of SIZES) {
    const bad = faults(frames(w, h, ins, easeRoomTop, roomPush, undefined, (_p, up) => (up ? 1 : 0)), w, h);
    assert.ok(bad.some((b) => /the box/.test(b)), `${w}x${h}: the box at once not caught`);
  }
});

test("the box asks her guide: a room she has not seen yet, or not reached, waits; with no guide running it does not", () => {
  publishRoom(4, 0, 1000);
  assert.equal(roomSettled(5, 1010), false, 'a room she has not seen');
  publishRoom(5, 30, 1040);
  assert.equal(roomSettled(5, 1050), false, 'seen, not reached');
  publishRoom(5, ROOM_CLEAR_PX + 0.1, 1100);
  assert.equal(roomSettled(5, 1110), false, 'not yet clear');
  publishRoom(5, ROOM_CLEAR_PX, 1400);
  assert.equal(roomSettled(5, 1410), true);
  assert.equal(roomSettled(9, 1400 + GUIDE_GONE_MS + 1), true, 'no guide running');
  assert.equal(boxFade(0.5, false, 33), 0);
  assert.equal(boxFade(0.9, true, 33), 1);
});

// ENG-36K: her card, up already and placed again (the find strip: the score's pill came in under it and it was put ~90 px left and
// ~60 px down in one frame), glides to its new place at her rest ease
type Glide = (g: CardGlide, key: number, x: number, y: number, dt: number, held?: boolean) => CardGlide;
function glideFaults(glide: Glide): string[] {
  const bad: string[] = [];
  for (const dt of [1000 / 30, 1000 / 60, 100]) {
    const step = 1 - Math.exp(-dt / ROOM_EASE_MS);
    // (a) placed again, the strip's move, and twice over (placed again while still gliding): every frame's move within her rest
    // ease's step of what is left, settled exactly on its place
    {
      const g = newCardGlide();
      glide(g, 1, 112, 105, dt);
      let px = g.x, py = g.y, settled = -1;
      for (let i = 1; i * dt <= 1500; i++) {
        const [tx, ty] = i * dt < 200 ? [20, 163] : [60, 140];
        glide(g, 1, tx, ty, dt);
        const moved = Math.hypot(g.x - px, g.y - py), left = Math.hypot(tx - px, ty - py);
        if (moved > left * step + 0.71 + 1e-9) bad.push(`dt ${dt.toFixed(1)}: moved ${moved.toFixed(1)} px in a frame, ${left.toFixed(1)} left (ease step ${(left * step).toFixed(1)})`);
        if (settled < 0 && g.x === 60 && g.y === 140) settled = i * dt;
        px = g.x;
        py = g.y;
      }
      if (settled < 0 || settled > 1300) bad.push(`dt ${dt.toFixed(1)}: not settled on its new place by 1.3 s (${settled})`);
    }
    // (b) a new card is put at its place at once; (c) a pressed card stays under his finger, then goes on once let go
    {
      const g = newCardGlide();
      glide(g, 3, 50, 50, dt);
      glide(g, 4, 200, 300, dt);
      if (g.x !== 200 || g.y !== 300) bad.push(`dt ${dt.toFixed(1)}: a new card was not put at its place at once`);
      glide(g, 4, 10, 10, dt, true);
      if (g.x !== 200 || g.y !== 300) bad.push(`dt ${dt.toFixed(1)}: a pressed card moved out from under his finger`);
      glide(g, 4, 10, 10, dt);
      if (!(g.x < 200 && g.x > 10)) bad.push(`dt ${dt.toFixed(1)}: let go, it did not glide on`);
    }
  }
  return bad;
}

test('her card placed again glides to its new place at her rest ease, never a jump; a new card goes straight to its place (ENG-36K)', () => {
  assert.deepEqual(glideFaults(glideCard), []);
});

test('the check catches a planted jump: a card placed again shown at its new place at once', () => {
  const snap: Glide = (g, key, x, y) => Object.assign(g, { key, x, y });
  assert.ok(glideFaults(snap).some((s) => /moved .* in a frame/.test(s)), 'the snap is caught');
});
