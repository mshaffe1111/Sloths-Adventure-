/**
 * ENG-CARDLIFE job (3) (the lead's GO, 12-19 5:59 PM): A CUT CARD'S COMEBACK HAS A LIMIT. A card a must or a warning cuts short comes back
 * to be read in full (dotGuide.ts push), and nothing dropped it by place: 4-8 on the page (REL-48's trace on f0aef5788, kid Easy sideways)
 * the rocks teach (laid x 560, landed x 730) was cut by the rock-hit line at x 1,842, came BACK at x 3,300 and held the box to 4,374: the
 * collar say (laid x 3,960) landed 697 px past its spot.
 * The rule: a coming-back card that is not urgent is dropped once he is more than LATE.px past where it first went up. A must is never
 * dropped; a card cut near its spot still comes back in full; on a climb (x stands still) nothing drops.
 * Driven as the page drives the queue: Dot lands 0.6 s after a card starts (onScreen), a tick every 33 ms, his x by game time.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, LATE, TIPS_GAP_MS, type GuideLine, type TickEnv } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';

const ROCKS = engineGuideLine('Rocks again! Wait under the ledge till they fall.', '4-8', { teach: true, ms: 3600 })!;
const COLLAR = engineGuideLine("That collar. That's his.", '4-8', { teach: true, ms: 3600 })!;
const OUCH = engineGuideLine('Ouch! Lift your thumb before the shadow.', '4-8', { ms: 3600 })!;
const OUCH_MUST = engineGuideLine('Ouch! Lift your thumb before the shadow.', '4-8', { ms: 3600, warn: true })!;
const LOCK: GuideLine = { key: 'engine:toy.lock', text: "Sealed: ring all three bells first. I'll wait!", kind: 'must', who: 'Dot', source: 'engine' };

interface Ev { key: string; t: number; x: number; type: string; why?: string }
/** sends: each line once he reaches its x (or at its time t); xAt: his x by game time */
function play(xAt: (t: number) => number, sends: { line: GuideLine; x?: number; t?: number }[], until = 40): { ev: Ev[]; landed: Ev[] } {
  const q = new GuideQueue(true, TIPS_GAP_MS);
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const ev: Ev[] = [], landed: Ev[] = [];
  const sent = new Set<number>();
  const up = new Set<number>();
  for (let ms = 3000; ms <= until * 1000 + 3000; ms += 33) {
    const t = (ms - 3000) / 1000;
    const x = xAt(t);
    sends.forEach((s, i) => {
      if (sent.has(i) || (s.x !== undefined ? x < s.x : t < (s.t ?? 0))) return;
      sent.add(i);
      q.push(s.line, ms);
    });
    const env: TickEnv = { danger: false, moveCount: () => 0, px: x };
    const cur = q.tick(ms, env);
    if (cur && !up.has(cur.n) && ms - cur.startedAt >= GUIDE.flyMs) { up.add(cur.n); q.onScreen(ms); landed.push({ key: cur.line.key, t, x, type: 'landed' }); }
    for (const e of q.drain()) ev.push({ key: e.show.line.key, t, x, type: e.type, ...(e.type === 'end' ? { why: e.why } : {}) });
  }
  return { ev, landed };
}
const starts = (r: { ev: Ev[] }, k: string) => r.ev.filter((e) => e.type === 'start' && e.key === k);
/** the kid's walk from x 400 at 270 px/s (4-8 kid Easy sideways, about) */
const walk = (speed: number, from = 400) => (t: number) => from + speed * t;

test('4-8: the rocks teach cut by the rock-hit line 1,100 px past where it went up does not come back; the collar lands at its spot', () => {
  const r = play(walk(270), [{ line: ROCKS, x: 560 }, { line: OUCH, x: 1842 }, { line: COLLAR, x: 3960 }]);
  const cut = r.ev.find((e) => e.key === ROCKS.key && e.type === 'end');
  assert.equal(cut?.why, 'cut', 'the rock-hit line cuts the rocks teach mid-read');
  assert.equal(starts(r, ROCKS.key).length, 1, `not back: ${starts(r, ROCKS.key).map((s) => `x${Math.round(s.x)}`).join(', ')}`);
  const col = r.landed.find((e) => e.key === COLLAR.key);
  assert.ok(col && col.x - 3960 <= 600, `the collar lands within 600 px: x${col && Math.round(col.x)}`);
});

test('the same when the rock-hit line is a must (stageWarn)', () => {
  const r = play(walk(270), [{ line: ROCKS, x: 560 }, { line: OUCH_MUST, x: 1842 }, { line: COLLAR, x: 3960 }]);
  assert.equal(starts(r, ROCKS.key).length, 1);
  assert.ok(starts(r, OUCH_MUST.key).length === 1, 'the must is said');
});

test('pin: a card cut near its spot still comes back in full', () => {
  // (hit 200 px past it; he stands while hurt, then walks on slowly)
  const xAt = (t: number) => (t < 2 ? 400 + 270 * t : t < 6 ? 940 : 940 + 60 * (t - 6));
  const r = play(xAt, [{ line: ROCKS, x: 560 }, { line: OUCH, x: 900 }]);
  const s = starts(r, ROCKS.key);
  assert.equal(s.length, 2, 'it comes back once');
  const back = r.ev.find((e) => e.key === ROCKS.key && e.type === 'end' && e.t > s[1].t);
  assert.ok(back && back.why !== 'cut', `read in full: ${back?.why}`);
});

test('pin: a must cut by another must is never dropped, however far he goes', () => {
  // (ENG-MUST: a new must comes in over a must card once it has had its minimum time; the one cut comes back after)
  const r = play(walk(400), [{ line: LOCK, t: 0 }, { line: OUCH_MUST, t: 2.5 }], 30);
  const s = starts(r, LOCK.key);
  assert.ok(r.ev.some((e) => e.key === LOCK.key && e.type === 'end' && e.why === 'cut'), 'the lock line is cut');
  assert.equal(s.length, 2, `the must comes back: ${s.map((e) => `x${Math.round(e.x)}`).join(', ')}`);
  assert.ok(s[1].x - s[0].x > LATE.px, 'and it was far past where it went up');
});

test('pin: on a climb (x stands still) a cut card comes back', () => {
  const r = play(() => 5000, [{ line: ROCKS, t: 0 }, { line: OUCH, t: 2 }], 30);
  assert.equal(starts(r, ROCKS.key).length, 2);
});
