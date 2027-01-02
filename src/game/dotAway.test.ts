/** WHILE DOT IS AWAY nobody hears her (dotAway.ts): a find opens without her words and they are there when she is back; none of her general lines on a level that says she is
 *  away, nor from here to here on one where she is far off */
import './headlessDom.ts';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { dotAwayAt, dotAwayInStory, dotOffBy } from './dotAway.ts';
import { ALL_FINDS, POCKET_FINDS, type FindDef } from './finds.ts';
import { dotPresent, dueLine, START_AFTER_MS } from './wayside.ts';
import { generateAllLevels } from './worldsData.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CLAW_CLIMB_TOY, clawClimbLayout } from './direct/clawRootHarness.ts';
import { setDifficulty } from './difficulty.ts';

// (the page's own files as the bundler gives them: a style sheet is nothing here, and no picture is found; the menus' page is laid where it stands, for a page drawn to words has no screen to hang it on)
registerHooks({ load: (url, ctx, next) => {
  if (/\.css(\?|$)/.test(url)) return { format: 'module', source: '', shortCircuit: true };
  const r = next(url, ctx), code = typeof r.source === 'string' ? r.source : r.source ? Buffer.from(r.source as Uint8Array).toString() : '';
  if (/components\/nav\/MenuPage\.tsx/.test(url)) return { ...r, source: code.replace(/import\s*\{\s*createPortal\s*\}\s*from\s*['"]react-dom['"]/, 'const createPortal = (page) => page') };
  return code.includes('import.meta.glob(') ? { ...r, source: code.replaceAll('import.meta.glob(', '(() => ({}))(') } : r;
} });
const { FindReader } = await import('../components/FindReader.tsx');
const { GuideRun } = await import('../components/dot/DotGuide.tsx');
const card = (find: FindDef, dotAway: boolean) => renderToStaticMarkup(React.createElement(FindReader, { find, onClose: () => {}, dotAway })).replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

test('every find with words of hers: away, the thing and its card and not one word of hers, nor her sitting by it; back, all of it', () => {
  const hers = ALL_FINDS.filter((f) => f.said?.who === 'Dot');
  assert.deepEqual(hers.map((f) => f.id), POCKET_FINDS.map((f) => f.id));
  for (const f of hers) {
    const away = card(f, true), back = card(f, false);
    for (const h of [away, back]) assert.ok(h.includes(f.title) && h.includes(f.pages[0].text!), `${f.id}: the thing itself`);
    assert.ok(back.includes(f.said!.text) && /fr-dot/.test(back), `${f.id}: her words, and her`);
    assert.ok(!away.includes(f.said!.text) && !/fr-said|fr-dot/.test(away), `${f.id}: none of them while she is away`);
  }
});
test('in the Library it goes by where he stands in the story: away from 6-6 on, back at 8-1, and back for good once all is cleared', () => {
  const all = generateAllLevels(), upTo = (id: string) => { const n = all.findIndex((l) => l.id === id); assert.ok(n >= 0, id); return all.map((l, i) => ({ ...l, unlocked: i <= n, completed: i < n })); };
  for (const [id, away] of [['1-1', false], ['6-5', false], ['6-6', true], ['7-1', true], ['7-6', true], ['7-10', true], ['8-1', false], ['9-3', false]] as const) assert.equal(dotAwayInStory(upTo(id)), away, `he stands at ${id}`);
  assert.equal(dotAwayInStory(all.map((l) => ({ ...l, unlocked: true, completed: true }))), false, 'the end of it all');
  // (a save from before a level was added to an earlier world: it is open and not cleared yet, and he is still where he was)
  const added = all.filter((l) => !/^\d+-\d+$/.test(l.id)).map((l) => l.id); assert.ok(added.length, 'the game has levels added to a world');
  const old = (id: string) => upTo(id).map((l) => (added.includes(l.id) ? { ...l, completed: false } : l));
  for (const [id, away] of [['6-5', false], ['6-6', true], ['7-10', true], ['8-1', false]] as const) assert.equal(dotAwayInStory(old(id)), away, `an old save, he stands at ${id}`);
});
test('her asides after a fall, at a fern and along the way: none where the level says she is away; a line of somebody else\'s still comes', () => {
  let hers = 0, others = 0;
  for (let world = 1; world <= 10; world++) for (let mini = 1; mini <= 10; mini++) for (const p of [{ hurtAgoMs: 5000 }, { fernOpen: true }, { ratio: 0.99 }, { ratio: 0.5 }]) {
    const base = { world, mini, ratio: 0, playedMs: START_AFTER_MS + 1000, ...p } as Parameters<typeof dueLine>[0], here = dueLine(base), away = dueLine({ ...base, dotAway: true });
    if (here && [here.line, ...(here.line.more ?? [])].some((l) => l.who === 'Dot')) hers++;
    if (away) { others++; assert.ok([away.line, ...(away.line.more ?? [])].every((l) => l.who !== 'Dot'), `${world}-${mini}: "${away.line.text}"`); }
  }
  assert.ok(hers > 50 && others > 20, `the sweep proves nothing: ${hers} of hers with her there, ${others} of others' without`);
});
test('the guide on the screen: a line of hers is not taken while she is away, one already waiting is not begun, and the locked exit is told by Pokey', () => {
  const level = generateAllLevels().find((l) => l.id === '6-4')!, run = new GuideRun(level, 0), line = (key: string) => ({ key, text: key, kind: 'story' as const, who: 'Dot' as const, source: 'story' as const });
  run.view = { ...emptyGuideView(), stageId: '6-4', dotAway: true };
  run.say(line('one')); assert.equal(run.queue.has('one'), false); assert.equal(run.dot, false); assert.equal(run.voiceless(line('two')), true);
  run.engineLine('Find two more first.', 3000, false, true);
  assert.ok(run.queue.waitingUnsaid((l) => l.text === 'Find two more first.' && l.who === 'Pokey'), 'the locked exit, in his name');
  run.view.dotAway = false;
  run.say(line('one')); assert.equal(run.queue.has('one'), true); assert.equal(run.dot, true); assert.equal(run.voiceless(line('two')), false);
});

const FAR = { x0: 900, x1: 1500 };
const layout = (more: Partial<DirectLayout> = {}, says?: DirectLayout['beats'][number]['says']): DirectLayout => { const L = clawClimbLayout('normal'); return { ...L, ...more, beats: L.beats.map((b, i) => ({ ...b, says: i ? undefined : says })) }; };
test('far off from here to here: in the stretch none of the engine\'s lines of hers and a find without her; either side of it she is by him', () => {
  setDifficulty('normal');
  DIRECT_LEVELS[CLAW_CLIMB_TOY] = { id: CLAW_CLIMB_TOY, layouts: [{ normal: layout({ dotFar: [FAR] }), easy: layout() }] };
  try {
    withFixtureConfig(threadFixtureLevel(CLAW_CLIMB_TOY), () => {
      const r = new RealPlay(CLAW_CLIMB_TOY, 1), said: string[] = [], e = r.e as unknown as { callbacks: { onGuide?: (t: string) => void }; guide(t: string, s: number, o?: { lock?: true; who?: string }): void; dotIsAway(): boolean; guideView(v: object): { dotAway?: boolean } };
      e.callbacks.onGuide = (t) => { if (t) said.push(t); };
      for (const [x, away] of [[FAR.x0 - 1, false], [FAR.x0, true], [1200, true], [FAR.x1, true], [FAR.x1 + 1, false]] as const) {
        r.p.x = x; said.length = 0;
        e.guide('hers', 3); e.guide('the door', 3, { lock: true }); e.guide('his', 3, { who: 'Pokey' });
        assert.deepEqual(said, away ? ['the door', 'his'] : ['hers', 'the door', 'his'], `x ${x}`);
        assert.equal(e.dotIsAway(), away, `a find at x ${x}`); assert.equal(!!e.guideView(emptyGuideView()).dotAway, away);
      }
    });
  } finally { delete DIRECT_LEVELS[CLAW_CLIMB_TOY]; }
  assert.equal(dotOffBy({}, 0), false); assert.equal(dotOffBy({ dotAway: true }, 0), true);
  for (const [w, m] of [[6, 5], [6, 6], [7, 3], [8, 1]] as const) assert.equal(dotAwayAt({ worldIndex: w, miniIndex: m }, {}, 0), !dotPresent(w, m));
});
test('refused by name: a line of hers laid in the stretch, a stretch that is none, and a stretch on a level she is away from altogether', () => {
  const lay = (more: Partial<DirectLayout>, says?: DirectLayout['beats'][number]['says']) => () => layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), layout(more, says), 'normal'), dotFar = [{ x0: 200, x1: 400 }];
  lay({ dotFar }, [{ x: 230, text: 'his', story: 'Pokey' }])(); lay({ dotFar }, [{ x: 500, text: 'hers' }])();
  assert.throws(lay({ dotFar }, [{ x: 230, text: 'hers' }]), /line 'hers' .* at x 230: Dot is far off there/);
  assert.throws(lay({ dotFar }, [{ x: 230, text: 'hers', story: 'Dot' }]), /Dot is far off there/);
  assert.throws(lay({ dotFar: [{ x0: 400, x1: 200 }] }), /is no stretch/);
  assert.throws(lay({ dotFar, dotAway: true }), /one or the other/);
});
