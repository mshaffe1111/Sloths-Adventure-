/**
 * FROM THE FINGER TO HIM (ENG-W5D, for the lead's order of 12-30: "a little bit more touch reactive", Matt on 9-3): how long after a thumb begins its stroke the recogniser says what it means, and how long till he
 * moves, on a virtual clock through the phone's own chain (touchRig.ts). A phone holds a finger's first 15 px back (strokeTable.ts `held`), and reports every 8 or 17 ms; the game steps every 33 ms: each stroke is made at
 * twelve places in that beat, on two phones, and the table gives the middle one and the slowest.
 *   npx tsx tools/qa/touchSpeed.ts [--json]
 * What a phone adds after that (the picture, its glass) is the same before and after a change of the rules, and is not in it.
 */
import { TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import type { Platform, Rope, Vine } from '../../src/game/types.ts';
const Y = 2000, floor = { id: 1, x: 0, y: Y, width: 4000, height: 600, type: 'solid' } as Platform, V = (id: number, x: number, top = Y - 700, bottom = Y) => ({ id, x, topY: top, bottomY: bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' }) as unknown as Vine;
const rope = { id: 9, x0: 3000, x1: 3600, y: Y - 360, sag: 0 } as unknown as Rope;
/** legs [ms, dx, dy], straight, as a phone says them */
function line(id: number, x: number, y: number, legs: Array<[number, number, number]>, from = 0, lift = true): TouchEv[] {
  const out: TouchEv[] = [{ t: from, k: 'd', id, x, y }]; let t = from, px = x, py = y, free = false;
  for (const [ms, dx, dy] of legs) { const t0 = t; for (t += 12; t < t0 + ms + 6; t += 12) { const u = Math.min(1, (t - t0) / ms), nx = px + dx * u, ny = py + dy * u; free ||= Math.hypot(nx - x, ny - y) >= 15; if (free) out.push({ t, k: 'm', id, x: nx, y: ny }); } t = t0 + ms; px += dx; py += dy; }
  if (lift) out.push({ t: t + 4, k: 'u', id, x: px, y: py }); return out;
}
interface Kind { name: string; at: 'floor' | 'foot' | 'vine' | 'rope' | 'air'; evs(w: number): TouchEv[]; /** its stroke begins (ms) */ off?: number; /** he has answered */ did(r: TouchRig, was: { x: number; y: number }): boolean }
const R = (w: number) => w * 0.7, L = (w: number) => w * 0.3;
const up = (n: string, px: number, ms: number, x = R): Kind => ({ name: `flick up, ${px} px in ${ms} ms${x === L ? ', left' : ''}`, at: 'floor', evs: (w) => line(1, x(w), 600, [[ms, 0, -px]]), did: (r) => !r.p.grounded });
const KINDS: Kind[] = [
  { name: 'tap, 60 ms', at: 'floor', evs: (w) => line(1, R(w), 600, [[60, 0, 0]]), did: (r) => !!r.p.punching },
  { name: 'tap, 120 ms', at: 'floor', evs: (w) => line(1, R(w), 600, [[120, 0, 0]]), did: (r) => !!r.p.punching },
  { name: 'tap, 120 ms, left', at: 'floor', evs: (w) => line(1, L(w), 600, [[120, 0, 0]]), did: (r) => !!r.p.punching },
  up('', 64, 80), up('', 64, 80, L), up('', 45, 120), up('', 45, 120, L), up('', 60, 250),
  { name: 'he runs, the other thumb flicks up, 45 px in 120 ms', at: 'floor', off: 600, evs: (w) => [...line(1, L(w), 600, [[90, 44, 0], [1300, 0, 0]]), ...line(2, R(w), 600, [[120, 0, -45]], 600)], did: (r) => !r.p.grounded },
  { name: 'he runs, the same thumb flicks up, 45 px in 120 ms', at: 'floor', off: 690, evs: (w) => line(1, L(w), 600, [[90, 44, 0], [600, 0, 0], [120, 0, -45], [300, 0, 0]]), did: (r) => !r.p.grounded },
  { name: 'sets out: a swipe, 45 px in 90 ms', at: 'floor', evs: (w) => line(1, L(w), 600, [[90, 45, 0], [500, 0, 0]]), did: (r, q) => r.p.x > q.x + 1 },
  { name: 'sets out: a slow push, 45 px in 300 ms', at: 'floor', evs: (w) => line(1, L(w), 600, [[300, 45, 0], [500, 0, 0]]), did: (r, q) => r.p.x > q.x + 1 },
  { name: 'turns, 60 px back in 120 ms', at: 'floor', off: 690, evs: (w) => line(1, L(w), 600, [[90, 44, 0], [600, 0, 0], [120, -60, 0], [500, 0, 0]]), did: (r) => r.p.vx < 0 },
  { name: 'stops: he lifts his thumb', at: 'floor', off: 690, evs: (w) => line(1, L(w), 600, [[90, 44, 0], [600, 0, 0]]), did: (r) => !r.input.state.right },
  { name: 'takes hold of a vine at its foot, 50 px in 120 ms', at: 'foot', evs: (w) => line(1, R(w), 600, [[120, 0, -50], [300, 0, 0]]), did: (r) => !!r.p.climbing },
  { name: 'lets go of a vine, 60 px over in 120 ms', at: 'vine', evs: (w) => line(1, R(w), 600, [[120, 38, -46]]), did: (r) => !r.p.climbing },
  { name: 'climbs, 50 px up in 200 ms, held', at: 'vine', evs: (w) => line(1, R(w), 600, [[200, 0, -50], [400, 0, 0]]), did: (r, q) => r.p.y < q.y - 1 },
  { name: 'ducks, 50 px down in 120 ms', at: 'floor', evs: (w) => line(1, R(w), 600, [[120, 0, 50]]), did: (r) => !!r.p.ducking },
  { name: 'ducks, the running thumb, 50 px down in 120 ms', at: 'floor', off: 690, evs: (w) => line(1, L(w), 600, [[90, 44, 0], [600, 0, 0], [120, 0, 50], [200, 0, 0]]), did: (r) => !!r.p.ducking },
  { name: 'lets go of a rope, 50 px down in 120 ms', at: 'rope', evs: (w) => line(1, R(w), 600, [[120, 0, 50]]), did: (r) => !r.p.hanging },
];
/** what he is told that means something (a jump help's own ticks and the end of things are not it) */
const out: Array<{ name: string; of: number; none: number; said: number; saidMost: number; moves: number; movesMost: number }> = [], mid = (a: number[]) => [...a].sort((p, q) => p - q)[a.length >> 1];
for (const K of KINDS) { const said: number[] = [], moves: number[] = []; let none = 0, of = 0;
  for (const w of [390, 844]) { const rig = new TouchRig('3-5', 1, w); rig.r.bare([floor], [V(1, 1500)], [rope]);
    for (let i = 0; i < 12; i++) { const p = rig.p, e = rig.r.e as unknown as { lastReleasedVineId: number | null; vineCooldownTimer: number }; of++;
      p.climbing = false; rig.r.stand(K.at === 'foot' || K.at === 'vine' ? 1500 : 700, Y); p.vx = p.vy = 0; p.facing = 1; p.punching = false; rig.clear(); rig.run(700 + i * 2.78); e.lastReleasedVineId = null; e.vineCooldownTimer = 0;
      if (K.at === 'vine') { rig.r.climb(rig.r.vines[0], Y - 350); rig.run(100); } if (K.at === 'rope') { rig.r.hang(rope, 3300, Y - 260); rig.run(500); }
      const t0 = rig.now + (K.off ?? 0); let was = { x: p.x, y: p.y }, at = NaN; rig.said.length = 0; rig.push(K.evs(w)); if (K.off) { rig.run(K.off - 0.01); was = { x: p.x, y: p.y }; } const n = rig.said.length;
      rig.run(900, () => { if (Number.isNaN(at) && K.did(rig, was)) at = rig.now; });
      if (Number.isNaN(at)) { none++; continue; } moves.push(at - t0); const f = rig.said.slice(n).filter((q) => q.t <= at && !/feedback|jumpUp|jumpRelease/.test(q.what)); said.push((f.length ? f[f.length - 1].t : at) - t0);
    } }
  out.push({ name: K.name, of, none, said: Math.round(mid(said)), saidMost: Math.round(Math.max(...said)), moves: Math.round(mid(moves)), movesMost: Math.round(Math.max(...moves)) });
}
if (process.argv.includes('--json')) console.log(JSON.stringify(out)); else for (const q of out) console.log(`${q.name.padEnd(54)} said after ${String(q.said).padStart(4)} ms (${q.saidMost}), he moves after ${String(q.moves).padStart(4)} ms (${q.movesMost})${q.none ? `, NOTHING ${q.none} of ${q.of}` : ''}`);
process.exit(0);
