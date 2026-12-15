/**
 * A PATIENCE SPOT'S FIND (ENG-43A-find; the lead 12-15 3:26 PM: DIRECT-43 laid World 4's note as a bell at Meeca's leaf and its words
 * showed twice, once read by Dot off the leaf and again on the find's card). A bud's `find` (lay.ts PatienceRow, patience.ts):
 *   - the builder's check takes only a note of the level's world, given by a bud that has its words to read (say), laid once: never also
 *     as a thing to touch (Beat.finds), never by two spots;
 *   - the stage generator never places that find a second time (stageGenerator.ts addFinds);
 *   - in the REAL engine, both settings: standing still at the leaf, it opens, Dot reads the note, and the find goes into the satchel
 *     ONCE, silently: no bell in the stage, no card queued (onFindShow never called), however long he stands on.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { addFinds } from './stageGenerator.ts';
import { findStage } from './finds.ts';
import { NOTE_ROW as T, NOTE_TOY, noteToyLayout } from './direct/noteHarness.ts';

const NOTE = 'w4_note';
/** the note toy with its leaf giving `find` (null: none) and the bells it lays (Beat.finds) */
const layout = (s: 'normal' | 'easy', find: string | null = NOTE, bells: string[] = []) => {
  const L = noteToyLayout(s);
  if (find !== null) L.beats[0].patience![0].find = find;
  if (bells.length) L.beats[0].finds = bells.map((id) => ({ id, x: T.leaf0 - 300, floor: T.floor }));
  return L;
};

test("the builder's check: a find is a note of this world, given by a bud with its words, laid once", () => {
  const lay = (L: ReturnType<typeof layout>) => () => layDirect(threadFixtureLevel(NOTE_TOY), L, 'normal');
  assert.doesNotThrow(lay(layout('normal')));
  const st = layDirect(threadFixtureLevel(NOTE_TOY), layout('normal'), 'normal') as unknown as { proto: { w4: { patience: Array<{ find?: string }> } } };
  assert.equal(st.proto.w4.patience[0].find, NOTE, 'the laid leaf carries it');
  assert.throws(lay(layout('normal', 'w4_keepsake')), /not a note of this world/, 'a keepsake');
  assert.throws(lay(layout('normal', 'w3_note')), /not a note of this world/, "another world's note");
  assert.throws(lay(layout('normal', 'nope')), /is no find/);
  assert.throws(lay(layout('normal', NOTE, [NOTE])), /laid as a thing to touch too/, 'a bell for it as well');
  assert.throws(lay((() => { const L = layout('normal'); L.beats[0].patience!.push({ ...L.beats[0].patience![0], id: 'note2', x0: 300, x1: 420 }); return L; })()), /given by 2 patience spots/, 'two leaves giving it');
  assert.throws(lay((() => { const L = layout('normal'); delete L.beats[0].patience![0].say; return L; })()), /needs them \(say\)|Meeca's note/);
});

test('the stage generator never places a find a spot gives (addFinds): one, never two', () => {
  const g = globalThis as { location?: unknown };
  const had = 'location' in g;
  g.location ??= { search: '' };
  try {
    // (as the stage that hides World 4's note, wherever finds.ts puts it: findStage, never a stage number written here)
    const asNoteStage = <S extends { config: object }>(st: S) => ({ ...st, config: { ...st.config, worldIndex: 4, miniIndex: findStage(4, 'note') } });
    const bells = (st: { collectibles: Array<{ type: string; findId?: string }> }) => st.collectibles.filter((c) => c.type === 'find' && c.findId === NOTE).length;
    const given = asNoteStage(layDirect(threadFixtureLevel(NOTE_TOY), layout('normal'), 'normal'));
    addFinds(given as never);
    assert.equal(bells(given), 0, 'the leaf gives it: no bell placed');
    const plain = asNoteStage(layDirect(threadFixtureLevel(NOTE_TOY), layout('normal', null), 'normal'));
    addFinds(plain as never);
    assert.equal(bells(plain), 1, 'a stage with no spot giving it still gets its bell (the check bites)');
  } finally {
    if (!had) delete g.location;
  }
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine, the leaf opens, Dot reads the note, and it is in the satchel once, silently: no bell, no card`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[NOTE_TOY] = { id: NOTE_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(NOTE_TOY), () => {
        const r = new RealPlay(NOTE_TOY, 1);
        const e = r.e as unknown as { callbacks: Record<string, unknown>; findsWaiting: string[]; collectibles: Array<{ type: string }> };
        const kept: string[] = [];
        const shown: string[] = [];
        e.callbacks.onFind = (id: string) => kept.push(id);
        e.callbacks.onFindShow = (id: string) => shown.push(id);
        assert.equal(e.collectibles.filter((c) => c.type === 'find').length, 0, 'no bell in the stage');
        for (let i = 0; i < 30 * 12 && r.p.x < (T.leaf0 + T.leaf1) / 2; i++) r.frame({ right: true });
        assert.deepEqual(kept, [], 'nothing kept before it opens');
        for (let i = 0; i < 30 * 5; i++) r.frame({});
        const reads = r.said.filter((q) => q.text === T.note).length;
        t.diagnostic(`${s}: open ${r.e.w4!.spot(0).level}, read ${reads}, kept ${JSON.stringify(kept)}, cards ${JSON.stringify(shown)}, waiting ${JSON.stringify(e.findsWaiting)}`);
        assert.equal(r.e.w4!.spot(0).level, 1, 'standing still, it opened');
        assert.equal(reads, 1, 'Dot read the note once');
        // (and he stands on, then walks on to the shrine: still once, still no card)
        for (let i = 0; i < 30 * 8; i++) r.frame({});
        for (let i = 0; i < 30 * 12 && !(r.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) r.frame({ right: true });
        assert.deepEqual(kept, [NOTE], 'kept into the satchel once');
        assert.deepEqual([shown, e.findsWaiting], [[], []], 'no card shown or queued: its words are not read twice');
      });
    } finally {
      delete DIRECT_LEVELS[NOTE_TOY];
      setDifficulty('normal');
    }
  });
}
