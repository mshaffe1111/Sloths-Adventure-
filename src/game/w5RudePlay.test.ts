/**
 * THE RUDE PIECES IN THE REAL ENGINE (ENG-W5G; w5RudePlay.ts on toys 5-50 to 5-53), both settings: the creep in, under, round and out; never stood up into the
 * table, never stuck; the held keys kept; a pour sits him a moment and never costs a heart; the flower's throw; the tug's steps; the note given
 * once; and ROOM-RESTART: restartRoom mid-action equals a fresh start, frame by frame, for 10 s. Rules and rows: w5Rude.test.ts. Bots: rudeRow.test.ts.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BUTLER_ROW, CAMP_ROW, CLOTH_ROW, RUDE_TOYS, TUG_ROW } from './direct/rudeHarness.ts';
import { CLOTH, HALF, POUR, THIRST, TUG } from './w5Rude.ts';
import type { RudePlay } from './w5RudePlay.ts';

type Set = 'normal' | 'easy';
function toy(name: keyof typeof RUDE_TOYS, setting: Set): RealPlay {
  setDifficulty(setting);
  const T = RUDE_TOYS[name];
  DIRECT_LEVELS[T.id] = { id: T.id, layouts: [{ normal: T.layout('normal'), easy: T.layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(T.id), () => new RealPlay(T.id, 1)); } finally { delete DIRECT_LEVELS[T.id]; }
}
const rude = (sim: RealPlay): RudePlay => (sim.e as unknown as { w5: { rude: RudePlay } }).w5.rude;
/** frames of a pad until `fn`, or `secs` */
const until = (sim: RealPlay, pad: Pad, fn: () => boolean, secs = 12): boolean => { for (let i = 0; i < secs * 30; i++) { if (fn()) return true; sim.frame(pad); } return fn(); };
const Y = CLOTH_ROW.y, C = CLOTH_ROW.plain;

for (const s of ['normal', 'easy'] as const) {
  test(`5-50 (${s}): ducked and steering he creeps in, stays low with the duck let go, turns round, and comes out standing at either end`, () => {
    const sim = toy('cloth', s), p = sim.p, hp = p.hp;
    sim.stand(C.x0 - 90, Y);
    assert.ok(until(sim, { right: true, down: true }, () => p.x > C.x0 + 60), `in under it (${p.x.toFixed(0)})`);
    let up = 0, fast = 0;
    const low = () => { if (!p.ducking || Math.abs(p.y - Y) > 1) up++; if (Math.abs(p.vx) > CLOTH.creep + 6) fast++; };
    for (let i = 0; i < 40; i++) { sim.frame({ right: true }); low(); }
    // (a jump, a punch, a stop: he stays under)
    for (let i = 0; i < 30; i++) { sim.frame({ jump: true, press: i % 6 === 0, punch: i % 9 === 0 }); low(); }
    const at = p.x;
    for (let i = 0; i < 20; i++) { sim.frame({ left: true }); low(); }
    assert.ok(p.x < at - 20, 'turned round');
    assert.deepEqual([up, fast], [0, 0], 'low and slow, every frame');
    assert.ok(until(sim, { left: true }, () => p.x < C.x0 - HALF - 6), 'out at the end he came in by');
    sim.frame({ left: true }); sim.frame({ left: true });
    assert.ok(!p.ducking && p.grounded, 'standing');
    assert.ok(until(sim, { right: true, down: true }, () => p.x > C.x1 + HALF + 30), 'in again and out at the far end, the duck held all along');
    for (let i = 0; i < 12; i++) sim.frame({ right: true, down: true });
    assert.ok(!p.ducking && p.vx > 200, `and up and running, the duck still held (vx ${p.vx.toFixed(0)})`);
    assert.equal(p.hp, hp);
  });

  test(`5-50 (${s}): a duck from anywhere on his way in gets him under, early or late; not ducked he stops against it; and he is never inside the table`, () => {
    for (const from of [C.x0 - CLOTH.early + 30, C.x0 - 220, C.x0 - HALF - CLOTH.mouth - 11, C.x0 - 60, C.x0 - HALF]) {
      const sim = toy('cloth', s), p = sim.p;
      sim.stand(from, Y);
      assert.ok(until(sim, { right: true, down: true }, () => p.x > C.x0 + 50, 9), `ducked at ${from}: ${p.x.toFixed(0)}`);
    }
    const sim = toy('cloth', s), p = sim.p;
    sim.stand(C.x0 - 200, Y);
    for (let i = 0; i < 60; i++) sim.frame({ right: true });
    assert.ok(p.grounded && Math.abs(p.y - Y) < 1 && p.x + HALF <= C.x0 + 1.5, `stopped at its side (${p.x.toFixed(1)})`);
    assert.ok(until(sim, { right: true, down: true }, () => p.x > C.x0 + 50, 4), 'and a slide down there takes him under');
  });

  test(`5-50 (${s}): its top is soft: stopped there he sits, as on any soft ground; walking over it is fine`, () => {
    const sim = toy('cloth', s), p = sim.p;
    const w5 = (sim.e as unknown as { w5: { held: boolean } }).w5;
    sim.stand(C.x0 + 20, Y - CLOTH.up);
    assert.ok(until(sim, { right: true }, () => p.x > C.x1 + 10, 4) && !w5.held, 'over it');
    sim.stand(C.x0 + 100, Y - CLOTH.up);
    sim.frame({ right: true });
    assert.ok(until(sim, {}, () => w5.held, 2), 'stopped on it: sat');
  });

  test(`5-51 (${s}): stood where he pours: sat about ${POUR.sit} s, never a heart, then awake by himself, his held thumb still held`, () => {
    const sim = toy('butlers', s), p = sim.p, r = rude(sim), hp = p.hp;
    sim.stand(1000, BUTLER_ROW.y);
    assert.ok(until(sim, {}, () => r.dozing, 14), 'poured on');
    const x = p.x;
    let t = 0;
    while (r.dozing && t < 4) { sim.frame({ right: true }); t += 1 / 30; assert.ok(!r.dozing || Math.abs(p.x - x) < 1.5, 'he sits'); }
    assert.ok(Math.abs(t - POUR.sit) < 0.12, `${t.toFixed(2)} s`);
    for (let i = 0; i < 12; i++) sim.frame({ right: true });
    assert.ok(p.x > x + 40, 'and off he goes');
    assert.ok(p.hp === hp && !sim.died, `hearts ${p.hp} of ${hp}`);
  });

  test(`5-51 (${s}): tea for the flower: the late pours on it, ${THIRST.need[s === 'easy' ? 1 : 0]}, and it throws him up the ledge he cannot jump to`, () => {
    const sim = toy('butlers', s), p = sim.p, r = rude(sim), T = BUTLER_ROW;
    sim.stand(T.flower, T.y);
    let top = Infinity;
    for (let i = 0; i < 90; i++) { sim.frame({ right: p.x < T.ledge - 30, jump: true, press: i % 45 === 5 || i % 45 === 17 }); top = Math.min(top, p.y); }
    assert.ok(top > T.high + 10, `a double jump falls short (${top.toFixed(0)}, the ledge ${T.high})`);
    sim.stand(T.flower, T.y);
    for (let i = 0; i < 30 * 40 && r.view.thirsty[0].up < THIRST.rise; i++) {
      const b = r.view.pourers[1], locked = b.phase === 'tip' || b.phase === 'pour', goal = locked && Math.abs(b.x - T.flower) < THIRST.reach ? T.flower - 80 : T.flower;
      sim.frame(goal > p.x + 8 ? { right: true } : goal < p.x - 8 ? { left: true } : {});
    }
    assert.equal(r.view.thirsty[0].drunk, THIRST.need[s === 'easy' ? 1 : 0]);
    assert.ok(until(sim, { left: true }, () => p.x < T.flower - 90, 4) && until(sim, { right: true }, () => p.grounded && p.y === T.high, 4) || p.y <= T.high + 1, `thrown up (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`);
  });

  test(`5-52 (${s}): he hops by the drawer and never stands still: Dot does it herself all the same, ${s === 'easy' ? 'by 6 s' : 'between 10 and 11 s'}, hops counted`, () => {
    const sim = toy('tugs', s), r = rude(sim), T = TUG_ROW;
    sim.stand(T.chest - 200, T.y0);
    let t = 0, air = 0;
    const step = r.view.w.tugs![0].step, inYet = () => sim.platforms.find((q) => q.id === step)!.broken;
    for (; t < 30 && inYet(); t += 1 / 30) { const k = Math.round(t * 30) % 24; sim.frame({ press: k === 0, jump: k < 12 }); air += +!sim.p.grounded / 30; }
    assert.ok(air > t * 0.4, `in the air ${air.toFixed(1)} of ${t.toFixed(1)} s`);
    assert.ok(s === 'easy' ? t < 6 : t >= 10 && t <= 11, `out at ${t.toFixed(1)} s`);
  });

  test(`5-52 (${s}): the drawer and the bare table are hard steps he cannot do without; respawned before the drawer it is back in, after it, it stays out`, () => {
    const sim = toy('tugs', s), p = sim.p, r = rude(sim), T = TUG_ROW, plat = (id?: number) => sim.platforms.find((q) => q.id === id)!;
    const step = r.view.w.tugs![0].step, bare = r.view.w.cloths![0].bare;
    assert.ok(plat(step).broken && plat(bare).broken, 'nothing there yet');
    sim.stand(T.chest - 60, T.y0);
    assert.ok(until(sim, {}, () => r.view.tugs[0].phase === 'out', 6) && !plat(step).broken, 'pulled');
    sim.stand(plat(step).x + 30, plat(step).y);
    for (let i = 0; i < 60; i++) sim.frame();
    assert.ok(p.grounded && p.y === T.y0 - TUG.up && !(sim.e as unknown as { w5: { held: boolean } }).w5.held, 'he stands on it as long as he likes');
    sim.stand(T.ledge1 + 100, T.y1);
    sim.frame();
    assert.equal(r.view.tugs[0].phase, 'out', 'set down past it: still out');
    sim.stand(200, T.y0);
    sim.frame();
    assert.ok((r.view.tugs[0].phase as string) === 'in' && plat(step).broken, 'back before it: in again, and Dot can do it again');
    sim.stand(T.table.x0 - 40, T.y1);
    assert.ok((sim.e as unknown as { moments: string[] }).moments.includes('rude:drawer'), 'the moment told: a line may wait on it');
    assert.ok(until(sim, {}, () => r.view.cloths[0].off, 6) && !plat(bare).broken && !plat(bare).soft, 'the cloth is off: bare wood');
    sim.stand(T.table.x0 + 100, T.y1 - CLOTH.up);
    sim.frame({ right: true });
    for (let i = 0; i < 60; i++) sim.frame();
    assert.ok(p.grounded && !(sim.e as unknown as { w5: { held: boolean } }).w5.held, 'and he may stand on it for ever');
  });

  test(`5-53 (${s}): the note is not picked up by walking past; stood by, it lifts to Dot and is his, once; nobody wakes`, () => {
    const sim = toy('camp', s), r = rude(sim), T = CAMP_ROW;
    const note = () => (sim.e as unknown as { collectibles: Array<{ id: number; collected: boolean }> }).collectibles.find((c) => c.id === r.view.w.noteChairs![0].note)!;
    sim.stand(T.camp - 200, T.y);
    assert.ok(until(sim, { right: true }, () => sim.p.x > T.camp + 150, 4) && !note().collected, 'walked right past it');
    sim.stand(T.camp - 60, T.y);
    assert.ok(until(sim, {}, () => r.view.camps[0].phase === 'lift', 3), 'it lifts');
    assert.ok(r.dotOut(), 'Dot is there, and not by him');
    assert.ok(until(sim, {}, () => note().collected, 4), 'and is his');
  });
}

// ───────────── ROOM-RESTART ─────────────
const shot = (sim: RealPlay): string => { const v = rude(sim).view, p = sim.p; return JSON.stringify([v.cloths, v.pourers.map((s) => ({ ...s, trail: s.trail.map(([a, b]) => [+a.toFixed(4), +b.toFixed(3)]) })), v.thirsty, v.cuppers, v.tugs, v.camps, v.under, +p.x.toFixed(3), +p.y.toFixed(3), +p.vx.toFixed(3), !!p.ducking, sim.platforms.filter((q) => q.broken).map((q) => q.id)]); };
const box = { x0: 0, x1: 9999, y0: 0, y1: 9999 };
/** ten seconds of play by a fixed thumb from `x`, a line a frame */
function play(sim: RealPlay, x: number, y: number): string[] {
  sim.stand(x, y);
  rude(sim).restartRoom(box, 0);
  const out: string[] = [];
  for (let i = 0; i < 300; i++) { sim.frame(i < 120 ? { right: true, down: i > 10 && i < 60 } : i < 170 ? {} : { right: true }); out.push(shot(sim)); }
  return out;
}
for (const [name, x, y, spoil] of [
  ['cloth', CLOTH_ROW.long.x0 - 120, Y, (sim: RealPlay) => { sim.stand(CLOTH_ROW.long.x0 - 60, Y); for (let i = 0; i < 110; i++) sim.frame({ right: true, down: true }); assert.ok(rude(sim).creeping, 'spoiled: under the cloth'); }],
  ['butlers', BUTLER_ROW.cloth.x1 + 60, BUTLER_ROW.y, (sim: RealPlay) => { sim.stand(BUTLER_ROW.flower, BUTLER_ROW.y); for (let i = 0; i < 30 * 16; i++) sim.frame(); assert.ok(rude(sim).view.thirsty[0].drunk > 0, 'spoiled: the flower has drunk'); }],
] as const) {
  test(`ROOM-RESTART (${name}): restarted in the middle of it all, ten seconds are a fresh start's, frame by frame, and he is let go of`, () => {
    const fresh = play(toy(name, 'normal'), x, y);
    const sim = toy(name, 'normal');
    spoil(sim);
    rude(sim).restartRoom(box, 0);
    assert.ok(!rude(sim).creeping && !rude(sim).dozing && !sim.p.ducking && rude(sim).view.under === -1, 'out from under, awake');
    const again = play(sim, x, y);
    const k = fresh.findIndex((f, i) => f !== again[i]);
    assert.equal(k, -1, k < 0 ? '' : `frame ${k}:\n${fresh[k].slice(0, 600)}\n${again[k].slice(0, 600)}`);
  });
}
test('planted: the count kept through a restart: the ten seconds differ (RED)', () => {
  const fresh = play(toy('cloth', 'normal'), CLOTH_ROW.long.x0 - 120, Y);
  const sim = toy('cloth', 'normal');
  const r = rude(sim), real = r.restartRoom.bind(r);
  r.restartRoom = (b, t) => { real(b, t); (r as unknown as { pourers: Array<{ t: number }> }).pourers[0].t = 0.4; };
  const again = play(sim, CLOTH_ROW.long.x0 - 120, Y);
  assert.ok(fresh.some((f, i) => f !== again[i]));
});
/** a room near him that he is not in is put back every frame: nothing of his may change by it (he creeps, he sits, he goes on, frame by frame the same) */
for (const [name, x, y, far, sits] of [
  ['cloth', CLOTH_ROW.low.x0 - 60, Y, { x0: CLOTH_ROW.long.x0 - 150, x1: CLOTH_ROW.long.x1 + 150, y0: 0, y1: 9999 }, false],
  ['butlers', BUTLER_ROW.open.x0 + 200, BUTLER_ROW.y, { x0: BUTLER_ROW.cloth.x0 - 150, x1: BUTLER_ROW.ledge, y0: 0, y1: 9999 }, true],
] as const) test(`ROOM-RESTART (${name}): a room he is not in, put back every frame, leaves him as he is`, () => {
  const run = (again: boolean) => {
    const sim = toy(name, 'normal'), out: string[] = [];
    let crept = 0, sat = 0;
    sim.stand(x, y);
    for (let i = 0; i < 220; i++) { // (over before he could walk into it)
      if (again) rude(sim).restartRoom(far, i / 30);
      sim.frame(sits ? {} : { right: true, down: true });
      if (again) rude(sim).restartRoom(far, i / 30);
      if (rude(sim).creeping) crept++;
      if (rude(sim).dozing) sat++;
      const p = sim.p;
      out.push(JSON.stringify([rude(sim).view.under, rude(sim).dozing, +p.x.toFixed(3), +p.y.toFixed(3), +p.vx.toFixed(3), !!p.ducking]));
    }
    assert.ok(sim.p.x < far.x0 - 20, 'he is not in it');
    assert.ok(sits ? sat > 20 : crept > 60, `crept ${crept}, sat ${sat}`);
    return { out, sim };
  };
  const a = run(false).out, b = run(true), k = a.findIndex((f, i) => f !== b.out[i]);
  assert.equal(k, -1, k < 0 ? '' : `frame ${k}: ${a[k]} / ${b.out[k]}`);
  // (and the room itself stands fresh)
  const v = rude(b.sim).view.pourers.at(-1)!;
  assert.ok(v.phase === 'rest' && v.t === 0, `${v.phase} ${v.t}`);
});

test('the bot: set down past an open flower, in the pocket under its ledge, he hops back onto it and is thrown up (it leaned on the wood until time ran out: DIRECT-56, 5-6)', async () => {
  const { rudeBotStep } = await import('../../tools/inspect/rudeBot.ts');
  const sim = toy('butlers', 'easy'), p = sim.p, r = rude(sim), f = r.view.w.thirsty![0];
  Object.assign(r.view.thirsty[0], { drunk: 9, up: 9 });
  sim.frame();
  const led = sim.platforms.filter((q) => q.type === 'solid' && q.y < f.y - 150 && q.x > f.x).sort((a, b) => a.x - b.x)[0];
  sim.stand(led.x - 20, f.y);
  const bot = { e: sim.e, sim, seed: 1 };
  let t = 0;
  for (; t < 12 && !(p.grounded && p.y <= led.y + 1); t += 1 / 30) sim.frame(rudeBotStep(bot) ?? {});
  assert.ok(p.grounded && p.y <= led.y + 1, `up on the ledge (${p.x.toFixed(0)}, ${p.y.toFixed(0)}; ledge ${led.x}, ${led.y})`);
});
