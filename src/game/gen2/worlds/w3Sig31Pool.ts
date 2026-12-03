/**
 * 3-1's SIGNATURE, falling brick 2 of 4: THE POOL DROP (KIT-W3a box s; the lead's ruling 11-28: beat 12 'Sg1_<:#dark' asks FOUR falling
 * 'g' slots every roll, each a DIFFERENT brick; this one and w3Sig31Curtain.ts are box s's, the thorn-shelf and puff-lit drops
 * KIT-W3a-r's on t-kit-w3a). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line and no other brick moves.
 *
 * [S] reference/design/3-1.md :31-32 (origin/t-design-31-32 98a419dd9): the winding drop's LAST steps "to the grotto floor", and :32 the
 * exit, "the shrine by the glowing pool". A DIFFERENT shape from the curtain drop's one long fall: a stone lip, a middle drop (200-220 px)
 * onto a narrow ledge, then the last drop (240-260 px) onto the wide grotto floor (320 px+, room to land and walk on to the shrine).
 * Both drops inside the down tower's sight (tower.ts TOWER.see 300), asked under it; the drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo. Every landing 200 px+ (3-1.md :8). Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json
 * 'landing/platforms solid moss_stone', in game, 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks. The pool itself is the
 * exit's (E), not this brick's. Declared widest 210 + 14 + 220 + 48 + 14 + 340 + 48 = 894 px, inside the tower's bar (w3.ts
 * W3_TOWER_WIDEST, 1026 of the 1140 storey); every piece 190 px+ (the bar's 120 floor). The whole run dark (darkEnds 'glow', 3-1.md
 * :17-18). In 3-1's pool only (`feel` 3-1, `own`), so no other stage's roll moves. No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('b'), the rim over its 240-260 px drop, its longest: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigPoolDrop31: SectionTemplate = {
  id: 'w3-31-sig-pool-drop',
  name: '3-1: the last drops to the grotto floor',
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
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [320, 340], place: { kind: 'jump', after: 'b', dyPx: [240, 260], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'c', kind: 'ground' },
  exitDy: 460,
  // (the petal on the grotto floor's far half, out past both landings)
  sockets: [...darkEnds('a', 'c', 'glow'), skyLip('b'), { id: 'petal', role: 'pickup', on: 'c', t: 0.75, dn: 34 }],
  mirrorable: false,
};

/** box s's pool brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_POOL: readonly SectionTemplate[] = [w3SigPoolDrop31];
