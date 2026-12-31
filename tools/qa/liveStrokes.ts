/**
 * THE SAME UNEVEN STROKES ON LIVE LEVELS (ENG-W5D, for the lead's order of 12-28, "one live level of each kind"): strokeTable.ts's fingers through the phone's own chain on the real stages, set down at places
 * found in each level's own data. Meant: how many were lost. Not meant: how many did something.
 *   npx tsx tools/qa/liveStrokes.ts [--n 60]
 */
import { TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import { drifts, finger, held, homes, rnd, rolls, runs, seed } from './strokeTable.ts';
import type { Platform, Vine } from '../../src/game/types.ts';

const i0 = process.argv.indexOf('--n'), N = i0 > 0 ? Number(process.argv[i0 + 1]) : 60, H = 600, sg = () => (rnd(0, 1) < 0.5 ? -1 : 1);
type E = Record<string, any>; // (the engine's insides, as the tests read them)
const L = (w: number) => w * rnd(0.2, 0.42), R = (w: number) => w * rnd(0.6, 0.85), any = (w: number) => (rnd(0, 1) < 0.5 ? L(w) : R(w)), quick = () => rnd(80, 160), sloppy = () => rnd(120, 350);
const down = (w: number, rest = rnd(0, 50)) => finger(1, any(w), H, { rest, d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) });
const down2 = (w: number) => [...runs(w), ...finger(2, R(w), H, { from: 500, d: rnd(38, 90), lean: 180 + rnd(-30, 30), ms: rnd(60, 220), hold: rnd(0, 200) })];
const creeps = (w: number) => finger(1, any(w), H, { rest: 600, d: rnd(12, 32), lean: rnd(-180, 180), ms: rnd(600, 1100), hold: rnd(0, 300) }), slips = (w: number) => finger(1, any(w), H, { rest: 0, d: rnd(8, 15), lean: rnd(-180, 180), ms: rnd(30, 90), hold: rnd(20, 400) });
type Place = { put(rig: TouchRig): boolean; did(rig: TouchRig): boolean };
const top = (r: TouchRig, x: number): Platform | undefined => (r.r.e as unknown as E).platforms.filter((q: Platform) => !(q as E).broken && x > q.x + 30 && x < q.x + q.width - 30).sort((a: Platform, b: Platform) => a.y - b.y).find((q: Platform) => q.width > 260);
let spot = 0;
const onVine: Place = { put(rig) { const v = trees(rig); if (!v) return false; rig.r.climb(v, Math.max(v.topY + 90, Math.min(v.bottomY - 60, (v.topY + v.bottomY) / 2))); return true; }, did: (rig) => !rig.p.climbing };
const trees = (rig: TouchRig): Vine | undefined => { const vs = ((rig.r.e as unknown as E).vines as Vine[]).filter((v) => v.vineType === 'tree_climb' && v.bottomY - v.topY > 200 && !(v as E).straight); return vs[spot % vs.length]; };
const foot: Place = { put(rig) { const v = trees(rig); if (!v) return false; const g = (rig.r.e as unknown as E).platforms.find((q: Platform) => v.x > q.x + 24 && v.x < q.x + q.width - 24 && q.y > v.topY + 150 && q.y <= v.bottomY + 30); if (!g) return false; rig.r.stand(v.x + rnd(-21, 21), g.y); return true; }, did: (rig) => !!rig.p.climbing };
const rope: Place = { put(rig) { const rs = (rig.r.e as unknown as E).ropes.filter((r: E) => r.x1 - r.x0 > 240 && !r.shut && !r.jerk), r = rs[spot % rs.length]; if (!r) return false; const x = (r.x0 + r.x1) / 2; rig.r.hang(r, x, r.y + 100); return true; }, did: (rig) => !rig.p.hanging };
const branch: Place = { put(rig) { const rs = (rig.r.e as unknown as E).clawRoots.filter((r: E) => r.tops?.length && !r.tap), r = rs[spot % rs.length]; if (!r) return false; const t = r.tops[0]; rig.r.stand((t.x0 + t.x1) / 2, r.y); for (let k = 0; k < 30 && !rig.p.hanging; k++) { rig.input.state.down = true; rig.run(34); } rig.input.state.down = false; rig.run(500); return !!rig.p.hanging; }, did: (rig) => !rig.p.hanging };
const ground = (x0: number): Place => ({ put(rig) { const x = x0 + (spot % 5) * 14, g = top(rig, x); if (!g) return false; rig.r.stand(x, g.y); return true; }, did: (rig) => !!rig.p.ducking });
const air: Place = { put(rig) { const x = 420, g = top(rig, x); if (!g) return false; rig.r.fly(x, g.y - 620, 0, 0, 0); return true; }, did: (rig) => !!(rig.p as unknown as E).diving };
const water: Place = { put(rig) { const e = rig.r.e as unknown as E, z = (e.openW?.row ?? e.openW)?.zones?.[0] ?? e.waters?.[0]; void z; return false; }, did: (rig) => ((rig.p as unknown as E).swim?.under ?? 0) > 0.5 };
void water;
const SET: Array<[string, string, Place, boolean, (w: number) => TouchEv[]]> = [
  ['1-4 vine', 'he lets go: a quick flick up and over', onVine, true, (w) => finger(1, L(w), H, { d: rnd(45, 100), lean: sg() * rnd(30, 65), ms: quick(), hold: 40 })],
  ['1-4 vine', 'he lets go: a resting thumb pulls up and over', onVine, true, (w) => finger(1, L(w), H, { rest: 600, d: rnd(45, 90), lean: sg() * rnd(30, 65), ms: quick(), hold: 60 })],
  ['1-4 vine', 'he takes it at its foot: a sloppy flick up', foot, true, (w) => finger(1, L(w), H, { d: rnd(40, 90), lean: rnd(-35, 35), ms: sloppy(), hold: rnd(0, 80) })],
  ['1-4 vine', 'he takes it at its foot: a slow swipe up', foot, true, (w) => finger(1, L(w), H, { d: rnd(40, 90), lean: rnd(-30, 30), ms: rnd(350, 600), hold: 200 })],
  ['1-4 vine', 'NOT MEANT, lets go: short quick climbing strokes that lean', onVine, false, (w) => finger(1, L(w), H, { d: rnd(20, 45), lean: sg() * rnd(20, 30), ms: rnd(80, 160), hold: rnd(0, 80) })],
  ['1-4 vine', 'NOT MEANT, lets go: a creep or a slip', onVine, false, (w) => (rnd(0, 1) < 0.5 ? creeps(w) : slips(w))],
  ['3-5 rope', 'he lets go: a pull down', rope, true, (w) => down(w)],
  ['3-5 rope', 'he lets go: the second thumb pulls down', rope, true, down2],
  ['3-5 rope', 'NOT MEANT, lets go: a creep or a slip', rope, false, (w) => (rnd(0, 1) < 0.5 ? creeps(w) : slips(w))],
  ['3-5 rope', 'NOT MEANT, lets go: he goes along it, the thumb drifting', rope, false, drifts],
  ['8-7 branch', 'he lets go: a pull down', branch, true, (w) => down(w)],
  ['8-7 branch', 'he lets go: the second thumb pulls down', branch, true, down2],
  ['8-7 branch', 'NOT MEANT, lets go: a creep or a slip', branch, false, (w) => (rnd(0, 1) < 0.5 ? creeps(w) : slips(w))],
  ['8-7 branch', 'NOT MEANT, lets go: he goes along it, the thumb drifting', branch, false, drifts],
  ...(['1-7', '4-10', '5-6', '6-1', '7-4'] as const).flatMap((id): Array<[string, string, Place, boolean, (w: number) => TouchEv[]]> => { const g = ground({ '1-7': 300, '4-10': 300, '5-6': 300, '6-1': 200, '7-4': 300 }[id]); return [
    [`${id} ground`, 'he ducks: a pull down', g, true, (w) => down(w)], [`${id} ground`, 'he ducks: the second thumb pulls down', g, true, down2],
    [`${id} ground`, 'NOT MEANT, ducks: a creep, a slip, a rolling thumb, one that goes home', g, false, (w) => { const u = rnd(0, 4); return u < 1 ? creeps(w) : u < 2 ? slips(w) : u < 3 ? rolls(w) : homes(w); }]]; }),
  ['1-7 air', 'he dives: a pull down', air, true, (w) => down(w, 0)],
];
for (const [where, name, at, meant, evs] of SET) {
  let bad = 0, n = 0, none = 0; seed(7);
  for (const w of [390, 844]) { let rig: TouchRig; try { rig = new TouchRig(where.split(' ')[0], 1, w); } catch (q) { console.log(where, String(q).slice(0, 80)); break; }
    for (let i = 0; i < N / 2; i++) { spot = i; rig.r.e.player.hp = 3; rig.clear(); if (!at.put(rig)) { none++; continue; } rig.clear(); rig.run(at === air ? 34 : 160); if (at.did(rig)) { none++; continue; } const list = i % 2 ? held(evs(w)) : evs(w); let did = false; rig.push(list); rig.run(Math.min(at === air ? 700 : 9999, list[list.length - 1].t + 300), () => { did ||= at.did(rig); }); n++; if (did !== meant) bad++; } }
  console.log(`${where.padEnd(11)} ${name.padEnd(74)} ${meant ? 'lost ' : 'wrong'} ${String(bad).padStart(3)} of ${n}${none ? `   (${none} could not be set down)` : ''}`);
}
process.exit(0);
