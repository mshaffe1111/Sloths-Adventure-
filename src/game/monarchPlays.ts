/** 8-10's hands on the real engine (monarch.ts; DIRECT-65), for its test and tools/inspect: how a player answers, not what the rule says */
import { chairToy } from './direct/chairsToy.ts';
import { MONARCH_TOY, MONARCH_TWO, monarchLayout, monarchTwoLayout } from './direct/monarchHarness.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import type { MonarchPiece } from './pieces/monarchPiece.ts';
import type { Pad } from './realPlay.ts';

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
export function monarchToy(setting: 'normal' | 'easy' = 'normal') {
  const sim = chairToy(MONARCH_TOY, monarchLayout, setting), q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'monarch') as unknown as MonarchPiece;
  return { sim, q, run: (secs: number, pad: Pad = {}) => { for (let i = 0; i < secs * 30 - 1e-6; i++) sim.frame(pad); } };
}
/** plays till the round is won or `most` s are gone */
export function monarchPlay(h: MonarchHand, setting: 'normal' | 'easy' = 'normal', most = 180, watch?: (t: number, m: MonarchPiece['m'], p: { x: number; y: number; grounded: boolean }, pad: Pad) => void) {
  const { sim, q } = monarchToy(setting), m = q.m, p = sim.p, R = q.row, A = R.boughs[0].y;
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
        const left = p.x < 1480, at = left ? 1480 - p.x : p.x - 1480, rise = R.floor - p.y, inside = rise < 20 && at > 580;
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
export function monarchTwo(h: { at: number; late: number; seed?: number; /** he goes on so long the wrong way first (s) */ lost?: number }, setting: 'normal' | 'easy' = 'normal', most = 150, watch?: (t: number, m: MonarchPiece['m'], p: { x: number; y: number; grounded: boolean }, D: DreamPiece, pad: Pad) => void) {
  const sim = chairToy(MONARCH_TWO, monarchTwoLayout, setting), P = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces, q = P.find((k) => k.kind === 'monarch') as unknown as MonarchPiece, D = P.find((k) => k.kind === 'dream') as unknown as DreamPiece, m = q.m, p = sim.p;
  let due = -1, hop = 0, hold = 0, asleep = 0, gone = 0; const B = D.row.blooms, dreams: number[] = [];
  for (let i = 0; i < most * 30 && m.mode !== 'won'; i++) {
    const t = i / 30; let pad: Pad = {}, thumb = true;
    const go = (x: number, near = 14): Pad => (Math.abs(x - p.x) < near ? {} : x > p.x ? { right: true } : { left: true }), under = sim.platforms.find((f) => f.id === (sim.e as unknown as { standingOnId: number }).standingOnId);
    if (hold > 0) hold--;
    if (D.world === 'awake') {
      if (asleep) { dreams.push(t - asleep); asleep = 0; }
      gone = 0;
      if (D.hangs) { if (m.mode === 'comes' && m.up >= h.at) { if (due < 0) due = t + h.late; if (t >= due) thumb = false; } else if (m.half || m.mode === 'settles' || m.mode === 'hangs') thumb = false; else due = -1; }
      else { const f = B.reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a)); pad = go(f.x); if (p.grounded && Math.abs(f.x - p.x) < 50 && !hop && !m.has) { hop = 5; hold = 6; } }
    } else {
      asleep ||= t; gone += 1 / 30; due = -1;
      const f = B[m.row.perches.indexOf(m.perch!)] ?? B[0], dir = (Math.sign(f.x - p.x) || 1) * (gone < (h.lost ?? 0) ? -1 : 1), near = Math.abs(f.x - p.x) < 95;
      if (D.hangs) { if (B[D.hangs.i] === f) thumb = false; else { hop = hop || 5; pad = go(f.x); } }
      else { pad = near ? go(f.x) : dir > 0 ? { right: true } : { left: true }; if (p.grounded && !hop && under) { const end = dir > 0 ? under.x + under.width - p.x : p.x - under.x; if (near ? Math.abs(f.x - p.x) < 45 : end < 26) { hop = 5; hold = near ? 5 : 11; } } }
    }
    // (set back he waits for a fresh thumb: off, and on again)
    if (D.fresh.holds()) { pad = {}; hop = hold = 0; }
    if (hop > 0 && --hop === 4) pad = { ...pad, press: true, jump: true, up: true };
    if (hold > 0) pad = { ...pad, jump: true };
    (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = thumb ? 1 : 0;
    sim.frame(thumb ? pad : {});
    watch?.(t, m, p, D, pad);
  }
  return { won: m.mode === 'won', t: q.log.at(-1)?.t ?? 0, pages: m.pages, comes: m.count.comes, taken: m.count.taken, misses: m.misses, dared: m.count.dared, falls: D.falls, dreams: dreams.map((s) => +s.toFixed(1)), hurts: q.log.filter((e) => e.what === 'hurt').length, log: q.log };
}
