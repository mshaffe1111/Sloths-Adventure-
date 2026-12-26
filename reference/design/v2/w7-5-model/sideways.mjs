// THE LEAD'S WORRY (12-23): held sideways only two floors show. How often does somebody catch him who came from out of the picture, and how long had he been in it?
// The picture held sideways: all 560 wide, `see` px up and down from his feet-and-a-half. His play here is a careless one: he goes, he waits, he knocks, at random, and never looks.
import { K, make, step, moves, won, canKnock } from './hall.mjs';
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, E = { ...K, breath: 2.5, walk: 88, hold: 8 };
const H = { ladders: [[0, 40], [0, 400], [1, 160], [1, 400], [2, 160], [2, 400]], faces: [[1, 280], [3, 280]], pieces: [[3, 530]], sentries: [[1, 470], [2, 90], [3, 470]], need: [0, 2], start: [0, 40] };
for (const [nm, k] of [['Normal', K], ['Easy', E]]) for (const [name, view] of [['the view holds him in the middle', () => [260, 200]], ['the view leans the way he climbs', (w) => (w.p.on < 0 ? [260, 200] : w.p.dir > 0 ? [400, 60] : [60, 400])]]) {
  const T = []; let climb = 0;
  for (let n = 0; n < 4000; n++) { const w = make(H, k), seen = H.sentries.map((q) => (q[0] * 200 < 260 ? 9 : 0)); let m = null, left = 0;
    for (let i = 0; i < 90 / k.dt && !w.dead && !won(w); i++) {
      if (left <= 0) { const ms = moves(w); m = ms[Math.floor(rnd() * ms.length)]; left = m[0] === 'wait' ? 0.5 : 3; if (m[0] === 'knock') { if (canKnock(w, m[1])) w.f[m[1]].c = 0; left = 0; continue; } }
      left -= k.dt; if (step(w, m[0] === 'go' ? [m[1], m[2]] : null) && m[0] === 'go') left = 0;
      const [up, down] = view(w); w.s.forEach((q, j) => { const d = q.h - w.p.h; seen[j] = d < up && d > -down ? seen[j] + k.dt : 0; });
    }
    if (w.dead) { const j = w.s.map((q, i) => [Math.abs(q.x - w.p.x) + Math.abs(q.h - w.p.h) + (q.face >= 0 || q.rest > 0 ? 999 : 0), i]).sort((a, b) => a[0] - b[0])[0][1]; T.push(seen[j]); if (w.p.on >= 0) climb++; }
  }
  T.sort((a, b) => a - b); const under = (x) => T.filter((t) => t < x).length;
  console.log(`${nm}, ${name}: caught ${T.length} times; the one who caught him had been in the picture under 0.5 s: ${under(0.5)}, under 1 s: ${under(1)}, under 1.5 s: ${under(1.5)}; shortest ${T[0].toFixed(2)} s; ${climb} of them on a ladder`);
}
