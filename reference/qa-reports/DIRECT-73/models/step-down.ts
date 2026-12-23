import '../../../../src/game/headlessDom.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
setDifficulty('normal');
const go = (from: number, k: number, wait: number, late: number, hop: boolean) => { const sim = new RealPlay('5-4', 1) as any; sim.safe = false; const P = sim.platforms; const [A, B] = P.filter((q: any) => q.height <= 30 && q.width > 60 && Math.abs(q.width - 96) > 1 && !q.broken); for (const q of P) if (q !== A && q !== B) q.y = 6000;
  A.width = from; A.x = 6000 - from / 2; A.y = 900; B.width = 84; B.x = 6000 + k * 50 - 42; B.y = 980; sim.stand(6000, 900); const mid = 6000 + k * 50; let off = -1;
  for (let i = 0; i < 90; i++) { const p = sim.p; if (off < 0 && (!p.grounded) && i > 5) off = i; const air = off >= 0 && i - off >= late; const edge = 6000 + from / 2 - p.x < wait;
    sim.frame({ right: i > 5 && (!air || p.x < mid - 10), left: air && p.x > mid + 10, press: hop && off < 0 && edge && i > 5, jump: hop && ((off < 0 && edge) || (off >= 0 && i - off < 3)) }); if (off >= 0 && i > off + 2 && sim.p.grounded) return sim.standingOn === B.id; if (sim.p.y > 1100) return false; } return false; };
for (const from of [84, 120]) console.log('stepping down 80 from a ledge', from, 'wide:', [0, 1, 2, 3, 4].map((k) => { const s = (hop: boolean) => { let n = 0, ok = 0; for (const w of [4, 14, 26]) for (const l of [0, 2, 4, 6]) { n++; if (go(from, k, w, l, hop)) ok++; } return Math.round(100 * ok / n); }; return `${k} columns: walks off ${s(false)}%, a small hop ${s(true)}%`; }).join(' | '));
