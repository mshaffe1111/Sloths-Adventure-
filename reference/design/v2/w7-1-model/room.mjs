// 7-1's hard room as a small model (DIRECT-62, 12-23): node room.mjs. No engine, no thumbs: it says what CAN be won, not what is fun.
// THE ROOM (620 wide; every gap 180 under a beam at 110, so no leap and no leaf gets over it without its tile): S the flag, 70. T1 in gap 1 (nothing under it). P1, 90. T2 in gap 2 (over face A,
// 200 down on the cellar floor). P2, 100, a pocket with petals; face B is its floor.
// P1's liana goes up to U, the upper road, 250 up. On the left of it T3 in gap 3 (nothing under it), and past that gate B, the way out. On the right gate A, and behind it R: T4, loose, the road's last 100 px, straight over face B.
// L the cellar: he gets down through any hole, and its steps lead only to the flag, where every tile is whole again.
// At a tile he goes ON over it, or steps on it and BACK. Either way it drops. A tile on a face keeps its gate open.
const key = (s) => s.at + '|' + [...s.gone].sort() + '|' + [...s.held].sort();
const drop = (s, t, face, to) => ({ at: to, gone: new Set([...s.gone, t]), held: new Set(face ? [...s.held, face] : s.held) });
export function moves(s) {
  const m = [], has = (t) => !s.gone.has(t);
  if (s.at === 'S') { if (has('T1')) m.push(['T1 on', drop(s, 'T1', null, 'P1')], ['T1 back', drop(s, 'T1', null, 'S')]); else m.push(['down', { ...s, at: 'L' }]); }
  if (s.at === 'P1') { if (has('T2')) m.push(['T2 on', drop(s, 'T2', 'A', 'P2')], ['T2 back', drop(s, 'T2', 'A', 'P1')]); m.push(['up', { ...s, at: 'U' }]); if (!has('T1') || !has('T2')) m.push(['down', { ...s, at: 'L' }]); }
  if (s.at === 'P2') m.push(['down', { ...s, at: 'L' }]);
  if (s.at === 'U') { if (s.held.has('A')) m.push(['gate A', { ...s, at: 'R' }]); if (has('T3')) m.push(['T3 on', drop(s, 'T3', null, 'W')], ['T3 back', drop(s, 'T3', null, 'U')]); m.push(['down', { ...s, at: 'P1' }]); }
  if (s.at === 'R') { if (has('T4')) m.push(['T4 back', drop(s, 'T4', 'B', 'R')]); m.push(['out of A', { ...s, at: 'U' }]); }
  if (s.at === 'W') { if (s.held.has('B')) m.push(['OUT', { ...s, at: 'OUT' }]); m.push(['down', { ...s, at: 'L' }]); }
  if (s.at === 'L') m.push(['up to the flag', { at: 'S', gone: new Set(), held: new Set() }]);
  return m;
}
const start = { at: 'S', gone: new Set(), held: new Set() };
const seen = new Map([[key(start), start]]), q = [start]; while (q.length) for (const [, n] of moves(q.pop())) if (!seen.has(key(n))) { seen.set(key(n), n); q.push(n); }
const reach = (s, ok) => { const v = new Set([key(s)]), w = [s]; while (w.length) { const c = w.pop(); if (ok(c)) return true; if (c.at === 'OUT') continue; for (const [, n] of moves(c)) if (!v.has(key(n))) { v.add(key(n)); w.push(n); } } return false; };
const all = [...seen.values()];
console.log('states', all.length, '| from which he can still win:', all.filter((s) => reach(s, (c) => c.at === 'OUT')).length, '| from which he can get back to the flag:', all.filter((s) => s.at === 'OUT' || reach(s, (c) => c.at === 'S')).length);
// without going back to the flag: every way through
const wins = []; let tries = 0; (function go(s, path) { if (s.at === 'OUT') { wins.push(path.join(', ')); return; } if (s.at === 'L') { tries++; return; } if (path.length > 9 || new Set(path).size < path.length - 1) return; for (const [n, t] of moves(s)) if (key(t) !== key(s)) go(t, [...path, n]); })(start, []);
console.log('ways that win without the cellar:', wins.length, '| ways that end in it:', tries); for (const w of wins) console.log('  ', w);
// habits: always on; always back; a coin
const play = (pick) => { let s = start; for (let i = 0; i < 40; i++) { if (s.at === 'OUT') return i; if (s.at === 'L') return -1; s = pick(moves(s), s); } return -1; };
const pref = (word) => (m) => (m.find(([n]) => n === 'OUT') ?? m.find(([n]) => n.endsWith(word)) ?? m.find(([n]) => n.startsWith('gate') || n === 'up') ?? m.at(-1))[1];
console.log('always ON:', play(pref('on')) < 0 ? 'the cellar' : 'out', '| always BACK:', play(pref('back')) < 0 ? 'the cellar' : 'out');
let r = 12345; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647; let ok = 0; const N = 20000; for (let i = 0; i < N; i++) if (play((m) => m[Math.floor(rnd() * m.length)][1]) >= 0) ok++;
console.log('a coin at every choice gets out', (100 * ok / N).toFixed(1), 'in 100');
