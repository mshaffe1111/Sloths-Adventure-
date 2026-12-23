/**
 * NEVER OVER HIM (ENG-W5T, the lead 12-23): her card slid across him on his vine (5-7 upright) and across the butler as he poured (5-6 upright):
 * placed clear, it went there in a straight line; and at the door she hung on his face and on the green words there: her place is a spot on
 * the screen, and he had moved under it. The frames run as DotGuide.tsx runs them; each check is shown to catch the old way.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { glideCard, hopPast, newCardGlide, wayCrosses, type KeepBox } from './dotRoomEase.ts';
import { BUBBLE_TAG_H, besideSpot, boxOn, cardKeeps, cardOnDanger, cardOnHim, DOT_HALF, dotOnHim, easeAside, fallbackSafeArea, flyLift, hoverSpot, lawRects, nextFootholds, nudgeClear, offHim, placeBubble, pokeyRect, type Rect } from './dotGuidePerch.ts';
import { layMoons, W5Moon } from './w5Moon.ts';
import type { Platform } from './types.ts';
import { emptyGuideView, toScreenX, type GuideView } from './dotGuideView.ts';

const SHAPES = [[390, 844], [844, 390], [320, 640], [915, 412]] as const;
const DT = 1000 / 30;
function view(w: number, h: number, sx: number, feet: number, o: Partial<GuideView> = {}): GuideView {
  return Object.assign(emptyGuideView(), { live: true, cssW: w, cssH: h, px: sx, py: feet, ...o });
}

/** a card up at `from` and placed again at `to`: the frames it lies on him or on what is live. `hop`: as DotGuide.tsx has it now */
function framesOver(v: GuideView, from: [number, number], to: [number, number], bw: number, bh: number, hop: boolean): number {
  const g = newCardGlide(), keeps: Rect[] = [];
  glideCard(g, 1, ...from, DT);
  let n = 0;
  for (let i = 0; i < 45; i++) {
    if (hop) hopPast(g, 1, ...to, 0, 0, bw, bh, BUBBLE_TAG_H, cardKeeps(v, keeps));
    glideCard(g, 1, ...to, DT);
    if (cardOnHim(v, g.x, g.y, bw, bh) || cardOnDanger(v, g.x, g.y, bw, bh)) n++;
  }
  assert.deepEqual([g.x, g.y], to, 'it is at its new place');
  return n;
}

test('her card placed again on the other side of him never lies on him on the way: on the ground, a vine, a net, a rope (5-7 upright)', () => {
  for (const [w, h] of SHAPES) for (const hold of [{}, { climbing: true }, { swinging: true }, { hanging: true }]) {
    const v = view(w, h, w / 2, h * 0.55, hold), p = pokeyRect(v, 0), bw = Math.min(270, w - 20), bh = 50;
    const x = w / 2 - bw / 2, over = p.y0 - 40 - bh, under = p.y1 + 40;
    for (const [a, b] of [[over, under], [under, over]]) {
      assert.ok(framesOver(v, [x, a], [x, b], bw, bh, false) >= 3, `${w}x${h}: the old slide lies on him (the check sees it)`);
      assert.equal(framesOver(v, [x, a], [x, b], bw, bh, true), 0, `${w}x${h}`);
    }
  }
});

test('... nor on the butler who pours (5-6 upright): what is live is crossed no more than he is', () => {
  const v = view(390, 844, 120, 430, { dangers: [{ x0: 130, x1: 190, y0: 270, y1: 335 }] });
  assert.ok(framesOver(v, [40, 470], [40, 180], 275, 45, false) >= 3, 'the old slide lies on him');
  assert.equal(framesOver(v, [40, 470], [40, 180], 275, 45, true), 0);
});

test('a way that crosses nothing still glides (ENG-36K); a pressed card stays under his finger', () => {
  const him: KeepBox = { x0: 180, y0: 400, x1: 220, y1: 460 };
  const g = newCardGlide();
  glideCard(g, 1, 20, 100, DT);
  assert.equal(hopPast(g, 1, 20, 200, 0, 0, 270, 50, 14, [him]), false);
  assert.equal(hopPast(g, 1, 20, 600, 0, 0, 270, 50, 14, [him], true), false, 'pressed');
  assert.equal(g.y, 100);
  assert.equal(hopPast(g, 1, 20, 600, 0, 0, 270, 50, 14, [him]), true);
  assert.equal(g.y, 600);
  assert.equal(wayCrosses(0, 0, 0, 0, 10, 10, 0, { x0: 50, y0: 50, x1: 60, y1: 60 }), false);
  // (nowhere clear: its new place is on him too; it glides, it does not flicker)
  assert.equal(hopPast(g, 1, 20, 420, 0, 0, 270, 50, 14, [him]), false);
});

test('with his half of the screen full, the whole screen is looked at, the earth under him too, and the card is clear', () => {
  // (he stands low, a butler and his pour fill the upper half between the edges)
  const v = view(390, 844, 120, 470, { dangers: [{ x0: -40, x1: 430, y0: 90, y1: 400 }] });
  const law = lawRects(v, []), at = placeBubble(195, 420, 275, 45, fallbackSafeArea(390, 844), [], ['above', 'below', 'left', 'right'], 0, [pokeyRect(v)], 0, pokeyRect(v), law, [], [], []);
  assert.ok(!cardOnHim(v, at.x, at.y, 275, 45) && !cardOnDanger(v, at.x, at.y, 275, 45), `${at.x}, ${at.y}`);
  assert.ok(at.y > 470, 'under his feet');
});

const box = (x: number, y: number): Rect => ({ x0: x - DOT_HALF.w, y0: y - DOT_HALF.h, x1: x + DOT_HALF.w, y1: y + DOT_HALF.h });
const meet = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

test('at the way out she is beside him, on the side the door is not, off his face and off the green words, every shape and either way in', () => {
  for (const [w, h] of SHAPES) for (const f of [1, -1] as const) for (const at of [0.35, 0.5, 0.65]) {
    const sx = w * at, feet = h * 0.6;
    const v = view(w, h, sx, feet, { facing: f, door: sx + f * 40, popups: [{ x: sx, y: feet - 60 }] });
    // (where she landed: beside where he was 90 px back; the view stood still and he came on, under her)
    const spot = { ...hoverSpot(view(w, h, sx + f * 90, feet, { facing: f })) };
    assert.ok(dotOnHim(v, spot.x, spot.y), `${w}x${h}: her old place is on him (the check sees it)`);
    for (let i = 0; i < 30; i++) {
      easeAside(v, spot, besideSpot(v, spot.x, spot.y), DT);
      assert.ok(!dotOnHim(v, spot.x, spot.y), `${w}x${h} f${f} frame ${i}: on him (${spot.x.toFixed(0)}, ${spot.y.toFixed(0)})`);
    }
    const cx = toScreenX(v, v.px);
    assert.ok((spot.x - cx) * f < 0, `${w}x${h} f${f}: on the door's side`);
    assert.ok(Math.abs(spot.y - (pokeyRect(v, 0).y0 + pokeyRect(v, 0).y1) / 2) < 2, 'at his chest');
    // (the words: up to 110 px either side of him, one line, over his head and rising)
    assert.ok(!meet(box(spot.x, spot.y), { x0: cx - 110, y0: feet - 78, x1: cx + 110, y1: feet - 56 }), 'on the green words');
  }
});

test('on a vine, a net or a rope he comes under her: she goes aside to the side she is on, and is never on him from then', () => {
  for (const [w, h] of SHAPES) for (const hold of ['climbing', 'swinging', 'hanging'] as const) for (const s of [1, -1] as const) {
    const v = view(w, h, w / 2, h * 0.6, { [hold]: true, facing: 1 }), p = pokeyRect(v, 0);
    const at = { x: w / 2 + s * 14, y: (p.y0 + p.y1) / 2 - 10 };
    assert.ok(dotOnHim(v, at.x, at.y));
    for (let i = 0; i < 30; i++) {
      v.py -= 4; // (he climbs on)
      easeAside(v, at, besideSpot(v, at.x, at.y), DT);
      assert.ok(!dotOnHim(v, at.x, at.y, 5), `${w}x${h} ${hold} frame ${i}`);
    }
    assert.ok((at.x - w / 2) * s > 0, 'on the side she was');
  }
});

test('she flies over him, never across him: in from the corner, past him to his other side, and away', () => {
  for (const [w, h] of SHAPES) for (const s of [1, -1]) {
    const v = view(w, h, w / 2, h * 0.6), y = pokeyRect(v, 0).y0 + 10, from = w / 2 - s * 150, to = w / 2 + s * 150;
    let old = 0, lift = 0, wasY = y, step = 0;
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, at = { x: from + (to - from) * u, y };
      if (dotOnHim(v, at.x, at.y, 0)) old++;
      lift = flyLift(v, at.x, at.y, to, lift, DT);
      at.y -= lift;
      offHim(v, at);
      assert.ok(!dotOnHim(v, at.x, at.y, 5), `${w}x${h} frame ${i}`);
      step = Math.max(step, Math.abs(at.y - wasY));
      wasY = at.y;
    }
    assert.ok(old >= 4, 'the old way crosses him (the check sees it)');
    assert.ok(step < 30, `no jump: ${step.toFixed(0)} px in a frame`);
  }
});

test('he comes against a card that is up: it gives way by as little as clears him; with no room that near, it is placed again', () => {
  const v = view(390, 844, 120, 430), keeps = cardKeeps(v, []), safe = { x0: 16, y0: 130, x1: 374, y1: 780 };
  const n = nudgeClear(16, 425, 270, 50, keeps, safe)!;
  assert.ok(n && n.x === 16 && n.y > 425 && n.y < 465 && !cardOnHim(v, n.x, n.y, 270, 50));
  assert.equal(nudgeClear(16, 380, 270, 50, keeps, safe), null, 'right across him: too far to nudge');
  assert.equal(nudgeClear(16, 425, 270, 50, keeps, { ...safe, y1: 480 }), null, 'off the screen');
});

test('his next foothold is the nearest ledge ahead he can land on, and a card is kept off it', () => {
  const v = view(844, 390, 200, 250, { platforms: [{ x: 100, y: 250, width: 160 }, { x: 330, y: 220, width: 300 }, { x: 640, y: 200, width: 100 }] as unknown as GuideView['platforms'] });
  const [f, g] = nextFootholds(v, []);
  assert.deepEqual([g.x0, g.x1], [640, 740], 'and the one after it');
  assert.deepEqual([f.x0, f.x1], [330, 450]);
  assert.ok(f.y0 < 220 && f.y1 > 220);
  // (a drop of 220 px; and in the air, the floor he is over, however far back it begins)
  const drop = nextFootholds(view(844, 390, 200, 150, { platforms: [{ x: 100, y: 150, width: 140 }, { x: 300, y: 370, width: 300 }] as unknown as GuideView['platforms'] }), [])[0];
  assert.ok(drop && drop.x0 === 300 && drop.y1 > 370);
  const fall = nextFootholds(view(844, 390, 400, 150, { grounded: false, platforms: [{ x: 0, y: 240, width: 800 }] as unknown as GuideView['platforms'] }), [])[0];
  assert.ok(fall && fall.x0 > 380 && fall.x1 <= 545 && fall.y1 > 240);
  const n = nudgeClear(250, 150, 90, 50, [f], { x0: 16, y0: 60, x1: 828, y1: 380 })!;
  assert.ok(n && (n.y + 50 <= f.y0 || n.x + 90 <= f.x0));
});

test('high on the screen, with no room over his head under the HUD, she keeps to his side and is not on him', () => {
  for (const [w, h] of SHAPES) {
    const v = view(w, h, w / 2, fallbackSafeArea(w, h).rect.y0 + 62, { facing: 1 }), at = { x: w / 2 + 12, y: fallbackSafeArea(w, h).rect.y0 + 20 };
    assert.ok(dotOnHim(v, at.x, at.y));
    for (let i = 0; i < 20; i++) easeAside(v, at, besideSpot(v, at.x, at.y), DT);
    assert.ok(!dotOnHim(v, at.x, at.y, 5) && at.y >= fallbackSafeArea(w, h).rect.y0 + 19, `${w}x${h}: ${at.x}, ${at.y}`);
  }
});

test("a moonflower's head, open or shut, and the lilies before him are kept clear of; with the way ahead full, the card goes over the ground behind him (5-8 sideways)", () => {
  const platforms: Platform[] = [], moons = layMoons([{ x: 8560, floor: 1560, steps: [{ x: 8320, y: 1385 }, { x: 8530, y: 1385 }, { x: 8700, y: 1385, only: 'light' }] }], platforms, () => platforms.length + 1, 'normal');
  const moon = new W5Moon(moons, platforms), live: Array<{ x0: number; x1: number; y0: number; y1: number }> = [];
  moon.guideLive({ x: 8317, y: 1385 }, live);
  assert.equal(live.length, 3, 'the head, and the two steps he is not on');
  for (let t = 0; t < 9; t += 0.5) {
    moon.t = t;
    const now: typeof live = [];
    moon.guideLive({ x: 8317, y: 1385 }, now);
    assert.deepEqual(now, live, 'the same whether it is open or shut');
  }
  // (as the page had it: 844 x 390, zoom 0.722, he on the post at 378, 221)
  const v = view(844, 390, 8317, 1385, { zoom: 0.722, camX: 8317 - 378 / 0.722, camY: 1385 - 221 / 0.722, dangers: live });
  assert.ok(cardOnDanger(v, 462, 144, 336, 70), 'where the card was: on the lily and the flower');
  const at = placeBubble(422, 195, 336, 70, fallbackSafeArea(844, 390), [], ['above', 'below', 'left', 'right'], 0, [pokeyRect(v)], 0, pokeyRect(v), lawRects(v, []), [], [], []);
  assert.ok(!cardOnDanger(v, at.x, at.y, 336, 70) && !cardOnHim(v, at.x, at.y, 336, 70) && at.x + 336 < 378 + 60, `${at.x}, ${at.y}`);
});

test("at the door a card keeps off the door's words too, as wide as they are (3-3 sideways: it lay on the first of them)", () => {
  // (as the page had it: 844 x 390, zoom 0.722, he at 528, 222, the card at 236..472)
  const words = 'The glowworms light the way out.', at = { zoom: 0.722, camX: 0, camY: 0, popups: [{ x: 528 / 0.722, y: 222 / 0.722 - 74, text: words }] };
  const v = view(844, 390, 528 / 0.722, 222 / 0.722, { ...at, door: 555 / 0.722 }), keeps = cardKeeps(v, []);
  assert.ok(boxOn(keeps, 236, 132, 236, 44), 'where it lay');
  assert.ok(!boxOn(cardKeeps(view(844, 390, 528 / 0.722, 222 / 0.722, at), []), 236, 132, 236, 44), 'only at the door: a +100 on the way moves no card');
  const n = nudgeClear(236, 132, 236, 44, keeps, { x0: 16, y0: 90, x1: 828, y1: 374 });
  assert.ok(n && !boxOn(keeps, n.x, n.y, 236, 44), 'a little aside is enough');
});

test('DotGuide.tsx runs both: the card is never slid without hopPast, and she is moved aside', () => {
  const src = readFileSync(new URL('../components/dot/DotGuide.tsx', import.meta.url), 'utf8');
  assert.match(src, /if \(hopPast\([^\n]+\) hopped = true;\n\s+const gl = glideCard\(/);
  assert.equal(src.match(/[^.]\bglideCard\(/g)?.length, 1);
  assert.match(src, /if \(out \|\| dotOnHim\(v, p\.sx, p\.sy\)\) run\.aside = true;/);
  assert.match(src, /easeAside\(v, asideAt, to, dt\);/);
  // (and fading out, its line over: gone at once when he comes under it)
  assert.match(src, /now < run\.fadeUntil && !boxOn\(cardKeeps\(v, run\.keeps\), run\.lastBx/);
});
