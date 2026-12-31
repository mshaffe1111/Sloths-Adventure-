/** WHERE THE END CARD STANDS (GuardianPage.tsx; the lead, 12-29: sideways it lay right over the last picture): in the upper third, and beside whoever's head is up there, on the side with more room. All in css px */
export interface CardPlace { left: number; right: number; top: number; align: 'left' | 'center' | 'right' }
export function endCardAt(w: number, h: number, head: { x0: number; x1: number; y0: number } | null): CardPlace {
  const top = h > w ? Math.round(h * 0.14) : 18, tall = h > w ? 90 : 96, side = h > w ? 12 : 104; /* (clear of the Menu button, sideways) */
  if (!head || head.y0 > top + tall || head.x1 < 0 || head.x0 > w) return { left: side, right: side, top, align: 'center' };
  // (he is up there: the wider side of him. Upright there is none, he fills it: over his head, or as high as it goes)
  if (h > w) return { left: side, right: side, top: Math.max(62, Math.min(top, Math.round(head.y0 - tall))), align: 'center' };
  return head.x0 >= w - head.x1 ? { left: 102, right: Math.round(w - head.x0 + 14), top: top + 26 /* (under the hearts and beside the lives: S-1, W8-PITCH-2) */, align: 'center' } : { left: Math.round(Math.max(84, head.x1 + 14)), right: 18, top: top + 26 /* (on that side the hearts stand over it, ENG-W6BASKET) */, align: 'center' };
}
