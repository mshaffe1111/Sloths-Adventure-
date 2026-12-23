// 7-5's hard hall as a paper model: 560 wide, floors 0 (bottom) to 3, 200 apart. x px, h px up. No engine.
export const K = { run: 285, climb: 170, walk: 110, sclimb: 90, lag: 0.7, breath: 2, open: 2.5, hold: 6, up: 1.5, hole: 45, reach: 75, catch: 34, dt: 0.05 };
export const HALL = {
  ladders: [[0, 40], [0, 440], [1, 140], [1, 520], [2, 40], [2, 420]], // [from floor, x]
  faces: [[1, 290], [2, 300]], // [floor, x]
  pieces: [[0, 530], [3, 530]], // lying; one more is under a hat
  sentries: [[1, 480], [2, 80], [3, 200]], hat: 1, start: [0, 60],
};
export function make(H = HALL, k = K) {
  return { t: 0, H, k, p: { x: H.start[0 + 1], h: H.start[0] * 200, on: -1 }, s: H.sentries.map(([f, x]) => ({ x, h: f * 200, on: -1, sunk: 0, rest: 0, face: -1 })), f: H.faces.map(() => ({ c: -1 })), got: H.pieces.map(() => false), hats: H.sentries.map(() => false), past: [], dead: false, sinks: 0, crossed: 0 };
}
export const clone = (w) => ({ ...w, p: { ...w.p }, s: w.s.map((q) => ({ ...q })), f: w.f.map((q) => ({ ...q })), got: [...w.got], hats: [...w.hats], past: w.past.slice(-20) });
const fl = (h) => Math.round(h / 200);
/** one step toward (floor, x) by the ladders; returns true when there */
function toward(w, q, tf, tx, v, c, dt) {
  const H = w.H;
  if (q.on >= 0) { const [a, lx] = H.ladders[q.on], goal = q.dir > 0 ? (a + 1) * 200 : a * 200; q.x = lx; q.h += Math.sign(goal - q.h) * Math.min(Math.abs(goal - q.h), c * dt); if (Math.abs(q.h - goal) < 0.01) q.on = -1; return false; }
  const f = fl(q.h);
  if (f === tf) { const d = tx - q.x; q.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); return Math.abs(tx - q.x) < 1; }
  const up = tf > f, opts = H.ladders.map((l, i) => [l, i]).filter(([l]) => l[0] === (up ? f : f - 1)).sort((a, b) => Math.abs(a[0][1] - q.x) + Math.abs(a[0][1] - tx) - Math.abs(b[0][1] - q.x) - Math.abs(b[0][1] - tx) || a[1] - b[1]);
  const [l, i] = opts[0], d = l[1] - q.x;
  if (Math.abs(d) < 1) { q.on = i; q.dir = up ? 1 : -1; } else q.x += Math.sign(d) * Math.min(Math.abs(d), v * dt);
  return false;
}
export function step(w, goal) {
  const { k, H } = w, dt = k.dt; w.t += dt; let there = true;
  const fx = w.p.x, ff = fl(w.p.h);
  if (goal) there = toward(w, w.p, goal[0], goal[1], k.run, k.climb, dt);
  // an open, empty hole under him: he drops in and hops out (0.5 s lost)
  w.past.push([w.p.h, w.p.x]); const seen = w.past[Math.max(0, w.past.length - 1 - Math.round(k.lag / dt))];
  w.f.forEach((f, i) => { if (f.c < 0) return; f.c += dt; const on = w.s.findIndex((q) => q.face === i); if (on < 0 && f.c > k.breath + k.open) f.c = -1; if (on >= 0) { const q = w.s[on]; q.sunk += dt; if (q.sunk > k.hold) { q.sunk = 0; q.face = -1; q.rest = k.up; f.c = -1; } } });
  w.s.forEach((q, j) => {
    if (q.face >= 0) return; if (q.rest > 0) { q.rest -= dt; return; }
    toward(w, q, fl(seen[0]), seen[1], k.walk, k.sclimb, dt);
    if (q.on < 0) w.f.forEach((f, i) => { const [a, x] = H.faces[i]; if (f.c > k.breath && fl(q.h) === a && Math.abs(q.x - x) < 12 && !w.s.some((r) => r.face === i)) { q.face = i; q.x = x; w.sinks++; } });
  });
  for (const [j, q] of w.s.entries()) {
    const near = Math.abs(q.x - w.p.x) < k.catch && Math.abs(q.h - w.p.h) < 60;
    if (q.face >= 0) { if (near) { w.hats[j] = true; if ((fx - q.x) * (w.p.x - q.x) <= 0 && fx !== w.p.x) w.crossed++; } continue; }
    if (q.rest <= 0 && near) w.dead = true;
  }
  H.pieces.forEach(([a, x], i) => { if (w.p.on < 0 && fl(w.p.h) === a && Math.abs(w.p.x - x) < 24) w.got[i] = true; });
  return there;
}
export const canKnock = (w, i) => w.p.on < 0 && fl(w.p.h) === w.H.faces[i][0] && Math.abs(w.p.x - w.H.faces[i][1]) <= w.k.reach && Math.abs(w.p.x - w.H.faces[i][1]) > 40 && w.f[i].c < 0;
export const won = (w) => (w.H.need ?? w.hats.map((_, i) => i)).every((i) => w.hats[i]) && w.got.every(Boolean);
/** the macro moves of a player who thinks: go to a place, wait half a second, knock */
export function moves(w) {
  const { H } = w, m = []; H.pieces.forEach(([a, x], i) => { if (!w.got[i]) m.push(['go', a, x]); });
  H.faces.forEach(([a, x], i) => { m.push(['go', a, x - 65], ['go', a, x + 65]); if (canKnock(w, i)) m.push(['knock', i]); });
  H.ladders.forEach(([a, x]) => m.push(['go', a, x], ['go', a + 1, x])); m.push(['wait']); return m;
}
export function act(w, m) {
  w = clone(w);
  if (m[0] === 'knock') { w.f[m[1]].c = 0; return w; }
  if (m[0] === 'wait') { for (let i = 0; i < 0.5 / w.k.dt && !w.dead; i++) step(w, null); return w; }
  for (let i = 0; i < 8 / w.k.dt && !w.dead; i++) if (step(w, [m[1], m[2]])) break; return w;
}
export function plan(H, k, width = 60, tMax = 60, rnd = Math.random) {
  // by the clock: every half second keeps its best few
  const B = Array.from({ length: tMax * 2 + 2 }, () => []); B[0].push({ w: make(H, k), path: [] }); const wins = [], seen = new Set();
  for (let b = 0; b <= tMax * 2; b++) {
    B[b].sort((p, q) => score(q.w, rnd) - score(p.w, rnd));
    const own = B[b].splice(0, width);
    for (const n of own) for (const m of moves(n.w)) {
      const w = act(n.w, m); if (w.dead) continue; w.sc = undefined;
      const key = [Math.round(w.t * 2), Math.round(w.p.x / 40), Math.round(w.p.h / 60), ...w.s.map((q) => `${Math.round(q.x / 50)},${Math.round(q.h / 70)},${q.face >= 0 ? 's' : q.rest > 0 ? 'r' : '-'}`), ...w.f.map((f) => Math.round(f.c)), ...w.got, ...w.hats].join('|');
      if (seen.has(key)) continue; seen.add(key);
      const q = { w, path: [...n.path, [+w.t.toFixed(1), ...m]] };
      if (won(w)) { wins.push(q); if (wins.length > 12) return wins.sort((a, c) => a.w.t - c.w.t); continue; }
      const to = Math.max(m[0] === 'knock' ? b : b + 1, Math.floor(w.t * 2)); if (to < B.length) { if (to === b) own.push(q); else B[to].push(q); }
    }
    B[b] = [];
  }
  return wins.sort((a, c) => a.w.t - c.w.t);
}
const score = (w, rnd) => { if (w.sc === undefined) w.sc = w.got.filter(Boolean).length * 10 + w.hats.filter(Boolean).length * 25 + (w.s.some((q, j) => q.face >= 0 && !w.hats[j]) ? 9 : 0) + (w.f.some((f) => f.c >= 0) ? 3 : 0) + rnd() * 10; return w.sc; };
/** a player who only runs: always to the nearest thing left, never knocks, turns when a sentry is within `see` */
export function runner(H, k, see = 0) {
  const w = make(H, k); while (!w.dead && !won(w) && w.t < 90) { const left = H.pieces.filter((_, i) => !w.got[i]); const g = left.sort((a, b) => Math.abs(a[0] * 200 - w.p.h) + Math.abs(a[1] - w.p.x) - Math.abs(b[0] * 200 - w.p.h) - Math.abs(b[1] - w.p.x))[0] ?? [w.s[0].x > 280 ? 0 : 3, 280]; step(w, g); } return w;
}
