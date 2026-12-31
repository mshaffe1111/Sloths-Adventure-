/**
 * WHICH SOUND A PIECE MAKES, AND WHY (ENG-W5T; the lead, 12-24). From 11-15 to 12-24 twenty-six names played one soft knock (sfxRec.ts recFor), so every piece built then was heard, and passed, with a
 * knock whatever word it used. With the recordings back each of those words was looked at once: the recording, where it IS the thing (a vine he pulls, leaves that brush); `playKnock`, exactly what
 * was passed, where the word was only a soft click or a small laugh. NOTHING GETS A SOUND NOBODY HAS JUDGED: a piece that says one of these words has its row here, or this is red.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/** the names that lost their recordings, and the knock */
const WORDS = ['Jump', 'DoubleJump', 'MegaPunch', 'FlowerPickup', 'LeafPickup', 'FruitPickup', 'HeartPickup', 'SuperHeart', 'RelicFound', 'CritterRescued', 'PlayerHurt', 'EagleScreech', 'TreeClimb',
  'Checkpoint', 'OneUp', 'UiTap', 'UiConfirm', 'UiBack', 'Pause', 'Respawn', 'VineGrab', 'Rock', 'RockFalls', 'RockWarn', 'WindChime', 'Bounce', 'Knock'] as const;
type Word = (typeof WORDS)[number];

/** piece, word, how many times it is written there, why that word (and `every`: the shortest time between two of a landing rock, by how the piece works or as played, s) */
const SAYS: ReadonlyArray<readonly [piece: string, word: Word, n: number, why: string, every?: number]> = [
  // Worlds 1 to 6
  ['basketPiece', 'HeartPickup', 1, 'the gift is a heart'],
  ['basketPiece', 'LeafPickup', 1, 'he comes out of a wicker basket: it rustles'],
  ['basketPiece', 'Knock', 3, 'an otter\'s ears go up; the one who wakes; caught (were the menu\'s tap and the mushroom\'s boing)'],
  ['chasePiece', 'Knock', 1, 'the branch creaks behind him, every 1.2 s (was claws on bark)'],
  ['darePiece', 'RelicFound', 1, 'the golden orchid is his'],
  ['firefliesPiece', 'Knock', 2, 'the firefly sits down (was the wind chime: a wooden clatter)'],
  ['gaitPiece', 'Knock', 1, 'a spared miss (was the grit that warns of a falling rock)'],
  ['jackfruitPiece', 'Bounce', 1, 'the bent branch springs him up, and the whistle with it'],
  ['jackfruitPiece', 'Knock', 1, 'the fruit comes down, under the great thud of a landing (was stone on stone: it is a fruit)'],
  ['mudPiece', 'RelicFound', 1, 'what was in the mud is found'],
  ['sunPiece', 'Bounce', 1, 'a folding leaf flings him up as he leaps off it'],
  ['sunPiece', 'LeafPickup', 1, 'one of the last leaves falls shut'],
  ['sunPiece', 'RelicFound', 1, 'the leaf somebody tied back is found: one clear warm sound, once a level'],
  ['neighboursPiece', 'Bounce', 1, 'the mouth tosses him out: soft and fleshy, as the recording is'],
  ['neighboursPiece', 'Knock', 2, 'the herd far off, and as it sets off (was a rock that lands)'],
  ['openWaterPiece', 'Knock', 1, 'the gray mud sets off (was a rock that lands: it is mud)'],
  ['roofLeafPiece', 'VineGrab', 2, 'a tug on the vine, his and the firefly\'s'],
  ['roofLeafPiece', 'Knock', 2, 'a leaf that shakes and stays; a leaf that sticks (was a rock that lands)'],
  ['theVPiece', 'Knock', 1, 'the V burps (was the mushroom\'s boing)'],
  ['tidePiece', 'Knock', 1, 'the mast stands up, or lies down (was a rock that lands: it is wood)'],
  ['turnPiece', 'Knock', 1, 'the wheel comes round (was a rock that lands)'],
  // World 9
  ['flipPiece', 'HeartPickup', 1, 'on Easy a whole wall gives a heart back'],
  ['flipPiece', 'Knock', 1, 'a black step turns red again under him: a soft wrong note beside the landing of a good one'],
  ['flipPiece', 'Checkpoint', 2, 'the whole wall is black; he is up'],
  ['stickPiece', 'Bounce', 3, 'the stick springs him up, so does a big soft belly, and so do the paws of who he walks into'],
  ['stickPiece', 'Jump', 1, 'he hops over a gap or up a step on his way back to the canes: his own jump, as everywhere'],
  ['stickPiece', 'Knock', 2, 'his head against a low rock, by a bounce or by his own push: a knock, both'],
  ['stickPiece', 'LeafPickup', 1, 'the stick touches soft earth and shows a leaf: it rustles'],
  ['stickPiece', 'VineGrab', 2, 'he snaps a new stick off the tree, or pulls one out of the stand, as he passes or as he comes back for it: green wood'],
  ['twoHandsPiece', 'Bounce', 1, 'he bounces on his stick, higher each time (World 9, a gray toy\'s stand-in for 9-1\'s own)'],
  ['visitPiece', 'Knock', 1, 'he knocks at a door: it is a knock (World 9)'],
  ['visitPiece', 'RockFalls', 1, 'a whole speech falls down behind the door, once: a stand-in for a great heap of paper (World 9, a gray toy)', 9],
  // World 7
  ['bentTreePiece', 'LeafPickup', 3, 'the next tree catches him in its leaves, thrown or coughed out: they rustle; and so do his own as he hops up against the wind and drops back into them'],
  ['browRoom', 'Knock', 2, 'a stone set in its notch, with its own note; one that slides back (were a landing rock, grit)'],
  ['ceilingPiece', 'RockFalls', 1, 'the stone comes down off the ceiling and lies on the floor: he has to jump into each', 0.6],
  ['ceilingPiece', 'RockWarn', 1, 'it cracks: the grit that comes before the stone'],
  ['behindHimPiece', 'Knock', 2, 'a gate of bars comes down again as its lantern goes out; the end of a seesaw comes down and nobody is on the other (World 9)'],
  ['ceilingPiece', 'Knock', 2, 'his head against it; the crack itself (were a landing rock)'],
  ['chairWallPiece', 'Knock', 3, 'a chair goes in or out, a lone one stays, a fallen one is pushed (were a landing rock, claws on bark)'],
  ['climbStonesPiece', 'Knock', 1, 'a stone slides out: every step of his way up (was a landing rock)'],
  ['copyHandPiece', 'Knock', 1, 'the hand comes down, with its own thud and its crumbs (was a landing rock)'],
  ['crackPiece', 'Knock', 1, 'the slab falls, under its own shake: two came 0.4 s apart in play, too fast for a landing rock (the far ones, soft, have played the rock all along: playFar)'],
  ['dugHallPiece', 'RockWarn', 1, 'the thin ledge will go: the grit that comes before the stone'],
  ['dugHallPiece', 'TreeClimb', 1, 'his claws down the wall'],
  ['dugHallPiece', 'Knock', 1, 'all goes dark but the picture (was grit)'],
  ['facePiece', 'Knock', 1, 'the stone face is at its top, or shut (was a landing rock)'],
  ['fistVinePiece', 'VineGrab', 1, 'the vine drops out of the fist'],
  ['fistVinePiece', 'Knock', 1, 'the fist opens (was a landing rock)'],
  ['golemPiece', 'RockFalls', 1, 'the slab falls into its hole and lies: one for each great blow', 1],
  ['browRoom', 'RelicFound', 1, 'the face is whole: one clear warm sound, the fight is won'],
  ['golemPiece', 'RelicFound', 1, 'the last petal is his'],
  ['golemPiece', 'Knock', 6, 'his hand falls back in his sleep, it taps, it sweeps, a slab bursts, one that is shut, the rune comes off: each with its own crumble or shake (were a landing rock)'],
  ['greatDoorPiece', 'Knock', 1, 'the door is open (was a landing rock)'],
  ['hallPiece', 'Knock', 2, 'a stone holds, or is at its top; one misses (were a landing rock, grit)'],
  ['handsPiece', 'Checkpoint', 1, 'he is up, and saved'],
  ['handsPiece', 'Knock', 1, 'each grip on the stone, hand over hand (was a creaking vine)'],
  ['headPiece', 'Knock', 3, 'the head lands from each hop; he is tossed off, and hops back on (were a landing rock, the mushroom\'s boing)'],
  ['helpSlabPiece', 'Knock', 1, 'the slab that comes to help is out (was a landing rock)'],
  ['nightTreePiece', 'TreeClimb', 2, 'one of them climbs the bark; he climbs the rungs inside, up to the next tree'],
  ['nightTreePiece', 'VineGrab', 1, 'he shoves the babies\' nest: it hangs on a liana, and that creaks (was claws on bark)'],
  ['nightTreePiece', 'Knock', 8, 'the one who only pretends opens an eye, and stands still as he looks; one rolls over; a hollow is full, or taken as she is pushed toward it; the tree\'s log, over the log\'s own; through a hollow; he bounces; one is woken (were a landing rock, the boing, leaves, a creaking vine)'],
  ['picturePiece', 'RockWarn', 1, 'the stone over the way shivers: the grit that comes before it'],
  ['picturePiece', 'RockFalls', 1, 'and it is down: one stone to a picture', 5],
  ['rollerPiece', 'Knock', 3, 'its laugh, three times a second; it sets off, it is in, it goes over the edge; the arm that points taps (were the boing, a landing rock)'],
  ['sentryPiece', 'FlowerPickup', 2, 'petals, and he has them'],
  ['sentryPiece', 'Knock', 1, 'a tile breaks (was a landing rock)'],
  ['woodVoicePiece', 'FlowerPickup', 1, 'a little one is home (a gray toy, 8-9)'],
  ['tiptoePiece', 'TreeClimb', 1, 'he climbs the rungs inside, with her on his back'],
  ['tiptoePiece', 'Knock', 1, 'she sits bolt upright and looks at him'],
  ['twoBodiesPiece', 'VineGrab', 1, 'the vine is down'],
  ['twoBodiesPiece', 'Knock', 1, 'it sits (was a landing rock)'],
  ['coatPiece', 'VineGrab', 1, 'his tail is down: a climb, as every climb that comes down'],
  ['waysPiece', 'Knock', 3, 'a stone is out, it is shut, the door (were a landing rock)'],
  // World 9 (ENG-W5G, 12-25: gray sketch, chosen by what they say; no ear has judged them on the page yet)
  ['risePiece', 'Knock', 5, 'his head at a crust, each time; it breaks, with its own crumble; the ocelot sticks fast; and bumps his head on the last floor; and whoever copies him knocks on a roof the ocelot sits in, and nothing gives'],
  ['risePiece', 'RockWarn', 2, 'the last floor cracks and holds: the grit; and the last chimney growls before it catches fire: a warning, as the recording says'],
  ['risePiece', 'Bounce', 2, 'pop: the ocelot leaves his hole; and he catches Pokey, who falls on him, and throws him up: soft and round'],
  // World 8's toys
  ['alongPiece', 'Knock', 3, 'his hands close on her feet; he pushes her off; she sits down on the ground, plump'],
  ['mothQuietPiece', 'Knock', 2, 'his hands close on her feet; he lets go'],
  ['mothMeetPiece', 'Bounce', 1, 'her flower throws her back up, as the buds do'],
  ['mothMeetPiece', 'Knock', 2, 'his hands close on her feet; he pushes her off'],
  ['mothFlyPiece', 'Knock', 4, 'the jar\'s lid springs open; his hands close on her feet; he lets go of her; the light is out and she shakes him off'],
  ['mothLightPiece', 'Bounce', 1, 'the flower throws her back up, as the buds do'],
  ['mothLightPiece', 'Knock', 6, 'his hands close on her feet, and again as the flower has thrown her up; he lets go of her, and pushes off her over the flower; his paws close on the jar; the jar catches on its hook'],
  ['mothPiece', 'Bounce', 2, 'the bud throws her back up; the shut one bursts under him: soft and fleshy, as the recording is'],
  ['mothPiece', 'Knock', 11, 'the great one sets him down; his hands close, on her feet (and once more by the last edge, if he has every petal; and she sets him down on the moon), on the moon, on an edge; her feet close on his paws; he kicks off her; he comes down on the shut bud; she bumps into the rock with him, on either side (the grips were a creaking vine: there is none)'],
  // World 8 (8-4's gray level, DIRECT-68: chosen by what this list says of each recording, NOT by ear yet)
  ['ferryPiece', 'Bounce', 2, 'the crocodile nods him off his head, and his tail end throws him up: a spring, as the branch of jackfruitPiece'],
  ['homeFlowersPiece', 'FlowerPickup', 1, 'he hops into a flower and has its light: petals, as sentryPiece'],
  ['homeFlowersPiece', 'Bounce', 4, 'a flower springs him up: bent down under him, on a head, twice on a double one, off the great flower; soft, as the branch of jackfruitPiece'],
  // World 8 (8-3's catches and each baby caught are notes: troop.ts catchNote)
  ['babiesPiece', 'Bounce', 1, 'a baby bounces off a sleeping mother, and likes it: soft and fleshy, as the recording is'],
  ['babiesPiece', 'Knock', 2, 'his feet hook on to the wooden bough; the last one holds on and laughs (were a creaking vine, the mushroom\'s boing)'],
  ['troopPiece', 'Knock', 3, 'the pale one has him, and her small laugh; she steals one out of the chain; in the tug a flick of his own, when nobody called: a small yank (were a creaking vine, and the mushroom\'s boing with it)'],
  // World 8 (8-6 in gray, ENG-SWIM: chosen by what this list and sfxRec.ts say of each recording, NOT by ear yet)
  ['swoopPiece', 'Jump', 2, 'he leaps off a crown: his own jump, as everywhere; and she who turns over throws him up'],
  ['swoopPiece', 'LeafPickup', 2, 'his feet brush into the treetops; the great leaf comes down on the smallest one: leaves, both'],
  ['swoopPiece', 'VineGrab', 1, 'he takes the great leaf by its stalk: a tug, as roofLeafPiece'],
  // World 8
  ['dreamPiece', 'VineGrab', 1, 'he takes hold of a flower that hangs on its stalk'],
  ['dreamPiece', 'Knock', 2, 'his foot on the giant\'s ear; the thumb is off and his eyes begin to close (was the wind chime: a wooden clatter, and in World 4 it says a gust is coming)'],
];

/** what stands in the code: piece -> word -> how often */
const dir = new URL('./pieces/', import.meta.url);
const stands = new Map<string, number>();
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.ts') || f.endsWith('.test.ts')) continue;
  for (const m of fs.readFileSync(new URL(f, dir), 'utf8').matchAll(/\bsound\.play(\w+)\(/g)) if ((WORDS as readonly string[]).includes(m[1])) { const k = `${f.slice(0, -3)} ${m[1]}`; stands.set(k, (stands.get(k) ?? 0) + 1); }
}

test('every piece that says one of the words that lost their recordings has been judged, word by word', () => {
  assert.ok(stands.size > 10, 'the pieces were read');
  assert.deepEqual([...stands].map(([k, n]) => `${k} ${n}`).sort(), SAYS.map(([p, w, n]) => `${p} ${w} ${n}`).sort());
});

test('a rock that lands is heavy: no piece says it faster than twice a second', () => {
  for (const [p, w, , , every] of SAYS) if (w === 'Rock' || w === 'RockFalls') assert.ok((every ?? 0) >= 0.5, `${p} says a landing rock: how often?`);
});

/** A GREAT STONE THAT MOVES IS STONE ON STONE (the lead, 12-24): `lift` is a rope and leaves, and 15 stones went by it. It stays for what is light: a little one tucked up in its leaves, a petal */
const LIFTS: Readonly<Record<string, number>> = { nightTreePiece: 1, sentryPiece: 1, tiptoePiece: 1 };
/** ... and how big each stone is that moves (0..1), as written */
const MOVES: Readonly<Record<string, readonly string[]>> = {
  browRoom: ['0.5', '0.4'], helpSlabPiece: ['0.5'], ceilingPiece: ['0.55'], chairWallPiece: ['0.4'], climbStonesPiece: ['0.25'], golemPiece: ['0.35'], hallPiece: ['0.8', '0.8'], headPiece: ['0.5 + 0.4 * loud', '0.35'],
  flipPiece: ['0.3'], rollerPiece: ['0.7', '1'], sentryPiece: ['0.3', '0.3', /* the goodbye at 7-5's sill */ '0.3', '0.4'], twoBodiesPiece: ['0.5'], waysPiece: ['0.6', '0.5', '0.8'],
};
test('no stone that moves goes by a rope and leaves; each says how big it is', () => {
  const lifts: Record<string, number> = {}, moves: Record<string, string[]> = {};
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.ts') || f.endsWith('.test.ts')) continue;
    const src = fs.readFileSync(new URL(f, dir), 'utf8'), n = src.split("playPuzzle('lift')").length - 1, m = [...src.matchAll(/playStoneMoves\(([^)]*)\)/g)].map((q) => q[1]);
    if (n) lifts[f.slice(0, -3)] = n;
    if (m.length) moves[f.slice(0, -3)] = m;
  }
  assert.deepEqual(lifts, LIFTS);
  assert.deepEqual(moves, MOVES);
});
