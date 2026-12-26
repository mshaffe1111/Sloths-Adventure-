// 7-1's hard room as a small model (DIRECT-62, 12-23): node room.mjs. No engine, no thumbs: it says what CAN be won, not what is fun.
// THE ROOM, second drawing (ENG-STEPFOOT flew the first: no gap that fits holds him, HEIGHT does: he gets up 194 px at most, Easy 214). 620 wide, 630 tall, the flag's floor = 0.
// S  the flag's floor, 0 to 280. T1, a loose ledge half way up (125), x 180-280. ON: up from it to D. Nothing lies under it.
// D  the middle road, 250 up, 280-340. T2, 340-457, loose, right up against gate A at 460; face A lies under it. Who stays on it at the shut gate goes down with it.
// R  behind gate A, 460-500, and T4, 500-600, loose, against the wall; face B lies under it.
// T3 a loose ledge half way up again (375), x 180-280. ON: up from it to W. Under it is T1's opening, and the flag's floor.
// W  the upper road, 500 up, 0-180, and gate B at 110: the way out, on the left.
// C  the under-room with the two faces, 300-620, at 0, a wall between it and the flag. Its one way leads round to the flag, and there every tile is whole again.
const key = (s) => s.at + '|' + [...s.gone].sort() + '|' + [...s.held].sort();
const drop = (s, t, face, to) => ({ at: to, gone: new Set([...s.gone, t]), held: new Set(face ? [...s.held, face] : s.held) });
export function moves(s) {
  const m = [], has = (t) => !s.gone.has(t);
  if (s.at === 'S') { if (has('T1')) m.push(['T1 on', drop(s, 'T1', null, 'D')], ['T1 back', drop(s, 'T1', null, 'S')]); if (s.gone.size) m.push(['the flag', { at: 'S', gone: new Set(), held: new Set() }]); }
  if (s.at === 'D') { if (has('T2')) m.push(['T2 on', drop(s, 'T2', 'A', 'C')], ['T2 back', drop(s, 'T2', 'A', 'D')]); if (s.held.has('A')) m.push(['gate A', { ...s, at: 'R' }]); if (has('T3')) m.push(['T3 on', drop(s, 'T3', null, 'W')], ['T3 back', drop(s, 'T3', null, 'D')]); m.push(['down', { ...s, at: 'S' }]); }
  if (s.at === 'R') { if (has('T4')) m.push(['T4 on', drop(s, 'T4', 'B', 'C')], ['T4 back', drop(s, 'T4', 'B', 'R')]); m.push(['out of A', { ...s, at: 'D' }]); }
  if (s.at === 'W') { if (s.held.has('B')) m.push(['OUT', { ...s, at: 'OUT' }]); m.push(['down', { ...s, at: 'D' }]); }
  if (s.at === 'C') m.push(['round to the flag', { at: 'S', gone: new Set(), held: new Set() }]);
  return m;
}
const start = { at: 'S', gone: new Set(), held: new Set() };
const seen = new Map([[key(start), start]]), q = [start]; while (q.length) for (const [, n] of moves(q.pop())) if (!seen.has(key(n))) { seen.set(key(n), n); q.push(n); }
const reach = (s, ok) => { const v = new Set([key(s)]), w = [s]; while (w.length) { const c = w.pop(); if (ok(c)) return true; if (c.at === 'OUT') continue; for (const [, n] of moves(c)) if (!v.has(key(n))) { v.add(key(n)); w.push(n); } } return false; };
const all = [...seen.values()];
console.log('states', all.length, '| from which he can still win:', all.filter((s) => reach(s, (c) => c.at === 'OUT')).length, '| from which he can get back to the flag:', all.filter((s) => s.at === 'OUT' || reach(s, (c) => c.at === 'S')).length);
// without going back to the flag: every way through
const wins = []; let tries = 0; (function go(s, path) { if (s.at === 'OUT') { wins.push(path.join(', ')); return; } if (s.at === 'C' || path.at(-1) === 'the flag') { tries++; return; } if (path.length > 9 || new Set(path).size < path.length - 1) return; for (const [n, t] of moves(s)) if (key(t) !== key(s)) go(t, [...path, n]); })(start, []);
console.log('ways that win in one go:', wins.length, '| ways that end at the flag again:', tries); for (const w of wins) console.log('  ', w);
// habits: always on; always back; a coin
const play = (pick) => { let s = start; for (let i = 0; i < 40; i++) { if (s.at === 'OUT') return i; if (s.at === 'C') return -1; const m = moves(s); if (m[0]?.[0] === 'the flag') return -1; s = pick(m, s); } return -1; };
const pref = (word) => (m) => (m.find(([n]) => n === 'OUT') ?? m.find(([n]) => n.endsWith(word)) ?? m.find(([n]) => n.startsWith('gate')) ?? m.at(-1))[1];
console.log('always ON:', play(pref('on')) < 0 ? 'back at the flag' : 'out', '| always BACK:', play(pref('back')) < 0 ? 'back at the flag' : 'out');
let r = 12345; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647; let ok = 0; const N = 20000; for (let i = 0; i < N; i++) if (play((m) => m[Math.floor(rnd() * m.length)][1]) >= 0) ok++;
console.log('a coin at every choice gets out', (100 * ok / N).toFixed(1), 'in 100');
