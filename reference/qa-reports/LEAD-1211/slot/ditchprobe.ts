import { RealPlay } from '../src/game/realPlay.ts';
for (const setting of ['normal', 'easy'] as const) {
  for (const c of [1700, 3700, 5200, 7200]) {
    for (const mode of ['walk', 'walk-then-hop']) {
      const rp = new RealPlay('3-7', 1, undefined as any);
      (rp as any).e?.setDifficulty?.(setting);
      rp.stand(c - 140, 850);
      let minY = 0, fell = false, out = '';
      for (let f = 0; f < 120; f++) {
        const inDitch = Math.abs(rp.p.x - c) < 30 && rp.p.y > 880;
        const pad = mode === 'walk-then-hop' && inDitch && f % 20 === 0 ? { right: true, jump: true, press: true } : { right: true };
        rp.frame(pad);
        if (rp.p.y > 1000) { fell = true; }
        if (f % 10 === 0) out += ` ${Math.round(rp.p.x)},${Math.round(rp.p.y)}`;
      }
      console.log(setting, 'ditch', c, mode, fell ? 'FELL UNDER THE ROOF' : 'stayed up', '|', out);
    }
  }
}
