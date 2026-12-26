/**
 * WHERE 8-3's PETALS HANG (ENG-W5E): npx tsx tools/difficulty/troopPetals.ts <flights.json ...>, off the flights troopHands.ts writes down (FLIGHTS=<file>).
 * For every throw that was caught by a friend, or set him down on the next bough: the point the most of them come by with him near enough to pick it up, clear of everybody's hands. A petal stands on the way of the good throw
 * or nowhere: the throws nobody caught, and those into the pale ones' hands, count against a point.
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { troopLevelLayout } from '../../src/game/direct/troopHarness.ts';
import { TROOP } from '../../src/game/troop.ts';
type Flight = { hand: string; n: number; from: number; to: number; pts: Array<[number, number]> };
const L = troopLevelLayout('normal'), rows = L.beats[0].troop!.monkeys, all = process.argv.slice(2).flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as Flight[]), R = 32;
const goes = (q: Flight, x: number, y: number) => q.pts.some(([a, b]) => Math.hypot(a - x, b - y) < R), bad = all.filter((q) => q.to < 0 || rows[q.to].back);
const keys = [...new Set(all.filter((q) => q.to >= 0 && !rows[q.to].back).map((q) => `${q.from}>${q.to}`))].sort((a, b) => parseInt(a) - parseInt(b));
/** on somebody's own piece of bough, or so near that the petal's light lies on it (as it is drawn: 62 px to either side of her feet) */
const onWood = (x: number, y: number) => rows.some((m) => !m.sits && Math.abs(m.x - x) < 92 && y > m.y - 58 && y < m.y + 44);
/** how far a point is from the nearest hands or body of anybody who hangs there */
const clear = (x: number, y: number) => Math.min(...rows.filter((m) => !m.sits).map((m) => { const t = Math.max(0, Math.min(1, (y - m.y) / TROOP.L)); return Math.hypot(m.x - x, m.y + TROOP.L * t - y); }));
for (const key of keys) {
  const own = all.filter((q) => `${q.from}>${q.to}` === key), wrong = bad.filter((q) => q.from === own[0].from), m = rows[own[0].from]; if (own.length < 10) continue;
  // (candidates: where the flights themselves were. Of those that nine of ten come by and no wrong throw does, the one farthest from every hand; over a long flight, more of them, 330 px apart)
  const seen = new Map<string, { x: number; y: number; share: number; off: number; far: number }>();
  for (const q of own.slice(0, 16)) for (const [x, y] of q.pts) {
    const at = `${Math.round(x / 6)},${Math.round(y / 6)}`; if (seen.has(at) || onWood(x, y) || L.beats[0].floors!.some((f) => x > f.x0 - 40 && x < f.x1 + 40 && y > f.y - 90 && y < f.y + 60)) continue;
    seen.set(at, { x, y, share: own.filter((z) => goes(z, x, y)).length / own.length, off: wrong.filter((z) => goes(z, x, y)).length / Math.max(1, wrong.length), far: clear(x, y) });
  }
  const most = Math.max(...[...seen.values()].map((q) => q.share)), good = [...seen.values()].filter((q) => q.share >= Math.min(0.9, most) && (q.off < 0.05 || wrong.length < 5)).sort((a, b) => b.far - a.far), got: typeof good = [];
  for (const q of good) if (q.far > 78 && got.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > 330)) got.push(q);
  console.log(`${key.padEnd(6)} ${own.length} flights, ${wrong.length} wrong: ${got.length ? got.map((q) => `${q.x}, ${q.y} (${q.x - m.x}, ${q.y - m.y}) by ${(q.share * 100).toFixed(0)}%, ${Math.round(q.far)} px from hands`).join(' | ') : `none (the best is taken by ${(most * 100).toFixed(0)}%)`}`);
}
