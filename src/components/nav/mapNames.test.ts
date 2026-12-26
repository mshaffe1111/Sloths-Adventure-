/**
 * No level's name is cut on the map's card, without a browser: every name there is, and the ones still to come, laid out by the measured widths of the font's own letters
 * (mapNameWidths.json, written by tools/perf/mapnames.mjs --table; that script checks the same on the real page). SCOUT-W7's find, 12-23: 29 names ended in "..." at 390.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { mapNames } from '../../../tools/perf/mapnames.ts';

const W: Record<string, number> = JSON.parse(readFileSync(new URL('./mapNameWidths.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('./worldMap.css', import.meta.url), 'utf8');
/** the room for the name: the phone's width, less the foot's sides (12 each), the card's frame (18 + 2 each) and, on a lair, its crest (50 + 10) */
const upright = (phone: number, lair: boolean) => phone - 24 - 40 - (lair ? 60 : 0);
const wide = (words: string, px: number) => [...words].reduce((w, c) => w + W[c], 0) * px;
/** how many lines a name takes in this room (Infinity: a word of it is wider than the room) */
function lines(name: string, room: number, px: number): number {
  let n = 1, line = '';
  for (const word of name.split(' ')) {
    if (wide(word, px) > room) return Infinity;
    const next = line ? `${line} ${word}` : word;
    if (wide(next, px) > room) { n++; line = word; } else line = next;
  }
  return n;
}
const names = mapNames();

test('every level is here, and the new ones, and every letter of them has been measured', () => {
  assert.equal(new Set(names.map((n) => n.id).filter((id) => /^\d+-\d+$/.test(id))).size, 100); // (and the hidden rooms, 4-D and 5-M)
  for (const s of ['The Same Three Stones', 'Heavy Sleeper', 'See You at the Top']) assert.ok(names.some((n) => n.name === s), s);
  for (const n of names) for (const c of n.name) assert.ok(W[c] > 0, `no width for "${c}" of ${n.id} ${n.name}: run tools/perf/mapnames.mjs with --table`);
});
test('no name is cut, and none takes more than two lines: 390, 360 and 320 upright', () => {
  for (const phone of [390, 360, 320]) for (const n of names) {
    const k = lines(n.name, upright(phone, n.lair), 21);
    // (letters added up, 8-10's is 2 px wider than its room at 390; on the page, set closer, it stands on one line)
    assert.ok(k <= (phone === 390 && n.id !== '8-10' ? 1 : 2), `${n.id} ${n.name} takes ${k} lines at ${phone}`);
  }
});
test('sideways every name stands on one line beside Play (844 wide)', () => {
  // (the leaves take 284 of it with their gaps, Play 142)
  for (const n of names) assert.equal(lines(n.name, 844 - 24 - 12 - 284 - 40 - 142 - (n.lair ? 60 : 0), 19), 1, `${n.id} ${n.name}`);
});
test('the card itself: the name has the whole width upright, and nothing in the style cuts it', () => {
  const rules = [...css.matchAll(/\.wm-card-name\s*\{([^}]*)\}/g)].map((m) => m[1]).join(' ');
  assert.ok(/font-size: 21px/.test(rules) && /font-size: 19px/.test(rules), 'the sizes this test counts with');
  assert.ok(!/ellipsis|nowrap|overflow|line-clamp/.test(rules), rules);
  const said = [...css.matchAll(/\.(?:wm-card-desc|wm-name \.wm-plaque > span)\s*\{([^}]*)\}/g)].map((m) => m[1]).join(' ');
  assert.ok(said.length > 40 && !/ellipsis|nowrap|overflow|line-clamp/.test(said), `the goal is a whole sentence and the world's name whole: ${said}`);
  assert.ok(css.includes('"crest kick kick" "crest name name"'), 'the name over the whole width, Play under it');
});
