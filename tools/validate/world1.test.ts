/**
 * The measuring stick on today's World 1 (fun-validator; PLAN-TO-80 A.1). Until ENG-CI (12-12) this file was the BEFORE: each check was
 * something Matt felt playing the old World 1 (STATUS 2026-11-02 "everything feels the same"; 2026-11-04 rating 55, "branches and eagles
 * can be outrun") or the quality supervisor saw in its clips (2026-11-04), asserted as found, and it said: "When World 1 is rebuilt this
 * file is expected to fail: it then becomes the before, and the rebuild is judged by the same checks passing the other way." World 1 is
 * rebuilt (gen2), so each check is now the AFTER: the same measure, passing the other way.
 * Five of them FAIL today, honestly (the lead's ruling, 12-12): what they read is a level finding for the lead to weigh, or a reader that
 * judges nothing on a gen2 stage (padding), and the file stays on src/game/ciTests.known.json with each named. Never loosened to pass.
 * Calls the real stage builders through the engine (D19: RealPlay, generateStage).
 *   npx tsx --test tools/validate/world1.test.ts
 */
import '../../src/game/headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cosine, grams } from './core.ts';
import { world } from './evaluate.ts';
import { branchOutrun, eagleOutrun } from './play.ts';

const w = world(1, 'normal');
const by = Object.fromEntries(w.map((e) => [e.id, e]));
const has = (id: string, rule: string) => by[id].flags.some((f) => f.rule === rule);
const costs = (id: string) => `${by[id].costs.nothing} free, ${by[id].costs.setback} setback, ${by[id].costs.life} life`;

test('not "everything feels the same": 1-1, 1-2, 1-5 and 1-6 read 80% alike or less in their moves', () => {
  for (const [a, b] of [['1-1', '1-2'], ['1-1', '1-5'], ['1-2', '1-5'], ['1-5', '1-6']]) {
    const c = cosine(grams(by[a].str), grams(by[b].str));
    assert.ok(c <= 0.8, `${a} vs ${b}: ${c.toFixed(2)}`);
  }
});

test('something bites (the old rule): on 1-1, 1-2 and 1-7 a miss costs something on 20% or more of the beats after the first 30 s', () => {
  for (const id of ['1-1', '1-2', '1-7']) assert.ok(!(by[id].oldFlags ?? []).some((f) => f.rule === 'nothing bites'), `${id}: ${costs(id)}`);
});

test('something bites, the truer rule (a fall of over 200 px bites, the lead 11-04): 1-2 and 1-7 cost something; 1-1\'s high branches bite', () => {
  for (const id of ['1-2', '1-7']) assert.ok(!has(id, 'nothing bites'), `${id}: ${costs(id)}`);
  assert.ok(!has('1-1', 'nothing bites') && by['1-1'].costs.setback >= 20, `1-1: ${costs('1-1')}`);
});

test('no padding: 1-1\'s finish, measured, is under half the stage and lays no piece 5 times', () => {
  const pad = by['1-1'].padding;
  assert.ok(pad, 'the finish is not measured: padding() reads the mixer\'s Finish beat (mechanics.ts), which a gen2 stage does not lay');
  assert.ok(pad.finishShare < 0.5, JSON.stringify(pad));
  assert.ok(!pad.repeats.some((r) => r.n >= 5), JSON.stringify(pad.repeats));
});

test('two tempos and real pacing: some World 1 stage asks both to hurry and to wait; most get tight', () => {
  assert.ok(w.some((e) => e.tempo.hurry && e.tempo.patience), w.map((e) => `${e.id} ${e.tempo.hurry}/${e.tempo.patience}`).join(' '));
  const flat = w.filter((e) => (e.oldFlags ?? e.flags).some((f) => /never tight/.test(f.what))).map((e) => e.id);
  assert.ok(flat.length < 6, `${flat.length} of ${w.length} never get tight: ${flat.join(', ')}`);
});

test('branches cannot be outrun: none of 1-5\'s breaking branch runs is crossed by just holding right with none giving way under him', () => {
  const v = branchOutrun('1-5', 1, 'normal');
  assert.ok(v.length >= 1, 'no breaking branch run on 1-5');
  const out = v.filter((r) => r.outrun);
  assert.equal(out.length, 0, `${out.length} of ${v.length} runs outrun: ${JSON.stringify(v.map((r) => [r.run.x0, r.underHim, r.fell, r.verdict]))}`);
});

test('eagles cannot be outrun: most of 1-7\'s stretches that holding right reaches hurt him, never hiding', () => {
  const v = eagleOutrun('1-7', 1, 'normal', false);
  assert.ok(v, 'no eagle stretch read on 1-7');
  const ran = v.zones.filter((z) => z.ran > 0), out = ran.filter((z) => z.outrun).length;
  assert.ok(ran.length >= 1 && out * 2 < ran.length, `${out} of ${ran.length} stretches reached are outrun: ${JSON.stringify(v.zones.map((z) => [z.x0, z.ran, z.unhurt, z.hits]))}`);
});
