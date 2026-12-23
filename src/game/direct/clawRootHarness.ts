/**
 * THE CLAW on a toy row (ENG-W6CLAW; clawRoot.ts): `?fixture=claw-root` (or after a #), in a DEV build and in Matt's test-link build; the shipped
 * game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-65 'claw'   four roots that can only be passed one way each, over clear water, then the same four over gray:
 *                 A a tree stands on the root: roll under it, creep past, roll back up
 *                 B a great tree along the top nearly to its round end: under, and up round the end
 *                 C a gap only a glide crosses, the root's top walled: catch it from the air
 *                 D from under C's root let go and catch the next one's underside, lower and further on; past its tree, roll up
 *   6-66 'claw climb'   roots high in a climb, each grown out of a stilt beside it, storeys over and under them: glide, catch, round the end, glide on
 *   6-67, 6-68 'claw liana'   off a swinging liana, the leaf held, to a root 500 px on (6-8's crux, DIRECT-68); to the right, and to the left
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { ClawMove, ClawRootRow } from '../clawRoot.ts';

export const CLAW_ROOT_TOY = '6-65';
/** STAND-INS (the words are the lead's) */
export const CLAW_ROOT_WORDS = {
  claw: { name: 'The Claw', description: 'Over it, or under it.' },
  under: 'Hold down on a pale root. Roll under!',
  up: 'Flick up. Back on top!',
  round: 'Creep right round the end.',
  catch: 'Glide to it. Your claws do the rest.',
  drop: 'Slide down to let go. Catch the next one.',
} as const;

/** the roots' tops, a hop up from the banks; the bank he leaps to C from; the water, just under his toes as he hangs; its bed */
const Y = 640, BANK = Y + 86, HIGH = BANK - 146, TOP = BANK + 68, BED = TOP + 260;
/** (D begins right under C's end: let go there and he drops straight to it, no hand missed. Further on he must steer as he falls: about 27 ordinary
 *  tries in 100 miss at 30 px and 37 at 50, a child's 39 and 45; tools/difficulty/clawHand.ts)
 *  (C hangs where a leaf opened at the cliff's lip carries his hands: 97 px up, then 39 under the lip 400 px out, measured) */

/** one run of the four from `x`; everything a test or a bot asks where it is */
export const clawRun = (x: number, setting: Setting) => {
  const far = setting === 'easy' ? 380 : 420;
  const bankA = [x, x + 460] as const, a = { x0: bankA[1] + 16, x1: bankA[1] + 516, y: Y };
  const bankB = [a.x1 + 16, a.x1 + 376] as const, b = { x0: bankB[1] + 16, x1: bankB[1] + 536, y: Y };
  const bankC = [b.x1 + 50, b.x1 + 700] as const, step = bankC[0] + 300, cliff = bankC[1] - 90;
  const c = { x0: cliff + far, x1: cliff + far + 420, y: HIGH - 80 }, d = { x0: c.x1 + 6, x1: c.x1 + 466, y: Y };
  return { bankA, a, bankB, b, bankC, step, cliff, c, d, end: d.x1 + 16, treeA: [a.x0 + 210, a.x0 + 290] as const, treeB: [b.x0 + 150, b.x1 - 46] as const, trunkC: { x0: c.x0, x1: c.x0 + 180 }, treeD: [d.x0, d.x1 - 130] as const };
};
export const clawRow = (setting: Setting) => {
  const clear = clawRun(0, setting), gray = clawRun(clear.end, setting);
  return { clear, gray, width: gray.end + 900, exit: gray.end + 520 };
};

export function clawRootToyLayout(setting: Setting): DirectLayout {
  const T = clawRow(setting), ground = (x0: number, x1: number, y: number = BANK): Floor => ({ x0, x1, y });
  const tree = ([x0, x1]: readonly [number, number]) => ({ x0, x1 });
  const beats = (['clear', 'gray'] as const).flatMap((kind) => {
    const r = T[kind], wet = (x0: number, x1: number) => ({ kind, x0, x1, y: TOP, bed: BED });
    const bed = (x0: number, x1: number): Floor[] => (kind === 'clear' ? [{ x0, x1, y: BED }] : []);
    const say = (x: number, text: string, does: ClawMove) => (kind === 'clear' ? { says: [{ x, text, teach: true as const, does }] } : {});
    const roots = (...q: ClawRootRow[]) => ({ clawRoots: q });
    return [
      { name: `${kind} A roll under`, x0: r.bankA[0], x1: r.a.x1, ...say(r.bankA[1] - 200, CLAW_ROOT_WORDS.under, 'claw-under'), flags: [{ x: r.bankA[0] + 230, floor: BANK }], floors: [ground(...r.bankA), ...bed(r.bankA[1], r.bankB[0])], water: [wet(r.bankA[1], r.bankB[0])], ...roots({ ...r.a, roll: true, from: 'left' as const, trunk: tree(r.treeA) }) },
      { name: `${kind} B round the end`, x0: r.bankB[0], x1: r.b.x1, ...say(r.bankB[0] + 40, CLAW_ROOT_WORDS.round, 'claw-round'), flags: [{ x: r.bankB[0] + 180, floor: BANK }], floors: [ground(...r.bankB), ...bed(r.bankB[1], r.bankC[0])], water: [wet(r.bankB[1], r.bankC[0])], ...roots({ ...r.b, roll: true, round: 'right' as const, from: 'left' as const, trunk: tree(r.treeB) }) },
      { name: `${kind} C the catch`, x0: r.bankC[0], x1: r.c.x1, ...say(r.step - 120, CLAW_ROOT_WORDS.catch, 'claw-catch'), flags: [{ x: r.bankC[0] + 120, floor: BANK }], floors: [ground(r.bankC[0], r.step - 130), ground(r.step - 130, r.step, (BANK + HIGH) / 2), ground(r.step, r.cliff, HIGH), ground(r.cliff, r.bankC[1]), ...bed(r.bankC[1], r.end)], water: [wet(r.bankC[1], r.end)], ...roots({ ...r.c, catch: true, trunk: r.trunkC }) },
      { name: `${kind} D under to under`, x0: r.c.x1, x1: r.end, ...say(r.c.x0 + 60, CLAW_ROOT_WORDS.drop, 'claw-next'), ...roots({ ...r.d, roll: true, catch: true, from: 'right' as const, trunk: tree(r.treeD) }) },
    ];
  });
  const last = { name: 'the far bank', x0: T.gray.end, x1: T.width, floors: [ground(T.gray.end, T.width)], flags: [{ x: T.gray.end + 160, floor: BANK }] };
  return { width: T.width, height: 1400, spawn: { x: 120, floor: BANK }, exit: { x: T.exit, floor: BANK }, beats: [...beats, last] };
}

export const CLAW_CLIMB_TOY = '6-66';
export const CLAW_CLIMB_WORDS = { climb: { name: 'Claw Climb', description: 'Glide from root to root.' } } as const;
/** from the left cliff to the right one over gray far below: a glide to a root, round its end, a glide to the next, round, a hop off. A storey runs over the first and one under it */
export const clawClimbRow = (setting: Setting) => {
  const gap = setting === 'easy' ? 370 : 400, lip = 600, y = 780;
  const a = { x0: lip + gap, x1: lip + gap + 330, y: y - 80 }, b = { x0: a.x1 + gap, x1: a.x1 + gap + 330, y: a.y - 80 };
  return { lip, y, a, b, stiltA: a.x0 - 22, stiltB: b.x0 - 22, far: b.x1 + 60, farY: b.y + 60, over: { x0: a.x0 - 130, x1: a.x1 + 40, y: a.y - 330 }, under: { x0: a.x0 - 200, x1: a.x0 + 230, y: a.y + 420 }, water: 1500, width: b.x1 + 1060 };
};
export function clawClimbLayout(setting: Setting): DirectLayout {
  const T = clawClimbRow(setting), bed = T.water + 260;
  const root = (q: { x0: number; x1: number; y: number }): ClawRootRow => ({ ...q, roll: true, catch: true, round: 'right', grows: 'left' });
  return {
    width: T.width, height: 2100, spawn: { x: 150, floor: T.y }, exit: { x: T.width - 380, floor: T.farY },
    beats: [
      { name: 'the near cliff', x0: 0, x1: T.lip, floors: [{ x0: 0, x1: T.lip, y: T.y }], flags: [{ x: 380, floor: T.y }], says: [{ x: 230, text: CLAW_ROOT_WORDS.catch, teach: true, does: 'claw-catch' }] },
      {
        name: 'the climb', x0: T.lip, x1: T.far, water: [{ kind: 'gray', x0: T.lip, x1: T.far, y: T.water, bed }],
        floors: [{ ...T.over, thin: 34 }, { ...T.under, thin: 34 }],
        stiltRoots: [{ x: T.stiltA, top: T.over.y + 20, w: 72 }, { x: T.stiltB, w: 62 }], clawRoots: [root(T.a), root(T.b)],
      },
      { name: 'the far cliff', x0: T.far, x1: T.width, floors: [{ x0: T.far, x1: T.width, y: T.farY }], flags: [{ x: T.far + 200, floor: T.farY }] },
    ],
  };
}

export const CLAW_LIANA_TOYS = ['6-67', '6-68'] as const;
export const CLAW_LIANA_WORDS = { liana: { name: 'Claw Liana', description: 'Swing, let go, glide, catch.' } } as const;
/** 6-8's own sizes: a liana 307 px long, the root's near end 500 px on from it, its top level with the liana's foot. `X` turns it round for the way to the left */
export const clawLianaRow = (dir: 1 | -1) => {
  const W = 2500, X = (x: number) => (dir > 0 ? x : W - x), y = 780, liana = 790, near = liana + 500, end = near + 290;
  return { W, X, y, lip: X(600), liana: X(liana), top: y - 324, foot: y - 17, near: X(near), end: X(end), rootY: y - 14, farY: y + 46, water: 1500 };
};
export function clawLianaLayout(_setting: Setting, dir: 1 | -1 = 1, bare = false): DirectLayout {
  const T = clawLianaRow(dir), span = (a: number, b: number) => ({ x0: Math.min(T.X(a), T.X(b)), x1: Math.max(T.X(a), T.X(b)) }), far = 790 + 500 + 290 + 60, toward = dir > 0 ? 'left' as const : 'right' as const, away = dir > 0 ? 'right' as const : 'left' as const;
  return {
    width: T.W, height: 2100, spawn: { x: T.X(150), floor: T.y }, exit: { x: T.X(2150), floor: T.farY }, tempo: { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 },
    beats: [
      { name: 'the near cliff', ...span(0, 600), floors: [{ ...span(0, 600), y: T.y }], flags: [{ x: T.X(380), floor: T.y }] },
      {
        name: 'the liana and the root', ...span(600, far), water: [{ kind: 'gray', ...span(600, far), y: T.water, bed: T.water + 260 }], lianas: [{ x: T.liana, top: T.top, bottom: T.foot }],
        ...(bare ? {} : { stiltRoots: [{ x: T.X(790 + 500 - 22), w: 66 }], clawRoots: [{ ...span(1290, 1580), y: T.rootY, roll: true, catch: true, round: away, grows: toward }] }),
      },
      { name: 'the far cliff', ...span(far, T.W), floors: [{ ...span(far, T.W), y: T.farY }], flags: [{ x: T.X(far + 160), floor: T.farY }] },
    ],
  };
}
