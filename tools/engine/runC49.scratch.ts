// the lead's 6:16 PM: can a person cross run C (ring 2's third crumbling run, 150 px hops on Normal) inside the 1.1 s hold? A scripted thumb
// on the real engine (RealPlay with the game's InputEngine, touch: every press held at least MIN_TOUCH_JUMP_HOLD_MS), Normal and Easy:
//  'run'  : hold right the whole way, jump at each ledge's edge
//  'beat' : on each ledge stop a beat (BEAT s), then run to its edge and jump
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { LEVEL_49, ringY, START, MOVES } from '../../src/game/direct/level49.ts';
const BEAT = Number(process.env.BEAT ?? 0.3);
for (const s of ['normal', 'easy'] as const) for (const style of ['run', 'beat'] as const) for (const hold of [0.25, 0.45]) {
  setDifficulty(s);
  const r = new RealPlay('4-9', 1);
  r.useRealInput(undefined, false);
  const y2 = ringY(2), y1 = ringY(1);
  const runAt = START[2] + MOVES.crumble.at[2].at;
  const L = r.platforms.filter((p) => p.type === 'fragile' && p.y === y2 && p.x >= runAt && p.x < runAt + 1300).sort((a, b) => a.x - b.x);
  const after = r.platforms.find((p) => p.y === y2 && p.type === 'solid' && p.x >= L[L.length - 1].x + L[L.length - 1].width - 1 && p.x < L[L.length - 1].x + 400)!;
  r.wait(2);
  r.stand(runAt - 260, y2);
  let t = 0, jumpT = -1, waitT = 0, on = -2, result = 'timeout';
  const edgeOf = () => { const fl = r.platforms.filter((p) => !p.broken && p.y === y2 && p.x <= r.p.x + 2 && p.x + p.width >= r.p.x - 2)[0]; return fl ? fl.x + fl.width : null; };
  while (t < 14) {
    const ground = r.p.grounded && Math.abs(r.p.y - y2) < 2;
    const idx = L.findIndex((p) => r.p.x >= p.x - 2 && r.p.x <= p.x + p.width + 2);
    if (ground && idx !== on && idx >= 0) { on = idx; waitT = style === 'beat' ? BEAT : 0; }
    let right = true, jump = false, press = false;
    if (ground && waitT > 0) { right = false; waitT -= 1 / 30; }
    const edge = ground ? edgeOf() : null;
    if (ground && right && edge !== null && edge - r.p.x < 14 && r.p.x < after.x - 30 && jumpT < 0) { jumpT = 0; press = true; }
    if (jumpT >= 0) { jump = jumpT < hold; jumpT += 1 / 30; if (jumpT > hold + 0.1 && r.p.grounded) jumpT = -1; }
    r.frame({ right, jump, press });
    t += 1 / 30;
    if (r.p.grounded && Math.abs(r.p.y - y1) < 2) { result = `FELL to the zone at x ${Math.round(r.p.x)} (on ledge ${on + 1})`; break; }
    if (r.p.grounded && Math.abs(r.p.y - y2) < 2 && r.p.x > after.x + 40) { result = `ACROSS in ${t.toFixed(2)} s`; break; }
  }
  console.log(`${s} ${style} (jump held ${hold} s${style === 'beat' ? `, a ${BEAT} s beat on each ledge` : ''}): ${L.length} ledges ${L[0].x}..${L[L.length - 1].x + L[L.length - 1].width}, hops ${L.slice(1).map((p, i) => p.x - L[i].x - L[i].width).join('/')}: ${result}`);
}
