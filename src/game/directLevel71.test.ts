/**
 * 7-1 THE OPEN DOOR, the road in gray (direct/level71.ts): what the join must keep, and that hands get through it. (DIRECT-64)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BACK_71, build71, LOW_71, KEEP_71, LINE_71, LONG_71, LOOSE_71, PETALS_71, STARTS_71, WALL_71, WIDE_71, Y71 } from './direct/level71.ts';
import { SEVEN } from './direct/openDoorHarness.ts';
import { NINE } from './direct/crackHarness.ts';
import { longRun, playRoad, road71, FACES } from '../../tools/difficulty/road71Hand.ts';
import { floorAt, Hand } from '../../tools/difficulty/crackHand.ts';
import { overUnasked, Runner } from '../../tools/difficulty/openDoorHand.ts';
import { WALL_H } from './physics.ts';
import { stuck71 } from '../../tools/difficulty/road71Stuck.ts';
import { walkUnderSlotsAll } from './levelCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { LESSON_DOT, lessonDotLine } from './lessons.ts';
import type { Setting } from './direct/lay.ts';

const BOTH = ['normal', 'easy'] as const;
/** how high he gets, leaf and all (px): ENG-STEPFOOT flew it */
const UP: Record<Setting, number> = { normal: 194, easy: 214 };

test('it lays on both settings, and every place the toy page starts at stands on a floor', () => {
  for (const s of BOTH) {
    const { sim } = road71(s);
    for (const [k, at] of Object.entries(STARTS_71)) assert.ok(sim.platforms.some((q) => Math.abs(q.y - at.floor) < 2 && at.x > q.x + 10 && at.x < q.x + q.width - 10), `${s}: no floor under the start '${k}'`);
  }
});

test('what the join must keep (ENG-STEPFOOT): he starts between the petal and the toe; the stone over each gate is as wide as the gate; the hard room has its air', () => {
  assert.ok(SEVEN.spawn > SEVEN.one.petal && SEVEN.spawn < SEVEN.one.toe);
  assert.ok(Y71.top - NINE.tall >= 190 && Y71.width - (Y71.room + NINE.w) >= 160);
  const L = build71('normal'), floors = L.beats.flatMap((b) => b.floors ?? []);
  for (const f of L.beats.flatMap((b) => b.faces ?? [])) if (f.answer?.gate) {
    const { x, floor, gate, w = 36 } = f.answer, over = floors.filter((q) => q.x0 < x && q.x1 > x && Math.abs(q.y + (q.thin ?? 0) - (floor - gate)) < 2);
    assert.ok(over.some((q) => q.x1 - q.x0 === w || q.x1 - q.x0 > 200), `the gate at ${x}: the stone over it is ${over.map((q) => q.x1 - q.x0)} wide, it is ${w}`);
  }
});

test('no stone of a height the painter has none of, between 50 and 90 (paintcheck, REL-52); what he hops over is a wall to him still', () => {
  for (const s of BOTH) {
    const low = build71(s).beats.flatMap((b) => b.floors ?? []).filter((f) => f.thin !== undefined && f.thin > 50 && f.thin < 90);
    assert.deepEqual(low.map((f) => `x ${f.x0}: ${f.thin}`), [], s);
  }
  assert.ok(LOW_71 >= WALL_H);
});

test('beat 6: from between its two gates, both shut, he gets back out over the first one\'s stone, by the step; and nobody gets in that way', () => {
  const N = Y71.in + SEVEN.six.nearGate, S = Y71.in + SEVEN.six.out[0], G = Y71.ground;
  for (const s of BOTH) {
    const seen = road71(s), { sim } = seen, h = new Runner(seen, 0, 1), step = floorAt(sim, S + 35, G - 100);
    sim.stand(N + 60, G);
    assert.ok(h.hop(step), `${s}: not on to the step`);
    let out = 0, n = 0;
    for (let again = 6; again <= 20; again += 2) { sim.stand(S + 20, G - 100); n++; for (let k = 0; k < 90 && sim.p.x > N - 40; k++) h.frame({ left: true, jump: true, press: k === 0 || k === again }); if (sim.p.x <= N - 40) out++; }
    assert.ok(out >= n - 1, `${s}: ${out} of ${n} plain double flicks take him back out`);
    assert.equal(h.hurt, 0);
    const q = overUnasked(seen, G, [{ x0: Y71.in + SEVEN.six.near - 40, x1: Y71.in + SEVEN.six.near + 40, up: SEVEN.up }, { x0: Y71.in + 4070, x1: Y71.in + 4262, up: 0 }], N + 60, 12, 2);
    assert.deepEqual(q.over, [], `${s}, ${q.tries} tries`);
    assert.ok(q.tries - q.asked > 100);
  }
});

test('the last gate\'s stone runs up out of the world: no end of it in the sky over the way out (the lead, 12-24)', () => {
  for (const s of BOTH) { const x = Y71.keep + KEEP_71.gate, over = road71(s).sim.platforms.find((q) => Math.abs(q.x + q.width / 2 - x) < 1 && Math.abs(q.y + q.height - (Y71.last - KEEP_71.tall)) < 1)!; assert.ok(over && over.y < 0, `${s}: its top is at y ${over?.y}`); }
});

test('nobody gets on to the quiet end but by the hard room: over the road and over Q\'s shelf it is higher than he jumps', () => {
  for (const s of BOTH) assert.ok(Y71.ground - Y71.last > 0 && Y71.top - KEEP_71.shelf[2] - Y71.last > UP[s] + 12, `${s}: ${Y71.top - KEEP_71.shelf[2] - Y71.last} px over the shelf`);
});

test('the wall: each step a hop, no two at once, and no way over it from the ground', () => {
  for (const s of BOTH) assert.ok(WALL_71.step < UP[s] - 40 && WALL_71.step * 2 > UP[s], s);
});

test('hands play it from the start to the door: sure, ordinary and child, both settings; no heart lost; over two minutes for who knows it', () => {
  for (const s of BOTH) for (const who of ['sure', 'ordinary', 'child'] as const) for (const seed of [1, 2, 3]) {
    const r = playRoad(s, who, seed, undefined, true);
    assert.ok(r.done, `${s} ${who} ${seed}: ended at ${r.at}`);
    assert.equal(r.hurt, 0);
    assert.ok(r.seconds > 120, `${s} ${who} ${seed}: ${r.seconds.toFixed(0)} s`);
  }
});

test('who runs past Q finds its gate shut at the end, and the last tile under his feet opens it', () => {
  for (const s of BOTH) assert.ok(playRoad(s, 'ordinary', 4, undefined, true, true).done, s);
});

test('J: no one frame decides it for a sure hand (0.15 s more on the face is still in time); it stays a place to judge: an ordinary hand is late now and then, a child about once in two; on Easy never', () => {
  const late = (s: Setting, who: 'sure' | 'ordinary' | 'child', n: number, more = 0) => Array.from({ length: n }, (_, k) => longRun(s, who, k + 1, more)).filter((q) => !q).length;
  for (const more of [0, 1 / 30, 0.1, 0.15]) assert.ok(late('normal', 'sure', 40, more) <= 1, `a sure hand, ${more.toFixed(2)} s more: ${late('normal', 'sure', 40, more)} of 40 late`);
  const o = late('normal', 'ordinary', 100), c = late('normal', 'child', 60) / 60;
  assert.ok(o >= 1 && o <= 20, `an ordinary hand: ${o} of 100 late`);
  assert.ok(c > 0.25 && c < 0.65, `a child: ${(c * 100).toFixed(0)} of 100 late`);
  for (const who of ['ordinary', 'child'] as const) assert.equal(late('easy', who, 24), 0, who);
  assert.ok(LONG_71.rest.easy > LONG_71.rest.normal);
});

test('J: who is late sees the gate shut before him, goes back and asks again; never late nine times', () => {
  for (const who of ['ordinary', 'child'] as const) { const n = Array.from({ length: 12 }, (_, k) => playRoad('normal', who, k + 1, undefined, true).lost); assert.ok(Math.max(...n) <= 3, `${who}: ${Math.max(...n)} times late`); }
});

test('K: who waits on the tile goes down with it, holds the face down, and comes up again to where the tile is whole: never stuck', () => {
  for (const s of BOTH) {
    const v = road71(s), { sim } = v, X = Y71.k, top = Y71.top;
    Object.assign(sim.p, { x: X + BACK_71.home, y: top, vx: 0, vy: 0, grounded: true });
    const until = (pad: object, fn: () => boolean, t: number) => { for (let k = 0; k < t * 30 && !fn(); k++) sim.frame(pad); return fn(); };
    assert.ok(until({ right: true }, () => sim.p.x > X + BACK_71.tile[0] + 40, 4), 'on to the tile');
    assert.ok(until({}, () => sim.p.y > top + 100 && sim.p.grounded, 5), `${s}: he waited and it did not let him down`);
    assert.ok(until({}, () => v.face.runs[FACES.back].phase === 'rest', 5), `${s}: the tile lies on the face and its gate is shut`);
    // (round by the ledge on the left)
    assert.ok(until({ left: true }, () => sim.p.x < X + 60, 6), 'to the ledge');
    const h = new Hand(v, 0.35, 1);
    assert.ok(h.climb([floorAt(sim, X + 50, top + BACK_71.deep), floorAt(sim, X + 40, top + BACK_71.deep - BACK_71.ledge), floorAt(sim, X + 60, top)], 12), `${s}: no way up out of the pit (y ${sim.p.y.toFixed(0)})`);
    assert.ok(until({ right: true }, () => sim.p.x > X + BACK_71.home - 10, 4) && until({}, () => v.crack.runs.every((q) => q.phase !== 'down'), 3), `${s}: home, and the tile is not whole`);
  }
});

test('from every fall he gets back: he stands still on each tile of 4b, of the wall and of the loose road, goes down with it, and the way back is there and every tile whole', () => {
  type Row = { name: string; tiles: Array<[number, number]>; low: Array<[number, number]>; /** the floors back up, from the one he falls on */ home: [number, number] };
  const G = Y71.ground, T = Y71.top, V = WIDE_71, C = WALL_71, Z = LOOSE_71, F = Y71.loose, mid = (q: readonly number[]) => (q[0] + q[1]) / 2;
  const rows: Row[] = [
    { name: '4b', tiles: V.tiles.map((q) => [Y71.cut + mid(q), G - q[2]]), low: [[Y71.cut + 45, G + V.deep], [Y71.cut + 45, G + V.deep - V.ledge], [Y71.cut + 60, G]], home: [Y71.cut + V.home, G] },
    { name: 'the wall', tiles: C.up.flatMap((q, k) => (k === C.plain ? [] : [[Y71.wall + mid(q), G - C.step * (k + 1)] as [number, number]])), low: [[Y71.wall + 60, G]], home: [Y71.wall + C.home, G] },
    { name: 'the loose road', tiles: [0, 4, 9].map((k) => [F + Z.road + Z.tile * (k + 0.5), T]), low: [[F + 45, T + Z.deep], [F + 45, T + Z.up], [F + 100, T]], home: [F + Z.flag, T] },
  ];
  for (const s of BOTH) for (const r of rows) for (const [x, y] of r.tiles) {
    const v = road71(s), { sim } = v, h = new Hand(v, 0.35, 1), at = `${s}, ${r.name}, the tile at ${x}`;
    Object.assign(sim.p, { x, y, vx: 0, vy: 0, grounded: true });
    assert.ok(h.wait(5, () => sim.p.grounded && sim.p.y > y + 40), `${at}: it did not let him down`);
    // (along the floor he fell on, over what lies there, to under the ledge)
    if (r.low.length > 1) h.walk(r.low[1][0], 12, 10);
    assert.ok(h.climb(r.low.map(([a, b]) => floorAt(sim, a, b)), 14), `${at}: no way back up (x ${sim.p.x.toFixed(0)}, y ${sim.p.y.toFixed(0)})`);
    assert.ok(h.walk(r.home[0], 20, 8), `${at}: not home`);
    assert.ok(h.wait(3, () => v.crack.runs.every((q) => q.phase !== 'down' && q.phase !== 'fall')), `${at}: a tile is not whole again`);
    assert.equal(sim.p.hp, 5);
  }
});

test('its petals: each stands where it is meant to, a hop, a leap or a fall away, never where he walks through it; and he can have every one', () => {
  for (const s of BOTH) for (const [x, y] of PETALS_71) {
    const { sim } = road71(s), floors = sim.platforms.filter((q) => x > q.x + 4 && x < q.x + q.width - 4 && q.y > y).sort((a, b) => a.y - b.y), under = floors[0], it = sim.collectibles.find((c) => c.type === 'flower' && Math.abs(c.x - x) < 1 && Math.abs(c.y - y) < 1)!;
    assert.ok(it && under, `${s}: no petal, or no floor under it, at ${x}, ${y}`);
    let had = false;
    // (the one in the fall: off the top of the wall)
    if (Math.abs(x - Y71.j - 140) < 1) { sim.stand(STARTS_71.J.x, STARTS_71.J.floor); for (let k = 0; k < 60 && !had; k++) { sim.frame({ right: true }); had = !!it.collected; } }
    for (let from = -120; from <= 120 && !had; from += 20) for (const flicks of [[], [2], [2, 10], [2, 16]]) {
      const at = sim.platforms.filter((q) => !q.broken && x + from > q.x + 10 && x + from < q.x + q.width - 10 && q.y > y).sort((a, b) => a.y - b.y)[0];
      if (!at || had) continue;
      sim.stand(x + from, at.y);
      for (let k = 0; k < 50 && !had; k++) { sim.frame({ right: from < 0, left: from > 0, press: flicks.includes(k), jump: flicks.length > 0 }); had = !!it.collected; }
    }
    assert.ok(had, `${s}: the petal at ${x}, ${y} (${Math.round(under.y - y)} over the floor) is out of reach`);
  }
});

test('Easy: who stands 5 s on the face of 5, 6 or J still gets through its gate (the lead, 12-24)', () => {
  for (const [row, face, gate] of [[FACES.five, Y71.in + SEVEN.five.face, Y71.in + SEVEN.five.gate], [FACES.near, Y71.in + SEVEN.six.near, Y71.in + SEVEN.six.nearGate], [FACES.far, Y71.in + SEVEN.six.far, Y71.in + SEVEN.six.farGate], [FACES.long, Y71.j + LONG_71.face, Y71.j + LONG_71.gate]] as const) {
    const v = road71('easy'), h = new Runner(v, 0, 1), { sim } = v, up = row === FACES.near || row === FACES.far ? SEVEN.up : 0;
    sim.stand(face, Y71.ground - up);
    h.wait(5);
    assert.ok(h.run(gate + 70, 9), `the gate at x ${gate}: he stands at ${Math.round(sim.p.x)}, its face ${v.face.runs[row].phase}`);
  }
});

test('there is no place he cannot get out of: every place he can stand on, tried with every plain move, leads back to the road (road71Stuck.ts; two pockets were found so)', () => {
  for (const s of BOTH) {
    const r = stuck71(s);
    assert.deepEqual(r.traps, [], s);
    assert.ok(r.places > 500, `${s}: only ${r.places} places tried`);
  }
});

test('the level check has nothing to say of a floor he walks in under, and no two flags are 2,300 px apart as he meets them', () => {
  for (const s of BOTH) assert.deepEqual(walkUnderSlotsAll((road71(s).sim.e as unknown as { currentStage: GeneratedStage }).currentStage).map((q) => q.text), [], s);
  assert.ok(Y71.k + BACK_71.home - (Y71.loose + LOOSE_71.flag) < 2300);
});

test('Q: who rides the tile down stands on the face, and its gate is open for good; so is it for who waits on the last tile', () => {
  const Q = KEEP_71, X = Y71.keep;
  for (const s of BOTH) for (const [x, y] of [[X + (Q.tile[0] + Q.tile[1]) / 2, Y71.top - Q.shelf[2]], [X + (Q.last[0] + Q.last[1]) / 2, Y71.last]]) {
    const v = road71(s), h = new Hand(v, 0.35, 1);
    Object.assign(v.sim.p, { x, y, vx: 0, vy: 0, grounded: true });
    assert.ok(h.wait(8, () => v.face.runs[FACES.keep].phase === 'rest' && v.sim.p.grounded));
    h.wait(9);
    assert.equal(v.face.runs[FACES.keep].phase, 'rest', `${s}: it shut again`);
  }
});

test('MIND stays dark while he runs along under the door, and lights as he comes to it', () => {
  for (const s of BOTH) {
    const v = road71(s), { sim } = v, h = new Hand(v, 0.35, 1), word = (sim.e.pieces as unknown as Array<{ kind: string; runs?: Array<{ u: number }> }>).find((q) => q.kind === 'litWord')!, lit = () => (word as unknown as { runs: Array<{ u: number }> }).runs[0].u > 0;
    Object.assign(sim.p, { x: Y71.keep - 330, y: Y71.top, vx: 0, vy: 0, grounded: true });
    h.walk(Y71.keep, 14, 8); h.wait(1);
    assert.ok(!lit(), `${s}: it lit with him on the road below`);
    Object.assign(sim.p, { x: Y71.door + 140, y: Y71.last, vx: 0, vy: 0, grounded: true });
    h.wait(1.5);
    assert.ok(lit(), `${s}: he is at the door, and it is dark`);
  }
});

test('R: the tiles go behind him in a wave: straight on he gets over, one stop of 0.4 s too, one of a second not; Easy forgives more', () => {
  const Z = LOOSE_71, over = (s: Setting, stop: number): boolean => {
    const { sim } = road71(s);
    Object.assign(sim.p, { x: Y71.loose + 200, y: Y71.top, vx: 0, vy: 0, grounded: true });
    let left = Math.round(stop * 30);
    for (let k = 0; k < 400 && sim.p.y < Y71.top + 40; k++) {
      if (sim.p.x > Y71.loose + Z.on + 10) return true;
      sim.frame(sim.p.x > Y71.loose + Z.road + Z.tile * 5.5 && left-- > 0 ? {} : { right: true });
    }
    return false;
  };
  for (const s of BOTH) assert.deepEqual([over(s, 0), over(s, 0.4), over(s, 1)], [true, true, false], s);
  assert.ok(over('easy', 0.7) && !over('normal', 0.7));
});

test('on a new save the lesson about them says tiles here, and branches where they are branches', () => {
  assert.equal(lessonDotLine('crumble', 'screen', false, 7)?.text, "Cracked tiles drop. Don't stand still.");
  assert.equal(lessonDotLine('crumble', 'screen', false, 6)?.text, "Shaky branches drop. Don't stop on them!");
});

test('a word over him is as large on the phone where the view has opened as in the usual view', () => {
  const { sim } = road71('normal'), e = sim.e as unknown as { zoom: number; roomUsual: number; addFloatingText(t: string, x: number, y: number, c: string): void; drawPopups(c: unknown): void };
  const size = (zoom: number): number => {
    const fonts: string[] = [], c = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k === 'measureText' ? () => ({ width: 80 }) : k in o ? o[k as string] : () => {}), set: (o, k, v) => { if (k === 'font') fonts.push(String(v)); o[k as string] = v; return true; } });
    e.zoom = zoom;
    e.drawPopups(c);
    return Number(/(\d+)px/.exec(fonts[0])![1]) * zoom;
  };
  e.addFloatingText('The old stones let you pass.', sim.p.x, sim.p.y - 60, '#34d399');
  const usual = size(e.roomUsual);
  assert.ok(Math.abs(size(e.roomUsual * 0.6) - usual) < 1, `${size(e.roomUsual * 0.6)} against ${usual}`);
});

test('on a brand-new save the lesson says it and he does not; on a save that has had the lesson he does: never both, never neither', () => {
  for (const [seen, busy] of [[false, false], [false, true], [true, false]]) {
    const was = localStorage.getItem('sloth_lessons');
    if (seen) localStorage.setItem('sloth_lessons', JSON.stringify(Object.keys(LESSON_DOT))); else localStorage.removeItem('sloth_lessons');
    try {
      const v = road71('normal'), { sim } = v, h = new Runner(v, 0.35, 1), said: string[] = [], c = (sim.e as unknown as { callbacks: { onGuide?: (t: string) => void; onLesson?: (id: string) => void } }).callbacks;
      c.onGuide = (t) => said.push(t);
      c.onLesson = (id) => said.push(`lesson:${id}`);
      // (the headless play leaves these out: here they are what is asked)
      for (const k of ['lessonTick', 'updateCamera']) delete (sim.e as unknown as Record<string, unknown>)[k];
      Object.assign(sim.p, { x: 1600, y: Y71.ground, vx: 0, vy: 0, grounded: true });
      // (busy: something keeps the lesson waiting all the way over the tile: his line waits for it, too)
      (sim.e as unknown as { safeToStop(): boolean }).safeToStop = () => !busy || sim.p.x > 1980; // (the headless play's own sloth cannot be hurt, and the game takes that for just hurt)
      h.wait(3);
      h.run(1820); h.wait(0.2); h.run(1990); h.wait(3);
      assert.deepEqual([said.includes('lesson:crumble'), said.includes(LINE_71)], seen ? [false, true] : [true, false], `${seen ? 'seen' : 'new'}${busy ? ', busy' : ''}: ${said.join(' | ')}`);
    } finally { if (was === null) localStorage.removeItem('sloth_lessons'); else localStorage.setItem('sloth_lessons', was); }
  }
});

test('a word beside a door stands where it always did while the view is not opened', () => {
  const { sim } = road71('normal'), e = sim.e as unknown as { zoom: number; roomUsual: number; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; floatingTexts: Array<{ off?: object }>; addFloatingText(t: string, x: number, y: number, c: string): void; drawPopups(c: unknown): void };
  const at = (zoom: number): number => {
    const xs: number[] = [], c = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k === 'measureText' ? () => ({ width: 60 }) : k === 'fillText' ? (_t: string, x: number) => xs.push(x) : k in o ? o[k as string] : () => {}), set: (o, k, v) => { o[k as string] = v; return true; } });
    delete (e as unknown as Record<string, unknown>).addFloatingText;
    e.zoom = zoom; e.floatingTexts.length = 0;
    const v = e.camera, x0 = v.x + v.viewportWidth * 0.4;
    e.addFloatingText('x', x0, v.y + 60, '#fff');
    e.floatingTexts[0].off = { x0, x1: x0 + 40, top: v.y + 20 };
    e.drawPopups(c);
    return Math.sign(xs[0] - x0);
  };
  assert.equal(at(e.roomUsual), -1, 'left first, as before');
  assert.equal(at(e.roomUsual * 0.6), 1, 'opened: the side with more room');
});
