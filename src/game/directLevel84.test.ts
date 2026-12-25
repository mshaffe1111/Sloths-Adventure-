/**
 * 8-4 LIGHTS OUT in its place (DIRECT-68): what must stay true of it, whatever is changed. It is the painted one and the only one; nothing is asked that is not laid; what ends it; what its star is
 * for; every fall ends in the water and costs nothing; and Dot helps who is lost, and never speaks of being lost to him who flies home.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LEVEL_84 } from './direct/level84.ts';
import { setDifficulty } from './difficulty.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { HOME_SAYS, Lost, nextPlace } from './homeWords.ts';
import { dirOf, HOME, homeFaults } from './homeFlowers.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { engineGuideLine } from './dotLines.ts';
import { praiseFor } from '../components/stageSummary.ts';
import type { StageStats } from './badges.ts';
import { RealPlay } from './realPlay.ts';
import { waterOf, type HomeFlowersPiece } from './pieces/homeFlowersPiece.ts';

const SETTINGS = ['normal', 'easy'] as const;
type Inside = { pieces: Array<{ kind: string }>; platforms: Array<{ type: string; x: number; y: number; width: number; height: number }>; currentStage: { homeFlowers?: unknown; fallPrice?: unknown }; guide(text: string, s?: number, o?: { lost?: { key: string } }): void };
/** she speaks of being lost on every setting of hers but Quiet */
test('her lines for who is lost pass her own setting', () => { for (const say of Object.values(HOME_SAYS)) assert.ok(helpAllows(engineGuideLine(say, '8-4', { lost: { key: 'struggle:lost:x:1' } } as never)!, 'reminders', new Set()), say); });
function play(setting: 'normal' | 'easy') {
  setDifficulty(setting); const rp = new RealPlay('8-4', 1); rp.safe = false; rp.useRealInput(); const e = rp.e as unknown as Inside, said: Array<{ t: string; lost: boolean }> = [], was = e.guide.bind(e);
  e.guide = (t, s, o) => { said.push({ t, lost: !!o?.lost }); was(t, s, o); }; for (let i = 0; i < 20; i++) rp.frame({});
  return { rp, e, said, pc: e.pieces.find((q) => q.kind === 'homeFlowers') as unknown as HomeFlowersPiece };
}

test('the game plays this level under its own name, painted, and nothing in it is counted', () => {
  assert.equal(DIRECT_LEVELS['8-4'], LEVEL_84);
  const all = generateAllLevels(), c = all.find((q) => q.id === '8-4')!;
  assert.equal(c.name, 'Lights Out'); assert.equal(all.filter((q) => q.name === c.name).length, 1); assert.ok(!all.some((q) => q.name === 'Lantern Run'));
  assert.equal(c.objectiveType, 'sprint'); assert.equal(c.timeLimit, 0); assert.equal(stageBackdropStem('8-4'), 'w8deep');
  for (const s of SETTINGS) { const l = LEVEL_84.layouts[0][s]; assert.ok(l.endsSelf && l.lean); assert.deepEqual(l.beats[0].homeFlowers!.flatMap(homeFaults), [], s); }
});

test('the star is for the light he gave away; the end card names it; who kept them all has it not', () => {
  const { pc } = play('normal'), k = pc.rows.length - 1, r = pc.rows[k], cold = r.flowers.flatMap((f, i) => (f.cold ? [i] : []));
  assert.equal(cold.length, 2, 'one by the road, one up in the crown'); const [road, crown] = [...cold].sort((a, b) => r.flowers[b].floor - r.flowers[a].floor);
  assert.equal(pc.star, false); assert.equal(pc.stats(), undefined);
  pc.runs[k].given.push(crown); assert.equal(pc.star, false, 'the one in the crown nobody has to give');
  pc.runs[k].given.push(road); assert.equal(pc.star, true);
  assert.equal(praiseFor({ ...pc.stats(), floraTotal: 3, floraCollected: 3, livesLost: 0, heartsLost: 0, kills: {} } as unknown as StageStats, 3).title, 'You gave one away.');
});

test('EVERY FALL ENDS IN THE WATER: dropped into every gap of both roads, out and home, on both settings, he stands on a bough again within two seconds, no heart and no life the poorer', () => {
  for (const setting of SETTINGS) {
    const { rp, e, pc } = play(setting); let n = 0; const hp = rp.p.hp;
    for (const [k, r] of pc.rows.entries()) for (const phase of ['out', 'home'] as const) {
      const lo = Math.min(r.door.x, r.bed.x), hi = Math.max(r.door.x, r.bed.x), top = r.door.floor - 160, f = e.platforms.filter((q) => q.type === 'solid' && q.y > top && q.y < waterOf(r) && q.x + q.width > lo && q.x < hi).sort((a, b) => a.x - b.x);
      let end = f[0].x + f[0].width; for (const q of f.slice(1)) { if (q.x - end > 60) {
        const s = pc.runs[k]; pc.at = k; s.phase = phase; s.lift = -1; s.shutT = NaN; s.breath = 1; s.awake = phase === 'out' ? 5 : 0; s.last = 1; s.mark = null;
        const fell = pc.log.filter((l) => l.what === 'fell').length; rp.p.x = (end + q.x) / 2; rp.p.y = waterOf(r) - 90; rp.p.vx = 0; rp.p.vy = 300; rp.p.grounded = false; rp.p.invincibleTimer = 0;
        for (let i = 0; i < 60; i++) rp.frame({});
        assert.equal(pc.log.filter((l) => l.what === 'fell').length, fell + 1, `${setting}, road ${k + 1}, ${phase}, at ${rp.p.x}`); assert.ok(rp.p.y < waterOf(r) - 100, `he stands at ${rp.p.y}`); n++;
      } end = Math.max(end, q.x + q.width); }
    }
    assert.ok(n > 30, `${n} gaps`); assert.equal(rp.p.hp, hp);
    // (planted: a heart taken is seen, so the count above is one)
    rp.p.invincibleTimer = 0; (rp.e as unknown as { damagePlayer(n: number, x: number): void }).damagePlayer(1, rp.p.x); assert.ok(rp.p.hp < hp, 'a hit takes a heart here');
    assert.ok(!(rp.e as unknown as { isGameOver: boolean }).isGameOver);
  }
});

/** he goes home from the crown on the flowers, never flicking, never hurrying */
test('A WHOLE WAY HOME, and Dot says nothing about being lost; he who stands still on it is told what to do, once, and once more', () => {
  for (const setting of SETTINGS) {
    const { rp, e, said, pc } = play(setting), r = pc.rows[1], s = pc.runs[1], d = -dirOf(r); pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'out'; rp.p.x = r.bed.x; rp.p.y = r.bed.floor; said.length = 0;
    const solids = e.platforms.filter((q) => q.type === 'solid'); let jump = 0, t = 0, home = 0;
    for (; t < 150 * 30 && (s.phase as string) !== 'done'; t++) {
      const pad: { left?: true; right?: true; jump?: true; press?: true } = {}; if ((s.phase as string) === 'home') home++;
      if (s.lift < 0 && (s.phase as string) === 'home') { pad[d > 0 ? 'right' : 'left'] = true; const on = solids.find((q) => Math.abs(q.y - rp.p.y) < 6 && rp.p.x > q.x - 20 && rp.p.x < q.x + q.width + 20); if (rp.p.grounded && on && jump <= 0 && (d > 0 ? on.x + on.width - rp.p.x : rp.p.x - on.x) < 30) jump = 9; if (jump > 0) { pad.jump = true; if (jump === 9) pad.press = true; jump--; } }
      rp.frame(pad);
    }
    assert.equal(s.phase, 'done'); assert.ok(home > 25 * 30, `${home / 30} s home, longer than she waits for him who is lost`); assert.deepEqual(said.filter((q) => q.lost).map((q) => q.t), [], setting);
  }
  const { rp, said, pc } = play('normal'), r = pc.rows[1], s = pc.runs[1]; pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'home'; s.awake = 0; rp.p.x = r.quiet!.x; rp.p.y = r.quiet!.floor; said.length = 0;
  for (let i = 0; i < 80 * 30; i++) rp.frame({});
  assert.deepEqual(said.filter((q) => q.lost).map((q) => q.t), [HOME_SAYS.back, HOME_SAYS.back]);
});

test('lost elsewhere: each place has its own line, and to have done something starts the clock anew', () => {
  const { pc } = play('normal'), [a, b] = pc.rows, h = (x: number, y: number) => ({ x, y, grounded: true, vx: 0 }), at = (k: number, x: number, y: number) => nextPlace({ rows: pc.rows, runs: pc.runs, at: k }, h(x, y))?.say;
  assert.equal(at(0, a.door.x + 200, a.door.floor), 'in'); pc.runs[1].phase = 'out';
  assert.equal(at(1, b.door.x, b.door.floor), 'gate'); assert.equal(at(1, b.foot!.x, b.foot!.floor), 'tree'); assert.equal(at(1, b.flowers[4].x, b.flowers[4].floor), 'on');
  const c = b.flowers.find((f) => f.cold && f.floor > b.bed.floor + 300)!; assert.equal(at(1, c.x - dirOf(b) * 200, c.floor), 'cold');
  const l = new Lost(), w = { rows: pc.rows, runs: pc.runs, at: 1 }, still = h(b.door.x, b.door.floor), run = (secs: number, deeds: number) => { const out: string[] = []; for (let i = 0; i < secs * 30; i++) { const q = l.step(1 / 30, w, still, false, deeds, false); if (q) out.push(q.key); } return out; };
  assert.deepEqual(run(19, 0), []); assert.deepEqual(run(19, 1), []); assert.equal(run(40, 1).length, 2); assert.equal(run(60, 1).length, 0, 'never a third time'); assert.ok(HOME.lights > 0);
});
