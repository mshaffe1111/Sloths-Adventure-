// node run.mjs <port> <react ms> <name> '[platform ids]': my thumb takes them in turn; a miss, it looks where it is and goes on from there
import { mk } from './me.mjs';
const port = Number(process.argv[2]), react = Number(process.argv[3]), name = process.argv[4], path = JSON.parse(process.argv[5]), h = mk(port);
const P = async () => (await h.near(1300, 900)).map((q) => { const [id, a, b, y] = q.split('|').map(Number); return { id, a, b, y, c: (a + b) / 2 }; });
const under = (all, s) => all.find((z) => s.x > z.a - 12 && s.x < z.b + 12 && Math.abs(z.y - s.y) < 7);
let hung = 0, s = await h.do('wait 1'), i = 0, miss = 0; const t0 = s.t;
while (i < path.length && miss < Number(process.env.M ?? 2)) {
  const all = await P(), q = all.find((z) => z.id === path[i]), on = under(all, s);
  if (!q) { miss++; console.log((s.t - t0).toFixed(1), 'GONE', path[i], 'he is at', s.x, s.y); await h.pic(`${name}-gone${path[i]}`); s = await h.do('wait 300; until 3000 p.grounded'); const o = under(await P(), s); i = o ? path.indexOf(o.id) + 1 : 0; continue; }
  const tx = q.b - q.a > 130 ? (s.x < q.a ? q.a + 45 : s.x > q.b ? q.b - 45 : q.c) : q.c;
  if (on && on.b - on.a > 130) s = await h.walk(tx > s.x ? Math.min(on.b - 22, tx) : Math.max(on.a + 22, tx));
  await h.do(`wait ${react}`); await h.pic(`${name}-${path[i]}`); s = await h.hop(tx, q.y);
  if (Math.abs(s.y - q.y) < 9 && s.x > q.a - 14 && s.x < q.b + 14) { console.log((s.t - t0).toFixed(1), 'on', q.id, s.x, s.y); i++; continue; }
  if (!s.ground) { const vine = await h.read('!!p.climbing||!!p.swinging||p.vineId!=null'); if (vine || Math.abs(s.vy) < 1) { console.log((s.t - t0).toFixed(1), 'HOLDS THE VINE at', s.x, s.y); await h.pic(`${name}-vine`); s = await h.do('wait 900'); if (++hung < 6) continue; } }
  miss++; console.log((s.t - t0).toFixed(1), 'MISSED', q.id, 'at', s.x, s.y); s = await h.do('until 3000 p.grounded; wait 60'); const o = under(await P(), s); i = o ? path.indexOf(o.id) + 1 : 0; console.log('     back at', s.x, s.y, 'on', o?.id);
}
await h.pic(`${name}-end`); console.log('around', (await h.near(1000, 1000)).join(' '));
