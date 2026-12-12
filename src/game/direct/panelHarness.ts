/**
 * THE PANEL LEDGE, 4-1's in-stage story panel on one toy row (ENG-41A P1; stagePanel.ts, storyStage.ts, direct/lay.ts Beat.panels):
 * `window.__play('4-81')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On
 * World 4's own config (4-1's: its look and its sky). The act card's climb, in the mix's order:
 *
 *   A 'the hang'    a vine up a cliff from the low floor: half-way up it, holding on, the first panel ('cost.hang')
 *   B 'the ledge'   the first ledge at the vine's top: the second panel ('cost.ledge'), standing
 *   C 'the top'     a step up to the top: two panels back to back at one spot ('cost.top', then 'cost.sorry'), then the horn's ('cost.horn')
 *
 * Read by stagePanel.test.ts (the real engine, both settings) and tools/inspect/panelBots.ts (castBots' bots on it).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const PANEL_TOY = '4-81';
/** where everything stands (x, and the floors' y): the tests, the bots and the stills read them here */
export const PANEL_ROW = {
  low: 900, ledge: 700, top: 600, width: 2900, spawn: 160, exit: 2700,
  /** the cliff (the ledge's face) and its vine, 24 px before it; the hang's spot half-way up (his feet's y) */
  cliff: 760, vine: 736, hangFeet: 800,
  /** the ledge's panel; the step up to the top; the top's two panels at one spot; the horn's */
  ledgeAt: 1040, step: 1300, topAt: 1700, hornAt: 2250,
  /** the white mist's top (under the low floor: the long white nothing below the climb) */
  mistTop: 960,
} as const;

export function panelToyLayout(_setting: Setting): DirectLayout {
  const T = PANEL_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.top },
    beats: [
      {
        name: 'A the hang', x0: 0, x1: T.cliff,
        floors: [{ x0: 0, x1: T.cliff, y: T.low, style: 'moss_stone' }],
        climbs: [{ x: T.vine, top: T.ledge, bottom: T.low }],
        panels: [{ id: 'cost.hang', x: T.vine, floor: T.hangFeet }],
        // (4-1's painted gorge: the face behind the whole row, the white mist under it)
        face: { x0: 0, x1: T.width, top: 0 },
        // (Dot on his claw through the climb, as on 4-1: the hang's panel shows her feet on his claw while he hangs)
        claw: { x0: 0 },
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B the ledge', x0: T.cliff, x1: T.step,
        floors: [{ x0: T.cliff, x1: T.step, y: T.ledge, style: 'moss_stone' }],
        panels: [{ id: 'cost.ledge', x: T.ledgeAt, floor: T.ledge }],
      },
      {
        name: 'C the top', x0: T.step, x1: T.width,
        floors: [{ x0: T.step, x1: T.width, y: T.top, style: 'moss_stone' }],
        flags: [{ x: T.step + 120, floor: T.top }],
        panels: [{ id: 'cost.top', x: T.topAt, floor: T.top }, { id: 'cost.sorry', x: T.topAt, floor: T.top }, { id: 'cost.horn', x: T.hornAt, floor: T.top }],
      },
    ],
  };
}
