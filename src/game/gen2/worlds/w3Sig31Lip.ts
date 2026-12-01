/**
 * 3-1's SIGNATURE, falling brick 8 of 9: THE HOP TO THE GLOWING LIP, THEN THE LONG FALL (KIT-W3a box w; the lead's ruling 11-28 (a):
 * with ENG-TIME's honest clock (R-165.615) seed 6 asks the signature for 9 slots (Normal) / 10 (Easy) and S never repeats a brick: TWO
 * MORE, each a DIFFERENT shape from the seven). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line.
 *
 * [S] reference/design/3-1.md beat 12 'Sg1_<' (origin/t-design-31-32 98a419dd9): "the long way down" to the shrine. The shape no other
 * 3-1 brick has: a soft drop (190-200 px, inside the design's 200 px soft drop, 3-1.md :11) onto a shelf, then a short hop UP (44-56 px,
 * the size of 3-1's own up-steps, w3.ts :498/:528) across a 56-72 px dark gap onto a lip, then the LONG fall off the lip (250-270 px).
 * Down, up, long down: the only signature brick that climbs before it falls (the seven only fall or go level). Every drop asked under
 * the down tower's sight (tower.ts TOWER.see 300); the drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo. Shelves 180 px+ under every rim (3-1.md :11: 117 + Pokey + margin).
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game,
 * 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks; named for its SHAPE (a lip), not for art it does not wear (R-165.619
 * tracks the dressing). Declared widest 170 + 14 + 238 + 72 + 208 + 14 + 268 (Easy's pads on the three landings) = 984 px, inside the
 * tower's bar (w3.ts W3_TOWER_WIDEST, 1026 of the 1140 storey; the toy w3Sig31w.test.ts measures it); every piece 140 px+ (the bar's
 * 120 floor); the two shelves under a rim (b, d) 180 px+, the lip (c, reached by the hop up, under no rim) 140-160.
 * The whole run dark (darkEnds 'glow', 3-1.md :17-18). In 3-1's pool only (`feel` 3-1, `own`), so no other stage's roll moves. No
 * stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('c'), the glowing lip over its 250-270 px fall: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigLipFall31: SectionTemplate = {
  id: 'w3-31-sig-lip-fall',
  name: '3-1: hop up to the glowing lip, then the long fall',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [150, 170], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [180, 190], place: { kind: 'jump', after: 'a', dyPx: [190, 200], gapPx: [8, 14] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [140, 160], place: { kind: 'jump', after: 'b', dyPx: [-56, -44], gapPx: [56, 72] }, landing: true },
    { key: 'd', shape: 'bank', style: 'moss_stone', w: [200, 220], place: { kind: 'jump', after: 'c', dyPx: [250, 270], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'd', kind: 'ground' },
  exitDy: 405,
  // (the petal on the lip: the hop up is the reward's way)
  sockets: [...darkEnds('a', 'd', 'glow'), skyLip('c'), { id: 'petal', role: 'pickup', on: 'c', t: 0.6, dn: 34 }],
  mirrorable: false,
};

/** box w's lip-fall brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_LIP: readonly SectionTemplate[] = [w3SigLipFall31];
