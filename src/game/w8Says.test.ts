/**
 * WORLD 8's (AND, SINCE 12-28, WORLD 9's) FIRST-TIME LINES ARE HEARD ON NORMAL (DIRECT-68, 12-26; the lead's order). Normal's own setting for Dot (Tips) says a line a piece sends by host.tip only if its words stand in dotTips.ts
 * FIRST_OF, and drops it without a sound otherwise. A toy page shows every line, so 8-4 went a whole day with a Dot who taught nothing in the game itself (READ-2 found it). Here every line that a hand-made
 * level of World 8 teaches goes the whole way: the real engine, the piece's own host, the page's own queue on Tips, a new save; and it has to come up on the card.
 *   YOUR LEVEL IS RED?  "never heard": add the words to FIRST_OF (one thing a line).  "does not name them": give the piece `teaches()`, the list of every line it sends by host.tip.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { FADE_K, GuideQueue } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { DotSay } from './dotSay.ts';
import type { StageHint } from './protoStage.ts';
import { RealPlay } from './realPlay.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import { forgetSent } from './tipMemory.ts';
import { generateAllLevels } from './worldsData.ts';

const LEVELS = generateAllLevels().filter((l) => (l.worldIndex === 8 || l.worldIndex === 9) && DIRECT_LEVELS[l.id]).map((l) => l.id);
type Inside = { pieces: StagePiece[]; pieceHost: PieceHost; arriving: unknown; proto?: { hints: StageHint[] }; callbacks: { onGuide?: (text: string, s: number, passed?: boolean, o?: object) => void }; guide(text: string, s: number, o?: object): void };

/** the level on Normal, a new save; `send` says something to the engine: is it up on the card within 15 s? */
function heard(id: string, words: string, send: (e: Inside) => void): boolean {
  try { localStorage.clear(); } catch { /* none */ }
  forgetSent(); setDifficulty('normal');
  const sim = new RealPlay(id, 1), e = sim.e as unknown as Inside, q = Object.assign(new GuideQueue(true), { fadeK: FADE_K, readDone: true, seesScreen: true }), dot = new DotSay(q, 'reminders', new Set(), new Set());
  for (let i = 0; i < 300 && (e.arriving || i < 5); i++) sim.frame({});
  let clock = 0;
  e.callbacks.onGuide = (text, s, passed, o = {}) => { const l = text && !passed ? engineGuideLine(text, id, { dot: true, ms: s * 1000, ...o }) : null; if (l) dot.say(l, clock); };
  send(e);
  for (; clock < 15000; clock += 33) {
    q.tick(clock, { danger: false, moveCount: () => 0 } as never); q.onScreen(clock); dot.keep(clock);
    for (const ev of q.drain()) if (ev.type === 'start' && ev.show.line.text === words) return true;
  }
  return false;
}
const piecesOf = (id: string): StagePiece[] => (new RealPlay(id, 1).e as unknown as Inside).pieces;

test('every line a hand-made level of World 8 or 9 teaches comes up on the card on Normal, the first time', () => {
  assert.ok(LEVELS.length); const mute: string[] = [];
  for (const id of LEVELS) {
    for (const pc of piecesOf(id)) for (const [i, words] of (pc.teaches?.() ?? []).entries()) { if (!heard(id, words, (e) => e.pieceHost.tip!(`w8Says:${i}`, words, 3))) mute.push(`${id}, ${pc.kind}: "${words}" is never heard on Normal`); }
    // (and what the level itself lays at a place, sent as the engine sends it as he comes there)
    for (const h of (new RealPlay(id, 1).e as unknown as Inside).proto?.hints ?? []) if (h.teach || h.thing) { if (!heard(id, h.text, (e) => e.guide(h.text, 3, { ...(h.teach ? { teach: true } : {}), ...(h.thing ? { thing: h.thing } : {}) }))) mute.push(`${id}: "${h.text}" is never heard on Normal`); }
  }
  assert.deepEqual(mute, []);
});

test('no piece in them speaks by host.tip without naming its lines', () => {
  const root = new URL('./pieces/', import.meta.url), src = readdirSync(root).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts')).map((f) => readFileSync(new URL(f, root), 'utf8')), dumb: string[] = [];
  for (const id of LEVELS) for (const pc of piecesOf(id)) {
    const own = src.filter((s) => new RegExp(`kind = '${pc.kind}'`).test(s)); assert.ok(own.length, `${pc.kind}: its file is not found`);
    if (own.some((s) => /\b(host|h)\.tip\??\.?\(/.test(s)) && !pc.teaches?.().length) dumb.push(`${id}: ${pc.kind} speaks, and does not name them`);
  }
  assert.deepEqual(dumb, []);
});

test('and this sees a mute one (planted): words nobody listed, sent the same way, are never heard', () => {
  assert.equal(heard(LEVELS[0], 'Nobody has listed these words.', (e) => e.pieceHost.tip!('w8Says:none', 'Nobody has listed these words.', 3)), false);
});
