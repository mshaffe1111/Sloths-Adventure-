/**
 * ENG-CARDLIFE job 4 (the lead, 12-19 6:54 PM): ONE CARD PER GUST, every stage. DIRECT-49's page play on 4-9's fourth ring (t-direct-49
 * 0eb16fe9c) said the kit's chime tip "Chimes! Wind's coming." and about 4 s later the zone's gust line "Gusts blow on a beat. Watch the
 * leaves.": two cards about one gust. 4-4's storm already says one (stormRow.test: the zone's line first, then no chime tip); here the order
 * is the other one. The rule: once the kit's chime tip has been sent for a gust lane, that lane's gust line is not (engine.ts gustCarded).
 * The other order (the gust line, then the chime tip) keeps both: gustRow.test 4-5 and chimeOnce.test 2, 5 pin it.
 * The REAL engine on the first-gust toy (direct/gustHarness.ts: a chime post where the lane starts): he stands by the chime until it rings
 * in a gust's warning (the kit's tip is sent), then walks on through the lane. What the engine SENDS to Dot (callbacks.onGuide) is read.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { GUST_ROW as G, GUST_TOY, gustToyLayout } from './direct/gustHarness.ts';
import { ZONE_LINE } from './dotTips.ts';
import { forgetSent } from './tipMemory.ts';
import { markSkillSeen } from './dotGuideHelp.ts';
import { engineGuideLine } from './dotLines.ts';
import { FADE_K, GuideQueue, TIPS_GAP_MS, readMs } from './dotGuide.ts';

type Setting = 'normal' | 'easy';
const CHIME_TIP = /Chimes! Wind's coming\.|Hear the chimes\? The wind is coming/;

/** his walk: stand at `wait` for `waitF` frames, then walk on 5 px a frame to past the lane; returns what the engine sent Dot, with his x */
function sends(s: Setting, wait: number, waitF: number, taught = false): Array<{ text: string; x: number }> {
  setDifficulty(s);
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent();
  // (gusts taught on this save already, in an earlier stage (4-2's first gust): the lead's ruling (B))
  if (taught) markSkillSeen('mech:gusts');
  DIRECT_LEVELS[GUST_TOY] = { id: GUST_TOY, layouts: [{ normal: gustToyLayout('normal'), easy: gustToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(GUST_TOY), () => {
      const r = new RealPlay(GUST_TOY, 1);
      const out: Array<{ text: string; x: number }> = [];
      let x = wait;
      const cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, sec: number, passed?: boolean) => void } }).callbacks;
      cb.onGuide = (text, _sec, passed) => { if (!passed && text) out.push({ text, x: Math.round(x) }); };
      for (let i = 0; i < waitF + 600; i++) {
        if (i >= waitF && x < G.lane1 + 200) x += 5;
        r.stand(x, G.floor);
        r.frame({});
      }
      return out;
    });
  } finally {
    delete DIRECT_LEVELS[GUST_TOY];
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`ONE card per gust (${s}): gusts taught on this save, the chime tip said first, the lane's gust line is not said after it`, () => {
    // (he waits in sight of the chime post, 560 px before it and so out of the zone line's reach (420 px before the lane), until it rings in a warning: the 4-9 order)
    const said = sends(s, G.chime - 560, 30 * 12, true);
    const tip = said.findIndex((c) => CHIME_TIP.test(c.text));
    assert.ok(tip >= 0, `the chime tip is sent while he waits: ${JSON.stringify(said)}`);
    const gust = said.filter((c) => c.text === ZONE_LINE.wind);
    assert.equal(gust.length, 0, `${s}: no gust line after the chime tip for the same lane: ${JSON.stringify(said)}`);
  });
  test(`ruling (B) (${s}): gusts NOT yet taught (a fresh save), the chime tip first: the gust line is still said after it (a first-time teach is never dropped)`, () => {
    const said = sends(s, G.chime - 560, 30 * 12);
    const tip = said.findIndex((c) => CHIME_TIP.test(c.text)), gust = said.findIndex((c) => c.text === ZONE_LINE.wind);
    assert.ok(tip >= 0 && gust > tip, `${s}: the tip, then the gust line: ${JSON.stringify(said)}`);
  });
  test(`pin (${s}): walking straight in, the lane's first card is still the gust line, byte for byte (4-2's first gust; the chime tip after it is gustRow's and chimeOnce's pin)`, () => {
    const said = sends(s, G.spawn, 0);
    const first = said.find((c) => CHIME_TIP.test(c.text) || c.text === ZONE_LINE.wind);
    assert.equal(first?.text, 'Gusts blow on a beat. Watch the leaves.', `${s}: ${JSON.stringify(said)}`);
  });
}

// (the lead, 12-19 7:43 PM: the 4-6 order on the page, both shapes: the lane's gust line is SENT first (x 11,302) and waits in Dot's queue
//  behind the card up; the kit's chime tip, sent after it (x 11,687), goes up FIRST; then the gust line came up after it: two cards for one
//  gust. Through the page's queue (engineGuideLine, GuideQueue on the phone: FADE_K, readDone, seesScreen, cards tapped once read): when
//  the lane's chime tip goes up, the lane's gust line still waiting is not said)
const ID = '4-6';
const lineOf = (text: string, o: Parameters<typeof engineGuideLine>[2]) => engineGuideLine(text, ID, { dot: true, ms: 3600, ...o })!;
function queueOrder(withLane: boolean, taught: boolean) {
  const q = new GuideQueue(true, TIPS_GAP_MS);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  // (a short card up first (its read 4 s): on the page the gust line waited 8.2 s, inside its 9 s wait; a longer card here lets it run out
  //  by time and the toy proves nothing)
  const up = lineOf('Watch the mist, Pokey.', { teach: true });
  // (gusts already taught: DotSay.say strips a taught thing's mech, dotSay.ts, so the line waiting carries none)
  const g0 = lineOf(ZONE_LINE.wind, { pastX: 12260, ...(withLane ? { gustLane: 0 } : {}) });
  const gust = taught ? { ...g0, mech: undefined } : g0;
  const chime = lineOf("Chimes! Wind's coming.", { thing: 'chimes', ...(withLane ? { gustLane: 0 } : {}) });
  const started: string[] = [];
  for (let ms = 0; ms < 40000; ms += 33) {
    if (ms === 2970) q.push(up, ms);
    if (ms === 4983) q.push(gust, ms);
    if (ms === 5016) q.push(chime, ms);
    q.tick(ms, { danger: false, moveCount: () => 0, px: 11000 + ms / 10 });
    if (q.cur && !q.cur.onScreen && ms - q.cur.startedAt >= 600) q.onScreen(ms);
    if (q.cur && ms - q.cur.startedAt >= readMs(q.cur.line.text)) q.tap(ms);
    for (const e of q.drain()) if (e.type === 'start') started.push(e.show.line.text);
  }
  return started;
}
test('ONE card per gust, the 4-6 order (gusts taught): the gust line sent first waits, the chime tip goes up first, the gust line is not said after it', () => {
  const said = queueOrder(true, true);
  const c = said.indexOf("Chimes! Wind's coming."), g = said.indexOf(ZONE_LINE.wind);
  assert.ok(c >= 0, `the chime tip is said: ${JSON.stringify(said)}`);
  assert.ok(g < 0 || g < c, `no gust line after the chime tip: ${JSON.stringify(said)}`);
  assert.equal(g, -1, `the 4-6 order (the tip up first): ${JSON.stringify(said)}`);
});
test('ruling (B), the 4-6 order with gusts NOT yet taught: the chime tip up first, then the gust line (a first-time teach is never dropped)', () => {
  const said = queueOrder(true, false);
  const c = said.indexOf("Chimes! Wind's coming."), g = said.indexOf(ZONE_LINE.wind);
  assert.ok(c >= 0 && g > c, `the tip, then the gust line: ${JSON.stringify(said)}`);
});
