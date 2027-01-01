/**
 * The Jungle Journal's card pictures: for each creature, which sheet and which frame of the art the game draws today.
 * `npx tsx tools/art/journal/frames.mts [--all]` prints the crops as JSON for pack.py (with --all: every frame of each picked
 * sequence, for choosing by eye). The picks live in PICKS below.
 */
import { GOLDSNAKE_ANIM, GOLDSNAKE_SEQ } from '../../../src/game/goldsnakeAnimData.ts';
import { TAYRA_FRAMES } from '../../../src/game/tayraAtlasData.ts';
import { OCELOT_ANIM, OCELOT_SEQ } from '../../../src/game/ocelotAnimData.ts';
import { JAGUAR_ANIM, JAGUAR_SEQ } from '../../../src/game/jaguarAnimData.ts';
import { BOA_ANIM, BOA_SEQ } from '../../../src/game/boaAnimData.ts';
import { EAGLE_ANIM, EAGLE_SEQ } from '../../../src/game/eagleAnimData.ts';
import { SPIDER_ANIM, SPIDER_SEQ } from '../../../src/game/spiderAnimData.ts';
import { CAIMAN_FRAMES } from '../../../src/game/caimanAtlasData.ts';
import { TURTLE_ANIM, TURTLE_SEQ } from '../../../src/game/turtleAnimData.ts';
import { HARPY_FRAMES } from '../../../src/game/harpyAtlasData.ts';
import { GUARD_ANIM, GUARD_SEQ } from '../../../src/game/guardAnimData.ts';
import { W4_FRAMES } from '../../../src/game/w4PropsData.ts';
import { BUTLER_FRAMES } from '../../../src/game/butlerAtlasData.ts';
import { SEAMSTRESS_FRAMES } from '../../../src/game/seamstressAtlasData.ts';
import { PELL_ANIM, PELL_SEQ } from '../../../src/game/pellAnimData.ts';
import { SOLDIER_ANIM, SOLDIER_SEQ } from '../../../src/game/soldierAnimData.ts';
import { VENOM_SMALL } from '../../../src/game/venomSmallSheet.ts';
import { CROCUS_SMALL } from '../../../src/game/crocusSmall.ts';
import { CAT_SMALL } from '../../../src/game/catSmall.ts';
import { EAGLE_SMALL } from '../../../src/game/whosHigherSmall.ts';
import { QUEEN_SMALL } from '../../../src/game/queenSmall.ts';
import { REAVER_SMALL } from '../../../src/game/reaverSmall.ts';
import { MONARCH_SMALL } from '../../../src/game/monarchSmall.ts';
import { DRAKE_SMALL } from '../../../src/game/drakeSmall.ts';
import { CELS } from '../../../src/game/storyCelData.ts';
import { W3_FRAMES } from '../../../src/game/w3PropsData.ts';
import { NEIGHBOUR_FRAMES } from '../../../src/game/neighboursAtlasData.ts';
import { imageSize } from './size.mts';
import DOZER from '../../../src/assets/w8/dozer.json' with { type: 'json' };

type R = { x: number; y: number; w: number; h: number };
type Frames = Record<string, R>;
type Seqs = Record<string, readonly string[]>;
/** a sheet (under src/assets), its frames, its sequences (clip sheets), the frame picked (or [sequence, 0..1]), and whether to mirror it */
interface Pick { sheet: string; frames: Frames; seqs?: Seqs; pick: string | [string, number]; flip?: boolean; /** the studio drew it larger than its paint is: the paint's own size, as a share of the drawing's (the card then never pulls it past that) */ own?: number }

const E = (n: string) => `enemies/${n}`;
/** a file that is one picture */
const whole = (sheet: string): Pick => ({ sheet, frames: { all: { x: 0, y: 0, ...imageSize(`src/assets/${sheet}`) } }, pick: 'all' });
/** drawn by the studio (tools/art/journal/studio.mjs) */
const DRAWN = ['polite_chairs', 'cake_beetles', 'minute_sitters', 'somebody_hungry', 'fishing_heron', 'climbing_stones', 'sneezing_face', 'stone_sentry', 'laughing_stone', 'rolling_heads', 'dream_tapir', 'night_catchers', 'offended_moth', 'seven_sleepwalkers', 'the_pretender', 'three_cubs', 'belly_jaguars', 'branch_with_knees', 'lamp_thrower', 'light_behind', 'stone_friends', 'warm_ocelot', 'hopping_boulder', 'hot_ocelots', 'worn_out_one', 'long_sleepers', 'smoke_one', 'hopping_sock'] as const;
const MET = ['pokey', 'meeca', 'dot', 'squirrels', 'gruntlewick', 'mailman', 'grandma', 'flicker', 'snail', 'quiet_statue', 'grandfather', 'reed_little_ones', 'reed_heron', 'frog_line', 'old_thorn', 'lonely_bat', 'cave_salamander', 'collared_cub', 'patient_turtles', 'great_stone_bird', 'seven_lights', 'light_sleepers', 'door_moths'] as const;
export const PICKS: Record<string, Pick> = {
  // the predators (ids as the engine marks them met: badges.ts PREDATORS)
  snake: { sheet: E('goldsnake-anim.webp'), frames: GOLDSNAKE_ANIM, seqs: GOLDSNAKE_SEQ, pick: ['rear', 0.5] },
  tayra: { sheet: E('tayra-atlas.webp'), frames: TAYRA_FRAMES, pick: 'walk_1' },
  ocelot: { sheet: E('ocelot-anim.webp'), frames: OCELOT_ANIM, seqs: OCELOT_SEQ, pick: ['walk', 0.3] },
  jaguar: { sheet: E('jaguar-anim.webp'), frames: JAGUAR_ANIM, seqs: JAGUAR_SEQ, pick: ['walk', 0.3] },
  boa: { sheet: E('boa-anim.webp'), frames: BOA_ANIM, seqs: BOA_SEQ, pick: ['coil', 0.5] },
  eagle: { sheet: E('eagle-anim.webp'), frames: EAGLE_ANIM, seqs: EAGLE_SEQ, pick: ['fly', 0.5] },
  spider: { sheet: E('spider-anim.webp'), frames: SPIDER_ANIM, seqs: SPIDER_SEQ, pick: ['idle', 0.3] },
  caiman: { sheet: E('caiman-atlas.webp'), frames: CAIMAN_FRAMES, pick: 'alert' },
  turtle: { sheet: E('turtle-anim.webp'), frames: TURTLE_ANIM, seqs: TURTLE_SEQ, pick: ['walk', 0.3] },
  harpy: { sheet: E('harpy-atlas.webp'), frames: HARPY_FRAMES, pick: 'tense' },
  // met on the road (the stage pieces that are not the engine's enemies)
  royal_guard: { sheet: E('guard-anim.webp'), frames: GUARD_ANIM, seqs: GUARD_SEQ, pick: ['tell', 0.5] },
  glowworms: { sheet: 'props/w3-props.webp', frames: W3_FRAMES as unknown as Frames, pick: 'glowHang1' },
  capuchin: { sheet: 'props/w4-props.webp', frames: W4_FRAMES as unknown as Frames, pick: 'capWalk' },
  butler: { sheet: E('butler-poses.webp'), frames: BUTLER_FRAMES, pick: 'idle' },
  seamstress: { sheet: E('seamstress-poses.webp'), frames: SEAMSTRESS_FRAMES, pick: 'idle' },
  pell: { sheet: E('pell-anim.webp'), frames: PELL_ANIM, seqs: PELL_SEQ, pick: ['idle', 0.3] },
  soldier: { sheet: E('soldier-anim.webp'), frames: SOLDIER_ANIM, seqs: SOLDIER_SEQ, pick: ['idle_a', 0.3] },
  // (Worlds 3 to 9, 12-30: whoever is one picture in the game; the others the game puts together from parts, so the studio draws them with the game's own drawing: studio.ts)
  giant_sloth: whole('w3-33/giant-lie.webp'),
  pangolin_mum: whole('w3-39/mum-stand.webp'),
  yawning_manatee: { sheet: 'w6/neighbours.webp', frames: NEIGHBOUR_FRAMES as unknown as Frames, pick: 'manatee-wide' },
  otter_lookouts: { sheet: 'w6/basket-otters.webp', frames: { looks: { x: 256, y: 0, w: 256, h: 256 } }, pick: 'looks' },
  cross_crab: { sheet: 'w6/mud-crab.webp', frames: { snaps: { x: 176 * 8, y: 0, w: 176, h: 150 } }, pick: 'snaps' },
  the_dozer: { sheet: 'w8/dozer.webp', frames: { asleep: { x: DOZER.asleep[0], y: DOZER.asleep[1], w: DOZER.asleep[2], h: DOZER.asleep[3] } }, pick: 'asleep' },
  ...Object.fromEntries(DRAWN.map((id) => [id, whole(`../../tools/art/journal/drawn/${id}.png`)])),
  cake_beetles: { ...whole('../../tools/art/journal/drawn/cake_beetles.png'), own: 119 / 360 }, // (puzzleAtlasData.ts b15)
  somebody_hungry: { ...whole('../../tools/art/journal/drawn/somebody_hungry.png'), own: 2 / 3 }, // (theVArt.ts: made at 2 px a game px, drawn here at 3)
  hopping_sock: { ...whole('../../tools/art/journal/drawn/hopping_sock.png'), own: 0.75 }, // (hoardPaintData.ts: 2.25 dots a game px, drawn here at 3)
  // THE PEOPLE and 12 creatures more (1-1, W8-PITCH-1's who.json; the studio draws them: studio.ts)
  ...Object.fromEntries(MET.map((id) => [id, whole(`../../tools/art/journal/drawn/${id}.png`)])),
  flicker: { ...whole('../../tools/art/journal/drawn/flicker.png'), own: (139 * 1.25) / 417 }, // (flicker-anim.webp: 139 px wide; no larger paint of him)
  // the guardians, by world, as the fights draw them (bossArt.ts PAINTED)
  // (Venom Fang on his coils as the story shows him: venomSmall.ts)
  guardian_1: { sheet: E('venom-small.webp'), frames: VENOM_SMALL, pick: 'calm' },
  // (as the story shows him: crocusSmall.ts)
  guardian_2: { sheet: 'w2-ferry/crocus-small.webp', frames: { calm: { x: CROCUS_SMALL.calm.x, y: CROCUS_SMALL.calm.y, w: CROCUS_SMALL.calm.w, h: CROCUS_SMALL.calm.h } }, pick: 'calm' },
  // (the cat of 3-10 as he sits: catSmall.ts)
  guardian_3: { sheet: 'w3-310/cat-small.webp', frames: { sits: { x: CAT_SMALL.sits.x, y: CAT_SMALL.sits.y, w: CAT_SMALL.sits.w, h: CAT_SMALL.sits.h } }, pick: 'sits' },
  // (the eagle of 4-10 on her wings: whosHigherSmall.ts)
  guardian_4: { sheet: 'w4-410/her-small.webp', frames: { flies: { x: EAGLE_SMALL.flies.x, y: EAGLE_SMALL.flies.y, w: EAGLE_SMALL.flies.w, h: EAGLE_SMALL.flies.h } }, pick: 'flies' },
  // (the hostess of 5-10 as the story shows her: queenSmall.ts)
  guardian_5: { sheet: 'w5-510/queen-small.webp', frames: { calm: { x: QUEEN_SMALL.calm.x, y: QUEEN_SMALL.calm.y, w: QUEEN_SMALL.calm.w, h: QUEEN_SMALL.calm.h } }, pick: 'calm' },
  // (the Marsh Reaver of 6-10, whole, his spear beside him: reaverSmall.ts)
  guardian_6: { sheet: 'w6/reaver-small.webp', frames: { stands: { x: REAVER_SMALL.stands.x, y: REAVER_SMALL.stands.y, w: REAVER_SMALL.stands.w, h: REAVER_SMALL.stands.h } }, pick: 'stands' },
  // (the Golem as he sits in 7-10: golemSmall.ts)
  guardian_7: { sheet: 'w7/golem-small.webp', frames: { sits: { x: 0, y: 0, w: 742, h: 734 } }, pick: 'sits' },
  // (the Monarch of 8-10: monarchSmall.ts)
  guardian_8: { sheet: 'w8/monarch-small.webp', frames: { her: { x: 0, y: 0, w: MONARCH_SMALL.her.w, h: MONARCH_SMALL.her.h } }, pick: 'her' },
  // (the Drake of 9-10 as he sits: drakeSmall.ts)
  guardian_9: { sheet: 'story/drake/drake-sit.webp', frames: { sits: { x: 0, y: 0, w: DRAKE_SMALL.sits.w, h: DRAKE_SMALL.sits.h } }, pick: 'sits' },
  // (the General as the story and the ending have him, in his green coat; the old fight's frame stood here, club and feet cut off, with the white of its paper left between his legs)
  guardian_10: { sheet: 'characters/cels-3.webp', frames: { idle: { x: CELS['gn.card_idle'].x, y: CELS['gn.card_idle'].y, w: CELS['gn.card_idle'].w, h: CELS['gn.card_idle'].h } }, pick: 'idle' },
  // (Thornbark of S-1, free: the picture on his crest, crests.ts)
  thornbark: { sheet: 'bosses/thornbark-free.webp', frames: { sits: { x: 0, y: 0, w: 516, h: 520 } }, pick: 'sits' },
};

const nameOf = (p: Pick): string => {
  if (typeof p.pick === 'string') return p.pick;
  const [s, t] = p.pick;
  const f = p.seqs![s];
  return f[Math.max(0, Math.min(f.length - 1, Math.floor(t * f.length)))];
};

const all = process.argv.includes('--all');
const out: Array<{ id: string; sheet: string; frame: string; rect: R; flip: boolean; own?: number }> = [];
for (const [id, p] of Object.entries(PICKS)) {
  if (all) {
    const names = typeof p.pick === 'string' ? Object.keys(p.frames) : Object.values(p.seqs!).map((s) => s[Math.floor(s.length / 2)]);
    for (const n of names) out.push({ id, sheet: p.sheet, frame: n, rect: p.frames[n], flip: !!p.flip });
  } else {
    const n = nameOf(p);
    const r = p.frames[n];
    if (!r) throw new Error(`${id}: no frame ${n}`);
    out.push({ id, sheet: p.sheet, frame: n, rect: { x: r.x, y: r.y, w: r.w, h: r.h }, flip: !!p.flip, own: p.own });
  }
}
console.log(JSON.stringify(out));
