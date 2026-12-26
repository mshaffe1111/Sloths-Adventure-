import { plan, runner, K, make, act, moves, won, step, canKnock } from './hall.mjs';
const id = process.argv[2]; let s = 77 + id.length * 31 + id.charCodeAt(0); const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const L = [[0, 40], [0, 400], [1, 160], [1, 400], [2, 160], [2, 400]], F = [[1, 280], [3, 280]], P = [[3, 530]];
const S = { A: [[1, 470], [2, 90], [3, 470]], B: [[1, 470], [2, 280], [3, 470]], C: [[1, 90], [2, 470], [3, 470]], D: [[1, 280], [2, 470], [3, 470]] }[id];
const H = { ladders: L, faces: F, pieces: P, sentries: S, start: [0, 40] }, E = { ...K, breath: 2.5, walk: 90, hold: 8 };
// is he ever stuck: play at random, stop anywhere alive, and ask the planner to win from there
const val = (v) => v.hats.filter(Boolean).length * 25 + v.got.filter(Boolean).length * 10 + (v.s.some((q, j) => q.face >= 0 && !v.hats[j]) ? 9 : 0) + rnd() * 12;
const key = (v) => [Math.round(v.p.x / 40), Math.round(v.p.h / 60), ...v.s.map((q) => `${Math.round(q.x / 50)},${Math.round(q.h / 70)},${q.face}`), ...v.f.map((f) => Math.round(f.c)), ...v.got, ...v.hats].join('|');
/** by the clock, as the hunt does it: won at, or how long he can last */
function from(w0, W = 80, T = 45) { const B = Array.from({ length: T * 2 + 4 }, () => []), seen = new Set(), t0 = w0.t; let last = 0; B[0].push(w0); for (let b = 0; b <= T * 2; b++) { const Q = B[b].map((v) => [val(v), v]).sort((a, c) => c[0] - a[0]).slice(0, W).map((q) => q[1]); if (Q.length) last = b / 2; for (const w of Q) for (const m of moves(w)) { const v = act(w, m); if (v.dead) continue; if (won(v)) return { won: v.t - t0 }; const k = Math.floor(v.t * 2) + key(v); if (seen.has(k)) continue; seen.add(k); const to = Math.max(m[0] === 'knock' ? b : b + 1, Math.floor((v.t - t0) * 2)); if (to === b) Q.push(v); else if (to < B.length) B[to].push(v); } } return { last }; }
const res = { won: 0, cornered: 0, stuck: 0 }, t0 = Date.now(); let all = 0;
while (Date.now() - t0 < 70000 && all < 60) { let w = make(H, K); const k = 1 + Math.floor(rnd() * 14); for (let i = 0; i < k; i++) { for (const m of moves(w).sort(() => rnd() - 0.5)) { const v = act(w, m); if (!v.dead) { w = v; break; } } } if (won(w)) continue; all++; const q = from(w); if (q.won !== undefined) res.won++; else if (q.last < 8) res.cornered++; else res.stuck++; }
console.log(id, all, 'random live moments:', JSON.stringify(res));
if (id === 'A') { const out = []; for (let bits = 0; bits < 15; bits++) { const w = make(H, K); w.hats = [0, 1, 2].map((i) => !!(bits >> i & 1)); w.got = [!!(bits >> 3 & 1)]; const q = from(w); out.push(q.won !== undefined ? q.won.toFixed(0) : 'NO'); } console.log('A, back at the flag with each of the 15 sets of pieces: won in s', out.join(' ')); }
