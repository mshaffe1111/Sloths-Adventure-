/**
 * THE LIT WORD (litWord.ts, ENG-W6HERD): a word lights when its row says, once, and for good; both settings; and a row laid wrong is refused, in words. How it looks, and that it can
 * be read on the smallest phone: tools/engine/litwords.mjs, on the page (the letters' width is only there).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { litWordToyLayout, SENTENCE, WORDS_TOY } from './direct/litWordHarness.ts';
import { CAP, LIT, stepWord, newLitWord, waitOf, wordFaults, wordLit, type LitWordRow } from './litWord.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import type { LitWordPiece } from './pieces/litWordPiece.ts';

const BOTH = ['normal', 'easy'] as const;
const floors = [{ x0: 0, x1: 6000, y: 900 }], row = (more: Partial<LitWordRow> = {}): LitWordRow => ({ word: 'MIND', x: 500, y: 685, near: 110, ...more });

for (const s of BOTH) test(`${s}: on the road of nine: at once, a breath later, two seconds after a moment; each once, and it stays; the moment comes with it`, () => {
  const sim = chairToy(WORDS_TOY, litWordToyLayout, s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'litWord') as unknown as LitWordPiece, had = () => (sim.e as unknown as { moments: string[] }).moments, breath = s === 'easy' ? 2.5 : 2;
  for (let k = 0; k < 60; k++) sim.frame({}); assert.ok(piece.runs.every((o) => o.u === 0), 'dark till he comes');
  const at: number[] = [], due: number[] = [];
  piece.rows.forEach((q, i) => {
    while (q.near !== undefined && Math.abs(sim.p.x - q.x) > q.near) sim.frame({ right: true });
    const t = sim.t; for (let k = 0; k < 200 && !piece.runs[i].u; k++) sim.frame({}); at.push(sim.t); due.push(q.on ? at[i - 1] + 2 : t + (q.after === 'breath' ? breath : 0));
    assert.ok(Math.abs(at[i] - due[i]) < 0.08, `${q.word}: lit at ${at[i].toFixed(2)}, due ${due[i].toFixed(2)}`); assert.ok(had().includes(wordLit(q.word)));
    for (let k = 0; k < 20; k++) sim.frame({}); assert.equal(piece.runs[i].u, 1);
  });
  // (all the way back: they stay lit, and say it once)
  const n = had().length; sim.p.x = 300; for (let k = 0; k < 90; k++) sim.frame({}); assert.ok(piece.runs.every((o) => o.u === 1)); assert.equal(had().length, n);
});

test('it is said once: true on one step only, and near counts from both sides', () => {
  for (const q of [row(), row({ after: 'breath' }), row({ near: undefined, on: 'x' }), row({ near: undefined, on: 'x', after: 1.4 })]) for (const x of [420, 580]) {
    const o = newLitWord(); let lit = 0, first = NaN; for (let k = 0; k < 240; k++) if (stepWord(q, o, 1 / 30, x, true, false)) { lit++; first = k / 30; } assert.equal(lit, 1); assert.ok(Math.abs(first - waitOf(q, false)) < 0.05); assert.equal(o.u, 1);
    const none = newLitWord(); for (let k = 0; k < 240; k++) stepWord(q, none, 1 / 30, 100, false, false); assert.equal(none.u, 0);
  }
});

test('a row laid wrong is refused, in words', () => {
  const says = (q: Partial<LitWordRow>, want: RegExp, more: LitWordRow[] = []) => assert.match(wordFaults([...more, row(q)], new Set(['a:b']), floors).join('; '), want);
  assert.deepEqual(wordFaults([row(), row({ x: 900, near: undefined, on: 'a:b', after: 'breath' })], new Set(['a:b']), floors), []);
  says({ word: 'Mind' }, /in capitals/); says({ word: 'TEMPLES' }, /6 letters or fewer/); says({ word: 'MIND THE' }, /one word/); says({ on: 'a:b' }, /one of the two/); says({ near: undefined }, /one of the two/); says({ near: 400 }, /20 to 180/);
  says({ near: undefined, on: 'a:c' }, /no moment is called 'a:c'/); says({ after: 40 }, /0 to 12/); says({ y: 890 }, /a floor runs through/); says({ y: 300 }, /over the floor/); says({ x: 9000 }, /no floor under it/); says({}, /another word's slab/, [row({ x: 560 })]);
});

test('its piece stands behind the others and before a gray toy\'s own backdrop (painted over by it, nine words were lit and none was to be seen)', () => {
  const ids = PIECE_KINDS.map((k) => k.id); assert.equal(ids.indexOf('litWord'), ids.indexOf('gray') + 1);
});

test('on the smallest phone, upright, in the widest view there is, a letter is never too small to read; the nine are the nine', () => {
  const css = (LIT.size * CAP * LIT.phone) / LIT.widest; assert.ok(css >= LIT.least, `${css.toFixed(1)} css px`);
  assert.equal(SENTENCE.join(' '), 'MIND THE STEP. THE FLOOR IS NOT VERY GOOD.');
});
