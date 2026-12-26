/**
 * IS THERE A WAY ON FROM EVERYWHERE? 8-3's toy (ENG-W5E; the lead, 12-24): npx tsx tools/difficulty/troopWays.ts [normal|easy]
 * Every place he can come to rest is a node: each floor, each pair of hands, his own bough. From each floor he is walked and jumped off either end and stood along it; from each pair of hands he is let go at every
 * moment of the swing, plain and leaned. From a chain: by who flicks as the hands go up (now, or later), by who flicks at whoever reaches, and by who flicks without looking. Where the real engine leaves him is an edge. Then: from which nodes can he not come to the end, and who is put back further than the last bough he stood on?
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { TROOP_TOY, troopLevelLayout, troopWholeLayout } from '../../src/game/direct/troopHarness.ts';
import type { TroopPiece } from '../../src/game/pieces/troopPiece.ts';
import type { BabiesPiece } from '../../src/game/pieces/babiesPiece.ts';
/** LEVEL=1: the level; else the toy */
const LAY = process.env.LEVEL ? troopLevelLayout : troopWholeLayout;
const only = process.argv[3], set = process.argv[2] === 'easy' ? 'easy' as const : 'normal' as const, L = LAY(set), floors = L.beats[0].floors!, rows = L.beats[0].troop!.monkeys, exit = L.exit as { x: number };
type Priv = TroopPiece & { take(i: number, x: number, y: number, d: number): void; lean: number };
const fresh = () => { const r = chairToy(TROOP_TOY, LAY, set), of = (k: string) => r.e.pieces.find((q: { kind: string }) => q.kind === k) as unknown; return { r, t: of('troop') as Priv, b: of('babies') as BabiesPiece }; };
let g = fresh();
const floorAt = (x: number, y: number) => floors.findIndex((f) => Math.abs(f.y - y) < 8 && x > f.x0 - 24 && x < f.x1 + 24);
/** run till he rests somewhere (the hands of a new one, a floor, his own bough), or is lost to the engine */
function rest(pad: (f: number) => object, from: string, secs = 9): string {
  g.r.died = false;
  for (let f = 0; f < secs * 30; f++) {
    g.r.frame(pad(f));
    if (g.r.died) return 'heart';
    if (g.b.part !== 'wait' && from !== 'turn') return 'turn';
    const at = g.t.by >= 0 ? `m${g.t.by + 1}` : !g.t.fly && g.r.p.grounded ? `f${floorAt(g.r.p.x, g.r.p.y) + 1}` : '';
    if (at && at !== from && f > 3) return at;
    if (at === from && at[0] === 'f' && f > 60 && Math.abs(g.r.p.vx) < 5) return at;
    if (from[0] === 'm' && at === from && f > 25 && g.t.log.some((q) => q.what === 'throw')) return at;
  }
  for (let k = 0; k < 60 && !g.r.p.grounded && g.t.by < 0; k++) g.r.frame({}); // (still in the air of a hop)
  return g.t.by >= 0 ? `m${g.t.by + 1}` : `f${floorAt(g.r.p.x, g.r.p.y) + 1}${floorAt(g.r.p.x, g.r.p.y) < 0 ? ` NOWHERE ${Math.round(g.r.p.x)}, ${Math.round(g.r.p.y)}` : ''}`;
}
const edges = new Map<string, Map<string, string>>(), add = (a: string, b: string, how: string) => { if (!edges.has(a)) edges.set(a, new Map()); if (!edges.get(a)!.has(b)) edges.get(a)!.set(b, how); };
/** the same stage again, as if he had just come: a stage takes a second to lay */
const again = () => { const t = g.t as unknown as Record<string, unknown>, b = g.b as unknown as Record<string, unknown>; g.r.died = false; Object.assign(t, { by: -1, fly: null, falls: 0, robbed: true, begun: -1, best: -1, home: undefined, next: -1, freeAt: rows.map(() => -9) }); (g.t.log as unknown[]).length = 0; Object.assign(b, { part: 'wait', caught: 0 }); g.r.p.hanging = false; };
const stand = (i: number, x: number) => { again(); Object.assign(g.r.p, { x, y: floors[i].y - 1, vx: 0, vy: 0 }); for (let k = 0; k < 8; k++) g.r.frame({}); };
floors.forEach((f, i) => {
  const me = `f${i + 1}`;
  if (only && only !== 'floors') return;
  for (const u of [0.02, 0.25, 0.5, 0.75, 0.98]) for (const d of [-1, 1]) for (const hop of [0, 1, 2]) {
    stand(i, f.x0 + (f.x1 - f.x0) * u);
    if (g.t.by >= 0) { add(me, `m${g.t.by + 1}`, 'stood under her'); continue; }
    if (g.b.part !== 'wait') { add(me, 'turn', 'stood there'); continue; }
    // (walked, hopping, or leaping twice over and over: past a monkey, past his own bough)
    let end = '';
    const to = rest((k) => { if (g.r.p.x > exit.x - 20 && i === floors.length - 1) end = 'DOOR'; return { left: d < 0, right: d > 0, press: hop > 0 && (k % 34 === 6 || (hop === 2 && k % 34 === 16)) }; }, me, 14);
    add(me, end || to, `${d < 0 ? 'left' : 'right'}${['', ', hopping', ', leaping'][hop]} from ${Math.round(u * 100)}%`);
  }
});
rows.forEach((m, i) => {
  if (m.sits || m.asleep || (only && only !== 'hands' && only !== `m${i + 1}`)) return;
  g = fresh(); // (nothing left over from the plays before: a stage he has died on is not as if he had just come)
  if (m.chain) {
    for (const how of ['sees', 'anyone', 'blind']) for (let k = 0; k < 8; k++) {
      g = fresh(); const fl = floors.findIndex((f) => Math.abs(rows[m.first ? i : rows.slice(0, i + 1).reduce((a, q, j) => (q.first ? j : a), 0)].y + 330 - f.y) < 8);
      Object.assign(g.r.p, { x: floors[fl].x0 + 60, y: floors[fl].y - 1, vx: 0, vy: 0 }); for (let z = 0; z < 6; z++) g.r.frame({});
      g.t.take(i, m.x, m.y + 150, 1); let due = -1, was = false, had = false;
      const to = rest((f) => {
        if (how === 'blind') return { press: f % (11 + k * 3) === 5 };
        const asks = g.t.cue, her = how === 'anyone' && g.t.tease; if ((asks && !was) || (her && !had)) due = f + k * 2; was = asks; had = her;
        return { press: f === due };
      }, `m${i + 1}`, 60);
      add(`m${i + 1}`, to, how === 'blind' ? `a flick every ${((11 + k * 3) / 30).toFixed(1)} s` : `${how}, ${(k / 15).toFixed(2)} s after`);
    }
    return;
  }
  // (both have him: one flick wins no tug. By who flicks as she calls, sooner or later; by who only mashes; and by who does nothing)
  if (m.tug) for (const [how, every, after] of [['at her call', 0, 3], ['at her call', 0, 9], ['at her call', 0, 15], ['mashing', 8, 0], ['mashing', 20, 0], ['nothing at all', 0, -1]] as const) {
    g = fresh(); again(); const first = rows.slice(0, i + 1).reduce((a, q, j) => (q.first ? j : a), 0), fl = floors.findIndex((f) => Math.abs(rows[first].y + 330 - f.y) < 8 && rows[first].x < f.x1 && rows[first].x > f.x0);
    Object.assign(g.r.p, { x: floors[fl].x0 + 60, y: floors[fl].y - 1, vx: 0, vy: 0 }); for (let z = 0; z < 6; z++) g.r.frame({});
    g.t.take(first, rows[first].x, rows[first].y + 150, 1); g.t.take(i, m.x, m.y + 150, 1); let due = -1, was = false; const n = g.t.log.length;
    let end = ''; for (let f = 0; f < 60 * 30 && !end; f++) { const asks = g.t.cue; if (asks && !was && after >= 0 && !every) due = f + after; was = asks; g.r.frame({ press: every ? f % every === 5 : f === due }); if (g.r.died) end = 'heart'; else if (g.b.part !== 'wait') end = 'turn'; else if (g.t.by >= 0 && g.t.by !== i && !rows[g.t.by].tugs) end = `m${g.t.by + 1}`; else if (g.t.by < 0 && g.r.p.grounded) end = `f${floorAt(g.r.p.x, g.r.p.y) + 1}`; }
    add(`m${i + 1}`, end || `m${i + 1}`, `${how}${every ? `, every ${(every / 30).toFixed(1)} s` : after >= 0 ? `, ${(after / 30).toFixed(1)} s after` : ''}: ${g.t.log.slice(n).map((q) => q.what).filter((q, k, l) => q !== l[k - 1]).join(' ')}`);
  }
  for (const lean of [0, 0.5, 1]) for (let k = 0; k < 24; k++) for (const later of m.dozes || rows.some((q, j) => j > i && j <= i + 2 && q.dozes) ? [0, 1.3, 2.6] : [0]) {
    if (g.r.died) g = fresh();
    again();
    for (let z = 0; z < later * 30; z++) g.r.frame({});
    // (he has stood on the floor this climb begins on)
    const first = rows.slice(0, i + 1).reduce((a, q, j) => (q.first ? j : a), 0), fl = floors.findIndex((f) => Math.abs(rows[first].y + 330 - f.y) < 8 && rows[first].x < f.x1 && rows[first].x > f.x0);
    Object.assign(g.r.p, { x: floors[fl].x0 + 60, y: floors[fl].y - 1, vx: 0, vy: 0 }); for (let z = 0; z < 6; z++) g.r.frame({});
    g.t.take(first, rows[first].x, rows[first].y + 150, 1); g.t.take(i, m.x, m.y + 150, 1);
    const wait = Math.round((k / 24) * 45);
    if (m.back) { (g.t as unknown as { from: number }).from = i - 1; add(`m${i + 1}`, rest(() => ({}), `m${i + 1}`), 'she throws him'); break; }
    let gone = false;
    const to = rest((f) => { if (!gone && f >= wait) { gone = true; g.t.lean = lean; return { press: true, right: lean > 0 }; } return { right: lean > 0 && !gone }; }, `m${i + 1}`);
    add(`m${i + 1}`, to, `at ${((wait / 45) * 1.5).toFixed(2)} s, lean ${lean}`);
  }
});
add('turn', 'DOOR', 'his turn'); add('heart', 'f1', 'his flag');
const ok = new Set(['DOOR']); for (let more = true; more; ) { more = false; for (const [a, to] of edges) if (!ok.has(a) && [...to.keys()].some((b) => ok.has(b))) { ok.add(a); more = true; } }
const nodes = new Set([...edges.keys(), ...[...edges.values()].flatMap((q) => [...q.keys()])]);
console.log(set, [...nodes].length, 'places;', 'no way to the end from:', [...nodes].filter((n) => !ok.has(n)).join(', ') || 'none');
for (const [a, to] of edges) console.log(` ${a}: ${[...to].filter(([b]) => b !== a).map(([b, how]) => `${b} (${how})`).join('; ')}`);
