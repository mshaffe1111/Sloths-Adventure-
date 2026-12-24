import { mk } from './me.mjs'; const [,, port, name, secs, careful] = process.argv, h = mk(Number(port)); 
const Q = `((t)=>[t.beasts.map(b=>[b.mode,Math.round(b.x),b.up,b.d,+b.t.toFixed(1),b.hits]),t.hollows.map(q=>[q.up,q.end,q.x,q.full,+q.eye.toFixed(1)]),t.night,t.him.bed,t.r.boughs.map(b=>[b.up,t.r.x+b.x0,t.r.x+b.x1]),t.r.floor,!!t.r.light,t.r.x,t.r.w])(e.pieces.find(z=>z.kind=='nightTree').tree)`;
const L = `e.pieces.find(z=>z.kind=='nightTree').log.map(q=>q.what)`; let s = await h.do('wait 1'); const T = s.t; let off = 0, beds = -1, nap = 0, LN = (await h.read(L)).length, lp = -9, pics = 0; const T0 = +(process.env.T0 ?? T), clock = () => (s.t - T0).toFixed(1); const ago = () => (s.t - T).toFixed(1);
const run = async (d) => { if (d === off) return; if (off) await h.do('up a'); if (d) await h.do(`down a .22 .8; move a ${38 * d} 0 17`); off = d; };
while (s.t - T < +secs) {
  s = await h.do('wait 34'); { const l = await h.read(L); for (const q of l.slice(LN)) console.log(clock(), q, s.x, s.y, 'pic', pics); LN = l.length; } if (process.env.FILM && s.t - lp > +process.env.FILM) { lp = s.t; pics++; await h.pic(`${name}-f`); } if (s.over) { console.log(clock(), 'over'); break; }
  const [B, H, night, bed, bo, floor, light, tx, tw] = await h.read(Q); const Y = (u) => floor - 155 * u, me = Math.round((floor - s.y) / 155), n = H.filter((q) => q[3] !== null).length;
  if (process.env.TILLC && B.length && (await h.read(L)).at(-1) === 'copies') { await run(0); console.log(clock(), 'copies: stop', JSON.stringify(B), JSON.stringify(H), JSON.stringify(bo)); break; }
  if (process.env.STOPN && n >= +process.env.STOPN) { await run(0); console.log(ago(), 'stop at', n); break; }
  if (n !== beds) { beds = n; console.log(ago(), 'night', night, 'in bed', n, 'up:', B.filter((b) => b[0] !== 'bed').map((b) => b.join('/')).join(' ')); await h.pic(`${name}-n${night}-bed${n}`); }
  if (B.every((b) => b[0] === 'bed')) { await run(0); if (!nap) console.log(clock(), 'ALL IN BED'); nap++; continue; } nap = 0;
  if (!s.ground) continue;
  const boughs = (u) => u === 0 ? [[0, tx + 20, tx + tw - 20]] : bo.filter((b) => b[0] === u); const mine = boughs(me).find((b) => s.x >= b[1] - 14 && s.x <= b[2] + 14) ?? boughs(me)[0];
  const go = async (u, x) => { // one move toward storey u, place x
    if (me === u) { const t = boughs(u).find((b) => x >= b[1] - 20 && x <= b[2] + 20); if (t && (t[1] === mine[1] || u === 0)) { await run(Math.abs(x - s.x) < 9 ? 0 : Math.sign(x - s.x)); return Math.abs(x - s.x) < 9; } if (t) { const end = x > s.x ? mine[2] - 12 : mine[1] + 12; if (Math.abs(s.x - end) > 14) { await run(Math.sign(end - s.x)); return false; } await run(0); s = await h.hop(x > s.x ? t[1] + 26 : t[2] - 26, Y(u)); } return false; }
    if (me > u) { const e = [mine[1] > tx + 5 ? mine[1] - 30 : null, mine[2] < tx + tw - 5 ? mine[2] + 30 : null].filter((q) => q !== null).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x))[0]; await run(Math.sign(e - s.x)); return false; }
    const ups = boughs(me + 1).map((t) => { const l = t[1] - 34, r = t[2] + 34; return [l, r].filter((q) => q > mine[1] - 4 && q < mine[2] + 4).map((q) => ({ from: q, to: q === l ? t[1] + 24 : t[2] - 24 })); }).flat().sort((a, b) => Math.abs(a.from - s.x) - Math.abs(b.from - s.x));
    if (!ups.length) { await run(Math.sign(tx + tw / 2 - s.x) || 1); return false; }
    if (Math.abs(ups[0].from - s.x) > 10) { await run(Math.sign(ups[0].from - s.x)); return false; } await run(0); s = await h.hop(ups[0].to, Y(me + 1), true); return false; };
  const lying = B.filter((b) => b[0] === 'over' && b[2] >= 0), over = lying.slice().sort((a, b) => b[4] - a[4])[0];
  if (over && over[4] > 0.5) { const u = over[2], b0 = boughs(u).find((b) => over[1] >= b[1] - 20 && over[1] <= b[2] + 20) ?? boughs(u)[0], cl = lying.filter((b) => b[2] === u && b[1] >= b0[1] - 20 && b[1] <= b0[2] + 20).map((b) => b[1]), lo = Math.min(...cl), hi = Math.max(...cl);
    const opt = [-1, 1].map((d) => { const st = d > 0 ? lo - 50 : hi + 50, ok = st > Math.max(b0[1] + 4, tx + 18) && st < Math.min(b0[2] - 4, tx + tw - 18), open = H.some((q) => q[0] === u && q[1] === d && q[3] === null && Math.abs(q[2] - (d > 0 ? b0[2] : b0[1])) < 40); const wall = d > 0 ? b0[2] > tx + tw - 25 : b0[1] < tx + 25; return { d, st, score: (ok ? 100 : 0) + (open ? 50 : wall ? -60 : 10) - Math.abs(st - s.x) / 40 }; }).sort((a, b) => b.score - a.score)[0];
    const { d, st } = opt; if (!process.env.OLD) {
    if (me === u && mine[1] === b0[1] && (d > 0 ? s.x < lo - 18 : s.x > hi + 18) && (d > 0 ? lo : hi) - s.x < 400) { await run(d); continue; }
    if (me === u && mine[1] === b0[1]) { await run(0); s = await h.hop(st, Y(u), true); continue; }
    if (me === u) { const e = st > s.x ? mine[2] - 14 : mine[1] + 14; if (Math.abs(e - s.x) > 12) { await run(Math.sign(e - s.x)); continue; } await run(0); s = await h.hop(st, Y(u), true, true); continue; }
    await go(u, st); continue; } }
  const shut = (b) => careful !== 'no' && light && H.some((q) => q[0] === b[2] && q[3] !== null && Math.abs(q[2] - b[1]) < 150);
  const t = B.filter((b) => b[0] === 'stroll' && b[2] > 0 && !shut(b)).sort((a, b) => Math.abs(a[2] - 1 - me) * 200 + Math.abs(a[1] - s.x) - Math.abs(b[2] - 1 - me) * 200 - Math.abs(b[1] - s.x))[0];
  if (!t) { await run(0); continue; }
  const aim = Math.max(tx + 30, Math.min(tx + tw - 30, t[1] + t[3] * 14)); if (me === t[2] - 1 && Math.abs(aim - s.x) < 22) { await run(0); await h.pic(`${name}-bump`); await h.do('down b .78 .8; move b 0 -56 34; wait 260; up b'); await h.do('until 900 p.grounded'); continue; } await go(t[2] - 1, aim);
}
await run(0).catch(() => {}); console.log('NEXT T0', T0, 'at', s.x, s.y, 'hp', s.hp); const l = await h.read(L), c = {}; for (const q of l) c[q] = (c[q] || 0) + 1; console.log(ago(), JSON.stringify(c));
