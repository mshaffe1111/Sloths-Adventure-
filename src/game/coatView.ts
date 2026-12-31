/**
 * coatView — WHAT THE LEVEL CHECK SEES of those who sleep in his coat (ENG-W9HEAT for 9-6; levelCheck.ts validateStage). The check reads a stage standing still, and there nobody sleeps yet: no ledge had a
 * way up. Here each lies where he will lie: at the end of his way, on the one under him in a pile, up on his ledge with his tail down. Nothing is given: whoever can be brought no mud (mudFrom: on his floor,
 * or on the one below it) lies nowhere, a pile wants both, and the check says that no way leads on. That a thumb gets there from every state is played, not read: coatThumbs.test.ts
 */
import { PILE, bedOf, mudFrom, type CoatLaid } from './mudCoat.ts';
import type { Platform, Vine } from './types.ts';

export function coatView<S extends { coat?: CoatLaid; platforms: Platform[]; vines?: Vine[] }>(stage: S): S {
  const L = stage.coat; if (!L) return stage;
  const beds = new Map<number, Pick<Platform, 'x' | 'y' | 'width'>>(), none = new Set<number>();
  L.hunters.forEach((h, i) => {
    const mud = mudFrom(L, i), mates = h.pile === undefined ? [] : L.hunters.flatMap((q, k) => (q.pile === h.pile ? [k] : [])), nth = mates.indexOf(i);
    if (!mud || mates.some((k) => !mudFrom(L, k)) || mates.length === 1) { if (L.tails[i] >= 0) none.add(L.tails[i]); return; }
    const bed = bedOf(h, { nth }), x = h.pile !== undefined ? h.pile - PILE[nth].off : h.follows?.[1] ?? h.x, w = bed.w - 12;
    beds.set(L.ids[i], { x: x - w / 2, y: h.y - bed.lift - bed.h, width: w });
    if (h.gives !== undefined) { const p = stage.platforms.find((q) => q.id === L.tired[i]); if (p) beds.set(p.id, { x: p.x, y: p.y, width: p.width }); }
  });
  return { ...stage, platforms: stage.platforms.map((p) => (beds.has(p.id) ? { ...p, ...beds.get(p.id)!, broken: false } : p)), ...(none.size ? { vines: stage.vines?.filter((v) => !none.has(v.id)) } : {}) };
}
