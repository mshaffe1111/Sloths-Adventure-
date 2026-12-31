/**
 * A PULL DOWN, ON EVERY LEVEL (ENG-W5D, 12-30; the lead: "whole and proven, all levels where one can duck"): he stands where the level sets him down, and on up to four of its other floors, both ways up; pulls
 * that are meant, and thumbs that sag, settle, turn or drift and mean none, through the phone's own chain (touchRig.ts).
 *   npx tsx tools/qa/duckEverywhere.ts [--only 3-5] [--part i/n] [--json]
 */
import { TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import { drifts, finger, held, homes, rnd, rolls, runs, seed } from './strokeTable.ts';
import type { Platform } from '../../src/game/types.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; }, H = 600, L = (w: number) => w * 0.3, R = (w: number) => w * 0.7;
const steer = (w: number, d: number, then: Array<[number, number, number]>, id = 1): TouchEv[] => { const out: TouchEv[] = [{ t: 0, k: 'd', id, x: L(w), y: H }]; let t = 0, x = L(w), y = H; for (const [ms, dx, dy] of [[90, 44 * d, 0], [500, 0, 0], ...then] as Array<[number, number, number]>) { const t0 = t; for (t += 12; t < t0 + ms; t += 12) { const u = (t - t0) / ms; out.push({ t, k: 'm', id, x: x + dx * u + rnd(-0.6, 0.6), y: y + dy * u + rnd(-0.6, 0.6) }); } t = t0 + ms; x += dx; y += dy; } out.push({ t: t + 4, k: 'u', id, x, y }); return out; };
const MEANT: Array<[string, (w: number) => TouchEv[]]> = [
  ['50 px down, right half', (w) => held(finger(1, R(w), H, { rest: 20, d: 50, lean: 180, ms: 120, hold: 60 }))], ['50 px down, left half', (w) => held(finger(1, L(w), H, { rest: 20, d: 50, lean: 180, ms: 120, hold: 60 }))], ['a resting thumb, 45 px down', (w) => held(finger(1, R(w), H, { rest: 600, d: 45, lean: 170, ms: 120, hold: 30 }))],
  ['he runs, the other thumb pulls down', (w) => [...runs(w), ...finger(2, R(w), H, { from: 500, d: 50, lean: 185, ms: 120, hold: 60 })]], ['he runs, the same thumb pulls down', (w) => steer(w, 1, [[120, 0, 50], [120, 0, 0]])],
];
const NOT: Array<[string, (w: number) => TouchEv[]]> = [
  ['he runs to the right, the thumb sags 40 px in 1.2 s', (w) => steer(w, 1, [[1200, 6, 40]])], ['he runs to the right, it sags 30 px in 0.4 s', (w) => steer(w, 1, [[400, 4, 30], [300, 0, 0]])], ['he runs, and turns in an arc', (w) => steer(w, 1, [[90, -20, 34], [90, -70, 6], [300, 0, 0]])],
  ['a thumb lands, settles 18 px, lies', (w) => finger(1, L(w), H, { rest: 60, d: 18, lean: 180, ms: 90, hold: 400 })], ['to and fro, rolling down', rolls], ['he runs, the thumb drifting', drifts], ['he hops and hops, the thumb going home', homes],
];
const LV = Array.from({ length: 10 }, (_, w) => Array.from({ length: 10 }, (_, n) => `${w + 1}-${n + 1}`)).flat(), only = arg('--only'), [pi, pn] = (arg('--part') ?? '1/1').split('/').map(Number), out: Array<{ level: string; spots: number; meant: number[]; not: number[]; of: number; why: string }> = [];
for (const level of LV.filter((l, i) => (only ? only.split(',').includes(l) : i % pn === pi - 1))) {
  const meant = MEANT.map(() => 0), not = NOT.map(() => 0); let of = 0, spots = 0, gone = 0, why = '';
  try { for (const w of [390, 844]) { const rig = new TouchRig(level, 1, w), e = rig.r.e as unknown as { platforms: Platform[] }, p = rig.p; rig.run(1500);
    // (where the level sets him down, and floors he can stand on for a while: flat, wide, solid, nothing on them that moves him)
    const wide = e.platforms.filter((q) => q.type === 'solid' && !q.broken && q.width >= 420 && !(q as unknown as { moving?: unknown }).moving).sort((a, b) => a.x - b.x), at: Array<{ x: number; y: number }> = [{ x: p.x, y: p.y }]; for (let k = 1; k <= 4 && wide.length; k++) { const q = wide[Math.floor((wide.length * k) / 5)]; at.push({ x: q.x + 160, y: q.y }); }
    for (const spot of at) { const put = () => { p.hp = 5; (p as unknown as { invincible?: number }).invincible = 9; p.climbing = p.hanging = false; rig.clear(); rig.r.stand(spot.x, spot.y); rig.run(300); return p.grounded && Math.abs(p.y - spot.y) < 30 && Math.abs(p.x - spot.x) < 60; };
      // (does he stand there, and duck at all, with the key held? A place where nothing makes him duck is none for this)
      if (!put()) continue; rig.input.state.down = true; let can = false; rig.run(200, () => { can ||= !!p.ducking; }); rig.input.state.down = false; if (!can) { why = 'does not duck there with the key either'; continue; } spots++;
      const go = (evs: TouchEv[]) => { if (!put()) return null; let d = false; rig.push(evs); /* (till the last finger is up: one that lies on would run him on into the next) */ rig.run(Math.max(...evs.map((q) => q.t)) + 250, () => { d ||= !!p.ducking; }); return d; };
      of++; MEANT.forEach(([, s], k) => { seed(7 + k); const d = go(s(w)); if (d) meant[k]++; else if (d === null) gone++; }); NOT.forEach(([, s], k) => { seed(70 + k); if (go(s(w))) not[k]++; }); } } } catch (q) { why = String(q).slice(0, 120); }
  out.push({ level, spots, meant, not, of, why }); if (!process.argv.includes('--json')) console.log(`${level.padEnd(5)} ${String(spots).padStart(2)} places | meant ${meant.join(' ')} of ${of} | not meant ${not.join(' ')} ${spots ? '' : why}${gone ? `, ${gone} pulls not made: he could not be set down again` : ''}`);
}
if (process.argv.includes('--json')) console.log(JSON.stringify(out)); else { const s = (k: 'meant' | 'not', i: number) => out.reduce((a, q) => a + q[k][i], 0), n = out.reduce((a, q) => a + q.of, 0); console.log(`\n${out.filter((q) => q.spots).length} levels, ${n} places`); MEANT.forEach(([a], i) => console.log(`${a.padEnd(56)} ducks ${s('meant', i)} of ${n}`)); NOT.forEach(([a], i) => console.log(`NOT MEANT: ${a}`.padEnd(68) + `ducks ${s('not', i)} of ${n}`)); }
process.exit(0);
