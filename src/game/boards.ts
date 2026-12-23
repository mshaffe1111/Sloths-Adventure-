/**
 * boards — A STEP THAT IS HELD UP (World 6, ENG-W6TIDE; Matt's rule: "If it's a rock or something that should be fastened to the ground that you're just jumping on
 * and off of... it doesn't float"). `boards: true` on a thin floor (direct/lay.ts): old boards, and what holds them is found as the level is laid:
 *   a wall beside it     (within BOARDS.reach of an end): a beam runs into it, and a brace slants down to it
 *   none                 lashed posts, down to the first ground under each
 * DRAWN ONLY: the floor is a thin floor like any other. Pictures: World 6's ledge set (w6StiltArt.ts); run by pieces/boardsPiece.ts. Pure. No stage id, world number or x.
 */
import type { Platform } from './types.ts';
import type { StiltDecor, StiltLedge } from './w6StiltArt.ts';

export const BOARDS = {
  /** a wall this near an end holds it (px); a wall is this tall at the least, and goes on this far under the step */
  reach: 120, wall: 90, under: 60,
  /** one length of boards is no longer than this; under it the short piece is drawn (px) */
  one: 330, short: 170,
  /** the picture over the floor's own width */
  over: 1.05,
  /** the narrowest step there are boards for (px) */
  least: 60,
} as const;
/** how far down each picture its boards go (px of the picture), and how thick that is under his feet */
const CUT = { 'stilt-deck-ledge-tall': 88, 'stilt-deck-perch-tall': 82 } as const, TOP = { 'stilt-deck-ledge-tall': 25.7, 'stilt-deck-perch-tall': 24.6 } as const, WIDE = { 'stilt-deck-ledge-tall': 600, 'stilt-deck-perch-tall': 260 } as const;
/** where its two posts stand under it, a share of its width */
const POSTS = { 'stilt-deck-ledge-tall': [0.15, 0.785], 'stilt-deck-perch-tall': [0.13, 0.735] } as const;

export interface BoardsLaid { ledges: StiltLedge[]; holds: StiltDecor[]; /** how each step is held, for the check and the tests */ by: Array<{ x0: number; x1: number; y: number; left: boolean; right: boolean; posts: Array<{ x: number; foot: number }> }> }

/** the boards and what holds them, for the floors `own`, in a level's platforms; `foot`: the world's foot */
export function layBoards(own: readonly Platform[], platforms: readonly Platform[], foot: number): BoardsLaid {
  const out: BoardsLaid = { ledges: [], holds: [], by: [] }, solid = platforms.filter((q) => q.type === 'solid' && !q.mud && !q.broken && q.height >= BOARDS.wall);
  own.forEach((p, i) => {
    const x0 = p.x, x1 = p.x + p.width, wide = p.width > BOARDS.short, set = wide ? 'stilt-deck-ledge-tall' : 'stilt-deck-perch-tall', n = wide ? Math.max(1, Math.ceil(p.width / BOARDS.one)) : 1, w = p.width / n;
    const k = (w * BOARDS.over) / WIDE[set], deep = (CUT[set] - TOP[set]) * k, b = p.y + deep - 3;
    for (let c = 0; c < n; c++) out.ledges.push({ id: i * 10 + c, look: 'stilt-deck', set, x: x0 + c * w, y: p.y, w, n: 1, over: BOARDS.over, cut: CUT[set], ...((i + c) % 2 ? { flip: true } : {}) });
    // (the wall whose side is nearest that end, over and under the step)
    const wall = (d: -1 | 1): number | null => {
      let at: number | null = null;
      for (const q of solid) {
        const side = d < 0 ? q.x + q.width : q.x, gap = d < 0 ? x0 - side : side - x1;
        if (gap < -2 || gap > BOARDS.reach || q.y > p.y + 4 || q.y + q.height < p.y + BOARDS.under) continue;
        if (at === null || (d < 0 ? side > at : side < at)) at = side;
      }
      return at;
    };
    const L = wall(-1), R = wall(1), posts: Array<{ x: number; foot: number }> = [], thick = Math.max(13, Math.min(22, w * 0.13));
    for (const [side, d] of [[L, -1], [R, 1]] as const) {
      if (side === null) continue;
      const end = d < 0 ? x0 : x1, gap = Math.abs(end - side), into = side + d * 16, run = Math.min(p.width * (L !== null && R !== null ? 0.42 : 0.72), 120);
      // (the beam it lies on, out of the wall and on under it; the brace from its far end down into the wall)
      out.holds.push({ n: 'brace', x: end - d * run, b: b + thick * 0.45, w: thick, to: [into, b + thick * 0.45] });
      out.holds.push({ n: 'brace', x: end - d * run * 0.8, b: b + thick * 0.6, w: thick * 0.85, to: [into, b + Math.max(46, (run * 0.8 + gap) * 0.62)] });
    }
    if (L === null && R === null) {
      const at: number[] = [];
      for (let c = 0; c < n; c++) for (const s of POSTS[set]) at.push(x0 + w / 2 + ((i + c) % 2 ? -1 : 1) * (s - 0.5) * w * BOARDS.over);
      for (const x of at) {
        const down = Math.min(foot, ...platforms.filter((q) => q.type === 'solid' && !q.mud && !q.broken && q !== p && q.height >= 50 && x >= q.x && x <= q.x + q.width && q.y > p.y + 10).map((q) => q.y));
        posts.push({ x, foot: down });
        out.holds.push({ n: 'stilt', x, b: b - 6, foot: down + 8, w: Math.max(14, Math.min(30, w * 0.11)), v: (posts.length % 2) as 0 | 1 });
      }
    }
    out.by.push({ x0, x1, y: p.y, left: L !== null, right: R !== null, posts });
  });
  return out;
}
/** what is wrong with a row's boards, in words; null: nothing (direct/lay.ts throws it) */
export function boardsFault(f: { x0: number; x1: number; thin?: number; crumble?: unknown; planks?: unknown; hung?: unknown; stumps?: unknown; limb?: unknown; style?: unknown }): string | null {
  if (f.crumble) return 'boards on a floor that breaks: `planks` is that piece';
  if (f.planks || f.hung || f.stumps || f.limb || f.style) return 'boards on a floor that has a picture of its own already';
  if (!(f.thin !== undefined && f.thin < 50)) return 'boards on a floor that is no thin one: `thin` under 50';
  if (f.x1 - f.x0 < BOARDS.least) return `boards ${Math.round(f.x1 - f.x0)} px wide: ${BOARDS.least} or more`;
  return null;
}
