/**
 * sneezeArt — the great face and its sneeze, as the engine has them now (sneeze.ts, ENG-W6LEAF), given to ART-W6's drawing of them (stoneFacesArt.ts).
 */
import { NOSE, coldNow, noseLook, type NoseRow, type NoseRun } from './sneeze.ts';
import { loadStonePaint } from './stonePaint.ts';
import { drawGreatNose, drawNoseCold, drawSneezeWater, warmStoneFaces } from './stoneFacesArt.ts';

type G = CanvasRenderingContext2D;
export const askNose = loadStonePaint;
export const warmNose = (): void => warmStoneFaces();
/** the face and its nose, looking at him; what hangs from one nostril */
export function drawNose(ctx: G, l: NoseRow, r: NoseRun, him: { x: number; y: number }): void {
  askNose();
  const q = noseLook(r), w = (l.w ?? NOSE.w) / NOSE.w;
  drawGreatNose(ctx, l.x, l.y, { open: q.open, swell: q.swell, tickle: q.relief ? 0 : r.phase === 'puff' ? 1 : q.tickle, relief: q.relief, small: l.small, wide: w, t: r.t }, him);
  drawNoseCold(ctx, l.x + 34 * w, l.y + 28, coldNow(r));
}
/** the sneeze: its water up from the nostrils, and what falls from it */
export function drawSneeze(ctx: G, l: NoseRow, r: NoseRun): void {
  const q = noseLook(r);
  if (r.phase === 'puff') drawSneezeWater(ctx, l.x, l.y, l.rise * q.jet, q.wet, r.t / NOSE.puff);
}
