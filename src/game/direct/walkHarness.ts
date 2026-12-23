/**
 * THE SLEEPWALK, GRAY (8-1's walk before the level: reference/design/v2/w8-1-plan.md; sleepWalk.ts, pieces/sleepPiece.ts): `window.__play('1-94')` or
 * `?fixture=walk`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. By its number he has his leaf.
 *
 *   THE TALL TREE   the crux of 8-1, first because it can fail: a bloom on the limb, and a road that winds up round the tree, four storeys of 320 by
 *                   110, five holes; all of it in an upright picture. A miss sets him on the soft branch under it, two low steps from the bloom
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const WALK_TOY = '1-94';
const F = 1000;
export const TREE = { width: 1500, height: 1500, spawn: 200, bloom: 570, edge: 620, x0: 640, x1: 960, rise: 110, soft: 150, step: 75, far: 1130, top: [380, 640], exit: 520, hole: 60 } as const;
const T = TREE;
const solid = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
/** the same row in World 8's own paint, under two skies: `?fixture=skies`, for measuring them on a slow phone and looking at them */
export const SKIES_TOY = '8-94';
export const skiesToyLayout = (s: Setting): DirectLayout => { const { gray: _g, ...L } = walkToyLayout(s); return { ...L, skies: ['w8sunset', 'w8night'] }; };
export function walkToyLayout(_s: Setting): DirectLayout {
  const at = (k: number) => F - k * T.rise, w = T.hole;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: at(3) }, gray: 'night', endsSelf: true,
    beats: [{
      name: 'the tall tree', x0: 0, x1: T.width,
      floors: [solid(0, T.edge, F), solid(T.edge, T.edge + T.step, F + T.step), solid(T.edge + T.step, T.far, F + T.soft), solid(T.far, T.width, F - 60), { x0: T.top[0], x1: T.top[1], y: at(3), thin: 26, style: 'moss_stone' }],
      nightBlooms: [{
        x: T.bloom, floor: F, gap: [T.edge, T.far], light: { x: T.top[1] - 24, y: at(3) - 70 },
        walk: {
          soft: F + T.soft, waits: 1, stays: true, closing: [['Dot', 'Have you been standing here long?'], ['Pokey', 'I walked.']], round: { x: 800, w: 150, top: at(3) - 190 }, talk: { x: 1030, y: at(2) + 8 },
          storeys: [
            { x0: T.bloom + 30, x1: T.x1, y: F, holes: [{ x: 800, w }] },
            { x0: T.x1, x1: T.x0, y: at(1), holes: [{ x: 800, w }] },
            { x0: T.x0, x1: T.x1, y: at(2), holes: [{ x: 712, w }, { x: 890, w }] },
            { x0: T.x1, x1: T.top[1] - 60, y: at(3), holes: [{ x: 790, w }] },
          ],
        },
      }],
    }],
  };
}

/**
 * THE FIRST SLEEP AND THE FIRST LETTING GO (8-1's beats 1 to 3; w8-1-plan.md), gray: `?fixture=first`, and in World 8's paint `?fixture=firstsky`. What it is to
 * find out: a level opens with nobody's thumb on the glass. He hangs on a flower that bends out over the drop; his hands open, the lights are under him, and he is over.
 * Was that a film, or has he learned it? At the second flower he runs out over the drop himself, hangs there for as long as a thumb is down, and it is the
 * child's thumb that has to let go (the lead, 3:14 PM: a choice he makes, seen as brave). Three holes on the way ask it again.
 */
export const FIRST_TOY = '1-93', FIRST_SKIES_TOY = '8-93';
export const FIRST = { width: 4700, height: 1700, floor: F, spawn: 626, one: 640, edge1: 660, far1: 1560, two: 2560, edge2: 2580, far2: 3980, soft: 250, step: 75, exit: 4420, holes: [[3190, 50], [3440, 60], [3690, 70]] } as const;
const K = FIRST;
/** the way down under a road: three steps back up on his side, then the soft floor */
const under = (x0: number, x1: number): Floor[] => [1, 2, 3].map((k) => solid(x0 + (k - 1) * K.step, k < 3 ? x0 + k * K.step : x1, F + Math.round((K.soft * k) / 3)));
export function firstToyLayout(_s: Setting): DirectLayout {
  return {
    width: K.width, height: K.height, spawn: { x: K.spawn, floor: F }, exit: { x: K.exit, floor: F }, gray: 'night',
    beats: [
      {
        name: '1 it happens to him', x0: 0, x1: K.far1, floors: [solid(0, K.edge1, F), ...under(K.edge1, K.far1)],
        nightBlooms: [{ x: K.one, floor: F, grip: true, opens: true, after: 2.5, gap: [K.edge1, K.far1], light: { x: K.far1 + 22, y: F - 96 }, walk: { soft: F + K.soft, storeys: [{ x0: K.one + 56, x1: K.far1 + 60, y: F }] } }],
      },
      {
        name: '2 as he always has', x0: K.far1, x1: K.two - 200,
        floors: [solid(K.far1, K.edge2, F), { x0: 1840, x1: 2000, y: F - 90, thin: 26, style: 'moss_stone' }, { x0: 2090, x1: 2250, y: F - 170, thin: 26, style: 'moss_stone' }],
        // (no petals: they would give the toy's door a count, and it is not what it asks)
      },
      {
        name: '3 he lets go himself', x0: K.two - 200, x1: K.width, floors: [...under(K.edge2, K.far2), solid(K.far2, K.width, F)],
        nightBlooms: [{
          x: K.two, floor: F, grip: true, gap: [K.edge2, K.far2], light: { x: K.far2 + 22, y: F - 96 }, fell: ["They only sit on you when you're still.", "You're the only person I know who can walk and be still."],
          walk: { soft: F + K.soft, waits: 1, storeys: [{ x0: K.two + 56, x1: K.far2 + 60, y: F, holes: K.holes.map(([x, w]) => ({ x, w })) }] },
        }],
      },
    ],
  };
}
export const firstSkiesToyLayout = (s: Setting): DirectLayout => { const { gray: _g, ...L } = firstToyLayout(s); return { ...L, skies: ['w8sunset', 'w8night'] }; };

/**
 * DOT'S ROUND (8-1's beat 5), gray: `?fixture=round`, and in World 8's paint `?fixture=roundsky`. One gap and one flower. She is out already as he comes, finds him half way over and wakes
 * him (dotRound.ts); from then on it is a question of WHEN: he must let go as she leaves. No word says so. What it is to find out: does he see it.
 */
export const ROUND_TOY = '1-92', ROUND_SKIES_TOY = '8-92';
export const ROUND_ROW = { width: 2700, height: 1700, floor: F, spawn: 300, bloom: 880, edge: 900, far: 1750, exit: 2300, perch: [760, 850], up: 132 } as const;
const Q = ROUND_ROW;
export function roundToyLayout(_s: Setting): DirectLayout {
  return {
    width: Q.width, height: Q.height, spawn: { x: Q.spawn, floor: F }, exit: { x: Q.exit, floor: F }, gray: 'night',
    beats: [{
      name: "Dot's round", x0: 0, x1: Q.width, floors: [solid(0, Q.edge, F), ...under(Q.edge, Q.far), solid(Q.far, Q.width, F), { x0: Q.perch[0], x1: Q.perch[1], y: F - Q.up, thin: 20, style: 'moss_stone' }],
      nightBlooms: [{
        x: Q.bloom, floor: F, grip: true, gap: [Q.edge, Q.far], light: { x: Q.far + 22, y: F - 96 },
        friend: { perch: { x: Q.perch[1] - 26, y: F - Q.up - 17 }, out: { x: Q.far + 620, y: F - 190 }, gone: 17, easy: 22, calls: 'Pokey? Pokey, I found a...' },
        walk: { soft: F + K.soft, storeys: [{ x0: Q.bloom + 56, x1: Q.far + 60, y: F }] },
      }],
    }],
  };
}
export const roundSkiesToyLayout = (s: Setting): DirectLayout => { const { gray: _g, ...L } = roundToyLayout(s); return { ...L, skies: ['w8sunset', 'w8night'] }; };

/**
 * THE EVENING: the four sleeps of 8-1 one after another, to be played straight through (`?fixture=evening`, in World 8's paint, and the page of build.py --toy evening): it happens to him, he
 * lets go himself, Dot's round, the tall tree and the end. Between them only floor: the level's own beats 2, 4 and 6 are not here.
 */
export const EVENING_TOY = '8-91';
const E = { gap3: 5000, far3: 5850, tree: 6060, width: 7560 } as const;
export function eveningToyLayout(s: Setting): DirectLayout {
  const first = firstToyLayout(s), round = roundToyLayout(s).beats[0].nightBlooms![0], tree = walkToyLayout(s), t = tree.beats[0], by = E.gap3 - Q.edge, D = E.tree;
  const row = t.nightBlooms![0], walk = row.walk!, on = (x: number) => x + D;
  return {
    width: E.width, height: 1700, spawn: first.spawn, exit: { x: on(T.x1), floor: F }, endsSelf: true, skies: ['w8sunset', 'w8night'],
    beats: [
      first.beats[0],
      { ...first.beats[1] },
      { ...first.beats[2], x1: K.far2, floors: under(K.edge2, K.far2) },
      {
        name: "Dot's round", x0: K.far2, x1: E.far3, floors: [solid(K.far2, E.gap3, F), ...under(E.gap3, E.far3), { x0: Q.perch[0] + by, x1: Q.perch[1] + by, y: F - Q.up, thin: 20, style: 'moss_stone' }],
        nightBlooms: [{
          ...round, x: round.x + by, gap: [E.gap3, E.far3], light: { x: E.far3 + 22, y: F - 96 }, friend: { ...round.friend!, perch: { x: round.friend!.perch.x + by, y: round.friend!.perch.y }, out: { x: round.friend!.out.x + by, y: round.friend!.out.y } },
          walk: { soft: F + K.soft, storeys: [{ x0: E.gap3 + 36, x1: E.far3 + 60, y: F }] },
        }],
      },
      {
        name: 'the tall tree', x0: E.far3, x1: E.width,
        floors: [solid(E.far3, on(T.edge), F), ...t.floors!.slice(1).map((f) => ({ ...f, x0: on(f.x0), x1: f.x1 === T.width ? E.width : on(f.x1) }))],
        nightBlooms: [{
          ...row, x: on(T.edge - 20), grip: true, gap: [on(T.edge), on(T.far)], light: { x: on(row.light!.x), y: row.light!.y },
          walk: { ...walk, round: { ...walk.round!, x: on(walk.round!.x), paint: true }, talk: { x: on(walk.talk!.x), y: walk.talk!.y }, storeys: walk.storeys.map((q, k) => ({ ...q, x0: k ? on(q.x0) : on(T.edge + 36), x1: on(q.x1), holes: q.holes?.map((h) => ({ ...h, x: on(h.x) })) })) },
        }],
      },
    ],
  };
}
