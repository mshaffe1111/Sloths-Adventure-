import { mk } from './me.mjs'; const [,, port, name, secs, careful] = process.argv, h = mk(Number(port)); 
const Q = `((t)=>[t.beasts.map(b=>[b.mode,Math.round(b.x),b.up,b.d,+b.t.toFixed(1),b.hits]),t.hollows.map(q=>[q.up,q.end,q.x,q.full,+q.eye.toFixed(1)]),t.night,t.him.bed,t.r.boughs.map(b=>[b.up,t.r.x+b.x0,t.r.x+b.x1]),t.r.floor,!!t.r.light,t.r.x,t.r.w])(e.pieces.find(z=>z.kind=='nightTree').tree)`;
const L = `e.pieces.find(z=>z.kind=='nightTree').log.map(q=>q.what)`; let s = await h.do('wait 1'); const T = s.t; let off = 0, beds = -1, nap = 0; const ago = () => (s.t - T).toFixed(1);
const run = async (d) => { if (d === off) return; if (off) await h.do('up a'); if (d) await h.do(`down a .22 .8; move a ${38 * d} 0 17`); off = d; };
while (s.t - T < +secs) {
  s = await h.do('wait 34'); if (s.over) { console.log('over'); break; }
  const [B, H, night, bed, bo, floor, light, tx, tw] = await h.read(Q); const Y = (u) => floor - 155 * u, me = Math.round((floor - s.y) / 155), n = H.filter((q) => q[3] !== null).length;
  if (process.env.STOPN && n >= +process.env.STOPN) { await run(0); console.log(ago(), 'stop at', n); break; }
  if (n !== beds) { beds = n; console.log(ago(), 'night', night, 'in bed', n, 'up:', B.filter((b) => b[0] !== 'bed').map((b) => b.join('/')).join(' ')); await h.pic(`${name}-n${night}-bed${n}`); }
  if (B.every((b) => b[0] === 'bed')) { await run(0); if (++nap > 70) { await h.pic(`${name}-all`); console.log(ago(), 'all in bed'); await h.do('wait 5000'); await h.pic(`${name}-his`); break; } continue; } nap = 0;
  if (!s.ground) continue;
  const boughs = (u) => u === 0 ? [[0, tx + 20, tx + tw - 20]] : bo.filter((b) => b[0] === u); const mine = boughs(me).find((b) => s.x >= b[1] - 14 && s.x <= b[2] + 14) ?? boughs(me)[0];
  const go = async (u, x) => { // one move toward storey u, place x
    if (me === u) { const t = boughs(u).find((b) => x >= b[1] - 20 && x <= b[2] + 20); if (t && (t[1] === mine[1] || u === 0)) { await run(Math.abs(x - s.x) < 9 ? 0 : Math.sign(x - s.x)); return Math.abs(x - s.x) < 9; } if (t) { const end = x > s.x ? mine[2] - 12 : mine[1] + 12; if (Math.abs(s.x - end) > 14) { await run(Math.sign(end - s.x)); return false; } await run(0); s = await h.hop(x > s.x ? t[1] + 26 : t[2] - 26, Y(u)); } return false; }
    if (me > u) { const e = [mine[1] > tx + 5 ? mine[1] - 30 : null, mine[2] < tx + tw - 5 ? mine[2] + 30 : null].filter((q) => q !== null).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x))[0]; await run(Math.sign(e - s.x)); return false; }
    const ups = boughs(me + 1).map((t) => { const l = t[1] - 34, r = t[2] + 34; return [l, r].filter((q) => q > mine[1] - 4 && q < mine[2] + 4).map((q) => ({ from: q, to: q === l ? t[1] + 24 : t[2] - 24 })); }).flat().sort((a, b) => Math.abs(a.from - s.x) - Math.abs(b.from - s.x));
    if (!ups.length) { await run(Math.sign(tx + tw / 2 - s.x) || 1); return false; }
    if (Math.abs(ups[0].from - s.x) > 10) { await run(Math.sign(ups[0].from - s.x)); return false; } await run(0); s = await h.hop(ups[0].to, Y(me + 1), true); return false; };
  const over = B.filter((b) => b[0] === 'over' && b[2] >= 0).sort((a, b) => b[4] - a[4])[0];
  if (over && over[4] > 0.6) { const [, x, u] = over, open = H.filter((q) => q[0] === u && q[3] === null).sort((a, b) => Math.abs(a[2] - x) - Math.abs(b[2] - x))[0], d = open ? open[1] : (x < tx + tw / 2 ? 1 : -1);
    if (me === u && (s.x - x) * -d > 20) { await run(d); continue; } const st = x - d * 46; if (me === u && Math.abs(st - s.x) < 14) { await run(d); continue; }
    if (me === u && (x - s.x) * d < 0 && Math.abs(s.x - x) < 120) { await run(0); s = await h.hop(x - d * 60, Y(u)); continue; } await go(u, st); continue; }
  const shut = (b) => careful !== 'no' && light && H.some((q) => q[0] === b[2] && q[3] !== null && Math.abs(q[2] - b[1]) < 150);
  const t = B.filter((b) => b[0] === 'stroll' && b[2] > 0 && !shut(b)).sort((a, b) => Math.abs(a[2] - 1 - me) * 200 + Math.abs(a[1] - s.x) - Math.abs(b[2] - 1 - me) * 200 - Math.abs(b[1] - s.x))[0];
  if (!t) { await run(0); continue; }
  const aim = Math.max(tx + 30, Math.min(tx + tw - 30, t[1] + t[3] * 14)); if (me === t[2] - 1 && Math.abs(aim - s.x) < 22) { await run(0); await h.pic(`${name}-bump`); await h.do('down b .78 .8; move b 0 -56 34; wait 260; up b'); await h.do('until 900 p.grounded'); continue; } await go(t[2] - 1, aim);
}
await run(0).catch(() => {}); const l = await h.read(L), c = {}; for (const q of l) c[q] = (c[q] || 0) + 1; console.log(ago(), JSON.stringify(c));
