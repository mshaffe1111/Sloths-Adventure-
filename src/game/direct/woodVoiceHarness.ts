/**
 * WHOEVER SPEAKS, EVERYBODY COMES: 8-9 as a gray toy (ENG-W6BASKET; the lead's picks for World 8, 12-24): `window.__play('8-98')` or `?fixture=wood`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. Two of it: the first look (`?fixture=wood`: A to C with one little one) and the whole (`?fixture=woodall`). No heart to lose: what is lost is a little one, back to its leaf.
 *   A  HIS CALL: a tap, and the little one runs to where he called, and sits. It never follows
 *   B  SHE SAYS IT IN HER SLEEP, the first time he sits up on something: the moth comes up to that step, sits there and looks silly; the little one runs under it and nothing happens to it. That is the whole law, before it
 *      has cost anything (the lead, 4:19).
 *      UP ON SOMETHING: a moth asleep on their road, in a hollow log. Called on the ground it comes down on the little one. Called from the step before the log it sits up there, and the little one under it; he is over the
 *      log meanwhile, and calls again from the branch beyond: the road is empty, and the little one runs through. THE DANGER: off that branch it is 190 px. By the step it is quiet; straight down, and Dot says the next
 *      word, on the ground, among them
 *   C  THE FAR BRANCH: too far for one hop, and too far for his voice. He lands hard on it, and she calls them for him. THE TRICK
 *  The whole has two more waiting at the second leaf, one quick, one very small and slow (the night light is hers), and then:
 *   D  TWO MOTHS on the road, one log after the other: from up between them he calls them into the little place between the two, and from the branch beyond out again
 *   E  THE NIGHT BLOOM: a hole too wide for them. He hangs from the bloom, a thumb held down, and calls: they go over him. The moth comes and sits down on the bloom, his eyes are closing. This one time he must hold on
 *   Then their little door; and something enormous lands above, without a sound
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WoodRow } from '../woodVoice.ts';

export const WOOD_TOY = '8-98';
const F = 900, UP = 190, STEP = 95, style = 'moss_stone' as const;
const thin = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: F - up, style, thin: 20 });
/** ONE MOTH'S PLACE, by the moth: the step before its log, the log's roof and the branch that runs on from it, the step down; and under the step and the end of the branch a hollow where the little ones sit safe. His road lies right over theirs, so upright they stay in the picture (the lead, 4:19); and from one place to the next is no further than he is heard, so he never has to call them on the open ground, and never waits for them */
export const PLACE = { half: 62, before: -150, beyond: 165, down: 305 } as const;
const before = (m: number): Floor => thin(m + PLACE.before - 42, m + PLACE.before + 42, STEP), roof = (m: number): Floor => ({ x0: m - PLACE.half, x1: m + PLACE.half, y: F - UP, style, thin: 52 });
const beyond = (m: number): Floor[] => [thin(m + PLACE.half, m + PLACE.beyond + 50, UP), thin(m + PLACE.down - 42, m + PLACE.down + 42, STEP)];
/** A to C */
export const WOOD_ONE = { floor: F, up: F - UP, step: F - STEP, logs: [1420, 2170], leaves: [460, 900, 1800], far: [2472, 2610], door: 2880 } as const;
const first = (): Floor[] => { const [a, b] = WOOD_ONE.logs, [l, r] = WOOD_ONE.far; return [before(a), roof(a), ...beyond(a), before(b), roof(b), thin(l, r, UP), thin(r + 55, r + 140, STEP)]; };
const at = (x: number) => ({ x, floor: F });
export const WOOD_ONE_ROW: WoodRow = { kids: [at(460)], leaves: WOOD_ONE.leaves.map(at), moths: WOOD_ONE.logs.map(at), door: at(WOOD_ONE.door), dreams: { x0: 1228, x1: 1312 }, hollows: [1270, 1585, 2020, 2540] };
export function woodToyLayout(_s: Setting): DirectLayout {
  return {
    width: 3420, height: 1400, spawn: at(160), exit: at(3030), gray: true, dotAway: true,
    beats: [{ name: 'whoever speaks', x0: 0, x1: 3420, woodVoice: WOOD_ONE_ROW, flags: [at(950), at(1850)], floors: [{ x0: 0, x1: 3420, y: F, style }, ...first()] }],
  };
}

export const WOOD_ALL_TOY = '8-97';
export const WOOD_ALL = { pair: [3130, 3420], mid: 3277, out: 3585, hole: [3915, 4105], bloom: 4010, pit: F + 170, last: 4485, width: 4880 } as const;
export const WOOD_ALL_ROW: WoodRow = {
  ...WOOD_ONE_ROW, kids: [at(460), { ...at(1780), legs: 1.15 }, { ...at(1836), legs: 0.8, light: true }], leaves: [...WOOD_ONE_ROW.leaves, at(2815), at(3835)], moths: [...WOOD_ONE_ROW.moths, ...WOOD_ALL.pair.map(at), at(WOOD_ALL.last)],
  hollows: [...WOOD_ONE_ROW.hollows!, 2980, WOOD_ALL.mid, WOOD_ALL.out],
  bloom: { x: WOOD_ALL.bloom, y: F - 128, hole: WOOD_ALL.hole, floor: F }, door: at(4255),
};
export function woodAllLayout(_s: Setting): DirectLayout {
  const W = WOOD_ALL, [a, b] = W.pair;
  return {
    width: W.width, height: 1500, spawn: at(160), exit: at(4360), gray: true, dotAway: true,
    beats: [{
      name: 'whoever speaks', x0: 0, x1: W.width, woodVoice: WOOD_ALL_ROW, flags: [at(950), at(1886), at(2865), at(3850)],
      floors: [{ x0: 0, x1: W.hole[0], y: F, style }, { x0: W.hole[1], x1: W.width, y: F, style }, { x0: W.hole[0], x1: W.hole[1], y: W.pit, style }, thin(W.hole[0], W.hole[0] + 60, -85), thin(W.hole[1] - 60, W.hole[1], -85), ...first(), before(a), roof(a), thin(a + PLACE.half, b - PLACE.half, UP), roof(b), ...beyond(b)],
    }],
  };
}
