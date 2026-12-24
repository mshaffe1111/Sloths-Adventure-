/**
 * THE FLOOR THAT BREAKS on a toy row (ENG-W6BASKET; plankWalk.ts): `?fixture=planks` (or after a #), in a DEV build and in Matt's test-link build; the
 * shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts). The place is 6-1's own (DIRECT-61's WALK): a ledge, he drops onto
 * 740 px of old planks high over clear water, a gate that hangs to the water shuts the far side, and the way on is down and under it. Then
 * A HUNG BOARD (`hung: 'board'`): three of them, stepped up over the far bank, and a short plank walk between them with nothing beside it; last, over gray, the shortest: two planks between two old posts.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const PLANK_TOY = '6-84';
export const PLANK_WORDS = { name: 'Old Boards', description: 'They creak. That is bad.' } as const;
const SEA = 1300, BED = SEA + 300;
export const plankRow = () => { const x0 = 760, x1 = x0 + 740; return { x0, x1, y: SEA - 485, ledge: SEA - 712, gate: { x0: x1, x1: x1 + 300, top: SEA - 980, foot: SEA - 70 }, sea: SEA, far: x1 + 900, pond: [x1 + 2700, x1 + 3110] as const, width: x1 + 3900 }; };
export function plankToyLayout(_setting: Setting): DirectLayout {
  const T = plankRow(), ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y });
  return {
    width: T.width, height: 1800, spawn: { x: 170, floor: T.ledge }, exit: { x: T.width - 340, floor: SEA - 40 },
    beats: [{
      name: 'A the floor breaks', x0: 0, x1: T.far, flags: [{ x: 420, floor: T.ledge }],
      floors: [ground(0, T.x0, T.ledge), { x0: T.x0, x1: T.x1, y: T.y, thin: 24, style: 'moss_stone', crumble: true, planks: true }, { x0: T.gate.x0, x1: T.gate.x1, y: T.gate.top, thin: T.gate.foot - T.gate.top }, ground(T.x0, T.far, BED), ground(T.x0, T.x0 + 64, SEA + 28)],
      water: [{ kind: 'clear', x0: T.x0, x1: T.far, y: SEA, bed: BED, fish: 6 }],
    }, {
      name: 'B the hung boards', x0: T.far, x1: T.width, flags: [{ x: T.far + 170, floor: SEA - 40 }],
      water: [{ kind: 'gray', x0: T.pond[0], x1: T.pond[1], y: SEA, bed: SEA + 260 }],
      floors: [ground(T.far, T.pond[0], SEA - 40), ground(T.pond[1], T.width, SEA - 40), { x0: T.pond[0] + 160, x1: T.pond[0] + 250, y: SEA - 24, thin: 24, style: 'moss_stone', crumble: true, planks: true }, ...([[420, 160, 150], [680, 230, 270], [1420, 320, 270]] as const).map(([x, w, up]): Floor => ({ x0: T.far + x, x1: T.far + x + w, y: SEA - 40 - up, thin: 24, style: 'moss_stone', hung: 'board' })),
        { x0: T.far + 1010, x1: T.far + 1310, y: SEA - 40 - 270, thin: 24, style: 'moss_stone', crumble: true, planks: true }],
    }],
  };
}
