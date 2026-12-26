import '../src/game/headlessDom.ts';
import { castRun } from './inspect/castBots.ts';
import { RealPlay } from '../src/game/realPlay.ts';
// where each put-back came from: the last floor he stood on before it, and the time
const f0 = (RealPlay.prototype as any).frame; let g = [0, 0], px = 0, py = 0, n = 0, F: string[] = [];
(RealPlay.prototype as any).frame = function (pad: any) { f0.call(this, pad); n++; const p = this.p; if (n > 2 && Math.hypot(p.x - px, p.y - py) > 90) F.push(`${(n / 30).toFixed(0)}s ${g[0]},${g[1]}>${Math.round(px)},${Math.round(1560 - py)}`); px = p.x; py = p.y; if (p.grounded) g = [Math.round(p.x), Math.round(1560 - p.y)]; };
const [bots, a, b, s] = process.argv.slice(2);
for (const bot of bots.split(',')) for (let i = +a; i <= +b; i++) { n = 0; F = []; const r = castRun(bot, s as any, '6-4', i, 'touch') as any; console.log(bot, s, i, r.pass ? 'HOME' : r.end, Math.round(r.time), 'rescues', r.rescues, '|', F.join('  ')); }
