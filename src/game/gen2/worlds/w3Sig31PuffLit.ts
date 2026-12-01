/**
 * 3-1's SIGNATURE, falling brick 4 of 4: THE DROP LIT BY A PUFF (KIT-W3a box t; the lead's ruling 11-28: beat 12 'Sg1_<:#dark' asks
 * FOUR falling 'g' slots every roll, each a DIFFERENT brick; the curtain and pool drops are box s's; this one and w3Sig31Thorn.ts are box
 * t's). Its own file, so 3-1's kit registers it with one pool line (w3.ts W3_31_GROUND) and no other brick moves.
 *
 * [S] reference/design/3-1.md :31 (origin/t-design-31-32 98a419dd9): "a winding drop of 4 shelves ... to the grotto floor"; the light
 * "only from glowworms, fungus caps and the puffs" (:17-18); "a drop on a puff's light": puff shelves 160-320 px down (:12). The shape
 * no other 3-1 brick has: the BIG drop first, onto a wide puff shelf, then a small step down off its far end. The lip a is where he
 * waits; the drop (240-260 px) lands on b, whose spore zone (gen2/spore.ts sporeZoneOn, laid at pipeline.ts:3074; 3-1's clock w3.ts
 * PUFF, 6.4 s, warn 1.0, active 2.2) covers b's near 70% (span [0, 0.7], as the combine's: a landing inside the patch takes the puff's
 * clocked light, gen2/dark.ts), the far 30% clear for the walk out. The drop is 240 px or more because the cloud's box rises 220 px over
 * its bank (zones.ts SPORE_BOX): the rim he waits at stands above the cloud, never in it. Then a soft walk-off (100-120 px) off b's clear
 * far end onto c. The drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo.
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game,
 * 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks. Declared widest 220 + 14 + 280 + 48 + 14 + 220 + 48 (Easy's pads) =
 * 844 px, inside the tower's bar (w3.ts W3_TOWER_WIDEST, 1026 of the 1140 storey); every piece 200 px+ (the bar's 120 floor). The whole
 * drop dark (darkEnds 'glow'). In 3-1's pool only (`feel` 3-1, `own`). No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('a'), the rim over its 240-260 px drop: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

/** the puff patch on the lit shelf b, as a share of it: from b's near end over where the walk-off lands, the far 30% clear */
export const SIG_PUFF_SPAN_31: [number, number] = [0, 0.7];

export const w3SigPuffDrop31: SectionTemplate = {
  id: 'w3-31-sig-puff-drop',
  name: '3-1: the long drop on a puff\'s light, then a step down',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [200, 220], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [260, 280], place: { kind: 'jump', after: 'a', dyPx: [240, 260], gapPx: [8, 14] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [200, 220], place: { kind: 'jump', after: 'b', dyPx: [100, 120], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'c', kind: 'ground' },
  exitDy: 360,
  // (the puff on b, on 3-1's PUFF clock; its patch from b's near end, the far 30% clear)
  zones: [{ kind: 'spore', on: 'b', span: SIG_PUFF_SPAN_31 }],
  // (the petal on the last shelf, past the cloud)
  sockets: [...darkEnds('a', 'c', 'glow'), skyLip('a'), { id: 'petal', role: 'pickup', on: 'c', t: 0.6, dn: 34 }],
  mirrorable: false,
};

/** box t's puff-lit brick (w3.ts W3_31_GROUND joins it to 3-1's pool alone) */
export const W3_31_SIG_PUFF: readonly SectionTemplate[] = [w3SigPuffDrop31];
