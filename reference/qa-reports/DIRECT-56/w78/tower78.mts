// The hands on the whole of 7-8's gray tower, on the real engine. usage: npx tsx reference/qa-reports/DIRECT-56/w78/tower78.mts [runs] [one: hand seed setting]   (THANKED=1: thanked in 7-5; RUNS=1: he does not look at his friend before the hard place; WILD=1: nonsense first; TR=1: trace)
const R = new URL('../../../../', import.meta.url).href;
await import(R + 'src/game/headlessDom.ts');
const { DT, RealPlay, withFixtureConfig } = await import(R + 'src/game/realPlay.ts');
const { threadFixtureLevel } = await import(R + 'src/game/threadFixtureStage.ts');
const { DIRECT_LEVELS } = await import(R + 'src/game/direct/registry.ts');
const { TOWER78, layout78, towerRow, FLIGHTS, footOf, STAIR, LAST, TOP, CROSSINGS, ROOM } = await import(R + 'src/game/direct/level78.ts');
const { setDifficulty } = await import(R + 'src/game/difficulty.ts');
const { waysFaults } = await import(R + 'src/game/twoWays.ts');
const { memStorage, withLocalStorage } = await import(R + 'src/game/saveFill.ts'), { keepThanks } = await import(R + 'src/game/friendThanked.ts');
const mem = memStorage(); if (process.env.THANKED) keepThanks(mem as never);
const REAL = !process.env.TOY, ID = REAL ? '7-8' : '7-96', runs = Number(process.argv[2] ?? 20), ONE = process.argv[3], N = FLIGHTS.length;
const HANDS: any = { sure: { wait: 0.05, x: 0, t: 0, half: 0, ahead: true, first: 0.75, learns: 0.35, off: 0.05, wrong: 0 }, ordinary: { wait: 0.35, x: 14, t: 0.06, half: 0.03, first: 0.35, learns: 0.25, off: 0.16, wrong: 0.33 }, slow: { wait: 3.5, x: 26, t: 0.12, half: 0.16, first: 0.2, learns: 0.18, off: 0.28, wrong: 0.5 }, child: { wait: 0.9, x: 26, t: 0.12, half: 0.16, first: 0.2, learns: 0.18, off: 0.28, wrong: 0.5 } };
const rnd = (seed: number) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function on<T>(easy: boolean, fn: () => T): T { const had = DIRECT_LEVELS[ID]; if (!REAL) DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: layout78('normal'), easy: layout78('easy') }] }; setDifficulty(easy ? 'easy' : 'normal'); try { return withLocalStorage(mem, () => (REAL ? fn() : withFixtureConfig(threadFixtureLevel(ID), fn))); } finally { setDifficulty('normal'); if (had) DIRECT_LEVELS[ID] = had; else delete DIRECT_LEVELS[ID]; } }
type Sp = readonly [number, number];
interface Node { i: number; k: 'floor' | 'way' | 'spot' | 'first' | 'ledge' | 'stone' | 'then' | 'stair' | 'top' | 'low'; j: number; in: boolean; a: Sp; h: number }
const nodes: Node[] = [{ i: -1, k: 'floor', j: 0, in: false, a: [-400, 300], h: 0 }];
FLIGHTS.forEach((f: any, i: number) => {
  const b = footOf(i), me = !!f.inside, add = (k: Node['k'], a: Sp, h: number, j = 0, side = me) => nodes.push({ i, k, j, in: side, a, h });
  (f.way ?? []).forEach((l: any, j: number) => add('way', l.at, b + l.up, j)); if (f.sill) add('spot', f.sill, b + (f.spot ?? 0)); if (f.first?.on) add('first', f.first.on, b + f.first.up);
  f.ledges.forEach((l: any, j: number) => add('ledge', l.at, b + l.up, j)); add('stone', f.stone, b + f.out); (f.then ?? []).forEach((l: any, j: number) => add('then', l.at, b + l.up, j));
  const next = FLIGHTS[i + 1]; f.floor.forEach((q: Sp) => add('floor', q, b + f.high)); if (next && !!next.inside !== me) { add('floor', [0, 300], b + f.high, 0, !me); add('floor', [225, 345], b + f.high, 0, me); }
});
STAIR.forEach((l: any, j: number) => nodes.push({ i: N, k: 'stair', j, in: false, a: l.at, h: LAST + l.up })); nodes.push({ i: N, k: 'top', j: 0, in: false, a: [150, 320], h: TOP }, { i: N, k: 'top', j: 1, in: true, a: [0, 320], h: TOP });
CROSSINGS.forEach((i: number) => { const b = footOf(i), me = !!FLIGHTS[i].inside, low = b - (footOf(i) - footOf(i - 1) - (FLIGHTS[i - 1].his ?? 240)); nodes.push({ i, k: 'low', j: 0, in: me, a: [0, 300], h: low }, { i, k: 'low', j: 1, in: me, a: me ? [10, 65] : [90, 160], h: b - 80 }); });
nodes.push({ i: ROOM, k: 'way', j: 9, in: true, a: [0, 50], h: footOf(ROOM) + 150 });
const mid = (a: Sp) => (a[0] + a[1]) / 2;

function climb(hand: string, seed: number, easy: boolean, cap = 700, wild = 0, lose = NaN) {
  return on(easy, () => {
    const sim: any = new RealPlay(ID, 1); sim.safe = false; delete sim.e.updateCamera; const p = sim.p, w = sim.e.pieces.find((q: any) => q.kind === 'ways'), H = HANDS[hand], r = rnd(seed), off = (n: number) => (r() * 2 - 1) * n;
    const X = () => p.x - TOWER78.x0, h = () => TOWER78.foot - p.y, s = () => w.runs[0], row = w.rows[0], isIn = () => X() > 320, U = () => (isIn() ? 640 - X() : X());
    let t = 0, still = 0, log2: string[] = [], worst = 0, worstAt = '', high = 0, act = '', knewWind = false, knewLight = false, knewTile = hand === 'sure', blind = false, waited = 0, dwell = H.first, hp = p.hp, hearts = 0; const fell: string[] = [], at: string[] = [], waits = Array(N + 1).fill(0);
    let inside = false, done = 0, got = false;
    const over = () => s().over || t > cap;
    const f = (pad: any) => { sim.frame(pad); t += DT; if (process.env.ST && Object.keys(pad).length && still > 2.8) console.log('  still', still.toFixed(1), 'till', t.toFixed(1), 'h', Math.round(h()), act, 'he', s().at, s().doing); still = Object.keys(pad).length ? 0 : still + DT; if (still > worst) { worst = still; worstAt = `h${Math.round(h())} ${act}`; } if (p.hp < hp) hearts++; hp = p.hp;
      if (p.grounded) { if (process.env.TR && Math.abs(h() - high) > 20) console.log(t.toFixed(1), act, 'u', Math.round(U()), 'h', Math.round(h()), 'he', s().at, s().doing, 'hp', p.hp);
        if (h() < high - 100) { let i = 0; while (i < N && footOf(i + 1) <= high + 5) i++; fell.push(`F${i + 1} ${act} ${Math.round(high)}>${Math.round(h())}`); if (act === 'over the tiles') { knewTile = true; } } high = h(); while (done < N && high >= footOf(done + 1) - 5) { done++; at.push(t.toFixed(0)); } } };
    // (everything in the mirror picture: u 0 is the far side, u 300 the thick wall)
    const side = (d: number) => ((isIn() ? -d : d) > 0 ? { right: true } : { left: true });
    const pause = (n: number) => { for (let k = 0; k < n / DT && !over(); k++) f({}); };
    const go = (u: number, near = 7) => { u += off(H.x * 0.5); for (let k = 0; k < 150 && !over() && Math.abs(U() - u) > near && p.grounded; k++) f(side(u - U())); };
    const goX = (x: number) => { for (let k = 0; k < 200 && !over() && Math.abs(X() - x) > 7 && p.grounded; k++) f(X() < x ? { right: true } : { left: true }); };
    const hop = (u: number, rise: number) => { let dbl = rise > 85; const half = dbl && r() < H.half, second = 11 + Math.round(off(H.t) / DT), aim = u + off(H.x); if (half) dbl = false; for (let k = 0; k < 90 && !over(); k++) { const d = aim - U(); f({ ...(Math.abs(d) > 6 ? side(d) : {}), press: k === 0 || (dbl && k === second), jump: k < 9 || (dbl && k >= second && k < second + 11) }); if (p.grounded && k > 6) break; } };
    const push = () => { for (let k = 0; k < 14 && !over() && p.grounded; k++) f(side(1)); };
    const tr = (id: string) => s().treads[row.treads.findIndex((q: any) => q.id === id)];
    const trod = (id: string) => { const q = tr(id), k = row.treads.find((z: any) => z.id === id); return q.done || (!k.hold && q.heard >= 0); };
    const T = (i: number) => i < 0 || !FLIGHTS[i].face || trod(`T${i}`), F = (i: number) => !FLIGHTS[i]?.first || trod(`F${i}`);
    const called = (i: number) => { const q = s().stones[i]; return q.heard >= 0 || s().push === i || q.pushed || q.good; };
    const out = (i: number) => { const q = s().stones[i]; return q.out >= 1 && (q.good || ((!FLIGHTS[i].clock || easy) && h() > footOf(i) + (FLIGHTS[i].spot ?? 0) + 24) || q.stay < 3.4); };
    const rank = (id: string) => row.stands.findIndex((q: any) => q.id === id);
    if (wild) {
      const j = seed % N, me = row.stands[rank(CROSSINGS.includes(j) && FLIGHTS[j].first ? `through ${j}` : FLIGHTS[j].first ? `s${j - 1}` : `s${j}`)], q = s(); Object.assign(q, { at: me.id, doing: 'waits', eyes: 1, x: me.x, y: me.floor }); const n = rank(me.id);
      row.stones.forEach((z: any, i: number) => { if (rank(z.by) < n) Object.assign(q.stones[i], { out: 1, good: true }); }); row.treads.forEach((z: any, i: number) => { if (rank(z.by) < n) q.treads[i].done = true; }); row.changes.forEach((z: any, i: number) => { if (rank(z.to) <= n) q.shut[i] = 1; });
      row.lifts.forEach((l: any, i: number) => { const on = l.through.filter((z: string) => rank(z) <= n); q.liftY[i] = row.stands[rank(on.at(-1) ?? l.through[0])].floor; });
      const l = FLIGHTS[j].ledges[0]; f({}); Object.assign(p, { x: TOWER78.x0 + (FLIGHTS[j].inside ? 640 - mid(l.at) : mid(l.at)), y: TOWER78.foot - footOf(j) - l.up, vx: 0, vy: 0, grounded: true });
      while (t < wild) { p.hp = Math.max(p.hp, 3); const n = 1 + Math.floor(r() * 18), a = r(), b = r(); for (let k = 0; k < n && t < wild; k++) f({ ...(a < 0.45 ? { right: true } : a < 0.9 ? { left: true } : {}), press: k === 0 && b < 0.6, jump: b < 0.6 && k < 9, punch: k === 0 && b > 0.85 }); }
    }
    let back = ''; const missed = new Map<number, number>();   // (the slow hand: a little quicker each time he is back at a step he has fallen from)
    while (!over()) {
      // (a life lost up here: the engine's own way back to the flag)
      if (h() > lose) { lose = NaN; const from = h(); sim.e.respawnAtCheckpoint('hurt'); for (let k = 0; k < 90; k++) f({}); back = `${Math.round(from)}>${Math.round(h())} he ${s().at}`; high = h(); }
      if (wild) p.hp = Math.max(p.hp, 3);
      if (!p.grounded) { f({}); continue; }
      const u = U(), y = h(), was = act, me = isIn(), here = nodes.find((q) => q.in === me && Math.abs(q.h - y) < 14 && u > q.a[0] - 16 && u < q.a[1] + 16);
      const cracked = (n?: Node) => { if (!n) return false; const G = FLIGHTS[n.i]; if (n.k === 'spot') return !easy && !!G.crack; const l = n.k === 'ledge' ? G.ledges[n.j] : n.k === 'then' ? G.then![n.j] : null; return !!l && (l.crack === 'both' || (!!l.crack && !easy)); };
      const ledges = (i: number) => FLIGHTS[i].ledges.map((l: any, j: number) => ({ ...l, j })).filter((l: any) => !l.easy || easy);
      const knock = (): [string, () => void] => ['knocks', () => { go(268); push(); }];
      const toFace = (a: Sp, level: number): [string, () => void] => ['the face', () => { if (Math.abs(level - y) < 14 && Math.abs(U() - mid(a)) < 230 && here?.k === 'floor') go(mid(a)); else { hop(mid(a), Math.max(30, level - y)); } }];
      const hold = (a: Sp, W: any, id: string): [string, () => void] => {
        const d = (easy && W.easyDir) || W.dir, up = mid(a) - d * 18, q = tr(id);
        if (here?.k !== 'floor') return ['back to the face', () => { go(here!.a[0] + 8); hop(mid(a), 60); }];
        if (q.heard >= 0 || Math.abs(u - mid(a)) < 34) { if (hand === 'child' && !knewWind) { knewWind = s().slid >= 0; return ['stands in the wind', () => f({})]; } const slack = hand === 'sure' ? 14 : hand === 'ordinary' ? 26 + off(12) : 34 + off(16); return ['against the wind', () => { if ((U() - up) * d > slack) go(up, 5); else f({}); }]; }
        if (s().slid >= 0) knewWind = true;
        return ['the face', () => go(up)];
      };
      /** what is still to do at the foot of flight i, standing on its floor or its sill */
      const atFoot = (i: number): [string, () => void] => {
        const G = FLIGHTS[i], b = footOf(i);
        if (!F(i) && G.first!.wind) return hold(G.first!.at, G.first!.wind, `F${i}`);
        if (!F(i) && !(blind && !called(i))) return toFace(G.first!.at, b + (G.first!.up ?? 0));
        const sp = b + (G.spot ?? 0);
        if (!called(i) && (G.spot ?? 0) < 0 && !blind && here?.k === 'floor') return ['down onto his stone', () => { for (let k = 0; k < 60 && !over() && h() > y - 40; k++) f(U() < 262 ? side(1) : {}); }];
        if ((!called(i) || (G.clock && here?.k === 'floor')) && (G.spot ?? 0) >= 0) {   // (fallen off the hard place: up to its tile again, the stone called or not; ENG-BOTS2)
          if (G.clock && !process.env.RUNS && (rank(s().at) < rank(`s${i}`) || (s().at === `s${i}` && s().doing !== 'waits' && s().doing !== 'rides'))) return ['looks at his friend', () => pause(0.1)];
          if (G.way && here?.k === 'floor') return ['up to the knocking place', () => hop(mid(G.way![0].at), b + G.way![0].up - y)];
          if (G.sill && here?.k !== 'spot') return ['to the sill', () => { if (G.way) { go(here!.a[1] - 12); hop(262, sp - y); } else if ((G.spot ?? 0) > 60) { go(170); hop(258, sp - y); } else { go(Math.min(FLIGHTS[i - 1].floor[0][1] - 12, 262)); hop(262, 30); } if (G.crack || G.clock) push(); }];
          return knock();
        }
        if (G.way && here?.k === 'floor') return ['up to the knocking place', () => hop(mid(G.way![0].at), b + G.way![0].up - y)];
        if (G.way && here?.k === 'way') return ['up again', () => { go(here!.a[1] - 12); hop(255, sp - y); }];
        const l = ledges(i)[0];
        if (G.clock) return ['over the tiles', () => { const till = t + Math.max(0.05, dwell + off(H.off)); while (t < till && p.grounded && h() > sp - 10) f({}); if (h() < sp - 10) { dwell -= H.learns; return; } hop(easy ? 108 : 196, l.up + b - y); }];
        return ['ledge 1', () => { if (i === 0) go(l.at[1] + 35); hop(mid(l.at), b + l.up - y); }];
      };
      const drop = (to: number): [string, () => void] => ['back down', () => { const d = Math.abs(to - mid(here!.a)) < 40 ? 1 : Math.sign(to - u); for (let k = 0; k < 60 && !over() && h() > here!.h - 6; k++) f(side(d)); for (let k = 0; k < 40 && !over() && !p.grounded; k++) f(Math.abs(U() - to) < 8 ? {} : side(to - U())); }];
      const next = (): [string, () => void] => {
        if (s().at === 'top' && y > TOP - 14) return s().ended ? ['into the door', () => { goX(588); f({}); }] : ['beside him', () => { if (Math.abs(X() - 440) > 12) goX(440); else pause(0.1); }];
        if (!here) return ['lost', () => { if (r() < 0.5) go(u + (r() < 0.5 ? -50 : 50)); else hop(r() * 280, 150); }];
        const i = here.i;
        // (BOOK=1: up to Meeca's album in the room of the ten friends)
        if (process.env.BOOK && !got && i === ROOM - 1 && here.k === 'floor') return ['up to the album', () => { go(95); hop(24, 150); if (h() > here!.h + 100) { for (let k = 0; k < 60 && !got; k++) { f({ down: true }); got = sim.stage.collectibles.some((c: any) => c.findId === 'w7_book' && c.collected); } } }];
        if (here.k === 'way' && here.j === 9) return drop(110);
        // (through a window before his friend was called up to it: back out to the face)
        if (here.k === 'low') return ['the step back up', () => (here.j ? hop(here.in ? 38 : 180, 80) : (go(here.in ? 38 : 125), hop(here.in ? 38 : 125, footOf(i) - 80 - y)))];
        if (i >= 0 && here.k === 'floor' && CROSSINGS.includes(i + 1) && !!FLIGHTS[i].inside !== me && !T(i)) return ['back out to the face', () => { const x = FLIGHTS[i].inside ? 640 - mid(FLIGHTS[i].face!) : mid(FLIGHTS[i].face!); if (me) { if (X() > 480) { goX(i + 1 === CROSSINGS[0] ? 500 : 570); hop(276, 150); } else goX(x); } else if (X() < 235) { goX(212); hop(318, 120); } else goX(x); }];
        if (CROSSINGS.includes(i) && here.k !== 'floor' && here.k !== 'stair' && !T(i - 1)) return drop(150);
        if (here.k === 'top') return !trod(`T${N - 1}`) ? ['down again to the face', () => { goX(120); for (let k = 0; k < 90 && !over() && h() > LAST + 10; k++) f(X() > 125 ? { left: true } : {}); }] : ['waits for him at the top', () => pause(0.1)];
        if (here.k === 'stair' && !trod(`T${N - 1}`)) return drop(110);
        if (here.k === 'stair') { const l = STAIR[here.j + 1]; return ['the stair', () => (l ? hop(mid(l.at), LAST + l.up - y) : hop(225, TOP - y))]; }
        if (here.k === 'floor') {
          const G = FLIGHTS[i], own = i < 0 || !!G.inside === me;
          if (!T(i) && own) {
            if (!G.wind) return toFace(G.face!, footOf(i + 1));
            return hold(G.face!, G.wind, `T${i}`);
          }
          if (i === N - 1) return ['the stair', () => { go(110); hop(mid(STAIR[0].at), LAST + STAIR[0].up - y); }];
          const G2 = FLIGHTS[i + 1], crosses = i >= 0 && !!G2.inside !== !!G.inside;
          if (crosses && own) return [rank(s().at) >= rank(`window ${i + 1}`) ? 'through the window' : 'waits', () => { if (act === 'waits') pause(0.1); else goX(G2.inside ? 420 : 250); }];
          if (crosses && !own && s().shut[1 + CROSSINGS.indexOf(i + 1)] < 1 && !G2.first) return ['waits', () => pause(0.1)];
          if (i >= 0 && !H.ahead && G.face && rank(s().at) <= rank(`s${i}`)) return ['watches him', () => (G.wind && Math.abs(u - mid(G.face!)) > 20 ? go(mid(G.face!)) : pause(0.1))];
          if (act !== 'back down') { blind = hand === 'child' ? r() < 0.5 : hand === 'ordinary' ? i + 1 >= ROOM && r() < 0.3 : false; waited = 0; }
          return atFoot(i + 1);
        }
        if (here.k === 'way') return !F(i) && !blind ? drop(mid(FLIGHTS[i].first!.at)) : atFoot(i);
        if (here.k === 'spot' && FLIGHTS[i].spot > 0 && !F(i) && !blind) return drop(FLIGHTS[i].clock ? 180 : 100);
        if (here.k === 'spot') { if (!T(i - 1) && !blind) return ['back to the face', () => { go(here.a[0] + 8); hop(mid(FLIGHTS[i - 1].face!), 60); }]; return !called(i) ? knock() : atFoot(i); }
        if (here.k === 'first') return !trod(`F${i}`) ? ['the face', () => go(mid(FLIGHTS[i].first!.at))] : drop(150);
        const G = FLIGHTS[i], b = footOf(i);
        if (here.k === 'stone') {
          if ((FLIGHTS[i + 1]?.spot ?? 0) < 0 && !called(i + 1) && !blind) return knock();
          if (G.then) { const l = !knewLight && r() < H.wrong ? G.then.find((q: any) => q.wrong) ?? G.then[0] : G.then.find((q: any) => !q.wrong)!; return ['into the light', () => hop(mid(l.at), b + l.up - y)]; }
          const q = G.floor.find((z: Sp) => z[1] > 200 ? z[1] === 300 : true) ?? G.floor[0]; return ['the floor', () => hop(q[1] > 280 ? 255 : Math.max(mid(q), q[1] - 45), b + G.high - y)];
        }
        if (here.k === 'then') {
          const l = G.then![here.j]; if (l.wrong) { knewLight = true; const m = G.then!.find((q: any) => !q.wrong)!; return ['from the wrong ledge', () => { go(here.a[0] + 6); hop(mid(m.at), 60); }]; }
          const m = G.then![here.j + 1]; if (m) return ['into the light', () => hop(mid(m.at), b + m.up - y)]; const q = G.floor[0]; return ['the floor', () => hop(q[1] === 300 ? Math.max(q[0] + 45, Math.min(255, u + 60)) : mid(q), b + G.high - y)];
        }
        // on a ledge of the climb
        const need = (!T(i - 1) || !F(i) || !called(i)), L = ledges(i), more = L[L.findIndex((q: any) => q.j === here.j) + 1];
        if (need && (!blind || waited > 3)) { blind = false; waited = 0; return drop(G.first?.on && called(i) ? 200 : (G.spot ?? 0) < 0 ? 262 : !T(i - 1) ? mid(FLIGHTS[i - 1].face!) : 200); }
        if (more) { const m = { i, k: 'ledge', j: more.j, in: me, a: more.at, h: 0 } as Node; if (cracked(m) && !G.clock && knewTile && !out(i)) return ['waits', () => { waits[i] += 0.1; pause(0.1); }]; return [cracked(m) && !G.clock ? 'over the tiles' : 'ledge 2', () => hop(mid(more.at), b + more.up - y)]; }
        const st = s().stones[i];
        if (out(i) || (G.clock && st.out > 0.6)) return ['onto the stone', () => { if (G.stone[0] - 20 < here.a[0]) go(here.a[0] + 14); else go(Math.min(here.a[1] - 12, G.stone[0] - 20)); hop(Math.min(270, G.stone[0] + 45), b + G.out - y); }];
        return ['waits', () => { waits[i] += 0.1; waited += 0.1; pause(0.1); }];
      };
      const [name, how] = next(); act = name;
      const quiet = ['looks at his friend', 'waits', 'watches him', 'stands in the wind', 'against the wind', 'beside him', 'waits for him at the top'];
      if (name !== was && !quiet.includes(name)) pause(Math.max(0.03, H.wait * (0.6 + 0.8 * r()) * (cracked(here) ? 0.5 : 1) * (hand === 'slow' && here ? 0.85 ** (missed.get(here.h) ?? 0) : 1)));
      if (hand === 'slow' && here && p.grounded === false) missed.set(here.h, (missed.get(here.h) ?? 0) + 1);
      const before = [t, X(), y];
      if (!over() && p.grounded) how(); if (t === before[0] && !over()) f({});
      if (act === 'over the tiles' && FLIGHTS[here?.i ?? 0]?.clock) { /* learnt in the hop itself */ }
      if (p.grounded && here?.k === 'ledge' && FLIGHTS[here.i].clock && h() < here.h - 40 && s().stones[here.i].out < 0.6) dwell += H.learns;
    }
    return { got, done: s().over, t, fell, worst, worstAt, waits, at, hearts, back, end: `${Math.round(X())},h${Math.round(h())} ${act} he ${s().at} ${s().doing}`, log: w.log };
  });
}
const med = (a: number[]) => [...a].sort((p, q) => p - q)[a.length >> 1];
for (const s of ['normal', 'easy'] as const) { const q = waysFaults(towerRow(s)); if (q.length) console.log(s, q); }
if (ONE) { const q = climb(ONE, Number(process.argv[4] ?? 1), process.argv[5] === 'easy', Number(process.env.CAP ?? 700)); console.log(q.done, q.t.toFixed(1), q.end, '| floors at', q.at.join(' '), '\n', q.fell.slice(0, 30).join('\n '), '\nstill', q.worst.toFixed(1), q.worstAt, 'hearts', q.hearts); }
else if (process.env.LOSE) for (const easy of [false, true]) { const L = Array.from({ length: 24 }, (_, k) => climb('sure', k + 1, easy, 700, 0, 150 + k * (TOP - 200) / 24)); console.log(easy ? 'easy' : 'normal', `a life lost at 24 heights: home ${L.filter((q) => q.done).length}/24`, L.map((q) => q.back).join('; '), L.filter((q) => !q.done).map((q) => q.end).join(' | ')); }
else if (process.env.CHEAT) for (const easy of [false, true]) on(easy, () => {
  // up without the stone, from every flight's ledges below it: hops, doubles, flicks at every wall
  const sim: any = new RealPlay(ID, 1); sim.safe = false; const p = sim.p, w = sim.e.pieces.find((q: any) => q.kind === 'ways'), r = rnd(7), best = Array(N).fill(0), up = Array(N).fill(0);
  for (let i = 0; i < N; i++) for (let g = 0; g < runs; g++) {
    const F = FLIGHTS[i], L = F.ledges.filter((l: any) => !l.easy || easy), l = L[g % 4 ? L.length - 1 : 0], u = l.at[0] + 4 + r() * (l.at[1] - l.at[0] - 8), hold = footOf(i) + F.out; w.runs[0].cracks.forEach((q: any) => Object.assign(q, { t: NaN, gone: 0 }));
    Object.assign(p, { x: TOWER78.x0 + (F.inside ? 640 - u : u), y: TOWER78.foot - footOf(i) - l.up, vx: 0, vy: 0, hp: 5, grounded: true, climbing: false, hanging: false }); sim.e.lives = 5; sim.frame({});
    let dir = r() < 0.5 ? 1 : -1; const flick = 4 + Math.floor(r() * 30), second = 6 + Math.floor(r() * 26), third = second + 6 + Math.floor(r() * 24), turn = 3 + Math.floor(r() * 40);
    for (let k = 0; k < 80; k++) { if (k === turn) dir = -dir; for (const q of w.runs[0].stones) Object.assign(q, { heard: NaN, out: 0, pushed: false, good: false, stay: 0 });
      sim.frame({ ...(dir > 0 ? { right: true } : { left: true }), press: k === 0 || k === second || k === third, jump: k < 10 || (k >= second && k < second + 12) || k >= third, punch: k === flick || k === flick + 14 });
      const h = TOWER78.foot - p.y; best[i] = Math.max(best[i], h - footOf(i)); if (p.grounded && h > hold + 20) { up[i]++; break; } }
  }
  const next = FLIGHTS.map((F: any) => Math.min(F.high, ...(F.then ?? []).map((q: any) => q.up)));
  console.log(easy ? 'easy' : 'normal', 'past the stone without it, by flight:', up.join(' '), '| his feet at most / the next hold:', best.map((q, i) => `${Math.round(q)}/${next[i]}`).join(' '));
});
else if (process.env.WILD) for (const easy of [false, true]) { const L = Array.from({ length: runs }, (_, k) => { const wild = 20 + (k % 4) * 20; return climb('sure', 500 + k, easy, 400 + wild, wild); }); console.log(easy ? 'easy' : 'normal', `after nonsense: home ${L.filter((q) => q.done).length}/${runs}`, L.map((q, k) => [q, 500 + k] as const).filter(([q]) => !q.done).slice(0, 6).map(([q, k]) => `${k}: ${q.end}`).join(' | ')); }
else for (const easy of [false, true]) for (const hand of (process.env.HAND ?? 'sure ordinary child').split(' ')) {
  const L = Array.from({ length: runs }, (_, k) => climb(hand, k + 1, easy, hand === 'slow' ? 1500 : 700)), ok = L.filter((q) => q.done).map((q) => q.t), W = [...L].sort((a, b) => b.worst - a.worst)[0], per = Array(N + 1).fill(0), why: any = {};
  L.forEach((q) => q.fell.forEach((z) => { per[Number(/^F(\d+)/.exec(z)![1]) - 1]++; why[z] = (why[z] ?? 0) + 1; }));
  console.log(easy ? 'easy  ' : 'normal', hand.padEnd(8), `home ${ok.length}/${runs}`, `time ${ok.length ? [Math.min(...ok), med(ok), Math.max(...ok)].map((q) => q.toFixed(0)).join('/') : '-'}`, `falls ${(per.reduce((a, b) => a + b, 0) / runs).toFixed(2)}`, `[${per.map((q) => (q / runs).toFixed(2)).join(' ')}]`, `waits ${L[0].waits.map((_: any, i: number) => (L.reduce((a, q) => a + q.waits[i], 0) / runs).toFixed(1)).join(' ')}`, `album ${L.filter((q: any) => q.got).length}`, `hearts ${(L.reduce((a, q) => a + q.hearts, 0) / runs).toFixed(2)}`, `still ${W.worst.toFixed(1)} (${W.worstAt})`, L.map((q, k) => [q, k + 1] as const).filter(([q]) => !q.done).slice(0, 3).map(([q, k]) => `${k}: ${q.end}`).join(' | '));
  if (process.env.WHY) console.log('   ', Object.entries(why).sort((a: any, b: any) => b[1] - a[1]).slice(0, Number(process.env.WHY)).map((q) => q.join(' x')).join('; '));
}
