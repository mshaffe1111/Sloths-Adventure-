/**
 * gen2/oldKits — THE OLD KITS OF WORLDS 6 TO 8, FOR TESTS ALONE (the lead, 12-29; ENG-W6LEAF). Their levels are laid by hand and the game rolls none, so no game file may import this one (oldKitsGone.test.ts): it
 * would bring 345 KB of script back to every phone. Tests of rules that live on still take one of these rolls as their sample (rolledSample.ts), until the toy world has what they need
 * (reference/qa-reports/ENG-W6LEAF/dead-kits/LIST.md F). Importing it puts every kit and its checked rolls where the generator looks (game.ts); it lists no stage as rolled by itself.
 */
import { GEN2_KITS, GEN2_ROLLS, type Gen2Entry } from './game.ts';
import { GEN2_SEEDS } from './seeds.ts';
import { W6_ROOM_STAGES, w6Finish } from './worlds/w6.ts';
import { W6_GAME_STAGES, w6GameKit } from './worlds/w6Game.ts';
import { W6_SWIM_STAGES } from './worlds/w6Rooms.ts';
import { W7_GAME_STAGES, w7GameKit } from './worlds/w7Game.ts';
import { w7Finish } from './worlds/w7.ts';
import { w8Finish } from './worlds/w8.ts';
import { W8_ROOM_STAGES } from './worlds/w8Rooms.ts';
import { W8_GAME_STAGES, w8GameKit } from './worlds/w8Game.ts';

/** World 6's stages (w6Game.ts): the ground, the swings and the stage's room in one kit, on the difficulty played */
const w6Entry = (stage: number, o: Partial<Gen2Entry> = {}): Gen2Entry => ({
  kit: (d) => w6GameKit(stage, d ?? 'normal'),
  kitName: `w6Game.ts:w6GameKit(${stage})`,
  finish: w6Finish,
  ...o,
});

/** World 7's stages (w7Game.ts): its sections and the stage's room in one kit, on the difficulty played; w7Finish puts Pokey's line
 *  before 7-5's first Stone Sentry (the other animals were taught in earlier worlds) */
const w7Entry = (stage: number, o: Partial<Gen2Entry> = {}): Gen2Entry => ({
  kit: (d) => w7GameKit(stage, d ?? 'normal'),
  kitName: `w7Game.ts:w7GameKit(${stage})`,
  finish: w7Finish,
  ...o,
});

/** World 8's stages (w8Game.ts): the boughs, the dark, the lianas and the stage's room in one kit, on the difficulty played */
const w8Entry = (stage: number, o: Partial<Gen2Entry> = {}): Gen2Entry => ({
  kit: (d) => w8GameKit(stage, d ?? 'normal'),
  kitName: `w8Game.ts:w8GameKit(${stage})`,
  finish: w8Finish,
  ...o,
});

/** what a kit's stage asks for besides its world's: the puzzle kit for a room, the calm water he swims in */
const ROOMS: readonly string[] = [...W6_ROOM_STAGES, ...W8_ROOM_STAGES];
const asks = (id: string): Partial<Gen2Entry> => ({ sheets: [...(ROOMS.includes(id) ? ['kit-pieces'] : []), ...(W6_SWIM_STAGES.includes(id) ? ['swim'] : [])] });
Object.assign(GEN2_KITS, Object.fromEntries([
  ...W6_GAME_STAGES.map((id) => [id, w6Entry(Number(id.split('-')[1]), asks(id))] as const),
  ...W7_GAME_STAGES.map((id) => [id, w7Entry(Number(id.split('-')[1]))] as const),
  ...W8_GAME_STAGES.map((id) => [id, w8Entry(Number(id.split('-')[1]), asks(id))] as const),
]));
Object.assign(GEN2_ROLLS, GEN2_SEEDS);
