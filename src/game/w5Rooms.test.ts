/**
 * ONE-SCREEN ROOMS and EVERY TRY AT ONCE (ENG-W5H; w5Rooms.ts, run by w5Play.ts, laid by lay.ts Beat.rooms and Beat.crowd; toys
 * direct/roomsHarness.ts 5-58, 5-59), on the rules and in the real engine, both settings:
 *   - a miss (a fall, a sit that takes hold, a hurt, a touch): back at that room's door the same frame, no heart, no life, no blink; and the
 *     time from the miss to moving again, MEASURED
 *   - the room starts again the same way every time: its platforms and its pieces as at the first, and the same thumbs make the same path
 *   - its sides hold him; the empty chair's room waits for his wiggle
 *   - his tries: small, capped; the crowd in the room that took the most, he himself the one that made it; a tap ends it; alone it says nothing
 *   - the maker refuses a bad room, each fault planted
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DT, RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CROWD_TOY, crowdToyLayout, ROOMS_ROW, ROOMS_TOY, roomsToyLayout, stairwell } from './direct/roomsHarness.ts';
import { CROWD, ROOM, roomFaults, TRY, tryAt, W5Rooms, type RoomRow, type Try } from './w5Rooms.ts';
import { W5_TEACH } from './w5Kit.ts';
import type { W5Play } from './w5Play.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import type { Platform } from './types.ts';

const BOTH = ['normal', 'easy'] as const;
function onToy<X>(id: string, s: Setting, fn: (sim: RealPlay, w5: W5Play, rooms: W5Rooms) => X, edit?: (L: DirectLayout) => void): X {
  const mk = (q: Setting) => { const L = id === CROWD_TOY ? crowdToyLayout(q) : roomsToyLayout(q); edit?.(L); return L; };
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: mk('normal'), easy: mk('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      setDifficulty(s);
      const sim = new RealPlay(id, 1);
      const w5 = (sim.e as unknown as { w5: W5Play }).w5;
      return fn(sim, w5, w5.rooms!);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const run = (sim: RealPlay, secs: number, pad: (t: number) => Pad = () => ({}), each?: () => void) => {
  for (let t = 0; t < secs - 1e-9; t += DT) { sim.frame(pad(t)); each?.(); }
};
const lives = (sim: RealPlay) => (sim.e as unknown as { lives: number }).lives;
const doorOf = (r: RoomRow) => ({ x: r.door.x, y: r.door.floor });

for (const s of BOTH) {
  test(`${s}: a fall in each room: back at its own door the same frame, nothing lost, and moving again at once (measured)`, (t) => {
    onToy(ROOMS_TOY, s, (sim, _w5, rooms) => {
      sim.safe = false;
      const out: string[] = [];
      rooms.row.rooms.forEach((r, i) => {
        sim.stand(r.door.x, r.door.floor);
        run(sim, 0.5);
        assert.equal(rooms.at, i);
        const hp = sim.p.hp, l = lives(sim), n = rooms.misses;
        // (off the edge by the door: the middle of the first gap past it)
        const gap = [848 + 72, 1205, 1690 + 30, 2085][i];
        sim.fly(gap, r.door.floor - 4, 0, 60, 0);
        const off = sim.t;
        while (rooms.misses === n && sim.t - off < 3) sim.frame({ right: true });
        assert.equal(rooms.misses, n + 1, `room ${r.id}: the miss is seen`);
        const miss = rooms.missed!.t;
        assert.ok(Math.abs(sim.p.x - r.door.x) < 12 && Math.abs(sim.p.y - r.door.floor) < 2, `room ${r.id}: at its door (${sim.p.x.toFixed(0)}, ${sim.p.y})`);
        assert.ok(sim.p.grounded && !sim.died && sim.p.hp === hp && lives(sim) === l && !(sim.p.invincibleTimer > 0), 'on his feet, no heart, no life, no blinking');
        // (his thumb still down from the miss; then a fresh slide)
        let held = 0;
        while (Math.abs(sim.p.vx) < 60 && held < 2) { sim.frame({ right: true }); held += DT; }
        const moving = sim.t - miss;
        assert.ok(moving < 1, `moving again ${moving.toFixed(2)} s after the miss`);
        out.push(`${r.id}: off the edge to the miss ${(miss - off).toFixed(2)} s, the miss to moving ${moving.toFixed(2)} s, the edge to moving ${(sim.t - off).toFixed(2)} s`);
        assert.ok(sim.t - off < 1.2);
      });
      t.diagnostic(out.join('; '));
    });
  });

  test(`${s}: the room starts again the same: platforms and pieces as at the first, and the same thumbs make the same path, three times`, () => {
    onToy(ROOMS_TOY, s, (sim, w5, rooms) => {
      const pad = (u: number): Pad => ({ right: u < 0.42 || u > 1.5, left: u > 0.7 && u < 1.2, jump: u % 0.9 > 0.2 && u % 0.9 < 0.5, press: Math.abs((u % 0.9) - 0.23) < DT / 2 });
      for (const [i, r] of rooms.row.rooms.entries()) {
        const box = (p: Platform) => p.x < r.x1 && p.x + p.width > r.x0;
        const snap = () => JSON.stringify([w5.moon!.moons.filter((m) => m.steps.every((q) => q.x > r.x0 && q.x < r.x1)).map((m) => +w5.moon!.clock(m).toFixed(4)), sim.platforms.filter(box).map((p) => [p.id, +p.x.toFixed(2), +p.y.toFixed(2), p.width, p.type, !!p.broken, p.fragileTimer ?? null])]);
        const paths: string[] = [], starts: string[] = [];
        sim.stand(r.door.x, r.door.floor);
        run(sim, 0.4);
        for (let k = 0; k < 3; k++) {
          rooms.miss('planted by the test');
          sim.frame();
          starts.push(snap());
          const path: string[] = [];
          run(sim, 2.2, pad, () => path.push(`${sim.p.x.toFixed(2)},${sim.p.y.toFixed(2)}`));
          paths.push(path.join(' '));
        }
        assert.equal(rooms.at, i);
        assert.ok(starts[0] === starts[1] && starts[1] === starts[2], `room ${r.id}: the same start`);
        assert.ok(paths[0] === paths[1] && paths[1] === paths[2], `room ${r.id}: the same path`);
        assert.ok(new Set(paths[0].split(' ')).size > 10, 'and he did move');
      }
    });
  });

  test(`${s}: a sit that takes hold, a hurt and a piece's own miss are misses: the door, no heart; the empty chair's room waits for his wiggle`, () => {
    onToy(ROOMS_TOY, s, (sim, w5, rooms) => {
      sim.safe = false;
      const r = rooms.row.rooms[0], hp = sim.p.hp;
      const sit = () => { sim.stand(790, 900); sim.frame({ right: true }); run(sim, 1.2, () => ({}), () => {}); };
      sim.stand(r.door.x, r.door.floor);
      run(sim, 0.3);
      sit();
      assert.equal(rooms.misses, 1);
      assert.equal(rooms.missed!.why, 'sit');
      assert.ok(!w5.held && Math.abs(sim.p.x - r.door.x) < 3, 'at the door, free');
      (sim.e as unknown as { damagePlayer(n: number): void }).damagePlayer(1);
      sim.frame();
      assert.equal(rooms.missed!.why, 'hurt');
      assert.equal(sim.p.hp, hp);
      assert.equal(rooms.misses, 2);
      sim.stand(300, 900);
      run(sim, 0.2);
      assert.equal(w5.miss('outside'), false, 'outside every room it is nobody\'s miss');
      (sim.e as unknown as { damagePlayer(n: number): void }).damagePlayer(1);
      assert.equal(sim.p.hp, hp - 1, 'and a hurt costs what it costs');
    });
    onToy(ROOMS_TOY, s, (sim, w5, rooms) => {
      const r = rooms.row.rooms[0];
      sim.stand(r.door.x, r.door.floor);
      run(sim, 0.3);
      sim.stand(790, 900);
      sim.frame({ right: true });
      run(sim, 1.3);
      assert.ok(w5.held && rooms.misses === 0, 'sat, and not sent back yet');
      run(sim, 4, (u) => (Math.floor(u / 0.15) % 2 ? { left: true } : { right: true }), () => {});
      assert.equal(rooms.misses, 1, 'he wiggled free, and then the door');
    }, (L) => { L.beats.find((b) => b.rooms)!.rooms![0].sit = 'wiggle'; });
  });

  test(`${s}: a room's sides hold him but for its door out; the door he came in by has shut`, () => {
    onToy(ROOMS_TOY, s, (sim, _w5, rooms) => {
      const r = rooms.row.rooms[3];
      sim.stand(r.door.x, r.door.floor);
      run(sim, 0.2);
      run(sim, 1, () => ({ left: true }), () => assert.ok(sim.p.x >= r.x0 + ROOM.side - 10 && rooms.at === 3));
      // (high up in it, flung at the left side and at the right one under the door out)
      sim.fly(r.x0 + 60, 420, -285, -300, 0);
      run(sim, 0.5, () => ({ left: true }), () => assert.ok(sim.p.x >= r.x0 + ROOM.side - 10));
      sim.stand(2340, 550);
      run(sim, 0.4, () => ({ right: true }), () => assert.ok(sim.p.x <= r.x1 - ROOM.side + 10));
      sim.stand(r.out.x, r.out.floor);
      run(sim, 1, () => ({ right: true }));
      assert.ok(sim.p.x > r.x1 && rooms.at === -1, 'and out of its door he goes');
      assert.equal(rooms.tries[3].filter((q) => q.end === 'made').length, 1);
    });
  });
}

for (const s of BOTH) {
  test(`${s}: a room holds still until he is in it: from its neighbour's floor, however long he waits, every place in it stands at its first moment, a piece's too, and stepping in changes nothing he sees; PLANTED, not held, RED`, (t) => {
    const watch = (held: boolean) => onToy(ROOMS_TOY, s, (sim, w5, rooms) => {
      if (!held) (rooms as unknown as { holdOthers: () => void }).holdOthers = () => {};
      const i = 2, r = rooms.row.rooms[i], m = w5.moon!.moons.find((q) => q.steps.every((z) => z.x > r.x0 && z.x < r.x1))!;
      const ids = new Set(sim.platforms.filter((q) => q.x >= r.x0 && q.x + q.width <= r.x1 && q.y > r.top && q.y <= r.bottom).map((q) => q.id));
      const now = () => JSON.stringify(sim.platforms.filter((q) => ids.has(q.id)).map((q) => [q.id, q.x, Math.round(q.y * 10), !!q.broken]));
      const seen = new Set<string>();
      let moved = 0;
      for (const wait of [0.7, 3.3, 6.1]) {
        // (on the floor of the room before, by the door)
        sim.stand(r.x0 - 24, rooms.row.rooms[i - 1].out.floor);
        run(sim, ROOM.leave + 0.1);
        run(sim, wait, undefined, () => { seen.add(now()); moved = Math.max(moved, w5.moon!.clock(m)); });
        const before = now();
        let k = 0;
        while (rooms.at !== i && k++ < 40) sim.frame({ right: true });
        assert.equal(rooms.at, i);
        if (held) assert.equal(now(), before, `after ${wait} s: stepping in changes nothing`);
        // (and once he is in it, it goes)
        const c = w5.moon!.clock(m);
        run(sim, 0.5);
        assert.ok(w5.moon!.clock(m) > c + 0.4, 'in it, it breathes');
        run(sim, 3.4);
      }
      return { states: seen.size, clock: moved };
    });
    const a = watch(true), b = watch(false);
    t.diagnostic(`held: ${a.states} state, the flower's clock never over ${a.clock.toFixed(2)} s; not held: ${b.states} states, ${b.clock.toFixed(1)} s`);
    assert.ok(a.states === 1 && a.clock < 0.05, 'one state, the first');
    assert.ok(b.states > 1 && b.clock > 1, 'PLANTED: not held, it breathes on without him');
  });
}

test('a way out by the top: both sides stay shut at the height of its last floor, and he goes up through; PLANTED, a way out at that side, he walks out', () => {
  const at = (up: boolean) => {
    const mk = (q: Setting) => { const L = stairwell(q); if (!up) for (const b of L.beats) for (const r of b.rooms ?? []) delete r.out.up; return L; };
    DIRECT_LEVELS[ROOMS_TOY] = { id: ROOMS_TOY, layouts: [{ normal: mk('normal'), easy: mk('easy') }] };
    try {
      return withFixtureConfig(threadFixtureLevel(ROOMS_TOY), () => {
        setDifficulty('normal');
        const sim = new RealPlay(ROOMS_TOY, 1), rooms = (sim.e as unknown as { w5: W5Play }).w5.rooms!, i = rooms.row.rooms.findIndex((r) => r.id === 'c'), r = rooms.row.rooms[i];
        sim.stand(r.out.x, r.out.floor);
        run(sim, 0.2);
        assert.equal(rooms.at, i);
        let left = Infinity, right = -Infinity;
        run(sim, 0.5, () => ({ left: true }), () => { left = Math.min(left, sim.p.x); });
        const x = left;
        if (up) {
          sim.stand(r.out.x, r.out.floor);
          run(sim, 0.1);
          for (let k = 0; k < 40; k++) { sim.frame({ jump: k < 14, press: k === 0 }); right = Math.max(right, sim.p.x); }
          assert.equal(rooms.row.rooms[rooms.at]?.id, 'd', 'up through the top, into the room over it');
        }
        return x - r.x0;
      });
    } finally { delete DIRECT_LEVELS[ROOMS_TOY]; setDifficulty('normal'); }
  };
  // (he is set back to ROOM.side at the start of each step, and moves a few px in it)
  assert.ok(at(true) > ROOM.side - 12, 'held inside');
  assert.ok(at(false) < 0, 'PLANTED: with the door at the side he is out of it');
});

test('THE CONTRACT for another lane\'s piece: registered in one line, it is started again with its room (box and time), after the platforms, and its h.miss is the room\'s', () => {
  onToy(ROOMS_TOY, 'normal', (sim, w5, rooms) => {
    const r = rooms.row.rooms[1], crumb = () => sim.platforms.filter((q) => q.type === 'fragile' && q.x < r.x1 && q.x + q.width > r.x0);
    const all: Array<{ x0: number; t: number; whole: boolean }> = [], mine = () => all.filter((c) => c.x0 === r.x0);
    w5.roomPieces.push({ restartRoom: (box, t) => all.push({ x0: box.x0, t, whole: crumb().every((q) => !q.broken && q.fragileTimer === undefined) }) });
    sim.stand(r.door.x, r.door.floor);
    run(sim, 0.1);
    assert.equal(mine().length, 1, 'as he comes in, and not again while he is in it');
    assert.ok(all.filter((c) => c.x0 === rooms.row.rooms[2].x0).length >= 3, 'the next room every frame: held at its first moment');
    crumb()[0].broken = true;
    // (what the engine hands World 5's pieces each frame: its miss, asked by a piece)
    const step = w5.step.bind(w5);
    let took: boolean | undefined, ask = true;
    (w5 as unknown as { step: typeof step }).step = (dt, h) => { if (ask) { took = h.miss?.('the piece'); ask = false; } return step(dt, h); };
    sim.frame();
    assert.equal(took, true, 'the room takes it');
    assert.equal(rooms.missed!.why, 'the piece');
    const calls = mine();
    assert.equal(calls.length, 2);
    assert.ok(calls.every((c) => c.whole), 'its own box, and the platforms whole again before it is asked');
    assert.ok(calls[1].t > calls[0].t);
  });
});

test("Dot's words for a room are the lead's, said in the first one", () => {
  assert.equal(W5_TEACH.room, "Miss one and it's back to its door.");
  onToy(ROOMS_TOY, 'normal', (sim, _w5, rooms) => {
    sim.stand(rooms.row.rooms[0].door.x, 900);
    run(sim, 0.2);
    assert.ok(sim.said.some((q) => q.text === W5_TEACH.room));
  });
});

test('his tries are small and capped: 5 bytes a place, 6 a second; 24 a room, the one that made it always kept', (t) => {
  const rows = [{ id: 'a', x0: 0, x1: 400, top: 500, bottom: 930, door: { x: 60, floor: 900 }, out: { x: 360, floor: 900 } }];
  const plat = [{ id: 1, x: 0, y: 900, width: 400, height: 400, type: 'solid' } as Platform];
  const R = new W5Rooms({ rooms: rows }, plat);
  const p = { x: 60, y: 900, vx: 0, vy: 0, grounded: true, facing: 1 } as never as RealPlay['p'];
  const host = { player: p, t: 0, platforms: plat, held: false, sat: false, poke: false, place: (x: number, y: number) => Object.assign(p, { x, y }), frame() {}, restart() {}, say() {}, sfx() {} };
  const secs = (n: number) => { for (let k = 0; k < n * 30; k++) R.step(DT, host as never); };
  secs(3);
  Object.assign(p, { x: 500 });
  secs(0.1);
  assert.equal(R.tries[0][0].end, 'made');
  Object.assign(p, { x: 60 });
  for (let k = 0; k < 60; k++) { secs(30); R.miss('fall'); R.step(DT, host as never); }
  assert.equal(R.count[0], 62);
  assert.equal(R.tries[0].length, TRY.keep);
  assert.equal(R.tries[0].filter((q) => q.end === 'made').length, 1, 'the one that made it is kept');
  assert.ok(R.tries[0].every((q) => q.doing.length <= TRY.secs * TRY.rate), 'and no lost try longer than 20 s');
  assert.ok(R.bytes <= 24 * TRY.secs * TRY.rate * TRY.bytes && R.bytes <= R.mostBytes);
  t.diagnostic(`a 20 s try ${TRY.secs * TRY.rate * TRY.bytes} bytes; this room, full: ${R.bytes} bytes; the most a room can ever hold ${R.mostBytes}; ten rooms ${10 * R.mostBytes}`);
});

const mkTry = (n: number, pts: Array<[number, number]>, end: Try['end']): Try => ({ n, xy: Int16Array.from(pts.flat()), doing: new Uint8Array(pts.length), end, secs: (pts.length - 1) / TRY.rate });

for (const s of BOTH) {
  test(`${s}: the crowd: in the room that took him the most tries, never over ${CROWD.most} beside him, he runs the one that made it, then stands where he stood`, (t) => {
    onToy(CROWD_TOY, s, (sim, w5, rooms) => {
      const line = (a: number, b: number, n: number): Array<[number, number]> => Array.from({ length: n }, (_, k) => [Math.round(a + ((b - a) * k) / (n - 1)), 380]);
      rooms.tries[0].push(mkTry(1, line(60, 400, 20), 'made'));
      rooms.count[0] = 1;
      for (let k = 0; k < 20; k++) rooms.tries[3].push(mkTry(k + 1, line(60, 80 + k * 6, 6 + k), k % 3 ? 'fall' : 'sit'));
      rooms.tries[3].push(mkTry(21, line(60, 400, 60), 'made'));
      rooms.count[3] = 21;
      rooms.misses = 20;
      sim.stand(ROOMS_ROW.crowd - 60, ROOMS_ROW.top);
      let k = 0;
      while (!rooms.seated && k++ < 90) sim.frame({ right: true });
      const seat = rooms.row.crowd!.seat;
      assert.ok(Math.abs(sim.p.x - seat) < 1 && sim.said.some((q) => q.text === "It's been waiting a while." && q.o?.who === 'Pokey') && !rooms.crowd, 'first he sits down in his own chair, and says so');
      k = 0;
      while (!rooms.crowd && k++ < 120) sim.frame({ right: true });
      assert.ok(Math.abs(k * DT - CROWD.read) < 0.2, `his line stands ${(k * DT).toFixed(1)} s before the picture`);
      const c = rooms.crowd!, home = c.home.x, r = rooms.row.rooms[3];
      assert.equal(home, seat);
      assert.equal(c.room, 3);
      assert.equal(c.others.length, CROWD.most);
      assert.ok(sim.said.some((q) => q.text === 'Look at them all. Look at you.'));
      let secs = 0, last = 0, off = 0;
      while (rooms.crowd && secs < 20) {
        const want = r.x0 + tryAt(c.made, (c.t + DT) * c.rate).x;
        sim.frame();
        secs += DT;
        if (rooms.crowd) { off = Math.max(off, Math.abs(sim.p.x - want)); last = sim.p.x; }
      }
      assert.ok(secs <= 5.05 && Math.abs(secs - (CROWD.secs + CROWD.end)) < 0.2, `it took ${secs.toFixed(1)} s`);
      assert.ok(off < 24 && Math.abs(last - (r.x0 + 400)) < 24, `he ran it himself (off by ${off.toFixed(0)} px at most, to ${last.toFixed(0)})`);
      assert.ok(rooms.seated && Math.abs(sim.p.x - home) < 4 && Math.abs(sim.p.y - ROOMS_ROW.top) < 2, 'back in his chair');
      run(sim, CROWD.rest + 0.1);
      assert.ok(!rooms.seated && !w5.held, 'his thumbs his own');
      run(sim, 0.6, () => ({ left: true }));
      run(sim, 0.8, () => ({ right: true }));
      assert.equal(rooms.crowd, null, 'and once only');
      t.diagnostic(`${secs.toFixed(1)} s, ${c.others.length} beside him, pace x${c.rate.toFixed(2)}`);
    });
  });

  test(`${s}: the crowd after a long try: never faster than ${CROWD.pace} times as it was, its last part, the flowers as they were then; PLANTED, the whole of it at once, he flickers, RED`, (t) => {
    onToy(CROWD_TOY, s, (sim, w5, rooms) => {
      // (a minute to and fro at a run, then out of the door)
      const there: Array<[number, number]> = Array.from({ length: 360 }, (_, k) => [k > 350 ? 200 + (k - 350) * 22 : 200 + Math.round(120 * Math.sin((k - 350) * 0.39)), 380]);
      rooms.tries[3].push(mkTry(1, there.slice(0, 20), 'fall'), mkTry(2, there, 'made'));
      rooms.count[3] = 2;
      rooms.misses = 1;
      sim.stand(ROOMS_ROW.crowd - 60, ROOMS_ROW.top);
      let k = 0;
      while (!rooms.crowd && k++ < 200) sim.frame({ right: true });
      const c = rooms.crowd!, r = rooms.row.rooms[3], m = w5.moon!.moons.find((q) => q.steps.every((z) => z.x > r.x0 && z.x < r.x1))!;
      // (px a frame at a pace: the quickest of its places, TRY.rate a second)
      const most = (rate: number) => Math.max(...there.slice(1).map((q, i) => Math.abs(q[0] - there[i][0]))) * TRY.rate * rate * DT;
      assert.ok(c.rate <= CROWD.pace && Math.abs(c.from + c.rate * c.secs - c.made.secs) < 0.01, 'its last part, to its end');
      let step = 0, was = NaN, end = 0;
      while (rooms.crowd) {
        sim.frame();
        if (!rooms.crowd) break;
        if (was === was) step = Math.max(step, Math.abs(sim.p.x - was));
        was = end = sim.p.x;
        assert.ok(Math.abs(w5.moon!.clock(m) - (c.from + c.t * c.rate)) < 0.2, "the light where that try had it");
      }
      const planted = most(c.made.secs / CROWD.secs);
      t.diagnostic(`a ${c.made.secs.toFixed(0)} s try: from ${c.from.toFixed(1)} s at x${c.rate.toFixed(1)}, ${step.toFixed(0)} px a frame at most (all of it at once: ${planted.toFixed(0)})`);
      assert.ok(step < 25 && Math.abs(end - (r.x0 + 398)) < 24);
      assert.ok(planted > 4 * step, 'PLANTED: the whole minute in the same time');
    });
  });
  test(`${s}: nothing missed: he sits down in his chair, his line, and the door is his; no picture. And a tap ends the picture`, () => {
    for (const missed of [0, 1]) onToy(CROWD_TOY, s, (sim, w5, rooms) => {
      rooms.tries[1].push(mkTry(1, Array.from({ length: 20 }, (_, k): [number, number] => [60 + k * 18, 400]), 'made'));
      rooms.count[1] = 1 + missed;
      rooms.misses = missed;
      sim.stand(ROOMS_ROW.crowd - 60, ROOMS_ROW.top);
      let k = 0, sat = 0;
      while (!rooms.crowd && k++ < 200) { sim.frame(sat && !rooms.rest ? {} : { right: true }); if (rooms.seated) sat += DT; }
      assert.ok(sim.said.some((q) => q.text === "It's been waiting a while."));
      if (!missed) {
        assert.ok(!rooms.crowd && !w5.held && Math.abs(sat - CROWD.rest) < 0.2, `he sat ${sat.toFixed(1)} s, and no picture`);
        assert.ok(!sim.said.some((q) => q.text.startsWith('Look at them all')));
        return;
      }
      run(sim, 1);
      assert.ok(rooms.crowd);
      run(sim, 0.2, (u) => ({ punch: u < DT }));
      assert.equal(rooms.crowd, null, 'the tap ended it');
    });
  });
}

test('the maker refuses a bad room: each fault, planted', () => {
  const plat = [{ x: 0, y: 900, width: 3000, type: 'solid' }, { x: 0, y: 800, width: 90, type: 'solid', soft: true }] as Array<Pick<Platform, 'x' | 'y' | 'width' | 'type' | 'broken' | 'soft'>>;
  const good: RoomRow = { id: 'a', x0: 400, x1: 800, top: 500, bottom: 930, door: { x: 460, floor: 900 }, out: { x: 760, floor: 900 } };
  const f = (r: Partial<RoomRow>, st: Partial<Parameters<typeof roomFaults>[1]> = {}, more: RoomRow[] = [], crowd?: { x: number; floor: number; seat: number }) =>
    roomFaults({ rooms: [{ ...good, ...r }, ...more], ...(crowd ? { crowd } : {}) }, { platforms: plat, ...st }, { width: 3000, height: 1200 }).join('; ');
  assert.equal(f({}, {}, [{ ...good, id: 'b', x0: 800, x1: 1200, door: { x: 860, floor: 900 }, out: { x: 1160, floor: 900 } }], { x: 1500, floor: 900, seat: 1600 }), '');
  assert.match(f({}, {}, [], { x: 1500, floor: 900, seat: 600 }), /his own chair \(600\)/);
  assert.match(f({ x1: 900 }), /over one screen's 440 x 460/);
  // (a way out by the top: near enough over its last floor, and a thin floor up there to come up through)
  const roof = { x: 380, y: 800, width: 440, height: 24, type: 'solid' as const }, low: Partial<RoomRow> = { top: 800, bottom: 965, out: { x: 760, floor: 900, up: true } };
  assert.equal(f(low, { platforms: [...plat, roof] }), '');
  assert.match(f(low), /has no thin floor over it to come up through/);
  assert.match(f(low, { platforms: [...plat, { ...roof, height: 90 }] }), /has no thin floor over it/);
  assert.match(f({ ...low, top: 760 }, { platforms: [...plat, { ...roof, y: 760 }] }), /140 px over its last floor, over 110/);
  assert.match(f({ top: 400 }), /over one screen's/);
  assert.match(f({ x1: 500, out: { x: 480, floor: 900 } }), /too small/);
  assert.match(f({ door: { x: 300, floor: 900 } }), /door in \(300, 900\) is not in it/);
  assert.match(f({ out: { x: 760, floor: 700 } }), /door out stands on no hard floor/);
  assert.match(f({ x0: 0, x1: 400, door: { x: 60, floor: 800 }, out: { x: 360, floor: 900 } }), /door in stands on no hard floor/);
  assert.match(f({}, { waterY: 980 }), /a miss would cost a life first/);
  assert.match(f({}, { flags: [{ x: 600, y: 900 }] }), /a flag stands in it/);
  assert.match(f({}, { enemies: [{ x: 600, y: 900 }] }), /a walking animal in it/);
  assert.match(f({}, {}, [{ ...good, id: 'b', x0: 700, x1: 1100, door: { x: 760, floor: 900 }, out: { x: 1060, floor: 900 } }]), /overlaps room b/);
  assert.match(f({}, {}, [], { x: 600, floor: 900, seat: 1600 }), /its spot is inside a room/);
  assert.match(f({}, {}, [], { x: 1500, floor: 700, seat: 1600 }), /on no hard floor/);
  assert.ok(doorOf(good).x === 460);
});
