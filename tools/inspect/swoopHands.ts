/**
 * HANDS FOR 8-6's FLYING (ENG-SWIM), on the real piece (pieces/swoopPiece.ts) with its own rules, no page: thousands of flights in a second.
 *   people   see the picture `late` s late, wobble, begin with a guess at when to open, and learn from each miss (a thump: sooner; not over: later)
 *   cheats   hold on all the way, never hold, tap like a clock, tap at random: none may do as well as somebody who looks
 *   npx tsx tools/inspect/swoopHands.ts [--waves whole|six|on|land|breath] [--runs 60] [--setting easy]
 */
import '../../src/game/headlessDom.ts';
import { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import { swoopRow, type SwoopWay } from '../../src/game/direct/swoopHarness.ts';
import type { PieceHost } from '../../src/game/stagePiece.types.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { SwoopRow } from '../../src/game/swoop.ts';
import { chance, clock, HOLDS, NEVER, PEOPLE, person, type Hand } from './swoopPeople.ts';

const DT = 1 / 30;
export interface Flown { done: boolean; t: number; lost: number; /** how often he opened too early and slid up over the hill */ slid: number; crest: number; opens: number[]; why: string[]; /** tries lost on the way to each crest */ fell: number[]; /** the first flight only: crests passed before the first miss */ clean: number }
export function flyWith(row: SwoopRow, hand: Hand, most = 60): Flown {
  const q = new SwoopPiece(row), host = { t: 0, player: {}, shake() {}, fell() {}, respawnAt() {}, thumbs() {} } as unknown as PieceHost & { t: number };
  let on = false, clean = -1, was = 0; const fell = q.crests.map(() => 0);
  while (host.t < most && !q.done) {
    const h = hand(q, host.t);
    if (h !== on) { on = h; if (h) q.thumb.down(1); else q.thumb.up(1); }
    q.step(DT, host); host.t += DT;
    if (q.lost !== was) { was = q.lost; fell[Math.min(q.crests.length - 1, q.crest + 1)]++; }
    if (q.lost && clean < 0) clean = q.crest;
  }
  return { done: q.done, t: host.t, lost: q.lost, slid: q.log.filter((e) => e.what === 'climb').length, crest: q.crest, opens: q.log.filter((e) => e.what === 'open').map((e) => e.v), why: q.log.filter((e) => e.what === 'thump' || e.what === 'flank' || e.what === 'woke').map((e) => `${e.what}@${q.crests.findIndex((c) => c.x + c.flat[1] + 26 > e.x)}`), fell, clean: clean < 0 ? q.crest : clean };
}
export { chance, clock, HOLDS, NEVER, PEOPLE, person } from './swoopPeople.ts';

/** how long after folding he may open and still get over the next crest, on wave `i` alone, for a fold this far past the crest: [first, last] s, and how high over it he comes at best */
export function windowOf(row: SwoopRow, i: number, fold: number): { first: number; last: number; best: number; at: number } {
  const w = { first: NaN, last: NaN, best: -Infinity, at: 0 }, one: SwoopRow = { x: 420, y: 900, waves: [row.waves[i], { air: 540, deep: 560, up: 0 }] };
  for (let d = 0; d < 1.5; d += DT) {
    let foldT = -1;
    const q = new SwoopPiece(one), host = { t: 0, player: {}, shake() {}, fell() {}, respawnAt() {}, thumbs() {} } as unknown as PieceHost & { t: number };
    q.thumb.down(1);
    let by = -Infinity, bad = false;
    while (host.t < 6 && !bad && q.f.x < q.crests[1].x) { if (foldT < 0 && q.f.x >= q.crests[0].x + q.crests[0].flat[1] + fold) { foldT = host.t; q.thumb.up(1); } if (foldT >= 0 && host.t - foldT >= d - 1e-6) q.thumb.down(1); q.step(DT, host); host.t += DT; bad = q.lost > 0; if (q.f.mode === 'perch' && q.crest) break; }
    if (bad || (q.crest < 1)) continue;
    by = q.crests[1].y - q.f.y;
    if (Number.isNaN(w.first)) w.first = d; w.last = d; if (by > w.best) { w.best = by; w.at = d; }
  }
  return w;
}

if (process.argv[1]?.endsWith('swoopHands.ts')) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const row = swoopRow(arg('waves', 'whole') as SwoopWay, arg('setting', 'normal') as Setting), runs = Number(arg('runs', '60')), mid = (a: number[]) => [...a].sort((p, q) => p - q)[Math.floor(a.length / 2)], most = (a: number[]) => [...a].sort((p, q) => p - q)[Math.floor(a.length * 0.9)];
  if (arg('waves', 'whole') === 'six') for (const i of row.waves.keys()) console.log(`wave ${i + 1} (${row.waves[i].up >= 0 ? `up ${row.waves[i].up}` : `down ${-row.waves[i].up}`}): he may open for ${[-10, 30, 60, 100, 140].map((f) => { const w = windowOf(row, i, f); return `fold ${f}: ${Number.isNaN(w.first) ? 'none' : `${Math.round((w.last - w.first + DT) * 1000)} ms (${w.first.toFixed(2)}-${w.last.toFixed(2)}), best +${w.best.toFixed(0)}`}`; }).join(' | ')}`);
  const most_ = 240;
  const count = (fs: Flown[], w: string) => fs.reduce((s, f) => s + f.why.filter((k) => k.startsWith(w)).length, 0);
  const line = (n: string, fs: Flown[]) => console.log(`${n.padEnd(28)} ${fs.filter((f) => f.done).length}/${fs.length} there; the first try gets past ${mid(fs.map((f) => f.clean))} of ${row.waves.length} (all of them, first try: ${fs.filter((f) => f.done && !f.lost).length}); lost, middle ${mid(fs.map((f) => f.lost))}, 9 in 10 at most ${most(fs.map((f) => f.lost))}; ${mid(fs.map((f) => f.t)).toFixed(0)} s; thumps ${count(fs, 'thump')}, not over ${count(fs, 'flank')}, woke somebody ${count(fs, 'woke')}; tries lost a flight on each wave: ${fs[0].fell.slice(1).map((_, i) => (fs.reduce((s, f) => s + f.fell[i + 1], 0) / fs.length).toFixed(1)).join(' ')}`);
  for (const [n, o] of Object.entries(PEOPLE)) line(n, Array.from({ length: runs }, (_, i) => flyWith(row, person(o, i + 1), most_)));
  if (row.shadow !== undefined) for (const [n, o] of Object.entries(PEOPLE)) line(`${n}, follows her`, Array.from({ length: runs }, (_, i) => flyWith(row, person(o, i + 1, true), most_)));
  line('holds on all the way', [flyWith(row, HOLDS)]);
  line('never holds', [flyWith(row, NEVER)]);
  const all: Flown[] = []; for (const off of [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85]) for (const on of [0.2, 0.4, 0.7, 1, 1.3, 1.6]) all.push(flyWith(row, clock(off, on))); line('taps like a clock, 48 ways', all);
  line('taps at random', Array.from({ length: runs }, (_, i) => flyWith(row, chance(i + 1))));
}
