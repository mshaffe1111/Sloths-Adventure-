/**
 * LEVELS OF RIDDLES (the lead, 12-28; Matt is told): a first player has to find the answers, and whoever knows them all is through at once. So there, and only there, the two minutes are asked of the typical player: 120 s or
 * more in EVERY run; and the quick one, who knows every answer, still needs 90 s. Nothing else is let off: 4 s with nothing to do is as bad there as anywhere. (handMadePace.test.ts, stageQuality.test.ts)
 * No level gets on this list without the lead's word, and its line says why.
 */
export const RIDDLES: Readonly<Record<string, string>> = {
  '9-2': 'each of its ten rooms asks one question of one rule (where do two holes have to stand?); knowing them all, a sure hand needs 92 s, a first player 157 to 210',
  // (the lead, 12-30: on the list beside 9-2, if the typical player has his 120 s in every run and the quick one 90)
  '9-7': 'the way is only known to who has found the pull of each tree; who knows them all flies through in 112 s, a first player, eight runs measured, needs 142 and 157 (Easy 140 and 155)',
};
export const RIDDLE_QUICK = 90;
