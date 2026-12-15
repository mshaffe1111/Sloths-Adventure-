/**
 * MEECA'S LEAF (ENG-43A P6; patience.ts 'bud' with look 'leaf' and rise 0: a bud that only opens, its `say` the note; w4Play.ts reads it
 * through the host's say, every word; the note toy direct/noteHarness.ts, 4-33):
 *   - in the REAL engine, both settings: walking past it, it stays rolled and nothing is read; standing still before it, it unrolls and
 *     Dot says the note word for word, once; it holds nothing shut (the shrine is open);
 *   - the builder's check refuses a leaf with no note, or one that lifts.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { NOTE_ROW as T, NOTE_TOY, noteToyLayout } from './direct/noteHarness.ts';

test('the builder\'s check: a leaf with no note, or one that lifts, does not lay', () => {
  const tryRow = (f: (L: ReturnType<typeof noteToyLayout>) => void) => () => { const L = noteToyLayout('normal'); f(L); return layDirect(threadFixtureLevel(NOTE_TOY), L, 'normal'); };
  assert.doesNotThrow(tryRow(() => {}));
  assert.throws(tryRow((L) => { delete L.beats[0].patience![0].say; }), /Meeca's note/);
  assert.throws(tryRow((L) => { L.beats[0].patience![0].rise = 120; }), /only opens/);
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine, walked past it stays rolled; stood before, it opens and Dot reads the note word for word, once`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[NOTE_TOY] = { id: NOTE_TOY, layouts: [{ normal: noteToyLayout('normal'), easy: noteToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(NOTE_TOY), () => {
        assert.ok(validateStage(layDirect(threadFixtureLevel(NOTE_TOY), noteToyLayout(s), s)).ok);
        const reads = (r: RealPlay) => r.said.filter((q) => q.text === T.note).length;
        // walked past
        const a = new RealPlay(NOTE_TOY, 1);
        for (let i = 0; i < 30 * 12 && a.p.x < T.leaf1 + 200; i++) a.frame({ right: true });
        assert.equal(a.e.w4!.spot(0).level, 0, 'walking past opened it');
        assert.equal(reads(a), 0, 'read with the leaf shut');
        // stood before it
        const r = new RealPlay(NOTE_TOY, 1);
        for (let i = 0; i < 30 * 12 && r.p.x < (T.leaf0 + T.leaf1) / 2; i++) r.frame({ right: true });
        for (let i = 0; i < 30 * 5; i++) r.frame({});
        t.diagnostic(`${s}: open ${r.e.w4!.spot(0).level}, read ${reads(r)} time(s): ${JSON.stringify(r.said.find((q) => q.text === T.note)?.text)}`);
        assert.equal(r.e.w4!.spot(0).level, 1, 'standing still, it opened');
        assert.equal(reads(r), 1, 'Dot read the note once, word for word');
        // (as Dot's story line, laid by the level at the leaf: shown on every help setting; a plain line never reached the screen on Tips)
        const read = r.said.find((q) => q.text === T.note)!;
        assert.deepEqual(read.o, { who: 'Dot', laid: true }, `the note is Dot's story line (${JSON.stringify(read.o)})`);
        for (let i = 0; i < 30 * 8; i++) r.frame({});
        assert.equal(reads(r), 1, 'read again while he stood on');
        assert.equal(r.e.w4!.exitShut(), null, 'a leaf holds nothing shut');
        for (let i = 0; i < 30 * 12 && !(r.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) r.frame({ right: true });
        assert.ok((r.e as unknown as { exitTotemReached: boolean }).exitTotemReached, 'on to the shrine');
      });
    } finally {
      delete DIRECT_LEVELS[NOTE_TOY];
      setDifficulty('normal');
    }
  });
}
