/**
 * The spire doors' painted mouths (spireDoor.ts; the lead on Hugging Face 2026-12-17, reference/art/hf789/cut/49: door-open, a tunnel
 * through the rock; door-dead, its arch blocked by a rock fall: a dead end). Drawn in world px at the mouth's middle and floor, by the
 * engine through the spire's projecting context (spireCtx.ts), so they sit round the rock. 160 x 250 painted at 2x: DOOR.w x DOOR.h.
 */
import { DOOR } from './spireDoor.ts';

const URL_OPEN = new URL('../../assets/w4-49/door-open.webp', import.meta.url).href;
const URL_DEAD = new URL('../../assets/w4-49/door-dead.webp', import.meta.url).href;

let open: HTMLImageElement | null = null, dead: HTMLImageElement | null = null, started = false;

/** load the two mouths (once) */
export function warmDoorArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  const a = new Image();
  a.onload = () => { open = a; };
  a.src = URL_OPEN;
  const b = new Image();
  b.onload = () => { dead = b; };
  b.src = URL_DEAD;
}

/** a mouth at (x, floor): the open tunnel, or the dead end's rock fall; nothing until its picture is in */
export function drawDoorMouth(ctx: CanvasRenderingContext2D, x: number, floor: number, through: boolean): void {
  warmDoorArt();
  const im = through ? open : dead;
  if (!im) return;
  // (its sill a few px into the ledge's top band, so it stands on the floor, not over it)
  ctx.drawImage(im, x - DOOR.w / 2, floor - DOOR.h + 4, DOOR.w, DOOR.h);
}
