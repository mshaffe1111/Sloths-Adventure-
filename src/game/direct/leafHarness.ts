/**
 * THE LEAF OVER MOSS HOLLOWS on one toy row (ENG-42A P2 and P7; 4-2 The Falls in World 4's mix): `window.__play('4-85')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look), at the toy's
 * place in the game (mini 9: everyone there has the leaf and a stage may need it, skills.ts skillGuaranteedAt).
 *
 * Three gaps, each a little lower on its far side, each over a soft moss hollow:
 *   A 'the step-off'  a gap a double jump crosses, the leaf's first time (Dot: "I've got you.", and she flies over first, once: P7)
 *   B 'a wider one'   past any jump: only the leaf crosses it
 *   C 'a real gap'    wider again: a double jump and the leaf
 * A miss lands soft on the hollow's moss, deep under the far side, and a vine on the near wall climbs him back up (never a life).
 * Easy: each gap narrower (the mix: Easy softens, never removes).
 *
 * Read by dotShow.test.ts (P7: her flight, the real engine), leafRow.test.ts (validateStage with and without the leaf, both settings) and tools/inspect/fallsBots.ts (castBots' bots on it).
 */
import type { Beat, DirectLayout, Setting } from './lay.ts';

export const LEAF_TOY = '4-85';
/** the leaf's lesson, the game's own words (protoStage.ts 4-2's 'Learn: the leaf', the touch wording): the toys' first-timers are told by it */
export const LEAF_TEACH = 'Your leaf! Flick up, then keep your thumb on the glass as you fall';
/** where everything stands (x, and the floors' y): the tests, the bots and the stills read them here */
export const LEAF_ROW = {
  width: 4400, spawn: 160, exit: 4100,
  /** each ledge's floor, left to right: every far side 60 px under its near side */
  floors: [700, 760, 820, 880],
  /** each gap's near edge and its width on Normal; Easy takes `easier` px off each */
  // (a long lead-in: Dot's lesson is up long enough to be read before the first gap, as on 4-2's own start)
  gaps: [{ at: 1400, w: 260 }, { at: 2000, w: 360 }, { at: 2800, w: 480 }],
  easier: 20,
  /** a hollow's moss floor this far under its far side (past a double jump up: 190 px, physics.ts reachJump), and the vine on its near
   *  wall this far in from the near edge */
  deep: 250, vineIn: 30,
  /** Dot's show (P7): from this far before the step-off's edge, to this far past its far edge (where a leaf from the edge lands) */
  showBack: 80, showLand: 90,
} as const;

/** the gaps as laid on a setting: near edge, far edge, the near and far floors and the hollow's floor */
export function leafGaps(setting: Setting): Array<{ x0: number; x1: number; near: number; far: number; hollow: number }> {
  const T = LEAF_ROW;
  return T.gaps.map((g, i) => {
    const w = g.w - (setting === 'easy' ? T.easier : 0);
    return { x0: g.at, x1: g.at + w, near: T.floors[i], far: T.floors[i + 1], hollow: T.floors[i + 1] + T.deep };
  });
}

export function leafToyLayout(setting: Setting): DirectLayout {
  const T = LEAF_ROW;
  const G = leafGaps(setting);
  const beats: Beat[] = [];
  const names = ['A the step-off', 'B a wider one', 'C a real gap'];
  let x = 0;
  G.forEach((g, i) => {
    beats.push({
      name: names[i], x0: x, x1: g.x1,
      floors: [
        { x0: x, x1: g.x0, y: g.near, style: 'moss_stone' },
        // (the hollow: soft moss deep under the far side)
        { x0: g.x0, x1: g.x1, y: g.hollow, style: 'moss_stone' },
      ],
      climbs: [{ x: g.x0 + T.vineIn, top: g.near, bottom: g.hollow }],
      ...(i === 0 ? { says: [{ x: g.x0 - 220, text: 'I\'ve got you.', story: 'Dot' as const }, { x: T.spawn + 120, text: LEAF_TEACH, teach: true as const }] } : {}),
      // (P7: at the step-off, once, she flies over first to where he will land, and back)
      ...(i === 0 ? { shows: [{ x: g.x0 - T.showBack, floor: g.near, to: { x: g.x1 + T.showLand, floor: g.far } }] } : {}),
      ...(i > 0 ? { flags: [{ x: x + 120, floor: g.near }] } : {}),
    });
    x = g.x1;
  });
  beats.push({
    name: 'D the far ledge', x0: x, x1: T.width,
    floors: [{ x0: x, x1: T.width, y: T.floors[3], style: 'moss_stone' }],
    flags: [{ x: x + 120, floor: T.floors[3] }],
  });
  return { width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.floors[0] }, exit: { x: T.exit, floor: T.floors[3] }, beats };
}
