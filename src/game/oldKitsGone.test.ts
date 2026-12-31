/**
 * WHAT WENT WITH WORLDS 6 TO 8'S OLD KITS, AND WHAT MUST NOT (the lead, 12-29; reference/qa-reports/ENG-W6LEAF/dead-kits/LIST.md; ENG-W6LEAF). Every level of theirs is hand-made: none holds a puzzle room, a crumbling
 * ruin tile, a swinging liana in World 7 or water in Worlds 7 and 8. So their sheets are out, or no longer asked for there. Two places draw something of it that no built level shows: the perch that cracks in the first
 * guardian's fight, and the journal's page of the swing, opened after a World 7 level
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RealPlay } from './realPlay.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { HAND_STAGES, oldBuilder } from './protoStage.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { stageSheets } from './stageSheets.ts';
import { builtStageKeys, drawsPuzzleKit } from './stageManifest.ts';

/** every picture asked for from here on; each has loaded a moment later */
const asked = [] as string[], was = globalThis.Image;
class Loads { onload: null | (() => void) = null; onerror: null | (() => void) = null; complete = true; width = 2048; height = 2048; naturalWidth = 2048; naturalHeight = 2048; url = ''; decode() { return Promise.resolve(); } get src() { return this.url; } set src(v: string) { this.url = v; asked.push(v); queueMicrotask(() => this.onload?.()); } }
const loads = () => { globalThis.Image = Loads as unknown as typeof Image; asked.length = 0; };
/** a canvas that only remembers which pictures were drawn */
const canvas = () => { const drawn: string[] = []; const ctx = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : k === 'drawImage' ? (im: { src?: string }) => { drawn.push(im?.src ?? 'baked'); } : k === 'canvas' ? { width: 800, height: 600 } : k === 'getTransform' ? () => ({ a: 1, d: 1, e: 0, f: 0 }) : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => undefined), set: (o, k, v) => { o[k as string] = v; return true; } }); return { ctx: ctx as unknown as CanvasRenderingContext2D, drawn }; };
const settle = () => new Promise((r) => setTimeout(r, 5)), on = { hand: true, paint: true };

test('Worlds 6 to 8: a level asks for the puzzle kit, the ruin tile and the dirty water only if it holds what draws from them, on both settings', () => {
  let n = 0;
  for (const l of generateAllLevels().filter((q) => q.worldIndex >= 6 && q.worldIndex <= 8)) for (const s of ['normal', 'easy'] as const) {
    const st = generateStage({ ...l, unlocked: true }, s), keys = [...stageSheets(l, on), ...builtStageKeys(st)], at = `${l.id} ${s}`; n++;
    assert.equal(keys.includes('kit-pieces'), drawsPuzzleKit(st), at);
    // (World 7's crumbling ruin tile went with its picture: a level that wants one again has to bring its own)
    assert.ok(!st.platforms.some((p) => p.crumbleAfter !== undefined), at);
    // (6-8's rising tide is that water, and no field of the built level says so)
    assert.equal(keys.includes('bad-water'), l.id === '6-8' || st.waterY !== undefined || !!st.rivers?.length, at);
    if (l.worldIndex === 7) assert.ok(!(st.vines ?? []).some((v) => v.vineType === 'swing_liana'), `${at}: a swinging liana hangs from World 7's kit now; its stone lintels are gone: look at it`);
  }
  assert.equal(n, 60);
});
test('to say which world it is loads no water; who draws it has the right sheet, back and forth between two worlds', async () => {
  const w = await import('./badWaterArt.ts'); loads();
  for (const k of [7, 8, 9, 10, 7]) w.setBadWaterWorld(k); assert.equal(asked.length, 0);
  for (const [k, sheet] of [[9, 'w9-water'], [6, 'w6-water'], [9, 'w9-water']] as const) { w.setBadWaterWorld(k); w.badWaterReady(); await settle(); assert.ok(w.badWaterReady()); assert.match(w.currentBadWaterUrl(), new RegExp(sheet)); }
  assert.equal(asked.filter((u) => u.includes('water')).length, 2, 'each once'); globalThis.Image = was;
});
test('the journal\'s page of the swing, opened after a level of World 7: a painted liana, of a sheet that is in the game', async () => {
  const { setKitWorld, protoArtReady } = await import('./protoArt.ts'), { drawScene } = await import('./journalScenes.ts');
  for (const w of [7, 6, 1]) { loads(); setKitWorld(w); protoArtReady(); await settle(); protoArtReady(); await settle(); const { ctx, drawn } = canvas(); drawScene(ctx, 'swing', 0.4, 0.4);
    const files = [...new Set(drawn.filter((u) => u.startsWith('file:')))]; for (const u of files) assert.ok(fs.existsSync(fileURLToPath(u)), u);
    if (w === 7) assert.ok(files.some((u) => /kits\/w7\.webp|props-atlas/.test(u)), `World ${w}: ${files.join()}`); }
  globalThis.Image = was;
});
test('no game file reaches the old kits of Worlds 6 to 8 or their rolls (only gen2/oldKits.ts opens them, and only tests, tools and toys open that), nor the old builders of Worlds 1, 3 and 4 (oldStages.ts and what it is made of)', () => {
  const root = fileURLToPath(new URL('..', import.meta.url)), seen = new Set<string>(), hit: string[] = [];
  const resolve = (from: string, to: string) => { const at = path.resolve(path.dirname(from), to); return [at, `${at}.ts`, `${at}.tsx`].find((q) => fs.existsSync(q) && fs.statSync(q).isFile()); };
  const walk = (f: string) => { if (seen.has(f) || !/\.tsx?$/.test(f)) return; seen.add(f); const t = fs.readFileSync(f, 'utf8');
    for (const m of t.matchAll(/^(?:import|export)\s(?!type\b)[^;]*?from\s+'(\.[^']+)'|^import\s+'(\.[^']+)'|\bimport\(\s*'(\.[^']+)'/gm)) { const to = resolve(f, m[1] ?? m[2] ?? m[3]); if (!to) continue;
      if (/gen2\/(oldKits|seeds)\.ts$|gen2\/worlds\/w[678][A-Za-z]*\.ts$|rolledSample\.ts$|game\/(oldStages|w4Stage43|w4Stage49|w[34]Sections|w4Normal)\.ts$|mixer\/(w1mix|post)\.ts$/.test(to)) hit.push(`${path.relative(root, f)} -> ${path.relative(root, to)}`); else walk(to); } };
  walk(path.join(root, 'main.tsx')); assert.ok(seen.size > 400, `${seen.size} files walked`); assert.deepEqual(hit, []);
});


test('the game never asks for an old builder of Worlds 1, 3 and 4: every stage of their table (protoStage.ts HAND_STAGES) is laid by hand, but 1-1, which gen2 builds from its proven list', () => {
  // (stageGenerator.ts takes a level laid by hand first and throws on an old plan with no builder open: a name in the table with no level behind it would stop the game at Play)
  assert.deepEqual(Object.keys(HAND_STAGES).filter((id) => !DIRECT_LEVELS[id]), ['1-1']);
  assert.equal(oldBuilder.build, null, 'nothing this file opens, the generator and every level among it, opens oldStages.ts');
});
