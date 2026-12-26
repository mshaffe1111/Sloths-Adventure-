// DIRECT-49: the beats stills49.mjs stands him at, from the level file itself (both settings: argv[2])
import { LEVEL_49, START, ringY, doorsOf, DOOR, TURN_SAY, exitX } from '../../../../src/game/direct/level49.ts';
const s = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const L = LEVEL_49.layouts[0][s], d = doorsOf();
const all = (k: string) => L.beats.flatMap((b) => ((b as Record<string, unknown>)[k] as Array<Record<string, number>>) ?? []);
const fr = all('patience')[0], fr2 = all('patience')[1], band = all('roots')[0], gust = all('gusts')[0], look = all('looks')[0], her = L.spire!.herLedge!;
const crumbles = L.beats.flatMap((b) => b.floors ?? []).filter((f) => f.crumble);
const R = 'ArrowRight', U = 'ArrowUp';
console.log(JSON.stringify([
  { name: '00-foot-out-of-the-mist', x: L.spawn.x, y: ringY(0), wait: 2.5, tap: true },
  { name: '01-the-turn', x: TURN_SAY - 150, y: ringY(0), moves: [[R, 1.2]], wait: 2 },
  { name: '02-ring1-frond-gap-and-its-zone', x: fr.x1 - 30, y: ringY(1), wait: 1.5, tap: true },
  { name: '03-ring1-frond-grown', x: fr.x1 - 40, y: ringY(1), wait: 5, tap: true },
  { name: '04-miss-lands-on-the-ring-below', x: fr2.x1 + 200, y: ringY(1) - 10, wait: 2.4, shots: [0.6] },
  { name: '05-ring2-crumbling-ledges', x: crumbles[0].x0 - 140, y: ringY(2), wait: 1.2, tap: true },
  { name: '06-first-door-mouth', x: d[DOOR.first].x, y: ringY(2), wait: 1.2, tap: true },
  { name: '07-through-to-the-far-face', x: d[DOOR.first].x, y: ringY(2), pre: 1, moves: [[U, 0.4]], wait: 4.5, shots: [2] },
  { name: '08-ring3-vine-band', x: band.x0 - 20, y: ringY(3), wait: 1.2 },
  { name: '09-ring4-gust-chimes', x: gust.x0 - 120, y: ringY(4), wait: 4, tap: true },
  { name: '10-ring5-glide-ledge', x: START[5] + 240, y: ringY(5), wait: 1.2 },
  { name: '11-ring6-dead-end', x: d[DOOR.dead].x, y: ringY(6), pre: 1, moves: [[U, 0.4]], wait: 3.5, shots: [1.6] },
  { name: '12-look-down', x: look.x0 + 60, y: ringY(6), wait: 14, shots: [1.5, 4, 6, 7, 8, 9, 10, 11, 12] },
  { name: '15-her-ledge-the-feather', x: her.x0 + 60, y: ringY(7), wait: 2.5 },
  { name: '16-her-door', x: exitX() - 140, y: ringY(7), wait: 1.5 },
]));
