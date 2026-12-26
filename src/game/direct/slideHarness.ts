/**
 * MATT'S SLIDE IN A LEVEL LAID BY HAND (7-4; ENG-W5D for DIRECT-58; w7Slide.ts, direct/lay.ts Beat.slide): `window.__play('7-92')` or `?fixture=slide`, DEV only; in no world's
 * list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The hall and the chamber of today's 7-4 (w7Slide.ts buildSlideStage), floor for floor, laid as a
 * level lays them, with the slide as one row between: so that w7SlideRow.test.ts can hold the two against each other, frame for frame.
 */
import { CHAMBER_EXIT, CHAMBER_X0, CRUMBLE_X0, CRUMBLE_X1, HALL_G, SLIDE_LEVEL_H, SLIDE_LEVEL_W, type SlideRow } from '../w7Slide.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const SLIDE_TOY = '7-92';
const G = HALL_G;
export const TODAYS_SLIDE: SlideRow = { breaks: { x0: CRUMBLE_X0, x1: CRUMBLE_X1, y: G }, out: { x: CHAMBER_X0 + 30, y: G - 300 }, flag: { x: CHAMBER_X0 + 260, floor: G } };
export function slideToyLayout(_s: Setting, slide: SlideRow = TODAYS_SLIDE): DirectLayout {
  const floor = (x0: number, x1: number, y = G, thin = 90): Floor => ({ x0, x1, y, thin, style: 'moss_stone' });
  return {
    width: SLIDE_LEVEL_W, height: SLIDE_LEVEL_H, spawn: { x: 220, floor: G }, exit: { x: CHAMBER_EXIT, floor: G },
    beats: [
      { name: 'the hall', x0: 0, x1: CHAMBER_X0 - 160, slide,
        floors: [floor(-200, 900), floor(900, 1080, G - 70, 160), floor(1080, 1800), floor(1800, 1990, G - 90, 180), floor(1990, 2600), floor(2600, 2760, G - 70, 160), floor(2760, CRUMBLE_X0), floor(CRUMBLE_X1, CRUMBLE_X1 + 900)],
        petals: [990, 1895, 2680].flatMap((x) => [-1, 0, 1].map((i) => ({ x: x + i * 50, floor: G - 130 - (i === 0 ? 30 : 0), n: 1 }))) },
      { name: 'the chamber', x0: CHAMBER_X0 - 160, x1: SLIDE_LEVEL_W,
        floors: [floor(CHAMBER_X0 - 160, CHAMBER_X0, G - 520, 610), floor(CHAMBER_X0, 6200), floor(6200, 6380, G - 80, 170), floor(6380, 7000), floor(7000, 7160, G - 80, 170), floor(7160, SLIDE_LEVEL_W)] },
    ],
  };
}
