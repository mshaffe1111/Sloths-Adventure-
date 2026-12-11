import { humGain } from '../../../../../src/game/humPoint.ts';
import { X, Y } from '../../../../../src/game/direct/level37.ts';
const h = X.hum; const mid = 45;
const at = { spawn: [X.spawn, Y.hub - mid], 'roof over the hub (on R1 by the knot)': [X.knot, Y.roof - 100], mouth: [X.mouth, Y.far - mid], nook: [X.heart, Y.nook - mid], 'hall end': [X.chasm[0] - 100, Y.hub - mid] } as const;
for (const [k, [x, y]] of Object.entries(at)) { const d = Math.hypot(x - h.x, y - h.y); console.log(`${k.padEnd(40)} d ${Math.round(d)}  normal ${humGain(d, false, h.reach).toFixed(3)}  easy ${humGain(d, true, h.reach).toFixed(3)}`); }
