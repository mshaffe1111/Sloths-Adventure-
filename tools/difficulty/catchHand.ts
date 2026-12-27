/**
 * 8-3 PLAYED WHOLE, start to door, by a hand that sees only what a child sees (ENG-W5E; for wayHands.ts): somebody holds out her hands, and so long after it flicks up; where nobody does for a while, it holds to the
 * side; by the little ones it leans for the high mothers. Between the climbs it walks on to the next pair of hands. troopHands.ts measures falls with many hands; this one is one play, in the level's own place.
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { TROOP_TOY, troopLevelLayout } from '../../src/game/direct/troopHarness.ts';
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import type { BabiesPiece } from '../../src/game/pieces/babiesPiece.ts';
import type { TroopPiece } from '../../src/game/pieces/troopPiece.ts';

const HAND = { quick: { react: 0.2, wob: 0.03, leans: 1.2 }, typical: { react: 0.3, wob: 0.06, leans: 2.2 }, slow: { react: 0.5, wob: 0.12, leans: 3.2 } } as const;
export function playCatch(s: Setting, w: 'quick' | 'typical' | 'slow', seed: number, lay: (s: Setting) => DirectLayout = troopLevelLayout, /** he falls into the dark once he is past `falls`, and the play ends when he stands at `to` */ again?: { falls: number; to: number }): { /** (`again`) from the fall till he stood there (s) */ took2: number; out: boolean; at: string; /** where he was at every frame */ way: Array<[number, number]>; /** what the monkeys did with him, and when */ log: string[]; /** the petals he took, by where they hung */ took: string[]; /** what Dot had to help him with */ helped: string[] } {
  const r = chairToy(TROOP_TOY, lay, s), e = r.e as unknown as { exitOn: boolean; pieces: Array<{ kind: string }>; collectibles: Array<{ type: string; x: number; y: number; collected: boolean }> }, of = (k: string) => e.pieces.find((q) => q.kind === k), h = HAND[w], p = r.p;
  const t = of('troop') as unknown as TroopPiece, b = of('babies') as unknown as BabiesPiece, rows = t.row.monkeys;
  const helped: string[] = [], host = (r.e as unknown as { pieceHost: { help?(text: string): void } }).pieceHost, was0 = host.help; host.help = (text, ...o: unknown[]) => { helped.push(`${Math.round(r.t)} s: ${text}`); (was0 as ((t: string, ...o: unknown[]) => void) | undefined)?.(text, ...o); };
  let z = seed * 7919; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const way: Array<[number, number]> = [];
  let key = '', since = 0, due = 0, was = false, press = 0;
  let fell = -1, took2 = Infinity;
  for (let f = 0; f < 420 * 30 && !e.exitOn && took2 === Infinity; f++) {
    // (a real fall, in the air and far under his last bough: the piece itself sets him back, for its heart, and swings him slower from then on)
    if (again && fell < 0 && p.x > again.falls && t.fly) { t.fly = null; fell = r.t; p.y += 900; r.p.vy = 600; }
    if (again && fell >= 0 && p.grounded && p.x >= again.to) took2 = r.t - fell;
    const now = r.t, his = b.part === 'throws' || b.part === 'climb' || b.part === 'slows', id = his ? `b${b.log.length}` : t.by >= 0 ? `m${t.log.filter((q) => q.what === 'catch' || q.what === 'joins' || q.what === 'pale' || q.what === 'heave').length}` : '';
    let right = false, left = false;
    if (id !== key) { key = id; since = now; due = 0; was = false; }
    if (id) {
      const asks = his ? b.asks : t.cue; if (asks && !was && !due) due = now + h.react + 0.07 + (rnd() - 0.5) * 2 * h.wob; was = asks;
      if (his && b.caught === b.row.count - 1 && now - since > 1 && !due) due = now;
      right = his ? b.open >= 2 && b.part === 'throws' : now - since > h.leans && !asks && !rows[t.by].back && !rows[t.by].chain;
      if (due && now >= due) { press = 2; due = 0; was = true; }
    } else if (!t.fly && p.grounded) {
      const last = [...t.log].reverse().find((q) => q.what === 'down' || q.what === 'wins'), got = last ? rows.findIndex((m, i) => i > last.who && m.sits && Math.abs(p.y - m.y) < 30) : -1;
      const next = rows.filter((m, i) => m.first && i > got && m.y < p.y && m.y > p.y - 420).sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0], to = next ? next.x : b.part === 'wait' ? b.row.x : 1e9;
      right = p.x < to - 10; left = p.x > to + 10;
    }
    const jump = press === 2; if (press) press--;
    r.frame({ right, left, press: jump }); way.push([p.x, p.y]);
  }
  return { out: e.exitOn, at: `x ${Math.round(p.x)}, y ${Math.round(p.y)}, held by ${t.by + 1}, the little ones: ${b.part}`, took2, way, log: [...t.log, ...b.log].map((q) => JSON.stringify(q)), took: e.collectibles.filter((c) => c.type === 'flower' && c.collected).map((c) => `${c.x}, ${c.y}`), helped };
}
