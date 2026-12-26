import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
let best = 9999;
for (const x of [32300, 33000, 34000, 34150, 34340, 35000, 36000]) for (const dir of [-1, 0, 1]) for (const dbl of [0, 6, 10, 14]) {
  const r = new RealPlay('4-9', 1);
  r.stand(x, 1050);
  let minY = 1050;
  for (let f = 0; f < 90; f++) {
    const pad: any = { left: dir < 0, right: dir > 0, jump: true };
    if (f === 0) pad.press = true;
    if (dbl && f === dbl - 1) pad.jump = false;
    if (dbl && f === dbl) pad.press = true;
    r.frame(pad); minY = Math.min(minY, r.p.y);
  }
  best = Math.min(best, minY);
  if (r.p.grounded && r.p.y < 1000) console.log(`UP: from x ${x} dir ${dir} dbl ${dbl}: stands at y ${r.p.y} x ${Math.round(r.p.x)}`);
}
console.log(`highest feet from block 82 (top y 1050): ${Math.round(best)} (the ring above is y 780)`);
