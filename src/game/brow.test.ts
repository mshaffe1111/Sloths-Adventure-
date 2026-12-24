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
import { PLACE } from './browArt.ts';
import { beadAt, goldOf, breathOf, BROW, END, FACE, FLOOR, gripAt, levelAt, levelOf, newBrow, PARTS, SHOWN, slopeOf, stepBrow, surface, topOf } from './brow.ts';
import type { HallPiece } from './pieces/hallPiece.ts';

const roll = (k: number) => { let r = k * 7919 + 13; return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296; };

test("the rule is DIRECT-54's: twelve plays, a third of them on Easy, everything where it was each half second, till one goes too far (from there it is the lead's of 7:44 PM: it slides back softly)", () => {
  const book = JSON.parse(readFileSync(new URL('./brow.book.json', import.meta.url), 'utf8')) as Array<{ k: number; easy: boolean; done: number; marks: number[][] }>;
  let held = 0;
  for (const b of book) {
    const rnd = roll(b.k), s = newBrow(b.easy);
    // (his feet, as their file has them)
    let x = 0, h = 0, vy = 0, air = false, dir = 0, n = 0, hop = false, m = 0;
    for (let i = 1; i <= 60 * 40 && !s.done; i++) {
      if (n-- <= 0) { const aim = s.part ? levelAt(s.n, -PARTS[s.n][1], gripAt(s)) : 0; dir = rnd() < 0.8 ? (Math.abs(aim - x) < 14 ? 0 : Math.sign(aim - x)) : Math.floor(rnd() * 3) - 1; n = Math.floor(rnd() * 14); hop = rnd() < 0.08; }
      x = Math.max(-BROW.edge, Math.min(BROW.edge, x + (dir * 285 + slopeOf(s)) / 60));
      if (hop && !air) { air = true; vy = -640; }
      if (air) { h += vy / 60; vy += (vy < 0 ? 1900 : 2500) / 60; if (h >= 0) { h = 0; air = false; vy = 0; } }
      hop = false;
      stepBrow(s, 1 / 60, x, air, dir !== 0);
      if (s.lost) break;
      if (i % 30 === 0) { const want = b.marks[m++], got = [x, s.tilt, s.y, s.n, s.lost, s.three[0].x, s.three[2].x]; got.forEach((v, j) => assert.ok(Math.abs(v - want[j]) < 0.01, `play ${b.k}, ${(i / 60).toFixed(1)} s, ${['his x', 'tilt', 'y', 'part', 'lost', 'the first', 'the last'][j]}: ${v}, theirs ${want[j]}`)); }
    }
    held += m;
    if (!s.lost) { assert.equal(m, b.marks.length); assert.equal(+!!s.done, b.done); }
  }
  assert.ok(held > 150, `${held} half seconds held against theirs`);
});

const HANDS = { sure: { off: 18, late: 0.2, lead: 0.9 }, ordinary: { off: 45, late: 0.35, lead: 0.5 }, child: { off: 75, late: 0.55, lead: 0.2 } } as const;
function toy(setting: 'normal' | 'easy') {
  const sim = chairToy(BROW_TOY, browToyLayout, setting), h = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'hall') as unknown as HallPiece;
  return { sim, room: h.brow!, x: () => sim.p.x - h.brow!.at.x };
}
/** he walks in, to the middle, and it has begun */
function walkIn(t: ReturnType<typeof toy>) { while (!t.room.log.length && t.sim.t < 20) t.sim.frame({ right: t.x() < -8 }); return t; }
function play(name: keyof typeof HANDS, seed: number, setting: 'normal' | 'easy', each: (t: ReturnType<typeof toy>) => void = () => {}, walks = false) {
  const h = HANDS[name], rnd = roll(seed), g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, t = toy(setting), dt = 1 / 30, saw: Array<[number, number]> = [];
  let n = -1, aim = 0, err = 0, skill = 1, lost = 0, still = 0, long = 0, moving = 0;
  walkIn(t);
  while (!t.room.run.done && t.sim.t < 240) {
    const s = t.room.run, x = t.x(), side = s.three.reduce((a, q) => a + Math.sign(q.x - x), 0) > 0 ? 1 : -1, b = breathOf(s);
    saw.push([s.t, s.tilt]);
    while (saw.length > 1 && saw[1][0] <= s.t - h.late) saw.shift();
    const tilt = saw[0][1];
    if (s.lost > lost) { lost = s.lost; skill *= 0.6; n = -1; }
    if (s.part && s.n !== n && s.part.t > b - h.lead) { n = s.n; err = g() * h.off * skill; aim = levelAt(n, -PARTS[n][1]) + err; }
    // (before the hand comes: to where it is level without one. `walks`: he sets off already while he is shown the last part; the others stand and look)
    if ((walks && s.rest > 0) || (s.part && s.part.t < b - h.lead && n !== s.n)) aim = side < 0 ? 48 : -48;
    if (s.part && s.part.t > b + 0.5 && n === s.n && s.y > s.n * BROW.notch + 6) { aim = levelAt(n, side, gripAt(s) + 30 * h.late) + err; err += (-tilt * 110 * dt) / 0.5; }
    else if (s.part && s.part.t > b + 0.5 && Math.abs(tilt) > levelOf(s) * 0.8) aim += (-tilt * 110 * dt) / 0.35;
    aim = Math.max(-BROW.edge, Math.min(BROW.edge, aim));
    const m = aim - x, dir = s.back > 0 ? 0 : Math.abs(m) < (moving ? 6 : 24) ? 0 : Math.sign(m);
    moving = dir;
    t.sim.frame({ left: dir < 0, right: dir > 0 });
    each(t);
    still = dir ? 0 : still + dt; long = Math.max(long, still);
  }
  // (sideways, as here, he is shown four times how a part goes on: his thumb has nothing to do with that time)
  return { t, s: t.room.run, long, at: t.sim.t - SHOWN.first - 3 * SHOWN.long };
}
const N = Number(process.env.BROW_PLAYS ?? 40);
for (const setting of ['normal', 'easy'] as const) test(`${setting}, on the engine: ${N} plays each of a sure hand, an ordinary one and a child's all get him together; how often it tips over`, () => {
  // (THE STRICT HAND IS THE MEASURE: it stands and looks while it is shown a part. Beside it, in the same bounds, the one that sets off already then: the lead, 9:42 PM)
  for (const walks of [false, true]) {
  const say: string[] = [];
  for (const name of ['sure', 'ordinary', 'child'] as const) {
    const all = Array.from({ length: N }, (_, k) => play(name, k + 1, setting, ({ sim, room, x }) => {
      const p = sim.p, s = room.run;
      assert.ok(Math.abs(x()) <= BROW.edge + 0.01, `off the face at ${x()}`);
    if (s.t > 0.2) assert.ok(p.grounded, `${s.t.toFixed(2)} s: he has left the face, and he never hopped`);
      if (p.grounded) assert.ok(Math.abs(p.y - room.at.y - surface(s, x())) < 3, `${s.t.toFixed(2)} s: his feet at ${(p.y - room.at.y).toFixed(1)}, the face at ${surface(s, x()).toFixed(1)}`);
      for (const q of s.three) assert.ok(Math.abs(q.x) <= BROW.half, `a sentry off the face at ${q.x}`);
    }, walks)), mean = (f: (q: (typeof all)[number]) => number) => all.reduce((a, q) => a + f(q), 0) / N;
    assert.ok(all.every((q) => q.s.done), `${name}: ${all.filter((q) => !q.s.done).length} never`);
    say.push(`${name} ${mean((q) => q.at).toFixed(0)} s, tipped over ${mean((q) => q.s.lost).toFixed(1)}, longest standing ${mean((q) => q.long).toFixed(1)} s`);
    // (one that goes too far slides back softly since 7:44 PM: it costs 1 to 2 s where it cost 4 to 5, so there are more of them and the whole takes less: with the reset 30, 34 and 52 s on Normal.
    //  THE BOUND ON TIME IS THE REAL ONE: a slide back is not a miss, 2.0 of them at under two seconds; the lead, 8:18 PM, 12-23)
    const most = { normal: { sure: 1.3, ordinary: 2.4, child: 6.2 }, easy: { sure: 0.3, ordinary: 0.6, child: 2 } }[setting][name], long = { normal: { sure: 30, ordinary: 34, child: 46 }, easy: { sure: 30, ordinary: 31, child: 36 } }[setting][name];
    assert.ok(mean((q) => q.s.lost) <= most && mean((q) => q.at) <= long, `${name}: ${mean((q) => q.s.lost)}, ${mean((q) => q.at)} s`);
  }
  console.log(`  ${setting}, ${walks ? 'sets off while he is shown it' : 'stands and looks'}: ${say.join('; ')}`);
  }
});

test('nobody stands where nothing comes: wherever he runs and stands, for every part, every kindness and both settings, something happens within 4 s, and within 9 it sinks or goes over', () => {
  // (DIRECT-54's still.cjs; every 24 px here, every 8 with BROW_FINE=1)
  const by = process.env.BROW_FINE ? 8 : 24;
  let worst = 0, ends = 0, places = 0, never = 0;
  for (const easy of [false, true]) for (const moves of [true, false]) for (let n = 0; n < 5; n++) for (let here = 0; here < 5; here++) for (let to = -216; to <= 216; to += by) for (const wait of moves ? [0, 1.6, 3] : [0]) {
    let x = moves ? PARTS[n][1] * 200 : to, there = !moves, quiet = 0, nothing = 0, first = 0;
    const s = newBrow(easy, x), d = x < 0 ? 1 : -1, dt = 1 / 30;
    s.n = n; s.y = n * BROW.notch; s.here = here; s.three.forEach((q, i) => { q.x = Math.max(-224, Math.min(224, x + d * BROW.gap * (i + 1))); });
    places++;
    while (s.t < 60 && s.n === n && !s.done) {
      let dir = 0;
      const y = s.y, lost = s.lost;
      if (!there && s.part && s.part.t > breathOf(s) + wait) { dir = Math.sign(to - x); if (Math.abs(to - x) < 10) { there = true; dir = 0; } }
      x = Math.max(-BROW.edge, Math.min(BROW.edge, x + (dir * 285 + slopeOf(s)) * dt));
      const ev = stepBrow(s, dt, x, false, dir !== 0), news = (s.still >= BROW.still && !s.moved) || s.y !== y || s.lost !== lost || s.back > 0 || (!!s.part && s.part.t < breathOf(s) + 0.4) || !there;
      quiet = news ? 0 : quiet + dt; nothing = news || ev.includes('step') ? 0 : nothing + dt;
      if (!first && (s.lost || s.n > n)) first = s.t;
      ends = Math.max(ends, quiet); worst = Math.max(worst, nothing);
    }
    // (and it never slides and tips for ever, and nobody waits for ever: wherever he stands and does nothing more, he gets home; who has not tried anything at all since the hand showed, too: after 8 s off level the three
    //  walk across by themselves (the lead, 9:12 PM))
    const untouched = !moves || s.lost > 2;
    assert.ok(s.n > n && s.t < (untouched ? 34 : 30) && s.lost <= 4, `${easy ? 'Easy' : 'Normal'}, ${PARTS[n][0]}, at ${to} after ${wait}, ${moves ? 'moved' : 'never moved'}: ${s.lost} slides in ${s.t.toFixed(0)} s, part ${s.n}`);
    // (one who never moves at all: it has gone home or over by itself)
    if (!moves) never = Math.max(never, first || 60);
  }
  console.log(`  ${places} places: something happens after ${worst.toFixed(1)} s at the most; it sinks or goes over after ${ends.toFixed(1)} s at the most; for one who never moves ${never.toFixed(1)} s from the start of the part`);
  assert.ok(never < 14, `never moves: ${never}`);
  assert.ok(worst < 4 && ends < 9, `${worst}, ${ends}`);
});

test('on the engine: who walks to the middle and stands there is helped by the three, or it goes over and comes again; never hurt, never off it', () => {
  const t = toy('normal'), hp = t.sim.p.hp;
  while (t.x() < 0) t.sim.frame({ right: true });
  // (from here on he never touches his thumb: the three do it all)
  for (let i = 0; i < 30 * 150; i++) { t.sim.frame({}); assert.ok(Math.abs(t.x()) <= BROW.edge + 0.01); }
  assert.ok((t.room.run.lost >= 2 || t.room.run.done) && t.sim.p.hp === hp, `${t.room.run.lost}`);
  assert.ok(t.room.log.some((q) => q.what === 'slides') && t.room.log.some((q) => q.what === 'again') && t.room.run.done > 0, `${t.room.run.n}`);
});

test('he comes in on the ledge, level with the face: nothing begins till all four are on it; then the ledge is gone and he is kept on the face', () => {
  const t = toy('normal'), e = t.sim.e as unknown as { platforms: Array<{ id: number; broken?: boolean }> }, ledge = () => !e.platforms.find((q) => q.id === t.room.at.ledge)!.broken;
  for (let i = 0; i < 150; i++) t.sim.frame({});
  assert.equal(t.room.log.length, 0); assert.ok(ledge() && t.x() < -250);
  while (!t.room.log.length && t.sim.t < 20) t.sim.frame({ right: t.x() < 0 });
  assert.ok(t.room.run.three.every((q) => q.x > -BROW.half));
  for (let i = 0; i < 30; i++) t.sim.frame({ left: true });
  assert.ok(!ledge() && t.x() >= -BROW.edge - 0.01);
  // (and one who stops with his toes on it, the three still on the ledge: it begins all the same, and they are never left)
  const u = toy('normal');
  while (u.x() < -205) u.sim.frame({ right: true });
  for (let i = 0; i < 90; i++) u.sim.frame({});
  assert.ok(u.room.log.length && u.room.run.three.every((q) => q.x > -BROW.half));
});

test('any thumb, hops and all: he stays on the face, his feet on it, for a minute', () => {
  for (let k = 0; k < 30; k++) {
    const rnd = roll(k + 500), t = walkIn(toy(k % 2 ? 'easy' : 'normal')), hp = t.sim.p.hp;
    let pad: Record<string, boolean> = {}, n = 0;
    for (let i = 0; i < 30 * 60; i++) {
      if (n-- <= 0) { const z = rnd(); pad = z < 0.4 ? { left: true } : z < 0.8 ? { right: true } : z < 0.9 ? { down: true } : {}; n = Math.floor(rnd() * 30); }
      const hop = rnd() < 0.06; t.sim.frame({ ...pad, press: hop, jump: hop || rnd() < 0.5 });
      const p = t.sim.p, on = surface(t.room.run, t.x());
      assert.ok(Math.abs(t.x()) <= BROW.edge + 0.01 && p.y - t.room.at.y < on + 14 && p.y - t.room.at.y > topOf(t.room.run) - 330 && p.hp === hp, `hand ${k}, ${t.sim.t.toFixed(1)} s: ${t.x().toFixed(0)}, ${(p.y - t.room.at.y).toFixed(0)}, the face at ${on.toFixed(0)}`);
    }
  }
});

test('the end: he is whole, no thumb moves Pokey till the eyes are open; two seconds of nothing else, the words, and it is over by itself; from the eyes on his thumb is free', () => {
  const { t } = play('sure', 3, 'normal'), e = t.sim.e as unknown as { exitTotemReached: boolean };
  assert.ok(END.good - END.eyes[1] >= 1.99, 'two seconds for the eyes');
  while (t.room.run.done < END.back[0] + 0.1) t.sim.frame({});
  const x = t.x();
  while (t.room.run.done < END.eyes[1] - 0.1) { t.sim.frame({ right: true, press: Math.floor(t.sim.t * 30) % 20 === 0 }); assert.ok(!e.exitTotemReached); }
  assert.ok(Math.abs(t.x() - x) < 6, `${x} ${t.x()}`);
  // (to the side where there is room)
  const d = x > 0 ? -1 : 1;
  while (t.room.run.done < END.over - 0.1) { t.sim.frame(d > 0 ? { right: true } : { left: true }); assert.ok(!e.exitTotemReached); }
  assert.ok((t.x() - x) * d > 60);
  for (let i = 0; i < 20; i++) t.sim.frame({});
  assert.ok(e.exitTotemReached);
});

test('sideways he sees his body built: each part goes on to the others in the picture, he in it too, and nothing begins or tips till the view is in again (READ-2)', () => {
  for (const [w, h] of [[844, 390], [740, 360], [667, 375]]) {
    let set = false, feet = 0; const seen = new Set<number>();
    const { s } = play('ordinary', 4, 'normal', (t) => {
      const e = t.sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, c = e.camera, r = t.room, q = r.run;
      if (!set) { set = true; e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom(); return; }
      if (q.rest <= 0) return;
      assert.ok(!q.part && !q.over && c.y < t.sim.p.y - 80, `${w}: he is out of it`);
      assert.ok(Math.abs(c.x + c.viewportWidth / 2 - r.at.x) < 60, `${w}: the view slides off to the side, ${(c.x + c.viewportWidth / 2 - r.at.x).toFixed(0)}`);
      // (it lies: 1 s after it dropped; all of it is in the picture)
      const fell = (r as unknown as { look: { fell: number[] } }).look.fell[q.n - 1], [n] = PARTS[q.n - 1], high = { foot: 64, knee: 84, belt: 54, chest: 150, hand: 58 }[n];
      if (q.t - fell >= 1 && c.y + c.viewportHeight > r.at.y + PLACE[n] + high * 0.6) seen.add(q.n);
      // (the feet, the first of all: a full second, whole, and clear of the edge)
      if (q.n === 1 && q.t - fell >= 1 && c.y + c.viewportHeight > r.at.y + FLOOR + 60) feet += 1 / 30;
    });
    assert.ok(s.done); assert.deepEqual([...seen], [1, 2, 3, 4], `${w} by ${h}`); assert.ok(feet >= 1, `${w} by ${h}: the feet for ${feet.toFixed(2)} s`);
  }
});

test('the view: the whole face, him and both walls in it all the way down, still beside it; and at the end all of him, both ways up', () => {
  for (const [w, h] of [[360, 640], [390, 844], [844, 390], [740, 360], [667, 375]]) {
    let set = false, feet = 0;
    const see = (t: ReturnType<typeof toy>) => {
      const e = t.sim.e as unknown as { updateCamera(): void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number } }, c = e.camera, r = t.room;
      if (!set) { set = true; e.updateCamera = (GameEngine.prototype as unknown as { updateCamera(): void }).updateCamera.bind(e); e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom(); return; }
      if (r.run.t < 2) return;
      const at = `${w} by ${h}, ${r.run.t.toFixed(1)} s`, y = r.at.y + topOf(r.run), whole = r.run.done > END.eyes[0];
      assert.ok(c.x <= r.at.x - FACE.hall / 2 + 4 && c.x + c.viewportWidth >= r.at.x + FACE.hall / 2 - 4, `${at}: a wall is out of it: ${(c.x - r.at.x).toFixed(0)}, ${c.viewportWidth.toFixed(0)}`);
      assert.ok(c.y < y - 95 && c.y + c.viewportHeight > y + FACE.h + 40, `${at}: the face is cut: ${(c.y - y).toFixed(0)}, ${c.viewportHeight.toFixed(0)}`);
      // (sideways the board with the way hangs over him, 68 px of the screen: his head and the three's spears, 88 px over the stone, stay out from under it, the view wide open too)
      const clear = (y - 88 - c.y) * e.zoom - 68;
      if (w > h && !r.run.done) { assert.ok(clear > 0, `${at}: his head is ${(-clear).toFixed(0)} px under the board`); if (r.run.n === 1 && c.y + c.viewportHeight * 0.97 > r.at.y + FLOOR) feet += 1 / 30; }
      if (whole) assert.ok(c.y < y - 200 && c.y + c.viewportHeight > r.at.y + FLOOR, `${at}: he is not whole in it: ${(c.y - y).toFixed(0)}, foot ${(c.y + c.viewportHeight - r.at.y - FLOOR).toFixed(0)}`);
    };
    const { t } = play('sure', 5, 'normal', see);
    while (t.room.run.done < END.over - 0.1) { t.sim.frame({}); see(t); }
    // (the lead, 9:12 PM: a full second)
    if (w > h) assert.ok(feet >= 1, `${w} by ${h}: the giant's feet are in it for ${feet.toFixed(1)} s`);
  }
});

test('how level it lies is seen: the bead rolls to the low side and lies in the gold exactly while it is level; too far slides back softly, the hand stays and little is lost; still for two seconds and not level, the gold blinks; a petal hangs over the face while he waits on the ledge', () => {
  const t = toy('normal');
  t.sim.frame({}); t.sim.frame({});
  const look = (t.room as unknown as { look: { blink: number } }).look;
  const q = t.room.petalAt(); assert.ok(q && Math.abs(q.x - t.room.at.x) < BROW.edge);
  walkIn(t);
  let blinks = 0, was = 9, slid = 0, gold = 0;
  while (t.x() < 170) t.sim.frame({ right: true });
  for (let i = 0; i < 30 * 40 && !t.room.run.done; i++) {
    const s = t.room.run, y = s.y, n = s.n, lost = s.lost, part = s.part;
    t.sim.frame({});
    assert.equal(Math.abs(beadAt(s)) < goldOf(s), Math.abs(s.tilt) < Math.min(0.95, levelOf(s))); assert.ok(goldOf(s) >= gold || s.n > n, 'the gold gets shorter'); gold = goldOf(s);
    if (s.lost > lost) { slid++; assert.equal(s.part, part); assert.ok(s.toY >= n * BROW.notch && s.toY >= y - BROW.less - 2); }
    if (look.blink < was - 1) blinks++;
    was = look.blink;
  }
  assert.ok(slid >= 1 && blinks >= 1, `${slid}, ${blinks}`);
});
