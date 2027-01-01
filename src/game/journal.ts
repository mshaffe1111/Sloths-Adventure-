/**
 * Words for the Jungle Journal: one card per creature the player can meet, as the game has it today (Matt, 2026-10-28: the cards
 * still showed the first enemies). Tips are 12 words or fewer, in the touch words Dot uses (tap, flick, slide).
 *
 * Three kinds of card:
 *   - predators: the engine's enemies, marked met by their type when one comes on screen (engine statSeen -> store.seen). The ids
 *     are the saved ones (badges.ts PREDATORS) and never change.
 *   - met on the road: whoever is no enemy of the engine's (the river king's guard, World 5's butler, and since 12-30 everybody a player would
 *     remember of the hand-made Worlds 3 to 9). Nothing marks them met, so a card opens once a stage that holds the creature has been cleared.
 *   - guardians: one per world, opened by beating its 10th stage.
 */
import { GUARDIANS, PREDATORS, type PredatorId } from './badges.ts';
import { cardMet, PREDATOR_ALSO_IN, ROAD_STAGES } from './journalMet.ts';

export interface PredatorEntry {
  id: PredatorId;
  name: string;
  tip: string;
  /** the first world it shows up in */
  first: number;
  /** stages where it is met without being one of the engine's enemies (the eagle that watches 1-7): cleared, it counts as met */
  alsoIn?: readonly string[];
}

export const PREDATOR_ENTRIES: Record<PredatorId, PredatorEntry> = {
  snake: { id: 'snake', name: 'Golden Eyelash Viper', tip: 'Rears up, sways, then strikes. Tap to punch it after.', first: 1 },
  boa: { id: 'boa', name: 'Boa Constrictor', tip: 'Senses warmth through its lips. A cool, still sloth seems like moss.', first: 1 },
  eagle: { id: 'eagle', name: 'Harpy Eagle', tip: 'Circles, then dives. Slide down to duck, or hide in a bush.', first: 1, alsoIn: PREDATOR_ALSO_IN.eagle },
  turtle: { id: 'turtle', name: 'Snapping Turtle', tip: "Can't hide in its shell, so it snaps. Kick right after!", first: 2 },
  ocelot: { id: 'ocelot', name: 'Ocelot', tip: 'Hunts the ground, never looks up. Stand still and it wanders off.', first: 3 },
  jaguar: { id: 'jaguar', name: 'Jaguar', tip: 'Flick up when it crouches to leap. Three hits beat it.', first: 10 },
  spider: { id: 'spider', name: 'Jumping Spider', tip: 'Crouches, then rushes. Tap to punch it first.', first: 5 },
  tayra: { id: 'tayra', name: 'Tayra', tip: 'Stands up to sniff, then dashes low. Flick up over it.', first: 10 },
  caiman: { id: 'caiman', name: 'Spectacled Caiman', tip: 'Lunges and snaps. Step back, then punch. Stomps just bounce off.', first: 10 },
  harpy: { id: 'harpy', name: 'Night Harpy', tip: 'Slides low, then stomps. Flick up twice, punch it while dizzy.', first: 10 }, // (Worlds 8 and 9 are laid by hand without her)
};

/** the predator cards in the order the journey meets them (every saved id, once) */
export const PREDATOR_ORDER: readonly PredatorId[] = [...PREDATORS].sort(
  (a, b) => PREDATOR_ENTRIES[a].first - PREDATOR_ENTRIES[b].first || PREDATORS.indexOf(a) - PREDATORS.indexOf(b),
);

export interface RoadEntry {
  /** its card picture (creatureArt.ts) and its key */
  id: string;
  name: string;
  tip: string;
  first: number;
  /** the stages that hold it: any one cleared opens the card */
  stages: readonly string[];
}

export const ROAD_ENTRIES: readonly RoadEntry[] = [
  { id: 'royal_guard', name: "River King's Guard", tip: 'Head-on he blocks. Flick sideways to kick, or hit from behind.', first: 2, stages: ROAD_STAGES.royal_guard },
  { id: 'glowworms', name: 'Glowworms', tip: 'Baby gnats that glow to catch supper. Stand still to see them.', first: 3, stages: ROAD_STAGES.glowworms },
  { id: 'capuchin', name: 'Capuchin Monkey', tip: 'Never hurts. Catch the thief, hide from lookouts, wait out guards.', first: 4, stages: ROAD_STAGES.capuchin },
  { id: 'butler', name: 'The Butler', tip: 'Offers sleepy cake. Tap to punch the tray, or flick up over.', first: 5, stages: ROAD_STAGES.butler },
  { id: 'seamstress', name: 'The Seamstress', tip: "Don't watch her knit. Slide on past before she looks up.", first: 5, stages: ROAD_STAGES.seamstress },
  { id: 'soldier', name: "Iron-Claw's Soldiers", tip: 'They march Meeca north. In camp they sleep: never wake them.', first: 5, stages: ROAD_STAGES.soldier },
  { id: 'pell', name: 'Lieutenant Pell', tip: "Iron-Claw's lieutenant. He found Meeca when she stopped to look.", first: 5, stages: ROAD_STAGES.pell },
  // (12-30, Matt: "make sure that we're adding things to the characters we encounter"; the words are W8-PITCH-1's)
  { id: 'giant_sloth', name: 'The Giant Sloth', tip: 'Slide along while it walks. Lift your thumb when it stops.', first: 3, stages: ROAD_STAGES.giant_sloth },
  { id: 'pangolin_mum', name: 'The Pangolin Mom', tip: 'Flick up over her roll. Then bring her baby down to her.', first: 3, stages: ROAD_STAGES.pangolin_mum },
  { id: 'polite_chairs', name: 'The Polite Chairs', tip: 'Slide back to face them, and they freeze. Never sit down.', first: 5, stages: ROAD_STAGES.polite_chairs },
  { id: 'cake_beetles', name: 'The Cake Beetles', tip: 'Fast asleep, and hard as a plate. Flick up and step across.', first: 5, stages: ROAD_STAGES.cake_beetles },
  { id: 'minute_sitters', name: 'The Just-a-Minute Crowd', tip: "They only sat down for a minute. Climb past them. Don't join.", first: 5, stages: ROAD_STAGES.minute_sitters },
  { id: 'otter_lookouts', name: 'The Otter Lookouts', tip: 'Lift your thumb while they look. Move when they turn away.', first: 6, stages: ROAD_STAGES.otter_lookouts },
  { id: 'somebody_hungry', name: 'Somebody Hungry', tip: 'Knock fruit in, or roll under a root and lift your thumb.', first: 6, stages: ROAD_STAGES.somebody_hungry },
  { id: 'yawning_manatee', name: 'The Manatee and Her Calf', tip: 'That gray rock is her back. Flick up and ride along.', first: 6, stages: ROAD_STAGES.yawning_manatee },
  { id: 'fishing_heron', name: 'The Fishing Heron', tip: 'Step on while her head is down. She swallows, up you go.', first: 6, stages: ROAD_STAGES.fishing_heron },
  { id: 'cross_crab', name: 'The Cross Crab', tip: 'Slide into the mud to dig. Somebody may be home.', first: 6, stages: ROAD_STAGES.cross_crab },
  { id: 'climbing_stones', name: 'The Climbing Stones', tip: 'Flick up onto one. Two eyes open where it comes out next.', first: 7, stages: ROAD_STAGES.climbing_stones },
  { id: 'sneezing_face', name: 'The Face That Sneezes', tip: 'Stand on its nose and lift your thumb. Wait for it.', first: 7, stages: ROAD_STAGES.sneezing_face },
  { id: 'stone_friends', name: 'The Ten Stone Friends', tip: 'The first one you sit down is your first step up.', first: 7, stages: ROAD_STAGES.stone_friends },
  { id: 'rolling_heads', name: 'The Rolling Heads', tip: 'Stay on top. Slide sideways, and it leans that way next.', first: 7, stages: ROAD_STAGES.rolling_heads },
  { id: 'stone_sentry', name: 'The Stone Sentry', tip: 'Tap to wake him. He walks where you walked, a moment late.', first: 7, stages: ROAD_STAGES.stone_sentry },
  { id: 'laughing_stone', name: 'The Stone That Laughs', tip: "Slide into it to push. You can't pull, so think first.", first: 7, stages: ROAD_STAGES.laughing_stone },
  { id: 'dream_tapir', name: 'The Dream Tapir', tip: 'It sleeps wherever you wake. Flick up onto its back.', first: 8, stages: ROAD_STAGES.dream_tapir },
  { id: 'night_catchers', name: 'The Catching Monkeys', tip: 'Hang on. Flick up when somebody holds out her hands.', first: 8, stages: ROAD_STAGES.night_catchers },
  { id: 'offended_moth', name: 'The Offended Moth', tip: 'Touch her and you hold on. Flick up to push off.', first: 8, stages: ROAD_STAGES.offended_moth },
  { id: 'the_dozer', name: 'The Dozer', tip: 'Land softly beside her. When she turns over, up you go.', first: 8, stages: ROAD_STAGES.the_dozer },
  { id: 'seven_sleepwalkers', name: 'The Seven Sleepwalkers', tip: 'Lift your thumb in their way, they turn. Hang, they cross.', first: 8, stages: ROAD_STAGES.seven_sleepwalkers },
  { id: 'the_pretender', name: 'The One Who Pretends', tip: 'She creeps out behind you. Turn around and walk at her.', first: 8, stages: ROAD_STAGES.the_pretender },
  { id: 'three_cubs', name: 'The Three Who Come', tip: 'Tap to call. They run to you, and so do the moths.', first: 8, stages: ROAD_STAGES.three_cubs },
  { id: 'belly_jaguars', name: 'The Belly-Up Jaguars', tip: 'Come down on a full belly. That one throws you highest.', first: 9, stages: ROAD_STAGES.belly_jaguars },
  { id: 'warm_ocelot', name: 'The Ocelot Who Likes It Warm', tip: "He's stuck in the hole. Stand on him, and he pops out.", first: 9, stages: ROAD_STAGES.warm_ocelot },
  { id: 'branch_with_knees', name: 'The Branch with Knees', tip: 'Tap to swing under it before an ember rolls by.', first: 9, stages: ROAD_STAGES.branch_with_knees },
  { id: 'lamp_thrower', name: 'The Lamp Thrower', tip: 'Flick up over a low coal. Slide down under a high one.', first: 9, stages: ROAD_STAGES.lamp_thrower },
  { id: 'hopping_boulder', name: 'The Hopping Boulder', tip: 'It hops after you. Flick up and land on top of it.', first: 9, stages: ROAD_STAGES.hopping_boulder },
  { id: 'hot_ocelots', name: 'The Ocelots of the Ash', tip: 'Stand still beside one. He takes the mud and falls asleep.', first: 9, stages: ROAD_STAGES.hot_ocelots },
  { id: 'worn_out_one', name: 'The Worn-Out Little One', tip: "Too tired to grab. Give his mother the mud. She'll bring it.", first: 9, stages: ROAD_STAGES.worn_out_one },
  { id: 'long_sleepers', name: 'The Long Sleepers', tip: 'Flick up and walk over them. They sigh, and sleep on.', first: 9, stages: ROAD_STAGES.long_sleepers },
  { id: 'smoke_one', name: 'The One Made of Smoke', tip: 'Missed a few times? Watch how it pulls, and do the same.', first: 9, stages: ROAD_STAGES.smoke_one },
  { id: 'light_behind', name: 'The Light Behind Him', tip: 'It goes where you went. Stop at a knot, and it waits.', first: 9, stages: ROAD_STAGES.light_behind },
  { id: 'hopping_sock', name: 'The Sock That Hops', tip: 'Take it along for the hot floor. It always hops back.', first: 9, stages: ROAD_STAGES.hopping_sock },
  // (1-1-2027: whoever still had none; the words are W8-PITCH-1's, read by the lead)
  { id: 'reed_little_ones', name: "The Little Ones in the Reeds", tip: "Tap the cage open. Walk slowly, and they all keep up.", first: 2, stages: ROAD_STAGES.reed_little_ones },
  { id: 'reed_heron', name: "The Heron in the Reeds", tip: "When she looks up, get everybody into the reeds.", first: 2, stages: ROAD_STAGES.reed_heron },
  { id: 'frog_line', name: "The Frogs Who Keep Step", tip: "They hop when the giant steps. Hop when they hop.", first: 3, stages: ROAD_STAGES.frog_line },
  { id: 'old_thorn', name: "The Old Thorn", tip: "Creep past. If both eyes open, run for a light.", first: 3, stages: ROAD_STAGES.old_thorn },
  { id: 'lonely_bat', name: "The Bat Who Wanted Company", tip: "Hang down beside it and lift your thumb.", first: 3, stages: ROAD_STAGES.lonely_bat },
  { id: 'cave_salamander', name: "The Salamander Who Glows", tip: "It can't see. Walk slowly, and it follows your footsteps.", first: 3, stages: ROAD_STAGES.cave_salamander },
  { id: 'collared_cub', name: "The Cub in the Collar", tip: "Don't fight him. Climb back up and sit beside him.", first: 3, stages: ROAD_STAGES.collared_cub },
  { id: 'patient_turtles', name: "The Patient Turtles", tip: "She holds you, then she shivers. Go before she sinks.", first: 6, stages: ROAD_STAGES.patient_turtles },
  { id: 'great_stone_bird', name: "The Great Stone Bird", tip: "At the top, flick up and hang on. She does the rest.", first: 7, stages: ROAD_STAGES.great_stone_bird },
  { id: 'seven_lights', name: "The Seven Lights", tip: "They nod off. Hop into a flower, and they're awake again.", first: 8, stages: ROAD_STAGES.seven_lights },
  { id: 'light_sleepers', name: "The Light Sleepers", tip: "Hop under them, and over they go. Roll them to bed.", first: 8, stages: ROAD_STAGES.light_sleepers },
  { id: 'door_moths', name: "The Moths as Big as Doors", tip: "They come to any voice. Call from a branch, then move.", first: 8, stages: ROAD_STAGES.door_moths },
];

export interface GuardianEntry {
  world: number;
  name: string;
  /** its full-body painted picture in creatureArt.ts (every guardian has one: the frame its fight draws) */
  art: string;
}

export const GUARDIAN_ENTRIES: GuardianEntry[] = GUARDIANS.map((name, i) => ({
  world: i + 1,
  name,
  art: `guardian_${i + 1}`,
}));

/** Thornbark of the secret hollow (S-1): his card is there once he is free, and nothing says a word of him before (never a tease) */
export const THORNBARK_ENTRY = { world: 7, name: 'Thornbark', art: 'thornbark', tip: 'The guardian nobody told you about.' } as const;

/** the few things the journal reads from a stage record */
interface Cleared {
  id: string;
  completed: boolean;
}

/** has the player met this predator? (seen on screen, or a stage that holds it in another way cleared) */
export const predatorMet = (id: PredatorId, seen: readonly string[], levels: readonly Cleared[]): boolean => cardMet(id, seen, levels);

/** has the player met this one on the road? (a stage that holds it cleared) */
export const roadMet = (e: RoadEntry, levels: readonly Cleared[], seen: readonly string[] = []): boolean => cardMet(e.id, seen, levels);
