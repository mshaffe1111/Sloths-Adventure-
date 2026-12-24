// The hands on 7-8's first storey, on the real engine. usage: npx tsx reference/qa-reports/DIRECT-56/w78/hand78.mts [runs]
const R = new URL('../../../../', import.meta.url).href;
await import(R + 'src/game/headlessDom.ts');
const { DT, RealPlay, withFixtureConfig } = await import(R + 'src/game/realPlay.ts');
const { threadFixtureLevel } = await import(R + 'src/game/threadFixtureStage.ts');
const { DIRECT_LEVELS } = await import(R + 'src/game/direct/registry.ts');
const { TOWER78, firstStorey, FIRST } = await import(R + 'src/game/direct/level78.ts');
const { setDifficulty } = await import(R + 'src/game/difficulty.ts');
const { waysFaults } = await import(R + 'src/game/twoWays.ts');
const ID = '7-96', runs = Number(process.argv[2] ?? 20);
console.log('faults', waysFaults(FIRST));
const HANDS: any = { sure: { wait: 0.05, x: 0, t: 0, half: 0 }, ordinary: { wait: 0.35, x: 14, t: 0.06, half: 0.03 }, child: { wait: 0.9, x: 26, t: 0.12, half: 0.16 } };
const rnd = (seed: number) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function on<T>(easy: boolean, fn: () => T): T { const had = DIRECT_LEVELS[ID]; DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: firstStorey('normal'), easy: firstStorey('easy') }] }; setDifficulty(easy ? 'easy' : 'normal'); try { return withFixtureConfig(threadFixtureLevel(ID), fn); } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[ID] = had; else delete DIRECT_LEVELS[ID]; } }
function make() { const sim: any = new RealPlay(ID, 1); sim.safe = false; const w = sim.e.pieces.find((q: any) => q.kind === 'ways'); return { sim, p: sim.p, w, X: () => sim.p.x - TOWER78.x0, h: () => TOWER78.foot - sim.p.y, s: () => w.runs[0] }; }
function climb(hand: string, seed: number, easy: boolean, cap = 90) {
  return on(easy, () => {
    const { sim, p, w, X, h, s } = make(), H = HANDS[hand], r = rnd(seed), off = (n: number) => (r() * 2 - 1) * n, lives = sim.e.lives;
    let t = 0, still = 0, worst = 0, high = 0, falls = 0, act = '', worstAt = '', knocks = 0, waited = 0; const fell: string[] = [], marks: string[] = [];
    const over = () => s().ended || t > cap;
    const f = (pad: any) => { if (process.env.STAYS && s().stones[0].pushed && h() > 20) s().stones[0].stay = 0; sim.frame(pad); t += DT; still = Object.keys(pad).length ? 0 : still + DT; if (still > worst) { worst = still; worstAt = `h${Math.round(h())} ${act}`; } if (act === 'waits') waited += DT; if (p.grounded) { if (h() < high - 60) { falls++; fell.push(act); } high = h(); } };
    const pause = (n: number) => { for (let k = 0; k < n / DT && !over(); k++) f({}); };
    const go = (x: number, near = 7) => { x += off(H.x * 0.5); for (let k = 0; k < 150 && !over() && Math.abs(X() - x) > near && p.grounded; k++) f(X() < x ? { right: true } : { left: true }); };
    const hop = (x: number, dbl = true) => { const half = dbl && r() < H.half, second = 11 + Math.round(off(H.t) / DT), aim = x + off(H.x); if (half) dbl = false; for (let k = 0; k < 90 && !over(); k++) { const d = aim - X(); f({ ...(Math.abs(d) > 6 ? (d > 0 ? { right: true } : { left: true }) : {}), press: k === 0 || (dbl && k === second), jump: k < 9 || (dbl && k >= second && k < second + 11) }); if (p.grounded && k > 6) break; } };
    const push = () => { for (let k = 0; k < 14 && !over() && p.grounded; k++) f({ right: true }); };
    let came = NaN, out0 = NaN;
    while (!over()) {
      if (!p.grounded) { f({}); continue; }
      const x = X(), y = h(), was = act, st = s().stones[0], out = st.out >= 1 && (st.good || st.stay < 3.4), called = st.heard >= 0 || s().push === 0 || st.pushed;
      const at = (a: number, b: number, q: number) => x > a - 16 && x < b + 16 && Math.abs(y - q) < 14;
      const next = (): [string, () => void] => {
        if (y < 14) return !called && !out ? ['knocks', () => { go(268); push(); knocks++; marks.push(`knock ${t.toFixed(1)}`); }] : ['ledge 1', () => { go(135); hop(60); }];
        if (at(0, 100, 80)) return ['ledge 2', () => hop(158)];
        if (at(110, 205, 150)) { if (Number.isNaN(came)) { came = t; marks.push(`h150 ${t.toFixed(1)} stone ${st.out.toFixed(1)}`); } return out ? ['onto the stone', () => { go(165); hop(250); }] : called ? ['waits', () => pause(0.1)] : ['back down to knock', () => { go(200); for (let k = 0; k < 40 && !over() && h() > 20; k++) f({ right: true }); }]; }
        if (at(200, 300, 275)) return ['the floor', () => hop(105)];
        if (at(0, 150, 400)) return x > 75 ? ['the face', () => go(45)] : ['his friend comes', () => pause(0.1)];
        return ['lost', () => go(x + (r() < 0.5 ? -40 : 40))];
      };
      const [name, how] = next(); act = name;
      if (name !== was && !['waits', 'his friend comes'].includes(name)) pause(Math.max(0.03, H.wait * (0.6 + 0.8 * r())));
      if (!over() && p.grounded) how();
    }
    return { done: s().ended, t, falls, fell, knocks, waited, worst, worstAt, marks, hurt: lives - sim.e.lives };
  });
}
const med = (a: number[]) => a.sort((p, q) => p - q)[a.length >> 1];
for (const easy of [false, true]) for (const hand of ['sure', 'ordinary', 'child']) {
  const L = Array.from({ length: runs }, (_, k) => climb(hand, k + 1, easy)), n = (k: string) => (L.reduce((a: number, q: any) => a + q[k], 0) / runs).toFixed(2), T = L.filter((q) => q.done).map((q) => q.t);
  console.log(easy ? 'easy' : 'normal', hand, `home ${T.length}/${runs}`, `time ${Math.min(...T).toFixed(1)}/${med(T).toFixed(1)}/${Math.max(...T).toFixed(1)}`, `falls ${n('falls')}`, `knocks ${n('knocks')}`, `waits at the climb ${n('waited')} s`, `hearts ${n('hurt')}`, `thumb still at most ${Math.max(...L.map((q) => q.worst)).toFixed(1)} (${L.sort((a, b) => b.worst - a.worst)[0].worstAt})`, '|', L[0].marks.join(', '), '|', Object.entries(L.flatMap((q) => q.fell).reduce((a: any, q) => ({ ...a, [q]: (a[q] ?? 0) + 1 }), {})).map((q) => q.join(' ')).join(', '));
}
// nobody up without the stone: he never knocks (a knock is thrown away), hops, doubles and flicks at every wall
for (const easy of [false, true]) {
  let best = 0, bestFrom = '', up = 0, tries = 0, peak = 0;
  on(easy, () => {
    const { sim, p, X, h, s } = make(), r = rnd(7);
    for (let g = 0; g < 1200; g++) {
      const from = r() < 0.7 ? 150 : 80, x0 = from === 150 ? 112 + r() * 92 : 4 + r() * 94;
      Object.assign(p, { x: TOWER78.x0 + x0, y: TOWER78.foot - from, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, invincibleTimer: 0 }); sim.e.lives = 5; sim.frame({}); tries++;
      let dir = r() < 0.5 ? 1 : -1; const flick = 4 + Math.floor(r() * 30), second = 6 + Math.floor(r() * 26), third = second + 6 + Math.floor(r() * 24), turn = 3 + Math.floor(r() * 40);
      for (let k = 0; k < 80; k++) { if (k === turn) dir = -dir; const q = s().stones[0]; q.heard = NaN; q.out = 0; q.pushed = false; q.good = false; q.stay = 0;
        sim.frame({ ...(dir > 0 ? { right: true } : { left: true }), press: k === 0 || k === second || k === third, jump: k < 10 || (k >= second && k < second + 12) || k >= third, punch: k === flick || k === flick + 14 });
        if (X() < 300 && h() > peak) peak = h(); if (p.grounded && k > 6 && h() > best) { best = h(); bestFrom = `from h${from} x${Math.round(x0)}`; } if (p.grounded && h() > 390) { up++; break; } }
    }
  });
  console.log(easy ? 'easy' : 'normal', `without the stone: ${tries} tries, ${up} up; highest he ever stood ${Math.round(best)} ${bestFrom}; highest his feet were in the air ${Math.round(peak)} (the floor is 400)`);
}
