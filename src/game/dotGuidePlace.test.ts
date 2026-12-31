import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { MoveWatch } from './dotGuideWatch.ts';
import { GUIDE, GuideQueue, type GuideLine, type MoveId } from './dotGuide.ts';
import { BUBBLE_TAG_H, PUNCH_REACH, cornerBubble, faceRects, fallbackSafeArea, guardianCorner, hidesFace, hoverSpot, landingRects, perchPoseFor, placeBubble, pokeyRect, popupRects, weakSpotRect, type Rect } from './dotGuidePerch.ts';
import { SKIP_ARM_MS, dotHelp, helpAllows, markSkipOffered, offersSkip, skipOffered, skipTapCounts, skipTips } from './dotGuideHelp.ts';
import { gestureMove } from './dotLines.ts';

const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const spotBox = (s: { x: number; y: number }): Rect => ({ x0: s.x - 26, y0: s.y - 20, x1: s.x + 26, y1: s.y + 20 });

/** a view of Pokey standing on the ground at screen x `sx` (zoom 1, camera at 0,0) */
function view(w: number, h: number, sx: number, facing: 1 | -1 = 1): GuideView {
  const v = emptyGuideView();
  v.live = true;
  v.cssW = w;
  v.cssH = h;
  v.zoom = 1;
  v.px = sx;
  v.py = h * 0.7;
  v.facing = facing;
  return v;
}

test('hovering, Dot keeps off Pokey and his punch reach, even with his back to the screen edge (QA v189, 1-3 at 320x782)', () => {
  for (const [w, h] of [[320, 782], [390, 844], [844, 390], [640, 320], [782, 288]] as const) {
    for (const [sx, f] of [[10, 1], [w / 2, 1], [w - 50, -1], [w / 2, -1], [4, -1]] as const) {
      const v = view(w, h, sx, f);
      const s = hoverSpot(v);
      const p = pokeyRect(v, 0);
      const reach = { x0: f > 0 ? p.x1 : p.x0 - PUNCH_REACH, y0: p.y0, x1: f > 0 ? p.x1 + PUNCH_REACH : p.x0, y1: p.y1 };
      assert.ok(!overlaps(spotBox(s), p), `${w}x${h} at ${sx} facing ${f}: on his body (${s.x}, ${s.y})`);
      assert.ok(!overlaps(spotBox(s), reach), `${w}x${h} at ${sx} facing ${f}: in his punch (${s.x}, ${s.y})`);
      assert.ok(s.x >= 0 && s.x <= w, 'on screen');
    }
  }
});

test('hovering, she rises off a score pop-up ("+100 FLOWER!")', () => {
  const v = view(390, 844, 150);
  const at = hoverSpot(v);
  v.popups = [{ x: at.x, y: at.y + 10 }];
  const s = hoverSpot(v);
  assert.ok(Math.abs(s.y - (at.y + 10)) >= 40, `clear of the pop-up (${s.y})`);
  // and her bubble keeps off it too
  const r = popupRects(v, []);
  assert.equal(r.length, 1);
});

test('her bubble keeps off the landing ahead of him (QA v189: the mossy block in 1-3)', () => {
  const v = view(844, 390, 200);
  // the ground he stands on, and a raised block ahead he must jump to
  v.platforms = [
    { x: 0, y: v.py, width: 2000, height: 40, type: 'solid' },
    { x: 330, y: v.py - 110, width: 160, height: 40, type: 'solid' },
  ];
  const land = landingRects(v, []);
  assert.equal(land.length, 1, 'the block ahead, not the ground under him');
  assert.ok(land[0].x0 <= 330 && land[0].x1 >= 450);
  const safe = fallbackSafeArea(844, 390);
  // a speaker just above him and to the right: the spot above her would cover the block
  const b = placeBubble(300, v.py - 150, 220, 60, safe, [...land, pokeyRect(v)], ['above', 'left', 'right', 'below'], 26, [pokeyRect(v, 4)]);
  assert.ok(!overlaps({ x0: b.x, y0: b.y, x1: b.x + 220, y1: b.y + 60 }, land[0]), `bubble on the landing at ${b.x},${b.y}`);
  // facing the other way, the block is behind him: nothing ahead to keep clear
  v.facing = -1;
  assert.equal(landingRects(v, []).length, 0);
});

test("in a boss fight her bubble never covers the open weak spot (its NOW! marker sits on it), and its lines go within 6 s", () => {
  const v = view(844, 390, 100);
  assert.equal(weakSpotRect(v), null, 'closed: nothing to keep off');
  v.weakOn = true;
  v.weakX = 380;
  v.weakY = 120;
  v.weakW = 80;
  v.weakH = 60;
  const ws = weakSpotRect(v)!;
  assert.ok(ws.y0 < 120 - 36, 'room for the NOW! above it');
  const safe = fallbackSafeArea(844, 390);
  const b = placeBubble(420, 200, 240, 60, safe, [], ['above', 'left', 'right', 'below'], 26, [ws]);
  assert.ok(!overlaps({ x0: b.x, y0: b.y, x1: b.x + 240, y1: b.y + 60 }, ws), `bubble on the weak spot at ${b.x},${b.y}`);
  // a boss line with a move that never comes still goes at 6 s
  const q = new GuideQueue();
  q.push({ key: 'b', text: 'Flick up when he lands.', kind: 'teach', move: 'jump', who: 'Dot', source: 'engine', capMs: GUIDE.bossLineMs }, 0);
  q.tick(0, { danger: false, moveCount: () => 0 });
  assert.equal(q.tick(GUIDE.bossLineMs - 100, { danger: true, moveCount: () => 0 })?.line.key, 'b');
  assert.equal(q.tick(GUIDE.bossLineMs, { danger: true, moveCount: () => 0 }), null);
});

test('a mushroom tip waits for a bounce, not any jump (QA v189: 1-2 closed on a slide and a hop)', () => {
  assert.equal(gestureMove('flick-up', 'mushroom'), 'bounce');
  assert.equal(gestureMove('flick-up', 'gap'), 'jump');
  const v = emptyGuideView();
  const w = new MoveWatch();
  w.step(v);
  v.grounded = false;
  v.vy = -640;
  w.step(v);
  assert.equal(w.count('jump'), 1);
  assert.equal(w.count('bounce'), 0, 'a jump is not a bounce');
  v.vy = 200;
  w.step(v);
  v.vy = -830;
  w.step(v);
  assert.equal(w.count('bounce'), 1, 'flung up off the mushroom');
});

test('perched, she talks while she says her line, then points the way to the thing', () => {
  const talk = ['talk', 'talkSmall', 'perch'];
  assert.equal(perchPoseFor(-1, 5, false, 100, 0, 0), 'perch', 'no line: she sits');
  assert.ok(talk.includes(perchPoseFor(200, 5, false, 100, 0, 0)));
  let opened = false;
  for (let t = 0; t < 1000; t += 60) if (perchPoseFor(300, 5, false, 100, 0, t).startsWith('talk')) opened = true;
  assert.ok(opened, 'her beak opens');
  assert.equal(perchPoseFor(5000, 5, false, 100, 0, 0), 'pointFwd');
  assert.equal(perchPoseFor(5000, 5, false, 30, -200, 0), 'pointUp');
  assert.equal(perchPoseFor(5000, 5, false, -30, 200, 0), 'pointDown');
  assert.equal(perchPoseFor(5000, 5, false, null, 0, 0), 'perch', 'nothing to point at');
  // a move tip that stays up: she says it again every 6 s
  assert.ok(talk.includes(perchPoseFor(6200, 5, true, 100, 0, 0)));
});

function memStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}
const tip = (kind: GuideLine['kind'], who: GuideLine['who'] = 'Dot') => ({ kind, who });

test('Skip tips: offered once per device, never on 1-1 or the coach (DOT-5); tapping it turns tips off (Quiet) but keeps the locked-exit lines', () => {
  const s = memStore();
  const none = new Set<string>();
  assert.equal(skipOffered(s), false);
  // not on a must-know line, a warning, a story, or someone else's line
  assert.equal(offersSkip(tip('must'), 'teach', '1-2', s), false);
  assert.equal(offersSkip(tip('danger'), 'teach', '1-2', s), false);
  assert.equal(offersSkip(tip('story'), 'teach', '1-2', s), false);
  assert.equal(offersSkip(tip('teach', 'Pokey'), 'teach', '1-2', s), false);
  // not on the first stage's coach lines, nor anywhere in 1-1: a newcomer tapping the bubble away turned tips off before learning to run
  assert.equal(offersSkip({ ...tip('teach'), source: 'coach' }, 'teach', '1-2', s), false);
  assert.equal(offersSkip(tip('teach'), 'teach', '1-1', s), false);
  // not when tips are already off
  assert.equal(offersSkip(tip('teach'), 'quiet', '1-2', s), false);
  // the first tip after 1-1, on Help or Tips: yes; marked as offered when it goes up, it is never offered again
  assert.equal(offersSkip(tip('teach'), 'reminders', '1-2', s), true);
  assert.equal(offersSkip(tip('teach'), 'teach', '1-2', s), true);
  markSkipOffered(s);
  assert.equal(offersSkip(tip('teach'), 'teach', '1-2', s), false);
  assert.equal(offersSkip(tip('info'), 'teach', '1-2', s), false);
  // not tapped: the setting stays (nothing picked: Tips on Normal, Help on Easy)
  assert.equal(dotHelp(s), 'reminders');
  const easy = memStore();
  easy.setItem('sloth_difficulty', 'easy');
  assert.equal(dotHelp(easy), 'teach');
  // tapped (on another fresh phone): Quiet, and still offered only once
  const s2 = memStore();
  assert.equal(offersSkip(tip('teach'), 'teach', '1-3', s2), true);
  assert.equal(skipTips(s2), 'quiet');
  assert.equal(dotHelp(s2), 'quiet');
  assert.equal(skipOffered(s2), true);
  assert.equal(helpAllows({ kind: 'must' }, dotHelp(s2), none), true, 'a locked exit is still explained');
  assert.equal(helpAllows({ kind: 'teach', skill: 'move:jump' }, dotHelp(s2), none), false, 'tips are off');
});

test('Skip tips needs a deliberate tap: not in its first moments (a tap meant for the game), and only a touch that began on it', () => {
  // (QA: Cheddarbob played on Quiet from his first second; Dot's first tip comes while the thumb is busy with the game)
  assert.ok(SKIP_ARM_MS >= 1000);
  assert.equal(skipTapCounts(200, true), false, 'a tap as the bubble comes up');
  assert.equal(skipTapCounts(SKIP_ARM_MS - 1, true), false);
  assert.equal(skipTapCounts(SKIP_ARM_MS + 500, false), false, 'a touch that came from elsewhere onto it');
  assert.equal(skipTapCounts(SKIP_ARM_MS + 500, true), true);
  // a key (Enter on the focused button) is always on purpose
  assert.equal(skipTapCounts(100, false, true), true);
});

test('turning tips off takes the line down at once (no 1.5 s wait), and what Quiet would not say goes with it', () => {
  const q = new GuideQueue();
  const env = { danger: false, moveCount: (_m: MoveId) => 0 };
  q.push({ key: 't', text: 'Slide your thumb to run. Keep it down.', kind: 'teach', who: 'Dot', source: 'coach', move: 'run' }, 0);
  q.push({ key: 'g', text: 'Collect 16 fruit', kind: 'goal', who: 'Dot', source: 'engine' }, 0);
  q.push({ key: 'm', text: 'Sealed: finish the goal first', kind: 'must', who: 'Dot', source: 'engine' }, 0);
  q.tick(0, env);
  assert.equal(q.cur?.line.key, 'm');
  q.tick(GUIDE.minShowMs + 5000, env);
  q.tick(GUIDE.minShowMs + 6000, env);
  assert.equal(q.cur?.line.key, 't');
  const at = q.cur!.startedAt;
  q.clear((l) => !helpAllows(l, 'quiet', new Set()), at + 100, true);
  assert.equal(q.cur, null);
  assert.equal(q.size, 0);
});

test('in a boss fight her bubble sits in a corner band away from the boss, off Pokey and the weak spot, with Dot beside it, not on him (QA v189, 1-10)', () => {
  for (const [w, h] of [[390, 844], [844, 390], [640, 320]] as const) {
    const v = view(w, h, w * 0.3);
    v.boss = true;
    v.bossX = w * 0.75;
    const safe = fallbackSafeArea(w, h);
    const c = cornerBubble(v, 240, 64, safe, [pokeyRect(v, 4)]);
    const box = { x0: c.bub.x, y0: c.bub.y, x1: c.bub.x + 240, y1: c.bub.y + 64 };
    assert.ok(box.x0 <= safe.rect.x0 + 1, `${w}x${h}: against the side away from the boss (${box.x0})`);
    assert.ok(box.y1 < h * 0.4 || box.y0 > h * 0.5, `${w}x${h}: in a band, not the arena middle`);
    assert.ok(!overlaps(box, pokeyRect(v)), `${w}x${h}: off Pokey`);
    assert.ok(!overlaps(spotBox(c.dot), pokeyRect(v, 0)), `${w}x${h}: Dot is not on Pokey`);
    // the weak spot open in that corner: upright she takes the bottom band instead
    if (h > w) {
      v.weakOn = true;
      v.weakX = safe.rect.x0 + 20;
      v.weakY = safe.rect.y0 + 10;
      v.weakW = 60;
      v.weakH = 40;
      const ws = weakSpotRect(v)!;
      const c2 = cornerBubble(v, 240, 64, safe, [pokeyRect(v, 4), ws]);
      assert.ok(!overlaps({ x0: c2.bub.x, y0: c2.bub.y, x1: c2.bub.x + 240, y1: c2.bub.y + 64 }, ws), 'off the weak spot and its NOW!');
      for (const k of safe.keepOut) assert.ok(!overlaps({ x0: c2.bub.x, y0: c2.bub.y, x1: c2.bub.x + 240, y1: c2.bub.y + 64 }, k), 'out of the thumb zone');
    }
  }
});

/** the hearts and lives, and the menu, as the page hangs them */
const hung = (w: number) => [{ x0: 20, y0: 41, x1: 104, y1: 92 }, { x0: w - 81, y0: 41, x1: w - 2, y1: 103 }];
const cardBox = (c: { bub: { x: number; y: number } }, cw: number, ch = 64): Rect => ({ x0: c.bub.x, y0: c.bub.y - BUBBLE_TAG_H, x1: c.bub.x + cw, y1: c.bub.y + ch });
test('WHERE A GUARDIAN IS MET her card has one place for its line (the lead, 12-31): on the screen, clear of the hearts, the lives and the menu, off his face, his words and Pokey, both ways up, wherever those are; she by it, on the screen', () => {
  for (const [w, h] of [[390, 844], [412, 915], [844, 390], [640, 320]] as const) for (const cw of [180, 243, 300]) for (const at of [0.15, 0.35, 0.5, 0.65, 0.85]) for (const high of [0.2, 0.35, 0.5]) for (const him of [0.2, 0.5, 0.8]) {
    const v = view(w, h, w * him), safe = { ...fallbackSafeArea(w, h), never: hung(w) }, tell = `${w}x${h} card ${cw} face ${at},${high} Pokey ${him}`; v.met = true; v.faces = [{ x0: w * at - 40, x1: w * at + 40, y0: h * high - 30, y1: h * high + 30 }];
    if (w === 640 && cw > 243) continue; /* (a card half as wide as the smallest screen held sideways: with his face high and Pokey in the middle no place is free of both) */
    const c = guardianCorner(v, cw, 64, safe), b = cardBox(c, cw); assert.ok(b.x0 >= 0 && b.x1 <= w && b.y0 >= 0 && b.y1 <= h, `${tell}: on the screen`); assert.ok(hung(w).every((k) => !overlaps(b, k)), `${tell}: off what the page hangs there`);
    assert.ok(!overlaps(b, pokeyRect(v, 0)), `${tell}: off him`); assert.ok(!overlaps(b, faceRects(v, 0)[0]), `${tell}: off his face`); assert.ok(c.clear); assert.ok(c.dot.x > 0 && c.dot.x < w && c.dot.y > 0 && c.dot.y < h, `${tell}: she is on the screen`);
  }
});
test('... and the air over his brow under its edge is no face hidden (4-10, 12-31: it gave way to her, 396 px, with her face free); a quarter of it is, and so is the edge of his open words', () => {
  const v = view(844, 390, 400); v.met = true; const card = [112, 50, 250, 48] as const; v.faces = [{ x0: 191, x1: 258, y0: 90, y1: 157 }]; assert.ok(!hidesFace(v, ...card)); v.faces = [{ x0: 191, x1: 258, y0: 75, y1: 142 }]; assert.ok(hidesFace(v, ...card));
  v.faces = [{ x0: 600, x1: 660, y0: 90, y1: 157 }, { x0: 200, x1: 300, y0: 88, y1: 128 }]; assert.ok(hidesFace(v, ...card)); v.faces = [v.faces[0]]; assert.ok(!hidesFace(v, ...card));
});
test('... and when his face comes to stay under it, it goes to another place once, clear of the face; and the side a guardian names (4-10) is taken while it is free', () => {
  for (const [w, h] of [[390, 844], [844, 390]] as const) for (const cw of [180, 243]) {
    const v = view(w, h, w * 0.5), safe = { ...fallbackSafeArea(w, h), never: hung(w) }; v.met = true; v.faces = [{ x0: w * 0.6, x1: w * 0.7, y0: h * 0.45, y1: h * 0.55 }]; const a = guardianCorner(v, cw, 64, safe), was = cardBox(a, cw);
    v.faces = [{ x0: was.x0 + cw / 2 - 40, x1: was.x0 + cw / 2 + 40, y0: was.y0, y1: was.y1 }]; const b = guardianCorner(v, cw, 64, safe, a.bub); assert.ok(b.clear && !overlaps(cardBox(b, cw), faceRects(v, 0)[0]), `${w}x${h} ${cw}`); assert.ok(Math.hypot(b.bub.x - a.bub.x, b.bub.y - a.bub.y) > 60);
    v.faces = [{ x0: w * 0.45, x1: w * 0.55, y0: h * 0.5, y1: h * 0.6 }]; for (const side of ['left', 'right'] as const) { v.corner = side; const q = cardBox(guardianCorner(v, cw, 64, safe), cw); assert.ok(side === 'left' ? q.x0 < w * 0.3 : q.x1 > w * 0.7, `${w}x${h} ${side}`); }
  }
});

test("no line starts while the stage-start goal card is up, not even a must-know one: Dot's first line waits until it has gone (QA v189, 640x320)", () => {
  const q = new GuideQueue();
  const hold = { danger: false, hold: true, moveCount: (_m: MoveId) => 0 };
  q.push({ key: 'run', text: 'Slide your thumb to run. Keep it down.', kind: 'teach', who: 'Dot', source: 'coach', move: 'run' }, 0);
  q.push({ key: 'lock', text: 'Sealed: finish the goal first', kind: 'must', who: 'Dot', source: 'engine' }, 0);
  for (let t = 0; t <= 4000; t += 100) assert.equal(q.tick(t, hold), null);
  // the card has shrunk into the counter: the lines come, in order
  assert.equal(q.tick(4100, { ...hold, hold: false })?.line.key, 'lock');
});

test('a move tip for a move already done this stage is not said; one that arrives late closes as soon as the move is done (QA v189)', () => {
  const q = new GuideQueue();
  // she has been double jumping since 16 s: the tip at 37 s is not said
  q.push({ key: 'dbl', text: 'Flick up again midair to jump twice.', kind: 'teach', who: 'Dot', source: 'lesson', move: 'double' }, 37000);
  assert.equal(q.tick(37000, { danger: false, moveCount: (m) => (m === 'double' ? 4 : 0) }), null);
  assert.equal(q.size, 0);
  // a lesson whose first step was already done still says its next step
  const q2 = new GuideQueue();
  const next: GuideLine = { key: 'up', text: 'Slide your thumb up to climb.', kind: 'teach', who: 'Dot', source: 'lesson', move: 'climb' };
  q2.push({ key: 'grab', text: 'Flick up into the trunk to grab it.', kind: 'teach', who: 'Dot', source: 'lesson', move: 'grab', next }, 0);
  const counts: Partial<Record<MoveId, number>> = { grab: 1 };
  const e2 = { danger: false, moveCount: (m: MoveId) => counts[m] ?? 0 };
  q2.tick(0, e2);
  assert.equal(q2.tick(700, e2)?.line.key, 'up');
  // and it closes once he climbs (after its 1.5 s), not 17 s later
  counts.climb = 1;
  assert.equal(q2.tick(1000, e2)?.line.key, 'up');
  assert.equal(q2.tick(700 + GUIDE.minShowMs, e2), null);
});

test("upright, with every side of her blocked by a carving and by Pokey, her bubble goes clear of both, name tag and his feet included (QA v194, 5-1)", () => {
  for (const [w, h] of [[390, 844], [320, 782]] as const) {
    const v = view(w, h, 80);
    v.py = h * 0.62;
    const safe = fallbackSafeArea(w, h);
    const pk = pokeyRect(v, 4);
    // Meeca's words on the tree just ahead of him, from above his head to the ground
    const carving: Rect = { x0: w * 0.36, y0: v.py - 180, x1: w * 0.8, y1: v.py - 4 };
    const bw = w - 32;
    const bh = 111;
    // Dot hovering behind his head
    const b = placeBubble(40, v.py - v.ph - 14, bw, bh, safe, [pokeyRect(v)], ['above', 'left', 'below', 'right'], 32, [pk, carving]);
    const box = { x0: b.x, y0: b.y - BUBBLE_TAG_H, x1: b.x + bw, y1: b.y + bh };
    assert.ok(!overlaps(box, carving), `${w}x${h}: on the carving at ${b.x},${b.y}`);
    assert.ok(!overlaps(box, { ...pk, y1: pk.y1 + 12 }), `${w}x${h}: on Pokey (or his feet) at ${b.x},${b.y}`);
  }
});

test("1-1's grown steps are keep-outs for her bubble (INT-1-1, the Critic's delta 3): on screen, each step with the air he stands in over it", async () => {
  const { grownRects } = await import('./dotGuidePerch.ts');
  const { setGrownSteps } = await import('./helpLadder.ts');
  const v = view(915, 412, 300);
  assert.deepEqual(grownRects(v, []), [], 'none grown: no keep-out');
  setGrownSteps([{ x: v.camX + 200, y: v.camY + 300, width: 160, height: 31 }, { x: v.camX + 5000, y: v.camY + 300, width: 160, height: 31 }]);
  try {
    const r = grownRects(v, []);
    assert.equal(r.length, 1, 'only the step on screen');
    assert.ok(r[0].y1 > r[0].y0 && r[0].x1 - r[0].x0 >= 160 * v.zoom, JSON.stringify(r[0]));
  } finally {
    setGrownSteps([]);
  }
});

test("her card keeps off a want's drawn box and the answer she points at (ENG-CAM39: sideways, 3-9's \"The empty hook!\" sat over the hook)", async () => {
  const { dangerRects, lawRects } = await import('./dotGuidePerch.ts');
  // (3-9 beat 2 sideways at zoom 1, as the real page had it: he on the ground at screen x 300, his feet at 290; the bat hanging up and to
  //  his right; the empty hook and Dot's ring over it up and to his LEFT, where the card went once the view sat him lower)
  const v = view(844, 390, 300);
  v.py = 290;
  const bat = { x0: 300, x1: 410, y0: 118, y1: 183 };
  const answer = { x0: 150, x1: 270, y0: 136, y1: 196 };
  (v as unknown as { wants: Rect[] }).wants = [bat, answer];
  const rects = dangerRects(v, []);
  for (const [name, b] of [['the bat', bat], ['the answer (the hook, her ring)', answer]] as const) {
    assert.ok(rects.some((r) => r.x0 <= b.x0 && r.x1 >= b.x1 && r.y0 <= b.y0 && r.y1 >= b.y1), `${name} is kept out: ${JSON.stringify(rects)}`);
  }
  // (and in the law, which every clear spot beats: as one of the animals alone the card still lost to a spot near her over them)
  const law = lawRects(v, [], 24);
  for (const [name, b] of [['the bat', bat], ['the answer', answer]] as const) {
    assert.ok(law.some((r) => r.x0 <= b.x0 && r.x1 >= b.x1 && r.y0 <= b.y0 && r.y1 >= b.y1), `${name} is in the law`);
  }
  // (the card, placed as DotGuide places her hovering card (her spot where the real page had her, behind him near the hook; the law),
  //  covers neither, nor him)
  const safe = fallbackSafeArea(844, 390);
  const b = placeBubble(255, 233, 290, 47, safe, [...rects, pokeyRect(v, 12)], ['above', 'left', 'right', 'below'], 26, [pokeyRect(v, 24)], 26, pokeyRect(v, 24), law);
  const card: Rect = { x0: b.x, y0: b.y - BUBBLE_TAG_H, x1: b.x + 290, y1: b.y + 47 };
  assert.ok(!overlaps(card, bat), `the card ${JSON.stringify(card)} is off the bat`);
  assert.ok(!overlaps(card, answer), `the card ${JSON.stringify(card)} is off the answer`);
  assert.ok(!overlaps(card, pokeyRect(v)), `the card ${JSON.stringify(card)} is off him`);
  // (nothing laid: nothing kept out, the list as it was)
  (v as unknown as { wants: Rect[] }).wants = [];
  assert.equal(dangerRects(v, []).length, 0);
});

test("job 8b: Dot herself keeps off a want's drawn box (the calmed bat her line is about): her hover spot moves off it, him and his punch still clear", () => {
  for (const f of [1, -1] as const) {
    const v = view(844, 390, 400, f);
    const at = hoverSpot(v);
    // (the bat right where she would hover: world = screen at zoom 1, camera 0,0)
    (v as unknown as { wants: Rect[] }).wants = [{ x0: at.x - 60, x1: at.x + 60, y0: at.y - 50, y1: at.y + 40 }];
    const s = hoverSpot(v);
    const b = (v as unknown as { wants: Rect[] }).wants[0];
    assert.ok(!overlaps(spotBox(s), b), `facing ${f}: off the bat (${Math.round(s.x)}, ${Math.round(s.y)}) vs ${JSON.stringify(b)}`);
    const p = pokeyRect(v, 0);
    assert.ok(!overlaps(spotBox(s), p), `facing ${f}: not on him`);
    const reach = { x0: f > 0 ? p.x1 : p.x0 - PUNCH_REACH, y0: p.y0, x1: f > 0 ? p.x1 + PUNCH_REACH : p.x0, y1: p.y1 };
    assert.ok(!overlaps(spotBox(s), reach), `facing ${f}: not in his punch`);
  }
});

test("job 9a: a card that is up and comes to cover a want (the view moved the calmed bat under it) is seen (cardOnWant) and placed again clear of it", async () => {
  const perch = (await import('./dotGuidePerch.ts')) as unknown as { cardOnWant?: (v: GuideView, bx: number, by: number, bw: number, bh: number) => boolean; lawRects: (v: GuideView, out: Rect[], room?: number) => Rect[] };
  const v = view(844, 390, 420);
  v.py = 290;
  // (DIRECT-39's frame: the card (18,103)-(192,158), the calmed bat about (185,125)-(225,180))
  (v as unknown as { wants: Rect[] }).wants = [{ x0: 185, x1: 225, y0: 125, y1: 180 }];
  assert.equal(typeof perch.cardOnWant, 'function', 'dotGuidePerch.ts sees a want come under a card (cardOnWant)');
  assert.equal(perch.cardOnWant!(v, 18, 103 + BUBBLE_TAG_H, 174, 55 - BUBBLE_TAG_H), true, 'the card over the bat');
  assert.equal(perch.cardOnWant!(v, 18, 300, 174, 40), false, 'a card low on the screen is clear');
  // (placed again over the whole safe area, the want boxes in its law: off the bat and off him)
  const safe = fallbackSafeArea(844, 390);
  const law = perch.lawRects(v, [], 24);
  const b = placeBubble((safe.rect.x0 + safe.rect.x1) / 2, (safe.rect.y0 + safe.rect.y1) / 2, 174, 40, safe, [], ['above', 'below', 'left', 'right'], 0, [pokeyRect(v, 4)], 0, pokeyRect(v, 4), law);
  assert.equal(perch.cardOnWant!(v, b.x, b.y, 174, 40), false, `placed again clear of the bat: ${Math.round(b.x)}, ${Math.round(b.y)}`);
});
