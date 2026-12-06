/**
 * 3-1's SIGNATURE, falling brick 9 of 9: TWO STEPS DOWN THE LEDGE, THEN THE WIDE DARK LEAP (KIT-W3a box w; the lead's ruling 11-28 (a):
 * with ENG-TIME's honest clock (R-165.615) seed 6 asks the signature for 9 slots (Normal) / 10 (Easy) and S never repeats a brick: TWO
 * MORE, each a DIFFERENT shape from the seven). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line.
 *
 * [S] reference/design/3-1.md beat 12 'Sg1_<' (origin/t-design-31-32 98a419dd9): "the long way down" to the shrine. The shape no other
 * 3-1 brick has: two WALK-OFF steps down (60-80 px each, no jump: he just walks off, the patience of the signature), then the WIDEST
 * dark gap of 3-1's signature (104-120 px, past the 88-96 the thorn and root bricks ask) as a leap DOWN 160-180 px onto the far shelf.
 * Walk, walk, leap: every other signature brick is laid by jumps only. Every drop asked under the down tower's sight (tower.ts
 * TOWER.see 300); the drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo. The
 * leap's far shelf 220 px+ (3-1.md :11: 117 + Pokey + margin under a rim). The gap is PLAIN (moss below, no thorns).
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game,
 * 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks; named for its SHAPE (a ledge), not for art it does not wear (R-165.619
 * tracks the dressing). The toy (w3Sig31w.test.ts) measures the declared widest against w3.ts W3_TOWER_WIDEST (1026 of the 1140
 * storey) with Easy's pads; every piece 170 px+ (the bar's 120 floor). The whole run dark (darkEnds 'glow', 3-1.md :17-18). In 3-1's
 * pool only (`feel` 3-1, `own`), so no other stage's roll moves. No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('c'), the rim over its 160-180 px leap down: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigLedgeLeap31: SectionTemplate = {
  id: 'w3-31-sig-ledge-leap',
  name: '3-1: two steps down the ledge, then the wide dark leap',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [170, 190], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [170, 190], place: { kind: 'walk', after: 'a', dy: [60, 80] } },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [170, 190], place: { kind: 'walk', after: 'b', dy: [60, 80] } },
    { key: 'd', shape: 'bank', style: 'moss_stone', w: [220, 240], place: { kind: 'jump', after: 'c', dyPx: [160, 180], gapPx: [104, 120] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'd', kind: 'ground' },
  exitDy: 310,
  // (the petal on the far shelf, past the wide leap)
  sockets: [...darkEnds('a', 'd', 'glow'), skyLip('c'), { id: 'petal', role: 'pickup', on: 'd', t: 0.7, dn: 34 }],
  mirrorable: false,
};

/** box w's ledge-leap brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_LEDGE: readonly SectionTemplate[] = [w3SigLedgeLeap31];
