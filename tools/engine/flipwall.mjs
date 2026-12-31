#!/usr/bin/env node
/**
 * flipwall.mjs: CAN THIS WALL BE DONE? (9-5 Lava Steps; SCOUT-W7, 12-25: wall.mjs, d6bc1bc40, unchanged but for its name). A design tool, no game code. Plain node, nothing to install.
 *   node tools/engine/flipwall.mjs                the three walls below, and the self test
 *   node tools/engine/flipwall.mjs my-wall.txt    any wall; add --show to see the best way, picture by picture
 *   import { read, solve, step, RULES } from './wall.mjs'   for a test
 *
 * A WALL is a picture. One letter is half a step across; a step's neighbours are the four at its corners (up-left, up-right, down-left, down-right).
 *   o  a red step       b  a step that is black from the start
 *   S  a step, and he begins on it (his landing makes it black)
 *   B  a step, and the boulder comes down on it
 *   x  a red step HE can't reach, only the boulder can
 *   .  nothing
 *
 * THE RULES, in beats (a beat = the time of one hop of his):
 *   1. Each beat he hops to a corner neighbour. Or he stands still, but only on black: red sinks under him.
 *   2. Whatever is landed on flips: red to black, black to red. All black at the end of a beat, and the wall is done.
 *   3. The boulder comes down on B at the end of beat `enters`, and flips it. Is he standing on B just then, it waits for the next beat.
 *   4. THEN IT HUNTS: one hop every `every` beats, after he has landed, to the neighbour with the FEWEST hops to where he stands NOW.
 *      TIES, in this order: the LOWER one; then the one nearer to him sideways; then the RIGHT one. Always the same, so he can learn it.
 *   5. It lands on him: he is caught.
 *   6. HE LANDS ON IT: its step is black, and it is cold for `cold` beats. Cold, it is a black step like any other, and landing on it changes nothing.
 *      Then it wakes and hunts again; if he is standing on it just then, it waits till he is off. The step it leaves stays black.
 */
import { readFileSync } from 'node:fs';
export const RULES = { enters: 2, every: 2, cold: 3, jumpOn: true, wait: true, flips: true };

export function read(text) {
  const rows = text.replace(/\s+$/,'').split('\n').filter((l) => l.trim()), cells = [];
  let start = -1, enter = -1, black = 0;
  rows.forEach((line, r) => [...line].forEach((ch, c) => {
    if (!'obSBx'.includes(ch)) return;
    const i = cells.length; cells.push({ r, c, ch });
    if (ch === 'S') { start = i; black |= 1 << i; }
    if (ch === 'b') black |= 1 << i;
    if (ch === 'B') enter = i;
  }));
  if (start < 0) throw new Error('no S: where does he begin?');
  if (cells.length > 14) throw new Error('more than 14 steps: too many for this tool, and for a child');
  const at = new Map(cells.map((q, i) => [q.r + ',' + q.c, i]));
  const all = cells.map((q) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => at.get((q.r + a) + ',' + (q.c + b))).filter((i) => i !== undefined));
  const his = all.map((n) => n.filter((i) => cells[i].ch !== 'x'));
  const far = cells.map((_, s) => { const d = Array(cells.length).fill(99), q = [s]; d[s] = 0; while (q.length) { const u = q.shift(); for (const v of all[u]) if (d[v] === 99) { d[v] = d[u] + 1; q.push(v); } } return d; });
  return { rows, cells, start, enter, black, all, his, far, full: (1 << cells.length) - 1 };
}
export const begin = (w) => ({ black: w.black, he: w.start, it: -1, clock: 0, cold: 0 });
/** where it hops next, he standing at `he`. Rule 4 */
export const hunts = (w, it, he) => [...w.all[it]].sort((a, b) => w.far[a][he] - w.far[b][he] || w.cells[b].r - w.cells[a].r
  || Math.abs(w.cells[a].c - w.cells[he].c) - Math.abs(w.cells[b].c - w.cells[he].c) || w.cells[b].c - w.cells[a].c)[0];
/** one beat: he goes `to` (his own step: he stands still). The new state, or null: not allowed; `caught` on it: it has him */
export function step(w, s, to, R = RULES) {
  let { black, he, it, clock, cold } = s;
  const bit = (i) => 1 << i;
  if (to === he) { if (!R.wait || !(black & bit(he))) return null; }
  else {
    if (!w.his[he].includes(to)) return null;
    if (it === to && cold === 0) { if (!R.jumpOn) return null; black |= bit(to); cold = R.cold + 1; clock = 0; }
    else if (it !== to) black ^= bit(to);
    he = to;
  }
  if (w.enter < 0) return { black, he, it, clock, cold };
  if (it < 0) {
    clock = Math.min(clock + 1, R.enters);
    if (clock >= R.enters && he !== w.enter) { it = w.enter; clock = 0; if (R.flips) black ^= bit(it); }
  } else if (cold > 0) { if (cold > 1 || he !== it) cold--; }
  else if (++clock >= R.every) {
    clock = 0;
    const n = hunts(w, it, he);
    if (n !== undefined) { it = n; if (it === he) return { black, he, it, clock, cold, caught: true }; if (R.flips) black ^= bit(it); }
  }
  return { black, he, it, clock, cold };
}
const key = (s) => ((((s.black * 16 + s.he) * 16 + s.it + 1) * 8 + s.clock) * 8) + s.cold;
export function solve(w, R = RULES) {
  const first = begin(w), seen = new Map([[key(first), { s: first, d: 0, ways: 1, from: null }]]), next = new Map();
  let ring = [key(first)], best = null, wins = [];
  while (ring.length) {
    const out = new Set();
    for (const k of ring) {
      const e = seen.get(k), go = [];
      next.set(k, go);
      if (e.s.black === w.full) { if (best === null) best = e.d; wins.push(k); continue; }
      for (const to of [...w.his[e.s.he], e.s.he]) {
        const n = step(w, e.s, to, R);
        if (!n || n.caught) continue;
        const nk = key(n), o = seen.get(nk);
        go.push(nk);
        if (!o) { seen.set(nk, { s: n, d: e.d + 1, ways: e.ways, from: k }); out.add(nk); } else if (o.d === e.d + 1) o.ways += e.ways;
      }
    }
    ring = [...out];
  }
  // places he can get himself into from which it can never be done any more
  const back = new Map(); for (const [k, go] of next) for (const n of go) (back.get(n) ?? back.set(n, []).get(n)).push(k);
  const good = new Set(wins), q = [...wins]; while (q.length) for (const p of back.get(q.pop()) ?? []) if (!good.has(p)) { good.add(p); q.push(p); }
  // of those: `cornered`, whatever he does it has him within a few beats (a heart, and he starts again); `stuck`, he could hop about for ever and never finish: THAT IS A FAULT IN THE WALL
  const alive = new Set([...seen.keys()].filter((k) => !good.has(k))); let gone = true;
  while (gone) { gone = false; for (const k of alive) if (!next.get(k).some((n) => alive.has(n))) { alive.delete(k); gone = true; } }
  const ends = wins.filter((k) => seen.get(k).d === best), ways = ends.reduce((a, k) => a + seen.get(k).ways, 0);
  const path = []; for (let k = ends[0]; k !== undefined && k !== null; k = seen.get(k).from) path.unshift(seen.get(k).s);
  return { can: best !== null, best, ways, states: seen.size, cornered: seen.size - good.size - alive.size, stuck: alive.size, path };
}
/** hands that don't think far: to a red step if there is one, else anywhere. `looks`: sees where it will hop next, and keeps off. `jumps`: lands on it when it can */
export function hand(w, { looks, jumps }, R = RULES, tries = 4000, most = 60) {
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  let won = 0, beats = 0, caught = 0;
  for (let t = 0; t < tries; t++) {
    let s = begin(w), n = 0;
    for (; n < most && s.black !== w.full; n++) {
      let opts = [...w.his[s.he], s.he].map((to) => ({ to, n: step(w, s, to, R) })).filter((o) => o.n);
      if (looks) { const safe = opts.filter((o) => !o.n.caught); if (safe.length) opts = safe; }
      opts = opts.filter((o) => o.to !== s.he || opts.length === 1 || (o.to === s.he && rnd() < 0.15));
      if (!opts.length) break;
      const on = opts.filter((o) => jumps && s.it === o.to && s.cold === 0), red = opts.filter((o) => o.to !== s.he && !(s.black & (1 << o.to)));
      const from = on.length ? on : red.length ? red : opts, o = from[Math.floor(rnd() * from.length)];
      if (o.n.caught) break;
      s = o.n;
    }
    if (s.black === w.full) { won++; beats += n; } else if (n < most) caught++;
  }
  return { won: won / tries, beats: won ? beats / won : NaN, caught: caught / tries };
}
export const draw = (w, s) => w.rows.map((line, r) => [...line].map((ch, c) => { const i = w.cells.findIndex((q) => q.r === r && q.c === c); return i < 0 ? ' ' : i === s.he && i === s.it ? '@' : i === s.he ? 'P' : i === s.it ? (s.cold ? 'c' : 'O') : s.black & (1 << i) ? '#' : '+'; }).join('')).join('\n');

const pc = (x) => Math.round(x * 100) + '%';
export function tell(name, text, R = RULES, show = false) {
  const w = read(text), a = solve(w, R), no = solve(w, { ...R, jumpOn: false }), still = solve(w, { ...R, wait: false });
  console.log(`\n${name}: ${w.cells.length} steps\n${text.trimEnd()}`);
  console.log(a.can ? `  CAN BE DONE. Best ${a.best} beats, ${a.ways} way${a.ways === 1 ? '' : 's'} of that length.` : '  CANNOT BE DONE.');
  console.log(`  Never jumping on it: ${no.can ? `can be done, best ${no.best}` : 'cannot be done'}. Never standing still: ${still.can ? `best ${still.best}` : 'cannot be done'}.`);
  console.log(`  Places he can get into: ${a.states}. Cornered (it has him, whatever he does): ${a.cornered}. STUCK (safe, but it can never be finished): ${a.stuck}${a.stuck ? '  <-- A FAULT' : ', good'}.`);
  for (const [n, h] of [['runs for red, never looks', {}], ['looks one hop ahead', { looks: 1 }], ['looks, and jumps on it', { looks: 1, jumps: 1 }]]) { const q = hand(w, h, R); console.log(`  hand that ${n}: done ${pc(q.won)}, in ${Number.isNaN(q.beats) ? '-' : Math.round(q.beats)} beats; caught ${pc(q.caught)}`); }
  if (show && a.can) a.path.forEach((s, i) => console.log(`\n${i ? 'beat ' + i : 'start'}\n${draw(w, s)}`));
  return a;
}

/** SCOUT-W7's three, easy to hard, and a fourth in reserve */
export const WALLS = {
  'EASY, "it does what I do, only slower"': '..B..\n.o.o.\no.o.S',
  'MIDDLE, "jump on it!"': 'o.o.o\n.B.S.\no.o.o',
  'HARD, "lead it there"': '.o.o.B\no.o.o.\n.S.x.o',
  'IN RESERVE, long, without the step out of reach': '.o.B.o\nS.o.o.\n.o.o.o',
};
if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const file = process.argv.slice(2).find((a) => !a.startsWith('--')), show = process.argv.includes('--show');
  if (file) tell(file, readFileSync(file, 'utf8'), RULES, show);
  else {
    for (const [n, t] of Object.entries(WALLS)) tell(n, t, RULES, show);
    const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { console.log(`SELF TEST FAILS: ${what}: ${JSON.stringify(got)}, should be ${JSON.stringify(want)}`); process.exitCode = 1; } };
    const [e, m, h] = Object.values(WALLS).map((t) => solve(read(t)));
    is('easy', [e.best, e.ways, e.stuck], [5, 1, 0]); is('middle', [m.best, m.ways, m.stuck], [11, 8, 0]); is('hard', [h.best, h.ways, h.stuck], [10, 71, 0]);
    is('a step out of reach in the top row cannot be done', solve(read('.x.o.\no.B.S\n.o.o.')).can, false);
    if (!process.exitCode) console.log('\nself test: good');
  }
}
