/**
 * HANDS FOR 8-6's FLYING (ENG-SWIM), on the real piece (pieces/swoopPiece.ts) with its own rules, no page: thousands of flights in a second.
 *   people   see the picture `late` s late, wobble, begin with a guess at when to open, and learn from each miss (a thump: sooner; not over: later)
 *   cheats   hold on all the way, never hold, tap like a clock, tap at random: none may do as well as somebody who looks
 *   npx tsx tools/inspect/swoopHands.ts [--waves three|on] [--runs 60]
 */
import '../../src/game/headlessDom.ts';
import { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import { swoopRow } from '../../src/game/direct/swoopHarness.ts';
import type { PieceHost } from '../../src/game/stagePiece.types.ts';
import type { SwoopRow } from '../../src/game/swoop.ts';

const DT = 1 / 30;
export interface Flown { done: boolean; t: number; lost: number; crest: number; opens: number[]; why: string[]; /** the first flight only: crests passed before the first miss */ clean: number }
type Hand = (q: SwoopPiece, t: number) => boolean;
export function flyWith(row: SwoopRow, hand: Hand, most = 60): Flown {
  const q = new SwoopPiece(row), host = { t: 0, player: {}, shake() {}, fell() {}, respawnAt() {}, thumbs() {} } as unknown as PieceHost & { t: number };
  let on = false, clean = -1;
  while (host.t < most && !q.done) {
    const h = hand(q, host.t);
    if (h !== on) { on = h; if (h) q.thumb.down(1); else q.thumb.up(1); }
    q.step(DT, host); host.t += DT;
    if (q.lost && clean < 0) clean = q.crest;
  }
  return { done: q.done, t: host.t, lost: q.lost, crest: q.crest, opens: q.log.filter((e) => e.what === 'open').map((e) => e.v), why: q.log.filter((e) => e.what === 'thump' || e.what === 'flank').map((e) => e.what), clean: clean < 0 ? q.crest : clean };
}
export const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** what he looks at: the bottom of the dip he is over */
const bottomOf = (q: SwoopPiece, x: number): number => { const c = q.crests; let i = 0; c.forEach((k, z) => { if (k.x <= x) i = z; }); i = Math.min(i, c.length - 2); return q.tops.at((c[i].x + c[i + 1].x) / 2); };
export interface Person { late: number; wobble: number; guess: number }
export const PEOPLE = { 'an ordinary hand, 0.3 s': { late: 0.3, wobble: 0.04, guess: 400 }, 'a slow hand, 0.5 s': { late: 0.5, wobble: 0.09, guess: 560 } } as const satisfies Record<string, Person>;
export function person(o: Person, seed: number): Hand {
  const r = rng(seed * 104729 + 11), g = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(6.283 * r());
  let openAt = o.guess + g() * 110, foldAt = 75 + g() * 25, down = false, want = false, due = -1, folded = -1, lost = 0, wait = 0.5;
  const seen: Array<{ t: number; x: number; over: number; mode: string }> = [];
  return (q, t) => {
    const f = q.f, c = q.crests;
    if (q.lost !== lost) { lost = q.lost; const why = [...q.log].reverse().find((e) => e.what === 'thump' || e.what === 'flank' || e.what === 'soft')!.what; if (why === 'thump') openAt += 60 + r() * 50; else openAt -= 40 + r() * 40; }
    if (f.mode === 'perch' || f.mode === 'down') { seen.length = 0; due = -1; folded = q.crest - 1; if (f.mode === 'down' || f.stale) { down = false; wait = t + 0.35; } else if (t > wait) { down = true; } return down; }
    seen.push({ t, x: f.x, over: bottomOf(q, f.x) - f.y, mode: f.mode });
    if (due >= 0 && t >= due) { down = want; due = -1; }
    let s; for (let i = seen.length - 1; i >= 0 && !s; i--) if (seen[i].t <= t - o.late + 1e-6) s = seen[i];
    if (s && due < 0) {
      let i = 0; c.forEach((k, z) => { if (k.x <= s!.x + 5) i = z; });
      if (down && i > folded && i < c.length - 1 && s.x > c[i].x + foldAt - 40 && s.x < c[i].x + (c[i + 1].x - c[i].x) * 0.45 && (s.mode === 'glide' || s.mode === 'rise')) { want = false; due = t + Math.abs(g()) * o.wobble; folded = i; }
      else if (!down && f.mode === 'dive' && s.mode === 'dive' && s.over < openAt) { want = true; due = t + Math.abs(g()) * o.wobble; }
    }
    return down;
  };
}
/** a press to leave a perch, whatever else the thumb does */
const leaves = (q: SwoopPiece, t: number, then: boolean) => (q.f.mode === 'perch' || q.f.mode === 'down' ? !q.f.stale && t % 0.3 < 0.2 : then);
export const HOLDS: Hand = (q, t) => leaves(q, t, true);
export const NEVER: Hand = (q, t) => leaves(q, t, false);
export const clock = (off: number, on: number): Hand => (q, t) => leaves(q, t, t % (off + on) >= off);
export const chance = (seed: number): Hand => { const r = rng(seed * 7919); let next = 0, on = true; return (q, t) => { if (t >= next) { on = !on; next = t + 0.15 + r() * 0.9; } return leaves(q, t, on); }; };

/** how long after folding he may open and still get over the next crest, on wave `i` alone, for a fold this far past the crest: [first, last] s, and how high over it he comes at best */
export function windowOf(row: SwoopRow, i: number, fold: number): { first: number; last: number; best: number; at: number } {
  const w = { first: NaN, last: NaN, best: -Infinity, at: 0 }, one: SwoopRow = { x: 420, y: 900, waves: [row.waves[i], { w: 640, deep: 560, up: 0 }] };
  for (let d = 0; d < 1.5; d += DT) {
    let foldT = -1;
    const q = new SwoopPiece(one), host = { t: 0, player: {}, shake() {}, fell() {}, respawnAt() {}, thumbs() {} } as unknown as PieceHost & { t: number };
    q.thumb.down(1);
    let by = -Infinity, bad = false;
    while (host.t < 6 && !bad && q.f.x < q.crests[1].x) { if (foldT < 0 && q.f.x >= q.crests[0].x + fold) { foldT = host.t; q.thumb.up(1); } if (foldT >= 0 && host.t - foldT >= d - 1e-6) q.thumb.down(1); q.step(DT, host); host.t += DT; bad = q.lost > 0; if (q.f.mode === 'perch' && q.crest) break; }
    if (bad || (q.crest < 1)) continue;
    by = q.crests[1].y - q.f.y;
    if (Number.isNaN(w.first)) w.first = d; w.last = d; if (by > w.best) { w.best = by; w.at = d; }
  }
  return w;
}

if (process.argv[1]?.endsWith('swoopHands.ts')) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const row = swoopRow(arg('waves', 'three') as 'three' | 'on'), runs = Number(arg('runs', '60')), mid = (a: number[]) => [...a].sort((p, q) => p - q)[Math.floor(a.length / 2)], most = (a: number[]) => [...a].sort((p, q) => p - q)[Math.floor(a.length * 0.9)];
  for (const i of [0, 1, 2]) console.log(`wave ${i + 1} (${row.waves[i].up >= 0 ? `up ${row.waves[i].up}` : `down ${-row.waves[i].up}`}): he may open for ${[40, 70, 100, 140, 180].map((f) => { const w = windowOf(row, i, f); return `fold ${f}: ${Number.isNaN(w.first) ? 'none' : `${Math.round((w.last - w.first + DT) * 1000)} ms (${w.first.toFixed(2)}-${w.last.toFixed(2)}), best +${w.best.toFixed(0)}`}`; }).join(' | ')}`);
  const line = (n: string, fs: Flown[]) => console.log(`${n.padEnd(28)} ${fs.filter((f) => f.done).length}/${fs.length} there; the first try gets past ${mid(fs.map((f) => f.clean))} of ${row.waves.length} (all of them, first try: ${fs.filter((f) => f.done && !f.lost).length}); lost, middle ${mid(fs.map((f) => f.lost))}, 9 in 10 at most ${most(fs.map((f) => f.lost))}; ${mid(fs.map((f) => f.t)).toFixed(0)} s; thumps ${fs.reduce((s, f) => s + f.why.filter((w) => w === 'thump').length, 0)}, not over ${fs.reduce((s, f) => s + f.why.filter((w) => w === 'flank').length, 0)}`);
  for (const [n, o] of Object.entries(PEOPLE)) line(n, Array.from({ length: runs }, (_, i) => flyWith(row, person(o, i + 1))));
  line('holds on all the way', [flyWith(row, HOLDS)]);
  line('never holds', [flyWith(row, NEVER)]);
  const all: Flown[] = []; for (const off of [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85]) for (const on of [0.2, 0.4, 0.7, 1, 1.3, 1.6]) all.push(flyWith(row, clock(off, on))); line('taps like a clock, 48 ways', all);
  line('taps at random', Array.from({ length: runs }, (_, i) => flyWith(row, chance(i + 1))));
}
