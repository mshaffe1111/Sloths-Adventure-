/**
 * A BOT THAT THINKS, for a hall of stone sentries (ENG-W7SENTRY; sentryWalk.ts): it plays a copy of the very rule forward (Hall itself, with Pokey as a dot that runs and
 * climbs), keeps the best few of all moves by the clock, does the first of them on the real engine by the pad, looks again, and thinks again.
 *   npx tsx tools/inspect/sentryPlan.ts [--setting easy] [--seeds 3] [--runs]     --runs: the control, one who only ever runs to the nearest piece and never knocks
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { SENTRY_TOY, sentryToyLayout } from '../../src/game/direct/sentryHarness.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { breathNow } from '../../src/game/faceStone.ts';
import { Hall, SENTRY, type SentryRow } from '../../src/game/sentryWalk.ts';
import type { SentryPiece } from '../../src/game/pieces/sentryPiece.ts';

/** as a pad has him run and climb; off a ladder's top he takes so long; and he keeps so much more room than he needs (px) */
const RUN = 262, CLIMB = 212, DT = 1 / 15, OFF = 0.27, ROOM = 14;
type Move = readonly ['go', number, number] | readonly ['knock', number] | readonly ['wait'];
interface World { h: Hall; x: number; y: number; ladder: number; way: number; past: Array<{ x: number; y: number }>; got: boolean[]; t: number; dead: boolean; sc?: number; /** he is still coming off a ladder (s) */ off?: number }
const floorOf = (r: SentryRow, y: number) => { let b = 0; r.floors.forEach((q, i) => { if (Math.abs(q - y) < Math.abs(r.floors[b] - y)) b = i; }); return b; };
function copyHall(h: Hall, easy: boolean): Hall {
  const n = new Hall(h.row, easy, () => breathNow(easy)), any = n as unknown as { faces: unknown[]; who: unknown[] };
  n.comes = h.comes; n.awake = h.awake; n.calm = h.calm;
  any.faces = h.faces.map((f) => ({ ...f })); any.who = h.who.map((s) => ({ ...s }));
  return n;
}
const copy = (w: World, easy: boolean): World => ({ ...w, h: copyHall(w.h, easy), past: w.past.slice(-Math.round(SENTRY.late / DT) - 2), got: [...w.got], sc: undefined });
/** one step towards a place; true when he is there */
function step(w: World, to: readonly [number, number] | null): boolean {
  const r = w.h.row; let there = true; w.t += DT;
  if (w.ladder >= 0) {
    const l = r.ladders![w.ladder], end = r.floors[w.way < 0 ? l.on + 1 : l.on]; there = false;
    w.y += w.way * Math.min(Math.abs(end - w.y), CLIMB * DT); if (Math.abs(end - w.y) < 1) { w.y = end; w.ladder = -1; w.off = w.way < 0 ? OFF : 0.07; }
  } else if ((w.off ?? 0) > 0) { w.off! -= DT; there = false; } else if (to) {
    const on = floorOf(r, w.y);
    let x = to[1];
    if (on !== to[0]) { const up = to[0] > on, ways = r.ladders!.map((l, i) => ({ l, i })).filter(({ l }) => l.on === (up ? on : on - 1)).sort((a, b) => Math.abs(a.l.x - w.x) + Math.abs(a.l.x - to[1]) - Math.abs(b.l.x - w.x) - Math.abs(b.l.x - to[1])); x = ways[0].l.x; if (Math.abs(x - w.x) < 3) { w.ladder = ways[0].i; w.way = up ? -1 : 1; } }
    there = on === to[0] && Math.abs(x - w.x) < 3; w.x += Math.sign(x - w.x) * Math.min(Math.abs(x - w.x), RUN * DT);
  }
  w.past.push({ x: w.x, y: w.y });
  if (!w.h.awake && (Math.abs(w.x - r.back.x) > 46 || Math.abs(w.y - r.floors[r.back.on ?? 0]) > 40)) w.h.awake = true;
  const q = w.past[Math.max(0, w.past.length - 1 - Math.round(SENTRY.late / DT))];
  if (w.h.step(DT, { x: q.x, on: floorOf(r, q.y), runs: true }, w).some((e) => e.what === 'has him') || w.h.who.some((s) => (s.phase === 'walks' || s.phase === 'climbs' || s.phase === 'thinks' || s.phase === 'hat') && Math.abs(s.x - w.x) < SENTRY.has + ROOM && w.y > s.y - SENTRY.reach.up - ROOM && w.y < s.y + SENTRY.reach.down + ROOM)) w.dead = true;
  const on = floorOf(r, w.y), lie = r.pieces ?? [];
  if (w.ladder < 0) { lie.forEach((c, i) => { if ((c.on ?? 0) === on && Math.abs(c.x - w.x) < SENTRY.take) w.got[i] = true; }); let k = lie.length; r.sentries.forEach((s, j) => { if (!s.piece) return; const m = w.h.who[j]; if (m.phase === 'in' && m.on === on && Math.abs(m.x - w.x) < 30) w.got[k] = true; k++; }); }
  return there;
}
const won = (w: World) => w.got.every(Boolean);
function moves(w: World): Move[] {
  const r = w.h.row, on = floorOf(r, w.y), m: Move[] = [['wait']];
  (r.pieces ?? []).forEach((c, i) => { if (!w.got[i]) m.push(['go', c.on ?? 0, c.x]); });
  r.faces.forEach((f, i) => { m.push(['go', f.on ?? 0, f.x - 80], ['go', f.on ?? 0, f.x + 80]); if (w.ladder < 0 && (f.on ?? 0) === on && Math.abs(f.x - w.x) < SENTRY.knock - 20 && w.h.faces[i].phase === 'shut') m.push(['knock', i]); });
  for (const l of r.ladders ?? []) m.push(['go', l.on, l.x], ['go', l.on + 1, l.x]);
  return m;
}
function act(w0: World, m: Move, easy: boolean): World {
  const w = copy(w0, easy);
  if (m[0] === 'knock') { w.h.knock(m[1]); step(w, null); return w; }
  for (let i = 0; i < (m[0] === 'wait' ? 0.5 : 8) / DT && !w.dead; i++) if (step(w, m[0] === 'go' ? [m[1], m[2]] : null) && m[0] === 'go') break;
  return w;
}
/** the best way on from here: his moves; whole is whether it wins, else it is the best it saw */
export function think(w0: World, easy: boolean, rnd: () => number, width = 24, secs = 32): { path: Move[]; whole: boolean; t: number } {
  const score = (w: World) => (w.sc ??= w.got.filter(Boolean).length * 30 + (w.h.who.some((s, j) => s.phase === 'in' && w.h.row.sentries[j].piece) ? 8 : 0) + (w.h.faces.some((f) => f.phase !== 'shut') ? 3 : 0) + rnd() * 10);
  type N = { w: World; path: Move[] };
  const B: N[][] = Array.from({ length: secs * 2 + 2 }, () => []), seen = new Set<string>(); B[0].push({ w: { ...copy(w0, easy), t: 0 }, path: [] });
  let best: N = B[0][0];
  for (let b = 0; b <= secs * 2; b++) {
    const own = B[b].sort((p, q) => score(q.w) - score(p.w)).slice(0, width);
    for (const n of own) for (const m of moves(n.w)) {
      const w = act(n.w, m, easy); if (w.dead) continue;
      const key = [Math.round(w.t * 2), Math.round(w.x / 40), Math.round(w.y / 60), ...w.h.who.map((s) => `${Math.round(s.x / 50)},${Math.round(s.y / 70)},${s.phase === 'in'}`), ...w.h.faces.map((f) => f.phase), ...w.got].join('|');
      if (seen.has(key)) continue; seen.add(key);
      const q = { w, path: [...n.path, m] };
      if (won(w)) return { path: q.path, whole: true, t: w.t };
      if (score(w) > score(best.w) || !best.path.length) best = q;
      const to = Math.max(m[0] === 'knock' ? b : b + 1, Math.floor(w.t * 2)); if (to < B.length) { if (to === b && own.length < width * 3) own.push(q); else if (to !== b) B[to].push(q); }
    }
    B[b] = [];
  }
  return { path: best.path, whole: false, t: 1e9 };
}

export interface HallPlay { won: boolean; t: number; caught: number; knocks: number; in: number; overHat: number; sees: number[]; say: string[] }
/** plays the hall on the engine; `slow`: he does each thing so many seconds late */
export function playHall(setting: 'normal' | 'easy', seed: number, o: { runs?: boolean; slow?: number; cap?: number; lost?: number } = {}): HallPlay {
  const easy = setting === 'easy'; let s = seed * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  setDifficulty(setting); DIRECT_LEVELS[SENTRY_TOY] = { id: SENTRY_TOY, layouts: [{ normal: sentryToyLayout('normal', 2), easy: sentryToyLayout('easy', 2) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SENTRY_TOY), () => {
      const r = new RealPlay(SENTRY_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece, H = 2, row = k.rows[H], say: string[] = [];
      r.safe = false; let n = 0; const past: Array<{ x: number; y: number }> = [], frame = (pad: Pad) => { r.frame(pad); if (n++ % 2 === 0) past.push({ x: r.p.x, y: r.p.y }); }, t = () => n / 30;
      for (let i = 0; i < 20; i++) frame({});
      const world = (): World => ({ h: k.halls[H], x: r.p.x, y: r.p.y, ladder: -1, way: 0, past: past.slice(-12), got: [...k.got[H]], t: 0, dead: false });
      const taken = () => k.log.filter((q) => q.hall === H && q.what === 'has him').length;
      /** by the pad: along the floor to x, up or down the ladder; ends when there, taken, or after `secs` */
      const go = (to: readonly [number, number], secs: number) => {
        const was = taken(), end = t() + secs; let hold: { l: number; way: number } | null = null;
        while (t() < end && taken() === was) {
          const p = r.p, on = floorOf(row, p.y);
          if (hold) {
            const l = row.ladders![hold.l], goal = row.floors[hold.way < 0 ? l.on + 1 : l.on];
            if (p.grounded && Math.abs(p.y - goal) < 14) { hold = null; continue; }
            if (!p.climbing && Math.abs(p.x - l.x) > 12) { frame(p.x < l.x ? { right: true } : { left: true }); continue; }
            frame(hold.way < 0 ? { up: true } : { down: true }); continue;
          }
          if (on === to[0] && Math.abs(p.x - to[1]) < 14) { frame({}); return true; }
          let x = to[1];
          if (on !== to[0]) { const up = to[0] > on, w = row.ladders!.map((l, i) => ({ l, i })).filter(({ l }) => l.on === (up ? on : on - 1)).sort((a, b) => Math.abs(a.l.x - p.x) + Math.abs(a.l.x - to[1]) - Math.abs(b.l.x - p.x) - Math.abs(b.l.x - to[1]))[0]; x = w.l.x; if (Math.abs(p.x - x) < 14) { hold = { l: w.i, way: up ? -1 : 1 }; continue; } }
          frame(p.x < x ? { right: true } : { left: true });
        }
        return false;
      };
      let mind: Move[] = [];
      const cap = o.cap ?? 120, most = o.lost ?? 99;
      while (!k.got[H].every(Boolean) && t() < cap && taken() < most) {
        if (k.caught) { frame({}); mind = []; continue; }
        if (o.runs) { const left = (row.pieces ?? []).filter((_, i) => !k.got[H][i]), g = left[0] ?? { x: row.x0 + 40 + rnd() * 480, on: Math.floor(rnd() * 4) }; go([g.on ?? 0, g.x], 4); continue; }
        // (what he had in mind, while it still comes out; else he thinks again)
        const now = world(); let on: World = now, ok = mind.length > 0;
        for (const m of mind) { on = act(on, m, easy); if (on.dead) { ok = false; break; } if (won(on)) break; }
        if (!ok || !won(on)) { const p = think(now, easy, rnd, 40); mind = p.path; say.push(`${t().toFixed(1)} thinks: ${p.whole ? `${p.t.toFixed(0)} s to go` : 'no way seen'}`); }
        const m = mind.shift() ?? (['wait'] as const);
        if (o.slow) for (let i = 0; i < o.slow * 30; i++) frame({});
        say.push(`${t().toFixed(1)} ${m[0] === 'go' ? `to floor ${m[1]}, ${m[2] - row.x0}` : m.join(' ')}`);
        if (m[0] === 'knock') { frame({ punch: true }); frame({}); } else if (m[0] === 'wait') for (let i = 0; i < 15; i++) frame({}); else go([m[1], m[2]], 6);
      }
      const c = (w: string) => k.log.filter((q) => q.hall === H && q.what === w).length;
      return { won: k.got[H].every(Boolean), t: t(), caught: taken(), knocks: c('knock'), in: c('in'), overHat: c('over the hat'), sees: [], say };
    });
  } finally { delete DIRECT_LEVELS[SENTRY_TOY]; setDifficulty('normal'); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (q: string, d: string) => { const i = process.argv.indexOf(`--${q}`); return i > 0 ? process.argv[i + 1] : d; };
  for (const s of arg('setting', 'normal,easy').split(',') as Array<'normal' | 'easy'>) for (let i = 1; i <= Number(arg('seeds', '3')); i++) {
    const q = playHall(s, i, { runs: process.argv.includes('--runs'), slow: Number(arg('slow', '0')), lost: Number(arg('lost', '99')) });
    console.log(`${s} ${i}: ${q.won ? 'WON' : 'not won'} in ${q.t.toFixed(1)} s, taken back ${q.caught}, knocks ${q.knocks}, in the floor ${q.in}, over the hat ${q.overHat}`);
    if (process.argv.includes('--say')) console.log(q.say.map((l) => `   ${l}`).join('\n'));
  }
}
