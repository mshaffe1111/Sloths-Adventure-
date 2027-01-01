/**
 * cardHead — WHERE A GUARDIAN'S HEAD IS ON HIS STORY CARD (ENG-W6BASKET, 2027-01-01). The story player lifts a picture till every face stands clear of the words (storyFaces.ts), and for the guardians it went by numbers
 * typed once, for older paintings: it held the Monarch's feet, the ground beside the Drake, and the otter's brow, so that sideways the words lay over his mouth. Now each small sheet says where the head is IN ITS OWN PICTURE
 * (`head`, px: left, right, top of crown or ears, chin), and this turns it into the scene by the very numbers the card is drawn with (storyArt.ts `boss`). A new painting brings its own head along.
 */
export const CARD = { /** a card's size in the scene, his drop under the ground line (card units), and how much bigger the painting is */ size: 0.62, drop: 24, big: 1.3 } as const;
export type Head = readonly [x0: number, x1: number, y0: number, y1: number];
export interface CardPic { footX: number; footY: number; /** in the picture (px): left, right, top, chin */ head: Head }
/** his head from his feet, looking right, in scene units at scale 1; `k`: card units to a picture px */
export const cardHead = (G: CardPic, k: number): Head => { const s = 3 * CARD.size * CARD.big * k, d = 3 * CARD.size * CARD.drop; return [(G.head[0] - G.footX) * s, (G.head[1] - G.footX) * s, (G.head[2] - G.footY) * s + d, (G.head[3] - G.footY) * s + d]; };
/** before his level, as he threatens, and after it (bossArt.ts drawPaintedCardBoss) */
export type Heads = readonly [Head, Head, Head];
