import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
for (const x of [34200, 34290]) {
  const r = new RealPlay('4-9', 1);
  r.fly(x, 780, 0, 0, 0);
  let t = 0; while (t < 4 && !r.p.grounded) { r.frame({}); t += 1 / 30; }
  console.log(`drop at x ${x} from y 780: grounded ${r.p.grounded} at x ${Math.round(r.p.x)} y ${Math.round(r.p.y)} on platform ${r.standingOn} after ${t.toFixed(2)} s`);
}
