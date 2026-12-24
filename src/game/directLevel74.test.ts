/** 7-4 in gray (DIRECT-58; direct/level74.ts), on the real engine. The head alone: headRoll.test.ts; his slide as a row: w7SlideRow.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from './engine.ts';
import { buildCourse, checkSlide, cutCourse, cutFaults, KINDS } from './w7Slide.ts';
import { CUTS_74, MARKS_74, SAYS_74, SECOND_74, STOREYS_74, level74Layout } from './direct/level74.ts';
import { climb74, hand74, headOf, open74, out74, ride74 } from '../../tools/difficulty/level74Hand.ts';

const BOTH = ['normal', 'easy'] as const;

test('eighteen floors: no floor without a question (a bar on it, or the next one goes the other way), no bar before the eighth, two landings', () => {
  assert.equal(STOREYS_74.length, 18);
  assert.deepEqual(STOREYS_74.flatMap((q, k) => (q.land ? [k + 1] : [])), [13, 18]);
  STOREYS_74.forEach((q, k) => {
    if (q.land || k === STOREYS_74.length - 1) return;
    const next = STOREYS_74[k + 1];
    // (the meeting and the two after it ask in another way: there the second head wakes, and runs on ahead)
    assert.ok(q.bar || next.land || next.way !== q.way || (k >= SECOND_74.k - 1 && k <= SECOND_74.k + 2), `floor ${k + 1}`);
    if (k < 7) assert.equal(q.bar, undefined);
  });
});

test('THE WHOLE OF IT, from the hall to the door: his slide, both heads down 18 floors, both landings open, up by the bodies, out; no heart lost, both settings', () => {
  for (const s of BOTH) {
    const q = ride74(s, 'sure', true);
    assert.ok(q.out, `${s}: at ${q.at}`); assert.equal(q.lost, 0); assert.equal(q.opens.length, 2); assert.equal(q.floors.length, 19);
  }
});

test('ONE THAT FORGETS A HEAD, ONE THAT NEVER CHANGES OVER, an ordinary hand and a child: all of them get out, both settings', () => {
  for (const s of BOTH) for (const who of ['forgets', 'never', 'late', 'child'] as const) { const q = ride74(s, who, false, 2, 900); assert.ok(q.out, `${s}, ${who}: at ${q.at} after ${q.s.toFixed(0)} s`); }
});

test('UNDER EVERY OPENING A VINE: wherever a head can come down he climbs up again, floor by floor, in six seconds or so', () => {
  for (const s of BOTH) { level74Layout(s); MARKS_74[s].vines.forEach((v, i) => { const t = climb74(s, i); assert.ok(t < 8, `${s}, back up to floor ${v.from + 1}: ${t}`); }); }
});

test('nobody falls out of the house: off any floor, any way, as far as he can go, he lands on the floor below', () => {
  for (const s of BOTH) {
    level74Layout(s);
    MARKS_74[s].all.forEach((f, k) => {
      if (k === MARKS_74[s].all.length - 1) return;
      for (const d of [-1, 1] as const) {
        const r = open74(s), low = MARKS_74[s].all[k + 1], top = headOf(r).row.path[0].y;
        r.stand(f.x + (f.way ? f.way * 150 : 180 * d), f.y);
        let deep = r.p.y;
        for (let t = 0; t < 75; t++) { r.frame({ right: d > 0, left: d < 0, jump: t % 40 < 20, press: t % 40 === 0 || t % 40 === 11 }); deep = Math.max(deep, r.p.y); }
        assert.ok(r.p.y > top - 700 && deep <= low.y + 346, `${s}, floor ${k + 1}, ${d > 0 ? 'right' : 'left'}: he is at ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}, the floor below at ${low.y}`);
      }
    });
  }
});

test("A WALL WHERE ANYBODY COULD LEAP OUT (ENG-W6BASKET's rule): at the closed end of every floor from the second on and both sides of a landing, up to the floor over it; 220 px higher where that floor opens", () => {
  for (const s of BOTH) {
    const L = level74Layout(s), M = MARKS_74[s], stones = L.beats[1].floors!.filter((f) => f.x1 - f.x0 <= 30);
    M.all.forEach((f, k) => {
      if (!k) return;
      const over = M.all[k - 1], land = M.landings.find((q) => q.y === f.y);
      const at = land ? [Math.min(...land.beds) - 94, Math.max(...land.beds) + 94] : [f.x - f.way * (274 - 180 + (STOREYS_74[k].shut ?? 180))];
      for (const x of at) {
        const d = x < f.x ? -1 : 1, top = over.way === d ? over.y - 220 : over.y + 26;
        for (let y = f.y - 1; y > top; y -= 20) assert.ok(stones.some((q) => (d < 0 ? q.x1 === x : q.x0 === x) && q.y <= y && q.y + q.thin! >= y), `${s}, floor ${k + 1}: no wall at ${x}, ${y}`);
      }
    });
  }
});

test('HOWEVER LONG HE THINKS, he comes off every floor (the lead, 12-23): 0.3 to 5 s before every word, even and uneven, now and then a wrong one; and the giant takes the two back five times at the most, where it was twelve', () => {
  const even = [0.3, 0.7, 1, 1.4, 1.7, 2, 2.3, 2.6, 3, 3.5, 4, 5].map((t) => [t, t] as [number, number]), uneven: Array<[number, number]> = [[0.3, 2], [0.3, 5], [1.6, 2.4], [2, 3], [2, 4], [2.5, 5]];
  for (const s of BOTH) for (const who of ['sure', 'slow'] as const) for (const pace of [...even, ...uneven]) for (const seed of [1, 2]) {
    const q = ride74(s, who, false, seed, 600, pace), name = `${s}, ${who}, ${pace.join(' to ')} s, ${seed}`; assert.ok(q.out, `${name}: ${q.at}`); assert.equal(q.lost, 0, name); assert.ok((q.did.yawn ?? 0) <= 5, `${name}: taken back ${q.did.yawn} times`);
  }
});

test('THE BOTTOM: both bodies whole, any hand goes up by their palms and their vine to the broken edge and out along it (stand-in heads)', () => {
  for (const s of BOTH) for (const who of ['sure', 'late'] as const) { const t = out74(s, who); assert.ok(t < 40, `${s}, ${who}: ${t}`); }
});

test("his five lines, the lead's words to the letter, each once and on its moment", () => {
  assert.deepEqual(SAYS_74.map((q) => q[1]), ['Lean now, for the next floor.', 'No, no. My fault.', 'Oh. There are two of you.', "Somebody's still up there.", 'Both at the same time.']);
  const heard = new Set<string>();
  for (const [who, seed] of [['child', 1], ['child', 3], ['never', 1], ['never', 2], ['never', 3]] as const) {
    const r = open74('normal'), h = hand74(r, 'normal', who, seed), e = r.e as unknown as { exitOn: boolean };
    for (let t = 0; t < 27000 && !e.exitOn; t++) r.frame(h.pad());
    const said = r.said.map((q) => q.text).filter((t) => SAYS_74.some((q) => q[1] === t)); assert.equal(new Set(said).size, said.length, `twice: ${said.join(' | ')}`); for (const t of said) heard.add(t);
  }
  assert.deepEqual(SAYS_74.map((q) => q[1]).filter((t) => !heard.has(t)), [], 'never said');
});

test('HIS SLIDE AT HALF ITS LENGTH (the lead: 55 to 65 s): every lesson kept with its line before it and once more after it, a flag at every join; the whole course untouched', () => {
  for (const easy of [false, true]) {
    const all = buildCourse(1, easy), was = JSON.stringify(all), c = cutCourse(all, CUTS_74[easy ? 'easy' : 'normal']), t = (z: number) => z / c.speed;
    assert.ok(t(c.length) >= 55 && t(c.length) <= 65, `${t(c.length)} s`); assert.deepEqual(checkSlide(c), []); assert.equal(JSON.stringify(all), was); assert.equal(cutCourse(all), all);
    assert.deepEqual(c.lines.map((l) => l.id), all.lines.map((l) => l.id));
    for (const kind of Object.keys(KINDS) as Array<keyof typeof KINDS>) {
      const mine = c.obstacles.filter((o) => o.kind === kind), said = c.lines.find((l) => l.id === kind)!; assert.ok(mine[0].taught && mine.length >= (easy && kind === 'column' ? 1 : 2), `${kind}: ${mine.length}`);
      const before = t(mine[0].z) - t(said.z); assert.ok(before > 2 && before < 2.4, `${kind}: his line ${before.toFixed(1)} s before`);
    }
    const flags = [0, ...c.flags.map(t)]; flags.slice(1).forEach((f, i) => assert.ok(f - flags[i] < 21, `${f - flags[i]} s to the flag at ${f}`));
    // planted: a cut through a thing, a lesson cut away, one out of order, the light cut
    for (const [cut, says] of [[[[8, 9]], /through a head/], [[[20, 24]], /it is the one that teaches/], [[[30, 29]], /in order/], [[[100, 109]], /the light/]] as const) assert.ok(cutFaults(all, cut).some((w) => says.test(w)), `${JSON.stringify(cut)}: ${cutFaults(all, cut).join('; ')}`);
  }
});

test("ON A BRAND-NEW SAVE NO BEGINNER'S LESSON COMES WHILE A HEAD CARRIES HIM: his own lines have the ride (the lead, 12-23)", () => {
  const r = open74('normal'), k = headOf(r), h = hand74(r, 'normal', 'late', 4), e = r.e as unknown as { exitOn: boolean; lessonSeen: Set<string> | null; lessonTick(): void; updateCamera(): void; resizeCanvas(): void; callbacks: { onLesson?: (id: string) => void } }, on: string[] = [], off: string[] = [];
  // (the harness has the lessons and the camera off)
  const own = GameEngine.prototype as unknown as { lessonTick(): void; updateCamera(): void }; e.lessonTick = own.lessonTick.bind(e); e.updateCamera = own.updateCamera.bind(e); e.resizeCanvas();
  e.lessonSeen = new Set(); e.callbacks.onLesson = (id) => { (k.carries() ? on : off).push(id); };
  let rode = 0; for (let t = 0; t < 27000 && !e.exitOn; t++) { r.frame(h.pad()); rode += Number(k.carries()); }
  assert.ok(e.exitOn); assert.ok(rode > 60 * 30, `${rode / 30} s on them`); assert.deepEqual(on, []); assert.ok(off.length > 0, 'and on his own feet they still come');
});

test('IT DOES NOT PLAY ITSELF (READ-1; the lead, 12-23): with no thumb for a minute he has not got past the second floor, whether he woke the head and let go, or held on till he was on it, both settings', () => {
  for (const s of BOTH) for (const held of [0, 4, 45]) {
    const r = open74(s), k = headOf(r); for (let t = 0; k.on !== 'on' && t < 90; t++) r.frame({ right: true });
    for (let i = 0; i < 6; i++) r.frame({}); for (let i = 0; i < held; i++) r.frame({ right: true }); for (let i = 0; i < 60 * 30; i++) r.frame({});
    assert.ok(k.ball.k <= 1 && k.on === 'on', `${s}, ${held} frames: floor ${k.ball.k + 1}`); assert.equal(k.ball.asks, held > 0);
  }
});

test('THE VINE INTO A LANDING lets him jump past it: a jump with any lean to a side goes by, straight up takes it', () => {
  for (const s of BOTH) {
    const M = (level74Layout(s), MARKS_74[s]);
    for (const L of M.landings) {
      const v = M.vines.find((q) => q.bottom < L.y && q.bottom > L.y - 20)!; assert.equal(v.straight, true);
      const goes = (x: number, pad: (t: number) => object) => { const r = open74(s); const p = r.p as unknown as { climbing: boolean }; r.stand(x, L.y); for (let t = 0; t < 40; t++) { r.frame(pad(t)); if (p.climbing) return true; } return false; };
      for (const d of [-1, 1] as const) for (const from of [160, 110, 60, 20]) for (const again of [8, 14, 99]) assert.equal(goes(v.x - d * from, (t) => ({ right: d > 0, left: d < 0, jump: true, press: t === 6 || t === 6 + again, up: t >= 6 })), false, `${s}, ${d} from ${from}, again ${again}`);
      assert.equal(goes(v.x + 4, (t) => ({ up: true, jump: t > 0, press: t === 1 })), true, `${s}: straight up`);
    }
  }
});
