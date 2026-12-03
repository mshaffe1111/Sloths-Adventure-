/**
 * 3-1's SIGNATURE, falling brick 1 of 4: THE CURTAIN DROP (KIT-W3a box s; the lead's ruling 11-28: beat 12 'Sg1_<:#dark' asks FOUR
 * falling 'g' slots every roll, each a DIFFERENT brick; this one and w3Sig31Pool.ts are box s's, the thorn-shelf and puff-lit drops
 * KIT-W3a-r's on t-kit-w3a). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line and no other brick moves.
 *
 * [S] reference/design/3-1.md :31 (origin/t-design-31-32 98a419dd9): "a winding drop of 4 shelves, each 300-400 px, to the grotto floor
 * ... the long way down under the stars". This brick is the LONG one: a stone lip, ONE long walk-off drop past the glowworm curtains (the
 * dark's glowworms over its landing, gen2/dark.ts glowZone), onto a wide stone shelf. The design's 300-400 px is past the down tower's
 * sight (tower.ts TOWER.see 300: "the most a way DOWN may drop him before the landing"; rule 3, the engine's rule beats the table), so
 * it asks the longest drop in sight, 270-290 px. The drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo.
 * The landing 240 px+ wide (3-1.md :8: a walk-off lands 106-173 px past the rim; + Pokey + margin). Art: World 1's ground chunk in its
 * World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game, 0.48 Pokey tall of his 89.1 px),
 * as 3-1's other ground bricks. Declared widest 220 + 14 + 260 + 48 (Easy's pad) = 542 px, inside the tower's bar (w3.ts
 * W3_TOWER_WIDEST, 1026 of the 1140 storey); every piece 200 px+ (the bar's 120 floor). The whole drop dark (darkEnds 'glow', 3-1.md
 * :17-18). In 3-1's pool only (`feel` 3-1, `own`), so no other stage's roll moves. No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('a'), the rim over its 270-290 px drop: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigCurtainDrop31: SectionTemplate = {
  id: 'w3-31-sig-curtain-drop',
  name: '3-1: the long drop past the glowworm curtains',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [200, 220], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [240, 260], place: { kind: 'jump', after: 'a', dyPx: [270, 290], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'b', kind: 'ground' },
  exitDy: 280,
  // (the petal on the landing's far end, past where the walk-off sets him down)
  sockets: [...darkEnds('a', 'b', 'glow'), skyLip('a'), { id: 'petal', role: 'pickup', on: 'b', t: 0.8, dn: 34 }],
  mirrorable: false,
};

/** box s's curtain brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_CURTAIN: readonly SectionTemplate[] = [w3SigCurtainDrop31];
