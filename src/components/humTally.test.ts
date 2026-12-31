// npx tsx --test src/components/humTally.test.ts
/**
 * The clear card's PER-PHRASE TALLY (3-4, ENG-34D; StageCleared.tsx, HumTally.tsx): each phrase's true/total, a phrase played all true
 * GOLD, the rest PALE; numbers and marks only, no new words. A stage with no hum: the card is the base's, byte for byte
 * (humTally.base.json: the base fc3980127's markup for the same props, captured before this change).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
import '../game/headlessDom.ts';
import type { StageStats } from '../game/badges.ts';

// (the card imports its stylesheet, which node cannot load: a stylesheet is read as an empty module here)
register('data:text/javascript,' + encodeURIComponent("export async function load(url, ctx, next) { if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true }; return next(url, ctx); }"));
const React = (await import('react')).default;
const { renderToStaticMarkup } = await import('react-dom/server');
const { StageCleared } = await import('./StageCleared.tsx');

/** React's own ids (useId: they come from the tree's shape, so one more child anywhere renumbers them) read as their order on the card */
const ids = (h: string) => {
  const seen = new Map<string, string>();
  return h.replace(/_R_[0-9a-zA-Z]+_/g, (m) => seen.get(m) ?? (seen.set(m, `ID${seen.size}`), `ID${seen.size - 1}`));
};
const BASE = Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('./humTally.base.json', import.meta.url), 'utf8')) as Record<string, string>).map(([k, v]) => [k, ids(v)]));

const STATS: StageStats = {
  win: true, stars: 2, livesLost: 0, heartsLost: 1, floraTotal: 12, floraCollected: 9, timeSec: 151, timeLimit: 300, maxStompChain: 0, maxCombo: 0,
  // (a foe he met and let be: only then does the card count foes, stageSummary.ts foesMet)
  stomps: 0, kills: {}, seen: ['snake'], id: '3-93',
};
/** the repo's place on this machine (the painted pictures' urls carry it): written ROOT/ so the markup compares on any machine */
const ROOT = new URL('../..', import.meta.url).href;
const card = (stats: StageStats | null, upright = false) => {
  const mq = window.matchMedia;
  // (the card asks the screen's shape: upright on a phone, or not)
  (window as { matchMedia?: unknown }).matchMedia = (q: string) => ({ matches: upright && q.includes('max-width: 640px'), addEventListener() {}, removeEventListener() {} });
  try {
    return ids(renderToStaticMarkup(React.createElement(StageCleared, {
      levelConfig: { id: '3-93', name: 'Toy', worldIndex: 3 } as never, starsEarned: 2, timeSec: 151, score: 4200, newBest: false, bestScore: 3900, stats,
      prevId: '3-92', nextId: null, onNext() {}, onPrev() {}, onReplay() {}, onOpenMap() {},
    })).split(ROOT).join('ROOT/'));
  } finally {
    (window as { matchMedia?: unknown }).matchMedia = mq;
  }
};

test('a stage with NO hum: the clear card is the base card, byte for byte (no stats, stats with no tally; sideways and upright)', () => {
  assert.equal(card(null), BASE.none);
  assert.equal(card(STATS), BASE.stats);
  assert.equal(card(STATS, true), BASE.upright);
});

test('the TALLY: a row of each phrase\'s true/total, in order, all-true GOLD and the rest PALE; numbers and marks only, no new words', () => {
  const stats: StageStats = { ...STATS, hum: [{ phrase: 'creep', true: 6, total: 6 }, { phrase: 'climb', true: 2, total: 4 }, { phrase: 'swing', true: 0, total: 5 }] };
  for (const upright of [false, true]) {
    const html = card(stats, upright);
    const row = html.match(/<div class="clr-hum"[^>]*>(.*?)<\/div>/)?.[0];
    assert.ok(row, 'the tally row is on the card');
    const cells = [...row!.matchAll(/<span class="clr-hum-p (gold|pale)"[^>]*>([^<]*)<\/span>/g)].map((m) => `${m[1]} ${m[2]}`);
    assert.deepEqual(cells, ['gold 6/6', 'pale 2/4', 'pale 0/5']);
    // no words: everything the row says (its text and its label) is digits, slashes, commas and spaces
    const said = [...row!.matchAll(/>([^<]+)</g)].map((m) => m[1]).join(' ') + ' ' + (row!.match(/aria-label="([^"]*)"/)?.[1] ?? '');
    assert.match(said, /^[\d/ ,]+$/, `the row says only numbers: "${said}"`);
    // and the rest of the card is the base's: the row is the one thing added
    assert.equal(html.replace(row!, ''), upright ? BASE.upright : BASE.stats);
  }
});
