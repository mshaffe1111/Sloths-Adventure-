/**
 * WHERE THE LEVEL'S BOARD STANDS ("This stage: reach the shrine", GoalCard.tsx): top centre under the counter, as ever, unless Pokey is there. It never stands over him at the start, in any level, upright or
 * sideways (the lead, 1-1: 3-1 upright opened on a board with black round it, and him under it for four seconds). Then it goes where he, and the light he stands in, can be seen from the first moment: below
 * him, beside him, or above him, whichever is nearest to its own place. Pure: goalPlace.test.ts asks it of every level.
 */
import type { Insets } from './hudLayout.ts';

export interface PageBox { x0: number; y0: number; x1: number; y1: number }

export const GOAL_PLACE = {
  /** clear of him, each side (css px); under his feet, the ground he stands on too; and off the page's edges */
  beside: 14, over: 12, under: 34, edge: 8,
  /** as the stage's title opens the view is still coming nearer for a second, and he goes up or down the page by as much as 18 px, and a little across: a board put just clear of him had him under it a moment
   *  later (1-1 at 360 x 640) */ settles: 20, across: 10,
  /** where he moves, or the view does (he glides in, 5-1; it looks along his way first, 6-4), the board steps aside as he comes this near (css px) */ near: 12, /** where he stands, only this near */ stood: 3, /** and it looks so far ahead on his way (s) */ ahead: 0.2,
/** the title is so long opening (ms) */ opens: 300,
  /** the board is seen once he has stood still on the page for so long, by the level's own clock (s; a level that is drawn but does not run yet has its view where it was set down, not where it will be), no more
   *  than so many px from one look to the next: under the title, as a rule; after a retry there is none. Where he glides in (5-1) or the view looks along his way first (6-4) that is waited for (the engine says so), but no longer than so long (s), and not once the player has begun. And where nobody says where
   *  he is, or the level is held still (its clock does not run), so many ms */ stands: 0.25, still: 3, longest: 6, nobody: 4000, held: 1500, /** a run that has gone on longer than this (s) is the one before */ start: 8,
  /** the small board's width. It says the goal and no more: the level's name he has just read on its title */ small: 200,
} as const;

export const meets = (a: PageBox, b: PageBox): boolean => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/**
 * `at`: the board's usual place and its size; `small`: the size it may shrink to; `him`: his box on the page; `w`, `h`: the page; `top`: no higher than this (the HUD's band); `off`: what else of the HUD it
 * keeps off; `settles`: the view has not settled yet. Its own place first, full and then small (top centre, where it is looked for); then the nearest free one, full before small. Where none is free (a page
 * too small for both), the one that covers least of him.
 */
export function goalPlace(o: { at: { x: number; y: number; w: number; h: number }; small?: { w: number; h: number }; him: PageBox | null; w: number; h: number; top: number; insets?: Insets; off?: readonly PageBox[]; settles?: boolean }): { x: number; y: number; small?: true } {
  const { at, him } = o, G = GOAL_PLACE, ins = o.insets ?? { top: 0, right: 0, bottom: 0, left: 0 };
  if (!him) return { x: at.x, y: at.y };
  const s = o.settles ? G.settles : G.near, a = o.settles ? G.across : G.near, near: PageBox = { x0: him.x0 - a, y0: him.y0 - s, x1: him.x1 + a, y1: him.y1 + s };
  const his: PageBox = { x0: Math.floor(near.x0 - G.beside), y0: Math.floor(near.y0 - G.over), x1: Math.ceil(near.x1 + G.beside), y1: Math.ceil(near.y1 + G.under) };
  type Place = { x: number; y: number; w: number; h: number; small?: true };
  const box = (q: Place): PageBox => ({ x0: q.x, y0: q.y, x1: q.x + q.w, y1: q.y + q.h }), out = (q: Place) => (q.small ? { x: q.x, y: q.y, small: true as const } : { x: q.x, y: q.y });
  const sizes: Place[] = [at, ...(o.small ? [{ x: at.x + (at.w - o.small.w) / 2, y: at.y, ...o.small, small: true as const }] : [])];
  for (const q of sizes) if (!meets(box(q), near)) return out(q);
  const x0 = ins.left + G.edge, y0 = o.top, xs = (q: Place) => o.w - ins.right - G.edge - q.w, ys = (q: Place) => o.h - ins.bottom - G.edge - q.h;
  const far = (q: Place) => Math.hypot(q.x - at.x, q.y - at.y), all: Place[] = [];
  for (const own of sizes) {
    // (as the title opens: just clear of him, nearest its own place. Later, where he or the view is on the move: right out of the way, or it would step aside again and again before him)
    const tries = ((o.settles ? [[own.x, his.y1], [his.x1, own.y], [his.x0 - own.w, own.y], [own.x, his.y0 - own.h]] : [[own.x, ys(own)], [xs(own), own.y], [x0, own.y], [own.x, y0]]) as ReadonlyArray<readonly [number, number]>).map(([x, y]): Place => ({ ...own, x, y }));
    const fits = tries.filter((q) => !meets(box(q), his) && q.x >= x0 && q.x <= xs(q) && q.y >= y0 && q.y <= ys(q) && !(o.off ?? []).some((b) => meets(box(q), b)));
    const gap = (q: Place) => { const b = box(q); return Math.max(b.x0 - him.x1, him.x0 - b.x1, b.y0 - him.y1, him.y0 - b.y1); };
    if (fits.length) return out(fits.reduce((a, b) => ((o.settles ? far(b) < far(a) : gap(b) > gap(a)) ? b : a)));
    all.push(...tries);
  }
  const hides = (q: Place) => { const b = box(q); return Math.max(0, Math.min(b.x1, his.x1) - Math.max(b.x0, his.x0)) * Math.max(0, Math.min(b.y1, his.y1) - Math.max(b.y0, his.y0)); };
  return out(all.map((q): Place => ({ ...q, x: Math.max(x0, Math.min(Math.max(x0, xs(q)), q.x)), y: Math.max(y0, Math.min(Math.max(y0, ys(q)), q.y)) })).reduce((a, b) => (hides(b) < hides(a) ? b : a)));
}

/** the board at `b` has to step aside: he is near it, or, as he goes (`v`: px of the page a second), soon will be */
export function comesUnder(b: PageBox, him: PageBox, v: { x: number; y: number } = { x: 0, y: 0 }): boolean {
  // (the faster he goes the sooner; he who stands is let be, or the board went through him for a px of the view's: 3-9)
  const dx = v.x * GOAL_PLACE.ahead, dy = v.y * GOAL_PLACE.ahead, n = Math.max(GOAL_PLACE.stood, Math.min(GOAL_PLACE.near - 1, Math.hypot(dx, dy)));
  return meets(b, { x0: him.x0 - n, y0: him.y0 - n, x1: him.x1 + n, y1: him.y1 + n }) || meets(b, { x0: him.x0 + dx, y0: him.y0 + dy, x1: him.x1 + dx, y1: him.y1 + dy });
}
