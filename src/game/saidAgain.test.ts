/** WHO STANDS THERE AND DOES NOTHING HEARS IT AGAIN (saidAgain.ts; the lead, 12-31). Red before it on 8-2, 9-3 and 9-4: said once, then nothing for four minutes (tools/inspect/silence.ts asks any level the same) */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGAIN, SaidAgain } from './saidAgain.ts';
import { guideCard } from './guideShown.ts';
import { AGAIN_UP, FADE_K, GuideQueue, TIPS_GAP_MS, wordCount } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { forgetSent } from './tipMemory.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import type { GuideOpts } from './engine.ts';

const DT = 1 / 30;
/** he does as `at` says for so long: when the line comes again */
function hears(s: SaidAgain<string>, secs: number, at: (t: number) => [number, number] = () => [0, 0], busy: (t: number) => boolean = () => false, thumb = true): number[] {
  const out: number[] = []; for (let i = 0; i < secs * 30; i++) { const t = i * DT; if (s.step(DT, ...at(t), thumb, busy(t))) out.push(Math.round(t)); } return out;
}
const told = (way = false) => { const s = new SaidAgain<string>(); s.told('Hop!', 'o', ['hops'], way, 0, 0, 0); return s; };

test('the same words every twenty seconds, to the end; the way for who has lost his every forty', () => {
  assert.deepEqual(hears(told(), 100), [20, 40, 61, 81]); assert.deepEqual(hears(told(true), 130), [40, 80, 121]);
});
test('who says it again by himself after longer than that is not talked over: his pace is kept till his last word, and then it is the rule\'s', () => {
  const s = new SaidAgain<string>(), own: number[] = [], rule: number[] = []; for (let i = 0; i < 130 * 30; i++) { if (i % 750 === 0 && own.length < 3) { own.push(i / 30); s.told('Hop!', 'o', [], false, own.length < 3 ? 25 : 0, 0, 0); } if (s.step(DT, 0, 0, true, false)) rule.push(Math.round(i / 30)); }
  assert.deepEqual([own, rule], [[0, 25, 50], [70, 90, 111]]);
});
test('till he goes: a hop on the spot is not going, a second away is, and coming back does not bring it back', () => {
  assert.equal(hears(told(), 65, (t) => [0, t % 3 < 0.8 ? -160 : 0]).length, 3);
  assert.deepEqual(hears(told(), 90, (t) => [t > 5 && t < 8 ? 300 : 0, 0]), []);
});
test('and who is knocked back or shaken off with no thumb on the glass has not gone on: he hears it still; set down a long way off he does not', () => {
  assert.equal(hears(told(), 65, (t) => [-Math.min(200, Math.floor(t / 3) * 10), t > 8 ? 145 : 0], undefined, false).length, 3);
  assert.equal(hears(told(), 65, () => [0, 145]).length, 0); assert.equal(hears(told(), 65, () => [900, 0], undefined, false).length, 0);
});
test('till it is done: its words passed, what it is about closed, or every line cleared; another line passing changes nothing', () => {
  for (const over of [(s: SaidAgain<string>) => s.over('Hop!'), (s: SaidAgain<string>) => s.closes('hops'), (s: SaidAgain<string>) => s.over()]) { const s = told(); hears(s, 10); over(s); assert.deepEqual(hears(s, 60), []); }
  const s = told(); s.over('Duck!'); s.closes('ducks'); assert.equal(hears(s, 65).length, 3);
});
test('never over a card or a talk: it waits, and a breath more; and who says it again by himself goes first', () => {
  assert.deepEqual(hears(told(), 50, undefined, (t) => t > 15 && t < 30), [33]);
  const s = told(); let n = 0; for (let i = 0; i < 100 * 30; i++) { if (i % 600 === 599) s.told('Hop!', 'o', [], false, 0, 0, 0); if (s.step(DT, 0, 0, true, false)) n++; } assert.equal(n, 0);
});

type Inside = { callbacks: { onGuide?: (t: string, s: number, gone?: boolean, o?: GuideOpts) => void }; lives: number; player: { hp: number }; isPaused: boolean };
/** he stands at (x, y) and does nothing: when help is SEEN, by the page's own queue (s), and how often the engine's rule asked */
function stands(id: string, at: [number, number] | null, secs: number, each?: (t: number, r: RealPlay) => void, set: 'normal' | 'easy' = 'normal') {
  setDifficulty(set); forgetSent(); const r = new RealPlay(id, 1), e = r.e as unknown as Inside, Q = new GuideQueue(true, TIPS_GAP_MS), help = new Set<string>(), seen: number[] = [], asked: number[] = []; let ms = 3000, was = '';
  e.callbacks.onGuide = (t, _s, gone, o) => { if (gone || !t) return; if (o?.lost) help.add(t); if (o?.lost?.again) asked.push((ms - 3000) / 1000); const l = engineGuideLine(t, id, o ?? {}); if (l) Q.push(l, ms); };
  if (at) r.stand(...at);
  for (let i = 0; i < secs * 30; i++) { e.lives = 3; e.player.hp = 5; each?.(i / 30, r); r.frame({}); ms += 1000 / 30; const w = Q.tick(ms, { danger: false, moveCount: () => 0 })?.line.text ?? ''; if (w && w !== was && help.has(w)) seen.push((ms - 3000) / 1000); was = w; }
  return { seen, asked };
}
for (const [id, x, y, set] of [['8-2', 2700, 3828], ['9-3', 5657, 760], ['9-3', 1077, 760, 'easy'], ['9-4', 3480, 1060], ['8-1', 13554, 2800, 'easy']] as const) test(`${id} ${set ?? 'normal'}: who stands at the first thing Dot helps with sees her words again, never more than 25 s apart, as long as he stands`, () => {
  const { seen } = stands(id, [x, y], 110, undefined, set); assert.ok(seen.length >= 3, `seen at ${seen.map(Math.round)}`);
  seen.concat(110).reduce((a, b) => { assert.ok(b - a < 25, `${Math.round(b - a)} s of nothing after ${Math.round(a)} s`); return b; });
});
test('on the phone, untapped: said again it is up as long as it needs to be read, 2.5 s at the least and 6 at the most, and goes by itself; the first time it stays its three times', () => {
  for (const text of ['Hop!', 'One flick, one step. Up and across!', 'Stay on the leaf till it shakes, then jump off it, up and to the right, as far as you can.']) for (const sits of [false, true]) {
    const Q = new GuideQueue(true, TIPS_GAP_MS); Q.fadeK = FADE_K; Q.tapHint = true; Q.push(engineGuideLine(text, '9-5', { lost: { key: 'k', ...(sits ? { sits: true } : {}) } })!, 3000); let up = 0; for (let ms = 3000; ms < 63_000; ms += 1000 / 30) { const c = Q.tick(ms, { danger: false, moveCount: () => 0 }); if (c) { up += 1000 / 30; assert.equal(!!c.hint, !sits, 'a card that goes by itself does not say that she waits for a tap'); } }
    if (sits) assert.ok(Math.abs(up - Math.min(AGAIN_UP.most, Math.max(AGAIN_UP.least, 1500 + 500 * wordCount(text)))) < 100, `${text}: ${up}`); else assert.ok(up > 11_000, `${text}: ${up}`);
  }
  assert.deepEqual(AGAIN_UP, { least: 2500, most: 6000 });
});
test('a card up holds it back, and it comes after', () => {
  try { const { asked } = stands('9-3', [5657, 760], 60, (t) => guideCard(t > 15 && t < 40 ? { n: 1, text: 'a card', waits: true, lies: true } : null)); assert.ok(asked.length > 0 && asked[0] > 40 + AGAIN.rests - 0.2 && asked[0] < 45, `asked at ${asked}`); } finally { guideCard(null); }
});
test("a guardian's fight has its own help: the rule says nothing there, not even with a line of Dot's that nobody takes back", () => {
  for (const id of ['1-10', '9-10']) {
    let kept: unknown = null; const { asked } = stands(id, null, 90, (t, r) => { if (Math.round(t * 30) !== 600) return; const e = r.e as unknown as { again: { line: unknown }; pieceHost: { help(text: string, o: { key: string; now: true }): void } }; e.pieceHost.help('Hop over it!', { key: 'test', now: true }); kept = e.again.line; Object.assign(e.again, { told() {}, over() {}, closes() {} }); });
    assert.ok(kept, 'the line reached the rule'); assert.deepEqual(asked, []);
  }
});
