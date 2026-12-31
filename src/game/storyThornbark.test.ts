/** Thornbark's two sheets, 0.5 MB, come with a story he is in and with no other: every guardian's story fetched them, and on a slow line they stood before the guardian himself (ENG-STEPFOOT, 12-31) */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

// (the bundler's lists of files: none are needed here)
registerHooks({ load(url, context, next) { const q = next(url, context), t = typeof q.source === 'string' ? q.source : q.source ? Buffer.from(q.source as Uint8Array).toString('utf8') : ''; return t.includes('import.meta.glob(') ? { ...q, source: t.replaceAll('import.meta.glob(', '((..._a) => ({}))(') } : q; } });
const asked: string[] = [];
class Pic { onload = null; onerror = null; complete = false; naturalWidth = 0; at = ''; get src() { return this.at; } set src(u: string) { this.at = u; if (u && !u.startsWith('data:')) asked.push(u.split('/').pop()!.split('?')[0]); } decode() { return Promise.resolve(); } addEventListener() { /* */ } }
Object.assign(globalThis, { Image: Pic, HTMLImageElement: Pic });
const { warmStoryCast, warmThornbark } = await import('./storyArt.ts');
const his = () => asked.filter((f) => f.startsWith('thorn')).sort(), panel = (...kinds: string[]) => ({ scene: { actors: kinds.map((kind) => ({ kind })) } });

test('the cast that every story has is asked for without him; he comes for a story he is in', () => {
  warmStoryCast(); warmThornbark([panel('pokey', 'boss'), panel('dot')]); assert.deepEqual(his(), []);
  warmThornbark([panel('pokey'), panel('pokey', 'thornbark')]); assert.deepEqual(his(), ['thornbark-free.webp', 'thornhedge.webp']);
});
test('both places that tell a story ask for him by its cast', () => {
  for (const f of ['StoryPlayer', 'StagePanel']) assert.match(readFileSync(new URL(`../components/${f}.tsx`, import.meta.url), 'utf8'), /warmThornbark\((panels|view\.lines)\)/, f);
});
