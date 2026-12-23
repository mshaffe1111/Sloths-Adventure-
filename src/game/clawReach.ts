/**
 * clawReach — where the Claw takes him (clawRoot.ts), flown by the engine's own steps (physics.ts airStep, glide.ts), for the level check:
 * the underside of each marked root is a place of its own, `c<id>`, joined to
 *   - its own top, both ways, where he may roll (and up only where there is room to stand);
 *   - every ledge a running jump, its leaf open or not, or a jump from right under it brings his hands to it from;
 *   - every root and ledge a let-go or a hop from its two ends or its middle comes down on.
 * A wall stops him there and he falls on down it, and a roof over his head ends the flight: never credit what he cannot do. A second jump is not flown (said so, not hidden).
 * No stage id, world number, seed or x of its own.
 */
import { clawCatch, clawSpan, isTop, type ClawRoot } from './clawRoot.ts';
import { glideBrake, glideStep, newGlide } from './glide.ts';
import { LINE_HOP } from './lineReach.ts';
import { PHYS, airStep } from './physics.ts';
import { HANG_DROP } from './rope.ts';
import type { Platform } from './types.ts';

const DT = 1 / 30, FLIGHT_MAX = 4;
const HALF = 19, TALL = 56;
type Ledge = Pick<Platform, 'id' | 'x' | 'y' | 'width' | 'height' | 'type' | 'broken'>;
const firm = (p: Ledge): boolean => !p.broken && (p.type === 'solid' || p.type === 'fragile');
/** is there room for him to stand on `r` at x? */
export const clawRoom = (r: ClawRoot, x: number, plats: readonly Ledge[]): boolean =>
  !plats.some((b) => !isTop(r, b.id) && !b.broken && b.type === 'solid' && x + HALF > b.x && x - HALF < b.x + b.width && b.y < r.y && b.y + b.height > r.y - 60);

/** one flight: what he takes hold of or lands on first ('c<id>', 'p<id>'), or null. `not`: the root he let go of */
export function clawFlight(b: { x: number; y: number; vx: number; vy: number }, how: { dir: -1 | 0 | 1; hold: number; leaf: boolean }, roots: readonly ClawRoot[], plats: readonly Ledge[], floor: number, not = -1): string | null {
  const glide = newGlide();
  for (let t = 0; t < FLIGHT_MAX && b.y < floor; t += DT) {
    const from = { x: b.x, y: b.y }, held = t < how.hold;
    airStep(b, DT, how.dir, held);
    const vy = glideBrake(b.vy, glideStep(glide, { has: how.leaf, airborne: true, held, vy: b.vy }, DT), DT);
    b.y += (vy - b.vy) * DT;
    b.vy = vy;
    for (const r of roots) if (r.id !== not && clawCatch(r, from, b, { dir: how.dir, down: false })) return `c${r.id}`;
    for (const p of plats) {
      if (!firm(p) || b.x + HALF <= p.x || b.x - HALF >= p.x + p.width) continue;
      if (b.vy >= 0 && from.y <= p.y + 1 && b.y >= p.y && b.x >= p.x && b.x <= p.x + p.width) return `p${p.id}`;
      if (p.type !== 'solid' || b.y <= p.y + 1 || b.y - TALL >= p.y + p.height) continue;
      // (against its side, as the engine holds him there; from under it, or inside it, the flight is over)
      if (from.x + HALF <= p.x + 1) b.x = p.x - HALF;
      else if (from.x - HALF >= p.x + p.width - 1) b.x = p.x + p.width + HALF;
      else return null;
      b.vx = 0;
    }
  }
  return null;
}

export function clawLinks(roots: readonly ClawRoot[], plats: readonly Ledge[], leaf: boolean): Array<[string, string]> {
  const out = new Map<string, [string, string]>();
  const add = (a: string, b: string | null) => { if (b && a !== b) out.set(`${a}>${b}`, [a, b]); };
  const floor = Math.max(...plats.map((p) => p.y), ...roots.map((r) => r.y)) + 200, holds = leaf ? [0.2, FLIGHT_MAX] : [0.2];
  for (const r of roots) {
    const me = `c${r.id}`, hang = r.y + r.thick + HANG_DROP;
    if (r.roll) {
      for (const t of r.tops ?? [r]) { add(`p${t.id}`, me); for (let x = t.x0; x <= t.x1; x += 10) if (clawRoom(r, x, plats)) { add(me, `p${t.id}`); break; } }
    }
    for (const x of [clawSpan(r)[0], (r.x0 + r.x1) / 2, clawSpan(r)[1]]) for (const dir of [-1, 0, 1] as const) {
      for (const hold of [0, ...holds]) add(me, clawFlight({ x, y: hang, vx: 0, vy: 60 }, { dir, hold, leaf }, roots, plats, floor, r.id));
      if (dir) add(me, clawFlight({ x, y: hang, vx: dir * LINE_HOP.vx, vy: -PHYS.jumpV * LINE_HOP.up }, { dir, hold: 0.2, leaf }, roots, plats, floor, r.id));
    }
  }
  const catches = roots.filter((r) => r.catch);
  for (const p of catches.length ? plats : []) {
    if (!firm(p)) continue;
    for (const dir of [-1, 1] as const) {
      const x = dir > 0 ? p.x + p.width : p.x;
      if (!catches.some((r) => Math.min(Math.abs(r.x0 - x), Math.abs(r.x1 - x)) < 900)) continue;
      for (const hold of holds) { const hit = clawFlight({ x, y: p.y, vx: dir * PHYS.maxRun, vy: -PHYS.jumpV }, { dir, hold, leaf }, roots, plats, floor); if (hit?.startsWith('c')) add(`p${p.id}`, hit); }
    }
    for (const r of catches) {
      const lo = Math.max(p.x, r.x0), hi = Math.min(p.x + p.width, r.x1);
      if (lo < hi && p.y > r.y + r.thick) { const hit = clawFlight({ x: (lo + hi) / 2, y: p.y, vx: 0, vy: -PHYS.jumpV }, { dir: 0, hold: 0.2, leaf: false }, roots, plats, floor); if (hit?.startsWith('c')) add(`p${p.id}`, hit); }
    }
  }
  return [...out.values()];
}

/** the ledges a way through the Claw joins, one to another (platform ids): on through undersides alone, however many. A root's own top is one of them */
export function clawChains(links: ReadonlyArray<readonly [string, string]>): Array<[number, number]> {
  const next = new Map<string, string[]>();
  for (const [a, b] of links) next.set(a, [...(next.get(a) ?? []), b]);
  const out: Array<[number, number]> = [];
  for (const a of next.keys()) {
    if (!a.startsWith('p')) continue;
    const seen = new Set<string>(), todo = next.get(a)!.filter((b) => b.startsWith('c'));
    while (todo.length) {
      const c = todo.pop()!;
      if (seen.has(c)) continue;
      seen.add(c);
      for (const b of next.get(c) ?? []) if (b.startsWith('c')) todo.push(b); else if (b !== a) out.push([Number(a.slice(1)), Number(b.slice(1))]);
    }
  }
  return out;
}
