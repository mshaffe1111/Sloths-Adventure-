/**
 * 7-1: IS THERE A PLACE HE CANNOT GET OUT OF? (DIRECT-64, after a pocket under the loose road that the playing hands never went to.) Not a hand that knows the way: from the road the hands
 * play, every place he stands on is tried again and again, on the real engine, with each of a few plain moves (run, one flick, two flicks, stand still till a tile lets go), both ways, and
 * so is every new place he comes to. Every gate shut and every tile whole at the start of each try: the worst case. A place from which no chain of moves comes back to the road is a trap.
 *   npx tsx tools/difficulty/road71Stuck.ts [normal|easy]
 */
import { pathToFileURL } from 'node:url';
import { blockBeside, WALL_H } from '../../src/game/physics.ts';
import { BODY_H } from '../../src/game/narrowBank.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import { playRoad, road71 } from './road71Hand.ts';

/** px: two places nearer each other than this are one */
const CELL = 60;
export interface Stuck { places: number; tries: number; /** each: where, and the first way in */ traps: string[] }
export function stuck71(setting: Setting): Stuck {
  const road = new Set<string>(), key = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.round(y)}`, at = new Map<string, [number, number]>();
  playRoad(setting, 'sure', 1, (s) => { const p = s.sim.p; if (p.grounded) { const k = key(p.x, p.y); road.add(k); if (!at.has(k)) at.set(k, [p.x, p.y]); } }, true);
  const s = road71(setting), { sim } = s, host = (sim.e as unknown as { pieceHost: never }).pieceHost, to = new Map<string, Set<string>>(), todo = [...at.keys()];
  let tries = 0;
  const rock = new Set<string>();
  const moves: Array<[Pad, number[]]> = [[{}, []]];
  for (const d of [{ left: true }, { right: true }] as Pad[]) moves.push([d, []], [d, [0]], [d, [0, 8]], [d, [0, 14]]);
  while (todo.length) {
    const k = todo.pop()!, [x, y] = at.get(k)!, out = new Set<string>();
    to.set(k, out);
    for (const [pad, flicks] of moves) {
      tries++;
      s.face.respawn(host); s.crack.respawn?.(host);
      // (a gate he came to it through, shut again: put inside it the engine lets him walk out through the stone, a way that is none. ENG-W6HERD, 12-24)
      if (sim.platforms.some((q) => q.type === 'solid' && !q.broken && q.height >= WALL_H && x + 19 > q.x + 3 && x - 19 < q.x + q.width - 3 && blockBeside(y, BODY_H, q))) { rock.add(k); break; }
      sim.stand(x, y);
      for (let f = 0; f < 100; f++) {
        sim.frame({ ...pad, jump: flicks.length > 0, press: flicks.includes(f) });
        const p = sim.p;
        if (!p.grounded || f < 2) continue;
        const n = key(p.x, p.y);
        out.add(n);
        if (!at.has(n)) { at.set(n, [p.x, p.y]); todo.push(n); }
        if (flicks.length ? f > flicks[flicks.length - 1] + 3 : pad.left || pad.right ? f > 40 : false) break;
      }
    }
  }
  // (back from the road along every move)
  const from = new Map<string, string[]>();
  for (const [a, all] of to) for (const b of all) from.set(b, [...(from.get(b) ?? []), a]);
  const inBy = (ks: string[]) => { for (const k of ks) for (const a of from.get(k) ?? []) if (free.has(a)) return `${at.get(a)!.map(Math.round).join(', ')}`; return '?'; };
  const free = new Set(road), open = [...road];
  while (open.length) for (const a of from.get(open.pop()!) ?? []) if (!free.has(a)) { free.add(a); open.push(a); }
  const rows = new Map<number, number[]>(), ks = new Map<number, string[]>();
  for (const [k, [x, y]] of at) if (!free.has(k) && !rock.has(k)) { const r = Math.round(y); rows.set(r, [...(rows.get(r) ?? []), Math.round(x)]); ks.set(r, [...(ks.get(r) ?? []), k]); }
  return { places: at.size, tries, traps: [...rows].map(([y, xs]) => `x ${Math.min(...xs)} to ${Math.max(...xs)}, y ${y}, in from ${inBy(ks.get(y)!)}`) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const s of (process.argv[2] ? [process.argv[2] as Setting] : ['normal', 'easy'] as const)) { const t = Date.now(), r = stuck71(s); console.log(`${s}: ${r.places} places, ${r.tries} tries, ${((Date.now() - t) / 1000).toFixed(0)} s; traps: ${r.traps.join('; ') || 'none'}`); }
