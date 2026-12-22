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

/**
 * Where the breath watch reads him FROM: half his width right of his middle (x + width / 2), DELIBERATELY. His middle is x (heroMid);
 * this point is 22 px ahead of it going right. breathAim.ts aims each breathing row at a put-back from here (aimBreaths) and notes his
 * arrival at a row's mark here (noteArrivals); BREATH_AIM's near (100 px) and lead (0.1 s) were set and proven on this read, and it is
 * the live game's read (main c5c433d56 engine.ts:2157 and :7285). Moved onto his middle (ENG-W4MID) it aimed every row 22 px / maxRun
 * later and noted his arrival 22 px later: padRide.test.ts's breath toy went 26/27 (ENG-BREATH, the lead's ruling for readers that
 * decide play, 12-21: they keep the live read until a design says otherwise, and no breathAim number is re-tuned to rescue a moved read).
 * Do NOT "fix" this to heroMid: heroMidRead.test.ts pins it and lists the two engine readers by name.
 */
export const breathFrom = (p: Pick<HeroBox, 'x' | 'width'>): number => p.x + p.width / 2;

/** the same points from the page's view of him (dotGuideView.ts GuideView and AheadProbe: `px` his middle, `pw` his width; the engine
 *  fills them from his x and width, engine.ts guideView) */
export interface ViewBox { readonly px: number; readonly pw: number }
export const viewMid = (v: Pick<ViewBox, 'px'>): number => v.px;
export const viewLeft = (v: ViewBox): number => v.px - v.pw / 2;
export const viewRight = (v: ViewBox): number => v.px + v.pw / 2;
