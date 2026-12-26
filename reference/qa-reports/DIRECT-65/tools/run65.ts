import '../../src/game/headlessDom.ts';
import { castRun, CAST_BOTS } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LEVEL_65 } from '../../src/game/direct/level65.ts';
import { BASKET_SKILL } from './basketSkill.ts';
import { BasketPiece } from '../../src/game/pieces/basketPiece.ts';
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
if (process.argv.includes('--noskill')) BASKET_SKILL.on = false;
const id = '6-5', bots = (arg('--bots') ?? 'adult').split(','), seeds = (arg('--seeds') ?? '1').split(',').map(Number), sets = (arg('--set') ?? 'normal').split(',') as Array<'normal' | 'easy'>, trace = process.argv.includes('--trace');

class Halt extends Error {}
let far = 0, farT = 0; const waits: Array<[number, number]> = [];
let looks = 0, lookWas = ''; let sHold = 0, sAll = 0; const stops: Array<[number, number]> = [];
let was = '', maxWait = 0, wait = 0, waitX = 0;
let lastWait = 0;
const cross: string[] = []; let next = 0, caught = 0; const catches: number[] = []; let wasC = false;
const beats = LEVEL_65.layouts[0].normal.beats;
const step = BasketPiece.prototype.step;
BasketPiece.prototype.step = function (dt, host) {
  step.call(this, dt, host);
  const p = host.player, r = this.rows.find((q) => !Number.isNaN(q.clock));
  if (Math.abs(p.vx) < 5 && p.grounded && r && !this.caught) { wait += dt; if (wait > maxWait) { maxWait = wait; waitX = p.x; } } else wait = 0;
  if (wait === 0 && lastWait > 3) waits.push([+lastWait.toFixed(1), Math.round(p.x)]); lastWait = wait;
  if (p.x > far + 4) { far = p.x; farT = host.t; } else if (host.t - farT > (process.env.SPAWN ? 25 : 110)) throw new Halt(`STUCK at x ${Math.round(p.x)} up ${Math.round(1600 - p.y)}, furthest ${Math.round(far)}, t ${host.t.toFixed(0)}`);
  if (process.env.UNTIL && p.x > Number(process.env.UNTIL) && p.grounded) throw new Halt(`REACHED ${process.env.UNTIL} t ${host.t.toFixed(1)}`);
  while (next < beats.length && p.x >= beats[next].x0) { cross.push(`${beats[next].name}@${host.t.toFixed(0)}`); next++; }
  if (this.worn && p.grounded && Math.abs(p.vx) < 14) { sHold += dt; sAll += dt; } else { if (sHold >= 1) stops.push([Math.round(p.x), +sHold.toFixed(1)]); sHold = 0; }
  { const f = r ? r.phase : ''; if (lookWas === 'look' && f === 'free') looks++; lookWas = f; }
  if (this.caught && !wasC) { caught++; catches.push(Math.round(p.x)); } wasC = !!this.caught;
  if (trace) { const now = `${this.worn ? 'in' : 'out'} ${this.caught ? 'CAUGHT' : ''} ${r ? r.phase : ''} ${p.grounded ? 'g' : 'a'}`; if (now !== was) console.log(`${host.t.toFixed(2)} x ${Math.round(p.x)} up ${Math.round(1600 - p.y)} vx ${Math.round(p.vx)} ${now}`); was = now; }
};
(() => {
  for (const bot of bots) for (const set of sets) for (const seed of seeds) {
    if (!CAST_BOTS[bot]?.[set]) continue;
    next = 0; cross.length = 0; catches.length = 0; maxWait = wait = 0; caught = 0; looks = 0; sAll = 0; sHold = 0; stops.length = 0; far = 0; farT = 0; waits.length = 0; lastWait = 0;
    let r: ReturnType<typeof castRun>;
    try { r = castRun(bot, set, id, seed, 'touch'); } catch (e) { if (!(e instanceof Halt)) throw e; console.log(JSON.stringify({ bot, set, seed, halt: e.message, catches, waits, cross })); continue; }
    console.log(JSON.stringify({ bot, set, seed, pass: r.pass, end: r.end, time: Math.round(r.time), resc: r.rescues, hits: r.hits, lives: r.lives, putBacks: r.putBacks?.length ?? 0, putX: r.putBacks, catches, looks, stops: stops.length, still: +sAll.toFixed(0), at: process.argv.includes('--stops') ? stops.map((q) => q.join(':')).join(' ') : undefined, wait: `${maxWait.toFixed(1)}@${Math.round(waitX)}`, waits, stuck: r.stuck.slice(0, 4).map((q) => `${q.x}:${q.what}:${q.dur}`), cross }));
  }
})();
