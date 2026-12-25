/**
 * 7-1 WHOLE, FROM THE START TO THE DOOR, PLAYED BY A HUMAN HAND (DIRECT-64): the shared hand's three (hand.ts HANDS) on the real engine, over direct/level71.ts. The ways through beats
 * 1 to 9 are ENG-STEPFOOT's (openDoorHand.ts, crackHand.ts), here in one road; J, K and the end are mine. It knows the rule: it says how long the road is, where a hand is too late
 * and how often, never whether a child understands it.
 *   npx tsx tools/difficulty/road71Hand.ts [--n 20] [--setting normal|easy]
 */
import { pathToFileURL } from 'node:url';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { SEVEN } from '../../src/game/direct/openDoorHarness.ts';
import { EIGHT, NINE } from '../../src/game/direct/crackHarness.ts';
import { BACK_71, build71, KEEP_71, LEVEL71_TOY, LONG_71, LOOSE_71, STARTS_71, WALL_71, WIDE_71, Y71 } from '../../src/game/direct/level71.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import type { GreatDoorPiece } from '../../src/game/pieces/greatDoorPiece.ts';
import type { Platform } from '../../src/game/types.ts';
import { floorAt } from './crackHand.ts';
import { Runner, type SeenSeven } from './openDoorHand.ts';
import { HANDS, type Who } from './hand.ts';

export function road71(setting: Setting): SeenSeven {
  const sim = chairToy(LEVEL71_TOY, build71, setting), of = (k: string) => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k);
  return { sim, face: of('face') as unknown as FacePiece, crack: of('crack') as unknown as CrackPiece, door: of('greatDoor') as unknown as GreatDoorPiece };
}
/** the faces' rows, as the level lays them */
export const FACES = { two: 0, five: 1, far: 2, near: 3, seven: 4, long: 5, eight: 6, keep: 7, back: 8, A: 9, B: 10 } as const;
export interface Road { done: boolean; at: string; seconds: number; hurt: number; /** s each beat took */ beats: Record<string, number>; /** s to spare at each gate he asked with his foot */ spare: Record<string, number>; /** tries lost at J */ lost: number; /** falls on R */ fell: number }

export function playRoad(setting: Setting, who: Who, seed: number, eye?: (s: SeenSeven) => void, /** he has played it before: in beat 8 straight to the tile */ knows = false, /** he runs past Q, and meets its gate shut */ forgets = false): Road {
  const s = road71(setting), h = new Runner(s, HANDS[who].late, seed, eye && (() => eye(s))), { sim } = s, T = SEVEN, G = Y71.ground, TOP = Y71.top, beats: Record<string, number> = {}, spare: Record<string, number> = {}, t0 = sim.t;
  let last = t0, lost = 0, fell = 0;
  const end = (at: string, done = false): Road => ({ done, at: `${at} (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`, seconds: sim.t - t0, hurt: h.hurt, beats, spare, lost, fell });
  const beat = (n: string) => { beats[n] = sim.t - last; last = sim.t; };
  const block = (x: number) => sim.platforms.find((q) => Math.abs(q.x + q.width / 2 - x) < 2 && q.y === G - T.up)!;
  /** at a gate: through it if it is open or opens; false: it had shut */
  const through = (row: number, name: string, gate: number, to: number): boolean => {
    const run = s.face.runs[row], l = s.face.rows[row];
    if (!h.run(gate - 60)) return false;
    const came = sim.t;
    if (!h.wait(3, () => run.up >= 94)) { spare[name] = -1; return false; }
    spare[name] = (run.phase === 'move' ? l.gate!.rest + 0.9 : run.phase === 'rest' ? l.gate!.rest - run.t + 0.9 : 0.9 - run.t) + sim.t - came;
    return h.run(to, 3);
  };
  // 1
  if (!h.run(T.one.toe)) return end('the doorstep');
  h.see(); h.run(T.one.petal);
  if (!h.wait(8, () => s.door.runs[0].phase === 'awake')) return end('the first door');
  h.see();
  if (!h.run(T.one.door + 190)) return end('its mouth');
  beat('1');
  // 2
  if (!h.hop(block(T.two.face))) return end('the face on its block');
  h.wait(h.rnd() * h.late);
  if (!through(FACES.two, '2', T.two.gate, T.two.gate + 90)) return end('gate 2');
  beat('2');
  // 3, 4
  h.run((T.three.crack[0] + T.three.crack[1]) / 2); h.wait(h.rnd() * h.late);
  if (!h.run(T.three.crack[1] + 60)) return end('the crack');
  beat('3');
  if (!h.run((T.four.tiles[2] + T.four.tiles[3]) / 2)) return end('the shaft');
  h.see();
  if (!h.run(T.four.tiles[4] + 60) || sim.p.y > G + 2) return end('the shaft, its far side');
  beat('4');
  // 4b: the first as it comes, a hop to each of the others; a rest on the plain one
  const V = WIDE_71, tile4 = V.tiles.map(([a, b, u]) => floorAt(sim, Y71.cut + (a + b) / 2, G - u));
  h.run(Y71.cut + V.thin - 20); h.see();
  if (!h.climb([tile4[0], tile4[1], floorAt(sim, Y71.cut + 480, G - 40)], 12)) return end('the wider shaft');
  h.see();
  if (!h.climb([floorAt(sim, Y71.cut + 480, G - 40), tile4[2]], 6) || !h.run(Y71.cut + V.end + 60, 5) || sim.p.y > G + 2) return end('the wider shaft, its far side');
  beat('4b');
  // 5, 6, 7
  const IN = Y71.in;
  h.run(IN + T.five.face); h.wait(h.rnd() * h.late);
  if (!through(FACES.five, '5', IN + T.five.gate, IN + T.five.gate + 90)) return end('gate 5');
  beat('5');
  if (!h.hop(block(IN + T.six.near))) return end('the near gate\'s face');
  h.wait(h.rnd() * h.late);
  if (!h.hop(block(IN + T.six.far))) return end('the far gate\'s face');
  h.wait(h.rnd() * h.late);
  if (!through(FACES.near, '6 near', IN + T.six.nearGate, IN + T.six.nearGate + 70)) return end('gate 6, the near one');
  if (!through(FACES.far, '6 far', IN + T.six.farGate, IN + T.six.farGate + 60)) return end('gate 6, the far one');
  beat('6');
  if (!h.run(IN + T.seven.gate - 60) || !h.wait(10, () => s.face.runs[FACES.seven].phase === 'rest') || !h.run(Y71.wall + 60)) return end('gate 7');
  beat('7');
  // W: up it, a rest on the plain one, and off its far side
  const C = WALL_71, up7 = C.up.map(([x0, x1], k) => floorAt(sim, Y71.wall + (x0 + x1) / 2, G - C.step * (k + 1))), topW = floorAt(sim, Y71.wall + 760, G - C.step * 6);
  h.walk(Y71.wall + C.home, 12, 10); h.see();
  if (!h.climb([floorAt(sim, Y71.wall + 60, G), ...up7.slice(0, 3)], 14)) return end('the wall, its first half');
  h.see();
  if (!h.climb([...up7.slice(2), topW], 14)) return end('the wall, its second half');
  beat('W');
  // J: he drops off it on to a face; too late, he sees it shut, goes back and asks again
  h.run(Y71.j + LONG_71.face - 20);
  const again = (row: number, name: string, face: number, go: () => boolean): boolean => {
    for (let n = 0; ; n++) {
      if (n) h.run(face + 40, 14); h.walk(n ? face + 36 : face, n ? 8 : 30, 12); if (n) h.wait(h.rnd() * h.late); else h.see(); // (the first time he did not know it was there)
      if (go()) return true;
      lost++;
      if (n > 8) return false;
      h.see(); h.wait(8, () => s.face.runs[row].phase === 'shut');
      void name;
    }
  };
  if (!again(FACES.long, 'J', Y71.j + LONG_71.face, () => through(FACES.long, 'J', Y71.j + LONG_71.gate, Y71.j + LONG_71.gate + 80))) return end('the long run, nine times too late');
  beat('J');
  // 8, by the tile (the first try, too late, is played as it is meant)
  const E = EIGHT, X8 = Y71.eight, up = (k: number) => G - E.step * k, row = [floorAt(sim, X8 + 20, G), ...E.ledges.slice(0, 6).map((x, k) => floorAt(sim, X8 + x + 10, up(k + 1))), floorAt(sim, X8 + E.way.x0 + 10, up(7))];
  const r8 = s.face.runs[FACES.eight];
  h.run(X8 + 60); // (over the low stone after J's gate)
  if (!knows) {
  h.walk(X8 + E.face, 40, 20);
  for (let k = 0; k < 40 && r8.phase === 'shut'; k++) h.frame({});
  if (!h.climb(row)) return end('the seven ledges');
  h.walk(X8 + E.gate - 44, 12, 6); h.wait(8, () => r8.phase === 'shut'); h.see();
  beat('8, too late');
  h.down(row[3].y - 4, 'left');
  } else h.walk(X8 + 300, 40, 20);
  if (!h.climb(row.slice(0, 4))) return end('up to the tile');
  const near = (x: number, y: number) => sim.platforms.find((q) => q.type === 'fragile' && Math.abs(q.y - y) < 2 && x >= q.x && x <= q.x + q.width)!;
  const back = (tile: Platform, to: number) => { for (let k = 0; k < 90 && h.on() !== tile.id; k++) h.frame({ right: true }); h.wait(h.rnd() * h.late); return h.walk(to, 10, 4); };
  h.see(); back(near(X8 + E.tile.x0 + 30, G - E.tile.up), row[3].x + 70);
  if (!h.wait(8, () => r8.phase === 'rest')) return end('the tile over the face');
  h.see();
  if (!h.climb(row) || !h.walk(X8 + E.gate + 70, 20, 10)) return end('gate 8');
  beat('8');
  // R: he runs, and jumps where the road ends; no rest; who falls goes back by the gully
  const Z = LOOSE_71, F = Y71.loose, Q = KEEP_71, QX = Y71.keep, start = floorAt(sim, F + 100, TOP);
  h.run(F - 60); // (over the low stone after 8's gate)
  const flow = (to: number): boolean => {
    let slow = -1;
    for (const until = sim.t + 10; sim.t < until && sim.p.y < TOP + 40; ) {
      if (sim.p.grounded && sim.p.x >= to) return true;
      const ends = !sim.platforms.some((q) => !q.broken && Math.abs(q.y - TOP) < 4 && q.x <= sim.p.x + 34 && q.x + q.width >= sim.p.x + 34), pad: { right: boolean; jump?: boolean; press?: boolean } = { right: true };
      if (sim.p.grounded) { if (ends) { if (slow < 0) slow = h.rnd() * h.late * 0.15; slow -= 1 / 30; if (slow < 0) pad.press = pad.jump = true; } else slow = -1; } else pad.jump = sim.p.vy < -200;
      h.frame(pad);
    }
    return false;
  };
  for (let n = 0; !flow(F + Z.on + 20); n++) {
    fell++;
    if (n > 5) return end('the loose road');
    h.walk(F + 45, 12, 12); h.climb([floorAt(sim, F + 45, TOP + Z.deep), floorAt(sim, F + 45, TOP + Z.up), start], 10); h.walk(F + Z.flag, 30, 5);
  }
  beat('R');
  // Q: across the face, its light goes up over his head; back, up on the shelf, on to the tile and BACK
  h.run(QX + 20); h.see();
  if (!forgets) {
    h.wait(0.6); h.walk(QX + Q.step[0] - 20, 12, 6);
    if (!h.climb([floorAt(sim, QX - 350, TOP), floorAt(sim, QX - 280, TOP - Q.step[2]), floorAt(sim, QX - 170, TOP - Q.shelf[2])], 10)) return end('the shelf over the face');
    if (!back(near(QX - 60, TOP - Q.shelf[2]), QX - 150) || !h.wait(8, () => s.face.runs[FACES.keep].phase === 'rest')) return end('Q, the tile and back');
    h.see();
    h.down(TOP - 4 - 24, 'right');
  }
  beat('Q');
  // K: on it, and back
  h.walk(Y71.k + BACK_71.home, 12, 20); h.see();
  h.walk(Y71.k + BACK_71.tile[0] - 30, 8, 10);
  if (!back(near(Y71.k + BACK_71.tile[0] + 30, TOP), Y71.k + BACK_71.tile[0] - 30) || !h.wait(8, () => s.face.runs[FACES.back].phase === 'rest')) return end('K, on it and back');
  h.see();
  if (!h.hop(floorAt(sim, Y71.k + BACK_71.tile[1] + 20, TOP))) return end('K, over the hole');
  beat('K');
  // 9: ON, BACK, BACK, ON
  const N = NINE, X = (x: number) => Y71.room + x, at = (x: number, u: number) => floorAt(sim, X(x), TOP - u), S = at(100, 0), D = at(310, N.mid), R = at(490, N.mid), W = at(60, N.high), T1 = near(X(230), TOP - 125), T2 = near(X(400), TOP - N.mid), T3 = near(X(230), TOP - 375), T4 = near(X(550), TOP - N.mid);
  h.walk(X(230), 14, 30);
  if (!h.climb([S, T1, D], 20)) return end('T1');
  h.see();
  if (!back(T2, X(308)) || !h.wait(8, () => s.face.runs[FACES.A].phase === 'rest')) return end('T2 and back');
  h.see();
  if (!h.hop(R)) return end('through A');
  h.see();
  if (!back(T4, X(486)) || !h.wait(8, () => s.face.runs[FACES.B].phase === 'rest')) return end('T4 and back');
  h.see();
  if (!h.hop(D)) return end('back over the hole');
  h.see();
  if (!h.climb([D, T3, W], 20)) return end('T3');
  if (!h.walk(X(20), 20, 8)) return end('out through B');
  beat('9');
  if (!h.run(QX + Q.last[1] + 40, 20)) return end('back to the one he left');
  if (s.face.runs[FACES.keep].up < 94) {
    h.see(); for (let k = 0; k < 60 && h.on() !== near(QX + 60, Y71.last).id; k++) h.frame({ left: true });
    h.wait(h.rnd() * h.late); h.walk(QX + Q.last[1] + 40, 10, 4);
    if (!h.wait(8, () => s.face.runs[FACES.keep].phase === 'rest')) return end('the last tile, and back');
    if (!h.hop(floorAt(sim, QX - 100, Y71.last))) return end('under the last gate');
  }
  if (!h.run(Y71.door + 40, 30)) return end('the quiet end');
  beat('10');
  return end('out', true);
}

/** J alone, the first time, as playRoad comes to it: off the top of the wall on to a face he had not seen, and on. Through, or before a gate that has shut. `late` s more on the face than his hand
 *  takes (ENG-BOTS2's count, 12-24: with 1.5 s of rest one frame more decided it for a sure hand) */
export function longRun(setting: Setting, who: Who, seed: number, late = 0): boolean {
  const s = road71(setting), h = new Runner(s, HANDS[who].late, seed), run = s.face.runs[FACES.long], gate = Y71.j + LONG_71.gate, from = STARTS_71.J;
  s.sim.stand(from.x, from.floor);
  h.run(Y71.j + LONG_71.face - 20); h.walk(Y71.j + LONG_71.face, 30, 12); h.see(); h.wait(late);
  return h.run(gate - 60) && h.wait(3, () => run.up >= 94) && h.run(gate + 80, 3);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; }, n = Number(arg('--n') ?? 20), mid = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
  for (const setting of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Setting[]) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: n }, (_, k) => playRoad(setting, who, k + 1, undefined, process.argv.includes('--knows'), process.argv.includes('--forgets'))), ok = all.filter((q) => q.done), no: Record<string, number> = {};
    for (const q of all) if (!q.done) { const w = q.at; no[w] = (no[w] ?? 0) + 1; }
    const J = all.map((q) => q.spare.J).filter((x) => x !== undefined);
    console.log(`${setting}, a ${who} hand, ${n} plays: ${ok.length} to the door${ok.length ? `, ${mid(ok.map((q) => q.seconds)).toFixed(0)} s (${Math.min(...ok.map((q) => q.seconds)).toFixed(0)} the quickest); by beat ${Object.entries(ok[0].beats).map(([k, v]) => `${k}: ${v.toFixed(0)}`).join(', ')}` : ''}; J missed ${all.reduce((m, q) => m + q.lost, 0)} times, its last try to spare ${Math.min(...J).toFixed(1)} to ${Math.max(...J).toFixed(1)}; R fell ${all.reduce((m, q) => m + q.fell, 0)}; hurt ${all.reduce((m, q) => m + q.hurt, 0)}${Object.keys(no).length ? `; the others end at ${JSON.stringify(no)}` : ''}`);
  }
}
