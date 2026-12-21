/**
 * ENG-MIDPLAY (the lead 12-20): the readers that DECIDE PLAY read Pokey where he is: his middle is the engine's x, his feet its y
 * (heroPoint.ts; heroSprite.ts draws him round them). Each read him 22 px ahead (x + width / 2) or 48 px low (y + height):
 *   the kick reach (somethingToKick: whether a sideways flick kicks, KICK_NEAR_PX either side of his middle),
 *   the heart-fall gap (heartFall: which gap he fell at, 160 px either side of it),
 *   the tip band (a rolled stage's tip waits for his feet inside its section's band: gen2/pipeline.ts tipBand is built from floor tops,
 *   and the level check's tipReach walks his feet as y, so the engine now agrees with the check),
 *   Dot's "behind him" (dotBehind.ts thingBehind: his body's back edge past the thing) and her danger watch (dotGuideWatch.ts inDanger).
 * Every case is just inside / just outside a reach on the real engine, both sides of him: RED on a base that reads him 22 (48) px off,
 * by behaviour (no new export, so this file loads there).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import type { StageHint } from './protoStage.ts';
import { BEHIND_PX, thingBehind } from './dotBehind.ts';
import { DANGER, inDanger } from './dotGuideWatch.ts';
import type { GuideView } from './dotGuideView.ts';

const KICK_NEAR_PX = 260;
type Eng = {
  player: { x: number; y: number; width: number; height: number; hp: number; grounded: boolean };
  enemies: Array<Record<string, unknown>>;
  boss: unknown;
  collectibles: unknown[];
  currentStage: { heartFalls?: Array<{ x0: number; x1: number; soft?: boolean; y?: number }> };
  softAt: { x: number; y: number } | null;
  somethingToKick(): boolean;
  heartFall(): boolean;
};

test('the kick reach is KICK_NEAR_PX either side of his MIDDLE: an animal 250 px behind him is near, one 270 px ahead is not', () => {
  const e = new RealPlay('1-1', 1).e as unknown as Eng;
  const p = e.player;
  const cy = p.y - p.height / 2;
  const at = (dx: number) => {
    e.enemies = [{ x: p.x + dx, y: cy, width: 0, defeated: false }];
    e.boss = null;
    e.collectibles = [];
    return e.somethingToKick();
  };
  assert.equal(at(-(KICK_NEAR_PX - 10)), true, 'an animal 250 px behind his middle is in reach (x + width / 2 read it 272 px off)');
  assert.equal(at(KICK_NEAR_PX + 10), false, 'an animal 270 px ahead of his middle is out of reach (x + width / 2 read it 248 px off)');
  assert.equal(at(KICK_NEAR_PX - 10), true);
  assert.equal(at(-(KICK_NEAR_PX + 10)), false);
});

test('a heart-fall gap counts within 160 px of its ends from his MIDDLE: 150 px past its end counts, 170 px before its start does not', () => {
  const fell = (dx: (z: { x0: number; x1: number }) => number) => {
    const e = new RealPlay('1-1', 1).e as unknown as Eng;
    const z = { x0: 5000, x1: 5200 };
    e.currentStage.heartFalls = [z];
    e.softAt = { x: 100, y: e.player.y };
    e.player.x = dx(z);
    e.player.hp = 3;
    return e.heartFall();
  };
  assert.equal(fell((z) => z.x1 + 150), true, 'his middle 150 px past the gap: he fell at it (x + width / 2 read 172 px)');
  assert.equal(fell((z) => z.x0 - 170), false, 'his middle 170 px before the gap: not at it (x + width / 2 read 148 px)');
  assert.equal(fell((z) => z.x0 - 150), true);
  assert.equal(fell((z) => z.x1 + 170), false);
});

test("a tip's band holds his FEET (his y), as the level check's tipReach walks them: a band round his y fires, one 48 px under it does not", () => {
  const fired = (band: (feet: number) => [number, number]) => {
    const r = new RealPlay('1-1', 1);
    for (let i = 0; i < 30; i++) r.frame();
    const p = (r.e as unknown as Eng).player;
    assert.ok(p.grounded, 'standing');
    const hints = (r.e as unknown as { proto: { hints: StageHint[] } }).proto.hints;
    const text = 'ENG-MIDPLAY band toy';
    const h: StageHint = { x: p.x - 40, text, pad: text, keys: text, band: band(p.y) };
    hints.push(h);
    for (let i = 0; i < 3; i++) r.frame();
    return !!h.shown;
  };
  assert.equal(fired((f) => [f - 20, f + 20]), true, 'his feet are his y: inside the band');
  assert.equal(fired((f) => [f + 48 - 20, f + 48 + 20]), false, 'y + height is 48 px under his feet: not him');
});

test("Dot's 'behind him' is judged from his body's back edge (his middle less / plus half his width), both ways", () => {
  const v = (px: number, travel: 'left' | 'right') => ({ px, pw: 44, travel }) as Pick<GuideView, 'px' | 'pw' | 'travel'>;
  const x = 1000;
  // going left, his back edge is his right edge, px + 22
  assert.equal(thingBehind(x, v(x - BEHIND_PX - 23, 'left')), true, 'going left, his right edge 1 px past BEHIND_PX');
  assert.equal(thingBehind(x, v(x - BEHIND_PX - 21, 'left')), false, 'going left, his right edge 1 px short');
  // going right, his back edge is his left edge, px - 22
  assert.equal(thingBehind(x, v(x + BEHIND_PX + 23, 'right')), true, 'going right, his left edge 1 px past BEHIND_PX');
  assert.equal(thingBehind(x, v(x + BEHIND_PX + 21, 'right')), false, 'going right, his left edge 1 px short');
});

test("Dot's danger watch measures an animal from his MIDDLE: DANGER.foeDx either side of px", () => {
  const view = (dx: number) => ({ px: 1000, py: 500, pw: 44, ph: 48, hurt: false, grounded: true, climbing: false, swinging: false, hanging: false, gliding: false, vy: 0, hazards: [], enemies: [{ x: 1000 + dx, y: 500, defeated: false }] }) as unknown as GuideView;
  assert.equal(inDanger(view(-(DANGER.foeDx - 10))), true, 'an animal 180 px behind his middle is at hand (px + pw / 2 read 202)');
  assert.equal(inDanger(view(DANGER.foeDx + 10)), false, 'an animal 200 px ahead of his middle is not (px + pw / 2 read 178)');
});
