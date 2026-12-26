/**
 * WHAT A LEVEL SAYS TO HELP HIM IS HEARD ON NORMAL (the lead, 12-26: twice in one day a level's help never came there, 8-4's and 8-1's). Normal's own setting for Dot (Tips) let help through only if its KEY
 * began with "struggle:lost", and dropped it without a sound otherwise. Now it goes by what the line is (GuideLine.help): sent by a piece's `host.help` it is help, whatever its key. Here every hand-made level
 * of every world is asked, in the real engine: its help; every line it lays at a place; every line its pieces teach. w8Says.test.ts takes World 8's the whole way on to the card.
 *   YOUR LEVEL IS RED?  A line laid at a place: say what it is (`teach`, `warn`, `story`, or the `thing` it is about). A piece's: help goes by host.help, a lesson by host.tip with its words in dotTips.ts FIRST_OF.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { StageHint } from './protoStage.ts';
import { RealPlay } from './realPlay.ts';
import { RUDE_LINES } from './w5Rude.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';

type Inside = { pieces: StagePiece[]; pieceHost: PieceHost; proto?: { hints: StageHint[]; w4?: { rocks?: unknown[]; monkeys?: unknown[] } } };
const LEVELS = Object.keys(DIRECT_LEVELS), start = (id: string) => { setDifficulty('normal'); const sim = new RealPlay(id, 1); return { sim, e: sim.e as unknown as Inside }; };

test('help a piece sends, under any name, is said on Normal and on Easy, and never on Quiet: every hand-made level', () => {
  assert.ok(LEVELS.length >= 50); const mute: string[] = [];
  for (const id of LEVELS) {
    const { sim, e } = start(id); e.pieceHost.help!('Words of its own.', { key: `name.of.its.own.${id}` });
    const l = sim.said.at(-1); if (l?.text !== 'Words of its own.' || !sim.shows(l, 'reminders') || !sim.shows(l, 'teach') || sim.shows(l, 'quiet')) mute.push(id);
  }
  assert.deepEqual(mute, []);
});

test('every line a hand-made level lays at a place, and every line its pieces teach, can come on Normal', () => {
  const mute: string[] = []; let n = 0;
  for (const id of LEVELS) {
    const { sim, e } = start(id), can = (text: string, o?: object) => { n++; if (!sim.shows({ text, o } as never, 'reminders')) mute.push(`${id}: "${text}"`); };
    for (const h of e.proto?.hints ?? []) can(h.text, h.story && !h.warn && !h.teach ? { who: h.story, laid: true } : { ...(h.warn ? { warn: true } : h.teach ? { teach: true } : {}), ...(h.thing ? { thing: h.thing } : {}) });
    for (const pc of e.pieces) for (const t of pc.teaches?.() ?? []) can(t);
  }
  assert.ok(n > 200, `${n} lines`); assert.deepEqual(mute, []);
});

/** QUIET ON NORMAL AS THEY WERE ON 12-26: lines of the kits themselves, said after something went wrong, in levels that are live. Whether Normal gets to hear them is the lead's to say; the list only gets shorter */
const STILL_QUIET: ReadonlyArray<readonly [string, string]> = [
  ['4-1', 'Ouch! Stop before the shadow, and go once the rock has fallen'], ['4-5', 'Ouch! Stop before the shadow, and go once the rock has fallen'], ['4-8', 'Ouch! Stop before the shadow, and go once the rock has fallen'],
  ['4-8', 'It gave you away! Knock some fruit down, and it will be too busy to look'], ['5-7', RUDE_LINES.refuse],
];
test('the kits\' own lines Normal does not hear are these five, and no more', () => {
  for (const [id, text] of STILL_QUIET) assert.equal(start(id).sim.shows({ text }, 'reminders'), false, `${id}: "${text}" is heard now: take it off the list`);
  assert.deepEqual(LEVELS.filter((id) => start(id).e.proto?.w4?.rocks?.length), STILL_QUIET.filter(([, t]) => t.startsWith('Ouch')).map(([id]) => id), 'levels with falling rocks');
});

test('and this sees a mute one (planted): the same words sent as plain talk are never heard on Normal', () => {
  const { sim } = start('8-7'); assert.equal(sim.shows({ text: 'Words of its own.' }, 'reminders'), false);
});
