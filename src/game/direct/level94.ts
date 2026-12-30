/**
 * 9-4 "THE DRAKE'S DOORSTEP", the gray sketch (ENG-W9FIRE; w9-picks.md, CORRECTED; Matt's pick: Super Mario Bros.). A toy till it is judged: `window.__play('9-54')` or `?fixture=level94`, DEV only; its page: build.py --toy w94.
 *   1 a low coal: hop, and the lamp behind him goes on     2 a high one: duck     3 THE TURN: a wick that ends high up. Up on the stone they come high     4 two lamps side by side, a long cord and a short one: from the
 *   ground he lights the petal's, from the stone the one that opens the way     5 THEY DO WHAT HE DID, and he says what comes: a light in the dark hops when he hops, ducks when he ducks, and then that comes: two small lanterns
 *   only a low one gets into, a tall lamp only a high one reaches. It asks him, and never does it for him     6 IT IS BEHIND HIM: his lamps go out one by one up to his back, a light leaps over his head, and now they come from the
 *   dark he has come out of; then from the other side; then both     7 on the run: seven come to meet him, the later ones close together, each he lets by lights a lantern, its petal flies after him     8 the stair: three steps, three
 *   lamps, each step lights its own; on Normal under fire: they do not wait for him     9 the light goes first: its tune stands in the dark, he does it after it     10 five, and they are his own tune; on Normal in turns from both
 *   sides     11 the slow coal: a real throw into a real lamp; and who it was     12 a small spark comes with him, and lies down on the doormat
 * Easy: the stair, the light's tunes and the five as they were before the second pass (the lead, 12-26 and 12-27)
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { Lamp, LampStand, Meet } from '../lampRoad.ts';
import { TAP_MOMENTS } from '../pieces/tapCoalPiece.ts';
import { coalRow } from './coalHarness.ts';
import type { RoadStone } from '../roadStones.ts';

export const LEVEL_94 = '9-54';
/** the same in its paint (ART-W6): a number of its own, so the gray one stays gray */
export const LEVEL_94_PAINT = '9-55';
export const WORDS_94 = { name: "The Drake's Doorstep", description: 'Low one, hop. High one, duck.', /** Dot's two lines: the first if he stands there, or two came to nothing; the second if he has not hit it for a while (a tap is a punch, a flick the kick: so she says neither) */ copies: 'It does what you do! Hop. Now duck.', tap: 'Tap to hit it back!', /** in a room dark on both sides, after every second one from behind that had him (the lead, 12-29) */ behind: 'Behind you! They come from there, too.',
  /** the card after the level says this instead of the doormat when a star is missing, whichever it is (stageClue.ts `less`, once 9-4 is this level): true either way, and it says what the third one is for */
  less: { title: 'Seven Lanterns', text: 'Seven lanterns by the road, a flower in each. It flies to whoever lights it.' } } as const;
export const S94 = { floor: 1000, step: 936, stone: 60, wick: 118, spawn: 150, low: 1060, door: 10330, width: 10620 } as const;
const F = S94.floor, U = S94.step, D = S94.low;
/** each stand: from, to where the light ends. Its lamps stand just behind him */
const stand = (x0: number, floor: number, more: Partial<LampStand> & Pick<LampStand, 'throws'>, edge = x0 + 270): LampStand => ({ x0, edge, floor, lamps: [{ x: x0 - 40, up: 190, wick: 0 }], every: 0.8, ...more });
/** THE DARK ON BOTH SIDES: the light between `a` and `b`, and its lamps in turn before him (lit from behind him) and behind him, further out and taller each time */
const ring = (a: number, b: number, n: number, first: 0 | 1): Lamp[] => Array.from({ length: n }, (_, i) => { const k = i >> 1, up = 170 + 26 * k; return i % 2 === first ? { x: b + 36 + 28 * k, up, wick: 0, by: 'behind' as const } : { x: a - 36 - 28 * k, up, wick: 0 }; });
export const stands94 = (s: Setting): LampStand[] => { const easy = s === 'easy'; return [
  stand(560, F, { throws: ['low'], teach: true }),
  stand(1260, F, { throws: ['high'], teach: true }),
  stand(1800, U, { throws: ['high'], lamps: [{ x: 1760, up: 260, wick: S94.wick }], edges: [1970, 2160] }, 2160),
  stand(2600, F, { throws: ['high'], lamps: [{ x: 2566, up: 262, wick: S94.wick }, { x: 2506, up: 196, wick: 0, petal: true }] }, 2890),
  stand(3480, D, { throws: [], copies: true, tells: WORDS_94.copies, lamps: [{ x: 3442, up: 46, wick: 0 }, { x: 3402, up: 236, wick: 78 }, { x: 3362, up: 46, wick: 0 }] }),
  // (low from behind; high from before; low from both; and at last a low one and, as he comes down, a high one from the other side)
  stand(4180, D, { throws: [], behind: 4160, warns: WORDS_94.behind, lamps: ring(4160, 4430, easy ? 4 : 6, 0), rounds: [[{ kind: 'low' }], [{ kind: 'high' }], [{ kind: 'low' }, { kind: 'low' }], ...(easy ? [] : [[{ kind: 'low' as const }, { kind: 'high' as const, after: 0.95 }]])] }, 4430),
  stand(7420, D, { throws: easy ? ['high'] : ['high', 'high', 'low'], ...(easy ? {} : { stream: 1.2 }), lamps: [{ x: 7394, up: 108, wick: 0 }, { x: 7366, up: 180, wick: 130 }, { x: 7336, up: 262, wick: 192 }] }, 7730),
  stand(8060, F, { throws: [], shows: easy ? [['low'], ['high', 'low'], ['low', 'high']] : [['low', 'high'], ['high', 'low', 'low'], ['low', 'high', 'high']], lamps: [0, 1, 2].map((k) => ({ x: 8026 - k * 26, up: 170 + k * 25, wick: 0 })) }, 8296),
  easy ? stand(8780, U, { throws: [], copies: true, brisk: true, edges: [0, 1, 2, 3, 4].map((k) => 9030 + 16 * k), lamps: [0, 1, 2, 3, 4].map((k) => ({ x: 8750 - k * 24, up: 150 + k * 25, wick: 0 })) }, 9094)
    : stand(8780, U, { throws: [], copies: true, brisk: true, behind: 8760, warns: WORDS_94.behind, apart: 0.54, lamps: ring(8760, 9040, 5, 1) }, 9040),
  { x0: 9420, edge: 9800, floor: F, lamps: [], throws: [], every: 1, on: TAP_MOMENTS.lit },
]; };
export const STANDS_94: LampStand[] = stands94('normal');
/** THE RUN: a long step up in the middle of it; what comes on it comes that much higher */
export const RUN_94 = { x0: 5360, x1: 6480, up: 60 } as const;
/** ... where he is as each sets off, low or high, on the road or on the step, and where its lantern stands: a little before the place where they meet. Two of them have the next one close behind */
export const MEETS_94: Meet[] = ([[4600, 'low', 0, 4870], [5160, 'high', RUN_94.up, 5435], [5580, 'low', RUN_94.up, 5850], [5810, 'high', RUN_94.up, 6080], [6225, 'low', 0, 6560], [6680, 'high', 0, 6950], [6910, 'low', 0, 7180]] as const).map(([at, kind, up, x]) => ({ at, kind, floor: D - up, lamp: { x, up: kind === 'low' ? 46 : 108, wick: 0 } }));
/** small lanterns by the way, where the dark is to come up behind him */
const WAYSIDE_94 = [[3770, D], [3890, D - S94.stone], [4010, D], [8466, F], [8502, F], [8614, U]].map(([x, floor]) => ({ x, floor }));
/** the stones: two he stands on under a wick, and four on the ways between the stands, no two of these as wide, and none where the light stands that shows him or answers him: never a long walk with nothing in it (handMadePace.test.ts; the lead, 12-27). These four are tables: low coals roll through under them */
export const STONES_94: RoadStone[] = [...[[2000, 110, U], [2730, 110, F]].map(([x, w, floor]) => ({ x, w, floor })), ...[[3820, 140, D], [4455, 80, D], [8372, 64, F], [9148, 110, U]].map(([x, w, floor]) => ({ x, w, floor, open: true as const }))];
export function level94Layout(s: Setting): DirectLayout {
  const rock = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const beat = (name: string, x0: number, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>): Beat => ({ name, x0, x1, ...b }) as Beat;
  const flag = (x: number, floor: number) => ({ x, floor });
  const stones = (...n: number[]): Floor[] => n.map((i) => STONES_94[i]).map((q) => rock(q.x, q.x + q.w, q.floor - S94.stone, S94.stone));
  return {
    width: S94.width, height: F + 400, spawn: { x: S94.spawn, floor: F }, exit: { x: S94.door, floor: F }, gray: 'night', fall: 'heart',
    beats: [
      beat('1 low', 0, 920, {
        floors: [rock(0, 960, F), rock(960, 1070, F + 50)], lampRoad: { stands: stands94(s), meets: MEETS_94, wayside: WAYSIDE_94, stones: STONES_94, end: S94.width, back: 10262, mat: { x: 10200, floor: F } }, petals: [{ x: 1015, floor: F - 60, n: 1 }],
      }),
      beat('2 high', 920, 1660, { floors: [rock(1070, 1660, F)], flags: [flag(1130, F)] }),
      beat('3 where I stand', 1660, 2320, { floors: [rock(1660, 2320, U), ...stones(0)] }),
      beat('4 which of the two', 2320, 3180, { floors: [rock(2320, 3180, F), ...stones(1)], flags: [flag(2400, F)], petals: [{ x: 3060, floor: F, n: 1 }, { x: 3220, floor: F - 30, n: 1 }] }),
      beat('5 what I did', 3180, 3900, { hearts: [{ x: 3775, floor: D }], floors: [rock(3180, RUN_94.x0, D), ...stones(2)], flags: [flag(3290, D)], petals: [{ x: 3935, floor: D - S94.stone, n: 1 }] }),
      beat('6 it is behind me', 3900, 4500, { hearts: [{ x: 4390, floor: D }], floors: [...stones(3)], flags: [flag(3980, D)], petals: [{ x: 4495, floor: D - S94.stone, n: 1 }] }),
      // (four hearts, one of them a step beside where he stands with it behind him, where up to five fell: who is right two times in three lost up to two lives here, now one at the most; the lead, 12-28)
      beat('7 on the run', 4500, 7260, { hearts: [{ x: 4760, floor: D }], floors: [rock(RUN_94.x0, RUN_94.x1, D - RUN_94.up), rock(RUN_94.x1, 7900, D)], flags: [flag(4560, D), flag(6620, D)], petals: [{ x: 5385, floor: D - RUN_94.up, n: 1 }, { x: 6750, floor: D, n: 1 }] }),
      beat('8 the stair', 7260, 7900, { hearts: [{ x: 7868, floor: D }], floors: [rock(7480, 7580, D - 60, 14), rock(7585, 7695, D - 120, 14)], flags: [flag(7280, D)], petals: [{ x: 7800, floor: D, n: 1 }] }),
      beat('9 it goes first', 7900, 8520, { floors: [rock(7900, 8590, F), ...stones(4)], flags: [flag(7930, F)] }),
      beat('10 five, and they are mine', 8520, 9260, { floors: [rock(8590, 9260, U), ...stones(5)], flags: [flag(8550, F)] }),
      beat('11 the slow coal', 9260, S94.width, { floors: [rock(9260, S94.width, F)], flags: [flag(9320, F)], tapCoals: [coalRow(9580, F, { mat: 10200, tells: WORDS_94.tap })], petals: [{ x: 9290, floor: F - 40, n: 1 }] }),
    ],
  };
}
/** ... in World 9's paint, at night (emberPaint.ts): the lamps are the only light */
export const level94PaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = level94Layout(s); const stone = (f: Floor) => STONES_94.some((q) => q.x === f.x0 && q.x + q.w === f.x1); /* (its stones are pictures of their own: roadStones.ts) */ return { ...l, lean: true as const, clearNight: true as const, beats: l.beats.map((b) => ({ ...b, floors: b.floors?.map((f) => (stone(f) ? { ...f, kit: true as const } : f)) })) }; };
/** 9-4 in its place (world9.ts): the painted one */
export const LEVEL_94_REAL: DirectLevel = { id: '9-4', layouts: [{ normal: level94PaintLayout('normal'), easy: level94PaintLayout('easy') }] };
