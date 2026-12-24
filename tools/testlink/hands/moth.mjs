// node moth.mjs <port> <name> <tries> <late ms> <jitter ms> [mash]
import { mk } from './me.mjs'; const [,, port, name, N, late, jit, mode] = process.argv; const h = mk(Number(port));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const M = `((q)=>((m)=>[m.x,m.y,m.mode,!!q.on,m.kicks,(m.row.buds||[]).map(b=>b.x),m.spent,m.row.x1,q.log.length])(q.moths[0]))(e.pieces.find(z=>z.kind=='moth'))`;
for (let n = 1; n <= +N; n++) {
  let s = await h.do('wait 1500'); const t0 = s.t; if (Math.abs(s.x - 590) > 6) s = await h.walk(590, 8);
  await h.do(`wait 300; down a .5 .75; move a 30 0 34; move a 0 -56 51; until 300 !p.grounded`);
  let off = 30, kickAt = null, got = 0, was = false, kicks = 0, out = '?', last = 0;
  for (let i = 0; i < 700; i++) {
    s = await h.do('wait 17'); const [mx, my, mm, on, k, buds, spent, x1] = await h.read(M);
     if (s.y > 1650) { out = `fell at ${s.x}, after ${got} grabs, ${kicks} kicks`; break; }
    if (s.ground && s.x > 1990) { out = `ACROSS: ${got} grabs, ${kicks} kicks, ${(s.t - t0).toFixed(1)} s`; break; }
    if (on && !was) { got++; last = s.t; if (name[0] !== 'q') await h.pic(`${name}-grab`); }
    was = on;
    if (on) {
      const next = buds.findIndex((b, q) => !spent[q] && b > mx - 45), lit = next >= 0 && Math.abs(buds[next] - mx) < 42;
      const go = mode === 'mash' ? s.t - last > 0.12 : buds.length ? lit : s.t - last > 0.5;
      const far = 2000 - mx < 230; // near the far bank he just goes
      if (kickAt === null && (go || (far && s.t - last > 0.15))) kickAt = s.t + (mode === 'mash' ? 0 : (Math.max(0, +late + (rnd() * 2 - 1) * +jit)) / 1000);
      if (kickAt !== null && s.t >= kickAt) { kickAt = null; kicks++; await h.do('up a; down a .5 .75; move a 30 0 17; move a 0 -56 34'); off = 30; if (name[0] !== 'q') await h.pic(`${name}-kick`); was = false; }
    } else { const aim = mx > 1900 && s.x > 1750 ? 2100 : mx, e = aim - s.x - s.vx * 0.12, want = Math.abs(e) < 14 ? 0 : Math.sign(e) * 30; if (want !== off) { await h.do(`move a ${want - off} 0 17`); off = want; } }
  }
  console.log(name, n, out);  await h.do('up a').catch(() => {}); if (out[0] === 'A' || out[0] === 'T') { await h.do('wait 300; click Play again').catch(()=>{}); }
}
