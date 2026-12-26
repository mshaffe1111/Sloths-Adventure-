/**
 * 8-9 "COME!" (World 8; ENG-W6BASKET's level, reference/design/v2/w8-9-level.md): the last hour of the night, in the Monarch's wood. Three little ones who cannot get home by themselves, and Dot asleep on
 * his head. He has one thing: his voice. Who hears it comes: the little ones, and the great moths as well. So where he calls from is everything; and at last, one of them on his back, he does not call at all.
 * The layout is the painted one the builder keeps (woodVoiceHarness.ts woodPaintLayout); here it is the level. What is kinder on Easy is in the rule (woodVoice.ts) and in a few boughs.
 *   What opens the end: all three home; till then the way to the shrine is closed (WoodVoicePiece, `out`). The third star: Dot has slept through (StagePiece.star): no second hop, no hard landing.
 *   No clock behind it (stagePlan.ts untimed). A fall into a hole costs nothing: he climbs out by its two low boughs.
 */
import type { DirectLevel } from './lay.ts';
import { woodPaintLayout } from './woodVoiceHarness.ts';

export const LEVEL_89: DirectLevel = { id: '8-9', layouts: [{ normal: woodPaintLayout('normal'), easy: woodPaintLayout('easy') }] };
