/** ENG-W6BASKET: one bot on a basket toy, what it did and when it was caught: npx tsx tools/inspect/basketTrace.ts 6-77 adult normal 1 [--noskill] */
import '../../src/game/headlessDom.ts';
import { castRun } from './castBots.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LUNCH_TOYS } from '../../src/game/direct/basketHarness.ts';
import { BasketPiece } from '../../src/game/pieces/basketPiece.ts';
import { BASKET_SKILL } from './basketSkill.ts';

const [toy, bot, setting, seed] = process.argv.slice(2);
if (process.argv.includes('--noskill')) BASKET_SKILL.on = false;
const lay = LUNCH_TOYS.find(([id]) => id === toy)![1];
DIRECT_LEVELS[toy] = { id: toy, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
const step = BasketPiece.prototype.step;
let n = 0, was = '';
BasketPiece.prototype.step = function (dt, host) {
  step.call(this, dt, host);
  const p = host.player, r = this.rows.find((q) => !Number.isNaN(q.clock)), now = `${this.worn ? 'in' : 'out'} ${this.caught ? 'CAUGHT' : ''} ${r ? r.phase : ''} ${p.grounded ? 'g' : 'a'}`;
  if (now !== was) console.log(`${host.t.toFixed(2)} x ${Math.round(p.x)} y ${Math.round(p.y)} vx ${Math.round(p.vx)} ${now}`);
  was = now; n++;
};
withFixtureConfig(threadFixtureLevel(toy), () => { const r = castRun(bot, setting as 'normal' | 'easy', toy, Number(seed), 'touch'); console.log(JSON.stringify({ end: r.end, time: r.time, rescues: r.rescues, hits: r.hits, lives: r.lives, putBacks: r.putBacks, stuck: r.stuck.slice(0, 3), pass: r.pass })); });
