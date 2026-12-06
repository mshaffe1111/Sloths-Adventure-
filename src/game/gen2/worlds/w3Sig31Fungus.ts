/**
 * 3-1's SIGNATURE, falling brick 5 of 7: THE FUNGUS STEPS (KIT-W3a box v; the lead's ruling 11-28: ENG-TIME's honest clock
 * (R-165.615) grows 3-1 by ~4-6 sections and every one goes to the signature (pipeline.ts growPlan), so S lays 5-7 slots, and S never
 * repeats a brick: three MORE, each a DIFFERENT shape). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line.
 *
 * [S] reference/design/3-1.md beat 12 'Sg1_<' (origin/t-design-31-32 98a419dd9): "the long way down" to the shrine. The shape no other
 * 3-1 brick has: THREE short soft drops in a row (120-140 px each; 3-1.md :8, flown: silent up to 200 px, a walk-off lands 106-117 px
 * past the rim), down four narrow shelves (160-180 px: the walk-off lands ~100 px in, room to stop and look before the next rim). The
 * stop-look-drop rhythm of beat 2, three times, quick (the curtain drop is one long fall, the pool drop two big ones, the thorn and puff
 * drops one big and one small). A true zig-zag (left, right, left) is not a piece layout (every piece is placed `after` the one before):
 * it is a staircase, named so. Every drop asked well under the down tower's sight (tower.ts TOWER.see 300); the drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo.
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game,
 * 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks. (The glowing fungus shelf, w1-fungus-shelf-big 'fungus_shelf', is in
 * the World 3 inventory but marked 'needs fix' (271x121, under 1.5x its play size): not used until it is fixed.) Declared widest
 * 180 + 14 + 228 + 14 + 228 + 14 + 228 (Easy's pads) = 906 px, inside the tower's bar (w3.ts W3_TOWER_WIDEST, 1026 of the 1140
 * storey); every piece 160 px+ (the bar's 120 floor). The whole run dark (darkEnds 'glow', 3-1.md :17-18). In 3-1's pool only
 * (`feel` 3-1, `own`), so no other stage's roll moves. No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('a'), the top of its three even 120-140 px steps: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigFungusSteps31: SectionTemplate = {
  id: 'w3-31-sig-fungus-steps',
  name: '3-1: three short drops down the fungus steps',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [160, 180], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [160, 180], place: { kind: 'jump', after: 'a', dyPx: [120, 140], gapPx: [8, 14] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [160, 180], place: { kind: 'jump', after: 'b', dyPx: [120, 140], gapPx: [8, 14] }, landing: true },
    { key: 'd', shape: 'bank', style: 'moss_stone', w: [160, 180], place: { kind: 'jump', after: 'c', dyPx: [120, 140], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'd', kind: 'ground' },
  exitDy: 390,
  // (the petal on the third shelf, between the last two drops)
  sockets: [...darkEnds('a', 'd', 'glow'), skyLip('a'), { id: 'petal', role: 'pickup', on: 'c', t: 0.7, dn: 34 }],
  mirrorable: false,
};

/** box v's fungus-steps brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_FUNGUS: readonly SectionTemplate[] = [w3SigFungusSteps31];
