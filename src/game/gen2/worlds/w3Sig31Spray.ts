/**
 * 3-1's SIGNATURE, falling brick 7 of 7: THE JUMP OUT THROUGH THE SPRAY (KIT-W3a box v; the lead's ruling 11-28: ENG-TIME's honest clock
 * (R-165.615) grows 3-1 by ~4-6 sections, all to the signature, so S lays 5-7 slots and never repeats a brick: three MORE, each a
 * DIFFERENT shape). Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one pool line.
 *
 * [S] reference/design/3-1.md beat 12 'Sg1_<' (origin/t-design-31-32 98a419dd9): "the long way down" to the shrine. The shape no other
 * 3-1 brick has: a SMALL soft step first (100-120 px) onto a narrow rim (140-160 px: where the spray falls past the wall), then a JUMP
 * OUT over a gap (48-64 px: out through the falling water, clear of the wall) and DOWN (230-250 px) onto a wide shelf. Small then big
 * with a jump out (the puff drop is big then small; the pool drop two walk-offs). No water is laid: water hurts Pokey, so a spray needs
 * its painted art and its zone first (CLAUDE.md polish rule; D40: the spray waits, this brick's shape does not). Every drop asked under
 * the down tower's sight (tower.ts TOWER.see 300); the drops are dyPx bands (R-165.612, landed t-eng-w3 c020ffa31): laid exactly as asked, never scaled by the roll's tempo. Art: World 1's ground chunk in its World 3 tint (style moss_stone; inventory w3.json 'landing/platforms
 * solid moss_stone', in game, 0.48 Pokey tall of his 89.1 px), as 3-1's other ground bricks. Declared widest 200 + 14 + 208 + 64 + 328
 * (Easy's pads) = 814 px, inside the tower's bar (w3.ts W3_TOWER_WIDEST, 1026 of the 1140 storey); every piece 140 px+ (the bar's 120
 * floor). The whole run dark (darkEnds 'glow', 3-1.md :17-18). In 3-1's pool only (`feel` 3-1, `own`). No stage, seed or x lives here.
 * The glowworm SKY's lip (3-1.md beat 9; box ah): skyLip('b'), the rim over its 230-250 px drop, its longest: a stop there wakes the whole roof (gen2/dark.ts).
 */
import { darkEnds, skyLip } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

export const w3SigSprayDrop31: SectionTemplate = {
  id: 'w3-31-sig-spray-drop',
  name: '3-1: a step to the rim, then jump out through the spray',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'ground',
  jobs: ['signature'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'bank', style: 'moss_stone', w: [180, 200], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', style: 'moss_stone', w: [140, 160], place: { kind: 'jump', after: 'a', dyPx: [100, 120], gapPx: [8, 14] }, landing: true },
    { key: 'c', shape: 'bank', style: 'moss_stone', w: [260, 280], place: { kind: 'jump', after: 'b', dyPx: [230, 250], gapPx: [48, 64] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ground' },
  exit: { piece: 'c', kind: 'ground' },
  exitDy: 350,
  // (the petal on the wide shelf, past where the jump out sets him down)
  sockets: [...darkEnds('a', 'c', 'glow'), skyLip('b'), { id: 'petal', role: 'pickup', on: 'c', t: 0.75, dn: 34 }],
  mirrorable: false,
};

/** box v's spray brick (kitLib31 joins it to 3-1's pool alone) */
export const W3_31_SIG_SPRAY: readonly SectionTemplate[] = [w3SigSprayDrop31];
