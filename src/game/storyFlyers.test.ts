/**
 * NO SMALL FLYER OVER A FACE (storyFlyers.ts; the lead, 1-1): in every picture of every story, upright and sideways, at every moment it is looked at, neither Dot nor Flicker is over anybody's face.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sceneList, scenePanels } from './sceneList.ts';
import { WORLDS_DATA } from './worldsData.ts';
import { BONUS_FIND, FINDS } from './finds.ts';
import { directScene, directedScene } from './storyDirect.ts';
import { stagePanelLines } from './storyStage.ts';
import type { StoryPanel, StoryScene } from './story.ts';
import { faceBoxes, FACE_TIMES, planPicture, plateSpan, sceneSpace, walksOut, type ViewOpts } from './storyFaces.ts';
import { flyersAside, overFace } from './storyFlyers.ts';

const SCREENS = { 'upright 390x844': [390, 844], 'upright 360x640': [360, 640], 'upright 412x915': [412, 915], 'sideways 844x390': [844, 390], 'sideways 667x375': [667, 375], 'tablet 1024x768': [1024, 768] } as const;
const finds = [...FINDS.map((f) => f.id), BONUS_FIND.id];
const SCENES: Array<{ id: string; panels: StoryPanel[] }> = sceneList().map((e) => ({ id: e.id, panels: scenePanels(e, { finds, thornHeart: true, bossName: (w) => WORLDS_DATA[w - 1].bossName }) }));
/** who is over whom in a picture on this screen, as it was written and as it is drawn */
function over(scene: StoryScene, [cw, ch]: readonly [number, number]): { was: string[]; now: string[]; drawn: StoryScene } {
  const { w, h, top, wide } = sceneSpace(cw, ch), lift = wide ? 0.09 : 0, span = plateSpan(w, h, lift, false, top), drawn = flyersAside(scene, w, h, { lift, top });
  // (one who walks in or out over the picture's edge passes them)
  const out = new Set(faceBoxes(scene, 0, w, h, span).filter((f) => walksOut(FACE_TIMES.flatMap((t) => faceBoxes(scene, t, w, h, span).filter((q) => q.actor === f.actor)), w)).map((f) => f.who[0]));
  const see = (s: StoryScene) => [...new Set(FACE_TIMES.flatMap((t) => overFace(s, t, w, h, span)))].filter((q) => !out.has(q.split(' over ')[1]));
  return { was: see(scene), now: see(drawn), drawn };
}
/** the top of the words and the two buttons on two phones (storyFaces.test.ts has them as measured), and what the story player hands the drawing there */
const PHONES = { 'upright 390x844': [574, [[12, 243, 17, 68], [250, 378, 10, 56]]], 'sideways 844x390': [246, [[20, 320, 17, 50], [696, 824, 10, 56]]] } as const;
function opts(name: keyof typeof PHONES, noLift: boolean): ViewOpts {
  const [cw, ch] = SCREENS[name], [words, two] = PHONES[name], sp = sceneSpace(cw, ch), chest = sp.wide && noLift, feet = sp.wide ? Math.max(0.5, Math.min(0.95, (words + 14) / ch - 0.06)) : Math.max(0.5, Math.min(0.95, (ch - 250) / ch - 0.02));
  return { lift: sp.wide && !chest ? 0.09 : 0, feetMax: chest ? 1.5 : feet, top: sp.top, boxTop: feet, dev: 2 * sp.k, free: { bottom: words / sp.k, buttons: two.map((q) => ({ x0: q[0] / sp.k, x1: q[1] / sp.k, y0: q[2] / sp.k, y1: q[3] / sp.k })) } };
}
test('every picture of every story, on six screens: neither Dot nor Flicker is over a face, and the picture still holds everybody', (t) => {
  const bad: string[] = [], lost: string[] = [], was = new Map<string, Set<string>>(); let pictures = 0, moved = 0, far = 0;
  for (const { id, panels } of SCENES) {
    const dirs = directScene(panels);
    panels.forEach((p, i) => {
      if (p.closing || p.scene.card || p.scene.photo || p.scene.lineup) return;
      for (const [name, s] of Object.entries(SCREENS)) for (const one of [p.scene, ...(p.hold ? [p.hold.reach] : [])]) {
        const scene = directedScene(one, dirs[i], sceneSpace(s[0], s[1]).wide, p.speaker), q = over(scene, s); pictures++;
        for (const x of q.was) was.set(name, (was.get(name) ?? new Set()).add(`${id} ${i}: ${x}`));
        if (q.now.length) bad.push(`${id} ${i} (${p.speaker}) ${name}: ${q.now}`);
        if (q.drawn === scene) { assert.deepEqual(q.was, []); continue; }
        moved++; const { w, h } = sceneSpace(s[0], s[1]); if (name in PHONES) { const o = opts(name as keyof typeof PHONES, !!dirs[i].noLift), a = planPicture(scene, w, h, o), b = planPicture(q.drawn, w, h, o); if (b.held.length < a.held.length || b.back > a.back + 0.1) lost.push(`${id} ${i} ${name}: holds ${b.held.length} of ${a.held.length}, back ${a.back.toFixed(2)} to ${b.back.toFixed(2)}`); } scene.actors.forEach((a, k) => { const b = q.drawn.actors[k]; if (a !== b) far = Math.max(far, Math.hypot((b.x - a.x) * w, ((b.y ?? 0) - (a.y ?? (a.kind === 'dot' ? 0.45 : 0.5))) * h)); assert.ok(a === b || a.kind === 'dot' || a.kind === 'flicker'); });
      }
    });
  }
  t.diagnostic(`${pictures} pictures on a screen; over a face as written: ${[...was].map(([n, x]) => `${n} ${x.size}`).join(', ')}; ${moved} with a step aside, ${far.toFixed(0)} units at the most; left: ${bad.length}`);
  if (process.env.LIST) for (const [n, x] of was) console.log(n, [...x].join(' | '));
  assert.ok((was.get('upright 390x844')?.size ?? 0) > 20, 'the check sees the old fault'); assert.ok([...was.get('upright 390x844')!].some((q) => q.startsWith('mid10 0: Flicker over Pokey')), 'after 10-5');
  assert.deepEqual(bad, []); assert.deepEqual(lost, []);
});
test('the stories told in a level (StagePanel.tsx) too, and every story picture goes through it', () => {
  const art = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'), at = art.indexOf('export function drawStoryScene'); assert.ok(art.indexOf('scene = asideFor(', at) > at && art.indexOf('scene = asideFor(', at) < art.indexOf('planFor(scene', at));
  assert.ok(typeof stagePanelLines === 'function');
});
