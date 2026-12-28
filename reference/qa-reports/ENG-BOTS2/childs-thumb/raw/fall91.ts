/** 9-1: the child who falls out of the world (ENG-BOTS2): seed 11 of the child's hand, everything 0.4 s late.  npx tsx tools/inspect/fall91.ts */
import '../../src/game/headlessDom.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { PEPPER as T, pepperLayout } from '../../src/game/direct/stickHarness.ts';
import { childPepper } from '../difficulty/pepperHand.ts';
const proto = RealPlay.prototype as unknown as { frame(p: Pad): void }, frame = proto.frame, line: Pad[] = [], ring: string[] = []; let t = 0, after = 0, done = false;
proto.frame = function (this: RealPlay, pad: Pad) { line.push(pad); const out = line.length > 12 ? line.shift()! : {}, x0 = this.p.x, y0 = this.p.y; frame.call(this, out); t += 1 / 30; if (done) return; const p = this.p, k = (this.e.pieces as any).find((q: any) => q.kind === 'stick'); ring.push(`${t.toFixed(2)} x ${p.x.toFixed(1)} up ${(T.y - p.y).toFixed(1)} vx ${p.vx.toFixed(0)} vy ${p.vy.toFixed(0)} ${p.grounded ? 'g' : '-'} ${k.run.on ? 'on' : 'off'} left ${k.run.left} pull ${k.run.pull} ${out.right ? 'R' : ''}${out.left ? 'L' : ''}${out.down ? 'D' : ''} ${k.log.at(-1)?.what}${Math.round(k.log.at(-1)?.x)}`); void x0; void y0; if (T.y - p.y < -300) { done = true; const i = ring.findIndex((_, j) => j > ring.length - 75); console.log(ring.slice(i).filter((_, j) => j % 2 === 0).join('\n')); } void after; };
const q = childPepper('normal', 11, 'child', 200); proto.frame = frame; console.log(q.won, q.x);
const b = (pepperLayout('normal') as any).beats[0]; console.log('floors near:', b.floors.filter((f: any) => f.x1 > 10400 && f.x0 < 11200).map((f: any) => JSON.stringify({ ...f, up: T.y - f.y })).join('\n'));
