// R-165.684 (ENG-WALL31-c; the lead's ask, 12-03): the wrong-OPEN band proven THROUGH THE LAY, by behaviour. towerBandEnds.test.ts (b's toy)
// calls bandEndMisses / mendBandEnds by name, so on a tree without the mend it fails only by a missing export (a weak RED). This toy calls
// towerCatches, the public lay path, on real towers' inputs and asserts the property on what it RETURNS: no run end the lay's wood makes
// (a catch bough's own end, or a section run's end with a bough as the wood past it) sits in the wrong-OPEN band (not walled at HANG.fall,
// yet a wall face within WALL_EDGE over his body or step-on wood within its step reach by rise, stepEdge), or the roll is refused by name.
// THE STEP EDGE BY PHYSICS (ENG-WALL31-e, the lead's ruling 3, 12-03): this file's own edge was STEP_EDGE 2 x HANG.off + a frame (41.2 px) for
// any wood within CATCH_DROP (14 px) up. ENG-WALL31-d flew the real reach with the help on: 59.4 / 49.9 / 40.9 px by rise up to CATCH_DROP +
// ASSIST.catchDrop (20 px) up, and a block's lip hoist 62.6 / 53.1 / 44.1 px within MANTLE. The edge now reads BAND.step (the same physics
// in tower.ts): it is WIDER at every rise and reaches higher wood, so this test is TIGHTER, never looser (law 22). It now needs BAND.step.
// The inputs (towerBandLay.json) are every towerCatches call on 3-1 (100 layouts x Normal, Easy) whose UNMENDED lay left such an end,
// found BY THE PROPERTY (D151; captured by reference/qa-reports/ENG-WALL31-c/probe/tcdump.mts on the kit 70878980 + ba060c5c5 merge),
// never named by a roll number. The property is written here on purpose, not imported: this file runs on a tree without the mend.
//   RED on ba060c5c5 (a's walledEnd fix, no mend): the band ends are in towerCatches' output. GREEN on 2d0fa7435 (the mend).
//   npx tsx --test src/game/gen2/towerBandLay.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { PHYS, WALL_H, SIM_DTS } from '../physics.ts';
import { BAND, HANG, walledEnd, towerCatches, TowerRefusal, type Catch } from './tower.ts';
import { WALL_HALF } from './landings.ts';

const FRAME = PHYS.maxRun / 30; // one 30 fps frame of his top run speed: 9.5 px (the lead's margin, 12-03)
const WALL_EDGE = WALL_HALF.px + HANG.off + FRAME; // 44.3 px
/** how far past an end (his feet at `y`) the wood `q` keeps the end in the band, by physics (BAND.step by rise; a block by its lip, a wall
 *  face at least WALL_EDGE); 0: it cannot catch him */
const stepEdge = (q: Platform, y: number): number => {
  const rise = y - q.y;
  if (q.type === 'solid' && (q.height ?? 24) >= WALL_H) return q.y + (q.height ?? 24) > y + SINK - BODY ? Math.max(WALL_EDGE, BAND.step(rise, true)) : BAND.step(rise, true);
  return q.type !== 'fragile' && q.type !== 'bouncy' ? BAND.step(rise) : 0;
};
const SINK = Math.max(...SIM_DTS.map((dt) => PHYS.gravDown * dt * dt)); // walledEnd's wall sink
const BODY = 48;
type Fx = { from: string; flow: 'up' | 'down'; platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>;
  level: number[]; sealed: boolean[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> };
const FX: Fx[] = JSON.parse(fs.readFileSync(new URL('./towerBandLay.json', import.meta.url), 'utf8'));

/** every run end in the built lay that is in the band because of the lay's wood (the end's run or the wood past it is a catch bough) */
function bandEnds(platforms: readonly Platform[], cs: readonly Catch[], width: number): string[] {
  const merged = new Set(cs.flatMap((c) => c.into ?? []));
  const mine = cs.map((c, k) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }) as Platform);
  const B = [...platforms.filter((p) => !merged.has(p.id)), ...mine];
  const solid = B.filter((p) => p.type === 'solid');
  const out: string[] = [];
  for (const p of solid) for (const dir of [-1, 1] as const) {
    const end = dir < 0 ? p.x : p.x + p.width, y = p.y;
    if (end <= 0 || end >= width) continue;
    if (solid.some((q) => q !== p && Math.abs(q.y - y) <= 1 && (dir < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    if (walledEnd(B, end, dir, y)) continue;
    const cause = B.find((q) => q !== p && !q.broken && q.y < y - 8 && (mine.includes(p) || mine.includes(q))
      && stepEdge(q, y) > 0 && (dir < 0 ? q.x < end && q.x + q.width > end - stepEdge(q, y) : q.x < end + stepEdge(q, y) && q.x + q.width > end));
    if (cause) out.push(`end x ${Math.round(end)} @${Math.round(y)} (${dir < 0 ? 'left' : 'right'}): wood x ${Math.round(cause.x)}-${Math.round(cause.x + cause.width)} @${Math.round(cause.y)} h ${cause.height ?? 24}`);
  }
  return out;
}

test('the fixtures are real band shapes (each unmended lay left an end in the band when captured)', () => {
  assert.ok(FX.length >= 7, `${FX.length} fixtures`);
});
test('towerCatches leaves no run end in the wrong-OPEN band, or refuses the roll by name', (t) => {
  const bad: string[] = [];
  let laid = 0, refused = 0;
  for (const f of FX) {
    const lv = new Map(f.platforms.map((p, i) => [p.id, f.level[i]] as const)), se = new Map(f.platforms.map((p, i) => [p.id, f.sealed[i]] as const));
    let cs: Catch[];
    try {
      cs = towerCatches(f.flow, f.platforms, f.vines, f.floorY, f.width, f.gaps, (p) => lv.get(p.id) ?? 0, (p) => se.get(p.id) ?? false, f.keepOut, f.turns);
    } catch (e) {
      if (e instanceof TowerRefusal && /\S/.test(e.message)) { refused++; t.diagnostic(`refused by name: ${f.from}: ${e.message.slice(0, 240)}`); continue; }
      throw e;
    }
    laid++;
    const ends = bandEnds(f.platforms, cs, f.width);
    if (ends.length) bad.push(`${f.from}: ${ends.join('; ')}`);
  }
  t.diagnostic(`${FX.length} fixtures: laid ${laid}, refused by name ${refused}, band ends left ${bad.length}`);
  assert.deepEqual(bad, [], `${bad.length} of ${FX.length} lays leave a band end (laid ${laid}, refused by name ${refused})`);
});
