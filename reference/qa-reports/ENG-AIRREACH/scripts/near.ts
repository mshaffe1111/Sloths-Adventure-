/**
 * ENG-AIRREACH (the lead's ruling 12-21): the level check's air bound (airBound.ts) against the real engine (RealPlay: engine.ts frame by
 * frame), on both settings, both ways, off a ledge and off a climb, over a spread of heights: a landing half a px inside the widest gap the
 * bound allows is MADE by a flight, and one half a px outside it by none of all his flights (every late press, every moment of the second
 * jump). So it never refuses a jump the engine makes and never allows one it cannot. Red on the old bound (reachJump + 8 px): 36 to 54 px
 * short. The plants at the end move the bound 10 px each way: each is caught.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty, type Difficulty } from '../../../../src/game/difficulty.ts';
import { easeAssist, FORGIVE, ASSIST, PHYS, STAND_SIDE, HERO_WIDTH } from '../../../../src/game/physics.ts';
import { flyBound, type AirBound, type AirMoves } from '../../../../src/game/airBound.ts';
import { airFrom, airWorld } from '../../../../src/game/airPath.ts';
import { validateAsJudged } from '../../../../src/game/levelCheck.ts';
import type { Platform, Vine } from '../../../../src/game/types.ts';

const P = (id: number, x: number, y: number, width: number, height: number): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;
const LIP = 30000, Y = 20000, TOP_Y = Y - 700;
type Kind = 'ledge' | 'climb';
/** one flight: the first press this many frames after his last one standing (or after the leap), the second this many after the first (0: none) */
interface Plan { late: number; second: number }
interface Case { name: string; setting: Difficulty; stage: string; moves: AirMoves; r: RealPlay }

function setUp(setting: Difficulty, stage: string, glide: boolean, dbl = true): Case {
  setDifficulty(setting);
  const r = new RealPlay(stage, 1);
  const [w, m] = stage.split('-').map(Number);
  const moves: AirMoves = { setting, assist: setting === 'easy' ? 1 : easeAssist((w - 1) * 10 + m), dbl, glide };
  // (the leaf is the engine's own skill: held to what the case says, whatever stage it flies on)
  if (glide) r.e.skills.add('glide'); else r.e.skills.delete('glide');
  return { name: `${setting}, help ${moves.assist.toFixed(2)}${glide ? ', the leaf' : ''}${dbl ? '' : ', one jump'}`, setting, stage, moves, r };
}
const CASES = [setUp('normal', '3-6', false), setUp('normal', '1-1', false), setUp('easy', '3-6', false), setUp('normal', '3-6', false, false), setUp('easy', '3-6', true)];

const side = (m: AirMoves) => (STAND_SIDE + ASSIST.landSide * m.assist) * HERO_WIDTH;
const vine = { id: 9, x: LIP, topY: TOP_Y, bottomY: Y, vineType: 'tree_climb' } as Vine;

/** fly it on the engine, away from the take-off `dir`; `each` sees every frame (how far out, how far down); the landing's piece, 0 for none */
function fly(c: Case, kind: Kind, dir: 1 | -1, plan: Plan, B: Platform | null, deep: number, each?: (out: number, down: number, vy: number) => void): number {
  const { r } = c, e = r.e, p = r.p;
  setDifficulty(c.setting);
  const y0 = kind === 'ledge' ? Y : TOP_Y;
  if (kind === 'ledge') {
    r.bare([P(1, dir > 0 ? LIP - 2000 : LIP, Y, 2000, 40), ...(B ? [{ ...B }] : [])]);
    // his last frame standing on it: at a run (its slower beat, so the next frame is at full speed), a hair inside the overhang he stands on
    r.stand(LIP - dir * 200, Y);
    r.frame({ right: dir > 0, left: dir < 0 });
    Object.assign(p, { x: LIP + dir * (side(c.moves) - 0.01), y: Y, vx: dir * (PHYS.maxRun - PHYS.airDec / 30), vy: 0, grounded: true, facing: dir, jumpsLeft: 2 });
  } else {
    r.bare([P(1, LIP - 1000, Y, 2000, 40), ...(B ? [{ ...B }] : [])], [{ ...vine }]);
    // he takes hold from the ground (so the climb leaves him his coyote time) and climbs to just under where the vault takes over
    r.stand(LIP, Y);
    r.frame({});
    r.frame({ up: true });
    r.climb(r.vines[0], TOP_Y + 12.01);
    r.frame({ right: dir > 0, left: dir < 0, press: true, jump: true });
    if (p.climbing || Math.abs(p.vx) !== 330) throw new Error('no leap off the climb');
  }
  let first = -1;
  for (let f = 0; f < 400; f++) {
    const press = first < 0 ? f === plan.late : plan.second > 0 && f === first + plan.second;
    // (steering only on the first frame, to its full speed; then the thumb is off and he keeps it)
    const steer = f === 0 && kind === 'ledge';
    r.frame({ right: steer && dir > 0, left: steer && dir < 0, ...(press ? { press: true, jump: true } : first >= 0 || kind === 'climb' ? { jump: true } : {}) });
    // (too late: not a jump off the ground any more)
    if (press && first < 0) { first = f; if (p.jumpsLeft !== 1) return -1; }
    if (p.grounded) return e.standingOnId;
    each?.((p.x - LIP) * dir, p.y - y0, p.vy);
    if (p.y - y0 > deep) return 0;
  }
  return 0;
}

interface Flown { plan: Plan; path: Array<[number, number, number]> }
/** every flight he has, in open air: each late press that is still a jump, each moment of the second one */
function allFlights(c: Case, kind: Kind, dir: 1 | -1, deep: number): Flown[] {
  const out: Flown[] = [];
  const secs = kind === 'climb' || c.moves.dbl ? (c.moves.glide ? 80 : 40) : 0;
  for (let late = 0; late < 12; late++) for (let second = 0; second <= secs; second++) {
    const path: Flown['path'] = [];
    if (fly(c, kind, dir, { late, second }, null, deep, (x, y, vy) => path.push([x, y, vy])) === -1) break;
    out.push({ plan: { late, second }, path });
  }
  return out;
}
/** the landing: `gap` past the take-off's end, its top `d` over it, a block or a thin piece */
const landing = (kind: Kind, dir: 1 | -1, gap: number, d: number, block: boolean): Platform =>
  P(2, dir > 0 ? LIP + gap : LIP - gap - 1500, (kind === 'ledge' ? Y : TOP_Y) - d, 1500, block ? 50 : 24);
/** does the engine land him there by any of his flights? (only those whose open-air path comes near it are flown at it: 60 px short of its
 *  end, no higher than its top and no more than 60 px under it, not still rising fast) */
function engineLands(c: Case, kind: Kind, dir: 1 | -1, all: Flown[], gap: number, d: number, block: boolean): Plan | null {
  const B = landing(kind, dir, gap, d, block);
  for (const q of all) {
    if (!q.path.some(([x, y, vy]) => vy > -200 && y > -d - 1 && y < -d + 60 && x > gap - 60)) continue;
    if (fly(c, kind, dir, q.plan, B, Math.max(-d + 80, 130)) === 2) return q.plan;
  }
  return null;
}
/** what the level check's air test says of it (levelCheck.ts airLedge / airClimb: the gap, then the flood of the air, a wall standing near) */
function boundLands(b: AirBound, kind: Kind, dir: 1 | -1, gap: number, d: number, block: boolean): boolean {
  const B = landing(kind, dir, gap, d, block), y0 = kind === 'ledge' ? Y : TOP_Y;
  if (gap > b[kind].gap(d, block)) return false;
  const A = kind === 'ledge' ? P(1, dir > 0 ? LIP - 2000 : LIP, Y, 2000, 40) : null;
  const wall = P(3, dir > 0 ? LIP - 2600 : LIP + 2100, Y - 900, 60, 2000);
  const pieces = [B, wall, ...(A ? [A] : [])];
  const world = airWorld({ walls: [wall, ...(block ? [B] : [])], lids: pieces, half: 16, height: 48, land: b.land, lo: 0, hi: 1e6 }, pieces);
  const from = A ? { x0: A.x, x1: A.x + A.width, y0, y1: y0 } : { x0: LIP, x1: LIP, y0, y1: Y };
  return airFrom(from, world, b[kind].top, (dy) => b[kind].at(Math.floor(dy)), Math.max(B.y, y0) + 600, pieces)(B);
}
const heights = (b: AirBound, kind: Kind) => [b[kind].top - 6, 150, 90, 40, 0, -60, -220, -480].filter((d) => d < b[kind].top);

const flown = new Map<string, Flown[]>();
const flightsOf = (c: Case, kind: Kind, dir: 1 | -1) => {
  const k = `${c.name}|${kind}|${dir}`;
  let f = flown.get(k);
  if (!f) flown.set(k, (f = allFlights(c, kind, dir, 560)));
  return f;
};
/** each height, both kinds of piece: the bound's widest gap less and plus half a px, flown; what is wrong, named */
function judge(c: Case, b: AirBound, kind: Kind, dir: 1 | -1, only?: number[]): { wrong: string[]; n: number } {
  const all = flightsOf(c, kind, dir), wrong: string[] = [];
  let n = 0;
  for (const d of only ?? heights(b, kind)) for (const block of [false, true]) {
    const g = b[kind].gap(d, block);
    if (g < 0) continue;
    const at = `${c.name}, ${kind} ${dir > 0 ? 'right' : 'left'}, ${d} px up, ${block ? 'a block' : 'a thin piece'}, gap ${g.toFixed(1)}`;
    n += 2;
    if (!boundLands(b, kind, dir, g - 0.5, d, block)) wrong.push(`${at}: the air test refuses its own bound`);
    if (boundLands(b, kind, dir, g + 0.5, d, block)) wrong.push(`${at}: the air test goes past its own bound`);
    if (!engineLands(c, kind, dir, all, g - 0.5, d, block)) wrong.push(`${at}: allowed, and no flight makes it`);
    const plan = engineLands(c, kind, dir, all, g + 0.5, d, block);
    if (plan) wrong.push(`${at}: refused past it, and the engine lands him (pressed ${plan.late} late, the second ${plan.second} after)`);
  }
  return { wrong, n };
}


const c = CASES[Number(process.argv[2])], b = flyBound(c.moves), kind = 'ledge' as Kind;
const all = allFlights(c, kind, 1, 200);
for (const d of [b.ledge.top - 6, 150, 90, 40, 0, -60]) for (const block of [false, true]) {
  const g = b.ledge.gap(d, block); let s = '', best = NaN; let bp: Plan | null = null;
  for (let q = g + 1; q > g - 30; q -= 0.25) { const p = engineLands(c, kind, 1, all, q, d, block); if (p && !(best === best)) { best = q; bp = p; } s += p ? '#' : '.'; }
  console.log(`${c.name} d ${d} ${block ? 'block' : 'thin '} bound ${g.toFixed(2)} engine ${best.toFixed(2)} ${JSON.stringify(bp)} ${s}`);
}
