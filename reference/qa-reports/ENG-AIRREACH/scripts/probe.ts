// real engine flights in open air: how far (centre past the lip) at each height, late presses, thumb held or lifted, and the climb's stale coyote
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
const P = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as any;
const LIP = 3000, Y = 5000;
for (const [s, st] of [['normal', '3-6'], ['normal', '1-1'], ['easy', '3-6']] as const) {
  setDifficulty(s as any); const r: any = new RealPlay(st, 1); r.bare([P(1, 100, Y, LIP - 100, 600)]); const p = r.p;
  for (let i = 0; i < 5; i++) r.frame({});
  const t0 = Date.now(); let n = 0; const res: string[] = [];
  for (const lift of [false, true]) for (const late of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    // at the lip by the engine's own run: set just inside so the last grounded frame ends a hair inside the overhang
    r.stand(LIP - 60, Y); Object.assign(p, { vx: 285, vy: 0, jumpsLeft: 2, facing: 1 }); let air = 0, pressed = false, was = NaN, t = 0, jl = 0, x0 = 0, yy = 0; const far: number[] = [];
    for (let f = 0; f < 90; f++) {
      const willLeave = p.grounded && p.x > LIP + 2; const now = !pressed && (late === 0 ? willLeave : air === late);
      r.frame({ right: !(lift && pressed), ...(now ? { press: true, jump: true } : pressed ? { jump: true } : {}) }); n++;
      if (now) { pressed = true; x0 = p.x; yy = p.y; jl = p.jumpsLeft; }
      air = p.grounded ? 0 : air + 1; if (!pressed && p.grounded) was = p.x;
      if (pressed && p.y >= Y && p.vy > 0 && !far.length) far.push(p.x - LIP);
      if (p.y > Y + 300) break;
    }
    res.push(`${lift ? 'lift' : 'hold'} late${late}: ground jump ${jl === 1} from ${(was - LIP).toFixed(1)}, level at ${(far[0] ?? NaN).toFixed(1)}`);
  }
  console.log(s, st, 'refined', r.e.refined, 'ms/frame', ((Date.now() - t0) / n).toFixed(3)); console.log(res.join('\n'));
  // the climb: entered from the ground, then a leap, then a press k frames later
  const v = { id: 9, x: 2000, topY: Y - 400, bottomY: Y, vineType: 'tree_climb' } as any; r.bare([P(1, 100, Y, LIP - 100, 600)], [v]);
  for (const k of [2, 3, 4, 5, 6, 7, 8]) { r.stand(2000, Y); for (let i = 0; i < 3; i++) r.frame({}); for (let i = 0; i < 40; i++) r.frame({ up: true }); const c = p.climbing, y0 = p.y; r.frame({ right: true, press: true, jump: true }); const vy0 = p.vy, vx0 = p.vx; let o = '';
    let top = 0; for (let f = 1; f < 60 && p.y < Y - 5; f++) { r.frame({ right: f < 1, ...(f === k ? { press: true, jump: true } : { jump: true }) }); if (f === k) o = `press ${k} after the leap: vy ${p.vy.toFixed(0)} jumpsLeft ${p.jumpsLeft}`; top = Math.max(top, y0 - p.y); }
    if (k < 9) console.log('climb', c, 'leap', vx0, vy0, o, 'rise', top.toFixed(0), 'vx kept', p.vx.toFixed(0)); }
}
