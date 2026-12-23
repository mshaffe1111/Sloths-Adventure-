/**
 * THE LAST SCENE OF 5-9 ON WHOLE PLAYS (DIRECT-59, 12-23; the lead's words after DIRECT-58's cold read: "he stands still at the last door for six
 * seconds"): eight bot plays and one put back twice more in the last room (a third miss at one door and the bot is lifted on, as firsttimer.ts lifts whoever is stuck: no try of his). The scene starts only once he stands on the last floor; what it shows is a try he really
 * travels in, whole unless it is very long; no room is counted a try for his drifting back over its way out; and then he stands where he stood.
 * Red on t-direct-59 5af95eb9e: a try of 0.2 s was shown in five of the eight.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAST_BOTS } from '../../tools/inspect/castBots.ts';
import { firstTimer } from '../../tools/inspect/firsttimer.ts';
import { EYE } from '../../tools/inspect/timingEye.ts';
import type { RealPlay } from './realPlay.ts';
import type { W5Play } from './w5Play.ts';
import { build59 } from './direct/level59.ts';
import { route59 } from './direct/level59Harness.ts';
import type { Setting } from './direct/lay.ts';
import { setDifficulty } from './difficulty.ts';
import { CROWD, setsOff, worthSeeing } from './w5Rooms.ts';

/** `lose`: so many misses of its own in the last room */
const PLAYS: Array<[string, Setting, number, number]> = [['child', 'normal', 1, 0], ['adult', 'normal', 1, 0], ['adult', 'normal', 2, 0], ['child', 'easy', 1, 0], ['kid', 'normal', 1, 0], ['adult', 'easy', 1, 0], ['middle', 'normal', 1, 0], ['expert', 'normal', 1, 0], ['adult', 'normal', 3, 2]];
for (const [bot, s, seed, lose] of PLAYS) {
  test(`${bot}, ${s}, seed ${seed}${lose ? `, and ${lose} misses in the last room` : ''}: the scene shows a real try, from where he stands`, (t) => {
    setDifficulty(s);
    const eye = EYE.on;
    EYE.on = 'all';
    try {
      const L = build59(s), spot = L.layout.beats.find((b) => b.crowd)!.crowd!;
      let sat = 0, missed = 0, stood = 0, seen = 0, lost = 0, since = 0, box = [Infinity, -Infinity, Infinity, -Infinity], home: { x: number; y: number } | null = null, back = false, was = '';
      firstTimer('5-9', seed, CAST_BOTS[bot][s]!, { route: route59(L.way), cap: 420, dotSetting: true, knows: ['double', 'jump', 'glide'], realInput: true, onFrame: (sim: RealPlay) => {
        const r = (sim.e as unknown as { w5: W5Play | null }).w5?.rooms, p = sim.p;
        if (!r) return;
        const last = r.row.rooms.length - 1;
        since = r.at === last ? since + 1 / 30 : 0;
        if (r.at === last && lost < lose && since > 1.5) { lost++; since = 0; r.miss('fall'); }
        const c = r.crowd;
        missed = r.misses;
        if (r.seated && !seen) sat += 1 / 30;
        if (c) {
          if (!seen) {
            home = { ...c.home };
            assert.ok(sat > CROWD.read - 0.2, `he sits in his own chair ${sat.toFixed(1)} s first`);
            assert.ok(Math.abs(c.home.y - spot.floor) < 6 && c.home.x === spot.seat, 'it starts from his chair');
            assert.ok(worthSeeing(c.made), `the try shown: ${c.made.secs.toFixed(1)} s`);
            assert.ok(c.from <= setsOff(c.made) + 0.01 || c.rate > CROWD.pace - 0.01 || Math.abs(c.secs - CROWD.secs) < 0.01, 'whole, from where he first goes, or its last part at the quickest');
            assert.equal(r.count[c.room], Math.max(...r.count.filter((_, i) => r.tries[i].some(worthSeeing))), 'the room that took him the most');
            assert.equal(c.others.length > 0, r.tries[c.room].some((q) => q.end !== 'made'));
            r.tries.forEach((list, i) => assert.ok(list.every((q) => q.end !== 'made' || q.secs > 0.5), `room ${i + 1}: a made try of ${Math.min(...list.map((q) => q.secs)).toFixed(1)} s`));
            was = `room ${c.room + 1} of ${r.count[c.room]} tries, a ${c.made.secs.toFixed(1)} s try at x${c.rate.toFixed(1)}, ${c.others.length} beside him`;
          }
          seen += 1 / 30;
          box = [Math.min(box[0], p.x), Math.max(box[1], p.x), Math.min(box[2], p.y), Math.max(box[3], p.y)];
        } else {
          if (seen && !back) { back = true; assert.ok(r.seated && Math.hypot(p.x - home!.x, p.y - home!.y) < 2, 'back in his chair'); }
          stood = p.grounded && p.x >= spot.x && Math.abs(p.y - spot.floor) < 6 ? stood + 1 / 30 : 0;
        }
      } });
      // (nothing missed: he sits, and the door is his)
      if (!missed) {
        assert.ok(!seen && Math.abs(sat - CROWD.rest) < 0.2, `not one miss: he sat ${sat.toFixed(1)} s, and no picture`);
        t.diagnostic(`not one miss: he sat ${sat.toFixed(1)} s`);
        return;
      }
      assert.ok(seen > 0 && seen < 5.1 && back, `the scene was seen, once, to its end: ${seen.toFixed(1)} s`);
      assert.ok(box[1] - box[0] + box[3] - box[2] >= CROWD.far, `he travels ${Math.round(box[1] - box[0])} by ${Math.round(box[3] - box[2])} px in it`);
      assert.equal(lost, lose);
      t.diagnostic(`${was}, ${seen.toFixed(1)} s`);
    } finally { EYE.on = eye; setDifficulty('normal'); }
  });
}
