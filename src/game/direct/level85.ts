/**
 * 8-5 "NEXT BRANCH" (World 8; ENG-W5F's level, reference/design/v2/w8-5-level.md): the offended moth. Grab on, push off! One moth all through: up out of the wood he meets her, kicks off her from flower to flower,
 * brings her along, is lifted up a cliff by her; where it is quiet she offers her feet by herself; then she forgets him over every light there is, and last over a firefly; and he says he is sorry.
 * The layout is the painted one the builder keeps (mothHarness.ts mothPaintLayout, its `whole`); here it is the level, with what every level has: petals on his way, and two tips.
 *   What opens the end: nothing but the shrine, past the great one asleep who carries him there. The third star: all four of the petals that hang where only a push off her brings him; she wears them round her head
 *   (OneMothPiece.star). No clock behind it (stagePlan.ts untimed). A fall takes a heart and sets him back on the bank he left; in the first gap it is free.
 */
import type { Beat, DirectLayout, DirectLevel, Setting } from './lay.ts';
import { mothPaintLayout } from './mothHarness.ts';

/** on the roof, as he comes to her: what to do with her; and at the first gap, what the light under her is for (one tip each, till he is past) */
export const GRAB_85 = 'Grab on, push off!';
export const LIGHT_85 = 'Push her onto the light. She comes back!';
/** petals on his way, where he walks anyway: this far apart at least (px), so far from an edge (px), so high over the floor (px) */
const PETALS = { apart: 880, edge: 130, over: 52 } as const;

export function level85Layout(s: Setting): DirectLayout {
  const { lean: _lean, ...L } = mothPaintLayout('whole', s); // (`lean`: all of World 8, world8.ts)
  // one petal on each bank, the first on the wood's floor; never two on a screen, none where a flag or the fern stands
  let last = L.spawn.x + 150 - PETALS.apart; const beats = L.beats.map((b): Beat => {
    const petals: NonNullable<Beat['petals']> = [];
    for (const f of (b.floors ?? []).filter((q) => q.x1 - q.x0 > 2 * PETALS.edge && q.style === 'moss_stone' && !(q as { kit?: true }).kit).sort((p, q) => p.x0 - q.x0)) for (let x = f.x0 + PETALS.edge; x <= f.x1 - PETALS.edge; x += 20) {
      if (x - last < PETALS.apart || (b.flags ?? []).some((q) => Math.abs(q.x - x) < 90) || (b.finds ?? []).some((q) => Math.abs(q.x - x) < 160) || x > L.exit.x - 200) continue; petals.push({ x, floor: f.y, n: 1 }); last = x;
    }
    return petals.length ? { ...b, petals } : b;
  });
  const meet = L.moths!.find((m) => m.meets)!, first = L.moths!.find((m) => m.buds.length)!;
  beats[0] = { ...beats[0], says: [{ x: meet.x - 330, text: GRAB_85, teach: true, passX: meet.x1 + 40 }] };
  const i = beats.findIndex((b) => b.x0 <= first.x - 200 && b.x1 > first.x - 200); beats[i] = { ...beats[i], says: [{ x: first.x - 420, text: LIGHT_85, teach: true, passX: first.x1 + 60 }] };
  return { ...L, beats };
}
export const LEVEL_85: DirectLevel = { id: '8-5', layouts: [{ normal: level85Layout('normal'), easy: level85Layout('easy') }] };
