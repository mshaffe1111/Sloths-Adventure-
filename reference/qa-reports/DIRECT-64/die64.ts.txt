import '../src/game/headlessDom.ts';
import { castRun } from './inspect/castBots.ts';
import { RealPlay } from '../src/game/realPlay.ts';
const [bot, s, seed, upto = '120'] = process.argv.slice(2);
const f0 = (RealPlay.prototype as any).frame; let n = 0, ln = '', px = 0, py = 0; const jumps: string[] = [];
(RealPlay.prototype as any).frame = function (pad: any) { f0.call(this, pad); n++; const p = this.p, x = Math.round(p.x), up = Math.round(1560 - p.y);
  if (n > 2 && Math.hypot(p.x - px, p.y - py) > 90) jumps.push(`${(n / 30).toFixed(1)}s ${Math.round(px)},${Math.round(1560 - py)} -> ${x},${up}`);
  px = p.x; py = p.y; if (n % 60 === 0) ln += ` ${(n / 30).toFixed(0)}:${x},${up}`; if (n > Number(upto) * 30) { console.log('path', ln); console.log('put back:', jumps.slice(0, 24).join(' | ')); process.exit(0); } };
const r = castRun(bot, s as any, '6-4', Number(seed), 'touch') as any; console.log('path', ln); console.log('moved:', jumps.slice(0, 20).join(' | ')); console.log(r.end, r.time);
