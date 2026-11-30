/**
 * 3-1's PUFF SHELVES (KIT-W3a box q; the lead's ruling (B) on box n's table, 11-28: "a dark shelf with a spore puff", the '#dark@puff' ask).
 * Its own file, so 3-1's kit (w3.ts kitLib31) registers it with one line and no other World 3 brick moves.
 *
 * [W] beat 6 'Wf1>:#dark@puff', THE TWIST (reference/design/3-1.md :28, origin/t-design-31-32 98a419dd9): "Sleepy mushrooms at the back of
 * each shelf; each puff glows (warn + active, 3.2 s of 6.4) and lights the next landing" ... "Drops while a puff lights the landing". The
 * flown row (3-1.md :12, 'A drop on a puff's light'): puff shelves 160-320 px down, in view; a press that sees the landing lit lands in
 * light 38-42% of the cycle. So: a dark rim, then TWO walk-off drops (230-250 px each; under the tower's sight, TOWER.see 300),
 * each onto a branch shelf with its own spore puff (gen2/spore.ts sporeZoneOn, laid at pipeline.ts's zones loop). In the glowworms' dark
 * (darkEnds 'glow', the whole descent past the mouth, 3-1.md :17-18) the puff is its shelf's light (gen2/dark.ts glowZone: a landing in a
 * puff's patch takes the puff's clocked light, not a glowworm), so each drop is made on a puff's light: the twist on beat 1's stillness.
 *
 * The patch (`span` [0, 0.7] of each puff shelf): from the shelf's near end, so it holds where a walk-off lands on both settings (the
 * dark's own landing, gen2/dark.ts darkRims: 34-44 px into the shelf on Normal, 82-92 on Easy, whose 48 px landing pad widens the near
 * side; a landing outside the patch takes a glowworm, not the puff's light: spore.ts puffAt). The rim he waits at stands ABOVE the cloud:
 * each drop is 230 px+ and the cloud's box rises 220 px over its shelf (zones.ts SPORE_BOX), so a stop at the rim is out of it on Easy too,
 * where the pad reaches under the rim. The far 30% is clear: he walks out of the cloud to the next rim.
 * Widths (the down tower's bar, w3.ts W3_TOWER_WIDEST: 1026 px of the 1140 storey, Easy's pads counted): 220 + 20 + 280 + 20 + 260 + 2 x 48
 * = 896 declared at its widest. Every piece 200 px+ (the bar's 120 floor). Art: World 3's branch shelf (inventory w3.json 'w3#branch', in
 * game, 0.61 Pokey tall) as w3ShelfHops lays it; the mushroom and cloud are the spore zone's own (zones.ts, drawn by the engine).
 * In 3-1's pool only (`feel` 3-1, `own`), so no other stage's roll moves. No stage, seed or x lives here.
 */
import { darkEnds } from '../dark.ts';
import type { SectionTemplate } from '../types.ts';

/** the puff's patch on its shelf, as a share of the shelf (see above: from its near end over the landing; the far 30% clear) */
export const PUFF_SPAN_31: [number, number] = [0, 0.7];

export const w3PuffShelves31: SectionTemplate = {
  id: 'w3-31-puff-shelves',
  name: '3-1: drops onto the puff-lit shelves',
  feel: ['3-1'], own: true,
  archetypes: 'any',
  phases: ['sho', 'ten', 'ketsu'],
  difficulty: 4,
  content: 'floating',
  jobs: ['twist'],
  maxPerStage: 1,
  pieces: [
    { key: 'a', shape: 'branch', w: [200, 220], place: { kind: 'start' } },
    { key: 'b', shape: 'branch', w: [260, 280], place: { kind: 'jump', after: 'a', dyPx: [230, 250], gapPx: [10, 20] }, landing: true },
    { key: 'c', shape: 'branch', w: [240, 260], place: { kind: 'jump', after: 'b', dyPx: [230, 250], gapPx: [10, 20] }, landing: true },
  ],
  entry: { piece: 'a', kind: 'ledge' },
  exit: { piece: 'c', kind: 'ledge' },
  exitDy: 480,
  // (each puff on zones.ts SPORE's beat, 3-1's: 6.4 s, warn 1.0, active 2.2; its offset rolled per shelf, so the two glow out of step)
  zones: [{ kind: 'spore', on: 'b', span: PUFF_SPAN_31 }, { kind: 'spore', on: 'c', span: PUFF_SPAN_31 }],
  // (the flag on the first shelf, before the drops; the petal on the last shelf's clear far end, out of the cloud)
  // (3-1.teach.puff, Dot's line before the puffs (3-1.md beat 6, 'First appearances': "beat 6: Dot's line before it"), on W's own brick at
  //  its start, the teach on the beat it teaches (the lead's ruling 11-29 on KIT-W3a box aa, R-165.623): this brick is already 3-1's
  //  alone (`own`, kitLib31's pool only), so no copy is needed; w3Teach31.test holds it laid and said on every roll)
  sockets: [...darkEnds('a', 'c', 'glow'), { id: 'tip-puff', role: 'tip', on: 'a', t: 0.05, allow: ['3-1.teach.puff'] }, { id: 'flag', role: 'flag', on: 'a', t: 0.35 }, { id: 'petal', role: 'pickup', on: 'c', t: 0.88, dn: 34 }],
  mirrorable: false,
};

/** 3-1's puff bricks (kitLib31 joins them to 3-1's pool alone) */
export const W3_31_PUFF: readonly SectionTemplate[] = [w3PuffShelves31];
