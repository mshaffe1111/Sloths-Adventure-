// flipwall2.mjs: TWO BOULDERS ON ONE WALL (the plan's wall 7; ENG-W5H). A design tool, no game code: SCOUT-W7's rules (flipwall.mjs), and: both come down after two beats and hop on the same beat;
// where they land on the same step, or one on the other, both sleep for good and that step is black. `node tools/engine/flipwall2.mjs 0 1 3 7` searches walls of 3 rows by 7 columns, the same left and right;
// import { prep, solve, play, from } to try one: solve says can it be done and `stuck`, play how a child's hand fares, `hits: 0` what it is like if they never meet
import { read } from './flipwall.mjs';
const hunts = (w, it, he) => w.next2[it * 16 + he];
export function prep(w) { w.next2 = []; w.cells.forEach((_, it) => w.cells.forEach((_, he) => { w.next2[it * 16 + he] = [...w.all[it]].sort((a, b) => w.far[a][he] - w.far[b][he] || w.cells[b].r - w.cells[a].r || Math.abs(w.cells[a].c - w.cells[he].c) - Math.abs(w.cells[b].c - w.cells[he].c) || w.cells[b].c - w.cells[a].c)[0]; })); return w; }
// s: black, he, a, b (-1 not yet; 15 asleep for good), clock, ca, cb; p,q the steps they come down on. `hits`: may they put each other to sleep
export function beat(w, s, to, o) { let { black, he, a, b, clock, ca, cb, sl } = s; const bit = (i) => 1 << i;
  if (to === he) { if (!(black & bit(he))) return null; } else {
    if (!w.his[he].includes(to)) return null;
    if (a === to && !ca && !sl) { black |= bit(to); ca = 4; } else if (b === to && !cb && !sl) { black |= bit(to); cb = 4; } else if (!(a === to || b === to)) black ^= bit(to);
    he = to; }
  if (sl) return { black, he, a, b, clock: 0, ca: 0, cb: 0, sl };
  if (a < 0) { clock = Math.min(2, clock + 1); if (clock >= 2 && he !== o.p && he !== o.q) { a = o.p; b = o.q; clock = 0; black ^= bit(a); black ^= bit(b); } return { black, he, a, b, clock, ca, cb, sl }; }
  const wa = ca > 0, wb = cb > 0; if (ca > 1 || (ca && he !== a)) ca--; if (cb > 1 || (cb && he !== b)) cb--;
  clock = clock ? 0 : 1; if (clock) return { black, he, a, b, clock, ca, cb, sl };
  const na = wa ? a : hunts(w, a, he), nb = wb ? b : hunts(w, b, he);
  if (na === nb) { if (na === he && !(wa || wb)) return { black, he, a: na, b: nb, clock, ca, cb, sl, caught: true }; if (o.hits) return { black: black | bit(na), he, a: na, b: nb, clock: 0, ca: 0, cb: 0, sl: 1 }; }
  if ((!wa && na === he) || (!wb && nb === he)) return { black, he, a: na, b: nb, clock, ca, cb, sl, caught: true };
  if (!wa) { a = na; black ^= bit(a); } if (!wb) { b = nb; black ^= bit(b); }
  return { black, he, a, b, clock, ca, cb, sl }; }
const key = (s) => ((((((s.black * 16 + s.he) * 16 + s.a + 1) * 16 + s.b + 1) * 2 + (s.clock & 1)) * 8 + s.ca) * 8 + s.cb) * 2 + s.sl + (s.a < 0 ? s.clock * 1e13 : 0);
export const from = (w, black = w.black) => ({ black, he: w.start, a: -1, b: -1, clock: 0, ca: 0, cb: 0, sl: 0 });
export function solve(w, begins, o, cap = 3e6) { const at = new Map(), q = [], next = [], add = (s) => { const k = key(s); let i = at.get(k); if (i === undefined) { at.set(k, i = q.length); q.push(s); } return i; }; const b = begins.map(add);
  for (let i = 0; i < q.length; i++) { if (q.length > cap) return null; const g = next[i] = []; if (q[i].black === w.full) continue; for (const to of [...w.his[q[i].he], q[i].he]) { const n = beat(w, q[i], to, o); if (n && !n.caught) g.push(add(n)); } }
  const back = q.map(() => []); next.forEach((g, i) => g.forEach((n) => back[n].push(i))); const d = q.map((s) => (s.black === w.full ? 0 : Infinity)), r = []; d.forEach((x, i) => { if (!x) r.push(i); }); for (const u of r) for (const v of back[u]) if (d[v] === Infinity) { d[v] = d[u] + 1; r.push(v); }
  const alive = new Set(); d.forEach((x, i) => { if (x === Infinity) alive.add(i); }); for (let on = true; on;) { on = false; for (const i of alive) if (!next[i].some((n) => alive.has(n))) { alive.delete(i); on = true; } }
  return { d: b.map((i) => d[i]), stuck: alive.size, places: q.length }; }
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
export function play(w, o, N, { looks = .75, jumps = .3 } = {}) { const T = [], C = []; let caught = 0, never = 0, no = 0;
  for (let p = 0; p < N; p++) { let s = from(w), n = 0, prev = -1, hit = 0; for (; n < 200 && s.black !== w.full; n++) { let c = [...w.his[s.he], s.he].map((to) => ({ to, n: beat(w, s, to, o) })).filter((q) => q.n); if (!c.length) break;
      if (rnd() < looks) { const g = c.filter((q) => !q.n.caught); if (g.length) c = g; }
      const on = c.filter((q) => q.to !== s.he && !s.sl && ((q.to === s.a && !s.ca) || (q.to === s.b && !s.cb)) && rnd() < jumps), off = c.filter((q) => s.sl || (q.to !== s.a && q.to !== s.b)); if (off.length) c = off; const red = c.filter((q) => q.to !== s.he && !(s.black & (1 << q.to))), mv = c.filter((q) => q.to !== s.he && q.to !== prev);
      const g = on.length ? on : red.length ? red : rnd() < .4 && c.some((q) => q.to === s.he) ? c.filter((q) => q.to === s.he) : mv.length ? mv : c, z = g[Math.floor(rnd() * g.length)];
      if (z.n.caught) { caught++; s = from(w, s.black | (1 << w.start)); prev = -1; continue; } if (z.n.sl && !s.sl) hit = n + 1; prev = s.he; s = z.n; }
    if (s.black === w.full) T.push(n); else never++; if (hit) C.push(hit); else no++; }
  T.sort((a, b) => a - b); C.sort((a, b) => a - b); const at = (a, f) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * f))] : 999); return { half: at(T, .5), most: at(T, .9), hit10: at(C, .1), hit50: at(C, .5), noHit: +(no / N).toFixed(2), caught: +(caught / N).toFixed(2), never: +(never / N).toFixed(3) }; }
if (process.argv[2] && process.argv[1]?.endsWith('flipwall2.mjs')) { const [,, part, of, RN = '3', C = '5'] = process.argv, R = +RN, K = +C; let n = 0; const t0 = Date.now();
  for (const par of [0, 1]) { const P = []; for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) if ((r + c) % 2 === par) P.push([r, c]);
    for (let m = 1; m < 1 << P.length; m++) { const Q = P.filter((_, i) => (m >> i) & 1); if (Q.length < 7 || Q.length > 9) continue; const sym = Q.every(([r, c]) => Q.some((q) => q[0] === r && q[1] === K - 1 - c)); if (!sym) continue;
      for (const S of Q) { if (S[1] * 2 !== K - 1) continue; for (const B of Q) { if (B[1] * 2 >= K - 1) continue; const D = Q.find((q) => q[0] === B[0] && q[1] === K - 1 - B[1]); if (n++ % +of !== +part) continue;
        const pic = Array.from({ length: R }, (_, r) => Array.from({ length: K }, (_, c) => { const q = Q.find((q) => q[0] === r && q[1] === c); return !q ? '.' : q === S ? 'S' : q === B ? 'B' : 'o'; }).join('')).join('\n'), w = prep(read(pic)), o = { p: w.enter, q: w.cells.findIndex((q) => q.r === D[0] && q.c === D[1]), hits: 1 };
        const seen = new Set([w.start]), g = [w.start]; for (const u of g) for (const v of w.his[u]) if (!seen.has(v)) { seen.add(v); g.push(v); } if (seen.size !== w.cells.length) continue;
        const h = play(w, o, 300); if (h.never > .1 || h.half > 80) continue;
        const a = solve(w, [from(w)], o), z = solve(w, [from(w)], { ...o, hits: 0 }); console.log(JSON.stringify({ pic: pic.split('\n'), best: a?.d[0], stuck: a?.stuck, places: a?.places, without: z ? z.d[0] : 'big', h })); } } } }
  console.error('looked at', n, Math.round((Date.now() - t0) / 1000), 's'); }
