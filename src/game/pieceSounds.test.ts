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
  'Checkpoint', 'OneUp', 'UiTap', 'UiConfirm', 'UiBack', 'Pause', 'Respawn', 'VineGrab', 'Rock', 'RockWarn', 'WindChime', 'Bounce', 'Knock'] as const;
type Word = (typeof WORDS)[number];

/** piece, word, how many times it is written there, why that word (and `every`: the shortest time between two of a landing rock, s) */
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
  ['neighboursPiece', 'Bounce', 1, 'the mouth tosses him out: soft and fleshy, as the recording is'],
  ['neighboursPiece', 'Knock', 2, 'the herd far off, and as it sets off (was a rock that lands)'],
  ['openWaterPiece', 'Knock', 1, 'the gray mud sets off (was a rock that lands: it is mud)'],
  ['roofLeafPiece', 'VineGrab', 2, 'a tug on the vine, his and the firefly\'s'],
  ['roofLeafPiece', 'Knock', 2, 'a leaf that shakes and stays; a leaf that sticks (was a rock that lands)'],
  ['theVPiece', 'Knock', 1, 'the V burps (was the mushroom\'s boing)'],
  ['tidePiece', 'Knock', 1, 'the mast stands up, or lies down (was a rock that lands: it is wood)'],
  ['turnPiece', 'Knock', 1, 'the wheel comes round (was a rock that lands)'],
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
  for (const [p, w, , , every] of SAYS) if (w === 'Rock') assert.ok((every ?? 0) >= 0.5, `${p} says a landing rock: how often?`);
});
