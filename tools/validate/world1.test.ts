/**
 * The measuring stick on World 1 as the game ships it (fun-validator; PLAN-TO-80 A.1). 1-1 to 1-9 are rolled levels (gen2), read here in their first layouts, on Normal, through the engine itself (D19: RealPlay).
 * Until ENG-CI (12-12) this file was the BEFORE, what Matt felt in the old World 1 (STATUS 2026-11-02 "everything feels the same"; 2026-11-04 rating 55, "branches and eagles can be outrun"); then the AFTER, with five
 * of seven red and no workflow running it. ENG-W5T, 12-31, the lead: no reds we walk past. What was true and asked in an old way is asked anew here; what each of the five was, and what became of it:
 * reference/qa-reports/ENG-W5T/old-reds/REPORT.md.
 *   npx tsx --test tools/validate/world1.test.ts
 */
import '../../src/game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from '../../src/game/realPlay.ts';
import { cosine, grams } from './core.ts';
import { NO_BITE_MAX, world } from './evaluate.ts';
import { branchOutrun, breaks, eagleOutrun } from './play.ts';
import { unitsOf } from './variety.ts';

const w = world(1, 'normal');
const by = Object.fromEntries(w.map((e) => [e.id, e]));
const LAYOUTS = [1, 2, 3];

test('not "everything feels the same": 1-1, 1-2, 1-5 and 1-6 read 80% alike or less in their moves', () => {
  for (const [a, b] of [['1-1', '1-2'], ['1-1', '1-5'], ['1-2', '1-5'], ['1-5', '1-6']]) {
    const c = cosine(grams(by[a].str), grams(by[b].str));
    assert.ok(c <= 0.8, `${a} vs ${b}: ${c.toFixed(2)}`);
  }
});

// (1-1 stood here too. Nothing in 1-1 may cost a life, src/game/gen2/stage11gen2.test.ts: the opposite, and the one in force)
test('something bites: on 1-2 and 1-7 a miss costs something on 20% or more of the beats after the first 30 s, on three layouts', () => {
  for (const n of LAYOUTS) for (const e of n === 1 ? [by['1-2'], by['1-7']] : world(n, 'normal', ['1-2', '1-7'])) {
    const c = e.costs, share = c.nothing / (c.nothing + c.setback + c.life);
    assert.ok(share <= NO_BITE_MAX && !e.flags.some((f) => f.rule === 'nothing bites'), `${e.id} layout ${n}: ${c.nothing} free, ${c.setback} setback, ${c.life} life`);
  }
});

// (it asked the old mixer's Finish beat, which no level has laid since World 1 is rolled: nothing was read, on any layout. The question is the same: 1-1's end was once over half of it, of three pieces over and over)
test('no padding: 1-1 lays no section twice, and its last one is under a twentieth of the way, on three layouts', () => {
  for (const n of LAYOUTS) {
    const st = new RealPlay('1-1', n).stage, u = unitsOf(st), names = u.map((q) => q.template), last = u.at(-1)!;
    assert.ok(u.length >= 10, `layout ${n}: ${u.length} sections read`);
    assert.deepEqual(names.filter((q, i) => names.indexOf(q) !== i), [], `layout ${n}`);
    assert.ok(last.x1 - last.x0 < 0.05 * (st.exitTotemX - st.spawnX), `layout ${n}: ${last.template}, ${Math.round(last.x1 - last.x0)} px of ${Math.round(st.exitTotemX - st.spawnX)}`);
  }
});

// (tight is the lead's rule of 11-05, a burst of 8 moves within 14 s on Normal (core.ts BURST), the one in force since then; this test went on by the old one, over 1.15 moves a second for 5 s, and read 8 of 9 as flat. 12-31: the lead's yes)
test('two tempos and real pacing: some World 1 stage asks both to hurry and to wait; most get tight', () => {
  assert.ok(w.some((e) => e.tempo.hurry && e.tempo.patience), w.map((e) => `${e.id} ${e.tempo.hurry}/${e.tempo.patience}`).join(' '));
  const flat = w.filter((e) => e.flags.some((f) => /never tight/.test(f.what))).map((e) => e.id);
  assert.ok(flat.length < 6, `${flat.length} of ${w.length} never get tight: ${flat.join(', ')}`);
});

// (it asked that nobody gets over 1-5's limbs running and hopping on. The lead, 12-31, on the whole of the breaking wood measured, BREAKING-WOOD.md: it is there for who stops on it, and does its job)
test("1-5's breaking limbs do their job: who runs on and hops the gaps is let over every run of them, who stands still on one falls", () => {
  const v = branchOutrun('1-5', 1, 'normal');
  assert.ok(v.length >= 5, `${v.length} runs of limbs`);
  assert.deepEqual(v.filter((r) => r.underHim > 0).map((r) => r.run.x0), [], 'a limb gave way under who kept going');
  assert.ok(v.filter((r) => r.outrun).length >= v.length - 2, v.map((r) => `${r.run.x0} ${r.verdict}`).join(', '));
  const n = new RealPlay('1-5', 1).platforms.filter(breaks).length, held: string[] = [];
  for (let i = 0; i < n; i++) {
    const r = new RealPlay('1-5', 1), q = r.platforms.filter(breaks)[i], y = q.y;
    r.stand(q.x + q.width / 2, y); for (let k = 0; k < 45; k++) r.frame({});
    if (!q.broken || r.p.y < y + 40) held.push(`x ${Math.round(q.x)}: ${q.broken ? 'broke, and he is still up there' : 'held him 1.5 s'}`);
  }
  assert.deepEqual(held, []);
});

test('eagles cannot be outrun: most of 1-7\'s stretches that running on reaches hurt him, never hiding', () => {
  const v = eagleOutrun('1-7', 1, 'normal', false);
  assert.ok(v, 'no eagle stretch read on 1-7');
  const ran = v.zones.filter((z) => z.ran > 0), out = ran.filter((z) => z.outrun).length;
  assert.ok(ran.length >= 1 && out * 2 < ran.length, `${out} of ${ran.length} stretches reached are outrun: ${JSON.stringify(v.zones.map((z) => [z.x0, z.ran, z.unhurt, z.hits]))}`);
});
