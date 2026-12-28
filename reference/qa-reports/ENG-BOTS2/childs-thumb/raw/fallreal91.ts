/** 9-1: the same fall with the game's own loseLife (the harness stubs it out): is he set back, and after how long? (ENG-BOTS2) */
import '../../src/game/headlessDom.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { PEPPER as T } from '../../src/game/direct/stickHarness.ts';
import { childPepper } from '../difficulty/pepperHand.ts';
const proto = RealPlay.prototype as unknown as { frame(p: Pad): void }, frame = proto.frame, line: Pad[] = []; let t = 0, inside = 0, back = 0, was = 0, low = 0;
proto.frame = function (this: RealPlay, pad: Pad) { const e = this.e as any; if (t === 0) { delete e.loseLife; console.log('level height', e.currentStage.config.levelHeight, 'ground at', T.y, 'lives', this.p.hp, e.lives); } line.push(pad); const out = line.length > 12 ? line.shift()! : {}; frame.call(this, out); t += 1 / 30; const up = T.y - this.p.y; if (!inside && this.p.x > 10590 && this.p.x < 10660 && up < 500 && up > 200 && was > up) { inside = t; console.log(`${t.toFixed(2)} s: in the rock, x ${Math.round(this.p.x)} up ${Math.round(up)}`); } if (inside && !back) { low = Math.min(low, up); if (up > was + 50) { back = t; console.log(`${t.toFixed(2)} s: set back to x ${Math.round(this.p.x)} up ${Math.round(up)}, ${(back - inside).toFixed(1)} s later, lowest ${Math.round(low)}; hearts ${this.p.hp} lives ${e.lives}`); } } was = up; };
const q = childPepper('normal', 11, 'child', 240); console.log('through', q.won, 'after', q.t);
