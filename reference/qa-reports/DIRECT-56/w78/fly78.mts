// The hands on 7-8's storeys 1 to 4, on the real engine. usage: npx tsx reference/qa-reports/DIRECT-56/w78/fly78.mts [runs] [one: hand seed setting]
const R = new URL('../../../../', import.meta.url).href;
await import(R + 'src/game/headlessDom.ts');
const { DT, RealPlay, withFixtureConfig } = await import(R + 'src/game/realPlay.ts');
const { threadFixtureLevel } = await import(R + 'src/game/threadFixtureStage.ts');
const { DIRECT_LEVELS } = await import(R + 'src/game/direct/registry.ts');
const { TOWER78, layout78, towerRow, FLIGHTS, footOf } = await import(R + 'src/game/direct/level78.ts');
const { setDifficulty } = await import(R + 'src/game/difficulty.ts');
const { waysFaults } = await import(R + 'src/game/twoWays.ts');
const { memStorage, withLocalStorage } = await import(R + 'src/game/saveFill.ts'), { keepThanks } = await import(R + 'src/game/friendThanked.ts');
// (THANKED=1: he was thanked in 7-5, and his friend is awake at his door)
const mem = memStorage(); if (process.env.THANKED) keepThanks(mem as never);
const ID = '7-96', runs = Number(process.argv[2] ?? 20), ONE = process.argv[3];
for (const s of ['normal', 'easy'] as const) console.log(s, 'faults', waysFaults(towerRow(s)));
const HANDS: any = { sure: { wait: 0.05, x: 0, t: 0, half: 0, ahead: true }, ordinary: { wait: 0.35, x: 14, t: 0.06, half: 0.03 }, child: { wait: 0.9, x: 26, t: 0.12, half: 0.16 } };
const rnd = (seed: number) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function on<T>(easy: boolean, fn: () => T): T { const had = DIRECT_LEVELS[ID]; DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: layout78('normal'), easy: layout78('easy') }] }; setDifficulty(easy ? 'easy' : 'normal'); try { return withLocalStorage(mem, () => withFixtureConfig(threadFixtureLevel(ID), fn)); } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[ID] = had; else delete DIRECT_LEVELS[ID]; } }
const N = FLIGHTS.length;
function climb(hand: string, seed: number, easy: boolean, cap = 400, wild = 0) {
  return on(easy, () => {
    const sim: any = new RealPlay(ID, 1); sim.safe = false; delete sim.e.updateCamera; const p = sim.p, w = sim.e.pieces.find((q: any) => q.kind === 'ways'), lives = sim.e.lives;
    const X = () => p.x - TOWER78.x0, h = () => TOWER78.foot - p.y, s = () => w.runs[0], H = HANDS[hand], r = rnd(seed), off = (n: number) => (r() * 2 - 1) * n;
    let t = 0, still = 0, worst = 0, worstAt = '', high = 0, act = '', knew = false, blind = hand === 'child', waitedNow = 0, turned = 0; const fell: string[] = [], at: number[] = [], waited = Array(N).fill(0);
    const over = () => s().ended || t > cap;
    const f = (pad: any) => { sim.frame(pad); t += DT; still = Object.keys(pad).length ? 0 : still + DT; if (still > worst) { worst = still; worstAt = `h${Math.round(h())} ${act}`; }
      if (process.env.TR && p.grounded && Math.abs(h() - high) > 20) console.log(t.toFixed(1), act, Math.round(X()), Math.round(h()), 'he', s().at, s().doing); if (p.grounded) { if (h() < high - 100) { fell.push(`F${Math.min(N, Math.floor(high / 400) + 1)} ${act} ${Math.round(high)}>${Math.round(h())}`); } high = h(); const k = Math.round(h() / 400); if (Math.abs(h() - k * 400) < 5 && k > at.length) at.push(+t.toFixed(1)); } };
    const pause = (n: number) => { for (let k = 0; k < n / DT && !over(); k++) f({}); };
    const go = (x: number, near = 7) => { x += off(H.x * 0.5); for (let k = 0; k < 150 && !over() && Math.abs(X() - x) > near && p.grounded; k++) f(X() < x ? { right: true } : { left: true }); };
    const hop = (x: number, rise: number) => { let dbl = rise > 85; const half = dbl && r() < H.half, second = 11 + Math.round(off(H.t) / DT), aim = x + off(H.x); if (half) dbl = false; for (let k = 0; k < 90 && !over(); k++) { const d = aim - X(); f({ ...(Math.abs(d) > 6 ? (d > 0 ? { right: true } : { left: true }) : {}), press: k === 0 || (dbl && k === second), jump: k < 9 || (dbl && k >= second && k < second + 11) }); if (p.grounded && k > 6) break; } };
    const push = () => { for (let k = 0; k < 14 && !over() && p.grounded; k++) f({ right: true }); };
    const mid = (a: readonly [number, number]) => (a[0] + a[1]) / 2;
    if (wild) { // (the nonsense begins on any flight: his friend up there, everything under them as they would have left it)
      const j = seed % N, q = w.runs[0], row = w.rows[0], me = row.stands.find((z: any) => z.id === `in${j}`); Object.assign(q, { at: me.id, doing: 'waits', eyes: 1, x: me.x, y: me.floor }); q.liftY[0] = me.floor; q.shut[0] = 1;
      q.stones.forEach((z: any, i: number) => { if (i < j) Object.assign(z, { out: 1, good: true }); }); q.treads.forEach((z: any, i: number) => { if (i < j) z.done = true; }); const l = FLIGHTS[j].ledges[0]; f({}); Object.assign(p, { x: TOWER78.x0 + mid(l.at), y: TOWER78.foot - footOf(j) - l.up, vx: 0, vy: 0, grounded: true }); }
    for (let g = 0; t < wild; ) { const n = 1 + Math.floor(r() * 18), a = r(), b = r(); for (let k = 0; k < n && t < wild; k++) f({ ...(a < 0.45 ? { right: true } : a < 0.9 ? { left: true } : {}), press: k === 0 && b < 0.6, jump: b < 0.6 && k < 9, punch: k === 0 && b > 0.85 }); if (++g % 25 === 0) { // (put down only where he could be: no higher than his friend has let him)
      const reach = /^in/.test(s().at) ? Number(s().at.slice(2)) : 0, i = Math.floor(r() * (reach + 1)), L = FLIGHTS[i].ledges[0]; if (g % 50 === 0) Object.assign(p, { x: TOWER78.x0 + mid(L.at), y: TOWER78.foot - footOf(i) - L.up, vx: 0, vy: 0, grounded: true }); } }
    type Node = { i: number; k: 'spot' | 'ledge' | 'stone' | 'floor'; j?: number; x0: number; x1: number; h: number };
    const nodes: Node[] = FLIGHTS.flatMap((q: any, i: number): Node[] => [
      ...(i === 0 ? [{ i, k: 'spot', x0: -400, x1: 300, h: 0 } as Node] : q.sill ? [{ i, k: 'spot', x0: q.sill[0], x1: q.sill[1], h: footOf(i) } as Node] : []),
      ...q.ledges.map((l: any, j: number): Node => ({ i, k: 'ledge', j, x0: l.at[0], x1: l.at[1], h: footOf(i) + l.up })), { i, k: 'stone', x0: q.stone[0], x1: q.stone[1], h: footOf(i) + 275 }, { i, k: 'floor', x0: q.floor[0], x1: q.floor[1], h: footOf(i + 1) }]);
    while (!over()) {
      if (!p.grounded) { f({}); continue; }
      const x = X(), y = h(), was = act, here = nodes.find((q) => Math.abs(q.h - y) < 14 && x > q.x0 - 16 && x < q.x1 + 16);
      const called = (i: number) => { const q = s().stones[i]; return q.heard >= 0 || s().push === i || q.pushed || q.good; }, out = (i: number) => { const q = s().stones[i]; return q.out >= 1 && (q.good || h() > footOf(i) + 24 || q.stay < 3.4); };
      const trod = (i: number) => s().treads[i].done || (!FLIGHTS[i].wind && s().treads[i].heard >= 0);
      const crackedAt = (n: Node) => !easy && (n.k === 'spot' ? FLIGHTS[n.i].crack : n.k === 'ledge' && FLIGHTS[n.i].ledges[n.j!].crack);
      const first = (i: number): Node => nodes.find((q) => q.i === i && q.k === 'ledge')!;
      const knock = (i: number): [string, () => void] => ['knocks', () => { go(268); push(); }];
      const next = (): [string, () => void] => {
        if (x > 300 && !trod(N - 1)) return ['out again to the face', () => { go(mid(FLIGHTS[N - 1].face)); }];
        if (x > 300) return s().at === 'top' ? ['beside him', () => { go(445); pause(0.1); }] : ['waits inside', () => pause(0.1)];
        if (!here) return ['lost', () => go(x + (r() < 0.5 ? -40 : 40))];
        const i = here.i, F = FLIGHTS[i];
        if (here.k === 'floor') { blind = hand === 'child' && r() < 0.5; waitedNow = 0;
          if (!trod(i)) {
            if (!F.wind) return ['the face', () => go(mid(F.face))];
            const d = F.wind.dir, up = mid(F.face) - d * 18;   // he leans into it from the windward half
            if (s().treads[i].heard >= 0 || Math.abs(x - mid(F.face)) < 34) { if (hand === 'child' && !knew) { knew = s().slid >= 0; return ['stands in the wind', () => f({})]; } const slack = hand === 'sure' ? 14 : hand === 'ordinary' ? 26 + off(12) : 34 + off(16); return ['against the wind', () => { if ((x - up) * d > slack) go(up, 5); else f({}); }]; }
            if (hand === 'child' && s().slid >= 0) knew = true;
            return ['the face', () => go(up)];
          }
          if (i === N - 1) return ['in to him', () => { go(268); hop(400, 60); }];
          const seen = H.ahead || !['out', 'door', `in${i}`].includes(s().at);   // (who is not sure watches him go up)
          if (!seen) return ['watches him', () => (F.wind && Math.abs(x - mid(F.face)) > 20 ? go(mid(F.face)) : pause(0.1))];
          const G = FLIGHTS[i + 1];
          if (out(i + 1) || called(i + 1)) { const l = first(i + 1); if (x > l.x0 - 40 || !G.sill) return ['ledge 1 again', () => hop(mid([l.x0, l.x1]), l.h - y)]; }
          if (!G.sill) return knock(i + 1);
          return ['to the sill', () => { go(Math.min(F.floor[1] - 12, 262)); hop(262, 30); if (G.crack) push(); }];
        }
        // (he came up beside the face, onto the sill, and has not trodden on it. Who knows the rule goes over to it; a child, every second time, does not see it, knocks, climbs, and turns back when nothing comes)
        if (i > 0 && !trod(i - 1) && here.k !== 'stone' && (!blind || waitedNow > 3)) { if (blind) { turned++; blind = false; waitedNow = 0; } return ['back to the face', () => { const m = mid(FLIGHTS[i - 1].face); if (here.k === 'spot') { go(here.x0 + 8); hop(m, 60); } else { const d = m > here.x0 && m < here.x1 ? 1 : Math.sign(m - x); for (let k = 0; k < 60 && !over() && h() > here.h - 6; k++) f(d > 0 ? { right: true } : { left: true }); for (let k = 0; k < 40 && !over() && !p.grounded; k++) f(Math.abs(X() - m) < 8 ? {} : X() < m ? { right: true } : { left: true }); } }]; }
        if (here.k === 'spot') { if (!called(i)) return knock(i); const l = first(i); return ['ledge 1', () => { if (i === 0) go(l.x1 + 35); hop(mid([l.x0, l.x1]), l.h - y); }]; }
        if (here.k === 'stone') return ['the floor', () => hop(F.floor[1] > 200 ? 255 : F.floor[1] - 45, 125)];
        const more = F.ledges[here.j! + 1];
        if (more) return ['ledge 2', () => hop(mid(more.at), footOf(i) + more.up - y)];
        if (out(i)) return ['onto the stone', () => { go(Math.min(here.x1 - 12, F.stone[0] - 20)); hop(Math.min(270, F.stone[0] + 45), footOf(i) + 275 - y); }];
        if (called(i)) return ['waits', () => { waited[i] += DT * 3; waitedNow += DT * 3; pause(0.1); }];
        return ['back down to knock', () => { go(here.x1); for (let k = 0; k < 45 && !over() && h() > footOf(i) + 14; k++) f(X() < 262 ? { right: true } : {}); }];
      };
      const [name, how] = next(); act = name;
      if (name !== was && !['waits', 'watches him', 'stands in the wind', 'against the wind', 'waits inside', 'beside him'].includes(name)) pause(Math.max(0.03, H.wait * (0.6 + 0.8 * r()) * (here && crackedAt(here) ? 0.5 : 1)));
      if (!over() && p.grounded) how(); else if (!over()) f({});
    }
    return { done: s().ended, t, fell, worst, worstAt, waited, at, hurt: lives - sim.e.lives, end: `${Math.round(X())},h${Math.round(h())} ${act} he ${s().at} ${s().doing}`, log: w.log, turned };
  });
}
const med = (a: number[]) => [...a].sort((p, q) => p - q)[a.length >> 1];
if (ONE) { const q = climb(ONE, Number(process.argv[4] ?? 1), process.argv[5] === 'easy'); console.log(q.done, q.t.toFixed(1), q.end, q.at.join(' '), '\n', q.fell.join('\n '), '\nstill', q.worst.toFixed(1), q.worstAt); }
else for (const easy of [false, true]) for (const hand of ['sure', 'ordinary', 'child']) {
  const L = Array.from({ length: runs }, (_, k) => climb(hand, k + 1, easy)), T = L.filter((q) => q.done).map((q) => q.t), W = [...L].sort((a, b) => b.worst - a.worst)[0], per = Array(N + 1).fill(0);
  L.forEach((q) => q.fell.forEach((z) => per[Number(z[1]) - 1]++));
  console.log(easy ? 'easy  ' : 'normal', hand.padEnd(8), `home ${T.length}/${runs}`, `time ${T.length ? [Math.min(...T), med(T), Math.max(...T)].map((q) => q.toFixed(0)).join('/') : '-'}`, `falls ${(per.reduce((a, b) => a + b, 0) / runs).toFixed(2)}`, `by flight ${per.map((q) => (q / runs).toFixed(2)).join(' ')}`, `waits ${Array.from({ length: N }, (_, i) => (L.reduce((a, q) => a + q.waited[i], 0) / runs).toFixed(1)).join(' ')}`, `blown off the face ${(L.reduce((a, q) => a + q.log.filter((z: any) => z.what === 'left it').length, 0) / runs).toFixed(2)}`, `skipped the face ${(L.reduce((a, q) => a + q.turned, 0) / runs).toFixed(2)}`, `hearts ${L.reduce((a, q) => a + q.hurt, 0)}`, `still ${W.worst.toFixed(1)} (${W.worstAt})`, L.filter((q) => !q.done).slice(0, 2).map((q) => q.end).join(' | '));
}

if (!ONE && process.env.WHY) { const m: any = {}; for (let k = 1; k <= runs; k++) for (const z of climb(process.env.WHY, k, process.env.EASY === '1').fell) m[z] = (m[z] ?? 0) + 1; console.log(Object.entries(m).sort((a: any, b: any) => b[1] - a[1]).slice(0, 16).map((q) => q.join(' x')).join('\n')); }

if (process.env.WILD) {
  // nonsense for 20 to 80 s, now and then put down on some ledge of the tower too; then the sure hand takes over: is the way up open, wherever things were left?
  for (const easy of [false, true]) { const L = Array.from({ length: runs }, (_, k) => { const wild = 20 + (k % 4) * 20; return climb('sure', 500 + k, easy, 300 + wild, wild); }); console.log(easy ? 'easy' : 'normal', `after nonsense: home ${L.filter((q) => q.done).length}/${runs}`, L.filter((q) => !q.done).slice(0, 4).map((q) => q.end).join(' | ')); }
  // up without the stone, from every flight's last ledges
  for (const easy of [false, true]) on(easy, () => {
    const sim: any = new RealPlay(ID, 1); sim.safe = false; const p = sim.p, w = sim.e.pieces.find((q: any) => q.kind === 'ways'), r = rnd(7), best = Array(N).fill(0), up = Array(N).fill(0);
    for (let i = 0; i < N; i++) for (let g = 0; g < 700; g++) {
      const F = FLIGHTS[i], l = F.ledges[g % 4 ? F.ledges.length - 1 : 0]; Object.assign(p, { x: TOWER78.x0 + l.at[0] + 4 + r() * (l.at[1] - l.at[0] - 8), y: TOWER78.foot - footOf(i) - l.up, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); sim.e.lives = 5; sim.frame({});
      let dir = r() < 0.5 ? 1 : -1; const flick = 4 + Math.floor(r() * 30), second = 6 + Math.floor(r() * 26), third = second + 6 + Math.floor(r() * 24), turn = 3 + Math.floor(r() * 40);
      for (let k = 0; k < 80; k++) { if (k === turn) dir = -dir; for (const q of w.runs[0].stones) Object.assign(q, { heard: NaN, out: 0, pushed: false, good: false, stay: 0 });
        sim.frame({ ...(dir > 0 ? { right: true } : { left: true }), press: k === 0 || k === second || k === third, jump: k < 10 || (k >= second && k < second + 12) || k >= third, punch: k === flick || k === flick + 14 });
        const h = TOWER78.foot - p.y - footOf(i); best[i] = Math.max(best[i], h); if (p.grounded && h > 390) { up[i]++; break; } }
    }
    console.log(easy ? 'easy' : 'normal', 'without the stone, by flight: up', up.join(' '), 'highest', best.map((q) => Math.round(q)).join(' '), 'of 400');
  });
}
