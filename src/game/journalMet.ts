/**
 * journalMet — when a journal card counts as met, shared by the journal (journal.ts, the Trophy Room) and the Naturalist medal
 * (badges.ts), so the medal is for exactly the cards the journal shows met. It sits apart because journal.ts imports badges.ts.
 *
 * A predator is met when it has come on screen (the stage's `seen`, kept in the medal store), or when a stage that holds it in
 * another way is cleared (the eagle's shadow in 1-7). Those met on the road (the River King's guard, the glowworms, the capuchins, and since
 * 12-30 whoever lives in the hand-made Worlds 3 to 9; the eaglets' card retired with the last stage that laid them, REL-48
 * 12-19) are stage actors, not foes the engine counts as seen: each is met
 * when a stage that holds it is cleared, and from then on it is kept in `seen` too (badges.ts recordStage).
 */

/** the stages each road card is met in: ALL of them, as they are built (journalMet.test.ts reads the built stages: one that holds somebody with a card and is not named here is red, and so is one named here that does not hold them) */
export const ROAD_STAGES = {
  royal_guard: ['2-9'],
  glowworms: ['3-1', '3-2', '3-3', '3-4', '3-5', '3-6', '3-7'],
  capuchin: ['4-8'],
  butler: ['5-M', '5-6', '5-9'],
  seamstress: ['5-4'],
  soldier: ['5-M', '5-7'],
  pell: ['5-M'],
  giant_sloth: ['3-3'],
  pangolin_mum: ['3-9'],
  polite_chairs: ['5-2', '5-8', '5-9'],
  cake_beetles: ['5-3'],
  minute_sitters: ['5-7'],
  otter_lookouts: ['6-1', '6-3', '6-5', '6-9'],
  somebody_hungry: ['6-2', '6-6', '6-9'],
  yawning_manatee: ['6-3', '6-9'],
  fishing_heron: ['6-3', '6-9'],
  cross_crab: ['6-4', '6-9'],
  climbing_stones: ['7-2'],
  sneezing_face: ['7-2'],
  stone_friends: ['7-3'],
  rolling_heads: ['7-4'],
  stone_sentry: ['7-5', '7-8', '7-9', '7-10'],
  laughing_stone: ['7-7'],
  dream_tapir: ['8-2'],
  night_catchers: ['8-3'],
  offended_moth: ['8-5'],
  the_dozer: ['8-6'],
  seven_sleepwalkers: ['8-7'],
  the_pretender: ['8-8'],
  three_cubs: ['8-9'],
  belly_jaguars: ['9-1'],
  warm_ocelot: ['9-2'],
  branch_with_knees: ['9-3'],
  lamp_thrower: ['9-4'],
  hopping_boulder: ['9-5'],
  hot_ocelots: ['9-6'],
  worn_out_one: ['9-6'],
  long_sleepers: ['9-7'],
  smoke_one: ['9-7'],
  light_behind: ['9-8'],
  hopping_sock: ['9-9'],
  // (1-1-2027, W8-PITCH-1: whoever still had no card)
  reed_little_ones: ['2-3'],
  reed_heron: ['2-3'],
  frog_line: ['3-3'],
  old_thorn: ['3-5'],
  lonely_bat: ['3-9'],
  cave_salamander: ['3-9'],
  collared_cub: ['3-9'],
  patient_turtles: ['6-3', '6-9'],
  great_stone_bird: ['7-2'],
  seven_lights: ['8-4'],
  light_sleepers: ['8-8'],
  door_moths: ['8-9'],
} as const satisfies Record<string, readonly string[]>;
export type RoadId = keyof typeof ROAD_STAGES;
export const ROAD_IDS = Object.keys(ROAD_STAGES) as RoadId[];

/** stages that count a predator met without it being counted on screen */
export const PREDATOR_ALSO_IN: Partial<Record<string, readonly string[]>> = { eagle: ['1-7'] };

/**
 * the predators no stage lays and no guardian calls in any more (journalMet.test.ts holds this list to the built stages). Whoever has met one keeps the card; nobody else is shown a card that cannot be opened, and the
 * Naturalist medal does not ask for it
 */
export const GONE: readonly string[] = ['spider']; // (spiders came only in the old fight of 5-10, which went with 0.10.32)

interface Cleared {
  id: string;
  completed: boolean;
}
const clearedAny = (levels: readonly Cleared[], stages: readonly string[]) => levels.some((l) => l.completed && stages.includes(l.id));

/** has the player met this journal card (a predator's id or a road card's id)? */
export function cardMet(id: string, seen: readonly string[], levels: readonly Cleared[]): boolean {
  if (seen.includes(id)) return true;
  const stages = (ROAD_STAGES as Record<string, readonly string[]>)[id] ?? PREDATOR_ALSO_IN[id];
  return !!stages && clearedAny(levels, stages);
}

/** the road cards a cleared stage meets (recordStage keeps them in `seen`) */
export const roadCardsIn = (stageId: string): RoadId[] => ROAD_IDS.filter((r) => (ROAD_STAGES[r] as readonly string[]).includes(stageId));
