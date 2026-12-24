/**
 * IS THERE A PLACE HE CANNOT GET OUT OF? For any level, on the real engine (DIRECT-64, the lead 12-24, after 7-1's two pockets: tools/difficulty/road71Stuck.ts, made for one level).
 *
 *   npx tsx tools/engine/stuckcheck.ts 7-1 [normal|easy] [--secs 60] [--json out.json] [--layout 1]
 *
 * From the start, every flag and the door, every place he can stand on is tried with a few plain moves (run, one flick, two, stand still, up, down; both ways), and so is every new place
 * he comes to. A place is FREE when some chain of moves leads from it to a flag, the door, or a fall that puts him back at a flag. Before each move the pieces and tiles go back to where a
 * respawn puts them. A PART of the level (places that lead to each other) is named when fewer than three separate plain moves lead out of it, whatever else is true: none is a TRAP till
 * somebody has shown its way out, one or two a thin way. Every floor he stands on is tried from both its ends too. Beside each stands what 24 long wild runs did (every control, nothing put
 * back), in the world the search has lived in and in a fresh one: it says how hard the way is and never frees a place: 6-7's first cure let every wild run out and held a child (READ-1, 12-24).
 * A step that takes him into a wall from the side ends the try, is no way out, and is listed by itself as a SLIP.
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
const { WALL_H, blockBeside } = await import('../../src/game/physics.ts');
const { BODY_H } = await import('../../src/game/narrowBank.ts');

const CELL = 60, ROW = 24;
type Setting = 'normal' | 'easy';
export interface Suspect { x0: number; x1: number; y0: number; y1: number; places: number; /** plain moves that lead out; wild runs that came out, of how many, and from how many places: in the world the search has lived in (wheels turned, gates opened), and in a fresh one */ plain: number; lived: Tried; fresh: Tried; /** each way in from where he was still free, one for every 200 px */ from: Array<[number, number]> }
/** a pit, and how many plain moves lead off its floor: from its left end, its right end, and all other places on it */
export interface Hard { x0: number; x1: number; y: number; left: number; right: number; middle: number }
export interface Tried { out: number; runs: number; ways: number }
export interface StuckReport { id: string; setting: Setting; places: number; tries: number; secs: number; whole: boolean; suspects: Suspect[]; /** not tried: a rock stands there once the pieces are back */ rocks: Array<[number, number]>; hard: Hard[]; slips: Array<{ n: number; from: [number, number]; wall: string; skips: Array<[number, number, number, number]> }> }

export function openLevel(id: string, setting: Setting, layout: number) {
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
  let sim = openLevel(id, setting, layout), e = sim.e as unknown as { pieces: never[]; pieceHost: never; crumbledWhole(): void; checkpoint: { x: number; y: number } };
  const stage = sim.stage, t0 = Date.now(), spent = () => (Date.now() - t0) / 1000;
  const FREE = 'free', key = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.round(y / ROW)}`, at = new Map<string, [number, number]>(), to = new Map<string, Set<string>>(), /** each plain move that led from a place to another: place, move */ by = new Map<string, Set<string>>(), goals: Array<[number, number]> = [];
  let door: [number, number] = [NaN, NaN]; // (his feet at the level's door are the end of it, whatever begins there)
  const rest = new Map<number, [number, number]>(sim.platforms.map((q) => [q.id, [q.x, q.y]]));
  const still = (q: Platform | undefined) => !!q && !q.broken && !!rest.get(q.id) && Math.abs(rest.get(q.id)![0] - q.x) < 1 && Math.abs(rest.get(q.id)![1] - q.y) < 1;
  let byId = new Map(sim.platforms.map((q) => [q.id, q]));
  const place = () => { const p = sim.p; return p.grounded && still(byId.get(sim.standingOn)) ? key(p.x, p.y) : null; };
  const home = (x: number, y: number) => goals.some(([gx, gy]) => Math.abs(gx - x) < 50 && Math.abs(gy - y) < 60) || (Math.abs(door[0] - x) < 90 && Math.abs(door[1] - y) < 90);
  const link = (a: string, b: string) => { let s = to.get(a); if (!s) to.set(a, (s = new Set())); s.add(b); };
  /** how far he WALKS on the floor he stands on, each way: against a wall, or to 20 px from its edge. Those two are places of their own (6-7's pit went on under a channel he cannot pass) */
  const walked = new Map<number, Array<[number, number]>>(), pits: Array<{ a: string; b: string; x0: number; x1: number; y: number }> = [];
  const ends = (k: string, todo: string[]) => {
    const [x, y] = at.get(k)!;
    back(x, y); if (inRock(k, x, y)) return;
    sim.frame(); sim.frame();
    const q = byId.get(sim.standingOn);
    if (!sim.p.grounded || !still(q) || q!.width < 44) return;
    const had = walked.get(q!.id) ?? [];
    if (had.some(([a, b]) => x >= a - 2 && x <= b + 2)) return;
    const to2 = [x, x], shut = [false, false], name: string[] = [];
    for (const d of [0, 1] as const) {
      back(x, y);
      let hold = 0, was = x;
      for (let f = 0; f < 400 && hold < 4; f++) { if (step(d ? { right: true } : { left: true }) || (f > 1 && (!sim.p.grounded || sim.standingOn !== q!.id))) break; to2[d] = sim.p.x; hold = Math.abs(sim.p.x - was) < 0.5 && f > 6 ? hold + 1 : 0; was = sim.p.x; }
      shut[d] = hold >= 4;
      to2[d] = Math.max(q!.x + 20, Math.min(q!.x + q!.width - 20, to2[d]));
    }
    walked.set(q!.id, [...had, [to2[0], to2[1]]]);
    for (const d of [0, 1] as const) { const n = `${q!.id}:${Math.round(to2[d])}@${d ? '>' : '<'}`; if (!at.has(n)) { at.set(n, [to2[d], y]); todo.push(n); } link(k, n); name.push(n); }
    if (shut[0] && shut[1]) pits.push({ a: name[0], b: name[1], x0: Math.round(to2[0]), x1: Math.round(to2[1]), y: Math.round(y) });
  };
  const add = (k: string, todo: string[]) => { if (!at.has(k)) { at.set(k, [sim.p.x, sim.p.y]); todo.push(k); } if (home(sim.p.x, sim.p.y)) link(k, FREE); };
  // (he stands there FIRST: a piece may put itself back by where he is, 7-8's friend and his lift by his height; the other way round a hole stood open that never is)
  let wasX = 0, wasY = 0;
  const wallsOf = () => sim.platforms.filter((q) => q.type === 'solid' && q.height >= WALL_H && q.width >= 12);
  let walls = wallsOf();
  const noEnd = () => { (sim.stage as unknown as { exitTotemX: number }).exitTotemX = 0; (e as unknown as { reachExit(): void }).reachExit = () => {}; sim.safe = false; };
  /** the level as he opens it: no wheel turned, no gate opened. The world the search has lived in is put back after */
  const fresh = <T>(fn: () => T): T => { const was = [sim, e, byId, walls] as const; sim = openLevel(id, setting, layout); e = sim.e as unknown as typeof e; byId = new Map(sim.platforms.map((q) => [q.id, q])); walls = wallsOf(); noEnd(); try { return fn(); } finally { [sim, e, byId, walls] = was as unknown as [typeof sim, typeof e, typeof byId, typeof walls]; } };
  const back = (x: number, y: number) => { sim.stand(x, y); respawnPieces(e.pieces, e.pieceHost); e.crumbledWhole(); sim.stand(x, y); wasX = x; wasY = y; };
  const link2 = (a: string, b: string, move: string) => { link(a, b); const k = `${a}>${b}`; let q = by.get(k); if (!q) by.set(k, (q = new Set())); q.add(move); };
  // (walls that stand: a body that comes into one of them FROM THE SIDE is a slip of the engine's, not a way. From under, his head may go into a ceiling: that is play)
  const slips = new Map<string, { n: number; from: [number, number]; wall: string; /** the places he came down at after it: where from, where to */ to: Array<[string, string]>; skips: Array<[number, number, number, number]> }>();
  let slipped: string | null = null;
  const inWall = (from: string) => { const p = sim.p, x = wasX, y = wasY; wasX = p.x; wasY = p.y; if (p.swim || p.climbing || p.hanging) return false; for (const q of walls) if (p.x > q.x + 2 && p.x < q.x + q.width - 2 && !(x > q.x + 2 && x < q.x + q.width - 2) && p.y > q.y + 16 && y > q.y + 16 && p.y - BODY_H < q.y + q.height - 4 && y - BODY_H < q.y + q.height - 4 && still(q)) { const w = `${Math.round(q.x)}-${Math.round(q.x + q.width)} y${Math.round(q.y)}-${Math.round(q.y + q.height)}`, had = slips.get(w); slipped = w; if (had) had.n++; else slips.set(w, { n: 1, wall: w, from: at.get(from)!.map(Math.round) as [number, number], to: [], skips: [] }); return true; } return false; };
  /** a rock where he would be put, once the pieces are back (a gate he had come through open): from inside one the engine lets him walk out through it, so nothing is tried there (ENG-W6HERD, 12-24) */
  const HALF = 19, rocks = new Set<string>();
  const inRock = (k: string, x: number, y: number): boolean => { const hit = sim.platforms.some((q) => q.type === 'solid' && !q.broken && q.height >= WALL_H && x + HALF > q.x + 3 && x - HALF < q.x + q.width - 3 && blockBeside(y, BODY_H, q)); if (hit) rocks.add(k); return hit; };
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
  /** at a run off the very edge of his floor: the jump on its last foot, the second so many frames later and held, so that his leaf opens (5-9: only so he came into its pit; the lead, 12-24) */
  const leaps: Array<{ pad: Pad; flicks: number[]; edge: number }> = ([{ left: true }, { right: true }] as Pad[]).flatMap((pad) => [10, 22].map((edge) => ({ pad, flicks: [], edge })));
  // (down through or under what he stands on, and along: a thorn root's way; and up beside it)
  const under: Pad[] = [{ left: true }, { right: true }];
  /** places come to only through a wall: not searched from, only named */
  const lost = new Map<string, [number, number]>();
  const plain = (k: string) => {
    const [x, y] = at.get(k)!;
    for (const [mv, { pad, flicks: laid, first, edge }] of [...moves, ...under.map((pad) => ({ pad, flicks: [] as number[], first: { down: true } as Pad })), ...leaps].map((m) => ({ first: undefined as Pad | undefined, edge: 0, ...m })).entries()) {
      tries++; back(x, y);
      if (inRock(k, x, y)) return;
      let last = k, high = 0, flicks = laid;
      for (let f = 0; f < (edge ? 260 : 150); f++) {
        if (edge && !flicks.length && f > 2) { const p = sim.p, q = byId.get(sim.standingOn), left = q ? (pad.right ? q.x + q.width - p.x : p.x - q.x) : 0; if (p.grounded && left < 4) flicks = [f, f + edge]; else if (!p.grounded || f > 110) break; }
        // (on a stem: up it to its end, then off it the way he was going, or on up)
        const p = sim.p, hangs = !first && (p.climbing || p.isVineSwinging || p.hanging);
        const put = step(hangs ? (++high < 45 ? { up: true } : { ...pad, jump: true, press: high === 45 })   : first && f < 30 ? first : { ...pad, jump: flicks.length > 0 && f >= flicks[0], press: flicks.includes(f) });
        if (high > 48) high = 0;
        if (put) { link2(last, FREE, `${k}/${mv}`); break; }
        if (inWall(k)) {
          // (no way out: but where does it take him? He plays on, and the first place he stands on is noted: is there another way to it? The lead, for World 7's gates and locks)
          for (let g = f + 1; g < f + 120; g++) { if (step({ ...pad, jump: flicks.length > 0, press: flicks.includes(g) })) break; const n = sim.p.grounded ? place() : null; if (n) { const z = slips.get(slipped!)!; if (z.to.length < 40) { z.to.push([k, n]); if (!at.has(n)) lost.set(n, [sim.p.x, sim.p.y]); } break; } }
          break;
        }
        if (f < 2) continue;
        const n = place();
        if (n && n !== last) { add(n, todo); link2(last, n, `${k}/${mv}`); last = n; }
        if (sim.p.grounded && (flicks.length ? f > flicks[flicks.length - 1] + 3 && !!n : first ? f > 75 : edge && !flicks.length ? false : pad.left || pad.right ? f > 40 : f > 90)) break;
      }
    }
  };
  while (todo.length && spent() < secs) { const k = todo.pop()!; if (!k.includes('@')) ends(k, todo); plain(k); }
  const whole = !todo.length;
  const part = new Map<string, number>(), parts: string[][] = [];
  /** one long wild run from here: every control, nothing put back. The place he left part `i` from, once he stands in a free one; null: he did not */
  const wild = (k: string, seed: number, i: number, ok: (k: string) => boolean, frames: number): string | null => {
    const r = dice(seed), [x, y] = at.get(k)!;
    tries++; back(x, y);
    if (inRock(k, x, y)) return null;
    let last = k, f = 0, dir = r() < 0.5 ? -1 : 1;
    while (f < frames) {
      if (r() < 0.3) dir = -dir;
      const go: Pad = r() < 0.12 ? {} : dir < 0 ? { left: true } : { right: true }, long = 8 + Math.floor(r() * 45), u = r(), flicks = u < 0.3 ? [] : u < 0.45 ? [0] : [0, 6 + Math.floor(r() * 12)], w = r();
      const more: Pad = w < 0.18 ? { up: true } : w < 0.26 ? { down: true } : w < 0.32 ? { hold: true } : {}, hit = r() < 0.1;
      for (let q = 0; q < long; q++, f++) {
        if (step({ ...go, ...more, jump: flicks.length > 0, press: flicks.includes(q), ...(hit && q === 3 ? { punch: true } : {}) })) return last;
        if (inWall(k)) return null;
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
  // (the rest, wild, 40 s from each place in turn: told, never a reason to call it free)
  {
    for (const [i, g] of parts.entries()) {
      if (good.has(i) || g.every((k) => rocks.has(k)) || spent() > secs * 4) continue;
      const attack = (own: boolean): Tried => {
        let out = 0, runs = 0; const from = new Set<string>();
        for (; runs < 24 && !(runs === 12 && !out); runs++) { const go = () => wild(g[(runs * 7) % g.length], 1000 + i * 31 + runs, i, isFree, 1200), w = own ? fresh(go) : go(); if (w) { out++; from.add(w); } if (out >= 8 && (from.size >= 2 || g.length === 1)) { runs++; break; } }
        return { out, runs, ways: from.size };
      };
      if (!sum[i].lived.runs) { sum[i].lived = attack(false); sum[i].fresh = attack(true); }
    }
  }
  parts.forEach((g, i) => {
    if (good.has(i) || g.every((k) => rocks.has(k))) return;
    const xs = g.map((k) => at.get(k)![0]), ys = g.map((k) => at.get(k)![1]), ways: Array<[number, number]> = [];
    for (const [a, all] of to) if (part.get(a) !== i && g.some((k) => all.has(k))) { const [x, y] = at.get(a)!.map(Math.round); if (!ways.some(([u, v]) => Math.abs(u - x) < 200 && Math.abs(v - y) < 200)) ways.push([x, y]); }
    suspects.push({ x0: Math.round(Math.min(...xs)), x1: Math.round(Math.max(...xs)), y0: Math.round(Math.min(...ys)), y1: Math.round(Math.max(...ys)), places: g.length, ...sum[i], from: ways });
  });
  if ((e as unknown as { exitTotemReached: boolean }).exitTotemReached || (e as unknown as { isGameOver: boolean }).isGameOver) throw new Error(`${id} ${setting}: the level ended during the search, what it says is worth nothing`);
  // (A PIT: a floor with a wall at each end. Do its ends lead off it, by three moves of the fifteen at least? 6-7's first cure left one he left only by a double jump straight up from its middle; from the ends a child tried for ever: READ-1)
  const hard: Hard[] = [];
  for (const q of pits) {
    const off = (k: string) => { const m = new Set<string>(); for (const n of to.get(k) ?? []) { const p = at.get(n); if (n === FREE || !p || Math.abs(p[1] - q.y) > 6 || p[0] < q.x0 - 30 || p[0] > q.x1 + 30) for (const z of by.get(`${k}>${n}`) ?? []) m.add(z); } return m.size; };
    const [a, b] = [off(q.a), off(q.b)], mid = [...at].filter(([k, [x, y]]) => !k.includes('@') && Math.abs(y - q.y) < 6 && x >= q.x0 - 6 && x <= q.x1 + 6).reduce((n, [k]) => n + off(k), 0);
    if (a < 3 && b < 3 && ![...goals, door].some(([x, y]) => Math.abs(y - q.y) < 60 && x > q.x0 - 60 && x < q.x1 + 60)) hard.push({ x0: q.x0, x1: q.x1, y: q.y, left: a, right: b, middle: mid });
  }
  // (each slip: could he have come there from where he stood without it? By plain moves, gates shut)
  for (const z of slips.values()) for (const [a, b] of z.to) {
    const seen = new Set([a]), open = [a];
    while (open.length && !seen.has(b)) for (const n of to.get(open.pop()!) ?? []) if (n !== FREE && !seen.has(n)) { seen.add(n); open.push(n); }
    if (seen.has(b)) continue;
    const [x0, y0] = at.get(a)!, [x1, y1] = at.get(b) ?? lost.get(b)!;
    if (!z.skips.some(([, , u, v]) => Math.abs(u - x1) < 100 && Math.abs(v - y1) < 100)) z.skips.push([x0, y0, x1, y1].map(Math.round) as [number, number, number, number]);
  }
  return { id, setting, rocks: [...rocks].map((k) => at.get(k)!.map(Math.round) as [number, number]), hard, places: at.size, tries, secs: Math.round(spent()), whole, suspects: suspects.sort((a, b) => a.plain - b.plain || b.places - a.places), slips: [...slips.values()].map(({ n, from, wall, skips }) => ({ n, from, wall, skips })) };
}

const args = process.argv.slice(2), opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
if (args[0] && /stuckcheck\.ts$/.test(process.argv[1] ?? '')) {
  const out: StuckReport[] = [];
  for (const s of (args[1] === 'normal' || args[1] === 'easy' ? [args[1]] : ['normal', 'easy']) as Setting[]) {
    const r = stuckIn(args[0], s, Number(opt('secs', '60')), Number(opt('layout', '1')));
    out.push(r);
    console.log(`${r.id} ${r.setting}: ${r.places} places, ${r.tries} tries, ${r.secs} s, ${r.whole ? 'every place tried' : 'NOT every place tried (more --secs)'}; ${r.suspects.length ? `${r.suspects.length} to look at` : 'nothing he does not get out of'}`);
    // (a single spot where one plain move is too short, mud above all, and every wild run is out at once: told in one line, all of them in the json)
    const slow = (q: Suspect) => q.places === 1 && [q.lived, q.fresh].every((t) => t.out * 2 >= t.runs), easy = r.suspects.filter(slow);
    if (easy.length) console.log(`   ${easy.length} single spots where one plain move is too short; at least half the wild runs get out, in both worlds: ${easy.slice(0, 8).map((q) => `${q.x0}, ${q.y0}`).join(' | ')}`);
    for (const q of r.suspects.filter((z) => !slow(z))) console.log(`   ${q.plain ? 'thin' : 'TRAP?'} x ${q.x0} to ${q.x1}, y ${q.y0} to ${q.y1} (${q.places} places): ${q.plain} plain moves out; wild runs out: ${q.lived.out} of ${q.lived.runs} by ${q.lived.ways} ways, in a fresh game ${q.fresh.out} of ${q.fresh.runs} by ${q.fresh.ways}; in from ${q.from.slice(0, 6).map((w) => w.join(', ')).join(' | ') || 'a start itself'}`);
    if (r.rocks.length) console.log(`   NOT TRIED, a rock stands there when the pieces are back: ${r.rocks.slice(0, 10).map((q) => q.join(', ')).join(' | ')}${r.rocks.length > 10 ? ` and ${r.rocks.length - 10} more` : ''}`);
    for (const q of r.hard) console.log(`   PIT x ${q.x0} to ${q.x1}, y ${q.y}: plain moves off its floor: ${q.left} from the left end, ${q.right} from the right, ${q.middle} from between`);
    for (const q of r.slips) console.log(`   SLIP into the wall ${q.wall}, ${q.n}x, first from ${q.from.join(', ')}${q.skips.length ? `: SKIPS, no other way found from ${q.skips.slice(0, 4).map(([a, b, c, d]) => `${a}, ${b} to ${c}, ${d}`).join(' | ')}` : ''}`);
  }
  if (opt('json', '')) fs.writeFileSync(opt('json', ''), JSON.stringify(out, null, 1));
  process.exit(0);
}
