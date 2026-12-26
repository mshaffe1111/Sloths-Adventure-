/**
 * 8-1: HE STAYS ON THE LEAF, IT SHAKES, HE JUMPS: DOES HE GET ANYWHERE (ENG-BOTS2). From every leaf the builder's hand comes to after the throw's lesson, in the level itself, the light as it is when he gets there: from there
 * the thumb is taken over. He stands till it shakes, jumps `react` s later, and steers `how`:
 *   sees   for a leaf that he saw open 0.3 s ago, or the next bough, the farthest on that he can still reach; his second jump when he is about to fall under it
 *   on     he only holds on to the right (up a climb: to the next leaf's side), and flicks once more at the top
 *   npx tsx tools/inspect/stay81.ts [--seeds 6] [--setting normal,easy]
 */
import '../../src/game/headlessDom.ts';
import { chairToy, inPlace } from '../../src/game/direct/chairsToy.ts';
import { SUN_PAINT_TOY, sunPaintLayout } from '../../src/game/direct/sunHarness.ts';
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { SunHand } from './sunHand.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
type How = 'sees' | 'on';
function stay(setting: 'normal' | 'easy', seed: number, leaf: number, react: number, how: How): 'on' | 'same tree' | 'lost' | 'never shook' | null {
  let r!: RealPlay; inPlace('8-1', 1, (q) => { q.useRealInput(undefined, true); q.safe = false; }, () => { r = chairToy(SUN_PAINT_TOY, sunPaintLayout, setting); });
  const P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, L = S.row.leaves, T = S.row.trees, p = r.p, h = new SunHand(P, 9, seed % 2 ? 'on' : 'up', seed), falls = () => P.log.filter((q) => q.what === 'falls').length, w = (i: number) => (L[i].w ?? 112) / 2;
  const at = () => (p.grounded && !p.climbing ? L.findIndex((l, i) => Math.abs(l.x - p.x) < w(i) + 20 && Math.abs(l.y - p.y) < 6) : -1);
  for (let t = 0; t < 240 * 30 && at() !== leaf; t++) { if (S.tree > (L[leaf].of ?? 0)) return null; r.frame(h.pad(p as never)); } if (at() !== leaf) return null;
  const tree = S.tree, lost = falls(); let t = 0; for (; t < 8 * 30 && S.leaves[leaf].is !== 'folds'; t++) { r.frame(Math.abs(p.x - L[leaf].x) > 30 ? (p.x < L[leaf].x ? { right: true } : { left: true }) : {}); if (falls() > lost) return 'lost'; } if (S.leaves[leaf].is !== 'folds') return 'never shook';
  const up = !!T[tree + 1] && T[tree + 1].y < T[tree].y - 500, past: string[][] = [], next = T[tree + 1]; for (let i = 0; i < Math.round(react * 30); i++) r.frame({});
  const spots = () => { const seen = past[Math.max(0, past.length - 10)] ?? S.leaves.map((l) => l.is); return [...L.map((l, i) => ({ x: l.x, y: l.y, half: w(i), i })).filter((q) => q.i !== leaf && (L[q.i].of === tree || L[q.i].of === tree + 1) && !L[q.i].kept && !L[q.i].lamp && seen[q.i] === 'open'), ...(next ? [{ x: next.x, y: next.y, half: (next.w ?? 150) / 2, i: -1 }] : [])]; };
  for (let k = 0; k < 150; k++) {
    past.push(S.leaves.map((l) => l.is)); if (falls() > lost) return 'lost'; if (S.tree > tree) return 'on';
    if (k > 8 && p.grounded) { const a = at(); if (a !== leaf || S.leaves[leaf].is === 'open') return 'same tree'; }
    if (k === 0) { r.frame({ press: true, jump: true, ...(up ? {} : { right: true }) }); continue; }
    const secs = (y: number, vy: number, y0: number) => { const d = y - y0, q = vy * vy + 5000 * d; return q < 0 ? -1 : (-vy + Math.sqrt(q)) / 2500; }, reach = (q: { x: number; y: number; half: number }, jump: boolean) => { const t1 = jump ? secs(q.y, -840, p.y) : secs(q.y, p.vy, p.y); return t1 > 0 && Math.abs(q.x - p.x) - q.half + 14 < 270 * t1; };
    if (how === 'on') { const side = up ? L.map((l) => l).filter((l) => l.of === tree && l.y < p.y - 40).sort((a, b) => b.y - a.y)[0] ?? next : null, d = side ? side.x - p.x : 1; r.frame({ ...(Math.abs(d) < 14 && side ? {} : d > 0 ? { right: true } : { left: true }), jump: p.vy < 0, press: p.vy > -30 && p.jumpsLeft > 0 }); continue; }
    const far = (q: { x: number; y: number }) => (up ? -q.y : q.x), all = spots(), easy = all.filter((q) => reach(q, false)).sort((a, b) => far(b) - far(a))[0], hard = p.jumpsLeft > 0 ? all.filter((q) => reach(q, true)).sort((a, b) => far(b) - far(a))[0] : undefined;
    const to = p.vy < -150 ? (hard ?? easy) : easy && !(hard && far(hard) > far(easy) + 60) ? easy : hard ?? easy; if (!to) { r.frame({ right: !up, press: p.vy > 0 && p.jumpsLeft > 0, jump: true }); continue; }
    const dx = to.x - p.x, stop = (p.vx * p.vx) / 2400, need = to === hard && to !== easy && p.vy > -60; r.frame({ ...(Math.abs(dx) < 12 + (Math.sign(dx) === Math.sign(p.vx) ? stop : 0) ? {} : dx > 0 ? { right: true } : { left: true }), press: need, jump: need || p.vy < 0 });
  }
  return 'same tree';
}
const N = Number(arg('seeds', '6')), only = arg('leaves', '');
for (const s of arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>) {
  const row = (sunPaintLayout(s).beats.find((b) => (b as unknown as { sun?: unknown }).sun) as unknown as { sun: { trees: Array<{ throws?: true }>; leaves: Array<{ of?: number; way?: string; x: number; y: number; kept?: unknown; lamp?: unknown; shelf?: unknown; wood?: unknown }> } }).sun, told = row.trees.findIndex((t) => t.throws);
  let bad = 0; const tot = { sees: [0, 0], on: [0, 0] };
  row.leaves.forEach((l, i) => {
    if (l.of === undefined || l.of <= told || l.kept || l.lamp || (only && !only.split(',').includes(String(i)))) return; const got = (how: How) => { const q: Record<string, number> = {}; for (let k = 1; k <= N; k++) for (const react of [0.15, 0.3, 0.5]) { const z = stay(s, k, i, react, how); if (z) q[z] = (q[z] ?? 0) + 1; } return q; };
    const a = got('sees'), b = got('on'), n = (q: Record<string, number>) => Object.values(q).reduce((x, y) => x + y, 0); tot.sees[0] += a.lost ?? 0; tot.sees[1] += n(a); tot.on[0] += b.lost ?? 0; tot.on[1] += n(b);
    if ((a.lost ?? 0) + (b.lost ?? 0) + (a['never shook'] ?? 0)) { bad++; console.log(`${s} leaf ${i} (tree ${l.of}, ${l.way ?? 'both'}, x ${l.x}, y ${l.y}): who looks loses ${a.lost ?? 0} of ${n(a)}${a['never shook'] ? `, never shook ${a['never shook']}` : ''}; who only holds on ${b.lost ?? 0} of ${n(b)}`); }
  });
  console.log(`${s}: ${bad} leaves cost somebody something; in all, who looks loses ${tot.sees[0]} of ${tot.sees[1]}, who only holds on ${tot.on[0]} of ${tot.on[1]}`);
}
