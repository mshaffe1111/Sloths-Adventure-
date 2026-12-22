/**
 * ENG-CHIME: the chimes are taught ONCE per save, by whichever comes first: a stage's own teach row that names the thing it teaches
 * (StageHint.thing, the level's data), the World 4 kit's chime tip (w4Play.ts, its tip names 'chimes'), or the zone's fallback.
 *   - DIRECT-42 / REL-42 on the release line's 4-2: the stage's gust row and then the kit's "Chimes! Wind's coming." 5.5 s later, the same
 *     thing said twice on Tips (the row named no thing, so the kit's tip still counted as the first time);
 *   - and with no row, the kit's tip was held by Tips' busy cap (2 starts in 30 s), waited out its 9 s as plain information and was dropped
 *     unseen, never sent again (0 of 6 plays with the cards tapped).
 * Played in the real engine (RealPlay, one 30 fps frame at a time) on a generated World 4 stage with chimed gusts, with the page's own
 * guide path: every engine line through dotLines.ts engineGuideLine (the options DotGuide.tsx engineLine passes) into dotSay.ts DotSay and
 * dotGuide.ts GuideQueue, the cards tapped once read. The rows are laid as a level lays them (data on the stage's hints): no stage id in the
 * engine. A fresh save each run.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GuideQueue, readMs, type GuideLine } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import { forgetSent, keep } from './tipMemory.ts';
import { FIRST_OF, REMINDS_OF } from './dotTips.ts';
import type { DotHelp } from './dotGuideHelp.ts';
import type { StageHint } from './protoStage.ts';

/** a World 4 stage whose gusts carry chimes and that lays no row of its own about them (no hint naming or saying the chimes), found BY
 *  PROPERTY in World 4's order (it was the old 4-9 by id, a generated stage; DIRECT-49 made 4-9 a direct level): throws when none has it */
const STAGE = (() => {
  for (const id of ['4-1', '4-2', '4-3', '4-4', '4-5', '4-6', '4-7', '4-8', '4-9']) {
    const e = new RealPlay(id, 1).e as unknown as { proto?: { w4?: { chimes?: unknown[] }; hints?: Array<{ pad?: string; thing?: string }> } };
    const hints = e.proto?.hints ?? [];
    if ((e.proto?.w4?.chimes ?? []).length && !hints.some((h) => h.thing === 'chimes' || /chime/i.test(h.pad ?? ''))) return id;
  }
  throw new Error('no World 4 stage carries chimes without a row of its own about them');
})();
/** a level's gust teach row, in 4-2's words (the lead's), marked with the thing it teaches: data only */
const ROW = 'Hear the chimes? A gust is coming. Ride it!';
type E = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

interface Said { key: string; text: string; x: number; t: number; mech?: string }

/** is this card about the chimes? (the kit's tip, the level's row, a stage line that teaches or reminds of them) */
const aboutChimes = (s: Said) => {
  const id = s.key.replace(/^engine:/, '');
  return s.text === ROW || s.mech === 'chimes' || FIRST_OF[id] === 'chimes' || REMINDS_OF[id] === 'chimes';
};

/**
 * Walk him east from the spawn to `toX` (on the ground under him, about 180 px a second) on a fresh save, with `rows` laid on the stage,
 * Dot's setting `help`, every card tapped once its reading time is up. What Dot started saying, in order, with where he was.
 */
function play(help: DotHelp, rows: Array<Partial<StageHint> & { x: number; text: string }>, toX: number, heard: readonly string[] = []): { said: Said[]; firstChime: number } {
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  // (tips this device heard on an earlier play of the stage: tipMemory.ts)
  for (const id of heard) keep(STAGE, id);
  const sim = new RealPlay(STAGE, 1);
  const e = sim.e as unknown as E;
  const firstChime = Math.min(...(e.proto.w4.chimes as Array<{ x: number }>).map((c) => c.x));
  for (const r of rows) (e.proto.hints as StageHint[]).push({ pad: r.text, keys: r.text, ...r } as StageHint);
  (e.proto.hints as StageHint[]).sort((a, b) => a.x - b.x);
  const q = new GuideQueue(true);
  q.fadeK = FADE_K;
  q.readDone = true;
  q.seesScreen = true;
  const dot = new DotSay(q, help, new Set(), new Set());
  let clock = 0;
  const said: Said[] = [];
  e.callbacks.onGuide = (text: string, s: number, passed?: boolean, o: E = {}) => {
    if (passed) {
      const l = engineGuideLine(text, STAGE, { dot: true });
      if (l) q.clear((w) => w.key === l.key, clock);
      return;
    }
    if (!text) return;
    // (the options DotGuide.tsx engineLine hands on, every one the engine sends)
    const l = engineGuideLine(text, STAGE, { dot: true, ms: s * 1000, ...o });
    const ok = l ? dot.say(l, clock) : false;
    if (process.env.CHIME_DEBUG) console.log(`CALL ${(clock / 1000).toFixed(1)}s x${Math.round(sim.p.x)} ${ok ? 'in' : 'OUT'} ${l?.kind}/${l?.mech}/${l?.soon ? 'soon' : ''}/${l?.waitMs} ${l?.key}`);
  };
  let x = sim.p.x, y = sim.p.y;
  for (let i = 0; x < toX && i < 30 * 600; i++) {
    x += 6;
    const under = sim.platforms.filter((p) => !p.broken && x > p.x && x < p.x + p.width && p.y >= y - 160).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0];
    if (under) y = under.y;
    sim.stand(x, y);
    sim.frame({});
    clock += 1000 / 30;
    q.tick(clock, { danger: false, moveCount: () => 0 });
    dot.keep(clock);
    const c = q.cur;
    if (c && clock - c.startedAt >= readMs(c.line.text)) q.tap(clock);
    for (const ev of q.drain()) if (ev.type === 'start') said.push({ key: ev.show.line.key, text: ev.show.line.text, x: Math.round(x), t: +(clock / 1000).toFixed(1), mech: (ev.show.line as GuideLine).mech });
  }
  if (process.env.CHIME_DEBUG) console.log(help, JSON.stringify(rows.map((r) => r.x)), trace(said));
  return { said, firstChime };
}

const trace = (said: Said[]) => said.map((s) => `${s.t}s x${s.x} ${s.key}`).join(' | ');

test('Tips: a level\'s gust row that names the chimes teaches them; the kit\'s chime tip after it says nothing (4-2\'s double line)', () => {
  const at = play('reminders', [], 0).firstChime;
  const { said } = play('reminders', [{ x: at - 450, text: ROW, teach: true, thing: 'chimes' } as never], at + 2600);
  const chimes = said.filter(aboutChimes);
  assert.equal(chimes.length, 1, `the chimes said ${chimes.length} times: ${trace(said)}`);
  assert.equal(chimes[0].text, ROW, `the level's row is the one said: ${trace(said)}`);
});

test('Tips: the kit\'s chime tip comes first when the level\'s row is laid after the first chime; the row then says nothing', () => {
  const at = play('reminders', [], 0).firstChime;
  const { said } = play('reminders', [{ x: at + 700, text: ROW, teach: true, thing: 'chimes' } as never], at + 2600);
  const chimes = said.filter(aboutChimes);
  assert.equal(chimes.length, 1, `the chimes said ${chimes.length} times: ${trace(said)}`);
  assert.equal(chimes[0].key, 'engine:w4.chime', `the kit's tip is the one said: ${trace(said)}`);
});

test('Tips: with no chime row and two cards started in the 30 s before the first chime, the kit\'s tip still reaches the card, once', () => {
  const at = play('reminders', [], 0).firstChime;
  // (two of the level's own teach lines about other things, said and read before the chimes: nothing is up or waiting when the first chime
  //  rings, but Tips' busy cap (2 starts in 30 s) is still full, as on the release line's 4-2: the leaf's row and "I've got you.", then the
  //  chime at 22 s. The gust zone's fallback was heard on an earlier play here (a card that queues behind a tapped card is waved through,
  //  GuideQueue tap): the kit's tip is still this stage's only teach of the chimes)
  const busy = [{ x: at - 2300, text: 'Look up, Pokey. The cliffs go on and on.', teach: true }, { x: at - 2000, text: 'Keep low and keep going.', teach: true }];
  const { said } = play('reminders', busy as never, at + 2600, ['zone:wind']);
  assert.ok(busy.every((b) => said.some((s) => s.text === b.text)), `the two cards before it were said: ${trace(said)}`);
  const chimes = said.filter(aboutChimes);
  assert.equal(chimes.length, 1, `the kit's chime tip reached the card ${chimes.length} times: ${trace(said)}`);
  assert.equal(chimes[0].key, 'engine:w4.chime');
});

test('Help: with the level\'s chime row said, no second chime line inside the first gust\'s warning (nor after it in this stage)', () => {
  const at = play('teach', [], 0).firstChime;
  const { said } = play('teach', [{ x: at - 450, text: ROW, teach: true, thing: 'chimes' } as never], at + 2600);
  const chimes = said.filter(aboutChimes);
  assert.equal(chimes.length, 1, `the chimes said ${chimes.length} times on Help: ${trace(said)}`);
  assert.equal(chimes[0].text, ROW);
});

test('Help: the kit\'s chime tip said first, the level\'s row after it in the same stage says nothing (once a stage on Help)', () => {
  const at = play('teach', [], 0).firstChime;
  const { said } = play('teach', [{ x: at + 700, text: ROW, teach: true, thing: 'chimes' } as never], at + 2600);
  const chimes = said.filter(aboutChimes);
  assert.equal(chimes.length, 1, `the chimes said ${chimes.length} times on Help: ${trace(said)}`);
  assert.equal(chimes[0].key, 'engine:w4.chime');
});
