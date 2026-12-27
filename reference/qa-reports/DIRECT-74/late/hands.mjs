// practice hands on "it answers late" (DIRECT-52): node hands.mjs [n]
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const here = path.dirname(fileURLToPath(import.meta.url)), n = +(process.argv[2] ?? 30);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
// `react`: how long after he lands on a floor he has read the lamps of the next one, and leans. `times`: he knows the breath and leans so that it comes out right. `see`: he sees the bar this long ahead
const H = { sure: { react: .25, spread: .1, miss: 0, hop: .03, times: 1 }, ordinary: { react: .5, spread: .3, miss: .04, hop: .07 }, 'child, knows it': { react: .8, spread: .5, miss: .08, hop: .1 }, 'child, first time': { react: 1.2, spread: .8, miss: .15, hop: .14, now: .35 } };
for (const q of ['rule=next', 'rule=breath', 'rule=next&easy', 'rule=breath&easy']) { await p.goto(`file://${here}/index.html?${q}`); await p.waitForTimeout(250); const bars = await p.evaluate(() => __late.F.filter((f) => f.bar).length); console.log(q);
  for (const [name, h] of Object.entries(H)) { const r = await p.evaluate(({ h, n }) => { const W = __late; W.stop = 1; const dt = 1 / 60, out = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
      for (let c = 0; c < n; c++) { W.reset(); let k = -1, plan = null, hopAt = null; W.I.dx = 0;
        for (let i = 0; i < 60 * 300 && !W.won; i++) { const O = W.O, f = W.F[O.k], nx = W.F[O.k + 1]; W.I.dx = 0;
          if (O.k !== k) { k = O.k; hopAt = null; const w = nx?.w ?? 1, wrong = rnd() < h.miss; let at = W.t + Math.max(.1, h.react + g() * h.spread);
            // (a hand that knows the breath holds the lean back so that the head does not turn on this floor)
            if (h.times && W.RULE === 'breath') at = Math.max(at, W.t + (W.D / W.V + .28) - W.BREATH + .1);
            plan = { at, w: wrong ? -w : w }; if (h.now && rnd() < h.now && f) plan = { at, w: f.w, then: { at: at + 1, w } }; }   // (the first time he leans for the floor he is ON)
          if (plan && W.t >= plan.at) { W.I.dx = plan.w; if (W.t > plan.at + .15) plan = plan.then ?? null; }
          // it goes the wrong way: he sees it, and leans back
          if (!plan && f && !O.air && O.dir !== f.w && O.look !== f.w) plan = { at: W.t + h.react * .8, w: f.w, then: nx && nx.w !== f.w ? { at: W.t + h.react * .8 + W.BREATH, w: nx.w } : null };
          if (f?.bar && !O.met && !O.air) { const ahead = (W.X[O.k] + f.w * f.bar - O.x) * f.w, v = O.vx * f.w; if (v > 20 && ahead > 0) { hopAt ??= g() * h.hop; if (ahead / v < .33 + hopAt && !W.P.air) W.flick(); } }
          W.step(dt); }
        const L = W.log, cnt = (e) => L.filter((v) => v[1] === e).length; out.push({ done: !!W.won, t: W.t, wrong: cnt('wrong end'), turns: cnt('turns'), bar: cnt('bar'), over: cnt('over') }); } return out; }, { h, n });
    const m = (k) => (r.reduce((s, v) => s + v[k], 0) / n).toFixed(1), ts = r.map((v) => v.t).sort((a, c) => a - c); console.log(`  ${name.padEnd(18)} down ${r.filter((v) => v.done).length}/${n}  ${ts[n >> 1].toFixed(0)} s (${ts[0].toFixed(0)}-${ts.at(-1).toFixed(0)})  wrong ends ${m('wrong')} of 16  turned round on a floor ${m('turns')}  bars hit ${m('bar')} of ${bars}`); } }
if (errs.length) console.log('ERRORS', errs.slice(0, 3)); await b.close();
