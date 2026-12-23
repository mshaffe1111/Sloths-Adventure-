/**
 * NO DIG TRAPS HIM, asked of the real engine (ENG-W6LIGHTS; dugHall.ts, dugPlay.ts): random digs, 10 to 70 squares, laid as real halls. On each, from one side of every
 * separate piece of its edge, a hand goes by thumb alone to the door, and from there back to the hall. Does not lean on the sixteen corners (dugHall.test.ts).
 *   npx tsx tools/inspect/dugDigs.ts [--digs 1-75] [--plant roof|inner|pieces] [--input keys]   (through the phone's own touch layer unless `keys`)
 */
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { DUG_ROW, DUG_TOY, dugLayout } from '../../src/game/direct/dugHarness.ts';
import { alongFrom, DUG, dugFaults, dugRoad, hallOf, leftOf, nodeKey, sidesOf, topOf, type DugHall, type DugHold, type DugNode } from '../../src/game/dugHall.ts';
import { HANG_DROP } from '../../src/game/rope.ts';
import { playStep, roadTo, whereNow } from './dugPlay.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const [a, b] = (arg('--digs') ?? '1-75').split('-').map(Number), plant = arg('--plant'), touch = arg('--input') !== 'keys', COLS = 9, ROWS = 9;
const rngOf = (n: number) => { let x = (n * 2654435761) >>> 0; return () => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** a random dig in one piece, from the top left: `greed` 0 goes for the door, 1 wanders (SCOUT-W7, dig_check.py) */
function dig(rng: () => number, door: { c: number; r: number }): Array<[number, number]> {
  let c = 0, r = 1; const out: Array<[number, number]> = [[c, r]], n = 10 + Math.floor(rng() * 61), greed = rng();
  for (let i = 0; i < n; i++) {
    let dc = 0, dr = 0;
    if (rng() < greed) [dc, dr] = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)[Math.floor(rng() * 4)];
    else if (rng() < 0.55) dc = Math.sign(door.c - c); else dr = Math.sign(door.r - r);
    if (c + dc < 0 || c + dc >= COLS || r + dr < 1 || r + dr >= ROWS) continue;
    c += dc; r += dr; if (!out.some(([p, q]) => p === c && q === r)) out.push([c, r]);
  }
  return out;
}
/** the squares whose rock is the hall's own: along the edge from its bank */
function outerEdge(h: DugHall): Set<string> {
  const from: DugNode = { c: -1, r: 0, s: 'F' }, seen = new Set([nodeKey(from)]), todo = [from], out = new Set<string>();
  while (todo.length) { const q = todo.pop()!; out.add(`${q.c},${q.r}`); for (const n of alongFrom(h, q)) if (!seen.has(nodeKey(n))) { seen.add(nodeKey(n)); todo.push(n); } }
  return out;
}
/** the separate pieces of the edge: one side of each */
function pieces(h: DugHall): DugNode[] {
  const seen = new Set<string>(), out: DugNode[] = [];
  for (let r = 0; r < h.rows.length; r++) for (let c = 0; c < COLS; c++) for (const q of sidesOf(h, c, r)) {
    if (seen.has(nodeKey(q))) continue;
    out.push(q); const todo = [q]; seen.add(nodeKey(q));
    while (todo.length) for (const n of alongFrom(h, todo.pop()!)) if (!seen.has(nodeKey(n))) { seen.add(nodeKey(n)); todo.push(n); }
  }
  return out;
}
function put(h: DugHall, r: RealPlay, q: DugNode) {
  const X = leftOf(h, q.c), Y = topOf(h, q.r), p = r.p, e = r.e as unknown as { dugHold: DugHold | null; dugFrom: unknown }, d = q.s === 'R' ? 1 : -1;
  Object.assign(p, { vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); e.dugHold = null; e.dugFrom = null;
  if (q.s === 'F') { p.x = X + 160; p.y = Y + 139; for (let i = 0; i < 4; i++) r.frame({}); return; }
  const s: DugHold = q.s === 'C' ? { on: 'roof', d: 1, hx: X + 160, hy: Y, fresh: true } : { on: 'wall', d, hx: d > 0 ? X + 320 : X, hy: Y + 20, fresh: true };
  e.dugHold = s; p.x = q.s === 'C' ? s.hx : s.hx - d * DUG.body; p.y = s.hy + HANG_DROP; p.hanging = q.s === 'C'; p.climbing = q.s !== 'C'; e.dugFrom = { x: p.x, y: p.y };
}
let halls = 0, roads = 0, steps = 0, drops = 0, bad = 0, model = 0, secs = 0, longest = 0;
for (let k = a; k <= (b ?? a); k++) {
  const rng = rngOf(k), first = { c: 8, r: 2 + Math.floor(rng() * 6) }, squares = dig(rng, first), squareRows = hallOf(squares, COLS, ROWS), outer = outerEdge({ x0: 0, y: 0, rows: squareRows }), at = [...squares].reverse().find(([c, r]) => outer.has(`${c},${r}`))!, door = { c: at[0], r: at[1] }; // (a door is in the hall's own rock, never in the middle of a hollow or in a lump that stands free in one)
  if (plant === 'pieces') { squares.push([7, 7], [8, 7]); }
  const rows = hallOf(squares, COLS, ROWS), h: DugHall = { x0: DUG_ROW.x0, y: DUG_ROW.y, rows }, faults = dugFaults(h);
  if (faults.length) { bad++; console.log(`dig ${k}: refused: ${faults[0]}`); continue; }
  const why = dugRoad(h, door, { wall: true, roof: plant !== 'roof', inner: plant !== 'inner', outer: true });
  if (why) { model++; bad++; if (model < 4) console.log(`dig ${k} (${squares.length} squares), door ${door.c},${door.r}: the check on his dig: ${why}\n${rows.join('\n')}`); continue; }
  halls++;
  const lay = dugLayout(rows); DIRECT_LEVELS[DUG_TOY] = { id: DUG_TOY, layouts: [{ normal: lay, easy: lay }] };
  withFixtureConfig(threadFixtureLevel(DUG_TOY), () => {
    for (const from of pieces(h)) {
      const r = new RealPlay(DUG_TOY, 1); r.safe = true; if (touch) r.useRealInput(); put(h, r, from);
      let frames = 0;
      for (const [name, goal] of [['the door', (q: DugNode) => q.c === door.c && q.r === door.r], ['the hall', (q: DugNode) => q.r === 0]] as const) {
        const at = whereNow(h, r), road = at && roadTo(h, at, goal);
        roads++;
        if (!road) { bad++; console.log(`dig ${k}: no road from ${at ? nodeKey(at) : 'the air'} to ${name}\n${rows.join('\n')}`); break; }
        let stuck = '';
        for (const s of road) {
          steps++;
          if (s.drop) { drops++; for (let f = 0; f < 200; f++) { const q = whereNow(h, r); if (q && nodeKey(q) === nodeKey(s.to)) break; r.frame(q && q.s === 'C' ? { down: f % 6 < 3 } : q && q.s !== 'F' ? { press: f % 10 === 0, jump: true, lean: q.s === 'R' ? -1 : 1 } as never : {}); frames++; } const q = whereNow(h, r); if (!q || nodeKey(q) !== nodeKey(s.to)) { stuck = `let go for ${nodeKey(s.to)}, came to ${q ? nodeKey(q) : 'the air'}`; if (q) { stuck = ''; const again = roadTo(h, q, goal); if (again) { road.splice(road.indexOf(s) + 1, 999, ...again); continue; } stuck = 'and no way on'; } } }
          else { const g = playStep(h, r, s.to); frames += g.frames; if (!g.ok) { stuck = `${g.why} (step ${road.indexOf(s) + 1} of ${road.map((q) => (q.drop ? 'drop ' : '') + nodeKey(q.to)).join('; ')})`; } }
          if (stuck) break;
        }
        if (stuck) { bad++; console.log(`dig ${k}, from ${nodeKey(from)} to ${name}: ${stuck}\n${rows.join('\n')}`); break; }
      }
      secs += frames / 30; longest = Math.max(longest, frames / 30);
    }
  });
}
console.log(`dugDigs ${a}-${b ?? a}${plant ? ` planted: ${plant}` : ''}: ${halls} halls played, ${roads} roads, ${steps} steps of the edge, ${drops} let go; ${bad} RED${plant ? ` (${model} by the check on his dig)` : ''}; longest there and back ${longest.toFixed(0)} s of play`);
process.exit(bad ? 1 : 0);
