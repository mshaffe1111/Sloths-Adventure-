// DIRECT-49: the beats a still is taken at (pagebot49.mjs PB_BEATS), from the level file itself: the foot, the turn line, each ring's
// first move, the first door's mouth and far mouth, the dead end, the look down, her ledge, her door
import { LEVEL_49, START, ringY, doorsOf, DOOR, MOVES, TURN_SAY, exitX } from '../../../../src/game/direct/level49.ts';
const s = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
const L = LEVEL_49.layouts[0][s], d = doorsOf();
const all = (k: string) => L.beats.flatMap((b) => ((b as Record<string, unknown>)[k] as Array<Record<string, number>>) ?? []);
const look = all('looks')[0], her = L.spire!.herLedge!;
const crumbles = L.beats.flatMap((b) => b.floors ?? []).filter((f) => f.crumble);
const beats = [
  { name: '00-foot', x: L.spawn.x + 40, y: ringY(0) },
  { name: '01-turn-line', x: TURN_SAY, y: ringY(0) },
  { name: '02-ring1-frond', x: all('patience')[0].x0, y: ringY(1) },
  { name: '03-ring2-crumble', x: crumbles[0].x0 - 60, y: ringY(2) },
  { name: '04-door-line', x: d[DOOR.first].x - MOVES.door1.say, y: ringY(2) },
  { name: '05-door-mouth', x: d[DOOR.first].x - 20, y: ringY(2) },
  { name: '06-far-face', x: d[DOOR.first].to! + 40, y: ringY(2) },
  { name: '07-ring3-band', x: all('roots')[0].x0 - 40, y: ringY(3) },
  { name: '08-ring4-gust', x: all('gusts')[0].x0 - 60, y: ringY(4) },
  { name: '09-ring5-glide', x: START[5] + MOVES.glide.at[0].at - 60, y: ringY(5) },
  { name: '10-ring6-dead-end', x: d[DOOR.dead].x - 20, y: ringY(6) },
  { name: '11-ring6-door', x: d[DOOR.last].x - 20, y: ringY(6) },
  { name: '12-look-down', x: look.x0 + 20, y: ringY(6) },
  { name: '13-her-ledge', x: her.x0 + 40, y: ringY(7) },
  { name: '14-her-door', x: exitX() - 80, y: ringY(7) },
];
console.log(JSON.stringify(beats));
