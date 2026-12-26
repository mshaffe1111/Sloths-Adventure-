/**
 * HOW FAR HE CAN CARRY OVER A SHUT WEB LAID BESIDE A LIANA (ENG-W5E; the lead, 12-22: "measure the liana case too"): flown in the REAL engine as
 * skipflight.ts flies bark to bark. A measurement only: nothing in the game reads it.
 *  off: he hangs on the liana, lets go at every moment of its swing, presses again at every moment after, leaf held: how far past the liana's
 *       middle a bark's lip may be and still catch him, for each height of that bark against the liana's FOOT (px, up +)
 *  on:  he runs off a bark, best jump and second jump, leaf held: how far from the lip the liana's middle may be and still be caught, for each
 *       height of the liana's foot over that bark (px, up +), the liana at any moment of its swing
 *   npx tsx tools/engine/swingflight.ts off|on normal|easy [liana length]
 */
import { fly, onBare, type Flight } from './skipflight.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import type { Platform, Vine } from '../../src/game/types.ts';
import { TIMED, vineAngle } from '../../src/game/physics.ts';

const X = 6000, FOOT = 3000;
const bank = (id: number, x: number, y: number, width: number) => ({ id, x, y, width, height: 1200, type: 'solid', style: 'moss_stone' }) as Platform;
const liana = (x: number, foot: number, L: number): Vine => ({ id: 1, x, topY: foot - L, bottomY: foot, vineType: 'swing_liana' }) as Vine;
type Way = { t: number; second: number; len: number };

function off(sim: RealPlay, w: Way, L: number, far: { gap: number; rise: number } | null): { path: Array<[number, number]>; landed: boolean } {
  const v = liana(X, FOOT, L);
  sim.bare(far ? [bank(2, X + far.gap, FOOT - far.rise, 1600)] : [], [v]);
  sim.swing(v, { angle: 0, omega: 0, len: w.len, t: w.t });
  const path: Array<[number, number]> = [];
  let k = -1;
  for (let i = 0; i < 260; i++) {
    // (a few frames on the liana first, facing the way he will go: the grab's own grace, 0.25 s)
    if (k < 0 && i >= 10) k = 0; else if (k >= 0) k++;
    const go = k === 0 || k === w.second;
    sim.frame({ right: true, jump: w.second > 0 ? k >= 0 : k === 0, press: go });
    if (k === 0 && sim.p.isVineSwinging) return { path: [], landed: false };
    if (k >= 0) path.push([sim.p.x - X, FOOT - sim.p.y]);
    if (far && k > 1 && sim.p.grounded && Math.abs(sim.p.y - (FOOT - far.rise)) < 2) return { path, landed: true };
    if (FOOT - sim.p.y < -520) break;
  }
  return { path, landed: false };
}

const [mode, s, l] = process.argv.slice(2) as ['off' | 'on', 'normal' | 'easy', string?];
const L = Number(l ?? 400);
onBare(s, (sim) => {
  if (mode === 'off') {
    const rises = [-400, -320, -240, -160, -80, 0, 80, 160], all: Array<{ w: Way; path: Array<[number, number]> }> = [];
    const at = (p: Array<[number, number]>, rise: number) => Math.max(-1e4, ...p.filter(([, y]) => y >= rise - 30).map(([x]) => x));
    for (const len of [L - 20, L * 0.75, L * 0.5]) {
      const first: Array<{ w: Way; d: number }> = [];
      for (let t = 0; t < TIMED.period; t += 1 / 15) for (const second of [12, 24, 36]) { const w = { t, second, len }; first.push({ w, d: at(off(sim, w, L, null).path, -160) }); }
      const ts = [...new Set(first.sort((a, b) => b.d - a.d).map((q) => q.w.t))].slice(0, 6);
      for (const t of ts) for (const dt of [0, 1 / 30]) for (let second = 2; second <= 70; second++) { const w = { t: t + dt, second, len }; all.push({ w, path: off(sim, w, L, null).path }); }
    }
    // (and the plain swing: one press at any moment of the forward swing, no second jump, no leaf: how far)
    const plain: number[] = [];
    for (let t = 0; t < TIMED.period; t += 1 / 15) { const r = off(sim, { t, second: -1, len: L * 0.75 }, L, null); if (r.path.length) plain.push(Math.round(at(r.path, -160))); }
    plain.sort((a, b) => a - b);
    console.log(`PLAIN ${s} liana ${L}: one press, nothing held, to a bark 160 under the foot: middle ${plain[plain.length >> 1]}, best ${plain.at(-1)} (${plain.length} moments of a swing)`);
    const out = rises.map((rise) => {
      const best = all.map(({ w, path }) => ({ w, x: at(path, rise) })).sort((a, b) => b.x - a.x).slice(0, 16);
      let lo = 0, by: Way | null = null;
      for (const { w, x } of best) for (let gap = Math.ceil(x + 44); gap > lo && gap > x - 120; gap -= 4) if (off(sim, w, L, { gap, rise }).landed) { lo = gap; by = w; break; }
      return `${rise}:${lo}${by ? `(grip ${Math.round(by.len)})` : ''}`;
    });
    console.log(`OFF ${s} liana ${L}: bark against the foot : lip past the liana's middle\n  ${out.join('  ')}`);
  } else {
    const LIP = 3000, all: Array<{ f: Flight; path: Array<[number, number]> }> = [];
    for (const late of [0, 2, 4, 6]) for (let second = 2; second <= 80; second += 2) { const f = { late, second, off: 1 }; all.push({ f, path: fly(sim, f, null).path }); }
    // (the liana's place from his path: at each frame, every moment of its swing; the best few then flown at the real liana)
    const out = [-120, -80, -40, 0, 40, 80, 120, 160, 180, 200, 220, 240, 260, 280].map((up) => {
      const tries: Array<{ f: Flight; d: number; t: number }> = [];
      const probe = liana(0, 0, L); sim.bare([], [probe]);
      for (const { f, path } of all) for (const [k, [x, y]] of path.entries()) for (let c = 0; c < TIMED.period; c += TIMED.period / 16) {
        const a = vineAngle(probe, c), dy = up + L - y; // his height under the liana's top
        if (dy < -15) continue;
        // along the hanging line at that angle: across = dx cos a - dy sin a within grabX, along within its length
        const dx = (-TIMED.grabX + 1 + dy * Math.sin(a)) / Math.cos(a), along = dx * Math.sin(a) + dy * Math.cos(a);
        if (along < -15 || along > L + 30) continue;
        tries.push({ f, d: x - dx, t: c - k / 30 });
      }
      let lo = 0;
      for (const { f, d, t } of tries.sort((a, b) => b.d - a.d).slice(0, 40)) for (let D = Math.floor(d / 4) * 4; D > lo && D > d - 60; D -= 4) if (caught(sim, f, LIP + D, up, t)) { lo = D; break; }
      return `${up}:${lo}`;
    });
    console.log(`ON ${s} liana ${L}: its foot over the bark : the liana's middle past the lip\n  ${out.join('  ')}`);
  }
});

/** the same run and jump as skipflight's `fly`, with a real liana in the way: does he end up holding it? */
function caught(sim: RealPlay, f: Flight, x: number, up: number, t0: number): boolean {
  const LIP = 3000, FLOOR = 3000;
  sim.bare([bank(1, LIP - 1200, FLOOR, 1200)], [liana(x, FLOOR - up, L)]);
  sim.stand(LIP - 420, FLOOR);
  sim.vineClock = ((t0 % TIMED.period) + TIMED.period) % TIMED.period;
  let k = -1, past = 0;
  for (let i = 0; i < 300; i++) {
    const pad: { right: boolean; press?: boolean; jump?: boolean } = { right: true };
    if (k < 0) {
      if (sim.p.x + sim.p.vx / 30 > LIP + 19 || past) past++;
      if (past > f.late) { k = 0; pad.press = pad.jump = true; }
    } else { k++; pad.jump = !(f.second > 0 && k >= f.second - f.off && k < f.second); if (k === f.second) pad.press = pad.jump = true; }
    sim.frame(pad);
    if (sim.p.isVineSwinging) return true;
    if (FLOOR - sim.p.y < -500) return false;
  }
  return false;
}
