/**
 * WORLD 6'S WATER IS "THE GRAY" (the lead, 12-23): wherever a player reads of it, never "black water", and never "mud" (mud is the stuff he digs through,
 * softMud.ts). Asked of every string in the game's own source, comments left out, so a line written in a new place is asked too.
 * (Blackwater in one word is a name, of a stage and of the Reaver's own water: it stays.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOT_LINES } from './dotLinesData.ts';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? (f.name === 'assets' ? [] : files(path.join(d, f.name))) : /\.tsx?$/.test(f.name) && !/\.test\.tsx?$/.test(f.name) ? [path.join(d, f.name)] : []));
/** a source file with its comments taken out: a string or a template is stepped over whole, so what looks like a comment in one stays */
const bare = (code: string): string => code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => (m.startsWith('/') ? ' ' : m));
const BLACK = /black\s+water/i;

test('nothing a player can read says "black water": it is the gray', () => {
  const all = files(SRC), bad = all.flatMap((f) => { const code = fs.readFileSync(f, 'utf8'); return BLACK.test(code) ? bare(code).split('\n').filter((t) => BLACK.test(t) && !(/[\\/]gen2[\\/]/.test(f) && /^\s*name: '/.test(t)) /* (a rolled section's own name, never shown) */).map((t) => `${path.relative(SRC, f)}: ${t.trim().slice(0, 120)}`) : []; });
  assert.ok(all.length > 300, `${all.length} files read`);
  assert.deepEqual(bad, []);
  // (planted: in a string, between two tags; in a comment it may stay)
  const plant = "// black water\nconst a = 'Over the black water.'; /* black water */\nconst b = <p>The black water waits</p>;\nconst c = `http://x black water`;";
  assert.equal(bare(plant).split('\n').filter((t) => BLACK.test(t)).length, 3);
  assert.ok(!BLACK.test(bare('// black water\n/* black water */')));
});

/** a line of World 6's that says mud speaks of what he digs through */
const DIGS = /\b(dig|digs|dug|push|wall|soft|round|scoop|stuck)\b/i;
const muddy = (rows: ReadonlyArray<readonly [string, string, ...unknown[]]>) => rows.filter((r) => /^6-/.test(r[1]) || /^(say|way|find)\.6\b/.test(r[0])).filter((r) => r.slice(1).some((t) => typeof t === 'string' && /\bmud\b/i.test(t) && !DIGS.test(t))).map((r) => r[0]);

test('no line of World 6 calls its water mud: mud is what he digs', () => {
  assert.deepEqual(muddy(DOT_LINES as never), []);
  assert.deepEqual(muddy([['say.6-1.a', '6-1', 'The mud has opinions.'], ['say.6-1.mud', '6-1', 'Out! Out!'], ['say.6-1.b', '6-1', "That's mud, not a wall. Dig!"], ['say.7-1.a', '7-1', 'Mud again.']]), ['say.6-1.a']);
});
