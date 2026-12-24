/** 7-4 in gray (DIRECT-58; direct/level74.ts), on the real engine. The head alone: headRoll.test.ts; his slide as a row: w7SlideRow.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TWO as BODIES } from './twoBodies.ts';
import { chairToy } from './direct/chairsToy.ts';
import { GameEngine } from './engine.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { validateStage } from './levelCheck.ts';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { CLIMB_CLEAR } from './vineTop.ts';
import { flagFurther } from './gen2/tower.ts';
import { rowExtras } from './petals.ts';
import { leanFilter } from './lean.ts';
import { buildCourse, checkSlide, cutCourse, cutFaults, KINDS, ownPetalFaults, SLIDE, SlideSim } from './w7Slide.ts';
import { HOUR_OUT_DEEP } from './hourRow.ts';
import { CUTS_74, HOUSE_74, LEVEL_74, MARKS_74, SAYS_74, SECOND_74, STOREYS_74, level74Layout } from './direct/level74.ts';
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
    const L = level74Layout(s), M = MARKS_74[s], stones = L.beats[1].floors!.filter((f) => f.x1 - f.x0 === HOUSE_74.wall);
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

test('AT THE BOTTOM NOBODY IS HELD (the lead, 12-23): fallen from the second palm or the vine to any spot of the floor, either side, the low palm is held out again within 2 s, and every hand gets up and out', () => {
  for (const s of BOTH) for (const who of ['sure', 'late', 'child', 'slow'] as const) for (const falls of ['palm', 'vine'] as const) for (let dx = -580; dx <= 580; dx += 116) {
    const r = chairToy(LEVEL_74, (q) => { const L = level74Layout(q, true), B = MARKS_74[q].bottom; L.beats[1].standInHeads = [{ n: 0, x: B.x - 200, home: B.x - 330, floor: B.y }, { n: 1, x: B.x + 200, home: B.x + 330, floor: B.y }]; return L; }, s);
    const B = MARKS_74[s].bottom, e = r.e as unknown as { exitOn: boolean; pieces: Array<{ kind: string }> }, pair = (e.pieces.find((q) => q.kind === 'twoBodies') as unknown as { pair: import('./twoBodies.ts').Pair }).pair, h = hand74(r, s, who, 1), name = `${s}, ${who}, off the ${falls} to ${dx}`;
    r.stand(B.x, B.y); let t = 0; for (; t < 1800 && !(falls === 'palm' ? pair.at && r.p.grounded : r.p.climbing && r.p.y < B.y - 500); t++) r.frame(!pair.home(0) ? { left: true } : !pair.home(1) ? { right: true } : h.pad());
    assert.ok(t < 1800 && pair.at, `${name}: never up there`);
    r.p.climbing = false; r.stand(B.x + dx, B.y); let u = 0; while (!pair.held(0) && u < 200) { r.frame({}); u++; } assert.ok(u / 30 <= 2 + 1 / 30, `${name}: its palm after ${(u / 30).toFixed(1)} s`);
    for (t = 0; t < 1800 && !e.exitOn; t++) r.frame(h.pad()); assert.ok(e.exitOn, `${name}: held at ${(r.p.x - B.x).toFixed(0)}, ${(r.p.y - B.y).toFixed(0)}, ${pair.phase}`);
  }
  assert.ok(BODIES.falls + BODIES.stand + BODIES.moves < 2);
});

test('IN THE HALL THE PICTURE IS HIS: no head far down the level asks for it before he has come to them (it pushed him to the left edge)', () => {
  for (const s of BOTH) {
    const r = open74(s, true), e = r.e as unknown as { camFrame: unknown; pieces: Array<{ kind: string; step(dt: number, h: { frame(b: unknown): void }): void }> }, k = e.pieces.find((q) => q.kind === 'head')!, was = k.step.bind(k); let asked = 0;
    k.step = (dt, h) => was(dt, new Proxy(h, { get: (o, p) => (p === 'frame' ? () => { asked++; } : Reflect.get(o, p)) }));
    for (let i = 0; i < 240; i++) r.frame({ right: true, press: i % 36 === 0, jump: i % 36 < 12 }); assert.ok(r.p.x > 1500 && r.p.x < 3300, `${r.p.x}`); assert.equal(asked, 0, s);
    const o = open74(s), a = (o.e as unknown as typeof e).pieces.find((q) => q.kind === 'head')!, go = a.step.bind(a); let near = 0; a.step = (dt, h) => go(dt, new Proxy(h, { get: (q, p) => (p === 'frame' ? () => { near++; } : Reflect.get(q, p)) })); for (let i = 0; i < 30; i++) o.frame({}); assert.ok(near > 20, 'and on the ledge over them it does');
  }
});

test('RAIN TO NOON AS HE COMES OUT (the lead, 12-24; hourRow.ts HourOut): every floor of his ride stands in the rain, the way out in noon, and the line is under the broken edge, over all he falls onto below', () => {
  for (const s of BOTH) {
    const L = level74Layout(s), M = MARKS_74[s], o = L.hourOut!, B = M.bottom;
    assert.ok(M.all.every((f) => f.y + 26 <= o.from), `${s}: a floor of the ride past ${o.from}`); assert.ok(o.to < B.edge && o.from < o.to);
    assert.ok(o.over > B.edge + 30 && o.over < B.edge + 200, `${s}: his head at the edge`); assert.ok(B.y > o.over + HOUR_OUT_DEEP + 300, `${s}: and the floor well below it`);
  }
});
test('IN ITS PLACE THE LEVEL CHECK NAMES NOTHING, both settings: every wall is one piece, no seam of two that reads as a ledge (ENG-W6A, 12-24: it had named seven)', () => {
  const had = DIRECT_LEVELS['7-4'], cfg = { ...generateAllLevels().find((l) => l.id === '7-4')!, objectiveType: 'sprint' as const };
  try {
    DIRECT_LEVELS['7-4'] = { id: '7-4', layouts: [{ normal: level74Layout('normal'), easy: level74Layout('easy') }] };
    for (const s of BOTH) assert.deepEqual(validateStage(generateStage(cfg, s)).errors, [], s);
    // (and no vine tops out in stone, the first floor's loose stones as well: handMade.test.ts asks it of every level in the list)
    for (const s of BOTH) { const st = generateStage(cfg, s); for (const v of st.vines) assert.ok(!st.platforms.some((q) => q.type === 'solid' && !q.broken && v.x >= q.x - CLIMB_CLEAR / 2 && v.x <= q.x + q.width + CLIMB_CLEAR / 2 && v.topY >= q.y - 2 && v.topY < q.y + q.height), `${s}: the vine at ${v.x}`); }
  } finally { if (had) DIRECT_LEVELS['7-4'] = had; else delete DIRECT_LEVELS['7-4']; }
});

test('DRAWN LEAN: this level asks for it; its world goes through the plain filter while a px of it is about a px of the screen, and through the finest again once the view stands far off', () => {
  for (const s of BOTH) assert.equal(level74Layout(s).lean, true);
  // (upright 390 at two to one: the ride at 649 and 812 px wide, the last look over the whole house at 1169; sideways the hall)
  assert.deepEqual([780 / 649, 780 / 812, 780 / 1169, 1688 / 1169].map(leanFilter), ['low', 'low', 'high', 'low']);
});

test('DOWN THERE BEFORE THE HEADS (DIRECT-64, 12-24): through the last hole first and no thumb, both come home by themselves; put back to his flag from any moment down there, he comes down again and out', () => {
  for (const s of BOTH) {
    const to = (stop: (k: ReturnType<typeof headOf>, two: import('./twoBodies.ts').Pair, climbs: boolean) => boolean) => {
      const r = open74(s), k = headOf(r), e = r.e as unknown as { exitOn: boolean; lives: number; pieces: Array<{ kind: string }>; loseLife(why: string): void }, two = (e.pieces.find((q) => q.kind === 'twoBodies') as unknown as { pair: import('./twoBodies.ts').Pair }).pair, h = hand74(r, s, 'late', 3), B = MARKS_74[s].bottom;
      let n = 0; while (n++ < 9000 && !stop(k, two, r.p.climbing)) r.frame(h.pad()); assert.ok(n < 9000, `${s}: never got that far`);
      return { r, e, two, B, k, out: () => { for (let i = 0; i < 4500 && !e.exitOn; i++) r.frame(h.pad()); return e.exitOn; } };
    };
    const open = (k: ReturnType<typeof headOf>) => k.pair.landings[1].open, a = to(open), last = MARKS_74[s].landings[1];
    a.r.stand(last.rest, last.y + 120); let t = 0; while (t++ < 600 && !(a.two.home(0) && a.two.home(1))) a.r.frame({}); assert.ok(t < 600, `${s}: a head stayed up there`); assert.ok(a.out(), `${s}: he first`);
    // (nothing in the level hurts him, so no life is lost down there; it is taken from him here)
    assert.equal((a.r.e as unknown as { enemies: unknown[] }).enemies.length, 0);
    for (const [name, stop] of [['alone', open], ['one home', (_k: unknown, two: import('./twoBodies.ts').Pair) => two.home(0) !== two.home(1)], ['on the vine', (_k: unknown, two: import('./twoBodies.ts').Pair, climbs: boolean) => climbs && two.at]] as const) {
      const q = to(stop); q.r.stand(q.B.x + 40, q.B.y); const lives = q.e.lives; (Object.getPrototypeOf(q.r.e) as typeof q.e).loseLife.call(q.r.e, 'hurt'); for (let i = 0; i < 150; i++) q.r.frame({});
      assert.ok(q.e.lives === lives - 1 && q.r.p.y < last.y, `${s}, ${name}: not put back`); assert.ok(q.out(), `${s}, ${name}: held`);
    }
  }
});

test("A FLAG AT THE HALL'S END, before the floor that breaks (the lead, 12-24): from the start to it, and from each to the next till he is off the slide, under 30 s, both settings", () => {
  for (const s of BOTH) {
    const r = open74(s, true), h = hand74(r, s, 'late', 2), e = r.e as unknown as { currentStage: { checkpoints: Array<{ x: number; y: number; reached?: boolean }> }; slideRun: { phase: string; sim: { flag?: number; z: number; c: { flags: number[] } } }; player: { x: number } };
    const at: number[] = [0], had = new Set<object>(); let passed = 0;
    for (let i = 0; i < 120 * 30 && e.slideRun.phase !== 'out'; i++) {
      r.frame(h.pad()); for (const c of e.currentStage.checkpoints) if (c.reached && !had.has(c)) { had.add(c); at.push(i / 30); }
      const n = e.slideRun.phase === 'slide' ? e.slideRun.sim.c.flags.filter((z) => z <= e.slideRun.sim.z).length : 0; if (n > passed) { passed = n; at.push(i / 30); }
      if (e.slideRun.phase === 'crack') { assert.equal(had.size, 1, `${s}: he ran past it`); assert.equal((r.e as unknown as { checkpoint: { x: number } }).checkpoint.x, e.currentStage.checkpoints[0].x, `${s}: taken, and he would still go back to the start`); }
    }
    assert.equal(e.slideRun.phase, 'out'); assert.ok(at.length >= 4, `${at}`); at.slice(1).forEach((t, i) => assert.ok(t - at[i] < 30, `${s}: ${(t - at[i]).toFixed(1)} s to the flag at ${t.toFixed(1)}`));
    console.log(`    ${s}: flags at ${at.map((t) => t.toFixed(1)).join(', ')} s`);
  }
});

test('EVERY FLAG COUNTS, in the order he meets them, whatever kind of level it is laid as: hall, slide, floor 13, floor 17; and in its place it keeps the petal rules', () => {
  const had = DIRECT_LEVELS['7-4'], old = generateAllLevels().find((l) => l.id === '7-4')!;
  try {
    DIRECT_LEVELS['7-4'] = { id: '7-4', layouts: [{ normal: level74Layout('normal'), easy: level74Layout('easy') }] };
    for (const s of BOTH) for (const objectiveType of ['sprint', 'ascent'] as const) {
      const st = generateStage({ ...old, objectiveType }, s), flags = st.checkpoints!; assert.deepEqual(flags.map((f) => f.y), [580, 510, MARKS_74[s].landings[0].y, MARKS_74[s].all[16].y], `${s}, ${objectiveType}`);
      let at: { x: number; y: number } = { x: st.spawnX, y: st.spawnY }; for (const f of flags) { assert.ok(flagFurther(st, { further: () => false }, f, at), `${s}, ${objectiveType}: the flag at ${f.x}, ${f.y}`); at = f; }
      assert.equal(rowExtras(st.collectibles.filter((c) => c.type === 'flower')).size, 0, `${s}: petals in a solid row`);
    }
  } finally { if (had) DIRECT_LEVELS['7-4'] = had; else delete DIRECT_LEVELS['7-4']; }
});

test("ONE LAST PETAL ON HIS SLIDE to lean over to (ENG-BOTS2's empty 4.6 s; the lead, 12-24): two seconds before the light, to the side, there to be had, on both settings; wrong ones are named", () => {
  for (const s of BOTH) {
    const st = open74(s, true).e as unknown as { slideRun: { st: Record<'normal' | 'easy', ReturnType<typeof buildCourse>> } }, c = st.slideRun.st[s], old = cutCourse(buildCourse(1, s === 'easy'), CUTS_74[s]), last = c.petals.at(-1)!, left = s === 'normal';
    assert.equal(c.petals.length, old.petals.length + 1); assert.deepEqual([last.x, +((c.length - last.z) / c.speed).toFixed(1)], [left ? -SLIDE.lane : SLIDE.lane, 2]);
    // (a thumb that leans over once the middle row is behind him has it before the picture goes white)
    const sim = new SlideSim(c), row = c.petals.at(-2)!; while (sim.z < last.z + 1 && sim.outT < 0) sim.step(1 / 30, { [left ? 'left' : 'right']: sim.z > row.z + 1 } as never); assert.ok(sim.petalsGot.has(c.petals.length - 1), s);
    assert.deepEqual(ownPetalFaults(old, [{ before: 2, lane: 0 }]), []); assert.match(ownPetalFaults(old, [{ before: 0.5, lane: 1 }]).join(), /1\.5 s or more/); const o = old.obstacles.at(-1)!; assert.match(ownPetalFaults(old, [{ before: (old.length - o.z) / old.speed, lane: o.lanes[0] as 0 }]).join(), /within half a second/);
  }
});

test("EASY'S HEARTS lie on bare stone: none in a bed, over a hole, or in the way of a head at rest", () => {
  const st = open74('easy').e as unknown as { collectibles: Array<{ type: string; x: number; y: number }> }, L = MARKS_74.easy.landings, hearts = st.collectibles.filter((c) => c.type === 'heart'); assert.ok(hearts.length >= 3);
  for (const h of hearts) for (const l of L) if (Math.abs(h.y - l.y) < 120) { for (const b of l.beds) assert.ok(Math.abs(h.x - b) > 82 + 14, `the heart at ${h.x} lies in the bed at ${b}`); assert.ok(Math.abs(h.x - l.rest) > 80 + 18, `the heart at ${h.x} hangs over the hole`); }
});

test('NOBODY GOES OUT PAST THE TWO FRIENDS (DIRECT-58, 12-24: holding right in the last fall set him on the edge, and he walked out by the door): however he falls in, and however late, he comes down to them; the loose stones give way once they stand up with him there, and he gets out', () => {
  const ways: Record<string, (i: number) => object> = { right: () => ({ right: true }), left: () => ({ left: true }), up: () => ({ up: true }), 'right, leaf': () => ({ right: true, jump: true }), 'up, jump': () => ({ up: true, jump: true }), 'right, twice': (i) => ({ right: true, jump: i % 10 < 7, press: i === 6 }), 'right, late': (i) => (i > 9 ? { right: true, jump: true, press: i === 10 } : {}) };
  for (const s of BOTH) for (const late of [0, 14]) for (const from of [-60, 0, 60]) for (const [name, pad] of Object.entries(ways)) {
    const r = open74(s), k = headOf(r), h = hand74(r, s, 'sure', 1), e = r.e as unknown as { exitOn: boolean; pieces: Array<{ kind: string }> }, two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as { row: { stones: number }; pair: import('./twoBodies.ts').Pair }, who = `${s}, ${name}, from ${from}, ${late} s late`;
    let n = 0; while (n++ < 9000 && !k.pair.landings[1].open) r.frame(h.pad()); const L = MARKS_74[s].landings[1], B = MARKS_74[s].bottom, stones = r.platforms.find((q) => q.id === two.row.stones)!;
    // (late: he stays up on the bare floor beside the hole while both go home, and they are whole and stand)
    if (late) { r.stand(L.rest - 180, L.y); for (let i = 0; i < late * 30; i++) r.frame({}); assert.ok(two.pair.home(0) && two.pair.home(1), who); }
    assert.ok(!stones.broken, `${who}: open before he has been down`); r.stand(L.rest + from, L.y + 4); let t = 0; for (; t < 300 && !(r.p.grounded && r.p.y > B.y - 6); t++) { r.frame(pad(t) as never); assert.ok(!e.exitOn && !r.p.climbing, `${who}: past them`); if (r.p.grounded && r.p.y < L.y + 60) r.stand(L.rest, L.y + 40); }
    assert.ok(t < 300, `${who}: he is at ${(r.p.x - L.rest).toFixed(0)}, ${r.p.y.toFixed(0)}`);
    if (from === 0) { for (t = 0; t < 1800 && !e.exitOn; t++) r.frame(h.pad()); assert.ok(e.exitOn && stones.broken, `${who}: not out`); }
  }
});

test('BY THE LOOSE STONES NOBODY IS CAUGHT (the lead, 12-24): set down anywhere about them and over them he never hangs between them and the landing, and gets down; once fallen they stay fallen, through a lost life as well', () => {
  for (const s of BOTH) {
    const r = open74(s), k = headOf(r), h = hand74(r, s, 'sure', 1), e = r.e as unknown as { exitOn: boolean; lives: number; pieces: Array<{ kind: string }>; loseLife(why: string): void }, two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as { row: { stones: number }; pair: import('./twoBodies.ts').Pair };
    let n = 0; while (n++ < 9000 && !k.pair.landings[1].open) r.frame(h.pad()); const L = MARKS_74[s].landings[1], B = MARKS_74[s].bottom, st = () => r.platforms.find((q) => q.id === two.row.stones)!;
    assert.deepEqual([st().y, st().y + st().height], [L.y, B.edge], 'no room over them, none under');
    // (the friends held still meanwhile, or they would stand up and the stones be gone; down there: on the floor, or on a head that lies on it)
    const piece = two as unknown as { step?: unknown }, low = B.y - 134; piece.step = () => {};
    for (let x = st().x - 60; x <= st().x + st().width + 60; x += 6) for (let y = L.y - 90; y < B.edge; y += 30) {
      if (x > st().x - 22 && x < st().x + st().width + 22 && y > L.y) continue; if (x > st().x + 20 && y > L.y) continue; // (in the stones, or in the landing's own floor)
      r.stand(x, y); for (let i = 0; i < 40; i++) r.frame({ right: true }); for (let i = 0; i < 120 && r.p.y < low; i++) r.frame({ left: r.p.x > L.rest + 6, right: r.p.x < L.rest - 6 }); assert.ok(r.p.y >= low && !st().broken, `${s}: set down at ${(x - L.rest).toFixed(0)}, ${y}, he is at ${(r.p.x - L.rest).toFixed(0)}, ${r.p.y.toFixed(0)}`);
    }
    delete piece.step; for (let i = 0; i < 3000 && !st().broken; i++) r.frame(h.pad()); assert.ok(st().broken && r.p.y > B.edge + 100, `${s}: they fell with him down there`);
    const lives = e.lives; (Object.getPrototypeOf(r.e) as typeof e).loseLife.call(r.e, 'hurt'); for (let i = 0; i < 150; i++) r.frame({}); assert.ok(e.lives === lives - 1 && r.p.y < L.y && st().broken, `${s}: back at his flag, and they stand again`);
    for (let i = 0; i < 4500 && !e.exitOn; i++) r.frame(h.pad()); assert.ok(e.exitOn && st().broken, s);
  }
});
