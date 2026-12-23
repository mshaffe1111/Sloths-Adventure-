import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
setDifficulty('normal');
// how forgiving is a hop: of many ways to press, the share that lands. He starts in the middle of the seat, steers at the next one and lets go over it
const hop = (seat: number, col: number, up: number, k: number, edge: number, a: number, b: number) => { const sim = new RealPlay('5-4', 1); sim.safe = false; const P = sim.platforms; const [A, B] = P.filter((q) => q.height <= 30 && q.width > 80); for (const q of P) if (q !== A && q !== B) q.y = 6000;
  A.x = 6000; A.y = 900; A.width = B.width = seat; B.x = 6000 + k * col; B.y = 900 - up; sim.stand(6000 + seat / 2, 900); let j = -1; const mid = B.x + seat / 2;
  for (let i = 0; i < 90; i++) { const p = sim.p; if (j < 0 && i > 2 && (k === 0 || 6000 + seat - p.x <= edge)) j = i; const u = j < 0 ? -1 : i - j; const go = k > 0 && p.x < mid - 10, back = u > 0 && p.x > mid + 10;
    sim.frame({ right: go, left: back, press: u === 0 || (b > 0 && u === b), jump: u >= 0 && (u < a || (b > 0 && u >= b && u < b + 10)) }); if (u > 3 && sim.p.grounded) return sim.standingOn === B.id; if (sim.p.y > 990) return false; } return false; };
for (const [seat, col, up] of [[64, 50, 60], [84, 50, 80]]) { const row: string[] = [];
  for (const k of [0, 1, 2, 3, 4]) for (const two of [false, true]) { let n = 0, ok = 0; for (const e of [2, 14, 28, 60]) for (const a of [3, 5, 7, 10, 14]) for (const b of two ? [8, 12, 16, 20, 24] : [0]) { n++; if (hop(seat, col, up, k, e, a, b)) ok++; } row.push(`${k}${two ? 'x2' : ''}:${Math.round((100 * ok) / n)}%`); }
  console.log(`seat ${seat} col ${col} up ${up}  columns over: ${row.join('  ')}`); }
