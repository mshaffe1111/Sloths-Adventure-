/**
 * AN ASIDE THAT BELONGS TO A PLACE (wayside.ts WayBox; DIRECT-68 and the lead, 12-23): said once he stands there, gone, up or waiting, about a second after
 * his feet leave its height, said again there if he had not had time to read it; the fern's hint after it, at the same place, never at the start. Played as
 * the page plays it (DotGuide.tsx: a check every 200 ms, Dot lands 0.6 s after a card starts, Tips' 30 s gap), on 6-8's own row.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FADE_K, GUIDE, GuideQueue, readMs, TIPS_GAP_MS, type GuideLine } from './dotGuide.ts';
import { dueLine, PLACE, standsIn, stageLine, wayBox, wayCard, WayPlace } from './wayside.ts';

const [W, M] = [6, 8], BOX = wayBox(W, M)!, SHELF = BOX.y0, MID = (BOX.x0 + BOX.x1) / 2;
type At = { px: number; py: number; air?: boolean };
/** his way by the second; what went up and came down, and when (s) */
function play(at: (t: number) => At, secs: number): Array<{ key: string; on: number; off: number }> {
  const q = new GuideQueue(true, TIPS_GAP_MS), place = new WayPlace(BOX), shown = { L: false, F: false }, log: Array<{ key: string; on: number; off: number }> = [];
  q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  let landed = -1, last = 0;
  for (let ms = 0; ms < secs * 1000; ms += 33) {
    const { px, py, air } = at(ms / 1000), cur = q.tick(ms, { danger: false, moveCount: () => 0, px, py });
    if (cur && landed !== cur.n && ms - cur.startedAt >= GUIDE.flyMs) { landed = cur.n; q.onScreen(ms); }
    if (ms - last >= 200) {
      if (place.step(py, ms - last)) for (const f of ['L', 'F'] as const) if (q.leave(`story:${f}`, ms)) shown[f] = false;
      last = ms;
      const due = dueLine({ world: W, mini: M, ratio: 0.9, playedMs: ms, px, py, offFeet: !!air, shownL: shown.L, shownH: true, fernOpen: true, shownF: shown.F, lineUnread: q.unread('story:L', ms) });
      if (due && !q.has(`story:${due.flag}`)) {
        shown[due.flag as 'L' | 'F'] = true;
        q.push({ key: `story:${due.flag}`, text: due.line.text, kind: due.flag === 'F' ? 'info' : 'story', who: due.line.who, source: 'story', ...wayCard(due.flag) } as GuideLine, ms);
      }
    }
    for (const e of q.drain()) if (e.type === 'start') log.push({ key: e.show.line.key, on: ms / 1000, off: Infinity }); else log.findLast((l) => l.key === e.show.line.key)!.off = ms / 1000;
  }
  return log;
}
const below = { px: MID, py: SHELF + 600 }, there = { px: MID, py: SHELF };

test('said where he stands in it: not past it, not in the air over it, not at the start, nor at a share of the road', () => {
  assert.ok(standsIn(BOX, MID, SHELF, true));
  for (const [x, y, feet] of [[BOX.x0 - 5, SHELF, true], [BOX.x1 + 5, SHELF, true], [MID, SHELF + 40, true], [MID, SHELF - 40, true], [MID, SHELF, false]] as const) assert.equal(standsIn(BOX, x, y, feet), false, `${x}, ${y}, ${feet}`);
  assert.deepEqual(play(() => below, 60), [], 'below it all through: nothing, the fern neither');
});

test('on the shelf: his line, whole, and then the fern', () => {
  const log = play((t) => (t < 10 ? below : there), 60), read = readMs(stageLine(W, M)!.text) / 1000;
  assert.deepEqual(log.map((l) => l.key), ['story:L', 'story:F']);
  assert.ok(log[0].on >= 10 && log[0].on < 10.6, `up at ${log[0].on}`);
  assert.ok(log[1].on - log[0].on >= read && log[1].on - log[0].on < read + 2, `the fern ${(log[1].on - log[0].on).toFixed(1)} s after it, read in ${read}`);
});

test('he climbs on before he has read it: gone about a second later, waiting ones too; back there, it is said again, once', () => {
  const log = play((t) => (t < 5 ? below : t < 9 ? there : t < 30 ? { px: MID, py: SHELF - 500 } : there), 90);
  assert.equal(log[0].key, 'story:L');
  // (looked at every 0.2 s, as the page does)
  assert.ok(Math.abs(log[0].off - 9 - PLACE.leftMs / 1000) <= 0.3, `gone at ${log[0].off}`);
  assert.ok(!log.some((l) => l.on > 10.5 && l.on < 30), 'nothing on the way up');
  assert.deepEqual(log.slice(1).map((l) => l.key), ['story:L', 'story:F']);
  assert.ok(log[1].on >= 30);
});

test('a hop, or a short drop and back, does not take it; read, it is not said again', () => {
  const hop = play((t) => (t < 5 ? below : (t % 2) < 0.7 ? { px: MID, py: SHELF - 90, air: true } : there), 13);
  assert.equal(hop.filter((l) => l.key === 'story:L').length, 1);
  assert.ok(hop[0].off > 11, `up till ${hop[0].off}`);
  const again = play((t) => (t < 5 ? below : t < 16 ? there : t < 25 ? below : there), 120);
  assert.equal(again.filter((l) => l.key === 'story:L').length, 1, 'read once');
});
