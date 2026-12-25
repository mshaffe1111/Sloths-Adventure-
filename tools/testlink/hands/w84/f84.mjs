// node film.mjs <port> <name> '<js moves>' : h, s helpers; pictures while waiting
import { mk } from '../me.mjs'; import fs from 'fs'; const [,, port, name, code0] = process.argv, code = `const NAME='${name}';` + ['lib84', 'leg1', 'road', 'home'].map((n) => fs.readFileSync(new URL(n + '.txt', import.meta.url), 'utf8')).join('\n') + code0, h = mk(+port);
const st = async (ms, every = 300) => { let s; for (let t = 0; t < ms; t += every) { s = await h.do(`wait ${every}`); await h.pic(name); } console.log(s.t.toFixed(1), s.x, s.y, s.ground, 'hp', s.hp); return s; };
const flick = (x = 0) => process.env.TAP ? h.do('down b .78 .75; wait 60; up b') : h.do(`down b .78 .75; move b ${x} -56 34`), up = (f) => h.do(`up ${f}`), push = (d) => h.do(`down a .22 .75; move a ${40 * d} 0 34`);
const pg = async () => console.log(await h.read(`document.body.innerText.replace(/\\n/g,"/")`)); 
await new (Object.getPrototypeOf(async () => {}).constructor)('h', 'st', 'flick', 'up', 'push', 'pg', code)(h, st, flick, up, push, pg);
