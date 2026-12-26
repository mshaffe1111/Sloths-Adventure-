/** oneScreen — A STAGE THAT IS ONE PICTURE (ENG-W6LIGHTS; 8-8's tree): the whole box always in view, both ways up, and the view never moves. A piece asks for it (StagePiece.oneScreen) */
import type { FocusBox } from './stagePiece.types.ts';
/** the view that holds the box, on a screen of w by h css px: how near, and its left and top (world px). Upright the box's foot stands `foot` down the screen, clear of the thumbs' ground and of the row on top */
export function oneScreenView(b: FocusBox, w: number, h: number): { zoom: number; x: number; y: number } {
  const zoom = Math.min(w / (b.x1 - b.x0), h / (b.y1 - b.y0)), vw = w / zoom, vh = h / zoom, spare = vh - (b.y1 - b.y0);
  return { zoom, x: (b.x0 + b.x1) / 2 - vw / 2, y: spare < 1 ? b.y1 - vh : b.y1 - Math.min(vh, Math.max(b.y1 - b.y0, vh * (b.foot ?? 0.5))) };
}
