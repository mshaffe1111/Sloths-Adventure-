/**
 * riseReach: WHERE HIS HEAD AND THE HEAT BRING HIM (9-2; riseHeat.ts, ENG-W5G), for the level check (levelCheck.ts): by a shaft's own row, from which floor to which. Only as the row says it: rock that does not break
 * is no way, a high roof only by a line of two holes under it, from the floor they stand over. What a row may be is riseFaults' to say; that he really gets there, hands play on the real engine (directLevel92.test.ts, riseRooms.test.ts).
 */
import { floorOf as mothFloor } from './mothReach.ts';
import { giftYs, lineFor, RISE, riseYs, solidFloor, type RiseRow } from './riseHeat.ts';
import type { RiseLaid } from './pieces/risePiece.ts';

type Floor = { id: number; x: number; y: number; width: number };
/** the plates' ids, from and to */
export function riseRides(shafts: readonly RiseLaid[], ground: readonly Floor[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const { row, ids } of shafts) {
    const ys = riseYs(row), under = (f: number, c: number): number | undefined => (f > 0 ? ids[f - 1][c].mid : mothFloor(ground, { x: row.x + (c + 0.5) * RISE.w, y: ys[0] })?.id);
    row.floors.forEach((q, i) => {
      const f = i + 1, go = (from: number, c: number) => { const a = from < 0 ? undefined : under(from, c); if (a !== undefined) out.push([a, ids[i][c].mid]); };
      // (thin crust in reach of his head: he breaks it, and is up through it with the next hop; and down through it again, open or, shut over again, giving way under him: nobody is ever shut in up there)
      if (q.up < RISE.high) [...q.cells].forEach((k, c) => { if (!/[tb]/.test(k)) return; go(f - 1, c); const a = under(f - 1, c); if (a !== undefined) out.push([ids[i][c].mid, a]); });
      // (a chimney: every column a line can stand in, from the floor it draws from)
      else if (f >= 3) for (const c of new Set([...q.cells].map((_, by) => lineFor(row, f, by)))) if (c >= 0) go(f - 3, c);
    });
  }
  return out;
}
/** the petals he is sure to meet on his way up: they ride in every chimney that goes through its roof, whichever column he builds it in (risePiece.ts `gift`); under the roof the friend goes through they may be, and nobody can count on it. (The lowest line there can be: from two floors under the roof. That each is really met: directLevel92.test.ts, a play) */
export function risePetals(row: RiseRow): Array<{ x: number; y: number; roof: number }> {
  const ys = riseYs(row), out: Array<{ x: number; y: number; roof: number }> = [];
  row.floors.forEach((q, i) => { const roof = i + 1, c = lineFor(row, roof, 0); if (q.up >= RISE.high && !solidFloor(row, roof) && c >= 0 && q.cells[c] !== 'f') for (const y of giftYs(ys, roof - 3, roof)) out.push({ x: row.x + (c + 0.5) * RISE.w, y, roof }); });
  return out;
}
