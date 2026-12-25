/**
 * THE LEVEL CHECK ON A LEVEL WHERE HE IS THROWN (troop.ts; levelCheck.ts validateStage hands it over; ENG-W5E, as swoopView.ts for 8-6): between two of its boughs there is no floor and nothing to climb, only hands. So
 * each climb is THROWN here by its own rules: from the bough under the first of them, from hands to hands wherever a throw is caught for long enough for a thumb, to the bough it comes down on; and only what was
 * thrown is laid as a way he can count on (a climb, and a floor over to where he came down). A climb with one leap too many has none, and the check says so as it does of any gap.
 * What it does not judge: how hard it is (tools/difficulty/troopHands.ts), and whether every single place has a way on (troopWays.ts).
 */
import { CHAIN, chainAt, chainThrow, waitsAt } from './chain.ts';
import { HANG_DROP } from './rope.ts';
import { flown, handsAt, moments, onward, TROOP, type MonkeyRow, type TroopRow } from './troop.ts';
import type { Platform, Vine } from './types.ts';

/** so long must a leap stay open to count (s): a thumb of 0.3 s has it, called as he is */
const THUMB = 0.14;
/** who has him can hand him on to these (and to nobody else), by a throw plain or leaned; a chain, once it is whole */
function throwsTo(rows: readonly MonkeyRow[], i: number): number[] {
  const m = rows[i], on = onward(rows, i);
  if (m.chain) {
    // (each of them who waits has her hands where the chain comes by with him; then all of it lets go)
    const c = m.chain, n = c.joins.length + 1; if (c.joins.some((s, k) => !Array.from({ length: 240 }, (_, q) => chainAt((q / 240) * Math.PI * 2, k + 1)).some((h) => { const w = waitsAt(c, k); return Math.sign(h.x) === s && Math.hypot(h.x - w.x, h.y - w.y) < CHAIN.reach; }))) return [];
    let run = 0, best = -1; const got: number[] = []; for (let q = 0; q < 480; q++) { const by = flown(rows, i, chainThrow(m, c, (q / 240) * Math.PI * 2, n), 0, 4.5).by; if (on.includes(by) && by === best) { if ((run += 1) * 2.2 / 240 >= THUMB && !got.includes(by)) got.push(by); } else { best = by; run = 0; } } return got;
  }
  return on.filter((k) => [0, 0.5, 1].some((lean) => moments(rows, i, lean).some(([w, a, b]) => w === k && b - a >= THUMB)));
}
/** the boughs he comes down on from the first of a climb (their places in the row), and the high boughs a pale one lifts him to */
export function climbsTo(row: TroopRow, first: number): { down: number[]; lifted: Array<{ x: number; y: number }> } {
  const rows = row.monkeys.map((m) => ({ ...m, dozes: undefined })), seen = new Set([first]), todo = [first], down: number[] = [], lifted: Array<{ x: number; y: number }> = [];
  while (todo.length) { const i = todo.pop()!; for (const k of throwsTo(rows, i)) { if (seen.has(k)) continue; seen.add(k); if (rows[k].sits) down.push(k); else if (rows[k].back) { if (rows[k].lifts) lifted.push(rows[k].lifts!); } else todo.push(k); } }
  return { down, lifted };
}
/** he stands under her on this floor, and she has him as he comes (no jump needed) */
const under = (m: MonkeyRow, p: Platform): boolean => m.x > p.x + 20 && m.x < p.x + p.width - 20 && p.y > m.y && Math.abs(p.y - HANG_DROP - handsAt(m, 0).y) < TROOP.scoop;

export function troopView<S extends { troop?: TroopRow; platforms: Platform[]; vines?: Vine[] }>(stage: S): S {
  const row = stage.troop; if (!row?.level) return stage;
  let id = Math.max(...stage.platforms.map((p) => p.id)) + 1; const steps: Platform[] = [], ropes: Vine[] = [], stands = (q: { x: number; y: number }) => stage.platforms.find((p) => Math.abs(p.y - q.y) < 2 && q.x > p.x && q.x < p.x + p.width);
  // (what was thrown: something to climb where the first of them hangs, as high as where he comes down, and a floor from its top over to there)
  const way = (m: MonkeyRow, from: Platform, to: Platform) => {
ropes.push({ id: Math.max(0, ...(stage.vines ?? []).map((v) => v.id), ...ropes.map((v) => v.id)) + 1, x: m.x, topY: to.y - 40, bottomY: from.y - 10, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' });
    if (to.x - m.x > 60) steps.push({ id: id++, x: m.x + 30, y: to.y, width: to.x - m.x - 30, height: Math.max(20, to.height), type: 'solid', art: 'kit' } as Platform);
  };
  row.monkeys.forEach((m, i) => {
    const from = m.first && stage.platforms.find((p) => under(m, p)); if (!from) return;
    const { down, lifted } = climbsTo(row, i);
    for (const q of [...down.map((k) => row.monkeys[k]), ...lifted]) { const to = stands(q); if (to) way(m, from, to); }
  });
  return { ...stage, platforms: [...stage.platforms, ...steps], vines: [...(stage.vines ?? []), ...ropes] };
}
