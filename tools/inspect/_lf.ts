import '../../src/game/headlessDom.ts';
const { CAST_BOTS } = await import('./castBots.ts'); const { firstTimer, freshPhone } = await import('./firsttimer.ts'); const { setDifficulty } = await import('../../src/game/difficulty.ts');
const [st, bot, s, seed, kn, X0, X1] = process.argv.slice(2); freshPhone(s as any); setDifficulty(s as any);
let was = false, f = 0, x0 = 0, y0 = 0, gx = 0, gy = 0, g0 = true, sw = false; const out: string[] = [];
const r: any = firstTimer(st, +seed, (CAST_BOTS as any)[bot][s], { cap: 1200, dotSetting: true, realInput: true, knows: kn.split('+'), onFrame: (sim: any) => { f++; const p = sim.p, on = !!sim.e.glide?.on; if (p.x < +X0 || p.x > +X1) return;
  if (p.isVineSwinging) { sw = true; gx = p.x; gy = p.y; } if (p.grounded) { if (!g0 && Math.abs(p.y - gy) > 130) out.push(`${(f / 30).toFixed(1)} DOWN from ${gx.toFixed(0)},${gy.toFixed(0)}${sw ? '(swing)' : ''} to ${p.x.toFixed(0)},${p.y.toFixed(0)}`); gx = p.x; gy = p.y; sw = false; } g0 = p.grounded || p.climbing;
  if (on && !was) { x0 = p.x; y0 = p.y; out.push(`${(f / 30).toFixed(1)} LEAF at ${p.x.toFixed(0)},${p.y.toFixed(0)} v ${p.vx.toFixed(0)},${p.vy.toFixed(0)} from ${gx.toFixed(0)},${gy.toFixed(0)}${sw ? '(swing)' : ''}`); } if (!on && was) out[out.length - 1] += ` .. ${p.x.toFixed(0)},${p.y.toFixed(0)}${p.grounded ? 'G' : ''}`; was = on; } });
console.log(st, bot, seed, r.end, r.rescues, r.rescueXs.join(' '), r.rescueWhat.join(';').slice(0, 200)); console.log(out.join('\n'));
