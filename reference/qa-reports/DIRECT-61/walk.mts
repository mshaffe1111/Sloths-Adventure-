// the breaking walk flown by 240 random thumbs a setting: does anyone get over it, past the wall, or stay dry?
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
const { MARKS_61, WALK } = await import('/home/user/Sloths-Adventure-/src/game/direct/level61.ts');
const { RealPlay } = await import('/home/user/Sloths-Adventure-/src/game/realPlay.ts');
const { setDifficulty } = await import('/home/user/Sloths-Adventure-/src/game/difficulty.ts').catch(() => ({ setDifficulty: null as any }));
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
for (const d of ['normal', 'easy']) {
  setDifficulty?.(d); const [W0, W1] = (MARKS_61 as any)[d].walk, G = W1 + WALK.gate.w;
  const out: Record<string, number> = {}; let waded = 0, t0 = Infinity, t1 = 0, far = 0, hi = Infinity; const xs: number[] = [];
  for (let n = 0; n < 240; n++) {
    const g: any = new (RealPlay as any)('6-1', 1); g.safe = false; g.stand(W0 - 120, 1600 - WALK.ledge);
    let hold = 0, next = 6 + Math.floor(rnd() * 40), wet = -1, on = -1; const back = rnd() < 0.3, still = rnd() < 0.15 ? 30 + Math.floor(rnd() * 60) : 0;
    for (let i = 0; i < 260 && wet < 0; i++) {
      const press = i === next; if (press) { hold = 4 + Math.floor(rnd() * 50); next = i + (rnd() < 0.5 ? 6 + Math.floor(rnd() * 20) : 20 + Math.floor(rnd() * 50)); }
      const p = g.p; if (on < 0 && p.grounded && p.x > W0 && p.y > 1100) on = i;
      g.frame({ right: !(still && on >= 0 && i < on + still) && !(back && on >= 0), left: back && on >= 0, press, jump: hold-- > 0 });
      far = Math.max(far, p.x); if (p.x > W1 - 90) hi = Math.min(hi, p.y);
      if (p.swim || (p.grounded && p.y > 1610)) { wet = i; if (!p.swim) waded++; t0 = Math.min(t0, (i - Math.max(on, 0)) / 30); t1 = Math.max(t1, (i - Math.max(on, 0)) / 30); xs.push(Math.round(p.x)); }
    }
    const k = wet >= 0 ? 'in the pool' : g.p.y < 1600 && g.p.x > G ? 'OVER THE WALL' : `dry at x ${Math.round(g.p.x)} y ${Math.round(1600 - g.p.y)}`;
    out[k] = (out[k] ?? 0) + 1;
  }
  xs.sort((a, b) => a - b); console.log(d, JSON.stringify(out), 'boards to water', t0.toFixed(2), 'to', t1.toFixed(2), 's; lands x', xs[0], xs[xs.length >> 1], xs[xs.length - 1], 'on the sandy shelf', waded, 'highest by the wall', Math.round(1600 - hi), 'over the water');
}
