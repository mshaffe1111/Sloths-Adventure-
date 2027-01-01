/** THORNBARK'S PICTURES ARE FETCHED BY THE STORIES THAT SHOW HIM, AND BY NO OTHER (W8-PITCH-2, 12-31; found by REL-52: every talk before a guardian fetched 0.55 MB of him), AND NOBODY STANDS IN FOR HIM */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recorder } from './playRecorder.ts';
import { BOSS_STORIES, bossPanels, INTRO_PANELS, thornbarkPanels, WORLD_GATE, WORLD_MID, WORLD_STORIES } from './story.ts';
import { finalePanels } from './storyFinale.ts';
import { comesIn, warmThornbark } from './thornbarkSprite.ts';

/** what is asked for while `f` runs (a picture is asked for once: so the test that must find none goes first) */
function asked(f: () => void): string[] {
  const G = globalThis as unknown as { Image?: unknown }, was = { Image: G.Image, on: recorder.on, blank: recorder.blank }, out: string[] = [];
  G.Image = class { src = ''; onload = null; onerror = null; complete = false; decode() { return new Promise(() => {}); } addEventListener() {} }; recorder.on = true; recorder.blank = ((name: string) => { out.push(name); }) as typeof recorder.blank;
  try { f(); } finally { G.Image = was.Image; recorder.on = was.on; recorder.blank = was.blank; } return out.filter((n) => /thorn/.test(n));
}
test('a story opens: its cast is fetched, and nothing of Thornbark; nor by the talks before and after the ten guardians, the prologue or a world', () => {
  // (storyArt.ts does not run here, vite reads its photographs: what every story fetches is read off it)
  const src = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'), cast = /export function warmStoryCast\([^)]*\) \{([\s\S]*?)\n\}/.exec(src)![1]; assert.match(cast, /castOf\(panels\)/); assert.doesNotMatch(cast, /thornbark/i); assert.doesNotMatch(readFileSync(new URL('./storyCast.ts', import.meta.url), 'utf8'), /thornbark/i);
  const all = [INTRO_PANELS, ...Object.values({ ...WORLD_STORIES }).flatMap((s) => Object.values(s as object).filter(Array.isArray)), ...Object.values(WORLD_MID), ...Object.values(WORLD_GATE), ...Object.keys(BOSS_STORIES).flatMap((w) => [bossPanels(+w, 'intro', 'x'), bossPanels(+w, 'defeat', 'x')])] as unknown as Array<Parameters<typeof warmThornbark>[0]>;
  assert.ok(all.length > 30, `${all.length} stories`); assert.deepEqual(asked(() => { for (const s of all) if (Array.isArray(s)) warmThornbark(s); }), []);
});
test('the talk after he is free fetches the small picture alone, and the talk before it the one he is bound on; the finale has him too, bound or free', () => {
  assert.deepEqual(asked(() => warmThornbark(thornbarkPanels('defeat'))), ['thornbark-free.webp']); assert.deepEqual(asked(() => warmThornbark(thornbarkPanels('intro'))), ['thornbark-bound.webp']);
  for (const freed of [false, true]) assert.ok(finalePanels([], freed).some((p) => p.scene.actors.some((a) => a.kind === 'thornbark' && !!a.beaten === freed)), `${freed}`);
});
test('he is not there yet: nothing is drawn for him, no other creature; and storyArt asks before it draws', () => {
  for (const beaten of [false, true]) assert.equal(comesIn(beaten, 1000), 0);
  const src = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'), his = src.slice(src.indexOf("case 'thornbark'"), src.indexOf('break;', src.indexOf("case 'thornbark'"))); assert.match(his, /comesIn\(!!a\.beaten/); assert.doesNotMatch(src, /drawMilo/);
});
test('a picture IN a stage that shows him asks for him too, as the story does (ENG-STEPFOOT)', () => {
  for (const [f, says] of [['storyAsk.ts', 'warmThornbark(ahead)'], ['../components/StoryPlayer.tsx', 'askPictures(panels, idx,'], ['../components/StagePanel.tsx', 'warmThornbark(view.lines)']]) assert.ok(readFileSync(new URL(`./${f}`, import.meta.url), 'utf8').includes(says), f); // (the story's asking stands in storyAsk.ts since 1-1)
});
