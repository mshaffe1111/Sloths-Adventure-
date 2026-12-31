import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { releasesStage, resumeAction, storyBefore, straightOnTo, type StageHold } from './screenFlow.ts';
import type { GameScreen } from '../game/types.ts';

/** walks the screens as App.tsx would, and says whether the stage's engine is still there at the end */
function walk(steps: { screen: GameScreen; hold: StageHold }[]): boolean {
  let engine = true;
  for (const s of steps) if (releasesStage(s.screen, s.hold)) engine = false;
  return engine;
}

test("Matt's freeze: Menu → Satchel → watch a memory → Back → Back keeps the paused stage (the Library moved into the satchel)", () => {
  const fromPause: StageHold = { trophyFrom: 'paused', memoryBack: null };
  const steps: { screen: GameScreen; hold: StageHold }[] = [
    { screen: 'playing', hold: fromPause },
    { screen: 'paused', hold: fromPause },
    { screen: 'satchel', hold: fromPause },
    { screen: 'memory', hold: { trophyFrom: 'paused', memoryBack: 'satchel' } },
    { screen: 'satchel', hold: fromPause },
    { screen: 'paused', hold: fromPause },
  ];
  assert.equal(walk(steps), true, 'the stage must still be there for Resume');
  // the satchel (its Trophies and Creatures pages took over the Trophy Room) from the pause menu keeps it too
  assert.equal(releasesStage('satchel', fromPause), false);
});

test('a memory from the title or the map, or after a guardian falls, still frees the stage', () => {
  assert.equal(releasesStage('memory', { trophyFrom: 'title', memoryBack: 'satchel' }), true);
  assert.equal(releasesStage('memory', { trophyFrom: 'world_map', memoryBack: 'satchel' }), true);
  // a boss defeat: the Trophy Room had been opened from a pause earlier in the session, but this memory is the boss's
  assert.equal(releasesStage('memory', { trophyFrom: 'paused', memoryBack: 'victory' }), true);
  for (const s of ['title', 'world_map', 'story_cutscene', 'world_story', 'boss_intro', 'boss_defeat', 'ending_story'] as GameScreen[]) {
    assert.equal(releasesStage(s, { trophyFrom: 'paused', memoryBack: null }), true, s);
  }
  for (const s of ['playing', 'paused', 'victory', 'game_over'] as GameScreen[]) {
    assert.equal(releasesStage(s, { trophyFrom: 'title', memoryBack: null }), false, s);
  }
});

test('Resume with the stage let go of starts it again instead of freezing', () => {
  assert.equal(resumeAction(true, false), 'resume');
  assert.equal(resumeAction(false, true), 'restart');
  // still loading (the engine is on its way, nothing was let go of): wait for it
  assert.equal(resumeAction(false, false), 'resume');
});

test('a stage that ends at the next one\'s door goes straight on into it, by its own story first (4-9 at her door, then 4-10\'s intro); no other stage does', () => {
  const L = [{ id: 'a-8', miniIndex: 8 }, { id: 'a-9', miniIndex: 9, straightOn: true as const }, { id: 'a-10', miniIndex: 10, objectiveType: 'boss_lair' }];
  const next = straightOnTo(L[1], L);
  assert.equal(next?.id, 'a-10');
  assert.equal(storyBefore(next!, { firstStage: false, worldSeen: true }), 'boss_intro', 'the next stage\'s own story plays first: the guardian\'s intro');
  assert.equal(straightOnTo(L[0], L), null);
  assert.equal(straightOnTo({ id: 'z', straightOn: true as const }, [{ id: 'z', straightOn: true as const }]), null, 'the last stage goes nowhere');
});

test("every way into a stage says it is live, or its title stays up for the whole of its limit (20 s): Continue after the last life never did, on any level (DIRECT-65, 12-24)", () => {
  const src = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), body = (name: string) => { const i = src.indexOf(`const ${name} = `); assert.ok(i > 0, name); return src.slice(i, src.indexOf('\n  };', i)); };
  const cont = body('continueRun'), at = cont.indexOf("setScreen('playing')"), says = cont.indexOf('new Event(STAGE_LIVE_EVENT)');
  assert.ok(at > 0 && says > at && says < cont.indexOf('return;', at), 'Continue: the screen changes, then the stage says it is live');
  assert.match(src, /startLoaded\(engine, pausedRef\.current\);[\s\S]{0,160}new Event\(STAGE_LIVE_EVENT\)/, 'a stage just built says it as it starts');
});

test('no story ends on a button that says "Back": the one beside it turns a page back, and both stood there after every guardian (the lead, 12-31)', () => {
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), last = [...app.matchAll(/finishLabel(?:=|: )(\{[^}]*\}|"[^"]*"|'[^']*')/g)].map((m) => m[1]);
  assert.ok(last.length >= 9, `${last.length} stories found`); assert.deepEqual(last.filter((q) => /\bBack\b/.test(q)), []);
  assert.ok(last.includes("{memoryPlay.back === 'victory' ? 'Onward' : 'Done'}"), 'after a guardian it goes on; from the satchel it is done');
  // (nor does the button at its top right: one scene watched from the satchel is closed there; several in a row are skipped one by one)
  const top = [...app.matchAll(/skipLabel(?:=|: )(\{[^}]*\}|"[^"]*"|'[^']*')/g)].map((m) => m[1]); assert.ok(top.length >= 6, `${top.length} found`); assert.deepEqual(top.filter((q) => /\bBack\b/.test(q)), []); assert.equal(top.filter((q) => q.includes("'Close'")).length, 2);
});
