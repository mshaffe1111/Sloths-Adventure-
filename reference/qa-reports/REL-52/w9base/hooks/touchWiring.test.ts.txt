/**
 * WHAT THE SCREEN HANDS THE GAME (REL-52, 12-28; the lead: for each hook one test that is red when its line is dead). TouchController.tsx is the one place where the fingers, the recogniser
 * (touchGestures.ts) and the engine's input (inputEngine.ts) meet, and no test plays through it: touchRig.ts and glassHand.ts wire a copy of their own. A line of it that dies says nothing anywhere. So its
 * CODE is read, comments taken out (a join once put a line behind one): whatever the recogniser asks or says, whatever the input waits for, and whoever watches the glass has its line here.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

/** a file's code on one line, without one comment (and without its types: the names are read from what runs) */
const code = (f: string): string => transformSync(readFileSync(new URL(f, import.meta.url), 'utf8'), { loader: f.endsWith('x') ? 'tsx' : 'ts', jsx: 'preserve', target: 'esnext' }).code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');
const PAD = code('./TouchController.tsx'), READER = code('../game/touchGestures.ts');
/** (what the input waits for says so in its type alone) */
const WAITS = [...readFileSync(new URL('../game/inputEngine.ts', import.meta.url), 'utf8').matchAll(/^ {2}(?:public )?(\w+): \(\([^)]*\) => [^)]+\) \| null/gm)].map((m) => m[1]).filter((n) => !['onThumbs', 'onBlurKept'].includes(n)); // (those two are not the pad's: PadController.tsx and App.tsx give them)
const names = (s: string, re: RegExp): string[] => [...new Set([...s.matchAll(re)].map((m) => m[1]))].sort();
const SAYS = names(READER, /this\.sink\.(\w+)/g), ASKS = names(READER, /this\.env\?*\.(\w+)/g);
/** the lines missing in `pad` */
function missing(pad: string): string[] {
  const out: string[] = [], from = pad.indexOf('new TouchGestures('), made = pad.slice(from, pad.indexOf('const G = gestures.current', from)), cut = made.indexOf('() => window.innerWidth'), sink = made.slice(0, cut), env = made.slice(cut);
  for (const n of SAYS) { const i = sink.search(new RegExp(`\\b${n}: \\(`)), body = i < 0 ? '' : sink.slice(i, sink.indexOf('} ,', i) < 0 ? sink.indexOf(' },', i) : sink.indexOf('} ,', i)); if (!/inputEngine\.|marks\./.test(body)) out.push(`it says '${n}', and nobody hears it`); }
  for (const n of ASKS) if (!new RegExp(`[{,] ?${n}(?::|,| })`).test(env)) out.push(`it asks '${n}', and nobody answers`);
  for (const n of WAITS) if (!new RegExp(`inputEngine\\.${n} = \\([^()]*\\) => `).test(pad)) out.push(`the input waits for '${n}', and nobody gives it`);
  for (const [f, what] of [['fingerDown', 'down'], ['fingerMove', 'move'], ['fingerUp', 'up'], ['fingerCancel', 'up'], ['onStart', 'keepOnly']] as const) {
    const i = pad.indexOf(`const ${f} = (`), next = pad.slice(i + 8).search(/ const (?:finger\w+|on[A-Z]\w+) = \(/);
    if (i < 0 || !pad.slice(i, i + 8 + next).includes(`inputEngine.glass.${what}(`)) out.push(`${f}: whoever watches the glass is not told`);
  }
  return out;
}
test('every word of the recogniser is heard, every question of it answered, every line the input waits for is given, and the watched glass is told of each finger', () => {
  assert.ok(SAYS.length >= 11 && ASKS.length >= 15 && WAITS.length >= 6, `the words are found: ${SAYS}; ${ASKS}; ${WAITS}`);
  assert.deepEqual(missing(PAD), []);
});
test('and each of those lines dead is named', () => {
  const dead: Array<[string, string]> = [["says 'branch'", 'inputEngine.triggerBranch(way);'], ["says 'pull'", 'inputEngine.triggerPull(home);'], ["asks 'calm'", 'calm: () => !inputEngine.branchHot,'], ["asks 'comes'", 'comes: () => inputEngine.branchComes,'], ["asks 'pulls'", 'pulls: () => inputEngine.pulls,'], ["asks 'branch'", 'branch: () => inputEngine.branchSide,'],
    ["for 'pressing'", 'inputEngine.pressing = () => G.presses(performance.now());'], ["for 'pullHeld'", 'inputEngine.pullHeld = () => G.pullHeld();'], ["for 'pullBegins'", 'inputEngine.pullBegins = () => G.pullBegins(performance.now());'], ['fingerDown', 'inputEngine.glass.down(id, x, y, now);'], ['fingerMove', 'inputEngine.glass.move(id, x, y, now);'], ['onStart', 'inputEngine.glass.keepOnly(Array.from(e.touches, (t) => t.identifier));']];
  for (const [who, line] of dead) { const without = PAD.replace(line, ''); assert.notEqual(without, PAD, `${line} is there`); assert.ok(missing(without).some((q) => q.includes(who)), `${line} dead: ${JSON.stringify(missing(without))}`); }
  const ups = PAD.split('inputEngine.glass.up(id);'); assert.equal(ups.length, 3); assert.deepEqual([missing(ups[0] + ups[1] + 'inputEngine.glass.up(id);' + ups[2]), missing(ups[0] + 'inputEngine.glass.up(id);' + ups[1] + ups[2])].map((q) => q.length), [1, 1]);
});
