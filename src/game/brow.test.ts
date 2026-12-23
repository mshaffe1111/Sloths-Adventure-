/**
 * THE BROW (7-9's last hall; brow.ts, pieces/browRoom.ts): the rule against DIRECT-54's own (brow.book.json: twelve plays of qa-reports/DIRECT-79/hall9/rule.cjs, where everything was
 * each half second), and their hands on the real engine, who see a part come, guess how far to go, look at the tilt a moment late, and correct.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameEngine } from './engine.ts';
import { chairToy } from './direct/chairsToy.ts';
import { BROW_TOY, browToyLayout } from './direct/hallHarness.ts';
import { breathOf, BROW, END, FACE, FLOOR, gripAt, levelAt, levelOf, newBrow, PARTS, slopeOf, stepBrow, surface, topOf } from './brow.ts';
import type { HallPiece } from './pieces/hallPiece.ts';

const roll = (k: number) => { let r = k * 7919 + 13; return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296; };

test("the rule is DIRECT-54's: twelve plays, a third of them on Easy, everything where it was each half second", () => {
  const book = JSON.parse(readFileSync(new URL('./brow.book.json', import.meta.url), 'utf8')) as Array<{ k: number; easy: boolean; done: number; marks: number[][] }>;
  for (const b of book) {
    const rnd = roll(b.k), s = newBrow(b.easy);
    // (his feet, as their file has them)
    let x = 0, h = 0, vy = 0, air = false, dir = 0, n = 0, hop = false, m = 0;
    for (let i = 1; i <= 60 * 40 && !s.done; i++) {
      if (n-- <= 0) { const aim = s.part ? levelAt(s.n, -PARTS[s.n][1], gripAt(s)) : 0; dir = rnd() < 0.8 ? (Math.abs(aim - x) < 14 ? 0 : Math.sign(aim - x)) : Math.floor(rnd() * 3) - 1; n = Math.floor(rnd() * 14); hop = rnd() < 0.08; }
      x = Math.max(-BROW.edge, Math.min(BROW.edge, x + (dir * 285 + slopeOf(s, 1 / 60)) / 60));
      if (hop && !air) { air = true; vy = -640; }
      if (air) { h += vy / 60; vy += (vy < 0 ? 1900 : 2500) / 60; if (h >= 0) { h = 0; air = false; vy = 0; } }
      hop = false;
      stepBrow(s, 1 / 60, x, air);
      if (i % 30 === 0) { const want = b.marks[m++], got = [x, s.tilt, s.y, s.n, s.lost, s.three[0].x, s.three[2].x]; got.forEach((v, j) => assert.ok(Math.abs(v - want[j]) < 0.01, `play ${b.k}, ${(i / 60).toFixed(1)} s, ${['his x', 'tilt', 'y', 'part', 'lost', 'the first', 'the last'][j]}: ${v}, theirs ${want[j]}`)); }
    }
    assert.equal(m, b.marks.length); assert.equal(+!!s.done, b.done);
  }
});

const HANDS = { sure: { off: 18, late: 0.2, lead: 0.9 }, ordinary: { off: 45, late: 0.35, lead: 0.5 }, child: { off: 75, late: 0.55, lead: 0.2 } } as const;
function toy(setting: 'normal' | 'easy') {
  const sim = chairToy(BROW_TOY, browToyLayout, setting), h = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'hall') as unknown as HallPiece;
  return { sim, room: h.brow!, x: () => sim.p.x - h.brow!.at.x };
}
function play(name: keyof typeof HANDS, seed: number, setting: 'normal' | 'easy', each: (t: ReturnType<typeof toy>) => void = () => {}) {
  const h = HANDS[name], rnd = roll(seed), g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, t = toy(setting), dt = 1 / 30, saw: Array<[number, number]> = [];
  let n = -1, aim = 0, err = 0, skill = 1, lost = 0, still = 0, long = 0, moving = 0;
  t.sim.frame({});
  while (!t.room.run.done && t.sim.t < 240) {
    const s = t.room.run, x = t.x(), side = s.three.reduce((a, q) => a + Math.sign(q.x - x), 0) > 0 ? 1 : -1, b = breathOf(s);
    saw.push([s.t, s.tilt]);
    while (saw.length > 1 && saw[1][0] <= s.t - h.late) saw.shift();
    const tilt = saw[0][1];
    if (s.lost > lost) { lost = s.lost; skill *= 0.6; n = -1; }
    if (s.part && s.n !== n && s.part.t > b - h.lead) { n = s.n; err = g() * h.off * skill; aim = levelAt(n, -PARTS[n][1]) + err; }
    if (s.part && s.part.t < b - h.lead && n !== s.n) aim = side < 0 ? 48 : -48;
    if (s.part && s.part.t > b + 0.5 && n === s.n && s.y > s.n * BROW.notch + 6) { aim = levelAt(n, side, gripAt(s) + 30 * h.late) + err; err += (-tilt * 110 * dt) / 0.5; }
    else if (s.part && s.part.t > b + 0.5 && Math.abs(tilt) > levelOf(s) * 0.8) aim += (-tilt * 110 * dt) / 0.35;
    aim = Math.max(-BROW.edge, Math.min(BROW.edge, aim));
    const m = aim - x, dir = s.back > 0 ? 0 : Math.abs(m) < (moving ? 6 : 24) ? 0 : Math.sign(m);
    moving = dir;
    t.sim.frame({ left: dir < 0, right: dir > 0 });
    each(t);
    still = dir ? 0 : still + dt; long = Math.max(long, still);
  }
  return { t, s: t.room.run, long, at: t.sim.t };
}
const N = Number(process.env.BROW_PLAYS ?? 40);
for (const setting of ['normal', 'easy'] as const) test(`${setting}, on the engine: ${N} plays each of a sure hand, an ordinary one and a child's all get him together; how often it tips over`, () => {
  const say: string[] = [];
  for (const name of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: N }, (_, k) => play(name, k + 1, setting, ({ sim, room, x }) => {
      const p = sim.p, s = room.run;
      assert.ok(Math.abs(x()) <= BROW.edge + 0.01, `off the face at ${x()}`);
    if (s.t > 0.2) assert.ok(p.grounded, `${s.t.toFixed(2)} s: he has left the face, and he never hopped`);
      if (p.grounded) assert.ok(Math.abs(p.y - room.at.y - surface(s, x())) < 3, `${s.t.toFixed(2)} s: his feet at ${(p.y - room.at.y).toFixed(1)}, the face at ${surface(s, x()).toFixed(1)}`);
      for (const q of s.three) assert.ok(Math.abs(q.x) <= BROW.half, `a sentry off the face at ${q.x}`);
    })), mean = (f: (q: (typeof all)[number]) => number) => all.reduce((a, q) => a + f(q), 0) / N;
    assert.ok(all.every((q) => q.s.done), `${name}: ${all.filter((q) => !q.s.done).length} never`);
    say.push(`${name} ${mean((q) => q.at).toFixed(0)} s, tipped over ${mean((q) => q.s.lost).toFixed(1)}, longest standing ${mean((q) => q.long).toFixed(1)} s`);
    const most = { normal: { sure: 0.8, ordinary: 2, child: 4.5 }, easy: { sure: 0.4, ordinary: 1.3, child: 3.5 } }[setting][name];
    assert.ok(mean((q) => q.s.lost) <= most, `${name}: ${mean((q) => q.s.lost)}`);
  }
  console.log(`  ${setting}: ${say.join('; ')}`);
});

test('he runs to the hand: who stands still loses it again and again, and is never hurt and never off it', () => {
  const t = toy('normal'), hp = t.sim.p.hp;
  for (let i = 0; i < 30 * 60; i++) { t.sim.frame({}); assert.ok(Math.abs(t.x()) <= BROW.edge + 0.01); }
  assert.ok(t.room.run.lost >= 5 && !t.room.run.done && t.sim.p.hp === hp, `${t.room.run.lost}`);
  assert.ok(t.room.log.some((q) => q.what === 'slides') && t.room.log.some((q) => q.what === 'again'));
});

test('any thumb, hops and all: he stays on the face, his feet on it, for a minute', () => {
  for (let k = 0; k < 30; k++) {
    const rnd = roll(k + 500), t = toy(k % 2 ? 'easy' : 'normal'), hp = t.sim.p.hp;
    let pad: Record<string, boolean> = {}, n = 0;
    for (let i = 0; i < 30 * 60; i++) {
      if (n-- <= 0) { const z = rnd(); pad = z < 0.4 ? { left: true } : z < 0.8 ? { right: true } : z < 0.9 ? { down: true } : {}; n = Math.floor(rnd() * 30); }
      const hop = rnd() < 0.06; t.sim.frame({ ...pad, press: hop, jump: hop || rnd() < 0.5 });
      const p = t.sim.p, on = surface(t.room.run, t.x());
      assert.ok(Math.abs(t.x()) <= BROW.edge + 0.01 && p.y - t.room.at.y < on + 14 && p.y - t.room.at.y > topOf(t.room.run) - 330 && p.hp === hp, `hand ${k}, ${t.sim.t.toFixed(1)} s: ${t.x().toFixed(0)}, ${(p.y - t.room.at.y).toFixed(0)}, the face at ${on.toFixed(0)}`);
    }
  }
});

test('the end: he is whole, no thumb moves Pokey, the eyes open, two seconds of nothing else, the word, the moss, and it is over by itself', () => {
  const { t } = play('sure', 3, 'normal'), e = t.sim.e as unknown as { exitTotemReached: boolean };
  assert.ok(END.good - END.eyes[1] >= 1.99, 'two seconds for the eyes');
  while (t.room.run.done < END.back[0] + 0.1) t.sim.frame({});
  const x = t.x();
  while (t.room.run.done < END.over - 0.1) { t.sim.frame({ right: true, press: Math.floor(t.sim.t * 30) % 20 === 0 }); assert.ok(!e.exitTotemReached); }
  assert.ok(Math.abs(t.x() - x) < 6, `${x} ${t.x()}`);
  for (let i = 0; i < 20; i++) t.sim.frame({});
  assert.ok(e.exitTotemReached);
});

test('the view: the whole face, him and both walls in it all the way down, still beside it; and at the end all of him, both ways up', () => {
  for (const [w, h] of [[360, 640], [390, 844], [844, 390], [740, 360]]) {
    let set = false;
    const see = (t: ReturnType<typeof toy>) => {
      const e = t.sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, c = e.camera, r = t.room;
      if (!set) { set = true; e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom(); return; }
      if (r.run.t < 2) return;
      const at = `${w} by ${h}, ${r.run.t.toFixed(1)} s`, y = r.at.y + topOf(r.run), whole = r.run.done > END.eyes[0];
      assert.ok(c.x <= r.at.x - FACE.hall / 2 + 4 && c.x + c.viewportWidth >= r.at.x + FACE.hall / 2 - 4, `${at}: a wall is out of it: ${(c.x - r.at.x).toFixed(0)}, ${c.viewportWidth.toFixed(0)}`);
      assert.ok(c.y < y - 95 && c.y + c.viewportHeight > y + FACE.h + 40, `${at}: the face is cut: ${(c.y - y).toFixed(0)}, ${c.viewportHeight.toFixed(0)}`);
      if (whole) assert.ok(c.y < y - 200 && c.y + c.viewportHeight > r.at.y + FLOOR, `${at}: he is not whole in it: ${(c.y - y).toFixed(0)}, foot ${(c.y + c.viewportHeight - r.at.y - FLOOR).toFixed(0)}`);
    };
    const { t } = play('sure', 5, 'normal', see);
    while (t.room.run.done < END.over - 0.1) { t.sim.frame({}); see(t); }
  }
});
