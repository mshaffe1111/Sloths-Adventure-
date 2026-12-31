/**
 * HANDS FOR THE BOSSES THE DRAW CHECK CANNOT MEET THROUGH THE GUARDIANS' PIECE (ENG-W6LEAF, 12-31): the Golem's fight, the Monarch's three nights, and a fight of the old make. Which one it is, is read off the running
 * engine, never off a level's number. The first two are the hands of those levels' own tests, which win them; the third keeps by the boss and strikes whatever is open. tools/perf/run.mjs loads this file into the page.
 */
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { weakOpen, weakRect, type BossDef } from '../../src/game/bossAI.ts';
import { monarchLevel } from '../../src/game/monarchPlays.ts';
import type { BossEntity, PlayerState } from '../../src/game/types.ts';
import { fightPlay } from '../inspect/golemRing.ts';

type Engine = Record<string, any>;
export interface Played { /** he got through all of it */ through: boolean; at: string; /** its parts, in the order he met them */ parts: string[] }
interface BossHand { /** its fight is this one */ is(e: Engine): boolean; /** the part it is in now */ part(e: Engine): string; /** how many parts it has */ parts(e: Engine): number; play(r: RealPlay): { through: boolean; at: string } }
const piece = (e: Engine, kind: string): Engine | undefined => (e.pieces as Engine[] | undefined)?.find((q) => q.kind === kind);

/** AN OLD FIGHT: the longest it may take him (s), so near he strikes (px across, and up), and so long he waits in a phase for its moves (s) */
const OLD = { most: 600, near: 46, up: 60, waits: 90 };
/** he keeps beside the boss till it has shown every move of its phase, then goes for what is open and strikes it, from the floor or out of a jump; hearts are given back to him: it is about what the fight draws, not
 *  about who wins it fairly. What it never showed is said */
function oldFight(r: RealPlay): { through: boolean; at: string } {
  const e = r.e, p = r.p as PlayerState & { maxHp?: number }, arena = e.currentStage.arena as { left: number; right: number; floor: number }, boss = (): BossEntity | null => e.boss ?? null; let hit = -9, up = -9, hold = 0, t = 0, phase = 0, since = 0, opened = -1, left = 0; const shown = new Set<string>();
  const missing = (n: number): string[] => { const d = e.bossDef as BossDef; return Object.keys(d.moves).filter((k) => (d.moves[k].phase ?? 1) <= n && !shown.has(`${n} ${k}`)); };
  for (; t < OLD.most; t += 1 / 30) {
    const b = boss(); if (!b || b.defeated || e.exitOn || e.fightWon) break;
    p.hp = p.maxHp ?? 5; if (e.lives < 5) e.lives = 9;
    if (b.phase !== phase) { phase = b.phase; since = t; } if (b.ai?.move && b.ai.state === 'act') shown.add(`${b.phase} ${b.ai.move}`);
    const def = e.bossDef as BossDef, open = (t - since > OLD.waits || !missing(phase).length) && weakOpen(b, def), w = open ? weakRect(b, def, arena.floor) : null, x = w ? w.x + w.w / 2 : b.x, d = x - p.x, pad: Pad = {}, far = Math.abs(d), feet = w ? p.y - (w.y + w.h) : 0;
    if (!w) opened = -1; else if (opened < 0 || b.hp !== left) { opened = t; left = b.hp; }
    // (some moves are for whoever stands near, some for whoever stands off: now the one, now the other)
    const keeps = Math.floor(t / 7) % 2 ? 330 : 120, dir = far > keeps + 30 ? Math.sign(d) : far < keeps - 40 && keeps > 200 ? (p.x < arena.left + 60 ? 1 : p.x > arena.right - 60 ? -1 : -Math.sign(d) || 1) : 0;
    if (!w) { if (dir) pad[dir > 0 ? 'right' : 'left'] = true; }
    else if (far > OLD.near) pad[d > 0 ? 'right' : 'left'] = true;
    else if (Math.sign(d) !== p.facing && far > 6) pad[d > 0 ? 'right' : 'left'] = true;
    if (w && far < OLD.near + 60 && feet > OLD.up && t - opened > 0.45 && p.grounded && t - up > 0.6) { up = t; hold = 12; pad.press = true; }
    if (!w && p.grounded && t - up > 1.6) { up = t; hold = 9; pad.press = true; }
    if (hold > 0) { hold--; pad.jump = true; }
    // (a chain or a vine that caught him: off it again, the way he was going)
    if ((p.climbing || p.isVineSwinging || p.hanging) && t - up > 0.4) { up = t; hold = 4; pad[d > 0 ? 'right' : 'left'] = pad.press = pad.jump = true; }
    if (w && far < OLD.near + 24 && t - hit > 0.22) { hit = t; pad.punch = true; }
    r.frame(pad);
  }
  const b = boss(); for (let k = 0; k < 30 * 8 && !e.fightWon; k++) r.frame({});
  return { through: !b || !!b.defeated || !!e.fightWon || !!e.exitOn, at: `${t.toFixed(0)} s, ${b ? `${b.hp} of ${b.maxHp} left, phase ${b.phase}, ${b.ai?.state} ${b.ai?.move ?? ''}` : 'he is gone'}, x ${Math.round(p.x)} to his ${b ? Math.round(b.x) : '-'}${[1, 2, 3].some((n) => missing(n).length) ? `; never shown: ${[1, 2, 3].flatMap((n) => missing(n).map((k) => `${k} in phase ${n}`)).join(', ')}` : '; every move of each phase shown'}` };
}

/** the Golem is won: his itch, and the way out (s) */
const GOLEM_END = 7;

const HANDS: BossHand[] = [
  { is: (e) => !!piece(e, 'copyHand')?.fight, part: (e) => piece(e, 'copyHand')!.fight.part, parts: () => 3, play: (r) => { const q = fightPlay('knows it', 'normal', 1, r); for (let k = 0; k < 30 * GOLEM_END; k++) r.frame({}); return { through: q.home, at: q.at }; } },
  { is: (e) => { const q = piece(e, 'monarch'); return !!q && Array.isArray(q.rows); }, part: (e) => `round ${piece(e, 'monarch')!.round + 1}`, parts: (e) => piece(e, 'monarch')!.rows.length, play: (r) => { const q = monarchLevel('normal', 'quick', 1, r); return { through: q.won, at: q.at }; } },
  { is: (e) => !!e.boss?.ai && !!e.bossDef, part: (e) => (e.boss ? `phase ${e.boss.phase}` : 'after'), parts: () => 3, play: oldFight },
];
/** whether somebody here can play what this engine holds */
export const knows = (e: Engine): boolean => HANDS.some((h) => h.is(e));
/** plays it to its end on this engine, frame by frame; `each` is called after every frame, with the part he is in */
export function play(e: Engine, each: (part: string) => void): Played {
  const h = HANDS.find((q) => q.is(e)); if (!h) return { through: false, at: 'nobody here knows this fight', parts: [] };
  const r = RealPlay.on(e), frame = r.frame.bind(r), parts: string[] = [], now = () => { const k = h.part(e); if (!parts.includes(k)) parts.push(k); return k; }; now();
  r.frame = (pad) => { frame(pad); each(now()); };
  const q = h.play(r); return { through: q.through && parts.length >= h.parts(e), at: `${q.at}; ${parts.join(', ')}`, parts };
}
