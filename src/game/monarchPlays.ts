/** 8-10's hands on the real engine (monarch.ts; DIRECT-65), for its test and tools/inspect: how a player answers, not what the rule says */
import { chairToy } from './direct/chairsToy.ts';
import type { MonarchRound } from './monarchRound.ts';
import { MONARCH_THREE, MONARCH_TOY, MONARCH_TWO, monarchLayout, monarchThreeLayout, monarchTwoLayout } from './direct/monarchHarness.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import type { MonarchPiece } from './pieces/monarchPiece.ts';
import type { Pad, RealPlay } from './realPlay.ts';
import type { MonarchNights } from './pieces/monarchNights.ts';

export interface MonarchHand {
  /** he lets go at this feather (1 to 3); 0: never */
  at: number;
  /** his thumb is so late, every time (s); `wobble`: more or less by so much, by these dice */
  late: number; wobble?: number; seed?: number;
  /** he keeps them shut so long (s): 2 or more, till her page is out, 0.8 blinks and guesses */
  shut: number;
  /** he runs at the notes while she comes; or stands */
  runs?: boolean;
  /** he goes up on to the bough before the third page */
  climbs?: boolean;
}
/** a round to play in: its toy, or the round of the whole level he is in (monarchLevel) */
export interface MonarchOn { sim: RealPlay; q: MonarchPiece }
export function monarchToy(setting: 'normal' | 'easy' = 'normal') {
  const sim = chairToy(MONARCH_TOY, monarchLayout, setting), q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'monarch') as unknown as MonarchPiece;
  return { sim, q, run: (secs: number, pad: Pad = {}) => { for (let i = 0; i < secs * 30 - 1e-6; i++) sim.frame(pad); } };
}
/** plays till the round is won or `most` s are gone */
export function monarchPlay(h: MonarchHand, setting: 'normal' | 'easy' = 'normal', most = 180, watch?: (t: number, m: MonarchPiece['m'], p: { x: number; y: number; grounded: boolean }, pad: Pad) => void, on: MonarchOn = monarchToy(setting)) {
  const { sim, q } = on, m = q.m, p = sim.p, R = q.row, A = R.boughs[0].y;
  let due = -1, want = false, off = 0, press = 0, hold = 0, touchedAsleep = 0;
  let since = 0, seed = h.seed ?? 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, late = () => Math.max(0.08, h.late + (h.wobble ?? 0) * (rnd() + rnd() + rnd() - 1.5) * 1.6);
  // (no two of them begin on the same spot)
  if (h.wobble) p.x += Math.round((rnd() + rnd() - 1) * 150);
  const steer = (x: number, near = 10): Pad => (Math.abs(x - p.x) < near ? {} : x > p.x ? { right: true } : { left: true });
  for (let i = 0; i < most * 30 && m.mode !== 'won'; i++) {
    const t = i / 30;
    // what he wants: eyes shut from the feather till he has seen (or blinked), then to her
    const shut = h.at > 0 && m.mode === 'comes' && m.up >= h.at;
    if (shut !== want) { want = shut; due = t + late(); }
    let pad: Pad = { left: false }, thumb = true;
    if (want && t >= due) { thumb = false; off = t; }
    else if (!want && off > 0 && (m.mode === 'settles' || m.mode === 'hangs') && (h.shut < 2 ? m.off < h.shut : !m.out && m.off < 3)) thumb = false; // (he waits for her page; and if it does not come, her wings open, he goes on)
    if (hold > 0) hold--;
    since = thumb ? since + 1 / 30 : 0;
    // (who only blinked has not seen where she hangs: he runs to the side she came from, hopping)
    const knows = !!m.perch && m.seen, guess = m.side;
    if (thumb) {
      if ((m.mode === 'hangs' || m.mode === 'breath' || m.mode === 'settles') && m.perch) {
        pad = since < h.late ? {} : knows ? steer(m.perch.x, 40) : guess > 0 ? { right: true } : { left: true };
        if ((knows ? Math.abs(m.perch.x - p.x) < 70 : since > h.late) && p.grounded && !press) { press = 6; hold = 8; }
      } else if (h.climbs && m.pages >= 2 && p.y > A + 2 && !m.has) {
        // outward from the middle, a hop at each step
        const left = p.x < R.start, at = left ? R.start - p.x : p.x - R.start, rise = R.floor - p.y, inside = rise < 20 && at > 580;
        pad = left !== inside ? { left: true } : { right: true };
        if (!inside && p.grounded && at > [355, 530, 730, 920][Math.round(rise / 59)] && !press) { press = 6; hold = 5; }
      } else if (m.mode === 'comes' && h.runs) pad = m.x > p.x ? { right: true } : { left: true };
      if (press > 0) { press--; if (press === 5) pad = { ...pad, press: true, jump: true, up: true }; }
      if (hold > 0) pad = { ...pad, jump: true };
      if (!pad.left && !pad.right && !pad.jump) pad = { ...pad, punch: false };
    }
    (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = thumb ? 1 : 0;
    if (!thumb && m.mode === 'carries') touchedAsleep++;
    sim.frame(pad);
    watch?.(t, m, p, pad);
  }
  return { won: m.mode === 'won', t: q.log.at(-1)?.t ?? 0, pages: m.pages, taken: m.count.taken, far: m.count.far, dared: m.count.dared, comes: m.count.comes, hurts: q.log.filter((e) => e.what === 'hurt').length, hp: p.hp, touchedAsleep, log: q.log };
}

/** ROUND TWO: up to the flower over him, lets go at a feather, over the dream's boughs to the flower she hangs by, and lets go again */
export function monarchTwo(h: { at: number; late: number; seed?: number; /** he goes on so long the wrong way first (s) */ lost?: number; /** he goes for the flower behind her back, by the long road */ far?: boolean; /** he goes for the one before her nose every time, and never learns (without it: only while her ear is gentle, monarch.ts sharp) */ front?: boolean; /** he stands about so long by her before he goes to the flower (s) */ dawdles?: number; /** he hops too soon, by up to so many px, by his own dice */ slop?: number }, setting: 'normal' | 'easy' = 'normal', most = 150, watch?: (t: number, m: MonarchPiece['m'], p: { x: number; y: number; grounded: boolean }, D: DreamPiece, pad: Pad) => void, /** after she has read her last page, till the round is over */ after?: (q: MonarchPiece, p: { x: number; y: number }) => void, on?: MonarchOn) {
  const sim = on?.sim ?? chairToy(MONARCH_TWO, monarchTwoLayout, setting), P = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces, q = on?.q ?? (P.find((k) => k.kind === 'monarch') as unknown as MonarchPiece), D = P.find((k) => k.kind === 'dream') as unknown as DreamPiece, m = q.m, p = sim.p;
  let climb: number | null = null, due = -1, hop = 0, hold = 0, asleep = 0, gone = 0, idle = 0, seed = h.seed ?? 1, soon = 0, low = 0, was = 0; let pickAt = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const B = D.row.blooms, dreams: number[] = [];
  for (let i = 0; i < most * 30 && m.mode !== 'won'; i++) {
    const t = i / 30, far = !!h.far || (!h.front && m.sharp); let pad: Pad = {}, thumb = true;
    const go = (x: number, near = 14): Pad => (Math.abs(x - p.x) < near ? {} : x > p.x ? { right: true } : { left: true }), under = sim.platforms.find((f) => f.id === (sim.e as unknown as { standingOnId: number }).standingOnId);
    if (hold > 0) hold--;
    if (D.world === 'awake') {
      if (asleep) { dreams.push(t - asleep); asleep = 0; }
      gone = 0;
      if (D.hangs) { if (m.mode === 'comes' && m.up >= h.at) { if (due < 0) due = t + h.late; if (t >= due) thumb = false; } else if (m.half || m.mode === 'settles' || m.mode === 'hangs') thumb = false; else due = -1; }
      else { const f = B.reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a)); pad = go(f.x); if (p.grounded && Math.abs(f.x - p.x) < 50 && !hop && !m.has) { hop = 5; hold = 6; } }
    } else {
      asleep ||= t; gone += 1 / 30; due = -1; if (m.mode !== 'hangs') pickAt = 0;
      const at = m.row.perches.indexOf(m.perch!), side = m.stir > 0 || m.t < 0.1 || !pickAt ? m.ear : pickAt, f = B[at * 2 + ((side < 0) !== far ? 0 : 1)] ?? B[0]; pickAt = side; const dir = (Math.sign(f.x - p.x) || 1) * (gone < (h.lost ?? 0) ? -1 : 1), near = Math.abs(f.x - p.x) < 95;
      if (D.hangs) { if (B[D.hangs.i] === f) thumb = false; else { hop = hop || 5; pad = go(f.x); } }
      else { pad = near ? go(f.x) : dir > 0 ? { right: true } : { left: true };
        // (down on the long road: from step to step, the nearest that is a hop up, on his way if it is the same to him)
        const deep = p.y - m.row.floor > 60, low = p.y - m.row.floor > 330, on = (b: DreamPiece['row']['dream'][number]) => !far || Math.abs(b[0] + b[2] / 2 - f.x) < 130, ups = deep ? D.row.dream.filter((b) => (under ? under.y : p.y) - b[1] > 40 && (under ? under.y : p.y) - b[1] < 100 && on(b)) : [], up = ups.length ? ups.reduce((a, b) => (Math.abs(b[0] + b[2] / 2 - p.x) - dir * 0.3 * (b[0] - p.x) < Math.abs(a[0] + a[2] / 2 - p.x) - dir * 0.3 * (a[0] - p.x) ? b : a)) : null;
        if (up) { const c = up[0] + up[2] / 2; if (climb === null || p.grounded) climb = c; pad = go(climb, 20); if (p.grounded && !hop && Math.abs(c - p.x) < up[2] / 2 + 60) { hop = 5; hold = 9; } }
        else if (climb !== null && !p.grounded) pad = go(climb, 20);
        else if (far && low) climb = null;
        else if (far && !near && Math.abs(f.x - p.x) > 200) climb = null; // (off the end, and down)
        else if (near && m.stir > 0 && idle < (h.dawdles ?? 0)) { idle += 1 / 30; pad = {}; }
        else if (p.grounded && !hop && under) {
        climb = null; const end = dir > 0 ? under.x + under.width - p.x : p.x - under.x; if (near ? Math.abs(f.x - p.x) < 45 : end < 26 + soon) { soon = (h.slop ?? 0) * rnd(); hop = 5; hold = near ? 5 : 11; } } }
    }
    // (set back he waits for a fresh thumb: off, and on again)
    if (D.fresh.holds()) { pad = {}; hop = hold = 0; }
    if (hop > 0 && --hop === 4) pad = { ...pad, press: true, jump: true, up: true };
    if (hold > 0) pad = { ...pad, jump: true };
    (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = thumb ? 1 : 0;
    sim.frame(thumb ? pad : {});
    if (p.grounded && D.world === 'dream') { const y = p.y - m.row.floor; if (y > 150 && was <= 150) low++; was = y; }
    watch?.(t, m, p, D, pad);
  }
  if (after && m.mode === 'won') { let done = false; (sim.e as unknown as { pieceHost: { wins: () => void } }).pieceHost.wins = () => { done = true; }; for (let i = 0; i < 150 && !done; i++) { sim.frame({}); after(q, p); } }
  return { won: m.mode === 'won', t: q.log.at(-1)?.t ?? 0, pages: m.pages, comes: m.count.comes, taken: m.count.taken, misses: m.misses, dared: m.count.dared, falls: D.falls, low, moved: q.log.filter((e) => e.what === 'moves').length, dreams: dreams.map((s) => +s.toFixed(1)), hurts: q.log.filter((e) => e.what === 'hurt').length, log: q.log };
}

/** ROUND TWO: he catches his second flower, and flicks again so many frames after: is he thrown off it? */
export function flickOff(after: number): boolean {
  const sim = chairToy(MONARCH_TWO, monarchTwoLayout, 'normal'), D = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'dream') as unknown as DreamPiece, touch = (n: number) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = n; };
  touch(0); for (let i = 0; i < 30 * 4 && D.world === 'awake'; i++) sim.frame({});
  touch(1); for (let i = 0; i < 30 * 2 && !(sim.p.grounded && !D.hangs); i++) sim.frame({});
  sim.frame({ press: true, jump: true, up: true }); for (let i = 0; i < 60 && !D.hangs; i++) sim.frame({ jump: true });
  if (!D.hangs) throw new Error('no flower'); for (let i = 0; i < after; i++) sim.frame({});
  sim.frame({ press: true, jump: true, up: true }); for (let i = 0; i < 4; i++) sim.frame({ jump: true });
  return !D.hangs;
}

/** ROUND TWO, in the dream: he runs right and hops once, begun `dx` px from a flower (negative: before it): does it catch him? */
export function hopPast(dx: number): boolean {
  const sim = chairToy(MONARCH_TWO, monarchTwoLayout, 'normal'), D = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'dream') as unknown as DreamPiece, touch = (n: number) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = n; }, F = D.row.blooms[2];
  touch(0); for (let i = 0; i < 30 * 5 && D.world === 'awake'; i++) sim.frame({});
  touch(1); for (let i = 0; i < 30; i++) sim.frame({});
  // (on the long road's height nothing hangs: he is put on the flower's own bough, its left end, and runs)
  const b = D.row.dream.find((q) => q[0] < F.x && q[0] + q[2] > F.x)!; Object.assign(sim.p, { x: Math.max(b[0] + 4, F.x + dx - 90), y: b[1], vx: 0, vy: 0, grounded: true }); D.hangs = null;
  let hopped = false; for (let i = 0; i < 60; i++) { const now = !hopped && sim.p.x >= F.x + dx; if (now) hopped = true; sim.frame(now ? { right: true, press: true, jump: true, up: true } : { right: true, jump: hopped }); if (D.hangs) return true; if (hopped && sim.p.grounded && sim.p.x > F.x + dx + 60) return false; }
  return false;
}
/** ROUND TWO, in the dream: he is put beside her twice; what she shows him right then, 3 s later, at the second touch, and 3 s later */
export function touchHer(): Array<{ n: number; i: number; lit: boolean; open: boolean; quiet: boolean }> {
  const sim = chairToy(MONARCH_TWO, monarchTwoLayout, 'normal'), P = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces, q = P.find((k) => k.kind === 'monarch') as unknown as MonarchPiece, D = P.find((k) => k.kind === 'dream') as unknown as DreamPiece, m = q.m, v = q as unknown as { touch: { n: number; i: number }; shown: { open: boolean } | null }, out: ReturnType<typeof touchHer> = [], touch = (n: number) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = n; };
  touch(0); for (let i = 0; i < 30 * 5 && !(D.world === 'dream' && m.mode === 'hangs'); i++) sim.frame({}); touch(1);
  const take = () => out.push({ n: v.touch.n, i: v.touch.i, lit: !!v.shown, open: !!v.shown?.open, quiet: v.touch.i >= 0 && (D.row.blooms[v.touch.i].x - m.x) * m.ear < 0 }), wait = (s: number) => { for (let i = 0; i < s * 30; i++) { m.stir = 0; m.t = 1; sim.frame({}); } };
  for (let k = 0; k < 2; k++) { Object.assign(sim.p, { x: m.x + 30, y: m.y + 150, vx: 0, vy: 0, grounded: false }); D.hangs = null; for (let i = 0; i < 3; i++) sim.frame({}); take(); wait(3); take(); }
  return out;
}
/** ROUND THREE: he hangs himself up, and flicks again so many frames after: does he let go? */
export function flickDrops(after: number): boolean {
  const sim = chairToy(MONARCH_THREE, monarchThreeLayout, 'normal'), m = ((sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'monarch') as unknown as MonarchPiece).m as MonarchRound;
  (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = 1; for (let i = 0; i < 6; i++) sim.frame({});
  while (sim.p.x < m.stop(0).x - 10) sim.frame({ right: true });
  sim.frame({ press: true, jump: true, up: true }); for (let i = 0; i < 60 && m.hold === null; i++) sim.frame({ jump: true });
  if (m.hold === null) throw new Error('no perch'); for (let i = 0; i < after; i++) sim.frame({});
  sim.frame({ press: true, jump: true, up: true }); let off = false; for (let i = 0; i < 4; i++) { sim.frame({ jump: true }); off ||= m.hold === null; } return off;
}

/** ROUND THREE: he sleeps till he has seen her round, chooses a stop, goes there, hangs himself up, and shuts his eyes on a beat */
export interface RoundHand {
  /** how many stops on from her next one he goes for: 0, the next (if he can be there); 1, the one after */
  on: number;
  /** eyes shut at this beat (1 to 3; 4, white); 0: the moment he hangs; 9: never */
  at: number;
  late: number;
  /** he looks at nothing, and hangs himself up at this stop every time */
  stays?: number;
  seed?: number;
}
export function monarchThree(h: RoundHand, setting: 'normal' | 'easy' = 'normal', most = 150, watch?: (t: number, R: MonarchRound, p: { x: number; y: number; grounded: boolean }, pad: Pad, to: number | null) => void, on?: MonarchOn) {
  const sim = on?.sim ?? chairToy(MONARCH_THREE, monarchThreeLayout, setting), q = on?.q ?? ((sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'monarch') as unknown as MonarchPiece), m = q.m as MonarchRound, p = sim.p, F = q.row.floor, /** (where its wood begins: in the level it is the third) */ O = q.row.x0 - 60;
  const open = () => m.stops.filter((_, i) => !m.passes(i)).length;
  let to: number | null = null, looks = 0, hop = 0, hold = 0, due = -1, left = false, waits = 0, longest = 0;
  for (let i = 0; i < most * 30 && m.mode !== 'won'; i++) {
    const t = i / 30; let pad: Pad = {}, thumb = true;
    if (hold > 0) hold--;
    if (m.has || m.mode === 'stands') { to = null; looks = 0; due = -1; left = false; }
    else if (to === null) {
      if (h.stays !== undefined) to = h.stays;
      else { thumb = false; looks++; if (m.off >= 2.4) { to = m.known; /* (of two trees left the other one is the next but one; of one left, that one) */ for (let j = 0; j < Math.min(h.on, open() - 1); j++) to = m.after(to); looks = 0; } }
    } else if (m.hold === to) {
      waits += 1 / 30; longest = Math.max(longest, waits);
      if (h.at === 9) thumb = true;
      else { const now = h.at === 0 || (h.at === 4 ? m.dares() : m.tohim && m.up >= h.at); if (now && due < 0) due = t + h.late; if (left || (due >= 0 && t >= due)) { left = true; thumb = false; } }
    } else {
      left = false; due = -1; waits = 0;
      const Q = m.stop(to), up = Q.row === 1, rise = F - p.y, px = p.x - O, qx = Q.x - O, high = rise > 100 && px < 1000;
      // (she has been there: he looks again)
      if (m.mode === 'hangs' && m.k === to && h.stays === undefined && open() > 1) to = null;
      let x = qx;
      if (up && rise < 170) { x = rise < 20 ? (px < 1150 ? 1330 : px < 1290 ? 420 : 1260) : 420; if (p.grounded && !hop && px < 1290 && (rise < 20 ? px > 1160 : rise < 90 ? px < 1070 : px < 880)) { hop = 5; hold = 6; } }
      else if (!up && high && qx < 960) x = 140;
      pad = Math.abs(x - px) < 12 ? {} : x > px ? { right: true } : { left: true };
      if (x === qx && Math.abs(qx - px) < 70 && p.grounded && !hop) { hop = 5; hold = 7; }
    }
    if (hop > 0 && --hop === 4) pad = { ...pad, press: true, jump: true, up: true };
    if (hold > 0) pad = { ...pad, jump: true };
    (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = thumb ? 1 : 0;
    sim.frame(thumb ? pad : {});
    watch?.(t, m, p, pad, to);
  }
  return { won: m.mode === 'won', t: q.log.at(-1)?.t ?? 0, pages: m.pages, taken: m.count.taken, dared: m.count.dared, longest: +longest.toFixed(1), hurts: q.log.filter((e) => e.what === 'hurt').length, log: q.log };
}

/** THE WHOLE LEVEL, her three rounds one after the other in their own place, from its start till it is won (tools/inspect/wayHands.ts asks how long it takes and whether he ever stands about): the hands above, each in the round he is
 *  in. The quick one knows the fight; the ordinary one is 0.3 s late, gives or takes, and begins its hops up to 25 px off. */
export function monarchLevel(setting: 'normal' | 'easy', w: 'quick' | 'typical', seed = 1, /** the level, begun already (the draw check's page) */ own?: RealPlay) {
  const sim = own ?? monarchToy(setting).sim, N = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'monarch') as unknown as MonarchNights, E = sim.e as unknown as { exitOn: boolean; fightWon?: boolean; input: { touchesDown: number; thumbsDown?: () => number } }, round = (): number => N.round;
  // (played by the real touch, a thumb that only lies there is told by its count: which fingers are at rest is read off the phone's own clock, restingFinger.ts, and none is under this one)
  if (E.input.thumbsDown) E.input.thumbsDown = () => E.input.touchesDown;
  if (round() !== 0) throw new Error('the whole level, not a round of it');
  const quick = w === 'quick', late = quick ? 0.15 : 0.3, over = () => E.exitOn || !!E.fightWon, on = (): MonarchOn => ({ sim, q: N.now }), won: boolean[] = [];
  // (she carries him off, or goes: nothing is asked of him till he is in the next wood)
  const till = (i: number) => { for (let k = 0; k < 30 * 40 && round() === i && !over(); k++) sim.frame({}); };
  won.push(monarchPlay({ at: 2, late, shut: 2.2, climbs: true, ...(quick ? {} : { wobble: 0.05, seed }) }, setting, 200, undefined, on()).won); till(0);
  if (round() === 1) { won.push(monarchTwo({ at: 2, late, seed, ...(quick ? {} : { slop: 25 }) }, setting, 200, undefined, undefined, on()).won); till(1); }
  if (round() === 2) { won.push(monarchThree({ at: 2, late, on: 1 }, setting, 200, undefined, on()).won); till(2); }
  return { won: won.length === 3 && won.every(Boolean) && over(), at: `round ${N.round + 1}, ${N.m.mode}, ${N.m.pages} pages, x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)}, hp ${sim.p.hp}` };
}
