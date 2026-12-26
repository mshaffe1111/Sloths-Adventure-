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
import { forgetSent } from './tipMemory.ts';
import { GAVE_AWAY_LINE, ROCK_HIT_LINE } from './w4Play.ts';
import { RUDE_LINES } from './w5Rude.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';

type Inside = { pieces: StagePiece[]; pieceHost: PieceHost; proto?: { hints: StageHint[]; w4?: { rocks?: Array<{ x: number; land: number }>; monkeys?: Array<{ job: string; x: number; y: number; x0: number; x1: number }> }; w5?: { rude?: { tugs?: Array<{ x: number; y: number; refuse?: boolean }> } } } };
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

/** his own miss, in the real engine on Normal, he standing where it goes wrong: what Dot then says that Normal hears */
function heardAfter(id: string, at: (e: Inside) => { x: number; y: number }, words: string, seconds = 20): number {
  const { sim, e } = start(id), q = at(e); sim.stand(q.x, q.y); sim.safe = false; sim.p.invincibleTimer = 0; let n = 0;
  for (let i = 0; i < seconds * 30; i++) { if (i % 60 === 0 && Math.hypot(sim.p.x - q.x, sim.p.y - q.y) > 30) sim.stand(q.x, q.y); sim.frame({}); }
  for (const l of sim.said) if (l.text === words && sim.shows(l, 'reminders') && !sim.shows(l, 'quiet')) n++;
  return n;
}
test("the kits' own lines after it went wrong are heard on Normal, once each: a rock that hit him, a lookout that saw him, the drawer she will not open", () => {
  forgetSent();
  const rocks = LEVELS.filter((id) => start(id).e.proto?.w4?.rocks?.length); assert.deepEqual(rocks, ['4-1', '4-5', '4-8']);
  for (const id of rocks) assert.equal(heardAfter(id, (e) => { const r = e.proto!.w4!.rocks![0]; return { x: r.x, y: r.land }; }, ROCK_HIT_LINE), 1, `${id}: hit by its first rock, again and again`);
  assert.equal(heardAfter('4-8', (e) => { const m = e.proto!.w4!.monkeys!.find((q) => q.job === 'lookout')!; return { x: (m.x0 + m.x1) / 2, y: m.y }; }, GAVE_AWAY_LINE), 1, '4-8: seen by a lookout');
  assert.equal(heardAfter('5-7', (e) => { const g = e.proto!.w5!.rude!.tugs!.find((q) => q.refuse)!; return { x: g.x, y: g.y }; }, RUDE_LINES.refuse), 1, '5-7: at the drawer');
});

test('and this sees a mute one (planted): the same words sent as plain talk are never heard on Normal', () => {
  const { sim } = start('8-7'); assert.equal(sim.shows({ text: 'Words of its own.' }, 'reminders'), false);
});
