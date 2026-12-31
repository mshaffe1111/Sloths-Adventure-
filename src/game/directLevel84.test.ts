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
import { HOME_SAYS, HOME_TEACHES, Lost, nextPlace } from './homeWords.ts';
import { clearFlag, flagFor } from './flagResume.ts';
import { dirOf, headOf, HOME, homeFaults } from './homeFlowers.ts';
import { asNativeApp, run, step } from './saveEngineHarness.ts';
import { firstOf } from './dotTips.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { FADE_K, GuideQueue } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { DotSay } from './dotSay.ts';
import { praiseFor } from '../components/stageSummary.ts';
import type { StageStats } from './badges.ts';
import { RealPlay } from './realPlay.ts';
import { waterOf, type HomeFlowersPiece } from './pieces/homeFlowersPiece.ts';

const SETTINGS = ['normal', 'easy'] as const;
type Inside = { pieces: Array<{ kind: string }>; platforms: Array<{ type: string; x: number; y: number; width: number; height: number }>; currentStage: { homeFlowers?: unknown; fallPrice?: unknown }; guide(text: string, s?: number, o?: { lost?: { key: string; again?: true } }): void };
/** she speaks of being lost on every setting of hers but Quiet */
test('her lines for who is lost pass her own setting', () => { for (const say of Object.values(HOME_SAYS)) assert.ok(helpAllows(engineGuideLine(say, '8-4', { lost: { key: 'struggle:lost:x:1' } } as never)!, 'reminders', new Set()), say); });
function play(setting: 'normal' | 'easy') {
  setDifficulty(setting); const rp = new RealPlay('8-4', 1); rp.safe = false; rp.useRealInput(); const e = rp.e as unknown as Inside, said: Array<{ t: string; lost: boolean; again: boolean }> = [], was = e.guide.bind(e);
  e.guide = (t, s, o) => { said.push({ t, lost: !!o?.lost, again: !!o?.lost?.again }); was(t, s, o); }; for (let i = 0; i < 20; i++) rp.frame({});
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
test('A WHOLE WAY HOME, and Dot says nothing about being lost; he who stands still on it is told what to do, once, and once more, and then every forty seconds (the lead, 12-31: one rule, saidAgain.ts)', () => {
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
  // (at the quiet place: the next one is far on. It was "Stand in a flower." here till 12-26, and there is none to stand in)
  assert.deepEqual(said.filter((q) => q.lost).map((q) => [q.t, q.again]), [[HOME_SAYS.next, false], [HOME_SAYS.next, false], [HOME_SAYS.next, true]]);
});

test('lost elsewhere: each place has its own line, and to have done something starts the clock anew', () => {
  const { pc } = play('normal'), [a, b] = pc.rows, h = (x: number, y: number) => ({ x, y, grounded: true, vx: 0 }), at = (k: number, x: number, y: number) => nextPlace({ rows: pc.rows, runs: pc.runs, at: k }, h(x, y))?.say;
  assert.equal(at(0, a.door.x + 200, a.door.floor), 'in'); pc.runs[1].phase = 'out';
  assert.equal(at(1, b.door.x, b.door.floor), 'gate'); assert.equal(at(1, b.foot!.x, b.foot!.floor), 'tree'); assert.equal(at(1, b.flowers[4].x, b.flowers[4].floor), 'on');
  const c = b.flowers.find((f) => f.cold && f.floor > b.bed.floor + 300)!; assert.equal(at(1, c.x - dirOf(b) * 200, c.floor), 'cold');
  const l = new Lost(), w = { rows: pc.rows, runs: pc.runs, at: 1 }, still = h(b.door.x, b.door.floor), run = (secs: number, deeds: number) => { const out: string[] = []; for (let i = 0; i < secs * 30; i++) { const q = l.step(1 / 30, w, still, false, deeds, false); if (q) out.push(q.key); } return out; };
  assert.deepEqual(run(19, 0), []); assert.deepEqual(run(19, 1), []); assert.equal(run(40, 1).length, 2); assert.equal(run(60, 1).length, 0, 'never a third time'); assert.ok(HOME.lights > 0);
});

/** he goes home from where the last ride lets him down before the cold one in the dark */
function atCold(setting: 'normal' | 'easy') {
  const q = play(setting), r = q.pc.rows[1], s = q.pc.runs[1], c = r.flowers.findIndex((f) => f.sits), f = r.flowers[c]; q.pc.runs[0].phase = 'done'; q.pc.at = 1; s.phase = 'home'; s.awake = 0; s.deep = true; s.deepT = 5; s.slow = HOME.floats; s.last = c;
  q.rp.p.x = f.x - 60; q.rp.p.y = f.floor; q.rp.p.vx = q.rp.p.vy = 0; q.said.length = 0; return { ...q, r, s, c, f };
}
test('THE COLD ONE IN THE DARK: he sits with it, thumb off or only resting, and it opens; up too early it stays as warm as it was; and it carries him over its arch to the gate, never past it, with never a flick', () => {
  for (const setting of SETTINGS) {
    const { rp, r, s, c } = atCold(setting), run = (n: number, pad: object = {}) => { for (let i = 0; i < n; i++) rp.frame(pad); };
    run(45); const w = s.warm; assert.ok(w > 0.4 && w < 0.6, `${w}`); assert.ok(s.taken[c]);
    // (two steps off and back: not a breath of it is lost, and none is won as he walks)
    run(8, { left: true }); assert.ok(s.warm >= w && s.warm < w + 0.12); const was = s.warm; run(8, { right: true }); assert.ok(s.warm >= was);
    let least = Infinity, past = 0; for (let i = 0; i < 40 * 30 && (s.phase as string) !== 'done'; i++) { rp.frame({}); if (s.lift >= 0) least = Math.min(least, rp.p.y); past = Math.max(past, (r.door.x - rp.p.x) * dirOf(r)); }
    assert.equal(s.phase, 'done', setting); assert.equal(s.missed, 0); assert.ok(r.door.floor - least > 850, `${r.door.floor - least} px up`); assert.ok(past < 5, `${past} px past the gate`);
  }
});
test('and he may go by: on foot in the dark he comes home with no loss; on the way out it is shut and nothing wakes it; it is no flower of the jar`s', () => {
  const { rp, e, r, s, c, f } = atCold('normal'), solids = e.platforms.filter((q) => q.type === 'solid'), d = -dirOf(r); let jump = 0;
  for (let i = 0; i < 40 * 30 && (s.phase as string) !== 'done'; i++) {
    const on = solids.find((q) => Math.abs(q.y - rp.p.y) < 6 && rp.p.x > q.x - 20 && rp.p.x < q.x + q.width + 20), pad: Record<string, true> = { [d > 0 ? 'right' : 'left']: true };
    if (rp.p.grounded && on && jump <= 0 && (d > 0 ? on.x + on.width - rp.p.x : rp.p.x - on.x) < 30) jump = 9; if (jump > 0) { pad.jump = true; if (jump === 9) pad.press = true; jump--; } rp.frame(pad);
  }
  assert.equal(s.phase, 'done'); assert.deepEqual(s.lost, [0, 0]); assert.ok(s.taken[c]);
  const o = play('normal'), q = o.pc.runs[1]; o.pc.runs[0].phase = 'done'; o.pc.at = 1; q.phase = 'out'; q.awake = 5; o.rp.p.x = f.x; o.rp.p.y = f.floor; for (let i = 0; i < 150; i++) o.rp.frame(i % 30 < 9 ? { jump: true, ...(i % 30 ? {} : { press: true }) } : {});
  assert.ok(q.taken[c]); assert.equal(q.warm, 0); assert.ok(!o.pc.log.some((l) => l.what === 'wakes' && l.i === c));
});

test('THE ONE FLAG: the phone closes the game where he gave his light away; opened again he stands there, his jar and the wood as they were, and goes on as he who was never cut off, on both settings', () => {
  asNativeApp(true);
  try {
    for (const setting of SETTINGS) {
      clearFlag(); setDifficulty(setting);
      type R = ReturnType<typeof run>; const piece = (q: R) => (q.e as unknown as Inside).pieces.find((k) => k.kind === 'homeFlowers') as unknown as HomeFlowersPiece, p = (q: R) => (q.e as unknown as { player: { x: number; y: number; vx: number; vy: number; hp: number } }).player;
      const there = (q: R) => { const pc = piece(q), r = pc.rows[1], s = pc.runs[1], i = r.flowers.findIndex((f) => f.cold), f = r.flowers[i]; q.e.isRunning = true; pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'out'; s.awake = 4; s.taken[1] = s.took[1] = true; s.taken[4] = true; pc.runs[0].lost[0] = 2; Object.assign(p(q), { x: f.x, y: headOf(f).floor + HOME.chest, vx: 0, vy: 0, grounded: false }); step(q, 2); return { i, f, s, pc }; };
      const a = run('8-4', 1), was = there(a); assert.ok(was.s.given.includes(was.i), 'he gave it'); const kept = flagFor('8-4'); assert.ok(kept, 'and that is kept');
      const b = run('8-4', 1); b.e.start(); const pc = piece(b), s = pc.runs[1]; assert.equal(pc.at, 1); assert.equal(s.phase, 'out'); assert.ok(Math.abs(p(b).x - was.f.x) < 60 && Math.abs(p(b).y - was.f.floor) < 3, `${p(b).x}, ${p(b).y}`);
      assert.deepEqual(s.taken, was.s.taken); assert.deepEqual(s.took, was.s.took); assert.deepEqual(s.given, was.s.given); assert.equal(s.awake, was.s.awake); assert.equal(pc.star, true); assert.equal(pc.runs[0].lost[0], 2); assert.equal(s.lost[0], 0, 'to be put back is no fall');
      // (beside him one who was never cut off, set down in the same place: five seconds on, all the same)
      const c = run('8-4', 1), one = there(c); for (const q of [b, c]) { Object.assign(p(q), { x: was.f.x - 200, y: was.f.floor, vx: 0, vy: 0 }); } one.s.nod = s.nod; step(b, 150); step(c, 150);
      assert.deepEqual(s.taken, one.s.taken); assert.equal(s.awake, one.s.awake); assert.equal(s.phase, one.s.phase); assert.equal(p(b).hp, p(c).hp); assert.ok(Math.abs(p(b).x - p(c).x) < 2);
      for (const q of [a, b, c]) q.e.stop?.();
    }
  } finally { asNativeApp(false); clearFlag(); }
});

test('THE GREAT TREE: whoever keeps pushing the way he ran lets go of a trunk after a moment, and stands on a bough again, never a storey down (SCOUT-W6, 12-25: 400 px)', () => {
  for (const setting of SETTINGS) {
    const { rp, e, pc } = play(setting), r = pc.rows[1], s = pc.runs[1], vines = (e as unknown as { currentStage: { vines: Array<{ x: number; topY: number; bottomY: number }> } }).currentStage.vines; pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'out'; s.awake = 5;
    assert.equal(vines.length, 3);
    for (const v of vines.slice(1)) for (const push of ['left', 'right'] as const) {
      rp.p.climbing = false; rp.p.x = v.x + (push === 'right' ? -40 : 40); rp.p.y = v.bottomY - 10; rp.p.vx = rp.p.vy = 0; rp.p.grounded = true; for (let i = 0; i < 6; i++) rp.frame({});
      const y = rp.p.y; assert.ok(rp.p.grounded, `${v.x}, ${push}`); let low = y;
      for (let i = 0; i < 75; i++) { rp.frame({ [push]: true, ...(i < 9 ? { jump: true } : {}), ...(i ? {} : { press: true }) }); low = Math.max(low, rp.p.y); if (Math.abs(rp.p.x - v.x) > 90) break; }
      assert.ok(low < y + 30, `${setting}, trunk at ${v.x}, pushing ${push}: ${low - y} px down`);
    }
    assert.ok(r.foot);
  }
});

test('ON NORMAL TOO DOT TEACHES IT (READ-2, 12-26: not a word of hers came there): each of her lessons is said on Tips the first time, each on its own, and on Help; none on Quiet, nor on Tips again', () => {
  const things = HOME_TEACHES.map((k) => firstOf(HOME_SAYS[k])); assert.equal(new Set(things).size, HOME_TEACHES.length); assert.ok(!things.includes(undefined), `${things}`);
  for (const k of HOME_TEACHES) {
    const l = engineGuideLine(HOME_SAYS[k], '8-4', { dot: true })!; assert.ok(l, k);
    const heard = (help: 'reminders' | 'teach' | 'quiet', seen: string[]) => helpAllows(l, help, new Set(seen.flatMap((t) => [t, `mech:${t}`])));
    assert.ok(heard('reminders', []), `${k}, Tips`); assert.ok(heard('teach', []), `${k}, Help`); assert.ok(!heard('quiet', []), `${k}, Quiet`);
    assert.ok(!heard('reminders', things as string[]), `${k}, Tips, once taught`); assert.ok(heard('reminders', things.filter((t) => t !== firstOf(HOME_SAYS[k])) as string[]), `${k}, after the others`);
  }
});

test("\"It's cold. Sit with it.\": he who fidgets beside the cold one in the dark, or stands a step too far off, is told, once, after four seconds near it; he who sits with it from the first is not, and it lifts him home", () => {
  for (const setting of SETTINGS) for (const [way, off, moves] of [['fidgets', -50, true], ['too far off', 130, false], ['sits', -40, false]] as const) {
    const { rp, said, pc } = play(setting), r = pc.rows[1], s = pc.runs[1], c = r.flowers.findIndex((f) => f.sits), f = r.flowers[c]; assert.ok(c >= 0);
    pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'home'; s.awake = 0; s.deep = true; r.flowers.forEach((_, i) => { s.taken[i] = i === c; }); s.given = [c]; rp.p.x = f.x + off; rp.p.y = f.floor; rp.p.vx = 0; rp.frame({}); said.length = 0;
    const at: number[] = []; let lifted = false;
    for (let t = 0; t < 9 * 30 && !lifted; t++) { rp.frame(moves ? (Math.floor(t / 8) % 2 ? { left: true } : { right: true }) : {}); for (const q of said.splice(0)) if (q.t === HOME_SAYS.sit) at.push(t / 30); lifted = s.lift === c; }
    if (way === 'sits') { assert.deepEqual(at, [], `${setting}: he sits, and hears nothing`); assert.ok(lifted, `${setting}: and it lifts him`); }
    else { assert.ok(at.length >= 1 && at[0] > 3.5 && at[0] < 5, `${setting}, ${way}: ${at}`); assert.ok(at.length <= 2, `${setting}, ${way}: ${at}`); }
  }
});

test('"One light left!" is said as the last one is left, on Normal, though two lines have just been said (READ-2, 12-26: at the gate it lost its turn and never came); once a visit, and not on the short road where nothing goes out', () => {
  for (const first of [true, false]) {
    const { rp, pc } = play('normal'), r = pc.rows[1], s = pc.runs[1], e = rp.e as unknown as { pieceHost: { tip?(k: string, t: string, n: number): void; say?(t: string): void }; callbacks: { onGuide?: (t: string, n: number, passed?: boolean, o?: object) => void } };
    const q = Object.assign(new GuideQueue(true), { fadeK: FADE_K, readDone: true, seesScreen: true }), dot = new DotSay(q, 'reminders', new Set(), new Set()), up: Array<{ t: string; at: number }> = []; let clock = 0;
    e.callbacks.onGuide = (t, n, passed, o = {}) => { const l = t && !passed ? engineGuideLine(t, '8-4', { dot: true, ms: n * 1000, ...o }) : null; if (l) dot.say(l, clock); };
    const run = (secs: number, keep: () => void) => { for (let i = 0; i < secs * 30; i++) { keep(); rp.frame({}); clock += 1000 / 30; q.tick(clock, { danger: false, moveCount: () => 0 } as never); q.onScreen(clock); dot.keep(clock); for (const ev of q.drain()) if (ev.type === 'start') up.push({ t: ev.show.line.text, at: clock }); } };
    const still = () => { s.nod = 0; }, f = r.flowers.findIndex((w, i) => i > 6 && !w.cold && !w.sits); pc.runs[0].phase = 'done'; pc.at = 1; s.phase = 'out'; s.awake = 2; s.taken.fill(true); rp.p.x = r.flowers[f].x; rp.p.y = r.flowers[f].floor;
    if (first) { e.pieceHost.tip!('t:gate', HOME_SAYS.gate, 3); run(9, still); e.pieceHost.tip!('t:hop', HOME_SAYS.hop, 3); run(6, still); assert.equal(up.filter((u) => u.t !== HOME_SAYS.oneLeft).length, 2, `two are said: ${up.map((u) => u.t)}`); }
    up.length = 0; const from = clock; s.awake = 2; s.nod = HOME.nods - 0.1; run(3, () => {}); const mine = up.filter((u) => u.t === HOME_SAYS.oneLeft); assert.equal(mine.length, 1, `${first ? 'after two lines' : 'alone'}: ${up.map((u) => u.t)}`); assert.ok(mine[0].at - from < 2500, `${mine[0].at - from} ms`);
    s.awake = 2; s.nod = HOME.nods - 0.1; run(20, () => { s.shutT = NaN; s.breath = 1; }); assert.equal(up.filter((u) => u.t === HOME_SAYS.oneLeft).length, 1, 'once a visit');
  }
});

test('on the way home the words for him who is lost are true where he stands: "Stand in a flower" only with a lit one on his own bough (READ-2, 12-26: at x 1530 the only one hung far over his head)', () => {
  const { e, pc } = play('normal'), r = pc.rows[1], s = pc.runs[1], w = { rows: pc.rows, runs: pc.runs, at: 1 }; pc.runs[0].phase = 'done'; s.phase = 'home'; s.awake = 0; r.flowers.forEach((f, i) => { s.taken[i] = !f.road; });
  const say = (x: number, y: number) => nextPlace(w, { x, y, vx: 0, grounded: true } as never)?.say, heard = new Set<string>();
  assert.equal(say(1530, 2350), 'next'); assert.equal(say(r.flowers[14].x - 60, r.flowers[14].floor), 'back'); assert.equal(say(10440, 2200), 'last');
  for (const q of e.platforms) if (q.type === 'solid') for (let x = q.x + 10; x < q.x + q.width; x += 40) {
    const k = say(x, q.y); heard.add(String(k)); if (k !== 'back') continue;
    assert.ok(r.flowers.some((f, i) => f.road && !s.taken[i] && f.x > q.x - 20 && f.x < q.x + q.width + 20 && Math.abs(f.floor - q.y) < 4), `at ${x}, ${q.y} no lit flower stands on this bough`);
  }
  assert.ok(heard.has('back') && heard.has('next') && heard.has('last'), [...heard].join());
});
