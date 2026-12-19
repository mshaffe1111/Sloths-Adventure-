/**
 * A bot run asks for a phone's pointer (pointer: coarse) and must leave a REAL page's every other answer alone (ENG-CARD 12-15).
 * The page players (REL-41's pagebot41.mjs) import the first-timer bot into the game page they play; on import it replaced
 * window.matchMedia for the whole page with one that said "no" to every query but the pointer, so after a real clear the Stage
 * Cleared card read a phone held sideways (390 px tall) as tall, took its two-row layout and put all four buttons below the screen
 * (REL-42: card 34-468, buttons 390-436 on an 844x390 phone). Node runs keep exactly the answers each tool always had.
 */
import '../game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { phonePointer } from './phonePointer.ts';

type MM = (q: string) => { matches: boolean };
const w = (globalThis as unknown as { window: Record<string, unknown> }).window;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

/** a real page's matchMedia, as a phone held sideways (844 x 390, touch) answers it */
function sidewaysPhone(): void {
  w.MediaQueryList = class {};
  w.matchMedia = (q: string) => ({
    matches: /max-height: 520px|orientation: landscape|pointer: coarse/.test(q),
    media: q,
    addEventListener() {},
    removeEventListener() {},
  });
}
const ask = (q: string) => (w.matchMedia as MM)(q).matches;
const QUERIES = ['(max-height: 520px)', '(orientation: landscape)', '(max-width: 640px) and (min-height: 521px)', '(prefers-reduced-motion: reduce)'];
const truth = () => QUERIES.map((q) => [q, /max-height: 520px|orientation: landscape/.test(q)]);

// (both bots that run inside a page: each one imported, as a page player imports it, after the page is up)
for (const [name, load] of [
  ['the first-timer bot (tools/inspect/firsttimer.ts)', () => import('../../tools/inspect/firsttimer.ts')],
  ["Dot's pace bot (tools/inspect/dotPace.ts)", () => import('../../tools/inspect/dotPace.ts')],
] as const) {
  test(`${name}, imported into a real page, leaves the page's own answers alone and only says "a phone's pointer"`, async () => {
    sidewaysPhone();
    await load();
    assert.deepEqual(QUERIES.map((q) => [q, ask(q)]), truth(), "the page's answers changed: the Stage Cleared card reads a sideways phone as tall");
    assert.equal(ask('(pointer: coarse)'), true);
  });
}

test('in Node (no real page), each tool keeps the answers it always had: the pointer yes, everything else its own `rest`', () => {
  for (const rest of [false, true]) {
    delete w.MediaQueryList;
    w.matchMedia = () => ({ matches: false });
    phonePointer(rest);
    assert.equal(ask('(pointer: coarse)'), true);
    assert.equal(ask('(any-pointer: coarse)'), true);
    for (const q of QUERIES) assert.equal(ask(q), rest, q);
  }
});

test('in a real page it can be asked twice and still answers as the page does', () => {
  sidewaysPhone();
  phonePointer(false);
  phonePointer(true);
  assert.deepEqual(QUERIES.map((q) => [q, ask(q)]), truth());
  assert.equal(ask('(pointer: coarse)'), true);
});

test('no tool or game file replaces window.matchMedia by hand: only phonePointer.ts and the two no-screen stubs set it', () => {
  // (a test file may stub it for itself; a reference/ copy of an old tool is history; a check's own planted failure, on purpose, carries
  // "(planted)" on that same line: clipcheck's real-clear step plants the old bot's line to prove it catches the card it breaks)
  const ALLOWED = new Set(['src/game/phonePointer.ts', 'src/game/headlessDom.ts', 'src/game/bossPlayDom.ts']);
  const files = execFileSync('git', ['ls-files', 'src', 'tools'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .filter((f) => /\.(ts|tsx|mts|js|mjs)$/.test(f) && !/\.test\.(ts|tsx|mjs)$/.test(f) && !ALLOWED.has(f));
  const bad = files.filter((f) => readFileSync(path.join(ROOT, f), 'utf8').split('\n').some((l) => /matchMedia\s*(=[^=]|:\s*\()/.test(l) && !l.includes('(planted)')));
  assert.deepEqual(bad, [], 'these set window.matchMedia themselves: use phonePointer() (src/game/phonePointer.ts)');
});
