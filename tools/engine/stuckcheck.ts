/**
 * IS THERE A PLACE HE CANNOT GET OUT OF? For any level, on the real engine (DIRECT-64, the lead 12-24, after 7-1's two pockets: tools/difficulty/road71Stuck.ts, made for one level).
 *
 *   npx tsx tools/engine/stuckcheck.ts 7-1 [normal|easy] [--secs 60] [--json out.json] [--layout 1]
 *
 * From the start, every flag and the door, every place he can stand on is tried with a few plain moves (run, one flick, two, stand still, up, down; both ways), and so is every new place
 * he comes to. A place is FREE when some chain of moves leads from it to a flag, the door, or a fall that puts him back at a flag. Before each move the pieces and tiles go back to where a
 * respawn puts them. What is left is attacked with long wild runs (every control, nothing put back, so that gates open and things he pushes stay pushed); only a place that holds out is named.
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

const CELL = 60, ROW = 24;
type Setting = 'normal' | 'easy';
export interface Suspect { x0: number; x1: number; y0: number; y1: number; places: number; /** each way in from where he was still free, one for every 200 px */ from: Array<[number, number]>; wild: number }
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
  const sim = open(id, setting, layout), e = sim.e as unknown as { pieces: never[]; pieceHost: never; crumbledWhole(): void; checkpoint: { x: number; y: number } }, stage = sim.stage, t0 = Date.now(), spent = () => (Date.now() - t0) / 1000;
  const FREE = 'free', key = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.round(y / ROW)}`, at = new Map<string, [number, number]>(), to = new Map<string, Set<string>>(), goals: Array<[number, number]> = [];
  let door: [number, number] = [NaN, NaN]; // (his feet at the level's door are the end of it, whatever begins there)
  const rest = new Map<number, [number, number]>(sim.platforms.map((q) => [q.id, [q.x, q.y]]));
  const still = (q: Platform | undefined) => !!q && !q.broken && !!rest.get(q.id) && Math.abs(rest.get(q.id)![0] - q.x) < 1 && Math.abs(rest.get(q.id)![1] - q.y) < 1;
  const byId = new Map(sim.platforms.map((q) => [q.id, q]));
  const place = () => { const p = sim.p; return p.grounded && still(byId.get(sim.standingOn)) ? key(p.x, p.y) : null; };
  const home = (x: number, y: number) => goals.some(([gx, gy]) => Math.abs(gx - x) < 50 && Math.abs(gy - y) < 60) || (Math.abs(door[0] - x) < 90 && Math.abs(door[1] - y) < 90);
  const link = (a: string, b: string) => { let s = to.get(a); if (!s) to.set(a, (s = new Set())); s.add(b); };
  const add = (k: string, todo: string[]) => { if (!at.has(k)) { at.set(k, [sim.p.x, sim.p.y]); todo.push(k); } if (home(sim.p.x, sim.p.y)) link(k, FREE); };
  // (he stands there FIRST: a piece may put itself back by where he is, 7-8's friend and his lift by his height; the other way round a hole stood open that never is)
  const back = (x: number, y: number) => { sim.stand(x, y); respawnPieces(e.pieces, e.pieceHost); e.crumbledWhole(); sim.stand(x, y); };
  let tries = 0;
  // (what bites him costs nothing here, but water and mist do what they do in the game: they put him back at a flag. RealPlay's own safety would leave him standing on the river's bed)
  sim.safe = false;
  /** one frame; true when he was put back at a flag, or lost a life */
  const step = (pad: Pad): boolean => { const { x, y } = sim.p; sim.p.hp = sim.p.maxHp; sim.frame(pad); return sim.died || Math.abs(sim.p.x - x) > 130 || Math.abs(sim.p.y - y) > 130; };
  const todo: string[] = [];
  const st = stage as unknown as { spawnX: number; spawnY: number; exitTotemX: number; exitTotemY?: number; checkpoints?: Array<{ x: number; y: number }> };
  if (st.exitTotemY !== undefined) door = [st.exitTotemX, st.exitTotemY];
  // (the level never ends in here: once it had, he no longer swam, and World 6 was full of traps that are none)
  st.exitTotemX = 0; (e as unknown as { reachExit(): void }).reachExit = () => {};
  const starts: Array<[number, number]> = [[sim.p.x, sim.p.y], ...(st.checkpoints ?? []).map((c): [number, number] => [c.x, c.y]), ...(st.exitTotemY !== undefined ? [door] : [])];
  for (const [x, y] of starts) { back(x, y); for (let f = 0; f < 60 && !(f > 1 && sim.p.grounded); f++) sim.frame(); if (!sim.p.grounded || sim.died) continue; goals.push([sim.p.x, sim.p.y]); const k = key(sim.p.x, sim.p.y); add(k, todo); }

  /** the plain moves: the way, the flicks (frames), up or down held, and how long */
  const moves: Array<{ pad: Pad; flicks: number[] }> = [{ pad: {}, flicks: [] }, { pad: { up: true }, flicks: [] }, { pad: { down: true }, flicks: [] }, { pad: {}, flicks: [0, 9] }];
  for (const d of [{ left: true }, { right: true }] as Pad[]) moves.push({ pad: d, flicks: [] }, { pad: d, flicks: [0] }, { pad: d, flicks: [0, 8] }, { pad: d, flicks: [0, 14] }, { pad: { ...d, up: true }, flicks: [0] });
  const plain = (k: string) => {
    const [x, y] = at.get(k)!;
    for (const { pad, flicks } of moves) {
      tries++; back(x, y);
      let last = k, high = 0;
      for (let f = 0; f < 150; f++) {
        // (on a stem: up it to its end, then off it the way he was going, or on up)
        const p = sim.p, hangs = p.climbing || p.isVineSwinging || p.hanging;
        const put = step(hangs ? (++high < 45 ? { up: true } : { ...pad, jump: true, press: high === 45 }) : { ...pad, jump: flicks.length > 0, press: flicks.includes(f) });
        if (high > 48) high = 0;
        if (put) { link(last, FREE); break; }
        if (f < 2) continue;
        const n = place();
        if (n && n !== last) { add(n, todo); link(last, n); last = n; }
        if (sim.p.grounded && (flicks.length ? f > flicks[flicks.length - 1] + 3 && !!n : pad.left || pad.right ? f > 40 : f > 90)) break;
      }
    }
  };
  const free = () => {
    const from = new Map<string, string[]>();
    for (const [a, all] of to) for (const b of all) { const l = from.get(b); if (l) l.push(a); else from.set(b, [a]); }
    const ok = new Set([FREE]), open = [FREE];
    while (open.length) for (const a of from.get(open.pop()!) ?? []) if (!ok.has(a)) { ok.add(a); open.push(a); }
    return { ok, from };
  };
  /** one long wild run from here: every control, nothing put back; true when he came to a free place */
  const wild = (k: string, seed: number, ok: Set<string>, frames: number): boolean => {
    const r = dice(seed), [x, y] = at.get(k)!;
    tries++; back(x, y);
    let last = k, f = 0, dir = r() < 0.5 ? -1 : 1;
    while (f < frames) {
      if (r() < 0.3) dir = -dir;
      const go: Pad = r() < 0.12 ? {} : dir < 0 ? { left: true } : { right: true }, long = 8 + Math.floor(r() * 45), u = r(), flicks = u < 0.3 ? [] : u < 0.45 ? [0] : [0, 6 + Math.floor(r() * 12)], w = r();
      const more: Pad = w < 0.18 ? { up: true } : w < 0.26 ? { down: true } : w < 0.32 ? { hold: true } : {}, hit = r() < 0.1;
      for (let i = 0; i < long; i++, f++) {
        if (step({ ...go, ...more, jump: flicks.length > 0, press: flicks.includes(i), ...(hit && i === 3 ? { punch: true } : {}) })) { link(last, FREE); return true; }
        const n = place();
        if (n && n !== last) { add(n, todo); link(last, n); last = n; if (ok.has(n) || to.get(n)?.has(FREE)) return true; }
      }
    }
    return false;
  };
  const search = (until: number) => { while (todo.length && spent() < until) plain(todo.pop()!); };
  search(secs);
  let { ok, from } = free(), runs = 0, bad = [...at.keys()].filter((k) => !ok.has(k));
  const more = spent() + Math.max(20, secs * 0.6);
  // (every place that is left, in turn, until each group has held out 60 wild runs of 20 s, or the time is up)
  const count = new Map<string, number>();
  while (bad.length && spent() < more) {
    const k = bad.reduce((a, b) => ((count.get(b) ?? 0) < (count.get(a) ?? 0) ? b : a));
    count.set(k, (count.get(k) ?? 0) + 1);
    const out = wild(k, 1000 + runs++, ok, 600);
    search(more);
    if (out || runs % 10 === 0) { ({ ok, from } = free()); bad = [...at.keys()].filter((q) => !ok.has(q)); }
    if (!out && bad.length && runs > 60 && [...count.values()].reduce((a, b) => a + b, 0) >= Math.max(60, bad.length * 3)) break;
  }
  ({ ok, from } = free());
  bad = [...at.keys()].filter((q) => !ok.has(q));
  // (what is left, in groups that hang together)
  const left = new Set(bad), suspects: Suspect[] = [];
  while (left.size) {
    const first = left.values().next().value as string, group = [first], open = [first];
    left.delete(first);
    while (open.length) { const k = open.pop()!; for (const n of [...(to.get(k) ?? []), ...(from.get(k) ?? [])]) if (left.delete(n)) { group.push(n); open.push(n); } }
    const xs = group.map((k) => at.get(k)![0]), ys = group.map((k) => at.get(k)![1]), ways: Array<[number, number]> = [];
    for (const a of group.flatMap((k) => (from.get(k) ?? []).filter((q) => ok.has(q)))) { const [x, y] = at.get(a)!.map(Math.round); if (!ways.some(([u, v]) => Math.abs(u - x) < 200 && Math.abs(v - y) < 200)) ways.push([x, y]); }
    suspects.push({ x0: Math.round(Math.min(...xs)), x1: Math.round(Math.max(...xs)), y0: Math.round(Math.min(...ys)), y1: Math.round(Math.max(...ys)), places: group.length, from: ways, wild: group.reduce((n, k) => n + (count.get(k) ?? 0), 0) });
  }
  if ((e as unknown as { exitTotemReached: boolean }).exitTotemReached || (e as unknown as { isGameOver: boolean }).isGameOver) throw new Error(`${id} ${setting}: the level ended during the search, what it says is worth nothing`);
  return { id, setting, places: at.size, tries, secs: Math.round(spent()), whole: !todo.length, suspects: suspects.sort((a, b) => b.places - a.places) };
}

const args = process.argv.slice(2), opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
if (args[0] && /stuckcheck\.ts$/.test(process.argv[1] ?? '')) {
  const out: StuckReport[] = [];
  for (const s of (args[1] === 'normal' || args[1] === 'easy' ? [args[1]] : ['normal', 'easy']) as Setting[]) {
    const r = stuckIn(args[0], s, Number(opt('secs', '60')), Number(opt('layout', '1')));
    out.push(r);
    console.log(`${r.id} ${r.setting}: ${r.places} places, ${r.tries} tries, ${r.secs} s, ${r.whole ? 'every place tried' : 'NOT every place tried (more --secs)'}; ${r.suspects.length ? `${r.suspects.length} to look at` : 'nothing he does not get out of'}`);
    for (const q of r.suspects) console.log(`   x ${q.x0} to ${q.x1}, y ${q.y0} to ${q.y1} (${q.places} places, ${q.wild} wild runs did not get out), in from ${q.from.map((w) => w.join(', ')).join(' | ') || 'a start itself'}`);
  }
  if (opt('json', '')) fs.writeFileSync(opt('json', ''), JSON.stringify(out, null, 1));
  process.exit(0);
}
