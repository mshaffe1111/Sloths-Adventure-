/**
 * THE OFFENDED MOTH (8-5, Klonoa: "Grab on, push off!"; ENG-W5F), the rule alone. She is on her own way across, along her own line. He touches her and his hands close by themselves: he hangs from her
 * feet, and she carries him on, sinking. A flick up kicks off her: he goes up, she goes DOWN; then she comes back up to her line, grumbling, and flies on. He is faster than she is: in the air he has to
 * wait for her under his leaf. That wait is the whole game, and it is why mashing does not do: without the leaf he is down before she is back.
 * With BUDS under her line (the lead's change of 12-24, 4:10 PM): a kick over one drops her on to it, and it throws her back up, on along the way: push, down, bud, up, there she is again. Beside one she falls
 * past it, deep, and is too late back. A bud has thrown once and is shut till he starts again.
 * World px, y down; pieces/mothPiece.ts runs her on a stage.
 */
export const MOTH = {
  /** her body's half width and height; how far from hanging right under her his hands still close (px, across, too high, too low); his feet hang this far under it */
  /** after misses (`soon` 1): his hands close from this much further off across (px), and she comes this much faster toward him (px/s) */
  kind: { x: 22, chase: 120 },
  half: 40, tall: 30, reach: { x: 54, up: 84, down: 32 }, hang: 120, /** how fast his body swings in under her once his hands have closed (1/s): he is never yanked */ swing: 11,
  /** she cannot be taken again so soon after a kick (s) */
  shy: 0.3,
  /** carrying him: how fast on by herself, and with his thumb that way or against (px/s); how fast she sinks at first, and once she can no more (px/s), after so long (s) */
  carry: { on: 130, with: 200, against: 20, sink: 40, tired: 230, holds: 1.1 },
  /** the kick: him up (px/s), her down (px/s) for so long (s) */
  up: 700, down: 520, fall: 0.42,
  /** flying back up to her line, and on along it (px/s) */
  climb: 360, on: 215, cruise: 130,
  /** home again after he fell (px/s) */
  home: 900,
} as const;

/** what a bud does: she lands on one this near (px across), at this speed; it holds her a blink (s), and throws her so high over her line's height at the top (px), pulled down at `g` */
export const BUD = { near: 42, drop: 800, holds: 0.1, over: 6, g: 1650, /** no bud under her: so deep under her line, and she comes back so slowly (px, px/s) */ deep: 620, tired: 250 } as const;
export interface BudRow { x: number; y: number; /** how far on it throws her, from itself to the top of her flight (px) */ on: number }
export interface MothRow { /** where she waits; her line's height */ x: number; y: number; /** she turns back here, and waits for him here too */ x1: number; buds?: readonly BudRow[] }
export type MothMode = 'wait' | 'held' | 'down' | 'back' | 'home' | 'drop' | 'bud' | 'thrown';
export interface Moth { row: MothRow; x: number; y: number; vx: number; vy: number; mode: MothMode; /** s in this mode */ t: number; /** kicks since she last waited at home */ kicks: number; /** the bud she is on or came off, and which have thrown */ bud: number; spent: boolean[] }
export const newMoth = (row: MothRow): Moth => ({ row, x: row.x, y: row.y, vx: 0, vy: 0, mode: 'wait', t: 0, kicks: 0, bud: -1, spent: (row.buds ?? []).map(() => false) });

const to = (m: Moth, mode: MothMode) => { m.mode = mode; m.t = 0; };
/** are his hands on her (his x and feet y), and may he take her */
export const mothTaken = (m: Moth, x: number, feet: number, soon = 0): boolean =>
  m.mode !== 'held' && m.mode !== 'home' && m.mode !== 'drop' && m.mode !== 'bud' && !(m.mode === 'down' && m.t < MOTH.shy) && Math.abs(x - m.x) < MOTH.reach.x + MOTH.kind.x * soon && feet - MOTH.hang - m.y > -MOTH.reach.up && feet - MOTH.hang - m.y < MOTH.reach.down;
/** his hands close: she takes his way with her, and dips under him */
export function takeMoth(m: Moth, vx: number, vy: number): void { m.vx = Math.max(30, Math.min(270, vx)); m.vy = Math.max(0, Math.min(200, vy * 0.6)); to(m, 'held'); }
/** he kicks off */
export function kickMoth(m: Moth): void {
  m.vy = MOTH.down; m.vx *= 0.4; m.kicks++;
  m.bud = budUnder(m);
  to(m, m.row.buds ? 'drop' : 'down');
}
/** the open bud a kick now would drop her on; -1: none */
export const budUnder = (m: Moth): number => (m.row.buds ?? []).findIndex((b, i) => !m.spent[i] && b.y > m.y && Math.abs(b.x - m.x) < BUD.near);
/** he has let go of her on firm ground: she shakes herself and flies back up to her line */
export const restMoth = (m: Moth): void => to(m, 'back');
export const sendHome = (m: Moth): void => { if (m.mode !== 'wait' && m.mode !== 'home') to(m, 'home'); };

const ease = (v: number, goal: number, by: number) => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by));
/** one step. `steer`: his thumb, while he hangs. `soon` 0..1: how much sooner and nearer she comes back to him (after misses), toward `his` x */
export function stepMoth(m: Moth, dt: number, steer: -1 | 0 | 1, soon = 0, his = m.x): void {
  m.t += dt;
  const M = MOTH, r = m.row;
  if (m.mode === 'held') {
    const C = M.carry, goal = steer > 0 ? C.with : steer < 0 ? C.against : C.on;
    m.vx = ease(m.vx, goal, 420 * dt);
    m.vy = ease(m.vy, m.t > C.holds ? C.tired : C.sink, (m.vy > C.sink ? 900 : 420) * dt);
  } else if (m.mode === 'drop') {
    const b = m.row.buds?.[m.bud];
    m.vy = ease(m.vy, BUD.drop, 2400 * dt);
    if (!b) { m.vx = ease(m.vx, 0, 300 * dt); if (m.y > r.y + BUD.deep) to(m, 'back'); }
    else {
      // (on to the middle of it)
      m.vx = (b.x - m.x) * 9;
      if (m.y + m.vy * dt >= b.y - MOTH.tall) { m.x = b.x; m.y = b.y - MOTH.tall; m.vx = m.vy = 0; m.spent[m.bud] = true; to(m, 'bud'); return; }
    }
  } else if (m.mode === 'bud') {
    if (m.t >= BUD.holds) { const b = m.row.buds![m.bud], h = m.y - (r.y - BUD.over), up = Math.sqrt(2 * BUD.g * h); m.vy = -up; m.vx = b.on / (up / BUD.g); to(m, 'thrown'); }
  } else if (m.mode === 'thrown') {
    m.vy += BUD.g * dt * (m.vy > -120 ? 0.45 : 1);
    if (m.vy > 0) { m.vy = 0; to(m, 'back'); }
  } else if (m.mode === 'down') {
    m.vy = Math.max(0, M.down * (1 - m.t / (M.fall * (1 - 0.3 * soon))));
    if (m.vy <= 0) to(m, 'back');
  } else if (m.mode === 'back') {
    const off = r.y - m.y, near = Math.abs(off) < 26;
    m.vy = ease(m.vy, Math.max(-(m.row.buds && off < -60 ? BUD.tired : M.climb) * (1 + 0.25 * soon), Math.min(M.climb, off * 6)), 1500 * dt);
    const chase = soon > 0 ? Math.max(-M.kind.chase, Math.min(M.kind.chase, (his - m.x) * 3)) * soon : 0;
    m.vx = ease(m.vx, m.x >= r.x1 ? 0 : (near ? M.cruise : M.on) + chase, 700 * dt);
  } else if (m.mode === 'home') {
    const dx = r.x - m.x, dy = r.y - m.y, d = Math.hypot(dx, dy);
    if (d < M.home * dt) { m.x = r.x; m.y = r.y; m.vx = m.vy = 0; m.kicks = 0; m.bud = -1; m.spent.fill(false); to(m, 'wait'); return; }
    m.vx = (dx / d) * M.home; m.vy = (dy / d) * M.home;
  } else { m.vx = m.vy = 0; }
  m.x += m.vx * dt;
  m.y += m.vy * dt;
}
