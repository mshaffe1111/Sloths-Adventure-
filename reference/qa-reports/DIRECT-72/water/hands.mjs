// practice hands on the gray page (DIRECT-52): node hands.mjs [n climbs] [query]
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const here = path.dirname(fileURLToPath(import.meta.url));
const n = +(process.argv[2] ?? 40), q = process.argv[3] ?? ''; const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`file://${here}/index.html?${q}`); await p.waitForTimeout(300);
const run = (hand, n) => p.evaluate(({ hand, n }) => { const W = window.__wall; W.stop = 1; const dt = 1 / 60, R = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  for (let c = 0; c < n; c++) { W.reset(); const cost = []; let still = 0, maxStill = 0, react = hand.react, goal = null, side = null, sideK = -1, noseSeen = 0, held = null, t0 = 0, wait = 0, waits = [], lastFlick = -9, fails = {}, up = 0;
    const newGoal = () => { const P = W.P, k = P.on ? P.on.at !== undefined ? W.PL[P.on.at].k : P.on.k : P.k;
      const st = W.ST[k], N = W.NS.find((v) => v.k === k), base = P.y;
      if (sideK !== k || !P.on) { if (!P.on) { sideK = k; const f = fails[k] || 0; side = rnd() < (hand.right - f * (hand.learn || 0)) ? 'R' : 'L'; if (!st.L.length && !st.B) side = 'R'; } }
      // a nose: on it, he waits for it. With stones over it: the stone he has to ask first, if he has understood
      const ask = N && st.R.length && (fails[k] || hand.sees) && (() => { const f = W.FIRST[k], s = W.T[f % 3]; return s.at === f && s.m === 'out' && s.t < 0; })();
      if (N && side === 'R' && P.on === N && !ask) return { sneezed: 1, x: N.x, y: N.y };
      if (N && side === 'R' && base > N.y - 40) { const f = W.FIRST[k], s = W.T[f % 3]; if (st.R.length && (fails[k] || hand.sees) && s.at === f && s.m === 'out' && s.t < 0) return { ...W.PL[f], i: f }; return { nose: 1, x: N.x, y: N.y }; }
      const list = side === 'R' ? W.PL.map((q, i) => ({ ...q, i })).filter((q) => q.k === k) : W.PLAIN.filter((q) => q.k === k).map((q) => ({ x: q.x, y: q.y }));
      // the heavy beams: to the free end of the next one, up beside it, and on
      const peg = side === 'L' && W.PLAIN.filter((q) => q.k === k && q.peg && q.y < base - 5).sort((a, b) => b.y - a.y)[0], over = side === 'L' && W.PLAIN.filter((q) => q.k === k && q.b && q.y < base - 5).sort((a, b) => b.y - a.y)[0]; if (peg && (!over || peg.y > over.y)) return { near: 1, x: peg.x, y: peg.y };
      const beam = side === 'L' && W.PLAIN.filter((q) => q.k === k && q.b && q.y < base - 5).sort((a, b) => b.y - a.y)[0]; if (beam) { const rt = beam.x0 - W.lo(k) < 30; return { beam, x: rt ? beam.x1 + 34 : beam.x0 - 34, y: beam.y, on: rt ? beam.x1 - 12 : beam.x0 + 12 }; }
      if (side === 'L' && W.PLAIN.some((q) => q.k === k && q.b)) return { floor: 1, beam: { y: W.Y[k + 1] }, x: -62, y: W.Y[k + 1], on: -66 };
      // (`greedy`: up the plain side he takes the highest ledge a hop, or a double, can reach, as a person would, and the floor when it is near)
      let nx = list.filter((q) => q.y < base - 5).sort((a, b) => b.y - a.y)[0];
      if (hand.greedy && side === 'L') { const top = W.Y[k + 1]; if (base - top <= hand.greedy) nx = null; else nx = list.filter((q) => q.y < base - 5 && base - q.y <= hand.greedy && Math.abs(q.x - P.x) < 150).sort((a, b) => a.y - b.y)[0] ?? nx; }
      return nx ?? { floor: 1, x: Math.max(60, Math.min(360, P.x + (P.x > 210 ? -40 : 40))), y: W.Y[k + 1] }; };
    let frames = 0; for (; frames < 60 * 600 && !W.won; frames++) { const P = W.P; W.I.dx = 0;
      if (!P.air) { if (!goal) { goal = newGoal(); react = Math.max(.06, hand.react + g() * hand.spread + (rnd() < hand.gape ? hand.gapeS : 0)); if (goal.sneezed) { react = noseSeen >= hand.nose ? 9 : hand.react + .3; noseSeen++; } }
        react -= dt; still += dt; maxStill = Math.max(maxStill, still);
        if (react <= 0) { let go = true;
          if (goal.i !== undefined) { const s = W.T[goal.i % 3], me = P.on && P.on.at !== undefined ? W.BREATH - P.on.t : P.on && P.on.c ? W.CRACK - P.on.t : 99;   // is it out, or will it be as he comes down?
            if (hand.looks && !(s.m === 'out' && s.at === goal.i && (s.t < 0 || W.BREATH - s.t > .7))) { const soon = s.m === 'in' && s.to === goal.i ? s.w : 9; go = soon < .3 || me < .12 + hand.late; wait += dt; } }
          const dx = goal.x - P.x, far = Math.abs(dx);
          if (go) { if (far > (goal.near ? 12 : goal.beam ? 30 : P.on ? 175 : 135)) W.I.dx = Math.sign(dx); else { W.flick(); lastFlick = W.t; still = 0; if (wait) { waits.push(+wait.toFixed(2)); wait = 0; } P.aim = goal.x + g() * hand.off * (goal.beam || goal.near ? .3 : 1); P.goalY = goal.y; P.beam = goal.beam ? goal : null; } } } }
      else { still = 0; if (P.sn) { const f = W.ST[P.k].R.length ? W.PL[W.FIRST[P.k] + 3] : { x: P.x, y: W.Y[P.k + 1] }; P.aim = f.x + (P.sna ??= g() * hand.off); P.goalY = f.y; } else P.sna = undefined; if (P.beam && P.y < P.beam.y - 2) { P.aim = P.beam.on; } const y = P.goalY ?? P.y, dx = (P.aim ?? P.x) - P.x, brake = P.vx * P.vx / (2 * 1300); if (Math.abs(dx) > 5 && (Math.sign(dx) !== Math.sign(P.vx) || Math.abs(dx) > brake)) W.I.dx = Math.sign(dx);
        // too low for it: the second hop
        if (!P.two && P.vy > -60 && P.y > y + 4 && P.goalY !== undefined && P.y - y < 180 && W.t - lastFlick > .15 && !P.slip) { W.flick(); }
        if (P.slip && hand.save && !P.two && P.vy > 120) { W.flick(); } goal = null; }
      const L = W.log.length; W.step(dt); if (W.P.air === 0 && goal && W.P.on === null && L !== W.log.length) goal = null;
      for (const e of W.log.slice(L)) if (e[1] === 'sneeze' && e[2]) up = 1; else if (e[1] === 'nose' && up) { up = 0; fails[W.P.k] = (fails[W.P.k] || 0) + 1; } else if (['up', 'tread'].includes(e[1])) up = 0; else if (e[1] === 'fell') fails[W.P.k] = (fails[W.P.k] || 0) + 1; }
    const log = W.log, cnt = (e) => log.filter((v) => v[1] === e).length, ups = []; let prev = 0; for (let k = 1; k <= W.ST.length; k++) { const u = log.find((v) => (v[1] === 'up' || v[1] === 'top') && v[2] === k); if (u) { ups.push(+(u[0] - prev).toFixed(1)); prev = u[0]; } else ups.push(null); }
    R.push({ done: !!W.won, t: +W.t.toFixed(1), fell: cnt('fell') + cnt('floor'), dropped: cnt('dropped') + cnt('gave'), where: log.filter((v) => v[1] === 'fell').map((v) => v[2]), pet: cnt('petal'), still: +maxStill.toFixed(1), ups, waits, tail: W.won ? '' : JSON.stringify([W.P.k, Math.round(W.P.x), Math.round(W.P.y - W.Y[W.P.k]), side, goal, W.T.map((s) => [s.at - W.FIRST[W.P.k], s.m, +s.t.toFixed(1)]), W.log.slice(-4), Object.fromEntries(Object.entries(W.P).filter((v) => typeof v[1] === 'number').map(([a, v]) => [a, Number.isFinite(v) ? +v.toFixed(2) : String(v)])), String(react), W.t]), noses: cnt('sneeze') }); }
  return R; }, { hand, n });
const H = { 'sure, right': { react: .1, spread: .05, off: 6, right: 1, looks: 1, late: 0, gape: 0, gapeS: 0, nose: 0, save: 1, sees: 1 }, 'sure, left': { react: .1, spread: .05, off: 6, right: 0, looks: 1, late: 0, gape: 0, gapeS: 0, nose: 0 },
  'greedy, left, hops': { react: .1, spread: .05, off: 6, right: 0, looks: 1, late: 0, gape: 0, gapeS: 0, nose: 0, sees: 1, greedy: 98 }, 'greedy, left, doubles': { react: .1, spread: .05, off: 6, right: 0, looks: 1, late: 0, gape: 0, gapeS: 0, nose: 0, sees: 1, greedy: 172 }, 'greedy child, left': { react: .45, spread: .25, off: 20, right: 0, looks: 1, late: .15, gape: .1, gapeS: 1, nose: 1, greedy: 98 },
  ordinary: { react: .28, spread: .15, off: 14, right: .7, learn: .2, looks: 1, late: .1, gape: .04, gapeS: .8, nose: 1, save: 1, sees: 1 }, 'child, knows it': { react: .45, spread: .25, off: 20, right: .7, learn: .2, looks: 1, late: .15, gape: .1, gapeS: 1, nose: 1 },
  'child, first time': { react: .6, spread: .35, off: 26, right: .6, learn: .15, looks: 0, late: .2, gape: .2, gapeS: 1.5, nose: 2 } };
const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1), med = (a) => [...a].sort((p, q) => p - q)[a.length >> 1];
for (const only of (process.argv[4] ?? '').split(',')) for (const [k, h0] of Object.entries(H)) { if (process.env.ONLY ? !k.includes(process.env.ONLY) : k.startsWith('greedy')) continue; const h = only === 'R' ? { ...h0, right: 1, learn: 0 } : only === 'L' ? { ...h0, right: 0 } : h0; if (only && !process.env.SURE && k.startsWith('sure')) continue;
  const r = await run(h, n), w = r.flatMap((v) => v.waits), ns = r[0].ups.length, fw = Array.from({ length: ns }, (_, i) => mean(r.map((v) => v.where.filter((q) => q === i).length)));
  for (const v of r.filter((v) => v.tail).slice(0, 2)) if (process.env.TAIL) console.log('   STUCK', v.tail);
  console.log(`${(only + ' ' + k).padEnd(20)} up ${r.filter((v) => v.done).length}/${n}  ${med(r.map((v) => v.t))} s (${Math.min(...r.map((v) => v.t))}-${Math.max(...r.map((v) => v.t))})  falls ${mean(r.map((v) => v.fell)).toFixed(1)}  went under him ${mean(r.map((v) => v.dropped)).toFixed(1)}  petals ${mean(r.map((v) => v.pet)).toFixed(1)}  longest still ${Math.max(...r.map((v) => v.still))}  waits ${(w.length / n).toFixed(1)} of ${w.length ? mean(w).toFixed(2) : 0} s (max ${w.length ? Math.max(...w) : 0})\n${' '.repeat(21)}s/storey ${fw.map((_, i) => med(r.map((v) => v.ups[i] ?? 99))).join(' ')}\n${' '.repeat(21)}falls    ${fw.map((v) => v.toFixed(1)).join(' ')}`); }
if (errs.length) console.log('ERRORS', errs.slice(0, 3)); await b.close();
