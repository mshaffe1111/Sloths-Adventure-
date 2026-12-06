/**
 * 3-1's SIGNATURE, falling brick 6 of 7: THE DROP BETWEEN THE ROOT CURTAINS (KIT-W3a box v; the lead's ruling 11-28: ENG-TIME's honest
 * clock (R-165.615) grows 3-1 by ~4-6 sections, all to the signature, so S lays 5-7 slots and never repeats a brick: three MORE, each a
 * DIFFERENT shape). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line.
 *
 * [S] reference/design/3-1.md beat 12 'Sg1_<' (origin/t-design-31-32 98a419dd9): "the long way down" to the shrine; beat 5's hanging
 * roots (:23) are the curtains this drop falls between. The shape no other 3-1 brick has: a DROP first (200-220 px) onto a mid shelf,
 * then a LEVEL jump across a dark gap between two curtains (88-96 px, the gap beat 4 taught: w3ThornGaps31's band) onto the far shelf.
 * Down, then across (the thorn drop is across-and-down, then down). The gap is PLAIN (moss below, no thorns: the signature is patience,
 * and R-165.604 (a)'s beds are the test's and combine's). Every drop asked under the down tower's sight (tower.ts TOWER.see 300); the
 * drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo. Landings 200 px+ (3-1.md :8).
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game,
 * 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks. (The hanging roots themselves are dressing, w1-roots-hang-*, not this
 * brick's pieces.) Declared widest 210 + 14 + 268 + 96 + 288 (Easy's pads) = 876 px, inside the tower's bar (w3.ts W3_TOWER_WIDEST,
 * 1026 of the 1140 storey); every piece 190 px+ (the bar's 120 floor). The whole run dark (darkEnds 'glow', 3-1.md :17-18). In 3-1's
 * pool only (`feel` 3-1, `own`), so no other stage's roll moves. No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('a'), the rim over its 200-220 px drop: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigRootGap31: SectionTemplate = {
  id: 'w3-31-sig-root-gap',
  name: '3-1: drop between the root curtains, then jump the dark gap',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [190, 210], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [200, 220], place: { kind: 'jump', after: 'a', dyPx: [200, 220], gapPx: [8, 14] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [220, 240], place: { kind: 'jump', after: 'b', dy: [0, 0], gapPx: [88, 96] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'c', kind: 'ground' },
  exitDy: 210,
  // (the petal on the far shelf, past the gap)
  sockets: [...darkEnds('a', 'c', 'glow'), skyLip('a'), { id: 'petal', role: 'pickup', on: 'c', t: 0.7, dn: 34 }],
  mirrorable: false,
};

/** box v's root-gap brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_ROOTS: readonly SectionTemplate[] = [w3SigRootGap31];
