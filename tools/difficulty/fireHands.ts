/**
 * THREE THUMBS FOR WORLD 9'S FIRE (ENG-W9FIRE): what a thumb wants each step, read off the running game (the same in the real engine headless and on the built page, tools/testlink/fireplay.mjs).
 * `late`: sees it, waits, does it late, and never two things at once; `child`: goes on without stopping till something comes, does it a little early or late, taps twice; `never`: a thumb that never
 * stops: it runs, and taps all the time. Each has only what the picture shows him: where things are, how high.
 */
import { fireAsks } from '../../src/game/fireLine.ts';
import { footingFor, litAt, wantOf } from '../../src/game/lampRoad.ts';
import type { EmberBranchPiece } from '../../src/game/pieces/emberBranchPiece.ts';
import type { StickInsectPiece } from '../../src/game/pieces/stickInsectPiece.ts';
import type { LampRoadPiece } from '../../src/game/pieces/lampRoadPiece.ts';
import type { TapCoalPiece } from '../../src/game/pieces/tapCoalPiece.ts';

/** `matt`: he sees one come into the picture, and 0.35 s later, no sooner, his thumb begins */
/** `stubborn`: his thumb never lets go of right (READ-1, 12-28); the other one taps as a child's does, and taps when he has got no further for a while. He never flicks */
export type Who = 'late' | 'child' | 'never' | 'matt' | 'stubborn';
export const WHO: readonly Who[] = ['late', 'child', 'never'];
export interface FirePad { left?: boolean; right?: boolean; down?: boolean; press?: boolean; jump?: boolean; punch?: boolean }
interface Game { pieces: ReadonlyArray<{ kind: string }>; player: { x: number; y: number; grounded: boolean; vx: number; ducking?: boolean; hanging?: boolean; hp: number }; platforms: ReadonlyArray<{ x: number; y: number; width: number; height: number; broken?: boolean }>; gameTime: number; camera?: { x: number; viewportWidth: number }; exitOn?: boolean; exitTotemReached?: boolean }
/** what a thumb keeps in mind */
interface Mind { /** (matt) when he first saw each */ seen: WeakMap<object, number>; tapped: number; hopped: number; down: number; /** the way he hopped */ way: number }
const pieceOf = <T>(e: Game, kind: string) => e.pieces.find((q) => q.kind === kind) as unknown as T | undefined;

/** the slow coal: he walks to where it is and taps it; null: none is there for him now */
export function coalPad(e: Game, who: Who, s: Mind): FirePad | null {
  const C = pieceOf<TapCoalPiece>(e, 'tapCoal'), p = e.player, i = C ? C.runs.findIndex((c, k) => c.phase !== 'wait' && c.phase !== 'lit' && Math.abs(C.rows[k].x - p.x) < 600) : -1;
  if (!C || i < 0) return null;
  const c = C.runs[i], d = c.x - p.x, t = e.gameTime, tap = (every: number): FirePad => { if (t - s.tapped < every) return {}; s.tapped = t; return { punch: true }; };
  if (c.phase === 'home' || c.phase === 'away' || c.phase === 'lamp') return who === 'never' ? tap(0.27) : {};
  if (who === 'never') return Math.abs(d) > 100 && c.phase === 'spot' ? { right: d > 0, left: d < 0 } : tap(0.27);
  const down = c.phase === 'spot' || (who === 'child' && c.phase === 'hops');
  if (!down) return {};
  if (Math.abs(d) > 78) return { right: d > 0, left: d < 0 };
  return tap(who === 'late' ? 0.9 : 0.45);
}

/** the lamp road: he goes to the light's end, stands where the next one has to fly, and answers what comes */
export function roadPad(e: Game, who: Who, s: Mind): FirePad {
  const R = pieceOf<LampRoadPiece>(e, 'lampRoad'), p = e.player, t = e.gameTime, n = R?.now ?? null;
  // (each burn teaches: a child was too soon, and waits a little longer the next time)
  const burnt = R?.fires.log.filter((q) => q.what === 'touch').length ?? 0;
  const ask = R ? fireAsks(R.fires.list, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, who === 'late' ? 0.3 : who === 'child' ? 0.46 - 0.05 * Math.min(4, burnt) : 0.36) : null;
  // (a flick thumb lifts after 0.1 to 0.25 s)
  if (t - s.hopped < (who === 'late' ? 0.1 : who === 'child' ? 0.16 : 0.24) && !p.grounded) return { jump: true, right: s.way > 0, left: s.way < 0 };
  if (t < s.down) return { down: true };
  if (ask) {
    // (one that never stops hops at everything, till a high one has had him twice)
    const act = who === 'never' && ask.act === 'duck' && burnt < 2 ? 'hop' : ask.act;
    if (act === 'duck') { s.down = t + ask.inS + 0.32; return { down: true }; }
    if (p.grounded && t - s.hopped > 0.5) { s.hopped = t; s.way = who === 'never' ? 1 : 0; return { press: true, jump: true, right: who === 'never' }; }
  }
  if (n && p.x > n.s.x0 && !n.s.on) {
    // (a wick that ends high: up on what stands there, step by step, or down again; he sees it does not reach when one has gone by under it)
    const steps = e.platforms.filter((q) => !q.broken && q.y < n.s.floor && q.y > n.s.floor - 130 && q.x > n.s.x0 - 10 && q.x + q.width < n.s.edge + 10), foot = n.r.under && !n.s.copies ? footingFor(n.s, n.r, [...steps, { x: n.s.x0 - 10, width: 60, y: n.s.floor }]) : null;
    if (foot && who !== 'never' && !(p.grounded && Math.abs(p.y - foot.y) < 4)) {
      const by = p.y - foot.y > 100 && p.grounded ? steps.find((q) => p.y - q.y > 20 && p.y - q.y < 100) ?? foot : foot;
      return towards(e, s, by.x + by.width / 2);
    }
    if (steps.length && who !== 'never' && (foot || n.r.under)) return {};
    // (the light goes first: a child does it after it as soon as it is done, late when it has waited a while; never hops)
    if (n.s.shows) {
      const q = n.r.play, want = n.s.shows[Math.min(q.round, n.s.shows.length - 1)][q.i];
      if (litAt(n.s, n.r) >= 0) return {};
      if (who === 'never') { if (p.grounded && t - s.hopped > 0.9) { s.hopped = t; s.way = 0; return { press: true, jump: true }; } return {}; }
      if (q.phase !== 'waits' || !p.grounded || p.ducking || t - Math.max(s.hopped, s.down) < (who === 'late' ? 1 : 0.35)) return {};
      if (want === 'high') { s.down = t + 0.3; return { down: true }; }
      s.hopped = t; s.way = 0; return { press: true, jump: true };
    }
    // (where they do what he did: a child does what the next lamp needs, late waits till it has asked him, never hops all the time)
    if (n.s.copies && !R!.fires.list.length && p.grounded && !p.ducking && t - Math.max(s.hopped, s.down) > (who === 'late' ? 0.95 : 0.75) && (who === 'late' ? n.r.asked > 0 || n.r.acts.length > 0 || n.r.lit.some((a) => a >= 0) : R!.ready) && wantOf(n.s, n.r)) {
      s.hopped = t; s.way = 0;
      if (who !== 'never' && wantOf(n.s, n.r) === 'high') { s.down = t + 0.3; return { down: true }; }
      return { press: true, jump: true };
    }
    if (who !== 'never' && p.x > n.s.x0 + 130) return {};
  }
  return onward(e, s, who);
}
/** he goes to x, over what stands in the way */
function towards(e: Game, s: Mind, x: number): FirePad {
  const p = e.player, d = x - p.x, t = e.gameTime;
  if (Math.abs(d) < 14 && p.grounded) return {};
  const near = Math.abs(d) < 118;
  if (near && p.grounded && t - s.hopped > 0.4) { s.hopped = t; s.way = Math.sign(d); return { press: true, jump: true, right: d > 0, left: d < 0 }; }
  return { right: d > 8, left: d < -8, jump: t - s.hopped < 0.25 };
}
/** right, and a hop where the floor ends or a step stands */
function onward(e: Game, s: Mind, _who: Who): FirePad {
  const p = e.player, t = e.gameTime, over = (x: number) => e.platforms.some((q) => !q.broken && x > q.x && x < q.x + q.width && Math.abs(q.y - p.y) < 8), step = e.platforms.some((q) => !q.broken && q.y < p.y - 26 && q.y + q.height > p.y - 60 && q.x > p.x && q.x < p.x + 62);
  if (p.grounded && t - s.hopped > 0.3 && (!over(p.x + 34) || step)) { s.hopped = t; s.way = 1; return { press: true, jump: true, right: true }; }
  return { right: true, jump: t - s.hopped < 0.3 };
}

/** the branches over the fire: he runs, and taps when an ember comes on his side (late: nearly too late, and he stays below till he has to come up; never: he taps all the time) */
export function branchPad(e: Game, who: Who, s: Mind): FirePad {
  const B = pieceOf<EmberBranchPiece>(e, 'emberBranch')!, p = e.player, t = e.gameTime, under = !!p.hanging, f = B.row.flame;
  if (f && p.x > f.x - 20 && !B.drip.done && p.grounded && Math.abs(p.y - f.floor) < 8) return {};
  const burnt = B.fires.log.filter((q) => q.what === 'touch').length, sees = who === 'late' ? 170 + 25 * Math.min(4, burnt) : who === 'child' ? 270 - 20 * Math.min(4, burnt) : 200;
  // (a branch that is somebody, over the fire: he stays on it, off its ends, till it is across)
  const K = pieceOf<StickInsectPiece>(e, 'stickInsect'), list = [...B.fires.list, ...(K?.fires.list ?? [])];
  const v = e.camera; for (const q of list) if (q.phase === 'fly' && !s.seen.has(q) && (!v || q.x < v.x + v.viewportWidth)) s.seen.set(q, t);
  const mine = list.some((q) => (who !== 'matt' || t - (s.seen.get(q) ?? t) >= 0.35) && q.phase === 'fly' && !q.past && q.x > p.x - 10 && q.x - p.x < sees && Math.abs(q.y - (under ? p.y - 71 : p.y - 15)) < 24), root = B.roots.find((r) => p.x >= r.x0 - 4 && p.x <= r.x1 + 4 && Math.abs((under ? p.y - 124 : p.y) - r.y) < 6);
  const tap = (): FirePad => { s.tapped = t; return { punch: true, right: true }; };
  // (a stump across the top: under it, but not into a spark that comes there; and under it he does not try to come up)
  const stump = root?.stumps?.find((q) => p.x > q.x0 - 60 && p.x < q.x1 + 24);
  // (and while one is to come, or glows there, he waits on top where the bark is pale: black bark breaks under who waits. It is no further back than he can see)
  const at = root ? B.roots.indexOf(root) : -1, black = (x: number) => at >= 0 && B.bark[at].some((b) => b.black && !b.gone && x > b.x0 - 6 && x < b.x1 + 6);
  const waits = who !== 'never' && !!root?.stumps?.some((q) => p.x < q.x0 - 10 && q.x0 - p.x < 330 && B.fires.list.some((k) => k.phase !== 'gone' && !k.past && k.spec.side < 0 && k.x > p.x - 50 && k.x < q.x1 + 260)) && !B.fires.list.some((k) => k.phase !== 'gone' && !k.past && k.spec.side > 0 && Math.abs(k.spec.y - root!.y) < 8 && k.x > p.x - 40 && k.x - p.x < 480);
  // (what one is still rolling toward is as good as black: he sees it roll)
  const rolls = B.fires.list.find((k) => k.phase === 'fly' && k.past && k.spec.side > 0 && !!root && Math.abs(k.spec.y - root.y) < 8), pale = at >= 0 && B.bark[at].some((b) => !b.black && !b.gone && b.x0 < p.x && p.x - b.x1 < 330 && !(rolls && b.x1 > rolls.spec.to && b.x0 < rolls.x));
  if (waits && pale && under) return t - s.tapped > 0.42 ? tap() : {};
  if (waits && pale && p.grounded) return black(p.x) ? { left: true } : {};
  if (root && stump && !under && p.x < stump.x0) { if (B.fires.list.some((q) => q.phase === 'fly' && q.spec.side < 0 && q.x > p.x - 50 && q.x - p.x < 330)) return {}; return t - s.tapped > 0.42 ? tap() : {}; }
  if (stump && under) return { right: true };
  // (there is no way on yet, and somebody is letting himself down there: he waits)
  if (K && p.grounded && !root && K.comesTo(p.x)) return who === 'never' && t - s.hopped > 0.9 ? ((s.hopped = t), { press: true, jump: true }) : {};
  const alive = root && K ? K.roots.indexOf(root) : -1;
  if (root && alive >= 0 && K!.runs[alive].phase !== 'home') {
    if (t - s.tapped > 0.42 && (mine || (who === 'never' && t - s.tapped > 0.9))) return { ...tap(), right: false };
    if (who === 'never') return { right: p.x < root.x1 - 60 };
    // (sparks rain: under its leaf; late sees it late. He walks there, and is on top for it)
    const wet = K!.best(alive), to = wet ?? (root.x0 + root.x1) / 2 - 40, d = to - p.x;
    if (wet !== null && Math.abs(d) > 30) { if (p.grounded) return { right: d > 0, left: d < 0 }; if (t - s.tapped > 0.6 && !mine) return { ...tap(), right: false }; }
    if (wet === null && p.x < root.x1 - 40 && p.x > root.x0 + 100) return {};
    return Math.abs(d) > 30 && p.grounded ? { right: d > 0, left: d < 0 } : {};
  }
  if (root && t - s.tapped > 0.42) {
    if (mine) return tap();
    if (who === 'never' && t - s.tapped > 0.9 && (p.grounded || under)) return tap();
    // (late, but not blind: he does not come up into one that is just there)
    const there = B.fires.list.some((q) => q.phase === 'fly' && !q.past && q.spec.side > 0 && Math.abs(q.spec.y - root.y) < 2 && q.x > p.x - 50 && q.x - p.x < 200);
    if (under && who !== 'never' && !there && t - s.tapped > (who === 'child' ? 0.9 : 2.2)) return tap();
    if (under && p.x > root.x1 - 26) { if (who === 'late' && B.roots.some((r) => r.y > root.y + 60 && r.x0 < p.x && r.x1 > p.x)) return { down: true }; return tap(); }
  }
  return under ? { right: true } : onward(e, s, who);
}

/** he is through: at the door; on a coal's own ground, it is up in its lamp */
export const won = (e: Game): boolean => (e.pieces.some((q) => q.kind === 'lampRoad' || q.kind === 'emberBranch') ? !!e.exitOn || !!e.exitTotemReached : !!pieceOf<TapCoalPiece>(e, 'tapCoal')?.runs.every((c) => c.phase === 'lit'));
/** a thumb, for a whole play */
export function handFor(who: Who): (e: Game) => FirePad {
  const s: Mind = { seen: new WeakMap(), tapped: -9, hopped: -9, down: -9, way: 0 };
  // (set back after a fall the engine takes no thumb that has lain there since before: as anybody would, it lifts, and comes down again)
  let still = 0, stuck = 0, lastX = 0;
  return (e) => {
    still = ((e as unknown as { inputGrace?: number }).inputGrace ?? 0) > 0 ? still + 1 : 0;
    if (still > 24) { if (still > 30) still = 0; return {}; }
    if (who === 'stubborn' && pieceOf(e, 'emberBranch')) { const q = branchPad(e, 'child', s), x = e.player.x; stuck = Math.abs(x - lastX) < 1 ? stuck + 1 : 0; lastX = x; if (stuck > 24) { stuck = 0; return { right: true, punch: true }; } return { right: true, punch: !!q.punch }; }
    return pieceOf(e, 'emberBranch') ? branchPad(e, who, s) : coalPad(e, who, s) ?? roadPad(e, who, s);
  };
}
