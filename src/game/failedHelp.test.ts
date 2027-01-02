// HELP FOR WHO HAS JUST FAILED IS SEEN (dotGuide.ts GuideLine.failed; the lead, 12-25). ENG-BOTS2's count over Worlds 1 to 7: of 235 such lines due after
// falls 181 were thrown away as "said before" (77%), on Tips and on Help alike (reference/qa-reports/ENG-BOTS2/unseen-help/README.md). Here on the page's
// own queue (GuideQueue as the phone sets it, DotSay, the ladder's and the watch's own senders), cards nobody taps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { FAILED, FADE_K, GuideQueue, type GuideLine, type TickEnv } from './dotGuide.ts';
import { DotSay } from './dotSay.ts';
import type { DotHelp } from './dotGuideHelp.ts';
import { deathCause, deathLine, ropeLine, StruggleWatch, waterWarned } from './dotGuideWatch.ts';
import { engineGuideLine } from './dotLines.ts';
import { helpGuideLine, MOVE_LINES, pushHelpLine, rungSaid } from './helpLadder.ts';

const RIVER = "This river's deep. Don't touch the water!", RISING = 'The water is rising! Free them and get back to the bank!', JUMP = MOVE_LINES.single.touch;
/** the page's queue on a setting; `at` runs what is sent at each time (ms), and what starts comes back with its time */
function page(help: DotHelp, at: Array<[number, (p: { q: GuideQueue; dot: DotSay; now: number }) => void]>, until: number, env: (now: number) => Partial<TickEnv> = () => ({})): Array<{ t: number; text: string }> {
  const q = new GuideQueue(true), dot = new DotSay(q, help, new Set(), new Set()), out: Array<{ t: number; text: string }> = [];
  q.fadeK = FADE_K;
  q.readDone = q.seesScreen = true;
  let started = 0;
  for (let now = 0, i = 0; now < until; now += 33) {
    for (; i < at.length && at[i][0] <= now; i++) at[i][1]({ q, dot, now });
    const c = q.tick(now, { danger: false, moveCount: () => 0, ...env(now) });
    for (const ev of q.drain()) if (ev.type === 'start') { started = now; out.push({ t: now, text: ev.show.line.text }); }
    if (c && now - started >= 600) q.onScreen(now);
    dot.keep(now);
  }
  return out;
}
/** the ladder's line (its third put-back at a piece); `plain`: as it was, a line like any other */
const rung = (text = JUMP, plain = false) => ({ q, now }: { q: GuideQueue; now: number }) => {
  const l = helpGuideLine(text, 'reminders', 6000) as GuideLine;
  pushHelpLine(q, plain ? { ...l, failed: undefined } : l, now);
};
/** a second life lost at x, as DotGuide.tsx says it */
const death = (w: StruggleWatch, x: number, help: DotHelp, plain = false) => ({ dot, now }: { dot: DotSay; now: number }) => {
  const h = w.death(x, 600, 'fall', help === 'teach');
  if (h) dot.say({ key: h.key, text: h.text, kind: 'struggle', who: 'Dot', source: 'struggle', topic: 'gap', ...(plain ? {} : { failed: true as const, pastX: x }) }, now);
};
const seen = (o: Array<{ text: string }>, text: string) => o.filter((q) => q.text === text).length;

test('he fails at nine places of one level: he is helped at all nine, on Tips and on Help; planted: as it was, at the first alone', () => {
  for (const help of ['reminders', 'teach'] as const) for (const plain of [false, true]) {
    const nine = Array.from({ length: 9 }, (_, i) => 5000 + i * 20000);
    assert.equal(seen(page(help, nine.map((t) => [t, rung(JUMP, plain)]), 200000), JUMP), plain ? 1 : 9, `the ladder's, ${help}${plain ? ', as it was' : ''}`);
    const w = new StruggleWatch(), twice = nine.flatMap((t, i) => [0, 6000].map((d) => [t + d, death(w, 3000 + i * 1500, help, plain)] as [number, ReturnType<typeof death>]));
    assert.equal(seen(page(help, twice, 200000), deathLine('fall', help === 'teach')), plain ? 1 : 9, `after a second life lost, ${help}${plain ? ', as it was' : ''}`);
  }
});

test('and at one place never twice: the third life lost there brings no second line', () => {
  const w = new StruggleWatch();
  assert.equal(seen(page('reminders', [5000, 15000, 25000, 35000, 45000].map((t) => [t, death(w, 3000, 'reminders')]), 60000), deathLine('fall', false)), 1);
});

test('it is up within a second, a line only just begun and gone, or while he blinks from his fall; planted: as it was it waits out Tips\' 30 s, or is lost', () => {
  const TIP = engineGuideLine(RIVER, '2-1', { dot: true, ms: 5000, warn: true })!;
  const blinks = (now: number) => ({ danger: now >= 14000 && now < 16500 });
  for (const plain of [false, true]) {
    const w = new StruggleWatch(), o = page('reminders', [[3000, ({ dot, now }) => { dot.say(TIP, now); }], [9000, ({ q, now }) => q.tap(now)], [9000, death(w, 3000, 'reminders', plain)], [14000, death(w, 3000, 'reminders', plain)]], 60000, blinks);
    assert.equal(o[0].text, TIP.text);
    const t = o.find((q) => q.text === deathLine('fall', false))?.t ?? Infinity;
    if (plain) assert.ok(t > 16000, `as it was: ${t}`); else assert.ok(t <= 15000, `up at ${t}, due at 14000`);
  }
  const w = new StruggleWatch();
  assert.deepEqual(page('quiet', [[5000, death(w, 3000, 'quiet')], [9000, death(w, 3000, 'quiet')]], 20000), [], 'Quiet stays quiet');
});

test('the river\'s own warning, unread, makes way once he has been in the river; another warning keeps its place, and so does it for who fell elsewhere', () => {
  const warn = (text: string) => ({ dot, now }: { dot: DotSay; now: number }) => { dot.say(engineGuideLine(text, '2-1', { dot: true, ms: 5000, warn: true })!, now); };
  const inWater = (w: StruggleWatch) => (p: { q: GuideQueue; dot: DotSay; now: number }) => { waterWarned(p.q, p.now); death(w, 3000, 'reminders')(p); };
  const run = (text: string, wet: boolean) => { const w = new StruggleWatch(); w.death(3000, 600, 'fall'); return page('reminders', [[5000, warn(text)], [7000, wet ? inWater(w) : death(w, 3000, 'reminders')]], 60000).find((q) => q.text === deathLine('fall', false))?.t ?? Infinity; };
  assert.ok(run(RIVER, true) <= 7100, `the river: ${run(RIVER, true)}`);
  assert.ok(run(RISING, true) <= 7100, `the flood, 2-8: ${run(RISING, true)}`);
  for (const [text, wet] of [['Steaming tea burns! Wait under the table.', true], [RIVER, false]] as const) assert.ok(run(text, wet) > 10000, `${text} keeps its place: ${run(text, wet)}`);
});

test('he has got past the place while it waited: it is dropped, never said of a thing behind him', () => {
  const card: GuideLine = { key: 'must', text: 'The door is shut. Find the last of the three friends first.', kind: 'must', who: 'Dot', source: 'engine' }, w = new StruggleWatch();
  w.death(3000, 600, 'fall');
  const o = page('reminders', [[5000, ({ dot, now }) => { dot.say(card, now); }], [6000, death(w, 3000, 'reminders')], [12000, ({ q, now }) => q.tap(now)]], 40000, (now) => ({ px: now < 9000 ? 3000 : 3700, behind: (l) => l.pastX !== undefined && now >= 9000 }));
  assert.deepEqual(o.map((q) => q.text), [card.text]);
});

test('"had time to read" is time he has played: who falls every 2 s blinks all the time, her clock hardly moves, and the level\'s own line gives way all the same', () => {
  const ROPES = "Soldiers' ropes! Grab on. At the end, flick up and leap.", seenAt = (counts: boolean): number => {
    const q = new GuideQueue(true), dot = new DotSay(q, 'reminders', new Set(), new Set()), w = new StruggleWatch();
    q.fadeK = FADE_K;
    q.readDone = q.seesScreen = true;
    dot.say(engineGuideLine(ROPES, '4-4', { dot: true, ms: 5000, teach: true })!, 5000);
    let clock = 5000, up = 0;
    for (let played = 0; played < 40000; played += 33) {
      // (from 2 s on he falls every 2 s: he blinks for 1.8 s of them)
      const blinks = played > 2000 && played % 2000 < 1800;
      if (!blinks) clock += 33;
      if (Math.floor(played / 2000) !== Math.floor((played - 33) / 2000) && played > 2000 && played < 9000) death(w, 3000, 'reminders')({ dot, now: clock });
      const c = q.tick(clock, { danger: blinks, moveCount: () => 0, ...(counts ? { played } : {}) });
      if (c && (up += 33) >= 600) q.onScreen(clock);
      if (c?.line.text === deathLine('fall', false)) return played;
    }
    return Infinity;
  };
  assert.ok(seenAt(true) <= 9000, `his play counted: ${seenAt(true)}`);
  assert.ok(seenAt(false) > 20000, `planted, her clock alone: ${seenAt(false)}`);
});

test('nobody drowns in words: the ladder\'s line and the one after a second life lost, both due at once, start 6 s apart, and meanwhile a warning still comes', () => {
  for (const help of ['reminders', 'teach'] as const) for (const first of ['ladder', 'watch'] as const) {
    const w = new StruggleWatch(), d = death(w, 3000, help), a: [number, (p: { q: GuideQueue; dot: DotSay; now: number }) => void] = [5000, first === 'ladder' ? rung() : d], b: typeof a = [5000 + 33, first === 'ladder' ? d : rung()];
    w.death(3000, 600, 'fall');
    const DUCK = 'Here it comes! Slide down!', o = page(help, [a, b, [7000, ({ q, now }) => q.push({ key: 'w', text: DUCK, kind: 'danger', who: 'Dot', source: 'engine' }, now)]], 60000), at = [JUMP, deathLine('fall', help === 'teach')].map((x) => o.find((q) => q.text === x)?.t ?? NaN);
    assert.ok(Math.abs(at[0] - at[1]) >= FAILED.apartMs, `${help}, the ${first}'s first: ${JSON.stringify(o)}`);
    assert.ok(o.some((q) => q.text === DUCK && q.t < 7100), JSON.stringify(o));
  }
});

test('8-2\'s child: lost at a flower, gets on, lost again: the same words come again, for the piece has asked again', () => {
  const SLEEP = 'No way on? Sleep on it.', ask = ({ dot, now }: { dot: DotSay; now: number }) => { dot.say(engineGuideLine(SLEEP, '8-2', { dot: true, lost: { key: 'struggle:lost:dream' } })!, now); };
  assert.equal(seen(page('reminders', [[5000, ask], [45000, ask], [85000, ask]], 120000), SLEEP), 3);
});

test('"Wait for the log" only where there is one: any other water is a fall like any other', () => {
  const log = { x: 3300, y: 640, width: 200, height: 30, type: 'drift' }, at = { x: 3000, y: 600, foe: false };
  const cause = (platforms: object[], lostTo: '' | 'water' | 'pit' | 'hurt', p = at) => deathCause({ platforms, lostTo } as never, p, true);
  assert.equal(cause([log], 'water'), 'water');
  assert.equal(cause([], 'water'), 'fall');
  assert.equal(cause([{ ...log, x: 4200 }], 'water'), 'fall', 'too far on');
  assert.equal(cause([{ ...log, push: { min: 0, max: 9 } }], 'water'), 'pushLog');
  assert.equal(cause([{ x: 3050, y: 640, width: 130, height: 12, type: 'moving', pad: { by: 'beat', clock: 'p', look: 'small' } }], 'water'), 'breath');
  assert.equal(cause([], 'hurt', { ...at, foe: true }), 'foe');
  assert.equal(deathLine('fall', true), 'Flick up a little before the edge.');
});

const CREEP = 'Slide your thumb to creep along.';
test('who fell off a swinging vine is told to let it swing; off a rope, to creep along, or the level\'s own line about its ropes; whoever stood in between, the edge again', () => {
  const at = { x: 3000, y: 600, foe: false }, none = { platforms: [], lostTo: 'water' } as never;
  for (const lostTo of ['water', 'pit'] as const) for (const held of ['swing', 'rope'] as const) assert.equal(deathCause({ platforms: [], lostTo } as never, { ...at, held }, true), held);
  assert.equal(deathCause(none, { ...at, held: null }, true), 'fall');
  assert.equal(deathCause({ platforms: [], lostTo: 'hurt' } as never, { ...at, held: 'rope' }, false), 'other', 'hit while he hung there: no fall');
  for (const help of [false, true]) {
    assert.equal(deathLine('swing', help), 'Let it swing. Then flick up.');
    assert.equal(deathLine('rope', help), CREEP);
  }
  const v = new RealPlay('4-4', 1).e.guideView(emptyGuideView()), own = ropeLine(v)!;
  assert.equal(own.text, "Soldiers' ropes! Grab on. At the end, flick up and leap.");
  const w = new StruggleWatch();
  w.death(3000, 600, 'rope', false, undefined, own.text);
  assert.equal(w.death(3000, 600, 'rope', false, undefined, own.text)?.text, own.text);
  assert.equal(ropeLine(new RealPlay('3-5', 1).e.guideView(emptyGuideView())), undefined, 'ropes, and no line about them');
});

test('at a rope both helpers have the same words: he hears them once there, and again at the next rope', () => {
  const w = new StruggleWatch(), off = (x: number) => ({ dot, now }: { dot: DotSay; now: number }) => { const h = w.death(x, 600, 'rope'); if (h) dot.say({ key: h.key, text: h.text, kind: 'struggle', who: 'Dot', source: 'struggle', failed: true, pastX: x }, now); };
  const o = page('reminders', [[5000, off(3000)], [9000, off(3000)], [26500, (p) => { rungSaid(CREEP); rung(CREEP)(p); }], [50000, off(6000)], [54000, off(6000)]], 90000);
  assert.deepEqual(o.filter((q) => q.text === CREEP).map((q) => Math.round(q.t / 1000)), [9, 54], JSON.stringify(o));
});
