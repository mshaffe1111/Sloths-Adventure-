// journalCast: THE BOOK KEEPS UP WITH THE GAME (Matt, 12-30: "make sure that we're adding things to the characters we encounter and other things"). Every stage is built, and what stands in its data is held against the
// cards, both ways: somebody in a stage and no card for them is red, and so is a card that names a stage without them. A row of stage data nobody has sorted yet (a new piece) is red too, until it is said here whether
// somebody lives in it. So the next world's animals cannot slip by in silence, as three worlds' did.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PREDATORS, JOURNAL_CARDS } from './badges.ts';
import { ROAD_IDS, ROAD_STAGES, type RoadId } from './journalMet.ts';
import { PAGES } from './movesJournal.ts';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';

type Row = Record<string, unknown> & { [k: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
const LEVELS = generateAllLevels();
const BUILT = new Map<string, Row>(LEVELS.map((l) => [l.id, generateStage({ ...l, unlocked: true }, 'normal') as unknown as Row]));
const full = (v: unknown): boolean => v !== undefined && v !== null && v !== false && !(Array.isArray(v) && v.length === 0);
const some = (v: any, q: (r: any) => boolean): boolean => Array.isArray(v) && v.some(q); // eslint-disable-line @typescript-eslint/no-explicit-any
const back = (who: string) => (s: Row) => some(s.neighbours?.rows, (r) => r.row.who === who);

const wants = (who: string) => (s: Row) => some(s.friends, (f) => some(f.pieces, (q) => q.on === `want:${who}`));

/** each card met on the road: how a stage's data holds them */
const HOLDS: Record<RoadId, (s: Row) => boolean> = {
  royal_guard: (s) => !!s.proto?.court29,
  glowworms: (s) => full(s.threads) || some(s.zones, (z) => z.kind === 'dark' && z.mote !== 'night' && some(z.lights, (q) => q.id !== undefined)),
  capuchin: (s) => full(s.proto?.w4?.monkeys),
  butler: (s) => !!s.proto?.meeca || full(s.proto?.w5?.rude?.pourers),
  seamstress: (s) => some(s.proto?.w5?.figures, (q) => q.name === 'seamstress'),
  soldier: (s) => !!s.proto?.meeca || full(s.proto?.w5?.rude?.sleepers),
  pell: (s) => !!s.proto?.meeca,
  giant_sloth: (s) => full(s.walkers),
  pangolin_mum: (s) => some(s.enemies, (e) => e.type === 'pangolinMum'),
  polite_chairs: (s) => full(s.proto?.w5?.followers),
  cake_beetles: (s) => full(s.proto?.w5?.feast?.beetles),
  minute_sitters: (s) => full(s.proto?.w5?.rude?.sleepers),
  otter_lookouts: (s) => full(s.sitters) || some(s.ringsUp, (r) => r.up === 'otter' || r.up === 'spear'),
  somebody_hungry: (s) => full(s.theV),
  yawning_manatee: back('manatee'),
  fishing_heron: back('heron'),
  cross_crab: (s) => some(s.softMud, (r) => r.holds === 'crab'),
  climbing_stones: (s) => full(s.climbStones),
  sneezing_face: (s) => full(s.noses),
  stone_friends: (s) => full(s.chairWalls),
  rolling_heads: (s) => full(s.heads),
  stone_sentry: (s) => full(s.sentries) || full(s.ways) || full(s.golemHalls) || full(s.fight),
  laughing_stone: (s) => full(s.rollers),
  dream_tapir: (s) => full(s.dream) && !full(s.monarch),
  night_catchers: (s) => full(s.troop),
  offended_moth: (s) => full(s.moths),
  the_dozer: (s) => full(s.swoop),
  seven_sleepwalkers: (s) => full(s.sleepwalk),
  the_pretender: (s) => full(s.nightTree),
  three_cubs: (s) => full(s.woodVoice),
  belly_jaguars: (s) => full(s.stick?.bellies),
  warm_ocelot: (s) => full(s.rises),
  branch_with_knees: (s) => full(s.sticks),
  lamp_thrower: (s) => full(s.tapCoals),
  hopping_boulder: (s) => some(s.flips, (r) => !!r.boulder),
  hot_ocelots: (s) => full(s.coat?.hunters),
  worn_out_one: (s) => some(s.coat?.tired, (i) => i >= 0),
  long_sleepers: (s) => some(s.bentTrees, (r) => full(r.sleepers)),
  smoke_one: (s) => full(s.bentTrees),
  light_behind: (s) => full(s.behind),
  hopping_sock: (s) => some(s.hoards, (r) => some(r.row.things, (q) => q.kind === 'sock')),
  reed_little_ones: (s) => !!s.proto?.follow && some(s.collectibles, (c) => c.type === 'cage'),
  reed_heron: (s) => !!s.proto?.follow && some(s.proto?.hints, (h) => /heron/.test(h.text)),
  frog_line: (s) => full(s.frogLines),
  old_thorn: (s) => some(s.enemies, (e) => e.type === 'oldThorn'),
  lonely_bat: wants('bat'),
  cave_salamander: wants('sal'),
  collared_cub: (s) => some(s.enemies, (e) => e.kitWant === 'cub'),
  patient_turtles: back('turtle'),
  great_stone_bird: (s) => full(s.greatBird),
  seven_lights: (s) => full(s.homeFlowers),
  light_sleepers: (s) => full(s.nightTree),
  door_moths: (s) => full(s.woodVoice),
};

/** animals a stage lays as foes that have no card, and why */
const NO_CARD: Record<string, string> = {};

/** rows of stage data somebody LIVES in: the cards they are met under, or why there is none */
const SOMEBODY: Record<string, readonly RoadId[] | string> = {
  walkers: ['giant_sloth'], gaits: ['giant_sloth'], threads: ['glowworms'], theV: ['somebody_hungry'], ringsUp: ['otter_lookouts'], sitters: ['otter_lookouts'], neighbours: ['yawning_manatee', 'fishing_heron', 'patient_turtles'], softMud: ['cross_crab'],
  climbStones: ['climbing_stones'], noses: ['sneezing_face'], chairWalls: ['stone_friends'], heads: ['rolling_heads'], sentries: ['stone_sentry'], sentryWays: ['stone_sentry'], ways: ['stone_sentry'], golemHalls: ['stone_sentry'], fight: ['stone_sentry'],
  rollers: ['laughing_stone'], dream: ['dream_tapir'], troop: ['night_catchers'], babies: ['night_catchers'], smallest: ['night_catchers'], moths: ['offended_moth'], greatMoth: ['offended_moth'], swoop: ['the_dozer'], sleepwalk: ['seven_sleepwalkers'],
  nightTree: ['the_pretender', 'light_sleepers'], woodVoice: ['three_cubs', 'door_moths'], stick: ['belly_jaguars'], rises: ['warm_ocelot'], sticks: ['branch_with_knees'], tapCoals: ['lamp_thrower'], lampRoad: ['lamp_thrower'], behind: ['light_behind'], flips: ['hopping_boulder'], coat: ['hot_ocelots', 'worn_out_one'], bentTrees: ['long_sleepers', 'smoke_one'],
  hoards: ['hopping_sock'], visit: ['hopping_sock'],
  friends: ['pangolin_mum', 'lonely_bat', 'cave_salamander', 'collared_cub'],
  parades: 'beetles, frogs and bats running by in 3-9: nobody stops',
  frogLines: ['frog_line'], homeFlowers: ['seven_lights'],
  eyes: 'somebody in the dark (3-3, 3-8, 3-9): a pair of eyes, and it is never said whose',
  naps: 'an otter asleep on his back: the lookouts have their card',
  birds: 'the stone birds of 7-2 sit on the wall and fly off with a petal', greatBird: ['great_stone_bird'],
  dives: 'the Sky Sovereign, World 4 (a guardian has a card of her own)', golemBrow: 'the Golem, World 7 (a guardian)', monarch: 'the Monarch, World 8 (a guardian)', ferry: 'Crocus Rex, World 2 (a guardian)', guardian: 'the guardians on the shared base, guardian.ts (each has a card of his own)',
  pacer: "2-7's mail boat: nobody is seen on it",
};

/** rows nobody lives in: ground, light, doors, weather, words, the shape of the stage */
const THINGS: ReadonlySet<string> = new Set(`
config trees platforms vines ropes collectibles spawnX spawnY exitTotemX exitTotemY checkpoints direct proto enemies hints boss lean grows doorSays says goalLine
afar arena arrive backdrops bareAir beams bells boards boughMist buckets cascades ceilings chase claw clawRoots clearNight clocks clusters columnDress coolPlaces copies countWords cracks crown daisyX daisyY dare dot dotAway dotFar dotPlaces
dress dug edgeExit emberBranch endsSelf faces fallPrice fallenChairs feathers fireflies footprints fuses gates gen2 glints glowMushrooms gorge greatDoors groundLook halls heartFalls heavy helpAt helps hollows horns
hotGround hourOut hours houses hulls humPoint hung hush inDark jackfruit kit lamp landUp lanes ledges lessonsInTime lessonsWait letDowns limbs links loneChairs lookAlong looks lostPlaces lunch meta missFloors moss nets noDoorCall
notches openWater ownLight panels pictures pods post quiet quietDoor riverDoors rivers rolling roofLeaves room safeWater searchFerns shows shrineQuiet sky slabs slideRocks spire sprays stiltRoots stonePrints stroke sun tanks tempo
tides travel troughs twoBodies updrafts uprightFeet views wallWater waterSigns waterY wheels wholes winchGates winches words zones
`.trim().split(/\s+/));

test('a card on the road is met in exactly the stages whose data holds them: none missing, none too many', () => {
  const now = Object.fromEntries(ROAD_IDS.map((id) => [id, LEVELS.filter((l) => HOLDS[id](BUILT.get(l.id)!)).map((l) => l.id)]));
  assert.deepEqual(now, Object.fromEntries(ROAD_IDS.map((id) => [id, [...ROAD_STAGES[id]].sort((a, b) => LEVELS.findIndex((l) => l.id === a) - LEVELS.findIndex((l) => l.id === b))])));
});

test('every foe a stage lays has a card, or a reason not to', () => {
  const carded = new Set<string>([...PREDATORS, 'pangolinMum', 'oldThorn']), without = new Map<string, string>();
  for (const [id, s] of BUILT) for (const e of s.enemies as Array<{ type: string }>) if (!carded.has(e.type) && !NO_CARD[e.type]) without.set(e.type, id);
  assert.deepEqual([...without], [], 'a foe with no card: draw its picture (tools/art/journal), write its card (journal.ts) and its story (creatureLore.ts), or say here why it has none');
  for (const k of Object.keys(NO_CARD)) assert.ok([...BUILT.values()].some((s) => some(s.enemies, (e) => e.type === k)), `${k}: no stage lays it any more: take its reason away`);
});

test('every row of a stage\'s data is sorted: somebody lives in it (and has a card, or a reason), or it is a thing', () => {
  const unsorted = new Map<string, string>(), used = new Set<string>();
  for (const [id, s] of BUILT) for (const k of Object.keys(s)) {
    if (!full(s[k])) continue;
    used.add(k);
    if (!(k in SOMEBODY) && !THINGS.has(k)) unsorted.set(k, id);
    const who = SOMEBODY[k];
    if (Array.isArray(who)) assert.ok(who.some((c: RoadId) => HOLDS[c](s)) || k === 'dream' || (k === 'ringsUp' && !some(s.ringsUp, (r) => r.up !== 'piranha')) || (k === 'softMud' && !some(s.softMud, (r) => r.holds === 'crab')), `${id}: its "${k}" and none of ${who.join(', ')} met there`);
  }
  assert.deepEqual([...unsorted], [], 'a new kind of row: does somebody live in it? Then SOMEBODY, with a card; if not, THINGS');
  for (const k of Object.keys(SOMEBODY)) assert.ok(used.has(k), `${k}: no stage holds it any more`);
});

// (the lead, 12-30: World 10 stays as it is, so the caiman and the night harpy can both still be met there, and the medal stays possible)
test('the caiman and the night harpy are met in World 10, by the names of its stages', () => {
  const laid = (type: string) => LEVELS.filter((l) => l.worldIndex === 10 && some(BUILT.get(l.id)!.enemies, (e) => e.type === type)).map((l) => l.name);
  assert.deepEqual(laid('caiman'), ['The Door Made for Him', 'Halfway Up', 'The Iron Netting', 'The Walls']);
  assert.deepEqual(laid('harpy'), ['The Door Made for Him', 'The Thousand Steps', 'Holding On', 'Halfway Up', 'The Iron Netting', 'The Walls', 'The Last Steps', 'The Fortress Gate']);
});

test('the medal counts every card there is to meet, and no more', () => {
  assert.equal(new Set(JOURNAL_CARDS).size, JOURNAL_CARDS.length);
  for (const id of ROAD_IDS) assert.ok(ROAD_STAGES[id].length > 0, `${id} is met nowhere`);
});

/** How to Play's pages of the hand-made worlds open as a stage that HAS the thing is cleared */
const HAS: Record<string, (s: Row) => boolean> = {
  still: (s) => HOLDS.glowworms(s) || some(s.proto?.w4?.patience, (q) => q.kind === 'frond'),
  chimes: (s) => full(s.proto?.w4?.chimes),
  sit: (s) => full(s.proto?.w5?.beds) || full(s.proto?.w5?.dining),
  warm: (s) => full(s.updrafts) && !!s.proto?.w5,
  swim: (s) => full(s.openWater),
  dig: (s) => full(s.softMud),
  under: (s) => full(s.clawRoots),
  knock: (s) => HOLDS.stone_sentry(s),
};
test('a How to Play page opens in a stage that has what it teaches', () => {
  for (const [id, has] of Object.entries(HAS)) {
    const at = PAGES.find((p) => p.id === id)!.open.cleared!;
    assert.ok(at.length > 0, id);
    for (const s of at) assert.ok(has(BUILT.get(s)!), `${id}: ${s} has none of it`);
    const first = LEVELS.find((l) => has(BUILT.get(l.id)!))!.id;
    assert.ok(at.includes(first), `${id}: first met in ${first}, and that does not open it`);
  }
  for (const p of PAGES) for (const s of p.open.cleared ?? []) assert.ok(BUILT.has(s), `${p.id}: no stage ${s}`);
  for (const p of PAGES) assert.ok(p.open.always || p.open.skill || p.open.found || p.open.lesson?.length || p.open.tip?.length || p.open.cleared?.length, `${p.id}: nothing opens it`);
});
