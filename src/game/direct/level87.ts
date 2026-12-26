/**
 * 8-7 "THE TALLEST TREE" (World 8; ENG-W6HERD's level, reference/design/v2/w8-7-level.md): they walk in their sleep. Stand, and they turn; hang, and they cross. He comes down through the tree they have
 * left, goes out for them, is their bridge all the way home, and up through the tree with them. Nothing here hurts him, and it ends by itself when Dot is in bed with the seven.
 * The layout is the painted one the builder keeps (sleepwalkHarness.ts sleepPainted); here it is the level. Both settings lie the same: what is kinder on Easy is in the rule (sleepwalk.ts, sleepGround.ts).
 *   What opens the end: Dot in bed (StagePiece.ends). The third star: all seven brought home by him, none fetched by the fireflies (StagePiece.star). No clock behind it (stagePlan.ts untimed).
 */
import type { DirectLevel } from './lay.ts';
import { sleepPainted } from './sleepwalkHarness.ts';

export const LEVEL_87: DirectLevel = { id: '8-7', layouts: [{ normal: sleepPainted('level', 'normal'), easy: sleepPainted('level', 'easy') }] };
