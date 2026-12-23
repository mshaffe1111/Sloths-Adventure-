import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { GameEngine } from '../../../../src/game/engine.ts';
setDifficulty('normal');
type Any = any;
const SEAT = 84, COL = 50, ROW = 80;
const wall = (order: number[], down: boolean) => { const sim = new RealPlay('5-4', 1) as Any; sim.safe = false; const e = sim.e as Any;
  e.updateCamera = (GameEngine.prototype as Any).updateCamera.bind(e); const P = sim.platforms as Any[]; const thin = P.filter((q) => q.height <= 30 && q.width > 60 && Math.abs(q.width - 96) > 1 && !q.broken).slice(0, 7); if (thin.length < 7) console.log(P.filter((q: Any) => q.height <= 30).length); if (thin.length < 7) throw new Error('few ' + thin.length);
  for (const q of P) if (!thin.includes(q)) q.y = 9000; return { sim, e, thin }; };
const X0 = 6000, TOP = 900;
for (const [w, h, name] of [[844, 390, 'sideways'], [782, 288, 'lowest sideways'], [390, 844, 'upright']] as const) for (const mode of ['down', 'up'] as const) for (const [on, order] of [['nearest first', [2, 1, 3, 0, 4]], ['widest', [0, 4, 1, 3, 2]], ['left to right', [0, 1, 2, 3, 4]]] as const) {
  const { sim, e, thin } = wall([...order], mode === 'down'); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
  // rows from the top: the ledge, five seats, the bank
  const seq = mode === 'down' ? [...order].reverse() : [...order]; const lay: Array<[number, number, number]> = [];
  const cx = (c: number) => X0 + (c - 2) * COL;
  if (mode === 'down') { lay.push([X0 - 42, TOP, 84]); seq.forEach((c, i) => lay.push([cx(c) - SEAT / 2, TOP + (i + 1) * ROW, SEAT])); lay.push([X0 - 60, TOP + 6 * ROW, 500]); }
  else { lay.push([X0 - 60, TOP + 480, 120]); seq.forEach((c, i) => lay.push([cx(c) - SEAT / 2, TOP + 480 - (i + 1) * ROW, SEAT])); lay.push([X0 - 60, TOP, 500]); }
  lay.forEach(([x, y, ww], i) => { Object.assign(thin[i], { x, y, width: ww }); });
  sim.stand(lay[0][0] + lay[0][2] / 2, lay[0][1]); for (let i = 0; i < 75; i++) sim.frame({});
  const out: string[] = []; const C = e.camera; let miss = '';
  for (let k = 0; k < 6; k++) {
    const p = sim.p, below = C.y + C.viewportHeight - lay[k][1], above = lay[k][1] - C.y; const n = lay[k + 1], nx = n[0] + n[2] / 2;
    const n2 = lay[Math.min(k + 2, 6)]; const vis = (q: number[]) => q[0] > C.x && q[0] + q[2] < C.x + C.viewportWidth;
    out.push(`${k}: ${mode === 'down' ? 'under him ' + below.toFixed(0) : 'clear over his feet ' + (above - (h > w ? 140 : 112) / e.zoom).toFixed(0)}${vis(n) && vis(n2) ? '' : ' CUT AT THE SIDE'}`);
    // go: down he steps off and steers; up he jumps
    let u = 0, ok = false; for (; u < 75; u++) { const q = sim.p; const on = q.grounded && q.y < n[1] - 40, L0 = lay[k][0], R0 = L0 + lay[k][2]; const offR = Math.abs(nx - R0) <= Math.abs(nx - L0); const right = mode === 'down' && on ? offR : q.x < nx - 10, left = mode === 'down' && on ? !offR : q.x > nx + 10; const wide = Math.abs(nx - lay[k][0] - lay[k][2] / 2) > 160;
      const jump = mode === 'up' || wide; sim.frame({ right, left, press: jump && (u === 1 || (wide && mode === 'up' && u === 15)), jump: jump && u >= 1 && (u < 10 || (wide && mode === 'up' && u >= 15 && u < 25)) });
      if (u > 5 && sim.p.grounded && Math.abs(sim.p.y - n[1]) < 3) { ok = true; break; } }
    if (!ok) { miss = ` STOPPED at ${k} (${sim.p.x.toFixed(0)},${sim.p.y.toFixed(0)})`; break; }
    for (let i = 0; i < 12; i++) sim.frame({}); }
  console.log(`${name} ${mode} ${on}: view ${C.viewportWidth.toFixed(0)}x${C.viewportHeight.toFixed(0)}; ${out.join(' | ')}${miss}`); }
