/**
 * 3-1's FIRST WAY DOWN (KIT-W3a box ac, the design check of TAIL-31-a's first look: beat 2 laid roots or a cap where the design asks
 * shelves). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line and no other brick moves.
 *
 * [D_] reference/design/3-1.md:24 beat 2 'D_' (soft): "Three shelves down a wall, 160-200 px each, every one soft; each landing lit only
 * when he stops above it" / "Stop, look, drop (x3)". Four stone shelves, three walk-off drops of 160-200 px (dyPx: laid exactly as asked,
 * never scaled by the roll's tempo, R-165.612), 8-14 px across, so a step off each rim lands on the next and there is nothing under the
 * way on to fall into (soft: 3-1.md :8, the fall is silent up to 200 px). Each landing 180-190 px (a walk-off lands ~100-117 px in: room
 * to stop and look before the next rim). One sleeping glowworm over every landing (darkEnds 'glow', 3-1.md :17-18): the stop at each rim
 * wakes the next. The rhythm the signature's fungus steps echo three times quicker (120-140 px, w3Sig31Fungus.ts).
 * Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms solid moss_stone', in game),
 * as 3-1's other ground bricks. Declared widest 190 + 3 x (14 + 190 + 48, Easy's pad) = 946 px, inside the tower's bar (w3.ts
 * W3_TOWER_WIDEST, 1026 of the 1140 storey). `jobs` ['descent'] and content 'ground': 3-1's letterless D_ is its only descent node
 * that takes ground (Dc1_ asks a climb). In 3-1's pool only (`feel` 3-1, `own`). No stage, seed or x lives here.
 */
import { darkEnds } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SoftShelves31: SectionTemplate = {
  id: 'w3-31-soft-shelves',
  name: '3-1: three soft drops down the wall',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  // (3, as the tower's other descent bricks: at 2 the descent node passed it over for the untyped w3-drops, boxac probe)
  difficulty: 3,
  content: 'ground',
  jobs: ['descent'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [180, 190], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [180, 190], place: { kind: 'jump', after: 'a', dyPx: [160, 200], gapPx: [8, 14] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [180, 190], place: { kind: 'jump', after: 'b', dyPx: [160, 200], gapPx: [8, 14] }, landing: true },
    { key: 'd', shape: 'bank', style: 'moss_stone', w: [180, 190], place: { kind: 'jump', after: 'c', dyPx: [160, 200], gapPx: [8, 14] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'd', kind: 'ground' },
  exitDy: 540,
  // (a petal on the middle shelf, between the second and third drops; the flag on the foot, where the rolled pass may stand it)
  sockets: [...darkEnds('a', 'd', 'glow'), { id: 'petal', role: 'pickup', on: 'c', t: 0.7, dn: 34 }, { id: 'flag', role: 'flag', on: 'd', t: 0.6 }],
  mirrorable: false,
};

/** box ac's beat-2 brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SOFT: readonly SectionTemplate[] = [w3SoftShelves31];
