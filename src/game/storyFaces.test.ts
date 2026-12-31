/**
 * EVERY FACE WHOLE (storyFaces.ts; the lead, 2026-12-22): in every picture of every scene, on each kind of screen, at every moment of its
 * camera, the head box of everyone in it is inside the free part of the screen: over the words box and its name tag, clear of the two buttons
 * at the top, off no side. The screens are as measured on the page over every page of every scene: the tallest words box, the widest chapter sign.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sceneList, scenePanels } from './sceneList.ts';
import { WORLDS_DATA } from './worldsData.ts';
import { BONUS_FIND, FINDS } from './finds.ts';
import { directScene, directedScene } from './storyDirect.ts';
import { stagePanelLines } from './storyStage.ts';
import type { StoryPanel, StoryScene } from './story.ts';
import { BACK_MOST, directedView, FACE_TIMES, faceBoxes, holdFaces, inView, isFree, planPicture, plateSpan, sceneSpace, storyView, walksOut, type FreeScreen, type Plan, type ViewOpts } from './storyFaces.ts';

/** css px: the screen, the top of the words' name tag, and the two buttons (left, right, top, bottom) */
const SCREENS = {
  'upright 390x844': { w: 390, h: 844, words: 574, buttons: [[12, 243, 17, 68], [250, 378, 10, 56]] },
  // (the shape of most big phones; every look runs on it too: reference/methods/gates.md, 12-31)
  'upright 412x915': { w: 412, h: 915, words: 645, buttons: [[12, 243, 17, 68], [272, 400, 10, 56]] },
  'sideways 844x390': { w: 844, h: 390, words: 246, buttons: [[20, 320, 17, 50], [696, 824, 10, 56]] },
  'sideways 667x375': { w: 667, h: 375, words: 234, buttons: [[20, 320, 17, 50], [519, 647, 10, 56]] },
  'tablet 1024x768': { w: 1024, h: 768, words: 597, buttons: [[20, 320, 17, 50], [876, 1004, 10, 56]] },
} as const;
type Screen = (typeof SCREENS)[keyof typeof SCREENS];

/** what the story player hands the drawing on this screen (StoryPlayer.tsx), `dpr` canvas px to a css px */
function onScreen(s: Screen, dpr: number, noLift: boolean): { w: number; h: number; o: ViewOpts & { free: FreeScreen } } {
  const sp = sceneSpace(s.w, s.h), chest = sp.wide && noLift;
  const feet = sp.wide ? Math.max(0.5, Math.min(0.95, (s.words + 14) / s.h - 0.06)) : Math.max(0.5, Math.min(0.95, (s.h - 250) / s.h - 0.02));
  const free = { bottom: s.words / sp.k, buttons: s.buttons.map((q) => ({ x0: q[0] / sp.k, x1: q[1] / sp.k, y0: q[2] / sp.k, y1: q[3] / sp.k })) };
  return { w: sp.w, h: sp.h, o: { lift: sp.wide && !chest ? 0.09 : 0, feetMax: chest ? 1.5 : feet, top: sp.top, boxTop: feet, free, dev: dpr * sp.k } };
}

/** the faces of a picture that are not whole and free at some moment, `plan` the view it is drawn through (none: the direction's own, as before) */
function cut(scene: StoryScene, on: ReturnType<typeof onScreen>, plan: Plan | null): string[] {
  const o = plan?.o ?? on.o, w = plan?.w ?? on.w, vh = on.h + o.top, bad = new Set<string>();
  const seen = FACE_TIMES.map((t) => {
    const v = plan ? storyView(scene, t, w, on.h, o, plan.held) : directedView(scene, t, w, on.h, o);
    return { v, faces: faceBoxes(scene, t, w, on.h, plateSpan(w, on.h, v.lift, !!o.short, o.top)) };
  });
  const walkers = new Set(seen[0].faces.map((f) => f.actor).filter((a) => walksOut(seen.flatMap((q) => q.faces.filter((f) => f.actor === a)), w)));
  for (const { v, faces } of seen) {
    for (const f of faces) if (!walkers.has(f.actor) && !isFree(inView(f, { z: v.z, fx: v.fx, cy: v.fy + (v.lift * vh) / v.z }, w, vh), o.free!, w)) bad.add(f.who[0] ?? 'someone');
  }
  return [...bad];
}

const finds = [...FINDS.map((f) => f.id), BONUS_FIND.id];
const SCENES: Array<{ id: string; panels: StoryPanel[] }> = sceneList().map((e) => ({ id: e.id, panels: scenePanels(e, { finds, thornHeart: true, bossName: (w) => WORLDS_DATA[w - 1].bossName }) }));

test('every picture of every scene: every face whole, over the words and clear of the buttons, on five screens at both sharpnesses', (t) => {
  let pictures = 0, before = 0, back = 0;
  const bad: string[] = [];
  for (const { id, panels } of SCENES) {
    const dirs = directScene(panels);
    panels.forEach((p, i) => {
      if (p.closing || p.scene.card || p.scene.photo || p.scene.lineup) return; // (the picture is behind a card, a photograph or the ten shapes)
      for (const [name, s] of Object.entries(SCREENS)) for (const dpr of [1, 2]) {
        const on = onScreen(s, dpr, !!dirs[i].noLift), scene = directedScene(p.scene, dirs[i], sceneSpace(s.w, s.h).wide, p.speaker);
        const plan = planPicture(scene, on.w, on.h, on.o), now = cut(scene, on, plan);
        pictures++;
        if (cut(scene, on, null).length) before++;
        if (plan.back > 1) back++;
        assert.ok(plan.back <= BACK_MOST + 1e-9);
        if (now.length) bad.push(`${id} ${i} (${p.speaker}) ${name} x${dpr}: ${now.join(', ')}`);
      }
    });
  }
  t.diagnostic(`${pictures} pictures on a screen; the direction alone cuts a face in ${before}; held, in ${bad.length}; ${back} stand back`);
  assert.ok(before > 0, 'the check sees the old fault');
  assert.deepEqual(bad, []);
});

test('a face painted into a plate is held too: World 4 opens on Pokey hanging over the gorge', () => {
  const panels = SCENES.find((q) => q.id === 'open4')!.panels, dirs = directScene(panels), on = onScreen(SCREENS['sideways 844x390'], 2, false);
  const scene = directedScene(panels[0].scene, dirs[0], true, 'Narrator');
  assert.deepEqual([cut(scene, on, null), cut(scene, on, planPicture(scene, on.w, on.h, on.o))], [['Pokey'], []]);
});

test('the pouch (World 5, halfway): sideways at sharpness 1 the direction alone cuts Pokey, held he and Dot are both whole', () => {
  const panels = SCENES.find((q) => q.id === 'mid5')!.panels, dirs = directScene(panels), s = SCREENS['sideways 844x390'];
  const on = onScreen(s, 1, false), scene = directedScene(panels[5].scene, dirs[5], true, 'Pokey'), plan = planPicture(scene, on.w, on.h, on.o);
  assert.ok(cut(scene, on, null).includes('Pokey'));
  assert.deepEqual(cut(scene, on, plan), []);
  assert.equal(plan.held.length, 2);
});

test('a view whose faces are all in is left exactly as it was; a moving camera never jumps', () => {
  const free: FreeScreen = { bottom: 340, buttons: [{ x0: 0, x1: 260, y0: 10, y1: 70 }] }, w = 1168, h = 540;
  const v = { z: 1.3, fx: 500, cy: 300 };
  assert.deepEqual(holdFaces(v, [{ x0: 480, x1: 560, y0: 200, y1: 260 }], free, w, h, 0), v);
  // (the camera slides past a face under the button: from frame to frame the view moves no more than a few units)
  let last: { z: number; fx: number; cy: number } | null = null;
  for (let k = 0; k <= 300; k++) {
    const got = holdFaces({ z: 1.2 + k * 0.001, fx: 450 + k, cy: 330 }, [{ x0: 420, x1: 520, y0: 120, y1: 230 }, { x0: 760, x1: 850, y0: 160, y1: 230 }], free, w, h, 0)!;
    assert.ok(got);
    if (last) assert.ok(Math.abs(got.cy - last.cy) < 6 && Math.abs(got.fx - last.fx) < 6 && Math.abs(got.z - last.z) < 0.03, `step ${k}: ${JSON.stringify(last)} to ${JSON.stringify(got)}`);
    last = got;
  }
});

test('the stage panel card (a story picture over play) holds its faces too', () => {
  const bad: string[] = [];
  stagePanelLines().forEach((p, i) => {
    for (const [cw, ch] of [[340, 190], [300, 150]]) {
      const sp = sceneSpace(cw, ch), scene = directedScene(p.scene, directScene([p])[0], true, p.speaker);
      const o: ViewOpts & { free: FreeScreen } = { lift: 0, feetMax: 0.95, top: sp.top, boxTop: 0.95, dev: 2 * sp.k, free: { bottom: 0.95 * (sp.h + sp.top), buttons: [] } };
      const on = { w: sp.w, h: sp.h, o }, now = cut(scene, on, planPicture(scene, sp.w, sp.h, o));
      if (now.length) bad.push(`${i} ${cw}x${ch}: ${now.join(', ')}`);
    }
  });
  assert.deepEqual(bad, []);
});
