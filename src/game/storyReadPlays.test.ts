/**
 * NO TIP IS LOST TO A STORY CARD THAT LEFT (ENG-W5T; the lead, 12-23): 1-4 says its flag's tip in every play that has it to say, of the eight a level is counted by
 * (tools/inspect/linesSaid.ts PLAYS: a grown-up and a kid, both settings, both shapes, new and played saves). A read aside ended outright on the climb there
 * left an empty screen for it: it waited out the gap between two lines and was never said, in 2 of the 8. And in every play the aside before it does leave.
 * (A played save knows flags: it has no such tip, so four plays have it. On Easy another line has always cut it after 2 to 3 s; on Normal it is read whole.)
 *   npx tsx --test src/game/storyReadPlays.test.ts      (about 30 s)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linesSaid, PLAYS } from '../../tools/inspect/linesSaid.ts';

test("1-4: the flag's tip is said in every play of a new save, read whole on Normal; the aside before it is off the screen once read, on the climb", () => {
  let left = 0, said = 0;
  for (const [bot, setting, shape, save] of PLAYS) {
    const r = linesSaid('1-4', bot, setting, { upright: shape === 'upright', played: save === 'played' }), at = `${bot} ${setting} ${shape} ${save}`;
    const flag = r.cards.filter((c) => /^A flag!/.test(c.text)), aside = r.cards.filter((c) => c.kind === 'story' && !c.tap);
    if (save === 'new') { said++; assert.ok(flag.some((c) => c.seen >= (setting === 'normal' ? c.takes - 0.1 : 1.5)), `${at}: ${JSON.stringify(flag)}`); }
    for (const c of aside) { assert.ok(c.over < 0.2, `${at}: "${c.text}" stood read over a climb or a leap ${c.over.toFixed(1)} s`); left++; }
  }
  assert.equal(said, 4);
  assert.ok(left >= 6, `${left} asides seen`);
});
