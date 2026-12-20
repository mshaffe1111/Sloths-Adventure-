/**
 * Pokey's own points, the one place every reader asks (ENG-W4MID, the lead 12-20). The engine's player x IS his middle and its y his
 * feet: heroSprite.ts draws him at translate(p.x, p.y) with each frame's feet anchor there (heroStandardData.ts ax/ay), his shadow centred
 * on it and his facing flipped about it; engine.ts lands him with y = the floor's top and tests a ledge by his CENTRE +- width * side.
 * `width` (44) is his box's size, never an offset from a left edge: a reader that took x + width / 2 as his middle read a point 22 px
 * ahead of him (the breath watch, the drum's doubling, the HUD's pickup flight, the off-screen marks, the camera's chase lead).
 */
export interface HeroBox { readonly x: number; readonly y: number; readonly width: number; readonly height?: number }

/** his middle (world px) */
export const heroMid = (p: Pick<HeroBox, 'x'>): number => p.x;
/** his feet (world px; y grows downward) */
export const heroFeet = (p: Pick<HeroBox, 'y'>): number => p.y;
/** his box's left and right edges (world px): his middle less and plus half his width */
export const heroLeft = (p: Pick<HeroBox, 'x' | 'width'>): number => p.x - p.width / 2;
export const heroRight = (p: Pick<HeroBox, 'x' | 'width'>): number => p.x + p.width / 2;

/** the same points from the page's view of him (dotGuideView.ts GuideView and AheadProbe: `px` his middle, `pw` his width; the engine
 *  fills them from his x and width, engine.ts guideView) */
export interface ViewBox { readonly px: number; readonly pw: number }
export const viewMid = (v: Pick<ViewBox, 'px'>): number => v.px;
export const viewLeft = (v: ViewBox): number => v.px - v.pw / 2;
export const viewRight = (v: ViewBox): number => v.px + v.pw / 2;
