// node hands.mjs [plays]: practice hands climb both whole walls on the page's own rules (no touch, no picture). A costly fall is his own, never a shove; from floor 7 it costs a heart.
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const at = 'file://' + path.join(path.dirname(fileURLToPath(import.meta.url)), 'page/index.html');
const N = Number(process.argv[2] ?? 60), b = await chromium.launch(), p = await b.newPage();
const HANDS = { sure: { think: .12, aim: 6, two: [.18, .28], lean: [0, .1], look: 1 }, ordinary: { think: .3, aim: 14, two: [.16, .34], lean: [.05, .22], look: .8 }, child: { think: .55, aim: 26, two: [.12, .42], lean: [.05, .36], look: .4 },
  // (does not know the rules yet: stands and looks after every knock and every petal, never up, and does not see what opens its eyes under him)
  first: { think: .9, aim: 32, two: [.12, .45], lean: [.05, .4], look: 0, gape: [.4, 2.4] } };
for (const wall of (process.argv[3] ?? "12").split("").map(Number)) for (const easy of [0, 1]) for (const [name, H] of Object.entries(HANDS)) {
  await p.goto(`${at}?wall=${wall}${easy ? '&easy' : ''}`);
  const r = await p.evaluate(({ N, H, wall, seed0 }) => {
    const w = window.__wall; w.stop = 1; const dt = 1 / 60, W = 140, mid = (i) => i * W + 70, col = (a) => Math.max(0, Math.min(2, Math.floor(a / W))), res = [];
    for (let play = 0; play < N; play++) {
      let sd = seed0 + play * 7919; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), R = (a) => a[0] + rnd() * (a[1] - a[0]);
      w.reset(); const P = w.P, G = w.G; let still = 0, maxStill = 0, sum = 0, where = 0; const fl = Array(9).fill(0);
      const tick = (d = 0) => { w.I.dx = d; w.step(dt); fl[P.k] = (fl[P.k] ?? 0) + dt; if (!P.air && Math.abs(P.vx) < 8) { still += dt; if (still > 1) sum += dt; if (still > maxStill) { maxStill = still; where = P.k; } } else still = 0; };
      const wait = (s) => { for (let t = 0; t < s; t += dt) tick(); };
      const go = (x, tol = 10) => { wait(H.think * (.6 + rnd() * .8)); const to = x + (rnd() - .5) * 2 * H.aim, d = Math.sign(to - P.x), k = P.k; for (let t = 0; t < 2.2 && (to - P.x) * d > tol && P.k === k; t += dt) tick(d); wait(.05); };
      const oh = (k, i) => k >= 0 && G[k].st[i].o && !G[k].st[i].cork, ck = (k, i) => k >= 0 && G[k].st[i].cork, high = (k) => (G[k].h ?? 135) > 135;
      const up = (i, side) => { const k0 = P.k; w.flick(); const j2 = R(H.two), ln = R(H.lean); let two = 0; for (let t = 0; t < 2.4; t += dt) { if (!two && t >= j2) { w.flick(); two = 1; } tick(t > j2 + ln ? side : 0); if (!P.air && t > .25) break; } wait(.08); return P.k > k0; };
      const gape = () => { if (H.gape && rnd() < .5) wait(R(H.gape)); }, knock = () => { w.flick(); wait(.3); gape(); };
      let tries = 0;
      while (P.k < G.length && w.t < 240 && ++tries < 900) {
        const k = P.k; if (P.air) { tick(); continue; }
        const row = G[k], here = col(P.x);
        // the side a hole above is left by: away from the wall, away from a cork, and (if he looks up first) away from whoever is coming along that floor
        const side = (i) => { const c = [1, -1].filter((s) => i + s >= 0 && i + s < 3 && !ck(k, i + s) && !oh(k, i + s)); if (c.length < 2) return c[0] ?? 1; if (rnd() < H.look) { const q = w.B.find((q) => q.k === k && q.m === 'push') ?? w.B.find((q) => q.k === k); if (q) return q.d; } return rnd() < .5 ? 1 : -1; };
        if (!high(k)) {
          const can = [0, 1, 2].filter((i) => { if (oh(k - 1, i) || ck(k - 1, i)) return false; for (let j = Math.min(i, here); j <= Math.max(i, here); j++) if (j !== here && (oh(k - 1, j) || ck(k - 1, j))) return false; return true; }), faces = can.filter((i) => row.st[i].q === 'F');
          if (!faces.length) { wait(.05); continue; }
          // the stone he stands on is awake: off it (if he saw)
          const f = k ? G[k - 1].st[here] : null, off = f && f.t >= 0 && !faces.some((i) => oh(k, i) && i === here) ? can.find((i) => i !== here && G[k - 1].st[i].q !== 'F') : undefined;
          if (off !== undefined && f.t > .5 && rnd() < H.look * .5) { go(mid(off)); continue; }
          const ready = faces.find((i) => oh(k, i)), asked = faces.find((i) => row.st[i].t >= 0);
          if (ready !== undefined) { if (Math.abs(P.x - mid(ready)) > 38) { go(mid(ready)); continue; } up(ready, side(ready)); continue; }
          if (asked === undefined || (row.keen && faces.length > 1 && faces.filter((i) => row.st[i].t >= 0).length < 2 && rnd() < .9)) { const from = row.home?.[0] === 'R' ? 2 : 0, left = faces.filter((i) => row.st[i].t < 0); if (left.length) { const i = left.sort((a, c) => Math.abs(a - from) - Math.abs(c - from))[0]; go(mid(i)); if (P.k === k && !P.air) knock(); continue; } }
          const a = row.pet.find((q, n) => row.drop[n] && !row.got[n] && can.includes(col(q)) && !w.B.some((q2) => q2.k === k - 1 && q2.m === 'push' && (q2.x + q2.d * 92 - P.x) * (q - P.x) > 0)); if (a !== undefined) { go(a, 20); gape(); continue; }
          if (asked !== undefined) { if (Math.abs(P.x - mid(asked)) > 60) go(mid(asked)); else wait(.1); } continue;
        }
        // a high floor: a cork under a high face, or make one be wanted
        const hf = [0, 1, 2].filter((i) => row.st[i].q === 'F'), c = hf.find((i) => ck(k - 1, i));
        if (c !== undefined) {
          const onIt = P.y < -1 && Math.abs(P.x - mid(c)) < 64 && ck(k - 1, col(P.x)) && P.on;
          if (!onIt || !w.onCork()) { const s = P.x < mid(c) ? -1 : 1, foot = Math.max(20, Math.min(400, mid(c) + s * 100)); go(foot); w.flick(); for (let t = 0; t < .9; t += dt) { tick(Math.abs(P.x - mid(c)) > 12 ? -s : 0); if (!P.air && t > .2) break; } wait(.08); continue; }
          if (oh(k, c)) { up(c, side(c)); continue; } if (row.st[c].t < 0) knock(); else wait(.1); continue;
        }
        const pet = row.pet.find((q, n) => !row.got[n] && row.drop[n] && !oh(k - 1, col(q)));
        const hole = hf.find((i) => oh(k - 1, i)), make = hf.find((i) => k && G[k - 1].st[i].q === 'F' && !G[k - 1].st[i].o && G[k - 1].st[i].t < 0 && !w.B.some((q) => q.k === k - 1 && q.m === 'push'));
        if (hole === undefined && make !== undefined) { const h = here, x = mid(make); if (h !== make && [0, 1, 2].some((j) => j > Math.min(h, make) && j < Math.max(h, make) && (oh(k - 1, j) || ck(k - 1, j)))) { const s = Math.sign(x - P.x); w.flick(); for (let t = 0; t < 1.1; t += dt) { if (Math.abs(t - .2) < dt / 2) w.flick(); tick(s); if (!P.air && t > .3) break; } } else { go(x); go(x + (make === 0 ? 150 : -150)); } continue; }
        if (pet !== undefined && Math.abs(P.x - pet) > 24) { go(pet, 16); continue; } wait(.15);
      }
      const L = w.log, down = L.filter((l) => l[1] === 'down'), shov = L.filter((l) => l[1] === 'shoved');
      const own = down.filter((d) => !shov.some((q) => d[0] - q[0] >= 0 && d[0] - q[0] < 6 && q[2] === d[2] + 1)).length;
      res.push({ ok: P.k >= G.length, t: w.t, own, pushed: down.length - own, maxStill, where, sum, late: L.filter((l) => l[1] === 'corked' && L.some((m) => m[1] === 'knock' && m[2] === l[2] && m[0] < l[0]) && !L.some((m) => m[1] === 'up' && m[2] === l[2] + 1 && m[0] < l[0])).length, pet: L.filter((l) => l[1] === 'petal').length, fl, end: P.k, tail: L.slice(-14).map((l) => l.join(' ')).join(' | ') + ' x' + Math.round(P.x) + ' y' + Math.round(P.y), seed: play });
    }
    const med = (f) => res.map(f).sort((a, c) => a - c)[N >> 1], avg = (f) => res.reduce((a, q) => a + f(q), 0) / N, worst = res.reduce((a, q) => (q.maxStill > a.maxStill ? q : a));
    return { up: res.filter((q) => q.ok).length, t: med((q) => q.t), own: avg((q) => q.own), pushed: avg((q) => q.pushed), late: avg((q) => q.late), still: med((q) => q.maxStill), at: worst.where, worst: worst.maxStill, sum: med((q) => q.sum), pet: avg((q) => q.pet), fl: [0, 1, 2, 3, 4, 5].map((i) => avg((q) => q.fl[i]).toFixed(1)).join(' '), bad: res.filter((q) => !q.ok).slice(0, 2).map((q) => `play ${q.seed} on floor ${q.end + 1}: ${q.tail}`) };
  }, { N, H, wall, seed0: 11 });
  console.log(`wall ${wall} ${easy ? 'Easy  ' : 'Normal'} ${name.padEnd(9)} up ${r.up}/${N}  ${r.t.toFixed(0)} s  own falls ${r.own.toFixed(1)}  pushed down ${r.pushed.toFixed(1)}  his hole closed ${r.late.toFixed(1)}  stands longest ${r.still.toFixed(1)} s (worst ${r.worst.toFixed(1)}, floor ${r.at + 1 + (wall - 1) * 6})  petals ${r.pet.toFixed(1)}  s a floor: ${r.fl}  ${r.bad.join(', ')}`);
}
await b.close();
