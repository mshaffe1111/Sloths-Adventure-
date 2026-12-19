/**
 * ENG-CARDLIFE job (1) (the lead's GO, 12-19 5:58 PM): A CARD'S LIFE. On the phone (FADE_K, readDone) a card left unread stayed its 3x
 * (dotGuide.ts holdFor) and left early only for the level's next line (ownOf) or, via handOff, for a line waiting that may start, which
 * Pokey in danger (in the air over 0.3 s, DotGuide.tsx) refused. 4-7 on the page (DIRECT-47, t-direct-47 78969cc65): the roads card
 * "Jump at the edge for the high road!" (readMs 5.5 s) stayed 16 s.
 * The rule: a card that is not urgent leaves once it has had its whole reading time AND he has moved on, LATE.px from where it landed. A
 * slow reader standing still keeps the 3x; a must waits for its tap; nothing ends before its reading time (no flicker).
 * The queue is driven as the page drives it: Dot lands 0.6 s after a card starts (onScreen), his x by game time, a tick every 33 ms.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, LATE, readMs, TIPS_GAP_MS, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';

const ROADS = engineGuideLine('Jump at the edge for the high road!', '4-7', { teach: true, ms: 3600 })!;
const ASIDE: GuideLine = { key: 'story:L', text: 'The petal on his wrist warms, as if it knows this place.', kind: 'story', who: 'Petal', source: 'story', waitMs: 60000 };
const MUST: GuideLine = { key: 'engine:toy.must', text: "Sealed: find all three bells first. I'll wait!", kind: 'must', who: 'Dot', source: 'engine' };

interface Run { ends: { key: string; t: number; up: number; why: string; x: number }[]; starts: { key: string; t: number; x: number }[] }
/** play `first` from x 13000 (it starts at once, he is in its spot), `then` queued at game time `at` s; speed px/s; danger from `dangerAt` s */
function play(first: GuideLine, o: { speed: number; then?: GuideLine; at?: number; danger?: (t: number) => boolean; until?: number }): Run {
  const q = new GuideQueue(true, TIPS_GAP_MS);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const run: Run = { ends: [], starts: [] };
  const landed = new Map<number, number>();
  let queued = false;
  for (let ms = 3000; ms <= (o.until ?? 30) * 1000 + 3000; ms += 33) {
    const t = (ms - 3000) / 1000;
    const x = 13000 + o.speed * t;
    if (ms === 3000) q.push(first, ms);
    if (o.then && !queued && t >= (o.at ?? 0)) { q.push(o.then, ms); queued = true; }
    const env: TickEnv = { danger: o.danger?.(t) ?? false, moveCount: () => 0, px: x };
    const cur = q.tick(ms, env);
    if (cur && !landed.has(cur.n) && ms - cur.startedAt >= GUIDE.flyMs) { landed.set(cur.n, ms); q.onScreen(ms); }
    for (const e of q.drain()) {
      if (e.type === 'start') run.starts.push({ key: e.show.line.key, t, x });
      else run.ends.push({ key: e.show.line.key, t, up: (ms - (landed.get(e.show.n) ?? ms)) / 1000, why: e.why, x });
    }
  }
  return run;
}
const read = (l: GuideLine) => readMs(l.text) / 1000;

test('a laid card he has walked on from leaves once read, and the line waiting shows (not its 3x)', () => {
  // (the aside is queued 1.5 s before the card's reading time is up: under ruling 2's window (LATE.px from where it was queued) it still
  //  has its moment when the card leaves. One queued sooner is dropped by that window: named in the REPORT, the lead's)
  const r = play(ROADS, { speed: 250, then: ASIDE, at: 5 });
  const end = r.ends.find((e) => e.key === ROADS.key);
  assert.ok(end, 'the roads card ends');
  assert.equal(end!.why, 'read');
  assert.ok(end!.up >= read(ROADS), `never before its reading time (${end!.up} s up, read ${read(ROADS)} s)`);
  assert.ok(end!.up <= read(ROADS) + 0.1, `it leaves at its reading time once he has moved on: up ${end!.up} s (the 3x is ${read(ROADS) * FADE_K} s)`);
  const aside = r.starts.find((s) => s.key === ASIDE.key);
  assert.ok(aside, 'the aside waiting behind it is said');
  assert.ok(aside!.t - end!.t <= GUIDE.breathMs / 1000 + 0.1, `a breath after it: ${aside!.t - end!.t} s`);
});

test('in danger (in the air) too: the card read and walked past leaves; the line waiting starts once he is out of danger', () => {
  const r = play(ROADS, { speed: 250, then: ASIDE, at: 5, danger: (t) => t > 2 && t < 7 });
  const end = r.ends.find((e) => e.key === ROADS.key)!;
  assert.ok(end.up >= read(ROADS) && end.up <= read(ROADS) + 0.1, `up ${end.up} s, read ${read(ROADS)} s`);
  const aside = r.starts.find((s) => s.key === ASIDE.key);
  assert.ok(aside && aside.t >= 7 && aside.t <= 7 + 0.1, `the aside once out of danger: ${aside?.t}`);
});

test('pin: a slow reader standing still keeps the card its 3x (R-165.175)', () => {
  const r = play(ROADS, { speed: 0, then: ASIDE, at: 30, until: 25 });
  const end = r.ends.find((e) => e.key === ROADS.key)!;
  assert.ok(Math.abs(end.up - Math.max(read(ROADS) * FADE_K, 3.6)) <= 0.1, `up ${end.up} s`);
});

test('pin: a card he has walked on from but not yet read is never cut short (no flicker)', () => {
  const r = play(ROADS, { speed: 1000, then: ASIDE, at: 1 });
  const end = r.ends.find((e) => e.key === ROADS.key)!;
  assert.ok(end.up >= read(ROADS), `up ${end.up} s, read ${read(ROADS)} s`);
  assert.ok(r.ends.every((e) => e.why !== 'cut' || e.up >= 0.5), 'nothing on screen under 0.5 s and cut');
});

test('pin: a must waits for its tap: walked on from and read, it keeps its 3x', () => {
  const r = play(MUST, { speed: 250, until: 40 });
  const end = r.ends.find((e) => e.key === MUST.key)!;
  assert.ok(end.up >= read(MUST) * FADE_K - 0.1, `up ${end.up} s, 3x ${read(MUST) * FADE_K} s`);
});

test('the measure is LATE.px from where it landed', () => {
  // at 100 px/s he is LATE.px on 6 s after it lands: past its reading time (5.5 s), so it leaves then, not at 5.5 s. Nothing waits (a
  //  line waiting would take the card at its reading time by handOff): only the card's life ends it
  const r = play(ROADS, { speed: 100 });
  const end = r.ends.find((e) => e.key === ROADS.key)!;
  const movedAt = LATE.px / 100;
  assert.ok(end.up >= movedAt - 0.1 && end.up <= movedAt + 0.1, `up ${end.up} s, moved on at ${movedAt} s after landing`);
});
