/** "Up or on?" played by the reading hand, five ways (sunHand.ts):  npx tsx tools/inspect/sunGames.ts [first] [plays] [style] */
import { guideCard } from '../../src/game/guideShown.ts';
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { SUN } from '../../src/game/sunLeaves.ts';
import { SUN_TOY, sunLayout, type SunToy } from '../../src/game/direct/sunHarness.ts';
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import { SunHand, type Style } from './sunHand.ts';
export function sunPlay(what: SunToy, react: number, style: Style, seed: number, cap = 240, clumsy = style === 'new', setting: 'normal' | 'easy' = 'normal', looks = 0) {
  const r = chairToy(SUN_TOY, (s) => sunLayout(what, s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, h = new SunHand(P, react, style, seed, clumsy, looks);
  let t = 0; for (; t < cap * 30 && (P.sun.tree < P.sun.row.trees.length - 1 || (P.sun.row.last && !(r.p.grounded && r.p.x > (P.sun.row.last.out ? P.sun.row.last.out.door.x - 30 : P.sun.row.last.land)))); t++) r.frame(h.pad(r.p as never));
  const n = (w: string) => P.log.filter((q) => q.what === w).length;
  return { t: t / 30, home: t < cap * 30, falls: n('falls'), leaps: n('leaps'), still: h.most / 30, petals: P.has.size, P, h, p: r.p };
}
/** he is put on this tree's bough and does nothing at all for so long: the longest time (s) that every way on was shut */
export function sunStand(tree: number, secs = 20) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('all', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees[tree]; r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0; let now = 0, most = 0, was = false;
  for (let t = 0; t < secs * 30; t++) { r.frame({}); const own = P.sun.leaves.filter((l) => l.row.of === tree), mine = ['on', 'up'].map((w) => own.find((l) => l.row.way === w)).filter((l) => !!l); now = mine.every((l) => l.is === 'shut') ? now + 1 / 30 : 0; was ||= now > 0; most = Math.max(most, now); }
  return { most, was, tree: P.sun.tree, falls: P.log.filter((q) => q.what === 'falls').length };
}
/** as it is after a fall at this tree: he is on its bough, the shadow at its place; does the hand get to the next tree without falling, and which leaves folded under him */
export function sunAfterFall(tree: number, react: number, style: Style, seed: number, looks: number, falls = 1) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('all', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees[tree]; r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0;
  for (let t = 0; t < 4; t++) r.frame({}); for (let i = 0; i < falls; i++) P.sun.again();
  const h = new SunHand(P, react, style, seed, false, looks), n = () => P.log.filter((q) => q.what === 'falls').length; let t = 0; for (; t < 60 * 30 && P.sun.tree === tree && !n(); t++) r.frame(h.pad(r.p as never));
  return { there: P.sun.tree > tree, t: t / 30, folded: P.log.filter((q) => q.what === 'leaps').map((q) => q.leaf! - P.sun.leaves.findIndex((l) => l.row.of === tree)) };
}
/** on the first vine, so far over its bough: he climbs straight on to the top, or leaps off it with a lean: has he the petal beside it */
export function sunVine(how: 'straight' | 'leans', up = 90) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('all', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees.find((t) => t.vine)!, V = T.vine!; r.p.x = V.x; r.p.y = T.y - up; r.p.vx = r.p.vy = 0;
  for (let t = 0; t < 8; t++) r.frame({ up: t < 2 }); const held = !!r.p.climbing;
  for (let t = 0; t < 30; t++) r.frame(how === 'straight' ? { up: r.p.y > V.top + 60 } : { right: true, press: t === 0, jump: t < 8 });
  return { held, petal: P.log.some((q) => q.what === 'petal' && (q.leaf ?? 0) >= 1000) };
}
/** he runs off the third tree's bough with his thumb down and keeps it down: where he is and where the shadow is, 1 s and 4 s after he is put back, and 1 s after a fresh push */
export function sunOldThumb() {
  const r = chairToy(SUN_TOY, (s) => sunLayout('all', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, T = P.sun.row.trees[2], n = () => P.log.filter((q) => q.what === 'falls').length; r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0;
  for (let t = 0; t < 4; t++) r.frame({}); let t = 0; for (; t < 300 && !n(); t++) r.frame({ right: true });
  const at = () => ({ x: Math.round(r.p.x - T.x), foot: Math.round(P.sun.foot), falls: n() }), go = (secs: number, right: boolean) => { for (let i = 0; i < secs * 30; i++) r.frame({ right }); return at(); };
  return { one: go(1, true), four: go(3, true), up: go(0.1, false), fresh: go(0.2, true), then: go(2, false) };
}
/** THE FIND: he stands on the last high leaf under it. `waits`: till it folds, then he leaps with a lean, and jumps once more on the way; or he jumps his best at once, while it is open. Has he it, and does he get on to the next tree from there without a fall */
export function sunFind(waits: boolean, second = 13, lean = 0, holds = false) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, X = P.sun.row.find!, T = P.sun.row.trees[X.tree];
  const L = P.sun.leaves.filter((l) => l.row.of === X.tree && l.row.way === 'up').at(-1)!; r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0; for (let t = 0; t < 6; t++) r.frame({}); P.sun.again(); P.sun.stands = 0; r.p.x = L.row.x + lean; r.p.y = L.row.y; r.p.vy = 0; let waited = 0;
  for (; waited < 400 && (waits ? L.is !== 'folds' : waited < 5); waited++) r.frame({}); const n = (w: string) => P.log.filter((q) => q.what === w).length;
  for (let t = 0; t < 60 && !(t > 6 && r.p.grounded); t++) r.frame({ press: t === 0 || t === second, jump: t < 12 || (t >= second && t < second + 14), right: holds || r.p.x < X.x - 8, left: !holds && r.p.x > X.x + 8 });
  const up = r.p.grounded && Math.abs(r.p.y - X.y) < 6; if (up) for (let t = 0; t < 20; t++) r.frame({}); const has = n('finds') > 0, next = P.sun.row.trees[X.tree + 1];
  for (let t = 0; t < 240 && P.sun.tree === X.tree && !n('falls'); t++) r.frame({ right: r.p.x < next.x - 6, left: r.p.x > next.x + 20 }); return { has, up, waited: waited / 30, on: P.sun.tree > X.tree, falls: n('falls') };
}
/** the throw's lesson by somebody who does not know the throw: up on the leaf, `rests` steps on it, and a leap at the high bough, again and again; `react`: so long between two things he does */
export function sunThrow(rests: number, react = 9) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, k = P.sun.row.trees.findIndex((t) => t.throws), T = P.sun.row.trees[k], next = P.sun.row.trees[k + 1], L = P.sun.row.leaves.find((l) => l.of === k)!;
  P.sun.reach(k); r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0; let t = 0, air = 0, stood = 0, second = 0;
  for (; t < 90 * 30 && P.sun.tree === k; t++) {
    if (!r.p.grounded) { air++; const to = second ? next.x : L.x; r.frame({ jump: air < 12 || (air > 13 && air < 26), press: !!second && air === 14, right: r.p.x < to - 6, left: r.p.x > to + 6 }); continue; }
    air = 0; const on = Math.abs(r.p.y - L.y) < 6 && Math.abs(r.p.x - L.x) < 90; stood++;
    if (on) { if (stood < react + rests) { r.frame({}); continue; } second = 1; stood = 0; r.frame({ press: true, jump: true, right: true }); continue; }
    // (to the leaf's near side, and up on it if it is there)
    second = 0; const at = L.x - 95; if (Math.abs(r.p.x - at) > 10 && r.p.y > T.y + 20) { r.frame({ right: r.p.x < at, left: r.p.x > at }); continue; } if (r.p.y < T.y + 6 && r.p.x < T.x + 60) { r.frame({ right: true }); continue; }
    if (stood < react || !P.sun.holds(P.sun.row.leaves.indexOf(L))) { r.frame({}); continue; } stood = 0; r.frame({ press: true, jump: true, right: true });
  }
  const n = (w: string) => P.log.filter((q) => q.what === w).length; return { t: t / 30, up: P.sun.tree > k, short: n('short'), falls: n('falls'), leaps: n('leaps') };
}
/** nothing he needs stays shut: after a fall at tree `i` he steps back along its bough, so far as there is bough (`back` px at most), and does nothing for 20 s: the longest both its first leaves were shut at one go (s) */
export function sunStepBack(i: number, back: number, setting: 'normal' | 'easy' = 'normal') {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, T = S.row.trees[i], b = (r.e as unknown as { platforms: Array<{ x: number; y: number; width: number }> }).platforms.find((f) => Math.abs(f.y - T.y) < 4 && f.x <= T.x && f.x + f.width >= T.x)!, to = Math.max(b.x + 26, T.x - back);
  S.reach(i); r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0; for (let t = 0; t < 40; t++) r.frame({}); S.again(); for (let t = 0; t < 200 && r.p.x > to; t++) r.frame({ left: true });
  const first = (['on', 'up'] as const).flatMap((w) => S.leaves.find((l) => l.row.of === i && l.row.way === w) ?? []); let run = 0, most = 0; for (let t = 0; t < 600; t++) { r.frame({}); run = first.every((l) => l.is === 'shut') ? run + 1 : 0; most = Math.max(most, run); } return { most: most / 30, back: T.x - r.p.x, tree: S.tree };
}
/** the tower by somebody who has not noticed the throw: from every leaf a leap as soon as he has looked, never waiting; till he is one tree on, or `cap` s: what helped him */
export function sunUnknowing(i: number, react = 9, cap = 90) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, T = S.row.trees, said: string[] = []; const H = (r.e as unknown as { pieceHost: { help?: (t: string) => void } }).pieceHost; H.help = (t: string) => void said.push(t);
  S.reach(i); r.p.x = T[i].x; r.p.y = T[i].y; r.p.vx = r.p.vy = 0; for (let t = 0; t < 4; t++) r.frame({}); let t = 0, stood = 0, air = 0, to = { x: 0, y: 0 };
  const way = S.row.leaves.filter((l) => l.of === i && l.way !== 'on').map((l) => ({ x: l.x, y: l.y })).concat([{ x: T[i + 1].x, y: T[i + 1].y }]).sort((a, b) => b.y - a.y);
  for (; t < cap * 30 && S.tree === i; t++) {
    if (!r.p.grounded) { air++; r.frame({ jump: air < 12 || (air > 12 && air < 26), press: air === 13, right: r.p.x < to.x - 8, left: r.p.x > to.x + 8 }); stood = 0; continue; }
    air = 0; if (stood++ < react) { r.frame({}); continue; } to = way.find((q) => q.y < r.p.y - 20) ?? way[way.length - 1]; r.frame({ press: true, jump: true, right: r.p.x < to.x - 8, left: r.p.x > to.x + 8 });
  }
  return { t: t / 30, up: S.tree > i, falls: P.log.filter((q) => q.what === 'falls').length, said: said.length };
}
/** the way out alone, from the ground beyond the last leaf on. `hasty`: so often he does not wait for the lights; `wakes`: false: none wakes, only the two from the last tree come with him */
export function sunOut(hasty = 0, seed = 1, react = 9, wakes = true, clumsy = false) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, L = P.sun.row.last!, h = new SunHand(P, react, 'read', seed, clumsy); h.hasty = hasty;
  P.sun.reach(P.sun.row.trees.length - 1); P.sun.last!.out = 5; P.sun.last!.at = P.sun.last!.n; r.p.x = L.land + 60; r.p.y = P.sun.row.trees.at(-1)!.y; r.p.vx = r.p.vy = 0; let t = 0, ahead = 9;
  for (; t < 120 * 30 && !(r.p.grounded && r.p.x > L.out!.door.x - 30); t++) { r.frame(h.pad(r.p as never)); if (!wakes && P.sun.carried) P.sun.carried.n = SUN.lamp.first; if (r.p.x > L.out!.door.x - 60) ahead = Math.min(ahead, P.log.some((q) => q.what === 'opens') ? 1 : 0); }
  const n = (w: string) => P.log.filter((q) => q.what === w).length; return { t: t / 30, home: t < 3600, drops: n('drops'), falls: n('falls'), lights: n('light'), openFirst: ahead === 1, h };
}
/** he comes to tree `of` that leaf hangs over, looks, gets on it and stays, as Dot tells him: so long till it folds under him (s; Infinity: never in 30 s; NaN: it is shut before he could be there), and after it the tree he throws himself on to: how far the shadow is past its place there, and is it back when he has looked */
export function sunStays(leaf: number, setting: 'normal' | 'easy' = 'normal') {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, L = S.row.leaves[leaf], T = S.row.trees[L.of!], put = (x: number, y: number) => { Object.assign(r.p, { x, y, vx: 0, vy: 0 }); };
  // (the shadow at its place there, and its lean: he has run all the way with it behind him)
  S.lean = T.lean ?? SUN.lean; S.foot = T.edge + S.lean * (S.row.floor - T.y); S.reach(L.of!); put(T.x, T.y); for (let t = 0; t < 32; t++) r.frame({}); if (!S.holds(leaf)) return { s: NaN, over: 0, after: 0 };
  put(L.x, L.y); let t = 0; for (; t < 900 && S.leaves[leaf].is !== 'folds'; t++) { r.frame({}); if (!r.p.grounded || Math.abs(r.p.y - L.y) > 6) put(L.x, L.y); } if (t === 900) return { s: Infinity, over: 0, after: 0 };
  const N = S.row.trees[L.of! + 1], off = () => S.edge(N.y) - N.edge; put(N.x, N.y); r.frame({}); const over = off(); for (let k = 0; k < 40; k++) r.frame({}); return { s: t / 30, over, after: off() };
}
/** he stands on leaf `leaf`; Dot's card comes up `after` s into its shake, is `comes` s on its way and lies there for `lies` s. How far the shadow came and how long the leaf shook while the card was waited for,
 *  how long both held, and how long the leaf shook from then till it shut */
export function sunCard(leaf: number, after: number, comes: number, lies: number, setting: 'normal' | 'easy' = 'normal', card = { text: 'Stay on the leaf. When it shakes, jump!', waits: false }) {
  const { r, S, P } = onLeaf(leaf, setting), l = S.leaves[leaf], frames = (s: number): number => Math.round(s * 30); for (let t = 0; t < frames(after); t++) r.frame({});
  const foot = S.foot; let held = 0, crept = 0, shook = 0, t = 0;
  try { for (; t < 900 && l.is === 'folds'; t++) { guideCard(t < frames(comes) ? { n: 7, ...card, lies: false } : t < frames(comes + lies) ? { n: 7, ...card, lies: true } : null); r.frame({}); if (S.waits) { held++; crept = Math.max(crept, S.foot - foot); shook = Math.max(shook, l.t); } } } finally { guideCard(null); }
  return { held: held / 30, crept, shook, then: (t - held) / 30, long: S.trembles(l.row), leaps: P.log.filter((q) => q.what === 'leaps').length };
}
/** he stands on leaf `leaf` and leaps `late` s after it has shut (under 0: before that). How high over the leaf he comes */
export function sunLate(leaf: number, late: number, setting: 'normal' | 'easy' = 'normal') {
  const { r, S, P, L } = onLeaf(leaf, setting), l = S.leaves[leaf]; let top = 0;
  for (let t = 0; t < 120 && (late < 0 ? l.t < S.trembles(l.row) + late - 1e-6 : l.is === 'folds'); t++) r.frame({});
  for (let k = 1; k < Math.round(late * 30); k++) r.frame({});
  r.frame({ press: true, jump: true }); for (let k = 0; k < 40; k++) { r.frame({ jump: k < 14 }); top = Math.max(top, L.y - r.p.y); }
  return { top, thrown: P.log.some((q) => q.what === 'leaps') };
}
function onLeaf(leaf: number, setting: 'normal' | 'easy') {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, L = S.row.leaves[leaf], T = S.row.trees[L.of!];
  S.lean = T.lean ?? SUN.lean; S.foot = T.edge + S.lean * (S.row.floor - T.y); S.reach(L.of!); Object.assign(r.p, { x: L.x, y: L.y, vx: 0, vy: 0 });
  for (let t = 0; t < 900 && S.leaves[leaf].is !== 'folds'; t++) r.frame({}); return { r, P, S, L };
}
/** THE GOLDEN TREE by a slow thumb that does as Dot says: from tree `k`'s bough up the first ladder, on every leaf it waits till it sees it shake, `late` s after that it jumps, once more in the air, and steers for the next leaf over it
 *  (READ-2's and ENG-BOTS2's hands). So often it falls before it is on the next bough */
export function sunSlow(k: number, late: number, setting: 'normal' | 'easy' = 'normal', lean = 0) {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, S = P.sun, T = S.row.trees[k], next = S.row.trees[k + 1], L = S.row.leaves, falls = () => P.log.filter((q) => q.what === 'falls').length;
  S.lean = T.lean ?? SUN.lean; S.foot = T.edge + S.lean * (S.row.floor - T.y); S.reach(k); Object.assign(r.p, { x: T.x, y: T.y, vx: 0, vy: 0 }); let t = 0, shook = 0, air = 0, to: { x: number; y: number } = T, sat = 0, lost = 0;
  const over = (y: number, x: number, way?: string) => [...L.filter((l) => l.of === k && (!l.way || !way || l.way === way)), next].filter((q) => y - q.y > 40 && y - q.y <= 240 && Math.abs(q.x - x) <= 240).sort((a, b) => b.y - a.y)[0];
  for (; t < 120 * 30 && S.tree === k; t++) {
    if (falls() > lost) { lost = falls(); sat = shook = 0; r.frame({}); continue; }
    if (!r.p.grounded) { air++; const press = r.p.vy > -60 && r.p.jumpsLeft > 0 && r.p.y > to.y - 14 && air > 6; r.frame({ press, jump: press || air < 12 || r.p.vy < 0, right: r.p.x < to.x + lean - 10, left: r.p.x > to.x + lean + 10 }); continue; }
    air = 0; const on = P.sun.on, way = on >= 0 ? L[on].way : L.some((l) => l.of === k && l.way === 'up') ? 'up' : 'on';
    if (on >= 0) { if (S.leaves[on].is === 'folds') shook++; else shook = 0; if (shook < late * 30) { r.frame({}); continue; } }
    else if (++sat < 20) { r.frame({}); continue; }
    to = over(on >= 0 ? L[on].y : T.y, r.p.x, way) ?? next; sat = shook = 0; if (on < 0 && Math.abs(r.p.x - to.x) > 60 && Math.abs(r.p.x - T.x) < 50) { sat = 20; r.frame({ right: to.x > r.p.x, left: to.x < r.p.x }); continue; }
    r.frame({ press: true, jump: true, right: to.x > r.p.x + 20, left: to.x < r.p.x - 20 });
  }
  return { up: S.tree > k, falls: falls(), t: t / 30 };
}
/** at night, somebody who knows nothing: his thumb lies on the right side and never leaves it, and when something stops him he hops, and once more in the air (`every`: so many steps between two hops). How long, how far he ever went back,
 *  and at the first trunk how long till its leaf opened, with it in his picture */
export function sunRuns(every = 24, setting: 'normal' | 'easy' = 'normal') {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, L = P.sun.row.last!, O = L.out!, first = P.sun.leaves.find((l) => l.row.lamp)!;
  P.sun.reach(P.sun.row.trees.length - 1); P.sun.last!.out = 5; P.sun.last!.at = P.sun.last!.n; r.p.x = L.land + 60; r.p.y = P.sun.row.trees.at(-1)!.y; r.p.vx = r.p.vy = 0; let t = 0, since = 0, air = 0, far = 0, back = 0, at = -1, open = -1, stops = 0;
  for (; t < 120 * 30 && !(r.p.grounded && r.p.x > O.door.x - 30); t++) {
    since++; if (r.p.grounded) air = 0; else air++; const hop = r.p.grounded && since >= every && Math.abs(r.p.vx) < 5; if (hop) { since = 0; stops++; }
    r.frame({ right: true, press: hop || air === 11, jump: hop || (air > 0 && air < 26) }); far = Math.max(far, r.p.x); back = Math.max(back, far - r.p.x);
    if (at < 0 && r.p.x > O.boughs[0].x0 - 40) at = t; if (open < 0 && first.is === 'open') open = t;
  }
  return { home: t < 3600, t: t / 30, back, stops, leaf: (open - at) / 30, seen: Math.abs(first.row.x - (O.boughs[0].x0 - 20)) < 120 };
}
/** the last bough and the bird's leaves, by the same thumb: it pushes right all the time, hops at each edge (`early`: so far before it, px) and where something stops him. How often he falls before he is over, and is held in the last sun */
export function sunRunsOn(early = 20, setting: 'normal' | 'easy' = 'normal') {
  const r = chairToy(SUN_TOY, (s) => sunLayout('level', s), setting), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece, L = P.sun.row.last!, T = P.sun.row.trees.at(-1)!, n = (w: string) => P.log.filter((q) => q.what === w).length;
  const plats = r.stage.platforms as Array<{ x: number; y: number; width: number; broken?: boolean }>; P.sun.reach(P.sun.row.trees.length - 1); r.p.x = T.x; r.p.y = T.y; r.p.vx = r.p.vy = 0; let t = 0, air = 0, wait = 0, held = 0, before = 0, lost = 0;
  for (; t < 90 * 30 && !(r.p.grounded && r.p.x > L.land + 60); t++) {
    if (r.p.grounded) air = 0; else air++; const on = plats.find((q) => !q.broken && Math.abs(q.y - r.p.y) < 3 && r.p.x >= q.x - 8 && r.p.x <= q.x + q.width + 8), edge = !!on && !plats.some((q) => !q.broken && Math.abs(q.y - r.p.y) < 3 && r.p.x + early >= q.x && r.p.x + early <= q.x + q.width);
    const hop = r.p.grounded && wait <= 0 && edge; wait = hop ? 6 : wait - 1; /* (put back, he pushes anew) */ if (n('falls') > lost) { lost = n('falls'); for (let k = 0; k < 6; k++) r.frame({}); }
    r.frame({ right: true, press: hop, jump: hop || (air > 0 && air < 14) }); if (P.holdsHim()) held++; if (!n('holds')) before = n('falls');
  }
  return { over: t < 2700, t: t / 30, falls: n('falls'), before, held: held / 30 };
}
/** he only hops, up and down on his first bough, for 40 s: does it get dark, and light again */
export function sunHop() {
  const r = chairToy(SUN_TOY, () => sunLayout('all'), 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'sun') as unknown as SunPiece; let dark = false, light = false;
  for (let t = 0; t < 40 * 30; t++) { r.frame({ press: t % 22 === 0, jump: t % 22 < 10, right: r.p.x < 400 }); const own = P.sun.leaves.filter((l) => l.row.of === 0), mine = [own.find((l) => l.row.way === 'on')!, own.find((l) => l.row.way === 'up')!]; if (mine.every((l) => l.is === 'shut')) dark = true; else if (dark && mine.every((l) => l.is === 'open')) light = true; }
  return { dark, light };
}
if (process.argv[1]?.includes('sunGames')) {
  const what = (process.argv[2] ?? 'all') as SunToy, plays = Number(process.argv[3] ?? 8), only = process.argv[4];
  for (const [react, clumsy] of [[9, false], [15, false], [9, true], [15, true]] as const) for (const style of (['new', 'on', 'up', 'read', 'stay'] as const).filter((q) => (!only || q === only) && (clumsy ? q !== 'stay' : q !== 'new'))) {
    const q = Array.from({ length: plays }, (_, i) => sunPlay(what, react, style, i + 1, 240, clumsy, process.env.EASY ? 'easy' : 'normal', Number(process.env.LOOKS ?? 0))), avg = (f: (z: (typeof q)[0]) => number) => (q.reduce((a, z) => a + f(z), 0) / q.length).toFixed(1);
    const at = new Map<number, number>(); for (const z of q) { let k = 0; for (const e of z.P.log) { if (e.what === 'tree') k = e.leaf!; if (e.what === 'falls') at.set(k, (at.get(k) ?? 0) + 1); } }
    console.log(`${react === 9 ? 'ordinary' : 'slow    '} ${clumsy ? 'child   ' : 'grown-up'} ${style.padEnd(4)}: home ${q.filter((z) => z.home).length}/${plays}, tries lost ${avg((z) => z.falls)}, ${avg((z) => z.t)} s, flung ${avg((z) => z.leaps)}, petals ${avg((z) => z.petals)}, longest still ${avg((z) => z.still)} s; lost after tree ${[...at].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${k}:${n}`).join(' ')}`);
  }
  process.exit(0);
}
