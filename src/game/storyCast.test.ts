/**
 * A STORY ASKS FOR WHOEVER IS IN IT, AND FOR NOBODY ELSE (storyCast.ts; ENG-W6LEAF, 1-1). Every scene of the game and every picture held up in a stage is drawn here by the story's own drawing (storyArt.ts), from first to last, upright and sideways, as the
 * player moves through it; a page of the cast that is not in is asked for as it is first drawn. What the drawing asks for that way and what the story asks for as it opens have to be the same, both ways.
 */
import './headlessDom.ts';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { StoryPanel } from './story.ts';
import type { DemoId } from './movesJournal.ts';

// (the bundler's import.meta.glob, answered from the folder itself, as tools/inspect/waitedFor.ts does)
const g = globalThis as Record<string, unknown>;
g.__glob = (from: string, pattern: string) => {
  const cut = pattern.lastIndexOf('/'), dir = new URL(`${pattern.slice(0, cut)}/`, from), like = new RegExp(`^${pattern.slice(cut + 1).replace(/[.]/g, '\\.').replace(/\*/g, '[^/]*')}$`), at = fileURLToPath(dir);
  return Object.fromEntries((existsSync(at) ? readdirSync(at) : []).filter((f) => like.test(f)).map((f) => [`${pattern.slice(0, cut)}/${f}`, new URL(f, dir).href]));
};
registerHooks({ load(url, context, next) { const q = next(url, context); if (!url.includes('/src/') || q.source === undefined || q.source === null) return q; const text = typeof q.source === 'string' ? q.source : Buffer.from(q.source as Uint8Array).toString('utf8'); return text.includes('import.meta.glob(') ? { ...q, source: text.replaceAll('import.meta.glob(', 'globalThis.__glob(import.meta.url, ') } : q; } });

/** the pages of the cast asked for, and those something was painted from: of the three by name (`pokey-2`), of the crowd by number */
let asked = new Set<string>(), painted = new Set<string>(), /** each piece cut out of them, with its page */ cuts = new Set<string>(), /** a page that does not come */ held = '', /** every file asked for, by its name */ files: string[] = [], /** nothing of these comes till it is let */ kept: RegExp | null = null;
const castName = (u: string) => /\/story\/hd\/([a-z]+-\d+)\.webp/.exec(u)?.[1] ?? /\/characters\/cels-(\d+)\.webp/.exec(u)?.[1];
/** the line is slow: a page is in when it is let in */
let slow = false, came = new Set<string>(), waits: Array<() => void> = []; const letIn = (): void => { const w = waits; waits = []; for (const f of w) f(); };
class Pic {
  onload: (() => void) | null = null; onerror: (() => void) | null = null; complete = false; width = 2048; height = 2048; naturalWidth = 0; naturalHeight = 0; private at = '';
  addEventListener() { /* */ } removeEventListener() { /* */ }
  get src() { return this.at; }
  set src(u: string) { this.at = u; if (!u) return; const c = castName(u); if (c) asked.add(c); files.push(u.slice(u.lastIndexOf('/') + 1)); if (kept?.test(u)) return; if (c && c === held) return; const go = (f: () => void) => (slow && c ? void waits.push(() => { came.add(c); f(); }) : queueMicrotask(f)); go(() => { if (this.at !== u) return; this.complete = true; this.naturalWidth = this.naturalHeight = 2048; this.onload?.(); }); }
}
class Canvas { width = 300; height = 150; style = {}; private x = surface(); getContext() { return this.x; } }
g.Image = Pic; g.HTMLImageElement = Pic; g.HTMLCanvasElement = Canvas;
/** a drawing surface that takes every call and keeps what is set on it */
function surface(): CanvasRenderingContext2D {
  const own = new Map<PropertyKey, unknown>([['globalAlpha', 1], ['canvas', { width: 390, height: 844 }]]), grad = { addColorStop() { /* */ } }, nop = () => undefined, px = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * Math.ceil(w) * Math.ceil(h)) });
  const fns: Record<string, unknown> = { measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => ({ setTransform() { /* */ } }), getImageData: (_x: number, _y: number, w: number, h: number) => px(w, h), createImageData: px,
    drawImage: (im: unknown, ...q: number[]) => { const c = im instanceof Pic ? castName(im.src) : undefined; if (c) { painted.add(c); cuts.add(`${c} ${q.slice(0, 4).join(' ')}`); } } };
  return new Proxy({}, { get: (_t, k) => (own.has(k) ? own.get(k) : fns[k as string] ?? nop), set: (_t, k, v) => { own.set(k, v); return true; }, has: () => true }) as CanvasRenderingContext2D;
}
(g.document as Record<string, unknown>).createElement = () => new Canvas();

const { drawStoryScene, releaseStoryArt, warmStoryCast } = await import('./storyArt.ts');
const { sceneList, scenePanels } = await import('./sceneList.ts'), { STAGE_PANELS } = await import('./storyStage.ts'), { directScene, directedScene } = await import('./storyDirect.ts'), { withWorldPlate } = await import('./plateData.ts');
const { asMoves } = await import('./storyActors.ts'), { WORLDS_DATA } = await import('./worldsData.ts'), { BONUS_FIND, FINDS } = await import('./finds.ts'), { CELS, HEADS } = await import('./storyCels.ts'), { castOf, onPages } = await import('./storyCast.ts'), { openingFiles, openStory, OPENING } = await import('./storyOpening.ts'), { lineHeld } = await import('../audio/line.ts'), { trackAtlas } = await import('./atlasLoader.ts'), { askScene, openBook } = await import('./journalScenes.ts');
const ctx = surface(), tick = () => new Promise<void>((ok) => { setImmediate(ok); });

const bossName = (w: number) => WORLDS_DATA[w - 1].bossName, every = [...FINDS.map((f) => f.id), BONUS_FIND.id];
const STORIES: Array<[string, readonly StoryPanel[]]> = [
  ...sceneList().map((e) => [e.id, scenePanels(e, { finds: every, thornHeart: true, bossName })] as [string, StoryPanel[]]),
  ...['ending', 'after'].map((id) => [`${id}, nothing found`, scenePanels(sceneList().find((e) => e.id === id)!, { finds: [], thornHeart: false, bossName })] as [string, StoryPanel[]]),
  ...Object.entries(STAGE_PANELS).map(([id, p]) => [`in a stage: ${id}`, p] as [string, readonly StoryPanel[]]),
];

/** what the drawing of one picture asks for, nothing having been fetched before: both ways up, long enough for its slowest pose */
async function drawn(panels: readonly StoryPanel[], i: number): Promise<Set<string>> {
  releaseStoryArt(); await tick(); asked = new Set(); painted = new Set(); const p = panels[i], dir = directScene([...panels])[i];
  for (const scene of [p.scene, ...(p.hold ? [p.hold.reach] : [])]) for (const side of [false, true]) {
    const s = withWorldPlate(directedScene(scene, dir, side, p.speaker), side), last = Math.max(4, ...s.actors.flatMap((a) => [...(a.seq ?? []).map((k) => k.at + 3), (side ? 0 : 13) + asMoves(a.move).reduce((e, m) => (m.at ?? e) + m.dur, 0)])); // (13 s: once through the longest mood, his idling, from where his walk has ended)
    for (let t = 0; t <= last; t += 0.4) { drawStoryScene(ctx, s, t, side ? 960 : 720, 540); await tick(); }
  }
  // (the head beside a speaker's name: CelHead.tsx)
  const head = HEADS[p.speaker]; if (head) { asked.add(String(CELS[head.key].a)); painted.add(String(CELS[head.key].a)); }
  return asked;
}
/** what is asked for as a story of these pictures opens */
async function opened(panels: readonly StoryPanel[]): Promise<Set<string>> { releaseStoryArt(); await tick(); asked = new Set(); warmStoryCast(panels, Infinity); await tick(); return asked; }

test('every picture of every story has asked for exactly the people it shows, and a story asks for all of it as it opens', async () => {
  assert.ok(STORIES.length > 60, `${STORIES.length} stories`); let less = 0; const idle: string[] = [];
  for (const [id, panels] of STORIES) {
    const all = new Set<string>();
    for (const [i, p] of panels.entries()) { const see = [...(await drawn(panels, i))].sort(), ask = [...(await opened([p]))].sort(); assert.deepEqual(ask, see, `${id}, picture ${i}: asked for (first), and drawn`); idle.push(...see.filter((c) => !painted.has(c)).map((c) => `${id} ${i}: ${c}`)); for (const c of see) all.add(c); }
    assert.deepEqual([...(await opened(panels))].sort(), [...all].sort(), id); if (all.size < 17) less++;
  }
  assert.deepEqual(idle, [], 'asked for, and nothing of it is ever seen');
  assert.ok(less > 55, `${less} of ${STORIES.length} leave somebody out`);
});
test('while one of his pages is still on its way, whoever stands on two holds ONE pose of this picture from the page that is in: he does not come and go with his poses, and he is there; with none in he is not (ENG-STEPFOOT, 1-1: his big face; the lead\'s sheet: gone in the seventh picture)', async () => {
  let two = 0, seen = 0;
  for (const [id, panels] of STORIES) for (const [i, p] of panels.entries()) for (const a of p.scene.actors) {
    const pages = onPages(a); if (!pages.length) continue; if (a.portrait && pages.length > 1) two++;
    for (const late of pages) {
      releaseStoryArt(); await tick(); held = late; const s = { ...p.scene, actors: [a] }; drawStoryScene(ctx, s, 0, 720, 540); await tick(); const seenAt: number[] = [], every = new Set<string>();
      for (let t = 0; t <= 6; t += 0.5) { cuts = new Set(); drawStoryScene(ctx, s, t, 720, 540); await tick(); if ([...cuts].some((c) => pages.includes(c.split(' ')[0]))) seenAt.push(t); for (const c of cuts) every.add(c); }
      assert.equal(seenAt.length, pages.length > 1 ? 13 : 0, `${id}, picture ${i}: ${late} is still on its way, and he is there only at ${seenAt.join(' ')}`);
      // (the number on Meeca's bib is a second cut out of the same pose)
      const at = (c: string) => c.split(' ').slice(1).map(Number), inside = (c: string, d: string) => { const [x, y, w, h] = at(c), [X, Y, W, H] = at(d); return c !== d && c.split(' ')[0] === d.split(' ')[0] && x >= X && y >= Y && x + w <= X + W && y + h <= Y + H; }, mine = [...every].filter((c) => pages.includes(c.split(' ')[0])), his = mine.filter((c) => !mine.some((d) => inside(c, d))); assert.ok(his.every((c) => !c.startsWith(`${late} `))); assert.equal(his.length, pages.length > 1 ? 1 : 0, `${id}, picture ${i}: ${late} is still on its way: ${his.join(', ')}`); held = ''; seen++;
    }
  }
  assert.ok(two >= 2 && seen > 1000, `${two} big faces on two pages, ${seen} looks`); releaseStoryArt(); await tick();
});
test('ONE AT A TIME while the first two pictures want somebody, one page for each of them first, then two: at once they would share the line, and all come at the last moment; whose turn is still to come is not asked for by the drawing either; a page turned puts its people next; and when the story closes nobody more is asked for', async () => {
  const prologue = STORIES[0][1], all = castOf(prologue).map(String), first = castOf(prologue.slice(0, 2)).map(String), flight = () => [...asked].filter((c) => !came.has(c)).length; assert.ok(all.length > 8 && first.length >= 3);
  releaseStoryArt(); await tick(); asked = new Set(); came = new Set(); slow = true; warmStoryCast(prologue); let most = 0;
  for (let n = 1; n <= first.length; n++) { drawStoryScene(ctx, prologue[1].scene, 0, 720, 540); assert.deepEqual([...asked], all.slice(0, n), `${n}`); assert.equal(flight(), 1); letIn(); for (let i = 0; i < 4; i++) await tick(); }
  for (let n = 0; n < 40 && came.size < all.length; n++) { most = Math.max(most, flight()); letIn(); for (let i = 0; i < 4; i++) await tick(); }
  assert.deepEqual([...asked], all); assert.equal(most, 2);
  // (he turns the page to where Meeca is: she is next, whoever stood before her)
  const at = prologue.findIndex((p) => p.scene.actors.some((a) => a.kind === 'daisy')); releaseStoryArt(); await tick(); asked = new Set(); came = new Set(); warmStoryCast(prologue); warmStoryCast(prologue.slice(at)); assert.ok([...asked].length <= 2); for (let n = 0; n < 4; n++) { letIn(); for (let i = 0; i < 4; i++) await tick(); } assert.ok([...asked].slice(0, 5).some((c) => c.startsWith('meeca')), [...asked].join());
  releaseStoryArt(); await tick(); asked = new Set(); came = new Set(); warmStoryCast(prologue); releaseStoryArt(); letIn(); for (let i = 0; i < 20; i++) await tick(); assert.deepEqual([...asked], all.slice(0, 1)); slow = false;
});
test('and they are asked for in the order they come on', () => {
  const mid = STORIES.find(([id]) => id === 'mid1')![1], her = mid.flatMap((p) => p.scene.actors).find((a) => a.kind === 'cel')!, on = castOf(mid);
  assert.ok(on.indexOf(CELS[[her.seq![0].frame!].flat()[0]].a) > on.indexOf('dot-0'), on.join()); // (World 1's halfway scene: the two of them, and Meeca in her cell in its third picture)
  for (const [id, panels] of STORIES) {
    const all = castOf(panels), from = new Map<unknown, number>(); panels.forEach((p, i) => { for (const c of castOf([p])) if (!from.has(c)) from.set(c, i); });
    // (Pokey and Meeca: every page of theirs counts from the picture they first come on in, so that nobody who stands there is gone again behind somebody new)
    const since = (c: unknown) => { const who = /^(pokey|meeca)-/.exec(String(c))?.[0]; return who ? Math.min(...all.filter((k) => String(k).startsWith(who)).map((k) => from.get(k)!)) : from.get(c)!; };
    for (let n = 1; n < all.length; n++) assert.ok(since(all[n]) >= since(all[n - 1]), `${id}: ${all.join(' ')}`);
  }
});

// ── how a story opens on a poor line (storyOpening.ts) ──
const prologue2 = () => STORIES[0][1].slice(0, 2).map((p) => ({ ...p, scene: withWorldPlate(p.scene, false) })), ms = (n: number) => new Promise<void>((ok) => { setTimeout(ok, n); });
test('THE PAINTING FIRST, ALONE (the lead, 1-1): till it is in nobody is drawn and nobody asked for; then who stands in the first two pictures; the music waits for all of them, and not a moment longer', async () => {
  releaseStoryArt(); await tick(); files = []; kept = /./; let then = 0; const two = prologue2(), all = castOf(two), draw = () => drawStoryScene(ctx, two[0].scene, 1, 390, 540);
  const end = openStory(two, () => { then++; warmStoryCast(STORIES[0][1]); }); for (let i = 0; i < 4; i++) { draw(); await ms(OPENING.look); }
  assert.deepEqual([...new Set(files)], ['w1-day.webp']); assert.equal(then, 0); assert.ok(lineHeld());
  // (it comes: the plate is let go and asked for anew, as a picture that is there)
  kept = /pokey-1/; releaseStoryArt(); await tick(); files = []; for (let i = 0; i < 4; i++) { draw(); await ms(OPENING.look); }
  assert.equal(then, 1); assert.equal(files[0], 'w1-day.webp'); const cast = files.map((f) => f.replace('.webp', '')).filter((f) => all.includes(f)); assert.deepEqual(cast, all.slice(0, all.indexOf('pokey-1') + 1), 'one after the other, and he is still on his way'); assert.ok(lineHeld());
  kept = null; releaseStoryArt(); await tick(); warmStoryCast(two); await ms(3 * OPENING.look); assert.equal(lineHeld(), false); end();
});
test('a painting that does not come holds nobody up for good, a story that closes lets the line go, and what the screen before it still wants steps back', async () => {
  releaseStoryArt(); await tick(); kept = /./; const was = { ...OPENING }; OPENING.alone = 120; let then = 0, again = 0; const im = new Pic(); trackAtlas(im as unknown as HTMLImageElement, 'https://x/assets/w5-props.webp', () => {}, () => { again++; });
  const end = openStory(prologue2(), () => { then++; }); assert.equal(again, 1); assert.equal(im.src, ''); await ms(300); assert.equal(then, 1); assert.ok(lineHeld()); end(); assert.equal(lineHeld(), false); Object.assign(OPENING, was); kept = null; releaseStoryArt(); await tick();
});
test('a new player\'s prologue is fetched behind the title: its painting, then whoever is in its first two pictures; the short how-to before it brings nothing of the book\'s other worlds', () => {
  assert.deepEqual(openingFiles(prologue2()), ['w1-day.webp', ...castOf(prologue2()).map((c) => `${c}.webp`)]);
  // (the three pages a new player sees, each by the names of what it brings; the other pages, and the whole book: journalAsk.test.ts)
  files = []; openBook(); const asks = (id: DemoId): string[] => { const n = files.length; askScene(id); return files.slice(n).sort(); };
  assert.deepEqual(asks('run'), ['hero-standard.webp', 'props-atlas.webp', 'w1c-mid.webp']); assert.deepEqual(asks('jump'), []); assert.deepEqual(asks('punch'), ['goldsnake-head.webp', 'goldsnake-sleep.webp', 'goldsnake-wake.webp']);
});
test('one story opens once, however often the page hands it in as a new list (App.tsx makes one at every redraw: the talk after 9-10 opened twice); and who has had no look before his time was up asks for the rest all the same', async () => {
  const { sameStory } = await import('./storyOpening.ts'), { bossPanels } = await import('./storyBosses.ts'), a = bossPanels(9, 'defeat', 'x'), b = bossPanels(9, 'defeat', 'x'); assert.notEqual(a, b); assert.ok(sameStory(a, b)); assert.ok(!sameStory(a, bossPanels(7, 'defeat', 'x'))); assert.ok(!sameStory(a, a.slice(1)));
  for (const [i, [id, p]] of STORIES.entries()) for (const [other, q] of STORIES.slice(i + 1)) if (p !== q && sameStory(p, q)) assert.deepEqual(p.map((z) => z.scene), q.map((z) => z.scene), `${id} and ${other} say the same and show something else`);
  const player = readFileSync(new URL('../components/StoryPlayer.tsx', import.meta.url), 'utf8'); assert.match(player, /if \(!sameStory\(kept\.current, given\)\) kept\.current = given;/); assert.match(player, /useState\(\(\) => \(typeof window === 'undefined' \? \{ w: 844, h: 390 \} : \{ w: window\.innerWidth, h: /, 'held as the phone is, from the first picture on');
  releaseStoryArt(); await tick(); kept = /./; const was = { ...OPENING }; Object.assign(OPENING, { alone: 60, quiet: 90, look: 1000 }); let then = 0; const end = openStory(prologue2(), () => { then++; }); await ms(160); assert.equal(then, 1); assert.equal(lineHeld(), false); end(); Object.assign(OPENING, was); kept = null; releaseStoryArt(); await tick();
});
