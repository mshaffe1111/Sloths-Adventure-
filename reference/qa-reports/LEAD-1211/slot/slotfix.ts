import { RealPlay } from '../src/game/realPlay.ts';
for (const h of [40, 60, 80, 120]) {
  for (const [c, dir] of [[5200, 'R'], [5200, 'L'], [7200, 'R']] as const) {
    const rp = new RealPlay('3-7', 1);
    for (const p of rp.platforms) if (p.y === 850 && p.height === 40) p.height = h;
    rp.stand(dir === 'R' ? c - 140 : c + 140, 850);
    let fell = false, out = '';
    for (let f = 0; f < 90; f++) { rp.frame(dir === 'L' ? { left: true } : { right: true }); if (rp.p.y > 1000) fell = true; if (f % 15 === 0) out += ` ${Math.round(rp.p.x)},${Math.round(rp.p.y)}`; }
    // then a hop out: does a plain jump still get him out of the ditch onto the roof?
    rp.frame({ jump: true, press: true, right: dir === 'R', left: dir === 'L' });
    for (let f = 0; f < 40; f++) rp.frame({ jump: f < 8, right: dir === 'R', left: dir === 'L' });
    console.log('shelf h', h, 'ditch', c, dir, fell ? 'FELL' : 'held', '| then hop ->', Math.round(rp.p.x), Math.round(rp.p.y), '|', out);
  }
}
