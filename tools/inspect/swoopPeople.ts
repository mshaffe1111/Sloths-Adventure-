/**
 * WHO FLIES 8-6 (ENG-SWIM): hands for pieces/swoopPiece.ts, the same in the fast runs (swoopHands.ts) and on the real page (swoopPlay.mjs).
 *   person      sees everything `late` s late, wobbles, begins with a guess at when to open and learns from each miss. Over a crown he must come down on he lets go when he thinks he will
 *               drop on the bed, and opens when he thinks he is just over it: he looks at where he was, and reckons on
 *   follower    knows nothing of the treetops while the second shadow is there: folds when he sees it fold, opens when he sees it open
 */
import type { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import { SWOOP } from '../../src/game/swoop.ts';

export type Hand = (q: SwoopPiece, t: number) => boolean;
export const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export interface Person { /** he never looks at how they breathe: he sets off when he is ready */ blind?: true; late: number; wobble: number; /** he opens when he thinks this much time is left to the bottom (s) */ guess: number; /** the glass, the page and a script's finger take so much longer again (s), and he is used to it: he reckons on with it. (12-26: played by a script whose finger came 0.1 s late, unknown to him, the ordinary hand lost 3 tries a flight for 0.5, 13 at the worst) */ glass?: number }
export const PEOPLE = { 'an ordinary hand, 0.3 s': { late: 0.3, wobble: 0.04, guess: 0.2 }, 'a slow hand, 0.5 s': { late: 0.5, wobble: 0.09, guess: 0.22 } } as const satisfies Record<string, Person>;
interface Seen { t: number; x: number; y: number; vy: number; over: number; mode: string; other: boolean | null }

export function person(o: Person, seed: number, follows = false): Hand {
  const r = rng(seed * 104729 + 11), g = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(6.283 * r());
  let left = o.guess + g() * 0.09, foldAt = 45 + g() * 25, down = false, want = false, due = -1, folded = -1, lost = 0, stirred = 0, wait = 0.5;
  // (his eye for a landing: how far off he reckons, and how high over the leaves he means to open)
  let off = g() * 45, flare = 95 + g() * 25;
  const reckons = o.late + (o.glass ?? 0);
  const seen: Seen[] = [], say = (w: boolean, t: number) => { want = w; due = t + Math.abs(g()) * o.wobble; };
  return (q, t) => {
    const f = q.f, c = q.crests;
    // (he brushed through a nest and somebody opened one eye: a little sooner, then. Till 12-25 that threw him back, and he learned it so)
    if (q.stirred !== stirred) { stirred = q.stirred; left += 0.04 + r() * 0.05; }
    if (q.sentBack !== lost) {
      lost = q.sentBack;
      const e = [...q.log].reverse().find((k) => k.what === 'thump' || k.what === 'flank' || k.what === 'soft' || k.what === 'woke' || k.what === 'gust')!, on = c.findIndex((k) => e.x > k.x - k.flat[0] - 40 && e.x < k.x + k.flat[1] + 40);
      // (sailed on past the gap and taken back: sooner, then)
      if (e.what === 'gust') off -= 35 + r() * 20;
      else if (on >= 0 && c[on].land) { const b = bed(q, c[on]); if (e.what === 'thump') flare += 12 + r() * 15; else off += (c[on].x + (b[0] + b[1]) / 2 - e.x) * 0.6; }
      else if (e.what === 'thump' || e.what === 'woke') left += 0.04 + r() * 0.05; else left -= 0.03 + r() * 0.04;
    }
    if (f.mode === 'perch' || f.mode === 'down') { seen.length = 0; due = -1; folded = q.crest - 1; if (f.mode === 'down' || f.stale) { down = false; wait = t + 0.35; } else if (t > wait && (o.blind || breathes(q, o.late))) down = true; return down; }
    let i = 0; c.forEach((k, z) => { if (k.x - k.flat[0] <= f.x) i = z; });
    const sh = follows ? q.other() : null;
    seen.push({ t, x: f.x, y: f.y, vy: f.vy, over: bottom(q, f.x) - f.y, mode: f.mode, other: sh ? sh.held : null });
    if (due >= 0 && t >= due) { down = want; due = -1; }
    let s: Seen | undefined; for (let k = seen.length - 1; k >= 0 && !s; k--) if (seen[k].t <= t - o.late + 1e-6) s = seen[k];
    if (!s || due >= 0) return down;
    if (sh && s.other !== null) { if (s.other !== down) say(s.other, t); return down; }
    // ── coming down on a crown with a bed
    const next = c.findIndex((k, z) => z > q.crest && (k.land || z === c.length - 1)), L = next === q.crest + 1 ? c[next] : undefined;
    if (L) {
      const b = bed(q, L), mid = L.x + (b[0] + b[1]) / 2 + off, nowX = s.x + SWOOP.cruise * reckons, h = L.y - (s.y + s.vy * reckons);
      if (down && s.mode === 'glide' && h > 0 && s.x > L.x - L.flat[0] - 330) {
        // (dropped now he comes down about here; sailing on he comes down there: he lets go as soon as the drop is far enough)
        const drop = nowX + (SWOOP.across + 20) * Math.sqrt((2 * Math.max(0, h - 40)) / SWOOP.fall) + 14, sail = nowX + (h / SWOOP.sink) * SWOOP.cruise;
        if (drop >= mid && sail > mid + 34) { say(false, t); return down; }
      }
      if (!down && f.mode === 'dive' && f.x > L.x - L.flat[0] - 60) {
        // (he counts on: where he will be when his thumb is down)
        const v = s.vy + SWOOP.fall * reckons, will = L.y - (s.y + ((s.vy + v) / 2) * reckons);
        if (s.mode === 'dive' && will < flare + v * 0.03) say(true, t);
        else if (s.mode !== 'dive' && L.y - f.y < flare) say(true, t);
        return down;
      }
    }
    // ── over the waves
    let j = 0; c.forEach((k, z) => { if (k.x + k.flat[1] - 48 <= s!.x + 5) j = z; });
    const lip = c[j].x + c[j].flat[1] - 48;
    if (down && j > folded && j < c.length - 1 && s.x > lip + foldAt && s.x < lip + 330 && (s.mode === 'glide' || s.mode === 'rise') && !(L && bottomless(q, j))) { folded = j; say(false, t); }
    else if (!down && f.mode === 'dive') {
      // (what he saw, reckoned on to now: he falls faster all the time. A drop he has not seen begin yet he counts from his own thumb)
      const seenDive = s.mode === 'dive', dt = seenDive ? reckons : f.t + (o.glass ?? 0), v0 = seenDive ? s.vy : SWOOP.sink, y0 = seenDive ? s.over : over0(q), v = Math.min(SWOOP.most, v0 + SWOOP.fall * dt), over = y0 - ((v0 + v) / 2) * dt;
      if (over / (v + 200) < left) say(true, t);
    }
    void i;
    return down;
  };
}
/** A HAND THAT NEVER LEARNS (as W8-PITCH-2 flew the page, 12-24; the lead: "that hand is my measure for an ordinary child"): it lets go when it sees him over the edge and opens when it sees him `opens` px over
 *  the bottom of the dip, and each time its thumb comes that much later, anything from `from` to `to` s, however often it goes wrong. Over a bed it reckons with the middle of its own lateness, as anybody does
 *  who can see where he will come down */
export function neverLearns(from: number, to: number, seed: number, opens = 250): Hand {
  const r = rng(seed * 104729 + 11), mean = (from + to) / 2, late = () => from + (to - from) * r();
  let down = false, want = false, due = -1, wait = 0.5, folded = -1;
  const say = (w: boolean, t: number) => { want = w; due = t + late(); };
  return (q, t) => {
    const f = q.f, c = q.crests;
    if (f.mode === 'perch' || f.mode === 'down') { due = -1; folded = q.crest - 1; if (f.mode === 'down' || f.stale) { down = false; wait = t + 0.35; } else if (t > wait && breathes(q, mean)) down = true; return down; }
    if (due >= 0 && t >= due) { down = want; due = -1; }
    if (due >= 0) return down;
    const next = c.findIndex((k, z) => z > q.crest && (k.land || z === c.length - 1)), L = next === q.crest + 1 ? c[next] : undefined;
    if (L) {
      const b = bed(q, L), mid = L.x + (b[0] + b[1]) / 2, x = f.x + SWOOP.cruise * mean, h = L.y - f.y - f.vy * mean;
      if (down && f.mode === 'glide' && h > 0 && f.x > L.x - L.flat[0] - 330) { const drop = x + (SWOOP.across + 20) * Math.sqrt((2 * Math.max(0, h - 40)) / SWOOP.fall) + 14, sail = x + (h / SWOOP.sink) * SWOOP.cruise; if (drop >= mid && sail > mid + 34) { say(false, t); return down; } }
      if (!down && f.mode === 'dive' && f.x > L.x - L.flat[0] - 60) { const v = f.vy + SWOOP.fall * mean; if (L.y - f.y - ((f.vy + v) / 2) * mean < 95 + v * 0.03) say(true, t); return down; }
    }
    let j = 0; c.forEach((k, z) => { if (k.x + k.flat[1] - 48 <= f.x + 5) j = z; });
    if (down && j > folded && j < c.length - 1 && f.x > c[j].x + c[j].flat[1] && f.x < c[j].x + c[j].flat[1] + 330 && (f.mode === 'glide' || f.mode === 'rise') && !(L && bottomless(q, j))) { folded = j; say(false, t); }
    else if (!down && f.mode === 'dive' && bottom(q, f.x) - f.y < opens) say(true, t);
    return down;
  };
}
/** standing on the rim of a tree that breathes he waits till he has seen them begin to breathe out */
const breathes = (q: SwoopPiece, late: number): boolean => { const l = q.lungs.find((k) => k.i === q.crest); return !l || q.f.y < l.c.y - 20 || (l.out && l.t >= late && l.t < late + 0.35); };
const bed = (q: SwoopPiece, c: SwoopPiece['crests'][number]): [number, number] => q.freeOn(q.crests.indexOf(c)).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
/** over the bottom of the dip as he let go */
const over0 = (q: SwoopPiece): number => bottom(q, q.f.x) - q.f.foldY;
/** the next crown lies so far below that nobody has to swoop to it */
const bottomless = (q: SwoopPiece, i: number): boolean => q.crests[i + 1].y - q.crests[i].y > 300;
/** what he looks at over a wave: the bottom of the dip he is over */
function bottom(q: SwoopPiece, x: number): number { const c = q.crests; let i = 0; c.forEach((k, z) => { if (k.x <= x) i = z; }); i = Math.min(i, c.length - 2); return q.tops.at((c[i].x + c[i].flat[1] + c[i + 1].x - c[i + 1].flat[0]) / 2); }
/** a press to leave a perch, whatever else the thumb does */
const leaves = (q: SwoopPiece, t: number, then: boolean) => (q.f.mode === 'perch' || q.f.mode === 'down' ? !q.f.stale && t % 0.3 < 0.2 : then);
export const HOLDS: Hand = (q, t) => leaves(q, t, true);
export const NEVER: Hand = (q, t) => leaves(q, t, false);
export const clock = (off: number, on: number): Hand => (q, t) => leaves(q, t, t % (off + on) >= off);
export const chance = (seed: number): Hand => { const r = rng(seed * 7919); let next = 0, on = true; return (q, t) => { if (t >= next) { on = !on; next = t + 0.15 + r() * 0.9; } return leaves(q, t, on); }; };
