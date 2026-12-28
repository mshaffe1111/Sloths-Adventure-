import { RealPlay, type Pad } from '../../../../../src/game/realPlay.ts';
import { firstTimer } from '../../../../../tools/inspect/firsttimer.ts';
import { CAST_BOTS } from '../../../../../tools/inspect/castBots.ts';
const [set, sd, mode] = [process.argv[2], +process.argv[3], process.argv[4]], own = RealPlay.prototype.frame, W = set === 'normal' ? 3900 : 3775; let on = false;
RealPlay.prototype.frame = function (this: RealPlay, his: Pad = {}) {
  if (!on && this.p.x > W + 4 && this.p.x < W + 84 && this.p.y > 700 && this.p.y < 1225) { on = true;
    const chair = () => this.platforms.filter((q) => !q.broken && Math.abs(q.x - W) < 3 && q.width < 100).map((q) => Math.round(q.y)).join('/'), row: string[] = [`${set} ${sd} ${mode}: over the shaft at ${Math.round(this.p.x)},${Math.round(this.p.y)}`];
    for (let f = 0; f < 600; f++) { const c = f % 45; own.call(this, mode === 'still' ? {} : mode === 'left' ? { left: true } : mode === 'right' ? { right: true } : { left: true, jump: c < 40, press: c === 0 || c === 12 }); if (f % 30 === 0 && f < 330) row.push(`${Math.round(this.p.x)},${Math.round(this.p.y)}${this.p.grounded ? '' : '~'} chair ${chair()}`); }
    console.log(row.join(' | '), '=> 20 s:', Math.round(this.p.x), Math.round(this.p.y)); process.exit(0); }
  return own.call(this, his); };
firstTimer('7-3', sd, CAST_BOTS.adult[set as 'normal']!, { cap: 900, dotSetting: true }); console.log('never there');
