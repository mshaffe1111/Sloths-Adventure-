/** The toy pages' own build file (tools/testlink/vite.testlink.config.ts) can be read, and what it lists is there. No test and no type check saw that file: on 12-30 a join of four levels lost two quotes in it, and no toy page built (the lead found it) */
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { transformSync } from 'esbuild';

const FILE = new URL('../../tools/testlink/vite.testlink.config.ts', import.meta.url);
const parses = (text: string): boolean => { try { transformSync(text, { loader: 'ts', logLevel: 'silent' }); return true; } catch { return false; } };
/** a map of it, by name: it stands in one line */
const map = (text: string, name: string): Record<string, unknown> => { const l = text.split('\n').find((q) => q.startsWith(`const ${name}:`))!; return new Function('HOME84', `return ${l.slice(l.indexOf('> = ') + 4).replace(/;[^;]*$/, '')}`)('') as Record<string, unknown>; };
test('the toy pages\' build file parses; every page has its file, and every painted one is a page', () => {
  const t = fs.readFileSync(FILE, 'utf8'), broken = t.replace("'night-tree': /", 'night-tree: /'); assert.ok(parses(t)); assert.ok(broken !== t && !parses(broken), 'and it would see the fault of 12-30');
  const app = map(t, 'TOY_APP'), paint = map(t, 'TOY_PAINTED'); assert.ok(Object.keys(app).length > 30 && Object.keys(paint).length > 20);
  for (const [k, f] of Object.entries(app)) assert.ok(fs.existsSync(new URL(`../../${f as string}`, import.meta.url)), `${k}: ${f as string}`); for (const k of Object.keys(paint)) assert.ok(k in app, `${k} is no page`);
});
