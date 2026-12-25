// pond.mts <setting> <N> <seeds>: hands at 2-2's first beat pond by the game's own touch, from the flag before it, real put-backs
const W='/tmp/claude-0/s/827842345022/scratchpad/rel/'; const { RealPlay } = await import(W+'src/game/realPlay.ts'); const { padShows } = await import(W+'src/game/pieces/padPiece.ts'); const { setDifficulty } = await import(W+'src/game/difficulty.ts'); const { GameEngine } = await import(W+'src/game/engine.ts');
const { BREATH_AIM } = await import(W+'src/game/breathAim.ts'); if (process.env.NEAR) (BREATH_AIM as any).near = +process.env.NEAR; const DAWDLE = +(process.env.DAWDLE ?? .6);
const [set='normal', N='60', SD='1', only=''] = process.argv.slice(2); const DT=1/30;
type H = { wait: boolean; late: number; halt: number; jit: number; hold: [number, number] };
const HANDS: Record<string, H> = {}; for (const wait of [true, false]) for (const halt of [0, .2, .3, .4, .5, .6]) HANDS[`${wait ? 'waits for the rise 0.3 late' : 'does not wait'}, stops ${halt} on each pad`] = { wait, late: wait ? .3 : halt, halt, jit: .06, hold: [.1, .3] };
export function episode(seed: number, h: H, z0: number, trace?: any[]) {
  let z = z0 * 7919 + 13; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; const bell = () => rnd() + rnd() - 1;
  setDifficulty(set as any); const sim: any = new RealPlay('2-2', seed), e = sim.e; sim.useRealInput(undefined, true); sim.safe = false; delete e.loseLife; let lost = 0; const ll = e.loseLife.bind(e), rp = e.rungPutBack.bind(e); e.loseLife = (r: string) => { e.lives = 9; ll(r); }; e.rungPutBack = (...a: any[]) => { lost++; rp(...a); };
  const P = [...sim.stage.platforms]; const row = P.filter((q: any) => q.pad?.clock?.startsWith(process.env.CLK)).sort((a: any, b: any) => a.x - b.x); const flag = Math.max(...sim.stage.checkpoints.map((c: any) => c.x).filter((x: number) => x < row[0].x));
  const sx = Math.max(flag - 60, row[0].x - 270); const y0 = P.filter((q: any) => q.type === 'solid' && q.x <= sx && q.x + q.width >= sx).sort((a: any, b: any) => a.y - b.y)[0].y;
  sim.stand(Math.max(flag - 60, row[0].x - 270), y0); sim.p.invincibleTimer = 0; sim.p.hp = 3; for (let i = 0; i < 20 + rnd() * 110; i++) sim.frame({}); // (a random breath the first time)
  const bank = P.filter((q: any) => q.type === 'solid' && !q.pad); const end = row[row.length - 1].x + row[row.length - 1].width + 70; const falls: number[] = []; let was = 0, stood = 0, on: any = null, press = 0, jumpAt = -1, seen = -1, tgt: any = null, lead = 0, was_l = 0; const T0 = sim.t; const dw: number[] = []; let hold = 0, idle = 0, stop = 0;
  for (let n = 0; n < 30 * 400; n++) {
    const p = sim.p; if (lost > was) { falls.push(Math.round(p.x)); was = lost; seen = -1; tgt = null; hold = 0; on = null; idle = DAWDLE * rnd(); } if (lost >= 25) return { dw, lost, ok: false, falls, s: sim.t - T0, said: sim.said.map((q: any) => q.text) };
    if (p.grounded && p.x > end + 25 && !e.isGameOver) return { dw, lost, ok: true, falls, s: sim.t - T0, said: sim.said.map((q: any) => q.text) };
    const here = p.grounded ? P.find((q: any) => q.id === sim.standingOn) : null; let pad: any = {};
    if (here) { if (on !== here) { if (here.pad) dw.push(0); on = here; stood = 0; seen = -1; jumpAt = -1; lead = 14 + 12 * rnd(); stop = h.halt * (.6 + .8 * rnd()); } stood += DT; if (here.pad) dw[dw.length - 1] += DT; hold = 0;
      const edge = Math.max(here.x + here.width, ...P.filter((q: any) => q.type === 'solid' && Math.abs(q.y - here.y) < 3 && !q.pad && !here.pad && q.x <= here.x + here.width + 2 && q.x > here.x).map((q: any) => q.x + q.width));
      const nx = P.filter((q: any) => q !== here && q.x > edge + 10 && q.x < edge + 200 && Math.abs(q.y - p.y) < 70 && q.type).sort((a: any, b: any) => a.x - b.x)[0];
      const to = edge - p.x, press_ = lead + 30 + p.vx * h.jit * bell();
      if (!nx || !(nx.pad || here.pad)) pad = { right: true };
      else if (!here.pad) { // the bank or the island
        const s = padShows(nx) ?? { solid: true, tell: 0 };
        if (h.wait) { if (to > 40) pad = { right: true }; else { if (!s.solid) seen = 0; else if (seen >= 0) seen += DT; if (seen > h.late + .1 * rnd()) { pad = { right: true }; if (to < 34) pad.press = true; } } }
        else if (h.halt) { if (to > 40) pad = { right: true }; else { jumpAt = jumpAt < 0 ? 0 : jumpAt + DT; if (jumpAt > stop) pad = { right: true, press: true }; } }
        else { pad = { right: true }; if (to < press_) pad.press = true; }
      } else if (stood < stop) pad = to < 34 && p.vx > 60 ? { left: true } : {}; else { pad = { right: true }; if (h.halt ? to < 60 : to < press_) pad.press = true; }
      if (pad.press) { tgt = nx; hold = h.hold[0] + (h.hold[1] - h.hold[0]) * rnd(); pad.jump = true; }
    } else if (tgt && !e.isGameOver) { hold -= DT; const far = p.x + p.vx * .2; pad = far < tgt.x + tgt.width * (tgt.pad ? .55 : .3) ? { right: true } : far > tgt.x + tgt.width * .85 ? { left: true } : {}; if (hold > 0) pad.jump = true; } else pad = {};
    if (idle > 0 && !e.down && !e.isGameOver) { idle -= DT; pad = {}; }
    trace?.push([+(sim.t-T0).toFixed(2), Math.round(p.x), Math.round(p.y), here?.id ?? -1, JSON.stringify(pad), lost]); sim.frame(pad);
  }
  return { lost, ok: false, falls, s: 400 };
}
if (only === 'trace') { const tr: any[] = []; const q = episode(+SD, Object.values(HANDS)[+N], 3, tr); console.log(JSON.stringify(q)); let l = ''; for (const r of tr) { const k = `${r[3]}${r[4]}${r[5]}`; if (k !== l) console.log(r.join(' ')); l = k; } }
else for (const [name, h] of Object.entries(HANDS)) for (const sd of SD.split(',')) { const R = []; for (let i = 1; i <= +N; i++) R.push(episode(+sd, h, i)); if (process.env.SAID) console.log([...new Set(R.flatMap((q: any) => q.said ?? []))]); const L = R.map((q) => q.lost).sort((a, b) => a - b); console.log(`${set} seed ${sd} | ${name}: stands ${(() => { const d = R.flatMap((q: any) => q.dw ?? []).sort((a: number, b: number) => a - b); return d[d.length >> 1]?.toFixed(2); })()} s, over ${R.filter((q) => q.ok).length}/${N}, falls first try over ${L.filter((x) => !x).length}, mean ${(L.reduce((a, b) => a + b, 0) / +N).toFixed(2)}, median ${L[L.length >> 1]}, most ${L[L.length - 1]}, 4+ ${L.filter((x) => x >= 4).length}, 10+ ${L.filter((x) => x >= 10).length}`); }
