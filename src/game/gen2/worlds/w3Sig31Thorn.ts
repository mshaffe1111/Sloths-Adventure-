/**
 * 3-1's SIGNATURE, falling brick 3 of 4: THE DROP PAST THE THORN SHELVES (KIT-W3a box t; the lead's ruling 11-28: beat 12 'Sg1_<:#dark'
 * asks FOUR falling 'g' slots every roll, each a DIFFERENT brick; the curtain and pool drops are box s's, w3Sig31Curtain.ts and
 * w3Sig31Pool.ts; this one and w3Sig31PuffLit.ts are box t's). Its own file, so 3-1's kit registers it with one pool line (w3.ts
 * W3_31_GROUND) and no other brick moves.
 *
 * [S] reference/design/3-1.md :31 (origin/t-design-31-32 98a419dd9): "a winding drop of 4 shelves ... to the grotto floor", past the
 * shaft's dark shelves, "2 of 7 dark shelves have thorns" (:30). The shape no other 3-1 brick has: a JUMP DOWN over a gap. A walk-off
 * from the lip a lands 106-117 px past its rim (3-1.md :8), inside the gap: the thorn shelf's place. So the way down is a jump OUT,
 * over the gap (88-96 px, under a single's 128-137 px from 70 px, reach.ts), onto the wide shelf b 180-200 px down, then a walk-off
 * drop (160-180 px, soft: 200 or less, 3-1.md :8) onto the last shelf c. The gap is PLAIN for now, as the test's and the combine's (the
 * lead's ruling 11-28, D40: a `hurt` place in a world with no hurtFloor throws the whole roll); `hurt: true` goes on it in the commit
 * that merges R-165.604 (a)'s landed hash, its thorn bed lit bright-rimmed once woken (3-1.md :35), Easy its moss.
 * The drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo.
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game,
 * 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks. Declared widest 230 + 96 + 240 + 48 + 14 + 220 + 48 (Easy's pads) =
 * 896 px, inside the tower's bar (w3.ts W3_TOWER_WIDEST, 1026 of the 1140 storey); every piece 200 px+ (the bar's 120 floor). The whole
 * drop dark (darkEnds 'glow', 3-1.md :17-18). In 3-1's pool only (`feel` 3-1, `own`). No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('a'), the rim over its 180-200 px drop: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigThornDrop31: SectionTemplate = {
  id: 'w3-31-sig-thorn-drop',
  name: '3-1: jump out past the thorn shelf, then drop',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [210, 230], place: { kind: 'start' } },
    // (the gap under this jump is the thorn shelf's place: plain until R-165.604 (a) lands, then `hurt: true`)
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [220, 240], place: { kind: 'jump', after: 'a', dyPx: [180, 200], gapPx: [88, 96] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [200, 220], place: { kind: 'jump', after: 'b', dyPx: [160, 180], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'c', kind: 'ground' },
  exitDy: 360,
  // (the petal on the jump's shelf, past where the jump sets him down)
  sockets: [...darkEnds('a', 'c', 'glow'), skyLip('a'), { id: 'petal', role: 'pickup', on: 'b', t: 0.7, dn: 34 }],
  mirrorable: false,
};

/** box t's thorn-shelf brick (w3.ts W3_31_GROUND joins it to 3-1's pool alone) */
export const W3_31_SIG_THORN: readonly SectionTemplate[] = [w3SigThornDrop31];
