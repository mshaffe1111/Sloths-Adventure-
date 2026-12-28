import { halfOnScreen, safeLabelX } from './labelSafe.ts';
import { FONT_UI } from './fonts.ts';
/**
 * The way out at the end of a stage: each world's own painted gate (stageArt.ts drawGateArt, hf-art-stage 2026-10-29, VI-10), shut while
 * the stage's goal is not done and open after. Shut, a small plate on it says how many are still missing; open, "Touch the door!" floats
 * in the way through.
 *
 * The origin of the call is the old door's origin (its ground 24 below it), so the stage generator, the door-reach test (rules.ts) and
 * the camera are unchanged.
 */
import { drawGateArt, GATE_H, gateWidth } from './stageArt.ts';

/** where the gate's ground-centre lands relative to the call's origin */
const BASE_Y = 24;

/**
 * how many are still missing, on a small wooden plate over the shut gate (QA: "the door is sealed but nothing says why"; the HUD's
 * "Sanctuary sealed" is up in the corner, and a player at the door is looking at the door). Words in play: the engine draws it with the
 * other in-world words, over everything in the world and under the HUD (engine.ts drawPopups; LESSONS D10). It hangs where the open
 * gate's "Touch the door!" floats, PLATE_LIFT higher: clear over Pokey's head as the sealed door holds him at it (35 px short, his drawn
 * height 89.1, heroSprite.ts). It hung at a third of the gate's height, behind him at his shoulders, and read "more" (BUILD-16b 11-14,
 * R-165.241)
 */
let plateN = -1;
let plateText = '';
let plateW = 0;
/** px the plate's bottom stands over the "Touch the door!" line's middle */
const PLATE_LIFT = 4;
/** the plate's top edge over the door call's origin (`drawDoorPlate`'s y), px: the gate's ground is BASE_Y below the origin */
export const PLATE_TOP = BASE_Y - GATE_H * 0.62 - PLATE_LIFT - 23;
/** the plate over a shut door whose call's origin is (x, y) (the exit item's x, y), `n` still missing */
export function drawDoorPlate(ctx: CanvasRenderingContext2D, x: number, y: number, n: number) {
  ctx.save();
  ctx.translate(x, y);
  missingPlate(ctx, n);
  ctx.restore();
}
function missingPlate(ctx: CanvasRenderingContext2D, n: number) {
  ctx.save();
  ctx.font = `700 16px ${FONT_UI}`;
  // (the words and their width only change with the number, so nothing new is made each frame)
  if (n !== plateN) {
    plateN = n;
    plateText = `${n} more`;
    plateW = Math.max(46, ctx.measureText(plateText).width + 18);
  }
  const text = plateText, w = plateW;
  const y = PLATE_TOP;
  const x = -w / 2;
  ctx.fillStyle = '#7a4e26';
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 23, 6);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#3a2414';
  ctx.strokeText(text, 0, y + 12);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(text, 0, y + 12);
  ctx.restore();
}

/** the open door calls "Touch the door!" while he is on its own floor, until he has touched it: once he is in it the call is done (ENG-34L; 34Y's finding, the
 *  call stayed over him through 3-4's whole exit replay), on every stage; a shut door never calls (its plate speaks). From any other floor the words said
 *  "touch it" of a door he could not get to yet (5-9: from two rooms before it, half behind the progress bar; the lead, 12-23) */
export const doorCallShown = (door: { isLocked?: boolean; touched?: boolean; here?: boolean }): boolean => !door.isLocked && !door.touched && !!door.here;

/** a door's floor lies this far under the exit item (px), on every stage */
export const DOOR_FLOOR = 30;
/** the floor a door at (x, y) stands on, all of it: every top at its height that joins on to the one under it (px) */
export function doorFloor(platforms: ReadonlyArray<{ x: number; y: number; width: number }>, x: number, y: number): { x0: number; x1: number; y: number } | null {
  const top = y + DOOR_FLOOR, line = platforms.filter((q) => Math.abs(q.y - top) <= 8), under = line.find((q) => x >= q.x && x <= q.x + q.width);
  if (!under) return null;
  let x0 = under.x, x1 = under.x + under.width;
  for (let more = true; more; ) {
    more = false;
    for (const q of line) if (q.x <= x1 + 2 && q.x + q.width >= x0 - 2 && (q.x < x0 || q.x + q.width > x1)) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x + q.width); more = true; }
  }
  return { x0, x1, y: top };
}
/** does he, his feet at (x, y), stand on it (his body half over its end counts)? */
export const onDoorFloor = (f: ReturnType<typeof doorFloor>, x: number, y: number): boolean => !f || (Math.abs(y - f.y) <= 12 && x >= f.x0 - 20 && x <= f.x1 + 20);

/**
 * Draw the gate with its ground-centre BASE_Y below the call's origin. `locked` = shut (the stage's goal is not done yet). `world` picks
 * the world's gate.
 */
export function drawSanctuaryDoor(ctx: CanvasRenderingContext2D, time: number, locked: boolean, _missing?: number, world = 1, touched = false, here = false, under = Infinity, lit = 1) {
  if (!drawGateArt(ctx, world, BASE_Y, locked, time, lit)) return;
  if (!doorCallShown({ isLocked: locked, touched, here })) {
    // (shut: its plate, how many are still missing, is drawn over Pokey with the other words in play: drawDoorPlate, engine.ts drawPopups;
    // touched: he is in the way through, and the call is done)
    // A shut gate says nothing more here: the HUD already shows "Sanctuary sealed", and the text used to collide with it near the top
    // of the screen.
    return;
  }
  // (the words come with the door: labelSafe.ts halfOnScreen)
  const half = gateWidth(world) / 2;
  if (!halfOnScreen(ctx, -half, BASE_Y - GATE_H, half, BASE_Y)) return;
  drawDoorCall(ctx, time, under);
}
/** the open door's own words, its origin the exit's (a piece whose picture lies over the door says them itself, over it: exitWaits) */
export function drawDoorCall(ctx: CanvasRenderingContext2D, time: number, under = Infinity) {
  const bounce = Math.sin(time * 5) * 4;
  ctx.save();
  ctx.font = `bold 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(6,30,22,.85)';
  ctx.lineJoin = 'round';
  const text = 'Touch the door!';
  // (inside the way through, a little over his head, not above the gate: on a phone held sideways the top of the gate is up under the
  // HUD when he stands at it, and the prompt was crowded in with it)
  // (and under the slab with a word on its lintel, which hid it: 7-1's)
  const y = BASE_Y - Math.min(GATE_H * 0.62, under - 16) + bounce;
  // (kept inside the screen near its edge, and clear of the score's plate, the caret still over the door: labelSafe.ts)
  const tx = safeLabelX(ctx, text, 0, y - bounce);
  ctx.strokeText(text, tx, y);
  ctx.fillStyle = '#fde047';
  ctx.fillText(text, tx, y);
  ctx.beginPath();
  ctx.moveTo(-6, y + 12);
  ctx.lineTo(6, y + 12);
  ctx.lineTo(0, y + 19);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
