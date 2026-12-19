// the lead's ask (4:38 PM): a miss on the crumble ring lands on ring 1; he climbs back; are the ledges he broke whole again?
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { ringY, START, MOVES } from '../../src/game/direct/level49.ts';
const r = new RealPlay('4-9', 1);
const y2 = ringY(2), y1 = ringY(1);
const run = { x0: START[2] + MOVES.crumble.at[1].at };
const frag = () => r.platforms.filter((p) => p.type === 'fragile' && p.y === y2 && p.x >= run.x0 && p.x < run.x0 + 1200).sort((a, b) => a.x - b.x);
const L = frag();
console.log('run B ledges', L.map((p) => `${p.x}..${p.x + p.width}`).join(' '));
// stand on the third ledge and wait: it breaks under him, he falls
r.stand(L[2].x + L[2].width / 2, y2);
let t = 0;
while (t < 4 && !(r.p.grounded && Math.abs(r.p.y - y1) < 2)) { r.frame({}); t += 1 / 30; }
console.log(`fell: feet y ${Math.round(r.p.y)} (ring 1 ${y1}) at ${t.toFixed(2)} s; died ${r.died}; broken ${frag().map((p) => (p.broken ? 'X' : 'o')).join('')}`);
// walk back left to the back-up vine and climb it (Up held), as a player would
const vine = r.vines.filter((v) => v.x < run.x0 && v.x > run.x0 - 400).sort((a, b) => b.x - a.x)[0];
console.log('back-up vine at', vine?.x);
let walked = 0;
while (r.p.x > vine.x + 4 && walked < 10) { r.frame({ left: true }); walked += 1 / 30; }
let up = 0;
while (!(r.p.grounded && Math.abs(r.p.y - y2) < 2) && up < 10) { r.frame({ up: true }); up += 1 / 30; }
console.log(`walked ${walked.toFixed(1)} s, climbed ${up.toFixed(1)} s: feet y ${Math.round(r.p.y)} (ring 2 ${y2}), grounded ${r.p.grounded}`);
// he walks right to the run's near edge: are the ledges whole?
let w2 = 0;
while (r.p.x < run.x0 - 20 && w2 < 10) { r.frame({ right: true }); w2 += 1 / 30; }
console.log(`back at the run's edge x ${Math.round(r.p.x)} after ${(t + walked + up + w2).toFixed(1)} s in all: ledges ${frag().map((p) => (p.broken ? 'X(broken)' : 'o(whole)')).join(' ')}`);
// and if he waits there, in view of them, 40 s more?
for (let i = 0; i < 40 * 30; i++) r.frame({});
console.log(`after 40 s more standing at the edge: ${frag().map((p) => (p.broken ? 'X' : 'o')).join('')}`);
