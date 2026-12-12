/**
 * 3-8's bead-room lines (ENG-BEADLINE, the lead 12-11, two page plays on t-direct-38 5b81ec895):
 *  (2) the dark's fallback "So dark. Follow the fireflies." is FALSE in a bead room (no fireflies: the carried glow-bead is that dark's
 *      light): dotTips zoneLineHushed is silent where a bead room's box covers the dark, as ENG-36L made it for the lamp;
 *  (1) the room's hold line (3-8's bead row `say` -> RoomTips.hold; its words read from the row, LINES_38.bead, never pinned here) is a STORY row: sent bare by the kit's tip it was
 *      story chatter Tips (Normal's default) drops, and the room hush held it; it is now said as the level's own line (sayLaid).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoneLineHushed } from './dotTips.ts';
import { isStoryRow } from './dotLines.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { LINES_38 } from './direct/level38.ts';

/** 3-8's hold line, as its row says it (a level's words are read from the level, never written into an engine test: the lead's ruling 12-11) */
const HOLD = LINES_38.bead;

const dark = { kind: 'dark', x0: 300, x1: 3000 };

test('(2) a dark zone a bead room covers says no fallback; outside one, and the lamp\'s rule, exactly as before', () => {
  assert.equal(zoneLineHushed(dark, undefined, [{ x0: 200, x1: 9000 }]), true, 'covered by a bead room: silent');
  assert.equal(zoneLineHushed(dark, undefined, [{ x0: 4000, x1: 9000 }]), false, 'a bead room elsewhere: said');
  assert.equal(zoneLineHushed(dark, undefined, []), false);
  assert.equal(zoneLineHushed(dark, undefined), false, 'no bead rooms: as before');
  assert.equal(zoneLineHushed({ kind: 'spore', x0: 300, x1: 3000 }, undefined, [{ x0: 200, x1: 9000 }]), false, 'another zone\'s line is not hushed');
  // (the lamp, ENG-36L: a still dark the lamp runs through)
  assert.equal(zoneLineHushed({ ...dark, lights: [{ sleep: true }] }, [{ x0: 0, x1: 5000 }]), true);
  assert.equal(zoneLineHushed(dark, [{ x0: 0, x1: 5000 }]), false, 'the lamp hushes only the still dark, as before');
});

/** the lines the engine hands the page, with their options (engine.ts guide -> callbacks.onGuide) */
const spy = (rp: RealPlay) => {
  const said: Array<{ text: string; o?: { laid?: boolean; who?: string } }> = [];
  const cb = (rp.e as unknown as { callbacks: { onGuide?: (t: string, s: number, p?: boolean, o?: object) => void } }).callbacks;
  const was = cb.onGuide;
  cb.onGuide = (t, s, p, o) => { said.push({ text: t, o: o as never }); was?.(t, s, p, o); };
  return said;
};

test('(1) a room tip that is a story row is said as the level\'s own line (laid, Dot); any other room tip as before', () => {
  assert.equal(isStoryRow(HOLD, '3-8'), true);
  assert.equal(isStoryRow('Hold jump to go higher', '3-8'), false, 'a tip row is no story row');
  const rp = new RealPlay('3-8', 1);
  const said = spy(rp);
  const host = (rp.e as unknown as { kitHost(): { tip(k: string, t: string, s: number): void } }).kitHost();
  host.tip('kit:test:hold', HOLD, 4);
  host.tip('kit:test:enter', 'Hold jump to go higher', 4);
  const warm = said.find((q) => q.text === HOLD);
  assert.ok(warm && warm.o?.laid && warm.o.who === 'Dot', `the hold line laid by Dot: ${JSON.stringify(warm)}`);
  const other = said.find((q) => q.text === 'Hold jump to go higher');
  assert.ok(other && !other.o?.laid, 'a tip row stays a tip');
});

for (const s of ['normal', 'easy'] as const) {
  test(`(2) ${s}: walking into 3-8's dark from the start, the engine never says the firefly fallback`, () => {
    setDifficulty(s);
    const rp = new RealPlay('3-8', 1);
    const said = spy(rp);
    for (let f = 0; f < 30 * 12; f++) rp.frame({ right: true });
    assert.ok(!said.some((q) => /fireflies/i.test(q.text)), `${s}: ${said.map((q) => q.text).join(' | ')}`);
  });
}
