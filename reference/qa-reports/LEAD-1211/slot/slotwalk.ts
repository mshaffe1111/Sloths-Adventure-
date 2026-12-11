import { RealPlay } from '../src/game/realPlay.ts';
const [id, xs, ys, dir] = process.argv.slice(2);
const rp = new RealPlay(id, 1);
rp.stand(+xs, +ys);
let out = '';
for (let f = 0; f < 90; f++) { rp.frame(dir === 'L' ? { left: true } : { right: true }); if (f % 10 === 0) out += ` ${Math.round(rp.p.x)},${Math.round(rp.p.y)}`; }
console.log(id, xs, ys, dir, '|', out);
