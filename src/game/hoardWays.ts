/**
 * hoardWays — IS THERE STILL A WAY? (twoHands.ts; World 9; ENG-W5D). A level's rooms as places, and how he gets from one to the next: free, by a vine (two in his hands: the older falls), with a
 * thing in his hand, or through a door that is open. From any state (where he is, where each thing is) it finds the shortest way to the end, or says that there is none.
 * Laid with the level it says whether the level can be played at all (hoardFaults); in play it is why NOBODY IS EVER LOCKED OUT: with no way left, what he lacks comes home (twoHands.ts).
 */
import type { ThingKind } from './twoHands.ts';

export interface Place { name: string; x0: number; x1: number; top: number; floor: number; /** what he puts down here does not stay: it is rolled out to that place */ sheds?: number; /** coals come out of this shape as long as nothing is in it, and roll what lies loose here out to that place (a pipe he is too big for: they work without him) */ rolls?: { shape: number; to: number } }
/** from place to place (by their place in the list); `needs`: this in a hand; `open`: this door open; `vine`; `off`: over an edge, so a thing falls there too when he puts it down at it. `at`: x where he sets out, for the hands */
export interface Way { from: number; to: number; needs?: ThingKind; /** and this in the other hand, */ also?: ThingKind; /** or this shape filled */ unless?: number; open?: number; /** by a rope that hangs there once it was let down */ rope?: number; /** who comes this way lets that rope down, for good */ makes?: number; vine?: true; off?: true; /** a coal rolls out of this shape: while it is open, what lies loose where he comes from is rolled after him */ sweeps?: number; at: number }
export interface HoardMap { places: readonly Place[]; ways: readonly Way[]; /** the place the level ends in */ end: number }

/** where a thing is: in his hand (HAND), in shape k (IN + k), in a place, or gone its own way (GONE) */
export const HAND = -1, IN = 100, GONE = 99;
export interface State { him: number; at: number[]; /** what he holds, the older first */ held: number[]; /** the ropes that hang, a bit each */ made?: number }
export type Move = { do: 'take' | 'put' | 'fit' | 'out'; thing: number; shape?: number } | { do: 'go'; way: Way };
interface Laid { things: ReadonlyArray<{ kind: ThingKind }>; shapes: ReadonlyArray<{ kind: ThingKind; x: number; floor: number; catches?: number }>; doors: ReadonlyArray<{ by: readonly number[] }> }

export const placeOf = (m: HoardMap, x: number, y: number): number => m.places.findIndex((p) => x >= p.x0 && x < p.x1 && y > p.top && y <= p.floor + 14);
/** ... and what the coals have rolled out by now */
export const settled = (m: HoardMap, s: State): State => { if (!m.places.some((p) => p.rolls)) return s; let at = s.at; for (let n = 0; n < m.places.length; n++) { const to = at.map((q) => { const r = q >= 0 && q < GONE ? m.places[q]?.rolls : undefined; return r && !s.at.includes(IN + r.shape) ? r.to : q; }); if (to.every((q, i) => q === at[i])) break; at = to; } return at === s.at ? s : { ...s, at }; };
/** where thing i ends that falls down into place `to`: in its own shape, if that one catches (HoardRow.shapes) and is empty */
const falls = (r: Laid, m: HoardMap, s: State, i: number, to: number): number => { const k = r.shapes.findIndex((q, n) => !!q.catches && q.kind === r.things[i].kind && placeOf(m, q.x, q.floor) === to && !s.at.includes(IN + n)); return k < 0 ? to : IN + k; };
const keyOf = (s: State) => `${s.him}|${s.at.join()}|${s.held.join()}|${s.made ?? 0}`;

export function* movesFrom(r: Laid, m: HoardMap, s: State): Generator<[Move, State]> { for (const [move, to] of moves(r, m, s)) yield [move, settled(m, to)]; }
function* moves(r: Laid, m: HoardMap, s: State): Generator<[Move, State]> {
  const open = (d: number) => r.doors[d].by.every((k) => s.at.includes(IN + k)), set = (i: number, to: number, held: number[], him = s.him, made = s.made ?? 0): State => ({ him, made, at: s.at.map((q, n) => (n === i ? to : q)), held });
  for (const way of m.ways) {
    const made = (s.made ?? 0) | (way.makes === undefined ? 0 : 1 << way.makes);
    if (way.from !== s.him || (way.rope !== undefined && !((s.made ?? 0) & (1 << way.rope))) || (way.open !== undefined && !open(way.open)) || (way.needs && !s.held.some((i) => r.things[i].kind === way.needs)) || (way.also && !s.held.some((i) => r.things[i].kind === way.also) && !(way.unless !== undefined && s.at.includes(IN + way.unless)))) continue;
    if (way.vine && s.held.length > 1) { const [old, ...rest] = s.held, low = m.places[way.to].floor > m.places[way.from].floor ? way.to : way.from; yield [{ do: 'go', way }, set(old, low === way.to ? falls(r, m, s, old, low) : low /* (on his way up it falls from no height: it lies there) */, rest, way.to, made)]; } else yield [{ do: 'go', way }, { ...s, him: way.to, made, at: way.sweeps !== undefined && !s.at.includes(IN + way.sweeps) ? s.at.map((q) => (q === way.from ? way.to : q)) : s.at }];
  }
  for (let i = 0; i < r.things.length; i++) {
    if (s.at[i] === s.him && s.held.length < 2) yield [{ do: 'take', thing: i }, set(i, HAND, [...s.held, i])];
    // (a tap puts down what he took last, never the other)
    if (s.held.at(-1) === i) yield [{ do: 'put', thing: i }, set(i, m.places[s.him].sheds === undefined ? s.him : falls(r, m, s, i, m.places[s.him].sheds!), s.held.filter((q) => q !== i))];
    for (let k = 0; k < r.shapes.length; k++) {
      if (placeOf(m, r.shapes[k].x, r.shapes[k].floor) !== s.him) continue;
      if (s.at[i] === HAND && r.shapes[k].kind === r.things[i].kind && !s.at.includes(IN + k)) yield [{ do: 'fit', thing: i, shape: k }, set(i, IN + k, s.held.filter((q) => q !== i))];
      if (s.at[i] === IN + k && s.held.length < 2) yield [{ do: 'out', thing: i, shape: k }, set(i, HAND, [...s.held, i])];
    }
  }
}
/** the shortest way to the end from here, in moves; null: there is none */
export function wayOut(r: Laid, m: HoardMap, from: State): Move[] | null {
  const seen = new Map<string, { back: string; move: Move } | null>([[keyOf(from), null]]);
  let now = [from];
  while (now.length) {
    const next: State[] = [];
    for (const s of now) {
      if (s.him === m.end) { const out: Move[] = []; for (let k = keyOf(s), q = seen.get(k); q; q = seen.get(q.back)) out.unshift(q.move); return out; }
      for (const [move, to] of movesFrom(r, m, s)) { const k = keyOf(to); if (!seen.has(k)) { seen.set(k, { back: keyOf(s), move }); next.push(to); } }
    }
    now = next;
  }
  return null;
}
/** every state he can bring about, and those from which there is no way to the end */
export function deadEnds(r: Laid, m: HoardMap, from: State): { all: number; dead: State[]; states: State[] } {
  const seen = new Map([[keyOf(from), from]]), back = new Map<string, string[]>(), todo = [from];
  while (todo.length) { const s = todo.pop()!; for (const [, to] of movesFrom(r, m, s)) { const k = keyOf(to), b = back.get(k); if (b) b.push(keyOf(s)); else back.set(k, [keyOf(s)]); if (!seen.has(k)) { seen.set(k, to); todo.push(to); } } }
  const good = new Set([...seen].filter(([, s]) => s.him === m.end).map(([k]) => k)), list = [...good];
  while (list.length) for (const k of back.get(list.pop()!) ?? []) if (!good.has(k)) { good.add(k); list.push(k); }
  return { all: seen.size, states: [...seen.values()], dead: [...seen].filter(([k]) => !good.has(k)).map(([, s]) => s) };
}
/** what must go home so that there is a way again: one thing, else two, else all that is not in his hands */
export function comesHome(r: Laid, m: HoardMap, s: State, home: readonly number[]): number[] {
  if (wayOut(r, m, s)) return [];
  const loose = s.at.map((q, i) => [q, i]).filter(([q]) => q !== HAND).map(([, i]) => i), sent = (list: number[]): State => ({ ...s, at: s.at.map((q, i) => (list.includes(i) ? home[i] : q)) });
  for (const i of loose) if (wayOut(r, m, sent([i]))) return [i];
  for (const i of loose) for (const k of loose) if (i < k && wayOut(r, m, sent([i, k]))) return [i, k];
  return loose;
}
