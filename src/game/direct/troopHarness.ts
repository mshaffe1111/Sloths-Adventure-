/**
 * 8-3's MONKEYS in gray (ENG-W5E, the lead's brief of 12-24; reference/design/v2/w8-picks.md): "The monkeys are playing catch, and I'm the ball!" `window.__play('8-96')` or `?fixture=troop`, DEV only;
 * in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No words but one line.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const TROOP_TOY = '8-96';
const F = 1700;
const block = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin });

/** THE LETTING GO ALONE: three monkeys up a tree, one side and the other, over one floor; off the third on to a bough and out */
export function troopAloneLayout(_s: Setting): DirectLayout {
  const x = 620, d = 246, y0 = F - 330;
  return {
    width: 1500, height: F + 300, spawn: { x: 180, floor: F }, exit: { x: 1280, floor: y0 - 170 }, gray: 'night', fall: 'heart',
    beats: [{
      name: 'three monkeys', x0: 0, x1: 1500,
      floors: [block(0, 1500, F, 300), block(866, 1500, y0 - 170, 40)],
      flags: [{ x: 330, floor: F }],
      troop: { monkeys: [{ x, y: y0, first: true }, { x: x + d, y: y0 - 135 }, { x, y: y0 - 270 }, { x: 961, y: y0 - 170, sits: 95 }] },
    }],
  };
}

const D = 246, UP = 135;
/**
 * THE WHOLE TOY, a minute and a half: 1 three monkeys, over a floor. 2 the next is asleep where a plain throw comes to, and the one over it is awake: lean. Then two whose eyes take turns.
 * 3 THE OTHER TROOP: they throw him back; let go early and low, under their hands. 4 no floor. 5 his turn (pieces/babiesPiece.ts). Built up from each bough's own height, so a part can be moved alone.
 */
export function troopWholeLayout(s: Setting): DirectLayout {
  const F0 = 4900, floors: Floor[] = [], easy = s === 'easy';
  // 1
  const x1 = 620, p1 = F0 - 330, L1 = p1 - UP * 2 + 100, l1 = x1 + 245;
  // 2, A WIDE WAVE SIDEWAYS: past the one asleep, then long throws nearly level, up a little and up less, each with a whirl; its end is over the drop to the first floor
  const x2 = 1400, p2 = L1 - 330, top2 = p2 - 265 - 100 - 20 - 100, e2 = x2 + D + 340 + 400 + 340, L2 = top2 + 100, l2 = e2 + 245;
  // 3
  const x3 = l2 + 560, p3 = L2 - 330, L3 = p3 - UP + 270, l3 = x3 + D + 215;
  // THE CHAIN (chain.ts): three on it over a floor; then four over the dark, and all of them at once across the moon
  const xc = l3 + 560, c1 = xc + 340, pc = L3 - 430, c2 = c1 + 600, eC = c1 + 160, LM = pc + 250, lm = c2 + 1330;
  // 4, NO FLOOR, STRAIGHT UP a chimney of them
  const x4 = lm + 900, p4 = LM - 330, N = 160, U4 = 175, high = p4 - U4 * 6 - 232, L4 = high + 270, l4 = x4 + N + 215;
  const W = l4 + 1640;
  floors.push(block(0, 2600, F0, 300), block(2560, 2600, F0 - 420, 420), block(l1, x2 + 330, L1, 40), block(l2, x3 + 110, L2, 40), block(l3, eC, L3, 40), block(lm, x4 + 110, LM, 40), block(l4, W, L4, 60));
  // (the pair: one's eyes, then the other's, and then both shut for a breath)
  const eye = easy ? 1.5 : 1.3, every = eye * 2 + 1;
  return {
    width: W, height: F0 + 300, spawn: { x: 180, floor: F0 }, exit: { x: W - 180, floor: L4 }, gray: 'night', fall: 'heart',
    beats: [{
      name: 'the monkeys play catch', x0: 0, x1: W, floors,
      flags: [{ x: 330, floor: F0 }, { x: l1 + 220, floor: L1 }, { x: l2 + 230, floor: L2 }, { x: l3 + 330, floor: L3 }, { x: lm + 640, floor: LM }, { x: l4 + 330, floor: L4 }],
      troop: { monkeys: [
        { x: x1, y: p1, first: true }, { x: x1 + D, y: p1 - UP }, { x: x1, y: p1 - UP * 2 }, { x: l1 + 95, y: L1, sits: 95 },
        // 2
        { x: x2, y: p2, first: true, to: [2] }, { x: x2 + D, y: p2 - 95, asleep: true }, { x: x2 + D, y: p2 - 265 },
        { x: x2 + D + 340, y: p2 - 365 }, { x: x2 + D + 740, y: p2 - 385 }, { x: e2, y: top2 }, { x: l2 + 95, y: L2, sits: 95 },
        // 3
        { x: x3, y: p3, first: true }, { x: x3 + D, y: p3 - UP, to: [1, 2] }, { x: x3 + D * 2, y: p3 - UP - 175, back: true }, { x: l3 + 200, y: L3, sits: 200 },
        // the chain
        { x: xc, y: pc + 100, first: true }, { x: c1, y: pc, chain: { joins: [1, 1], pale: [1], ...(easy ? { tires: 1 } : {}) } }, { x: c2, y: pc, chain: { joins: [1, 1, -1], pale: [1, 2], ...(easy ? { tires: 1 } : {}), all: true } }, { x: lm + 260, y: LM, sits: 260 },
        // 4
        { x: x4, y: p4, first: true, sees: 0.22 }, { x: x4 + N, y: p4 - U4 }, { x: x4, y: p4 - U4 * 2, does: 8 }, { x: x4 + N, y: p4 - U4 * 2 - 232, to: [1, 2] },
        { x: x4, y: p4 - U4 * 3 - 232, dozes: { every, open: eye }, to: [2] }, { x: x4 + N * 2, y: p4 - U4 * 3 - 232, dozes: { every, open: eye, at: eye }, to: [1] }, { x: x4 + N, y: p4 - U4 * 4 - 232 },
        { x: x4, y: p4 - U4 * 5 - 232 }, { x: x4 + N, y: high, to: [1, 2] }, { x: x4 + N + D, y: high - 175, back: true }, { x: l4 + 200, y: L4, sits: 200 },
      ], words: [{ at: 4, text: 'Hold to a side: wider!' }, { at: 12, text: 'Let go early, and low!', robbed: true }],
      // (where he is set down again: before the first of the next climb)
      rests: [{ x0: l1, x1: x2 + 330, y: L1, at: x2 - 170 }, { x0: l2, x1: x3 + 110, y: L2, at: x3 - 170 }, { x0: l3, x1: eC, y: L3, at: xc - 170 }, { x0: lm, x1: x4 + 110, y: LM, at: x4 - 170 }, { x0: l4, x1: W, y: L4, at: l4 + 330 }] },
      // 5
      babies: { x: l4 + 1000, y: L4 - 262, floor: L4, count: easy ? 9 : 12, home: W - 330 },
    }],
  };
}
/** the whole toy, begun at a part's own flag (2 .. 5) */
export function troopPartLayout(s: Setting, part: number): DirectLayout {
  const L = troopWholeLayout(s), f = L.beats[0].flags![part - 1] as { x: number; floor: number };
  return { ...L, spawn: { x: f.x - 70, floor: f.floor } };
}
