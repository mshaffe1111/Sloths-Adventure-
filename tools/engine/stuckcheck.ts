/**
 * IS THERE A PLACE HE CANNOT GET OUT OF? For any level, on the real engine (DIRECT-64, the lead 12-24, after 7-1's two pockets: tools/difficulty/road71Stuck.ts, made for one level).
 *
 *   npx tsx tools/engine/stuckcheck.ts 7-1 [normal|easy] [--secs 60] [--json out.json] [--layout 1]
 *
 * From the start, every flag and the door, every place he can stand on is tried with a few plain moves (run, one flick, two, stand still, up, down; both ways), and so is every new place
 * he comes to. A place is FREE when some chain of moves leads from it to a flag, the door, or a fall that puts him back at a flag. Before each move the pieces and tiles go back to where a
 * respawn puts them. A part of the level that fewer than THREE separate moves lead out of is attacked with 24 long wild runs (every control, nothing put back, so that gates open and things he
 * pushes stay pushed): it is named unless 8 of them come out, and from two places. A step that takes him through a wall ends the try and counts for nothing (6-7: one run in sixty slipped under
 * a wall in the frame it landed, and the first finder called the place free; the lead, 12-24).
 * WHAT IT DOES NOT KNOW: bites and thorns cost him nothing, it solves no room on purpose, and meets each moving piece at a moment of its own choosing. So what it names is a SUSPICION until somebody has stood in it
 * on the page, and a level it finds nothing in was searched only as far as it says (places, tries).
 */
import fs from 'node:fs';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform } from '../../src/game/types.ts';
await import('../../src/game/headlessDom.ts');
const { RealPlay, withFixtureConfig, levelConfig } = await import('../../src/game/realPlay.ts');
const { setDifficulty } = await import('../../src/game/difficulty.ts');
const { threadFixtureLevel, toyLayoutOf } = await import('../../src/game/threadFixtureStage.ts');
const { DIRECT_LEVELS } = await import('../../src/game/direct/registry.ts');
const { respawnPieces } = await import('../../src/game/pieces/index.ts');
const { WALL_H } = await import('../../src/game/physics.ts');
const { BODY_H } = await import('../../src/game/narrowBank.ts');

const CELL = 60, ROW = 24;
type Setting = 'normal' | 'easy';
export interface Suspect { x0: number; x1: number; y0: number; y1: number; places: number; /** plain moves that lead out; wild runs that came out, of how many, and from how many places: in the world the search has lived in (wheels turned, gates opened), and in a fresh one */ plain: number; lived: Tried; fresh: Tried; /** each way in from where he was still free, one for every 200 px */ from: Array<[number, number]> }
export interface Tried { out: number; runs: number; ways: number }
export interface StuckReport { id: string; setting: Setting; places: number; tries: number; secs: number; whole: boolean; suspects: Suspect[] }

function open(id: string, setting: Setting, layout: number) {
  setDifficulty(setting);
  const lay = toyLayoutOf(id) as ((s: Setting) => unknown) | undefined;
  if (!lay) return new RealPlay(id, layout, levelConfig(id));
  const had = DIRECT_LEVELS[id];
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] } as never;
  try { return withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)); } finally { if (had) DIRECT_LEVELS[id] = had; else delete DIRECT_LEVELS[id]; }
}
/** a small seeded chance, the same every run */
const dice = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function stuckIn(id: string, setting: Setting, secs = 60, layout = 1): StuckReport {
  let sim = open(id, setting, layout), e = sim.e as unknown as { pieces: never[]; pieceHost: never; crumbledWhole(): void; checkpoint: { x: number; y: number } };
  const stage = sim.stage, t0 = Date.now(), spent = () => (Date.now() - t0) / 1000;
  const FREE = 'free', key = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.round(y / ROW)}`, at = new Map<string, [number, number]>(), to = new Map<string, Set<string>>(), /** each plain move that led from a place to another: place, move */ by = new Map<string, Set<string>>(), goals: Array<[number, number]> = [];
  let door: [number, number] = [NaN, NaN]; // (his feet at the level's door are the end of it, whatever begins there)
  const rest = new Map<number, [number, number]>(sim.platforms.map((q) => [q.id, [q.x, q.y]]));
  const still = (q: Platform | undefined) => !!q && !q.broken && !!rest.get(q.id) && Math.abs(rest.get(q.id)![0] - q.x) < 1 && Math.abs(rest.get(q.id)![1] - q.y) < 1;
  let byId = new Map(sim.platforms.map((q) => [q.id, q]));
  const place = () => { const p = sim.p; return p.grounded && still(byId.get(sim.standingOn)) ? key(p.x, p.y) : null; };
  const home = (x: number, y: number) => goals.some(([gx, gy]) => Math.abs(gx - x) < 50 && Math.abs(gy - y) < 60) || (Math.abs(door[0] - x) < 90 && Math.abs(door[1] - y) < 90);
  const link = (a: string, b: string) => { let s = to.get(a); if (!s) to.set(a, (s = new Set())); s.add(b); };
  const add = (k: string, todo: string[]) => { if (!at.has(k)) { at.set(k, [sim.p.x, sim.p.y]); todo.push(k); } if (home(sim.p.x, sim.p.y)) link(k, FREE); };
  // (he stands there FIRST: a piece may put itself back by where he is, 7-8's friend and his lift by his height; the other way round a hole stood open that never is)
  let wasX = 0;
  const wallsOf = () => sim.platforms.filter((q) => q.type === 'solid' && q.height >= WALL_H && q.width >= 12);
  let walls = wallsOf();
  const noEnd = () => { (sim.stage as unknown as { exitTotemX: number }).exitTotemX = 0; (e as unknown as { reachExit(): void }).reachExit = () => {}; sim.safe = false; };
  /** the level as he opens it: no wheel turned, no gate opened. The world the search has lived in is put back after */
  const fresh = <T>(fn: () => T): T => { const was = [sim, e, byId, walls] as const; sim = open(id, setting, layout); e = sim.e as unknown as typeof e; byId = new Map(sim.platforms.map((q) => [q.id, q])); walls = wallsOf(); noEnd(); try { return fn(); } finally { [sim, e, byId, walls] = was as unknown as [typeof sim, typeof e, typeof byId, typeof walls]; } };
  const back = (x: number, y: number) => { sim.stand(x, y); respawnPieces(e.pieces, e.pieceHost); e.crumbledWhole(); sim.stand(x, y); wasX = x; };
  const link2 = (a: string, b: string, move: string) => { link(a, b); const k = `${a}>${b}`; let q = by.get(k); if (!q) by.set(k, (q = new Set())); q.add(move); };
  // (walls that stand: a body that comes into one of them FROM THE SIDE is a slip of the engine's, not a way. From under, his head may go into a ceiling: that is play)
  const inWall = () => { const p = sim.p, x = wasX; wasX = p.x; if (p.swim || p.climbing || p.hanging) return false; for (const q of walls) if (p.x > q.x + 2 && p.x < q.x + q.width - 2 && !(x > q.x + 2 && x < q.x + q.width - 2) && p.y > q.y + 16 && p.y - BODY_H < q.y + q.height - 4 && still(q)) return true; return false; };
  let tries = 0;
  // (what bites him costs nothing here, but water and mist do what they do in the game: they put him back at a flag. RealPlay's own safety would leave him standing on the river's bed)
  /** one frame; true when he was put back at a flag, or lost a life */
  const step = (pad: Pad): boolean => { const { x, y } = sim.p; sim.p.hp = sim.p.maxHp; sim.frame(pad); return sim.died || Math.abs(sim.p.x - x) > 130 || Math.abs(sim.p.y - y) > 130; };
  const todo: string[] = [];
  const st = stage as unknown as { spawnX: number; spawnY: number; exitTotemX: number; exitTotemY?: number; checkpoints?: Array<{ x: number; y: number }> };
  if (st.exitTotemY !== undefined) door = [st.exitTotemX, st.exitTotemY];
  // (the level never ends in here: once it had, he no longer swam, and World 6 was full of traps that are none)
  noEnd();
  const starts: Array<[number, number]> = [[sim.p.x, sim.p.y], ...(st.checkpoints ?? []).map((c): [number, number] => [c.x, c.y]), ...(st.exitTotemY !== undefined ? [door] : [])];
  for (const [x, y] of starts) { back(x, y); for (let f = 0; f < 60 && !(f > 1 && sim.p.grounded); f++) sim.frame(); if (!sim.p.grounded || sim.died) continue; goals.push([sim.p.x, sim.p.y]); const k = key(sim.p.x, sim.p.y); add(k, todo); }

  /** the plain moves: the way, the flicks (frames), up or down held, and how long */
  const moves: Array<{ pad: Pad; flicks: number[] }> = [{ pad: {}, flicks: [] }, { pad: { up: true }, flicks: [] }, { pad: { down: true }, flicks: [] }, { pad: {}, flicks: [0, 9] }];
  for (const d of [{ left: true }, { right: true }] as Pad[]) moves.push({ pad: d, flicks: [] }, { pad: d, flicks: [0] }, { pad: d, flicks: [0, 8] }, { pad: d, flicks: [0, 14] }, { pad: { ...d, up: true }, flicks: [0] });
  const plain = (k: string) => {
    const [x, y] = at.get(k)!;
    for (const [mv, { pad, flicks }] of moves.entries()) {
      tries++; back(x, y);
      let last = k, high = 0;
      for (let f = 0; f < 150; f++) {
        // (on a stem: up it to its end, then off it the way he was going, or on up)
        const p = sim.p, hangs = p.climbing || p.isVineSwinging || p.hanging;
        const put = step(hangs ? (++high < 45 ? { up: true } : { ...pad, jump: true, press: high === 45 }) : { ...pad, jump: flicks.length > 0, press: flicks.includes(f) });
        if (high > 48) high = 0;
        if (put) { link2(last, FREE, `${k}/${mv}`); break; }
        if (inWall()) break;
        if (f < 2) continue;
        const n = place();
        if (n && n !== last) { add(n, todo); link2(last, n, `${k}/${mv}`); last = n; }
        if (sim.p.grounded && (flicks.length ? f > flicks[flicks.length - 1] + 3 && !!n : pad.left || pad.right ? f > 40 : f > 90)) break;
      }
    }
  };
  while (todo.length && spent() < secs) plain(todo.pop()!);
  const whole = !todo.length;
  const part = new Map<string, number>(), parts: string[][] = [];
  /** one long wild run from here: every control, nothing put back. The place he left part `i` from, once he stands in a free one; null: he did not */
  const wild = (k: string, seed: number, i: number, ok: (k: string) => boolean, frames: number): string | null => {
    const r = dice(seed), [x, y] = at.get(k)!;
    tries++; back(x, y);
    let last = k, f = 0, dir = r() < 0.5 ? -1 : 1;
    while (f < frames) {
      if (r() < 0.3) dir = -dir;
      const go: Pad = r() < 0.12 ? {} : dir < 0 ? { left: true } : { right: true }, long = 8 + Math.floor(r() * 45), u = r(), flicks = u < 0.3 ? [] : u < 0.45 ? [0] : [0, 6 + Math.floor(r() * 12)], w = r();
      const more: Pad = w < 0.18 ? { up: true } : w < 0.26 ? { down: true } : w < 0.32 ? { hold: true } : {}, hit = r() < 0.1;
      for (let q = 0; q < long; q++, f++) {
        if (step({ ...go, ...more, jump: flicks.length > 0, press: flicks.includes(q), ...(hit && q === 3 ? { punch: true } : {}) })) return last;
        if (inWall()) return null;
        const n = place();
        if (!n) continue;
        if (ok(n)) return last;
        if (part.get(n) === i) last = n;
      }
    }
    return null;
  };
  // (the parts that hang together both ways: Tarjan's, without recursion)
  {
    const num = new Map<string, number>(), low = new Map<string, number>(), stack: string[] = [], on = new Set<string>();
    for (const root of at.keys()) {
      if (num.has(root)) continue;
      const work: Array<[string, Iterator<string>]> = [], enter = (k: string) => { num.set(k, num.size); low.set(k, num.get(k)!); stack.push(k); on.add(k); work.push([k, (to.get(k) ?? new Set<string>()).values()]); };
      enter(root);
      while (work.length) {
        const [k, it] = work[work.length - 1], n = it.next();
        if (!n.done) { if (n.value === FREE) continue; if (!num.has(n.value)) enter(n.value); else if (on.has(n.value)) low.set(k, Math.min(low.get(k)!, num.get(n.value)!)); continue; }
        work.pop();
        if (work.length) { const up = work[work.length - 1][0]; low.set(up, Math.min(low.get(up)!, low.get(k)!)); }
        if (low.get(k) === num.get(k)) { const g: string[] = []; for (;;) { const q = stack.pop()!; on.delete(q); g.push(q); part.set(q, parts.length); if (q === k) break; } parts.push(g); }
      }
    }
  }
  const good = new Set<number>(), suspects: Suspect[] = [], isFree = (k: string) => k === FREE || good.has(part.get(k) ?? -1), none = { out: 0, runs: 0, ways: 0 }, sum = parts.map(() => ({ plain: 0, lived: none as Tried, fresh: none as Tried }));
  /** free by plain moves, as far as it goes: a flag or the door in it, or three separate moves to what is free */
  const mark = () => {
    for (let more = true; more; ) {
      more = false;
      parts.forEach((g, i) => {
        if (good.has(i)) return;
        const out = new Set<string>();
        for (const k of g) for (const n of to.get(k) ?? []) if (part.get(n) !== i && isFree(n)) for (const m of by.get(`${k}>${n}`) ?? []) out.add(m);
        sum[i].plain = out.size;
        if (out.size >= 3 || g.some((k) => { const [x, y] = at.get(k)!; return home(x, y); })) { good.add(i); more = true; }
      });
    }
  };
  mark();
  // (then the rest, wild, 40 s from each place in turn; and again whenever another part has turned out free, for one may lead to the next)
  for (let more = true; more; ) {
    more = false;
    for (const [i, g] of parts.entries()) {
      if (good.has(i) || spent() > secs * 4) continue;
      const attack = (own: boolean): Tried => {
        let out = 0, runs = 0; const from = new Set<string>();
        for (; runs < 24 && !(runs === 12 && !out); runs++) { const go = () => wild(g[(runs * 7) % g.length], 1000 + i * 31 + runs, i, isFree, 1200), w = own ? fresh(go) : go(); if (w) { out++; from.add(w); } if (out >= 8 && (from.size >= 2 || g.length === 1)) { runs++; break; } }
        return { out, runs, ways: from.size };
      }, fine = (t: Tried) => t.out * 3 >= t.runs && (t.ways >= 2 || g.length === 1);
      sum[i].lived = attack(false); sum[i].fresh = attack(true);
      if (fine(sum[i].lived) && fine(sum[i].fresh)) { good.add(i); mark(); more = true; }
    }
  }
  parts.forEach((g, i) => {
    if (good.has(i)) return;
    const xs = g.map((k) => at.get(k)![0]), ys = g.map((k) => at.get(k)![1]), ways: Array<[number, number]> = [];
    for (const [a, all] of to) if (part.get(a) !== i && g.some((k) => all.has(k))) { const [x, y] = at.get(a)!.map(Math.round); if (!ways.some(([u, v]) => Math.abs(u - x) < 200 && Math.abs(v - y) < 200)) ways.push([x, y]); }
    suspects.push({ x0: Math.round(Math.min(...xs)), x1: Math.round(Math.max(...xs)), y0: Math.round(Math.min(...ys)), y1: Math.round(Math.max(...ys)), places: g.length, ...sum[i], from: ways });
  });
  if ((e as unknown as { exitTotemReached: boolean }).exitTotemReached || (e as unknown as { isGameOver: boolean }).isGameOver) throw new Error(`${id} ${setting}: the level ended during the search, what it says is worth nothing`);
  return { id, setting, places: at.size, tries, secs: Math.round(spent()), whole, suspects: suspects.sort((a, b) => b.places - a.places) };
}

const args = process.argv.slice(2), opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
if (args[0] && /stuckcheck\.ts$/.test(process.argv[1] ?? '')) {
  const out: StuckReport[] = [];
  for (const s of (args[1] === 'normal' || args[1] === 'easy' ? [args[1]] : ['normal', 'easy']) as Setting[]) {
    const r = stuckIn(args[0], s, Number(opt('secs', '60')), Number(opt('layout', '1')));
    out.push(r);
    console.log(`${r.id} ${r.setting}: ${r.places} places, ${r.tries} tries, ${r.secs} s, ${r.whole ? 'every place tried' : 'NOT every place tried (more --secs)'}; ${r.suspects.length ? `${r.suspects.length} to look at` : 'nothing he does not get out of'}`);
    for (const q of r.suspects) console.log(`   x ${q.x0} to ${q.x1}, y ${q.y0} to ${q.y1} (${q.places} places): ${q.plain} plain moves out; wild runs out: ${q.lived.out} of ${q.lived.runs} by ${q.lived.ways} ways, in a fresh game ${q.fresh.out} of ${q.fresh.runs} by ${q.fresh.ways}; in from ${q.from.slice(0, 6).map((w) => w.join(', ')).join(' | ') || 'a start itself'}`);
  }
  if (opt('json', '')) fs.writeFileSync(opt('json', ''), JSON.stringify(out, null, 1));
  process.exit(0);
}
