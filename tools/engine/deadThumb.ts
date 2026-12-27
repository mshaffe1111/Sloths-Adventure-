/**
 * THE DEAD LEFT THUMB (DIRECT-63's find, for ENG-W6LIGHTS; the lead, 12-24): two thumbs on the phone's own gesture reader, the left one pushed right in the end. In how many orders does Pokey stand
 * all the same? The right thumb rests, THEN slides up, and is taken for the steering one; the left one counts as the punching one, and stays so when the right one lifts.
 *   npx tsx tools/engine/deadThumb.ts [--stage 1-1]      exit 1 while any order leaves him standing
 */
import { TouchRig, stroke } from '../../src/game/touchRig.ts';
const i = process.argv.indexOf('--stage'), stage = i > 0 ? process.argv[i + 1] : '1-1', LX = 97, LY = 658, RX = 304, RY = 607;
const left = (id: number) => stroke(id, [[0, LX, LY], [2, LX + 24, LY], [4, LX + 52, LY]], false), flick = (id: number) => stroke(id, [[0, RX, RY], [6, RX, RY - 110]], false);
type Rig = InstanceType<typeof TouchRig>; const at = (k: 'd' | 'm' | 'u', id: number, x: number, y: number) => [{ t: 0, k, id, x, y }];
const ORDERS: Record<string, (g: Rig, a: number, b: number) => void> = {
  'left runs, right flicks and stays, left lifts, left again': (g, a, b) => { g.push(left(1)); g.run(120); g.push(flick(2)); g.run(a); g.push(at('u', 1, LX + 52, LY)); g.run(b + 1); g.push(left(3)); },
  'left runs, right rests, left lifts, left again': (g, a, b) => { g.push(left(1)); g.run(120); g.push(at('d', 2, RX, RY)); g.run(a); g.push(at('u', 1, LX + 52, LY)); g.run(b + 1); g.push(left(3)); },
  'left first, then the right rests': (g, a, b) => { g.push(left(3)); g.run(b + 1); g.push(at('d', 2, RX, RY)); g.run(a); },
  'the right rests, then left': (g, a, b) => { g.push(at('d', 2, RX, RY)); g.run(a + b + 1); g.push(left(3)); },
  'THE RIGHT RESTS, SLIDES UP, then left': (g, a, b) => { g.push(at('d', 2, RX, RY)); g.run(a); g.push(at('m', 2, RX, RY - 110)); g.run(b + 1); g.push(left(3)); },
};
let n = 0, bad = 0;
for (const [name, order] of Object.entries(ORDERS)) { const hit: string[] = [];
  for (const a of [0, 30, 80, 150, 250, 400, 600, 900]) for (const b of [0, 10, 40, 100, 250]) for (const lifts of [false, true]) {
    const g = new TouchRig(stage, 1, 390), p = g.p; g.run(300); order(g, a, b); n++;
    // (`lifts`: the right thumb goes up after 0.4 s, the left one keeps pushing)
    g.run(400); if (lifts) { g.push(at('u', 2, RX, RY)); g.run(100); } const x0 = p.x; let far = 0; for (let k = 0; k < 14; k++) { p.invincibleTimer = 1e9; g.run(100); far = Math.max(far, Math.abs(p.x - x0)); }
    if (far < 60) { bad++; hit.push(`${a}/${b}${lifts ? ' right lifted' : ''}`); }
  }
  console.log(`${stage} ${name}: he stands in ${hit.length} of 80${hit.length ? ` (ms rested / ms till the left: ${hit.slice(0, 6).join(', ')}${hit.length > 6 ? ' ...' : ''})` : ''}`); }
console.log(`${bad} of ${n}`); process.exit(bad ? 1 : 0);
