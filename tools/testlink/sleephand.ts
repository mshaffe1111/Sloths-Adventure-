/**
 * the hand of sleepsim.ts and sleepplay.ts (8-7's gray toy; ENG-W6HERD): what a thumb does next, from what is on the screen. It asks what anybody asks who looks at it: if I do nothing, who falls first, and
 * where? (the toy's own rule run on without him, `far` seconds). There it goes, if it can still be there; and stays while somebody needs him there. Nobody near falling: to those the fireflies hold.
 */
import { Sleepwalk, type SleepRow, type Walker } from '../../src/game/sleepwalk.ts';
export type Act = { do: 'stand' | 'keep' } | { do: 'run'; dir: number; /** he lifts there: he knows where he runs to */ stop?: number } | { do: 'flick'; dir: number } | { do: 'twice' | 'down' };
export interface Look { t: number; x: number; y: number; vx: number; g: boolean; hangs: number | null; walkers: Walker[]; crossed: number[]; row: SleepRow; easy: boolean }
/** a job: hang in gap `gap`, or stand at x on the floor at y */
interface Job { gap?: number; x: number; y: number }
const RUN = 285, UP = 0.95, DOWN = 0.5;

export function hand(far = 5, /** false: it never stands in anybody's way; 'ground': only there */ may: boolean | 'ground' = true) {
  let job: Job | null = null, next = 0, seen = false; const fine = (q: Job, row: SleepRow): boolean => q.gap !== undefined || may === true || (may === 'ground' && Math.abs(q.y - row.gaps[0].y) < 20);
  /** how long from where he is to that job (s): a hop or a run on the same floor; to another, up or down the column of gaps he hangs in */
  const way = (s: Look, to: Job): number => {
    const floors = Math.round((s.y - to.y) / 150), side = Math.abs(s.x - to.x), hangs = s.hangs !== null; if (!floors) return side < 8 ? 0 : side / RUN + 0.15;
    return (hangs ? 0 : 0.3) + (floors > 0 ? floors * UP : -floors * DOWN) + (side > 60 && !(hangs && floors > 0) ? side / RUN + 0.2 : 0);
  };
  /** where he has to be so that one who walks from x at that height to `dir` does not fall */
  const place = (row: SleepRow, x: number, y: number, dir: number): Job => {
    const at = row.gaps.map((g, i) => ({ gap: i, x: (g.x0 + g.x1) / 2, y: g.y })).filter((g) => Math.abs(g.y - y) < 20 && (g.x - x) * dir > -70).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (at) return at; const f = row.boxes.filter((b) => Math.abs(b.y - y) < 20), end = dir > 0 ? Math.max(...f.map((b) => b.x1)) : Math.min(...f.map((b) => b.x0)); return { x: end - dir * 34, y };
  };
  const think = (s: Look): Job => {
    const r = new Sleepwalk(s.row, s.easy); r.t = s.t; r.walkers = s.walkers.map((w) => ({ ...w })); r.eighth = r.walkers.find((w) => w.den < 0) ?? null; s.crossed.forEach((n, i) => { r.crossed[i] = n; });
    // (two rows asleep, one on either side of a gap: he turns the right one about, then hangs)
    for (const my of s.row.meets ?? []) {
      // (somebody still under that floor: first those)
      if (s.walkers.some((w) => w.den >= 0 && w.how !== 'home' && w.y > my + (w.how === 'climbs' ? 60 : 40))) continue;
      const g = s.row.gaps.find((q) => q.y === my)!, in_: Job = { gap: s.row.gaps.indexOf(g), x: (g.x0 + g.x1) / 2, y: my }, row = s.walkers.filter((w) => w.slot !== undefined && w.how === 'in'), right = row.filter((w) => w.back.dir < 0), left = row.length - right.length;
      if (s.walkers.some((w) => w.back.dir > 0 && w.turn > 0) && s.walkers.some((w) => w.back.dir < 0 && w.turn > 0)) seen = true; // (it looks at that once: how is it to know before?)
      if (may && seen && right.length && left && !s.walkers.some((w) => w.how === 'walks') && right[0].dir < 0) return { x: Math.min(...right.map((w) => w.x)) - 22, y: my }; if (row.length || s.walkers.some((w) => w.how === 'walks' && w.across < w.rung && Math.abs(w.y - my) < 45)) return in_;
    }
    const needs: Array<{ t: number; job: Job }> = [], nobody = { x: -9999, y: -9999, vx: 0, vy: 0, grounded: false };
    for (let t = 0; t < far; t += 1 / 15) for (const e of r.step(1 / 15, nobody)) if (e.what === 'falls') { const w = r.walkers[e.who!]; const job = place(s.row, w.from.x, w.from.y, w.dir); if (fine(job, s.row)) needs.push({ t, job }); }
    const same = (a: Job, b: Job | null) => !!b && a.y === b.y && Math.abs(a.x - b.x) < 8, here: Job | null = s.hangs !== null ? { gap: s.hangs, x: (s.row.gaps[s.hangs].x0 + s.row.gaps[s.hangs].x1) / 2, y: s.row.gaps[s.hangs].y } : job && s.g && Math.abs(job.x - s.x) < 60 && Math.abs(job.y - s.y) < 20 ? job : null;
    const mine = needs.find((n) => same(n.job, here)), live = needs.filter((n) => !same(n.job, here)), reach = live.find((n) => n.t > way(s, n.job) - 0.25);
    // (somebody needs him where he is, and sooner than he would have to go)
    if (mine && (mine.t < 0.5 || !reach || mine.t < reach.t)) return here!;
    if (reach) return reach.job;
    // (nobody about to fall: a bunch on its pegs, or in its door: he is there before it: the one lowest down, and of two on one floor the nearer)
    const naps = s.walkers.filter((w) => (w.how === 'climbs' && !s.walkers.some((m) => m.den === w.den && m.how !== 'home' && m.rung <= w.rung && m.how !== 'climbs')) || (w.how === 'in' && w.nap)).map((w) => { const l = w.ladder >= 0 && w.how === 'climbs' ? s.row.ladders![w.ladder] : null; return l ? place(s.row, l.x, l.y1, l.dir || -w.side) : place(s.row, w.x, w.y, w.dir); }).sort((p, q) => q.y - p.y || Math.abs(p.x - s.x) - Math.abs(q.x - s.x)); const nap = naps.find((q) => fine(q, s.row)); if (nap) return nap;
    const held = s.walkers.filter((w) => w.how === 'floats' || w.how === 'falls').sort((p, q) => q.back.y - p.back.y)[0]; if (held) { const q = place(s.row, held.back.x, held.back.y, held.back.dir); if (fine(q, s.row)) return q; }
    const L = s.row.last; if (L && s.walkers.every((w) => w.how === 'home')) return place(s.row, L.x, L.y, L.dir);
    // (nothing yet: where the lowest of them goes next, over him)
    return live[0]?.job ?? here ?? job ?? place(s.row, s.walkers[0].x, s.walkers[0].y, s.walkers[0].dir);
  };
  return (s: Look): Act => {
    if (s.t >= next || !job) { job = think(s); next = s.t + 0.2; }
    const J = job, up = s.y - J.y > 40, down = J.y - s.y > 40, px = s.x + s.vx * 0.2, near = s.row.gaps.filter((g) => Math.abs(g.y - s.y) < 40).map((g) => (g.x0 + g.x1) / 2).sort((p, q) => Math.abs(p - J.x) - Math.abs(q - J.x))[0];
    // (never with somebody on him who is not over his middle yet)
    const on = s.hangs === null ? null : s.row.gaps[s.hangs]; if (on && s.walkers.some((w) => w.how === 'walks' && Math.abs(w.y - on.y) < 60 && (w.dir > 0 ? w.x > on.x0 - 6 && w.x < on.x0 + 82 : w.x < on.x1 + 6 && w.x > on.x1 - 82))) return { do: 'stand' };
    if (s.hangs !== null) return J.gap === s.hangs ? { do: 'stand' } : up ? { do: 'flick', dir: Math.abs(J.x - s.x) > 60 ? Math.sign(J.x - s.x) : 0 } : down ? { do: 'down' } : { do: 'run', dir: Math.sign(J.x - s.x) };
    if (!s.g) return !up && !down && J.gap === undefined && Math.abs(J.x - px) > 40 ? { do: 'run', dir: Math.sign(J.x - s.x), stop: J.x } : { do: 'keep' };
    if (!up && !down) return J.gap === undefined ? (Math.abs(J.x - s.x) < 40 ? { do: 'stand' } : { do: 'run', dir: Math.sign(J.x - s.x), stop: J.x }) : { do: 'run', dir: Math.sign(J.x - s.x) };
    // (another floor: into the gap nearest to it on this one; none here: a flick and another, up through the thin floor)
    if (near !== undefined) return { do: 'run', dir: Math.sign(near - s.x) };
    const T = s.row.tree; return T && (px < T.x0 + 60 || px > T.x1 - 60) ? { do: 'run', dir: Math.sign((T.x0 + T.x1) / 2 - px) } : { do: 'twice' };
  };
}
