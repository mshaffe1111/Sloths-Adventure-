/**
 * the hand of sleepsim.ts and sleepplay.ts (8-7's gray toy; ENG-W6HERD): what a thumb does next, from what is on the screen. It asks what anybody asks who looks at it: if I do nothing, who falls first, and
 * where? (the toy's own rule run on without him, `far` seconds). There it goes, if it can still be there; and stays while somebody needs him there. Nobody near falling: to those the fireflies hold.
 */
import { Sleepwalk, type SleepRow, type Walker } from '../../src/game/sleepwalk.ts';
export type Act = { do: 'stand' | 'keep' } | { do: 'run'; dir: number; /** he lifts there: he knows where he runs to */ stop?: number } | { do: 'flick'; dir: number } | { do: 'twice' | 'down' | 'slide' };
export interface Look { t: number; x: number; y: number; vx: number; g: boolean; hangs: number | null; walkers: Walker[]; crossed: number[]; row: SleepRow; easy: boolean; /** how often they have bumped noses at a door */ noses?: number }
/** a job: hang in gap `gap`, or stand at x on the floor at y */
interface Job { gap?: number; x: number; y: number }
const RUN = 285, UP = 0.95, DOWN = 0.5;

export function hand(far = 5, /** false: it never stands in anybody's way; 'ground': only there */ may: boolean | 'ground' = true, /** over the ground he leaves the hidden two */ five = false, /** at a door he lets go when he sees the last of them so far over him */ aim = 0.42) {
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
      const g = s.row.gaps.find((q) => q.y === my)!, in_: Job = { gap: s.row.gaps.indexOf(g), x: (g.x0 + g.x1) / 2, y: my }, row = s.walkers.filter((w) => w.slot !== undefined && w.how === 'in' && Math.abs(w.y - my) < 20), right = row.filter((w) => w.back.dir < 0), left = row.length - right.length;
      // (boughs' ends: whom he has turned walks out there as soon as the others are over: he is its wall, till it comes back)
      const face = s.walkers.some((w) => w.slot !== undefined && w.across < w.rung && Math.abs(w.y - my) < 60 && w.dir === w.back.dir), out = s.walkers.filter((w) => (w.how === 'walks' || (w.how === 'in' && w.slot !== undefined && !face)) && w.across < w.rung && Math.abs(w.y - my) < 20 && w.dir !== w.back.dir), end = (s.row.ends ?? []).find((e) => Math.abs(e.y - my) < 20 && out.length > 0 && e.dir === out[0].dir), on = s.walkers.some((w) => w.how === 'walks' && Math.abs(w.y - my) < 60 && w.dir === w.back.dir && w.across < w.rung && (w.x - g.x0) * w.dir > -80 && (w.dir > 0 ? w.x < g.x1 : w.x > g.x0)); if (end && !on) return { x: end.x - 34 * end.dir, y: my };
      if (s.walkers.some((w) => w.back.dir > 0 && w.turn > 0) && s.walkers.some((w) => w.back.dir < 0 && w.turn > 0)) seen = true; // (it looks at that once: how is it to know before?)
      if (may && seen && right.length && left && !s.walkers.some((w) => w.how === 'walks') && right[0].dir < 0) return { x: Math.min(...right.map((w) => w.x)) - 22, y: my }; if (row.length || s.walkers.some((w) => w.how === 'walks' && w.across < w.rung && Math.abs(w.y - my) < 45)) return in_;
    }
    const needs: Array<{ t: number; job: Job }> = [], nobody = { x: -9999, y: -9999, vx: 0, vy: 0, grounded: false };
    for (let t = 0; t < far; t += 1 / 15) for (const e of r.step(1 / 15, nobody)) if (e.what === 'falls' || e.what === 'sits') { const w = r.walkers[e.who!]; const job = place(s.row, w.from.x, w.from.y, w.dir); if (fine(job, s.row)) needs.push({ t, job }); }
    const same = (a: Job, b: Job | null) => !!b && a.y === b.y && Math.abs(a.x - b.x) < 8, here: Job | null = s.hangs !== null ? { gap: s.hangs, x: (s.row.gaps[s.hangs].x0 + s.row.gaps[s.hangs].x1) / 2, y: s.row.gaps[s.hangs].y } : job && s.g && Math.abs(job.x - s.x) < 60 && Math.abs(job.y - s.y) < 20 ? job : null;
    const mine = needs.find((n) => same(n.job, here)), live = needs.filter((n) => !same(n.job, here)), reach = live.find((n) => n.t > way(s, n.job) - 0.25);
    // (somebody needs him where he is, and sooner than he would have to go)
    if (mine && (mine.t < 0.5 || !reach || mine.t < reach.t)) return here!;
    if (reach) return reach.job;
    // (nobody about to fall: a bunch on its pegs, or in its door: he is there before it: the one lowest down, and of two on one floor the nearer)
    const naps = s.walkers.filter((w) => (w.how === 'climbs' && !s.walkers.some((m) => m.den === w.den && m.how !== 'home' && m.rung <= w.rung && m.how !== 'climbs')) || (w.how === 'in' && w.nap)).map((w) => { const l = w.ladder >= 0 && w.how === 'climbs' ? s.row.ladders![w.ladder] : null; return l ? place(s.row, l.x, l.y1, l.dir || -w.side) : place(s.row, w.x, w.y, w.dir); }).sort((p, q) => q.y - p.y || Math.abs(p.x - s.x) - Math.abs(q.x - s.x)); const nap = naps.find((q) => fine(q, s.row)), low = s.walkers.filter((w) => w.how === 'floats' || w.how === 'sits').sort((p, q) => q.back.y - p.back.y)[0]; /* (one on its leaf further down: first that one) */ if (nap && !(low && low.back.y > nap.y + 40)) return nap;
    const held = s.walkers.filter((w) => w.how === 'floats' || w.how === 'falls' || w.how === 'sits').sort((p, q) => q.back.y - p.back.y)[0]; if (held) { const q = held.how === 'sits' ? place(s.row, held.x, held.y, held.dir) : place(s.row, held.back.x, held.back.y, held.back.dir); if (fine(q, s.row)) return q; }
    const L = s.row.last; if (L && s.walkers.every((w) => w.how === 'home')) return place(s.row, L.x, L.y, L.dir);
    // (nothing yet: where the lowest of them goes next, over him)
    return live[0]?.job ?? here ?? job ?? place(s.row, s.walkers[0].x, s.walkers[0].y, s.walkers[0].dir);
  };
  /** over the ground: out, to one after another that he sees, and back, from gap to gap, the furthest first; and up into the tree */
  const land = (s: Look): Act => {
    const G = s.row.ground!, gaps = s.row.gaps, lost = s.walkers.map((w, i) => { const own = G.strays[i], st = own.falls === undefined ? undefined : G.strays[own.falls]; return { w, s: st && w.how === 'lost' && Math.abs(w.x - st.x) <= st.r! + 2 ? st : own }; }).filter((q) => ((q.w.how === 'lost' && !q.w.turn) || (q.w.back.dir > 0 && (q.w.how === 'falls' || q.w.how === 'floats'))) && (!five || !q.s.hidden)).sort((a, b) => a.w.x - b.w.x), dir = (x: number) => Math.sign(x - s.x);
    const on = s.hangs === null ? null : gaps[s.hangs], edge = (d: number) => gaps.some((g) => Math.abs(g.y - s.y) < 20 && (d > 0 ? g.x0 - s.x > 0 && g.x0 - s.x < 34 : s.x - g.x1 > 0 && s.x - g.x1 < 34));
    const go = (x: number): Act => { const d = dir(x); if (on) return { do: 'flick', dir: d }; if (!s.g) return { do: 'run', dir: d }; if (Math.abs(x - s.x) < 16) return { do: 'stand' }; return edge(d) ? { do: 'flick', dir: d } : { do: 'run', dir: d, stop: x }; };
    if (lost.length) { const q = lost[0], up = q.w.y < s.y - 60; if (up) return Math.abs(q.w.x - 60 - s.x) > 34 ? go(q.w.x - 60) : { do: 'twice' }; if (s.y < q.w.y - 60) return { do: 'run', dir: 1 }; if (s.g && s.y < q.w.y - 40) return { do: 'run', dir: dir(q.w.x) || 1 }; /* (he has come up on to the stump) */ if (q.w.how !== 'lost' || (q.s.does === 'strays' && q.w.x < s.x)) return Math.abs(s.x - G.home.x - 2215) < 40 ? { do: 'stand' } : go(G.home.x + 2215); /* (it comes to him) */ return go(q.s.does === 'strays' && q.w.x > s.x - 30 ? Math.min(Math.ceil((q.w.x + 40) / 60) * 60, G.home.x + 2230) : q.s.does === 'rounds' ? q.s.x : q.s.x - 14); }
    // (home: the gap furthest out that somebody has still to come over)
    const out = s.walkers.filter((w) => w.how !== 'home' && w.how !== 'lost'), k = gaps.map((g, i) => ({ g, i })).filter(({ g }) => out.some((w) => w.x > g.x0 + (w.how === 'walks' ? 20 : 0))).sort((a, b) => b.g.x0 - a.g.x0)[0];
    if (!k && G.up && !on) { const g = G.up.gaps[1], x = (g.x0 + g.x1) / 2; return Math.abs(s.x - x) > 30 ? go(x) : s.g && Math.abs(s.vx) < 60 ? { do: 'flick', dir: 0 } : { do: 'stand' }; }
    if (!k) return go(G.home.x + 190); if (s.hangs === k.i) return s.walkers.some((w) => w.how === 'walks' && w.nap) ? { do: 'flick', dir: -1 } : { do: 'stand' }; /* (one asleep on him: over with it) */ const mid = (k.g.x0 + k.g.x1) / 2, d = dir(mid);
    if (on) return s.walkers.some((w) => w.how === 'walks' && Math.abs(w.y - on.y) < 60 && w.x > on.x0 + 44 && w.x < on.x1) ? { do: 'stand' } : { do: 'flick', dir: d }; if (!s.g) return Math.abs(mid - s.x) < 40 ? { do: 'stand' } : { do: 'run', dir: d };
    return Math.abs(mid - s.x) > 150 && edge(d) ? { do: 'flick', dir: d } : { do: 'run', dir: d };
  };
  return (s: Look): Act => {
    // (nobody there yet: out to the bough's end and down the liana)
    if (!s.walkers.length) { if (!s.row.ends) return { do: 'stand' }; const e = s.row.ends.filter((q) => q.dir > 0).sort((a, b) => a.y - b.y)[0]; return e.x - 20 - s.x > 30 ? { do: 'run', dir: 1 } : { do: 'slide' }; }
    if (s.row.ground) return land(s);
    // (the bridge is a door: he hangs, and lets go when the hindmost of these is well over his middle and others come from the other side)
    for (const y of s.row.doors ?? []) {
      const T = s.row.dens.map((_, k) => s.walkers.filter((w) => w.den === k && w.slot !== undefined && w.across < w.rung && Math.abs(w.back.y - y) < 4)).filter((q) => q.length), k = s.row.gaps.findIndex((q) => q.y === y), g = s.row.gaps[k]; if (!T.length || s.walkers.some((w) => w.how !== 'home' && w.back.y > y + 40)) continue;
      if (s.hangs !== k) { if (s.g && s.hangs === null && Math.abs(s.y - y) < 20) return { do: 'run', dir: Math.sign((g.x0 + g.x1) / 2 - s.x) }; if (!s.g && Math.abs(s.x - (g.x0 + g.x1) / 2) < 50) return { do: 'stand' }; continue; }
      return T[1] && T[0].every((w) => w.how === 'walks' && !w.turn && w.dir === w.back.dir && (w.dir > 0 ? w.x - g.x0 : g.x1 - w.x) / (g.x1 - g.x0) > aim - 0.17 * Math.min(3, s.noses ?? 0)) ? /* (each time they bump he lets go a little sooner) */ { do: 'flick', dir: 0 } : { do: 'stand' };
    }
    if (s.t >= next || !job) { job = think(s); next = s.t + 0.2; }
    const J = job, up = s.y - J.y > 40, down = J.y - s.y > 40, px = s.x + s.vx * 0.2, near = s.row.gaps.filter((g) => Math.abs(g.y - s.y) < 40).map((g) => (g.x0 + g.x1) / 2).sort((p, q) => Math.abs(p - J.x) - Math.abs(q - J.x))[0];
    // (never with somebody on him who is not over his middle yet)
    const on = s.hangs === null ? null : s.row.gaps[s.hangs]; if (on && s.walkers.some((w) => w.how === 'walks' && Math.abs(w.y - on.y) < 60 && (w.dir > 0 ? w.x > on.x0 - 6 && w.x < on.x0 + 82 : w.x < on.x1 + 6 && w.x > on.x1 - 82))) return { do: 'stand' };
    if (s.hangs !== null) return J.gap === s.hangs ? { do: 'stand' } : up ? { do: 'flick', dir: Math.abs(J.x - s.x) > 60 ? Math.sign(J.x - s.x) : 0 } : down ? { do: 'down' } : { do: 'run', dir: Math.sign(J.x - s.x) };
    if (!s.g) return !up && !down && J.gap === undefined && Math.abs(J.x - px) > 40 ? { do: 'run', dir: Math.sign(J.x - s.x), stop: J.x } : { do: 'keep' };
    if (!up && !down) return J.gap === undefined ? (Math.abs(J.x - s.x) < 40 ? { do: 'stand' } : { do: 'run', dir: Math.sign(J.x - s.x), stop: J.x }) : { do: 'run', dir: Math.sign(J.x - s.x) };
    // (on the ground, and needed above: under the gap over him, and up)
    const T0 = s.row.tree, over = s.row.gaps.filter((g) => s.y - g.y > 40 && s.y - g.y < 200).map((g) => (g.x0 + g.x1) / 2).sort((p, q) => Math.abs(p - s.x) - Math.abs(q - s.x))[0]; if (T0 && up && over !== undefined && !s.row.gaps.some((g) => Math.abs(g.y - s.y) < 40 && g.x0 > T0.x0 && g.x1 < T0.x1)) return Math.abs(over - s.x) > 34 ? { do: 'run', dir: Math.sign(over - s.x), stop: over } : { do: 'flick', dir: 0 };
    // (another floor: into the gap nearest to it on this one; none here: a flick and another, up through the thin floor)
    if (near !== undefined) return { do: 'run', dir: Math.sign(near - s.x) };
    const T = s.row.tree; return T && (px < T.x0 + 60 || px > T.x1 - 60) ? { do: 'run', dir: Math.sign((T.x0 + T.x1) / 2 - px) } : { do: 'twice' };
  };
}
