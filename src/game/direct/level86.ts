/**
 * 8-6 "GLIDE BY MOONLIGHT" (World 8; ENG-SWIM; painted by ART-W6; reference/design/v2/w8-6-level.md with the lead's rulings of 12-24 and 12-25), laid whole.
 * One sentence: let go to fall, hold to fly, and the longer he fell, the higher he swoops. Everybody is asleep; nobody is to be woken; nobody says a word.
 *
 *   THE WAY IN       out of the leaves on to the roof of the wood; one great leaf grows there, he takes it by its stalk
 *   TWO EMPTY WAVES  hold, and he sails into the hill; let go, and he dives
 *   THE FAMILIES     beds to come down in like a feather; the boughs that throw him; low over nests in two valleys
 *   THREE TREES      so many sleep in each that their breath carries an open leaf up; the third valley no swoop gets over. High beside it a dead top, for who falls long
 *   SHE TURNS OVER   the Dozer: he comes down beside her, she sighs, flops over, and up he goes
 *   THE QUIET PLACE  the highest crown, a lit window, somebody walking up and down in it
 *   THE SHADOW       a second one beside his: it folds a moment before he should
 *   THE LAST BED     nine asleep and room for one. He lays the leaf over the smallest, who had none, and goes down and out on tiptoe
 *
 * The flight's rows are swoopHarness.ts's (swoop.ts, pieces/swoopPiece.ts); Easy is the same flight with warm air out of every valley.
 */
import type { DirectLevel } from './lay.ts';
import { swoopToyLayout } from './swoopHarness.ts';

export const LEVEL_86: DirectLevel = { id: '8-6', layouts: [{ normal: swoopToyLayout('normal', 'painted'), easy: swoopToyLayout('easy', 'painted') }] };
