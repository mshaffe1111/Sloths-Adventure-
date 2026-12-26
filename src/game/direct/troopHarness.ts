/**
 * 8-3's MONKEYS in gray (ENG-W5E, the lead's brief of 12-24; reference/design/v2/w8-picks.md): "The monkeys are playing catch, and I'm the ball!" `window.__play('8-96')` or `?fixture=troop`, DEV only;
 * in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No words but one line.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

import { TUG } from '../tug.ts';

export const TROOP_TOY = '8-96';
const F = 1700;
const block = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin });

/** ... and at the trunks he comes by later: beside it, how high, how big */
const PEEPS: ReadonlyArray<readonly [number, number, number]> = [[-117, 170, 0.9], [117, 290, 1], [-112, 400, 0.8]];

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

/** in the level: a petal on the way of the good throws (whose, and how far from her bough): where nine of ten of them come by, clear of every hand and every bough, and no throw goes that is caught by nobody (tools/difficulty/troopPetals.ts).
 *  None where the pale one's way and the friend's are one (the 15th), and none off the two whose friends sleep in turns: there he looks at eyes. */
const PETALS: ReadonlyArray<readonly [number, number, number]> = [[0, 101, 206], [2, 152, 140], [3, -125, 166], [4, 124, 157], [6, 135, 131], [8, 167, 140], [9, 150, 161], [10, 167, 140], [11, 205, 88], [13, 152, 140], [17, 174, 114], [18, 300, 253], [19, 424, 285],
  [21, 158, 125], [22, -164, 94], [23, 185, 42], [25, 164, 94], [27, -164, 94], [28, 164, 94], [29, 118, 191], [32, 144, 157], [33, -135, 131], [35, 152, 140], [36, 132, 198], [39, 144, 157], [40, 156, 108], [42, 156, 108], [44, 112, 180]];
const D = 246, UP = 135;
/** the pairs of eyes over the way in: x, how high over it, how big; they open one after the other, higher and higher */
const PAIRS: ReadonlyArray<readonly [number, number, number]> = [[583, 150, 1], [817, 235, 0.9], [1063, 180, 0.8], [1297, 300, 1], [1603, 240, 0.9], [1610, 430, 0.85], [1837, 350, 1], [1830, 520, 0.9]];
/**
 * THE WHOLE TOY, a minute and a half: 1 three monkeys, over a floor. 2 the next is asleep where a plain throw comes to, and the one over it is awake: lean. Then two whose eyes take turns.
 * 3 THE OTHER TROOP: they throw him back; let go early and low, under their hands. 4 no floor. 5 his turn (pieces/babiesPiece.ts). Built up from each bough's own height, so a part can be moved alone.
 */
export const troopWholeLayout = (s: Setting): DirectLayout => catchLayout(s, false);
/**
 * THE LEVEL (the lead, 12-25: "GO: lay the level"; reference/design/v2/w8-3-level.md): the toy's five parts where they were, and more of it round them: the way in, where pair after pair of eyes opens over him; the quiet
 * place after the moon, where the smallest one brings her light to who stands still; a last climb of two things at once (whose eyes come and go, with the pale one's hands always out beside her); a pale one among the mothers
 * in his turn; and the way out by the light she lends him. A fall costs a heart, never twice at the same place, none in the first climb.
 */
export const troopLevelLayout = (s: Setting): DirectLayout => catchLayout(s, true);
function catchLayout(s: Setting, level: boolean): DirectLayout {
  const IN = level ? 1900 : 0, QUIET = level ? 340 : 0;
  const F0 = 4900, floors: Floor[] = [], easy = s === 'easy';
  // 1
  const x1 = 620 + IN, p1 = F0 - 330, L1 = p1 - UP * 2 + 100, l1 = x1 + 245;
  // 2, A WIDE WAVE SIDEWAYS: past the one asleep, then long throws nearly level, up a little and up less, each with a whirl; its end is over the drop to the first floor
  const x2 = 1400 + IN, p2 = L1 - 330, top2 = p2 - 265 - 100 - 20 - 100, e2 = x2 + D + 340 + 400 + 340, L2 = top2 + 100, l2 = e2 + 245;
  // 3
  const x3 = l2 + 560, p3 = L2 - 330, L3 = p3 - UP + 270, l3 = x3 + D + 215;
  // THE CHAIN (chain.ts): three on it over a floor; then four over the dark, and all of them at once across the moon
  const xc = l3 + 560, c1 = xc + 340, pc = L3 - 430, c2 = c1 + 600, eC = c1 + 160, LM = pc + 250, lm = c2 + 1330;
  // 4, NO FLOOR, STRAIGHT UP a chimney of them (in the level a little wider than in the toy: a slow thumb has a third of a second for every leap in it, 12-25)
  const x4 = lm + 900 + QUIET, p4 = LM - 330, N = level ? 200 : 160, U4 = 175, V4 = level ? 240 : 232, high = p4 - U4 * 6 - V4, L4 = high + 270, l4 = x4 + N + 215;
  // (the level) TWO THINGS AT ONCE: her eyes come and go; then the pale one hangs where a plain throw comes to, and the friend is over her: lean; then eyes again; then low, under the pale one's hands
  const x5 = l4 + 700, p5 = L4 - 330, yB = p5 - UP, yC = yB - 265, yD = yC - UP, m5 = x5 + D + 215, M5 = yD + 270;
  // ... and once more, sideways and far: a plain throw goes to the other troop every time, a leaned one over them to a friend whose eyes come and go
  const x6 = m5 + 560, p6 = M5 - 330, xA = x6 + D, yA = p6 - UP, xB = xA + 440, y6 = yA - 160, xC = xB + (level ? 420 : 460), y7 = y6 - (level ? 170 : 80), l5 = level ? xC + 215 : l4, L5 = level ? y7 + 270 : L4;
  const W = l5 + 1640 + (level ? 760 : 0);
  if (level) floors.push(block(x3 + D * 2 + 30, x3 + D * 2 + 290, p3 - UP - 400, 40), block(l4, x5 + 110, L4, 40), block(m5, x6 + 110, M5, 40));
  floors.push(block(0, 2600 + IN, F0, 300), block(2560 + IN, 2600 + IN, F0 - 420, 420), block(l1, x2 + 330, L1, 40), block(l2, x3 + 110, L2, 40), block(l3, eC, L3, 40), block(lm, x4 + 110, LM, 40), block(l5, W, L5, 40));
  // (the pair: one's eyes, then the other's, and then both shut for a breath)
  const eye = easy ? 1.5 : 1.3, every = eye * 2 + 1;
  return {
    width: W, height: F0 + 300, spawn: { x: level ? 330 : 180, floor: F0 }, exit: { x: W - 180, floor: L5 }, gray: 'night', fall: 'heart', ...(level ? { shrineQuiet: true as const } : {}),
    beats: [{
      name: 'the monkeys play catch', x0: 0, x1: W, floors,
      flags: [{ x: 330 + IN, floor: F0 }, { x: l1 + 220, floor: L1 }, { x: l2 + 230, floor: L2 }, { x: l3 + 330, floor: L3 }, { x: lm + 640 + QUIET, floor: LM }, { x: l4 + 330, floor: L4 }, ...(level ? [{ x: m5 + 330, floor: M5 }, { x: l5 + 330, floor: L5 }] : [])],
      troop: { monkeys: [
        // (the level) one by herself on the way in, over solid ground: she has him, and he lets go, before anything depends on it
        ...(level ? [{ x: 1330, y: F0 - 330, first: true as const }, { x: 1800, y: F0, sits: 170 }] : []),
        { x: x1, y: p1, first: true }, { x: x1 + D, y: p1 - UP }, { x: x1, y: p1 - UP * 2 }, { x: l1 + 95, y: L1, sits: 95 },
        // 2
        { x: x2, y: p2, first: true, to: [2] }, { x: x2 + D, y: p2 - 95, asleep: true }, { x: x2 + D, y: p2 - 265 },
        { x: x2 + D + 340, y: p2 - 365 }, { x: x2 + D + 740, y: p2 - 385 }, { x: e2, y: top2 }, { x: l2 + 95, y: L2, sits: 95 },
        // 3
        { x: x3, y: p3, first: true }, { x: x3 + D, y: p3 - UP, to: [1, 2] }, { x: x3 + D * 2, y: p3 - UP - 175, back: true, ...(level ? { lifts: { x: x3 + D * 2 + 130, y: p3 - UP - 400 } } : {}) }, { x: l3 + 200, y: L3, sits: 200 },
        // the chain
        { x: xc, y: pc + 100, first: true }, { x: c1, y: pc, chain: { joins: [1, 1], pale: [1], ...(easy ? { tires: 1 } : {}) } }, { x: c2, y: pc, chain: { joins: [1, 1, -1], pale: [1, 2], ...(easy ? { tires: 1 } : {}), all: true } }, { x: lm + 260, y: LM, sits: 260 },
        // 4
        { x: x4, y: p4, first: true, ...(level ? {} : { sees: 0.22 }) }, { x: x4 + N, y: p4 - U4 }, { x: x4, y: p4 - U4 * 2, does: 8 }, { x: x4 + N, y: p4 - U4 * 2 - V4, to: [1, 2] },
        { x: x4, y: p4 - U4 * 3 - V4, dozes: { every, open: eye }, to: [2] }, { x: x4 + N * 2, y: p4 - U4 * 3 - V4, dozes: { every, open: eye, at: eye }, to: [1] }, { x: x4 + N, y: p4 - U4 * 4 - V4 },
        { x: x4, y: p4 - U4 * 5 - V4 }, ...(level ? [{ x: x4 + N, y: high, tug: easy ? 2 : 3, to: [2] }, { x: x4 + N + TUG.apart, y: high, back: true as const, tugs: true as const }] : [{ x: x4 + N, y: high, to: [1, 2] }, { x: x4 + N + D, y: high - 175, back: true as const }]), { x: l4 + 200, y: L4, sits: 200 },
        ...(level ? [
          { x: x5, y: p5, first: true as const }, { x: x5 + D, y: yB, dozes: { every: eye * 2 - 0.2, open: eye }, to: [2] }, { x: x5, y: yB - 95, back: true as const }, { x: x5, y: yC }, { x: x5 + D, y: yD, dozes: { every: eye * 2 - 0.2, open: eye }, to: [1, 2] },
          { x: x5 + D * 2, y: yD - 175, back: true as const }, { x: m5 + 200, y: M5, sits: 200 },
          { x: x6, y: p6, first: true as const }, { x: xA, y: yA, to: [2] }, { x: xA + 300, y: yA - 120, back: true as const }, { x: xB, y: y6, dozes: { every: eye * 2 - 0.2, open: eye }, to: [2] }, { x: xB + 300, y: y6 - 120, back: true as const },
          { x: xC, y: y7, tug: easy ? 3 : 4, to: [2] }, { x: xC + TUG.apart, y: y7, back: true as const, tugs: true as const }, { x: l5 + 200, y: L5, sits: 200 },
        ] : []),
      ], ...(level ? { petals: PETALS, hearts: true as const, trunks: [...[700, 1180, 1720].map((x) => ({ x, y: F0 })), { x: x1 + D / 2, y: F0 }, { x: x2 + D / 2 }, { x: x2 + D + 390 }, { x: x2 + D + 790 }, { x: e2 + 60 }, { x: x3 + D / 2 }, { x: x3 + D * 2 + 130 }, { x: c1 - 215 }, { x: c1 + 260 }, { x: c2 + 215 }, { x: lm + 890 }, { x: x4 + N / 2 }, { x: x4 + N + TUG.apart + 60 }, { x: x5 + D / 2 }, { x: x5 + D * 2 + 60 }, { x: x6 + D / 2 }, { x: xA + 370 }, { x: xB + 380 }, { x: xC + TUG.apart / 2 + 60 }, { x: l5 + 520 }, { x: W - 420 }], shade: { x0: x4 - 420, x1: x4 + N + D + 260, y0: high - 300, y1: LM + 40, at: eye * 2, every, lasts: 1 } } : {}), help: 'Hold to a side: wider!', words: [{ at: level ? 6 : 4, text: 'Hold to a side: wider!' }, { at: level ? 14 : 12, text: 'Let go early, and low!', robbed: true }],
      // (where he is set down again: before the first of the next climb)
      rests: [{ x0: l1, x1: x2 + 330, y: L1, at: x2 - 170 }, { x0: l2, x1: x3 + 110, y: L2, at: x3 - 170 }, { x0: l3, x1: eC, y: L3, at: xc - 170 }, { x0: lm, x1: x4 + 110, y: LM, at: x4 - 170 }, ...(level ? [{ x0: l4, x1: x5 + 110, y: L4, at: x5 - 170 }, { x0: m5, x1: x6 + 110, y: M5, at: x6 - 170 }] : []), { x0: l5, x1: W, y: L5, at: l5 + 330 }] },
      // (and one or two on every bough, where he walks)
      ...(level ? { petals: [[640, F0], [1010, F0], [2060, F0], [l1 + 425, L1], [l2 + 329, L2], [l3 + 450, L3], [lm + 518, LM], [lm + 858, LM], [l4 + 453, L4], [m5 + 472, M5], [l5 + 631, L5], [l5 + 1811, L5]].map(([x, floor]) => ({ x, floor, n: 1 })) } : {}),
      // 5
      babies: { x: l5 + 1000, y: L5 - 262, floor: L5, count: easy ? (level ? 14 : 9) : level ? 14 : 12, home: l5 + 1310, ...(level ? { pale: easy ? 6 : 7 } : {}) },
      // (the find: the other troop's pale one costs you; and she is the one who lifts you to him)
      ...(level ? { finds: [{ id: 'w8_snail', x: x3 + D * 2 + 215, floor: p3 - UP - 400 }] } : {}),
      ...(level ? { smallest: { pairs: [...PAIRS.map(([x, up, k]) => ({ x, y: F0 - up, k })), ...PEEPS.map(([d, up, k]) => ({ x: lm + 890 + d, y: LM - up, k })), ...PEEPS.map(([d, up, k]) => ({ x: l5 + 520 + d, y: L5 - up, k }))], quiet: { x: lm + 700, floor: LM }, lights: { x0: l5 + 1420, x1: W - 60, floor: L5 } } } : {}),
    }],
  };
}
/** the whole toy, or the level, begun at a part's own flag (2 .. 5, 6) */
export function troopPartLayout(s: Setting, part: number, level = false): DirectLayout {
  const L = catchLayout(s, level), f = L.beats[0].flags![part - 1] as { x: number; floor: number };
  return { ...L, spawn: { x: f.x - 70, floor: f.floor } };
}
