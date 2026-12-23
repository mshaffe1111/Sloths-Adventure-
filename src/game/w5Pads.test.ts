/**
 * THE MUSICAL WEB'S RULES (ENG-W5E; w5Pads.ts), pure, no engine: the leaves' times, the fair walk and what the maker refuses, the one key,
 * the far bell's rest, the spider's manners, and ROOM-RESTART (a restart mid-action is a fresh start, frame by frame). Each check that
 * guards a promise is planted once: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type Beat, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PADS_TOY, padsToyLayout, RING_TOY, ringToyLayout, SILK_TOY, silkToyLayout, THREE, WEB_TOYS } from './direct/webHarness.ts';
import { BELL, bowDepth, BOW, newBow, newPads, newSilk, padAt, padFloor, PADS, padTimes, SILK, SWING_S, stepBow, W5Pads, walkFaults, type PadGroup, type PadsHost, type W5Web } from './w5Pads.ts';
import { PORTRAIT_VIEW_W } from './cameraFollow.ts';
import { GIANT_FRAME } from './bossCamera.ts';
import { setTimedSwing, TIMED } from './physics.ts';
import { TUNE_KEY } from './humTune.ts';
import { bankVeils } from './w5PadsLook.ts';
import { LEVEL_54 } from './direct/level54.ts';
import type { Platform } from './types.ts';

const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const DT = 1 / 30;
const SETTINGS = ['normal', 'easy'] as const;
const webOf = (id: string, s: 'normal' | 'easy' = 'normal') => {
  const st = layDirect(threadFixtureLevel(id), WEB_TOYS[id](s), s) as unknown as { platforms: Platform[]; vines: unknown[]; proto: { w5: { web: W5Web } } };
  return { web: st.proto.w5.web, platforms: st.platforms, vines: st.vines };
};
const groups = (): PadGroup[] => Object.keys(WEB_TOYS).flatMap((id) => webOf(id).web.groups ?? []);
/** the toy with one thing about it changed */
const laid = (base: DirectLayout, change: (b: Beat[], L: DirectLayout) => void) => {
  const L = structuredClone(base);
  change(L.beats, L);
  return () => layDirect(threadFixtureLevel(PADS_TOY), L, 'normal');
};
/** a number of the rule changed while `fn` runs (a plant) */
function planted<T extends object, X>(o: T, change: Partial<Record<keyof T, unknown>>, fn: () => X): X {
  const was = { ...o };
  Object.assign(o, change);
  try { return fn(); } finally { Object.assign(o, was); }
}

test('a leaf: a bud for 0.6 s, open and still, then a long yellow fold, a floor from the moment it opens until it is shut; Easy holds it twice as long', () => {
  const g = webOf(PADS_TOY).web.groups![0];
  const N = padTimes(g, false), E = padTimes(g, true);
  assert.deepEqual([0, 0.59, 0.61, 1.79, 1.81, 3.19, 3.21].map((t) => padAt(N, 0, t).phase), ['bud', 'bud', 'open', 'open', 'fold', 'fold', 'shut']);
  assert.deepEqual((['shut', 'bud', 'open', 'fold'] as const).map(padFloor), [false, false, true, true]);
  g.pads.forEach((_p, k) => assert.ok(Math.abs((E.shut[k] - E.open[k]) - 2 * (N.shut[k] - N.open[k])) < 1e-9, `pad ${k + 1}: twice as long on Easy`));
  assert.deepEqual(E.open, N.open, 'the tune itself is the same on both settings');
});

test('every group folds in the order he walks, one step apart, whatever order it opens in', () => {
  for (const g of groups()) for (const easy of [false, true]) {
    const T = padTimes(g, easy);
    for (let k = 1; k < g.pads.length; k++) assert.ok(T.fold[k] - T.fold[k - 1] >= PADS.step - 1e-9, `${g.id} pad ${k + 1}`);
    assert.ok(g.pads.every((_p, k) => T.fold[k] - T.open[k] >= PADS.still - 1e-9), `${g.id}: every leaf stands still at least ${PADS.still} s`);
  }
});

test('THE FAIR WALK: the slowest walker is never dropped, on every toy group, both settings; planted (a short fold; folding as they open): RED', () => {
  const all = groups();
  assert.ok(all.length >= 8, `${all.length} groups`);
  for (const g of all) for (const easy of [false, true]) assert.deepEqual(walkFaults(g, easy), [], g.id);
  const short = planted(PADS as { fold: number }, { fold: 0.7 }, () => all.flatMap((g) => walkFaults(g, false)));
  assert.ok(short.some((f) => /shuts under him/.test(f)), `RED as planted: ${short[0]}`);
  // (the notes closer together than a hop and a breath: he falls further behind the tune with every leaf)
  const quick = planted(PADS as { step: number }, { step: 0.9 }, () => all.flatMap((g) => walkFaults(g, false)));
  assert.ok(quick.some((f) => /already folding|shuts under him|is shut before/.test(f)), `RED as planted: ${quick[0]}`);
});

test('the slowest walker is slower than every bot tier: PADS.react is over each one\'s reaction and thumb', () => {
  for (const [bot, by] of Object.entries(CAST_BOTS)) for (const who of Object.values(by)) {
    const r = who!.stopReact + who!.thumb[0] + who!.thumb[1];
    assert.ok(r <= PADS.react, `${bot}: ${r.toFixed(2)} s`);
  }
});

test('ONE KEY: no two notes of the web\'s ladder ever clash (never a half step or a tritone apart, in any octave), so any crossing sounds sweet', () => {
  const semis = PADS.ladder.map((s) => TUNE_KEY.scale[s % 7] + 12 * Math.floor(s / 7));
  for (const a of semis) for (const b of semis) assert.ok(![1, 6, 11].includes(Math.abs(a - b) % 12), `${a} and ${b}`);
  assert.deepEqual([...semis].sort((a, b) => a - b), semis, 'and it climbs');
});

test('the view and the swing the rule counts on are the engine\'s own', () => {
  assert.ok(PADS.view + 2 * GIANT_FRAME.padX + 8 <= PORTRAIT_VIEW_W * GIANT_FRAME.max, 'a group as wide as the rule allows is framed whole, upright');
  for (const s of SETTINGS) { setTimedSwing(s === 'easy'); assert.equal(SWING_S[s], TIMED.period); }
  setTimedSwing(false);
  assert.ok(SILK.apart > 76 + SILK.grab, 'a silk line and a liana are never both in reach');
});

test('an ECHO plays its source from the far end: the same leaf, the same note, heard backward; and all stand open together at its last note', () => {
  const [, call, answer] = webOf('5-72').web.groups!;
  const heard = (g: PadGroup) => [...g.pads].sort((a, b) => a.beat - b.beat).map((p) => p.n);
  assert.deepEqual(answer.pads.map((p) => p.n), call.pads.map((p) => p.n));
  assert.deepEqual(heard(answer), heard(call).reverse());
  assert.equal(answer.pads[answer.pads.length - 1].beat, 0, 'the far one first');
  for (const easy of [false, true]) { const T = padTimes(answer, easy), last = Math.max(...T.open); assert.ok(answer.pads.every((_p, k) => padFloor(padAt(T, k, last + 0.01).phase))); }
});

test('the maker refuses every bad row, by name', () => {
  const pads = (f: (at: Array<{ x: number; y: number; n?: number; with?: true }>, r: NonNullable<Beat['pads']>[number], b: Beat[]) => void) => laid(padsToyLayout('normal'), (b) => f(b[1].pads![0].at, b[1].pads![0], b));
  const bad: Array<[RegExp, () => unknown]> = [
    [/1 pads \(2 to 6\)/, pads((at) => at.splice(1))],
    [/every pad needs its note/, pads((at) => { delete at[1].n; })],
    [/higher than pad 1 but its note is lower/, pads((at) => { at[0].n = 5; })],
    [/pad 2 is 200 across/, pads((at) => { at[1].x = at[0].x + 200; })],
    [/pad 2 is 150 across and 115 up/, pads((at) => { at[1].y -= 60; })],
    [/nothing to come from/, pads((at) => { at.forEach((a) => { a.x += 100; }); })],
    [/nothing to go to/, pads((_at, _r, b) => { b[2].floors![0].x0 += 150; })],
    [/more than two pads open at once/, pads((at) => { at[1].with = true; at[2].with = true; })],
    [/a floor in its space/, pads((_at, _r, b) => { b[1].floors!.push({ x0: 1200, x1: 1260, y: 760, thin: 20 }); })],
    [/echoes 'nobody'/, pads((_at, r) => { r.echo = 'nobody'; })],
    [/silk line 'none' is not laid/, pads((_at, r) => { r.ring = { line: 'none' }; })],
    [/a second group with this id/, pads((_at, r, b) => { b[1].pads!.push(structuredClone(r)); })],
    [/no flag within 900 px/, laid(ringToyLayout('normal'), (b) => { b[0].flags = []; })],
    [/does not hang over the bark before it/, laid(ringToyLayout('normal'), (b) => { b[0].silkLines![0].x = 1500; b[0].silkLines![0].bottom = 745; })],
    [/its silk line ends 200 px over the bark/, laid(ringToyLayout('normal'), (b) => { b[0].silkLines![0].bottom = 700; })],
    [/before a calm walk reaches the lip/, laid(ringToyLayout('normal'), (b) => { b[0].silkLines![0].x = 330; })],
    [/no floor within 320 px under its foot/, laid(silkToyLayout('normal'), (b) => { b[1].silkLines![0].bottom = 660; })],
    [/one hop could catch either/, laid(silkToyLayout('normal'), (b) => { b[1].silkLines![0].x = 1170; })],
    [/a second bowing spider/, laid(ringToyLayout('normal'), (b) => { b[0].bow = { x: 500, floor: 900 }; })],
    [/no quiet bark under it/, laid(ringToyLayout('normal'), (b) => { b[2].bow = { x: 1400, floor: 730 }; })],
  ];
  for (const [why, lay] of bad) assert.throws(lay, why);
  assert.doesNotThrow(laid(padsToyLayout('normal'), () => {}));
  // (the folding rule stands in the maker's own words)
  planted(PADS as { fold: number }, { fold: 0.7 }, () => assert.throws(laid(padsToyLayout('normal'), () => {}), /always fold in walking order/));
});

test('A SHUT WEB CANNOT BE FLOWN OVER: a level web is refused at any width an upright phone can show, and says how high its far bark must stand; 5-4\'s own webs, 553, 600 and 602 across and 85 up, are laid', () => {
  // (a song of `n` leaves climbing `up` in all, `gap` from lip to lip)
  const web = (gap: number, up: number, n: number) => () => {
    const lip = 1000, dx = Math.min(gap - 66 - 68, 440) / (n - 1);
    const at = Array.from({ length: n }, (_, k) => ({ x: Math.round(lip + 66 + k * dx), y: Math.round(900 - (up * (k + 1)) / (n + 1)), n: k, ...(k === 3 && n > 5 ? { with: true as const, n: k } : {}) }));
    const L: DirectLayout = {
      width: 3000, height: 1500, spawn: { x: 160, floor: 900 }, exit: { x: 2700, floor: 900 - up },
      beats: [{ name: 'a web', x0: 0, x1: 3000, floors: [{ x0: 0, x1: lip, y: 900 }, { x0: lip + gap, x1: 3000, y: 900 - up }], flags: [{ x: 700, floor: 900 }], pads: [{ id: 'w', at }] }],
    };
    return layDirect(threadFixtureLevel(PADS_TOY), L, 'normal');
  };
  for (const [gap, n] of [[434, 3], [452, 3], [566, 5], [600, 6]]) assert.throws(web(gap, 0, n), /shut, it can be flown over: a double jump and the held leaf carry him 693 px .*its far bark at least \d+ px over the near one/, `${gap}, level`);
  assert.throws(web(566, 40, 5), /flown over/);
  for (const [gap, n] of [[553, 4], [600, 6], [602, 5]]) assert.doesNotThrow(web(gap, 85, n), `5-4's ${gap}, 85 up`);
});

/** a room as 5-9 lays one (w5Rooms.ts RoomRow: 440 x 460 at most, its door in and its door out on hard floor), and a level that is only it */
type Room = { id?: string; x0: number; x1: number; top: number; bottom: number; door: { x: number; floor: number }; out: { x: number; floor: number } };
const roomLevel = (rooms: Room[], beat: Partial<Beat>) => (): { proto: { w5: { web: W5Web } } } => layDirect(threadFixtureLevel(PADS_TOY), {
  width: 2400, height: 1500, spawn: { x: 1900, floor: 900 }, exit: { x: 200, floor: 700 }, tempo: silkToyLayout('normal').tempo, beats: [{ name: 'a room', x0: 0, x1: 2400, ...beat, ...{ rooms } } as Beat],
}, 'normal') as unknown as { proto: { w5: { web: W5Web } } };

test('A ROOM\'S DOOR IS ITS FLAG: a group, going left, over nothing: laid inside a room; the same one outside a room, or half out of it, is refused', () => {
  // (he comes from the bark on the right, and walks the leaves to the left)
  const left = (rooms: Room[]) => roomLevel(rooms, { floors: [{ x0: 0, x1: 784, y: 700 }, { x0: 1056, x1: 2400, y: 900 }], pads: [{ id: 'west', at: [{ x: 1008, y: 845, n: 0 }, { x: 920, y: 795, n: 2 }, { x: 832, y: 745, n: 4 }] }] });
  const room: Room = { x0: 700, x1: 1140, top: 460, bottom: 900, door: { x: 1130, floor: 900 }, out: { x: 740, floor: 700 } };
  const st = left([room])();
  assert.equal(st.proto.w5.web.groups![0].dir, -1);
  for (const easy of [false, true]) assert.deepEqual(walkFaults(st.proto.w5.web.groups![0], easy), []);
  for (const rooms of [[], [{ ...room, x0: 900, x1: 1140, out: { x: 1100, floor: 900 } }], [{ ...room, x0: 0, x1: 440, door: { x: 20, floor: 700 }, out: { x: 400, floor: 700 } }]]) assert.throws(left(rooms), /pads 'west': nothing under it, and no flag within 900 px/, JSON.stringify(rooms));
});

/** THE SILK ROOM's shape (the lead, 12-22): two short crossings on two storeys, three leaves to the right, then two back left, 350 up in all */
const SILK_ROOM: Room = { id: 'silk', x0: 0, x1: 440, top: 440, bottom: 900, door: { x: 12, floor: 900 }, out: { x: 60, floor: 550 } };
const silkBeat = (ledge = 682, out = 550): Partial<Beat> => ({
  floors: [{ x0: 0, x1: 84, y: 900 }, { x0: 356, x1: 440, y: ledge, thin: 24 }, { x0: 0, x1: 164, y: out, thin: 24 }, { x0: 440, x1: 2400, y: 900 }, { x0: 0, x1: 440, y: 1400 }],
  pads: [{ id: 'up', at: [{ x: 132, y: 845, n: 0 }, { x: 220, y: 790, n: 2 }, { x: 308, y: 735, n: 4 }] }, { id: 'back', at: [{ x: 300, y: 635, n: 5 }, { x: 212, y: 590, n: 7 }] }],
});
test('A ROOM IS SHORT, SO ITS WEBS MAY BE FLOWN OVER, BUT NEVER TO ITS DOOR: the silk room is laid; the same leaves in no room are refused', () => {
  const st = roomLevel([SILK_ROOM], silkBeat())();
  assert.deepEqual(st.proto.w5.web.groups!.map((g) => [g.id, g.dir, g.from.by, g.to.by]), [['up', 1, 'bark', 'bark'], ['back', -1, 'bark', 'bark']]);
  for (const g of st.proto.w5.web.groups!) for (const easy of [false, true]) assert.deepEqual(walkFaults(g, easy), []);
  assert.throws(roomLevel([], silkBeat()), /pads 'back': shut, it can be flown over/);
});
test('and with every leaf shut its door out is out of reach, by every step he could take on the way: planted, each way in is refused by name', () => {
  // (the ledge low enough to fly to, and the door from it; 214 up is still in Easy's reach, 218 in nobody's)
  assert.throws(roomLevel([{ ...SILK_ROOM, out: { x: 60, floor: 560 } }], silkBeat(740, 560)), /room 'silk': its door out can be reached with every leaf shut.*from \(12, 900\) to the floor at 740.*to the floor at 560/s);
  const step = (y: number) => () => { const b = silkBeat(); b.floors!.push({ x0: 0, x1: 60, y, thin: 24 } as never); return roomLevel([SILK_ROOM], b)(); };
  assert.throws(step(720), /door out can be reached with every leaf shut.*to the floor at 720.*to the floor at 550/s);
  // (a liana, a climbing vine, a long silk line: from high on any of them he is there)
  assert.throws(roomLevel([SILK_ROOM], { ...silkBeat(), climbs: [{ x: 70, top: 640, bottom: 900 }] }), /door out can be reached with every leaf shut.*the vine at 70/s);
  assert.throws(roomLevel([SILK_ROOM], { ...silkBeat(), lianas: [{ x: 220, top: 450, bottom: 700 }] }), /door out can be reached with every leaf shut.*the vine at 220/s);
  assert.throws(roomLevel([SILK_ROOM], { ...silkBeat(), silkLines: [{ id: 'long', x: 40, top: 480, bottom: 800 }] }), /door out can be reached with every leaf shut.*the silk line at 40/s);
  roomLevel([SILK_ROOM], { ...silkBeat(), silkLines: [{ id: 'short', x: 40, top: 610, bottom: 800 }] })();
});

test('the spider comes down once, never within its shy distance of him, bows, and goes; he walks at it: it goes up at once', () => {
  const r = { x: 2050, floor: 850 };
  const run = (him: (t: number) => number) => {
    const s = newBow(r), seen = new Set<string>();
    let bows = 0, low = 1;
    for (let i = 0; i < 30 * 20; i++) { const x = him(i * DT); if (stepBow(r, s, { x, y: 850 }, DT)) bows++; seen.add(s.phase); if (Math.abs(x - r.x) < BOW.shy - 20) low = Math.min(low, s.h); }
    return { s, seen, bows, low };
  };
  const stand = run(() => r.x - 200);
  assert.deepEqual([stand.bows, stand.s.phase], [1, 'gone']);
  assert.equal(Math.max(...[0, 0.25, 0.5].map((t) => bowDepth({ phase: 'bow', t, h: 0 }))), 1);
  const walks = run((t) => r.x - 600 + 285 * t);
  assert.equal(walks.bows, 0);
  assert.ok(walks.s.phase === 'gone' && walks.low > 0.02, `he runs under it: it is already on its way up (${walks.low.toFixed(2)})`);
});

// ───────────── ROOM-RESTART ─────────────

type Him = { x: number; y: number; vx: number; vy: number; grounded: boolean; isVineSwinging?: boolean; swingVineId?: number; swingLength?: number };
function rig(id: string, easy = false) {
  const { web, platforms } = webOf(id, easy ? 'easy' : 'normal');
  const w = new W5Pads(web, platforms, 900, { pads: 'p', silkline: 's' });
  const him: Him = { x: 0, y: 900, vx: 0, vy: 0, grounded: true };
  const notes: string[] = [];
  const h = { t: 0, player: him, easy, tip: () => {}, notes: (q: ReadonlyArray<{ g: number; kind: string; step: number }>) => { for (const c of q) notes.push(`${(c.g - h.t).toFixed(2)} ${c.kind} ${c.step}`); }, moment: () => {} };
  const frame = () => { h.t += DT; w.step(h as unknown as PadsHost, DT); };
  const shows = () => JSON.stringify([w.st, w.silkSt, w.bowSt, w.look, w.ripples, (web.groups ?? []).flatMap((g, i) => g.pads.map((p, k) => [w.at(i, k), platforms.find((q) => q.id === p.plat)!.broken])), w.vines.map((v) => [v.bottomY, v.off, v.slip!.thin])]);
  return { w, web, him, h, notes, frame, shows };
}

test('ROOM-RESTART: one maker, the same state every time', () => {
  const g = webOf(PADS_TOY).web.groups![0];
  assert.deepEqual(newPads(g), newPads(g));
  assert.deepEqual(newSilk(), newSilk());
  assert.deepEqual(newBow(), newBow());
});

for (const [id, x, y, bow] of [[PADS_TOY, THREE.lip - 24, 900, false], [RING_TOY, 790, 890, false], [RING_TOY, 1850, 730, true], [SILK_TOY, 1250, 860, false]] as const) {
  for (const easy of [false, true]) test(`ROOM-RESTART ${id}${bow ? ' the bow' : ''} (${easy ? 'Easy' : 'Normal'}): restarted in the middle of it, it is a fresh start, frame by frame, for 10 s, and its tune begins at its first note`, () => {
    const play = (r: ReturnType<typeof rig>, n: number, keep: string[] | null) => {
      for (let i = 0; i < n; i++) {
        Object.assign(r.him, { x, y, grounded: !r.w.vines.length || bow });
        // (on a line: he has hold of it for its first two seconds and a half of each spell)
        if (r.w.vines.length && !bow) Object.assign(r.him, { isVineSwinging: i < 75, swingVineId: r.w.vines[0].id, swingLength: 200, grounded: i >= 75 });
        r.frame();
        keep?.push(r.shows());
      }
    };
    const fresh = rig(id, easy), again = rig(id, easy), a: string[] = [], b: string[] = [];
    play(fresh, 300, a);
    play(again, 97, null);
    again.w.restartRoom({ x0: 0, x1: 4000, y0: 0, y1: 2000 }, again.h.t);
    assert.ok(!again.him.isVineSwinging, 'and it lets go of him');
    again.notes.length = 0;
    play(again, 300, b);
    assert.deepEqual(b, a);
    assert.deepEqual(again.notes, fresh.notes);
    // (planted: the clock carried over the restart)
    const bad = rig(id, easy), c: string[] = [];
    play(bad, 40, null);
    play(bad, 300, c);
    assert.notDeepEqual(c, a, 'RED as planted');
  });
}

test('a restart leaves alone what is outside its box', () => {
  const r = rig('5-72');
  Object.assign(r.him, { x: 676, y: 900 });
  for (let i = 0; i < 40; i++) r.frame();
  const was = r.shows();
  r.w.restartRoom({ x0: 5000, x1: 6000, y0: 0, y1: 2000 }, r.h.t);
  assert.equal(r.shows(), was);
  assert.ok(r.w.st[0].on && r.w.st[0].t > 1);
});

test('a room he is not in, held at its first moment by a restart every frame: it stands still, and nothing of his changes, frame by frame; planted (his own things reset with it): RED', () => {
  const trace = (hold: 'none' | 'held' | 'planted') => {
    const r = rig('5-72'), g = r.web.groups![0], out: string[] = [], T = r.w.timesOf(0);
    const far = r.web.groups![3].pads, box = { x0: far[0].x - 200, x1: far[5].x + 200, y0: 0, y1: 1500 };
    for (let i = 0; i < 300; i++) {
      // (he stands on the first group's leaves, one after another, as they open)
      const k = r.w.st[0].on ? g.pads.findIndex((_p, q) => r.w.st[0].t >= T.open[q] + 0.3 && r.w.st[0].t < T.fold[q]) : -1;
      Object.assign(r.him, k < 0 ? { x: 676, y: 900 } : { x: g.pads[k].x, y: g.pads[k].y });
      if (hold !== 'none') r.w.restartRoom(box, r.h.t);
      if (hold === 'planted') (r.w as unknown as { wasDown: boolean }).wasDown = false;
      r.notes.length = 0;
      r.frame();
      if (hold !== 'none') assert.ok(!r.w.st[3].on || r.w.st[3].t <= DT + 1e-9, 'at its first moment');
      out.push(JSON.stringify([r.w.st[0], r.w.st[1], r.w.st[2], r.notes.filter((n) => n.includes('true'))]));
    }
    return out;
  };
  assert.deepEqual(trace('held'), trace('none'));
  assert.notDeepEqual(trace('planted'), trace('none'), 'RED as planted');
});

test('THE FAR BELL: any touch of silk rings it, twice softly, a ripple with it, and never again within 2 s however much he brushes it', () => {
  const r = rig(SILK_TOY), rings: number[] = [];
  for (let i = 0; i < 30 * 9; i++) {
    Object.assign(r.him, { x: 1250 + (i % 2 ? 4 : -4), y: 900, grounded: false });
    r.notes.length = 0;
    r.frame();
    if (r.notes.some((n) => n.includes('soft'))) { rings.push(r.h.t); assert.equal(r.notes.filter((n) => n.includes('soft')).length, 2); assert.equal(r.w.ripples.length, 1); }
  }
  assert.ok(rings.length >= 4, `${rings.length} rings in 9 s`);
  for (let i = 1; i < rings.length; i++) assert.ok(rings[i] - rings[i - 1] >= BELL.apart - 1e-6, `${(rings[i] - rings[i - 1]).toFixed(2)} s apart`);
});

test('HIS NEXT LEAF is always onward: from the bark the first, on a leaf the one after, in the air one still ahead of him, none from the last; every leaf of every web, 5-4 and the toys, both settings, both shapes; planted (the old rule, the leaf trod and one): RED', () => {
  type At = { web: W5Web; platforms: Platform[]; name: string };
  const all: At[] = SETTINGS.flatMap((s) => [
    ...Object.keys(WEB_TOYS).map((id) => ({ ...webOf(id, s), name: `${id} ${s}` })),
    { ...((st) => ({ web: st.proto.w5.web, platforms: st.platforms }))(layDirect(threadFixtureLevel(PADS_TOY), LEVEL_54.layouts[0][s], s) as unknown as { platforms: Platform[]; proto: { w5: { web: W5Web } } }), name: `the leaf song ${s}` },
  ]);
  const faults = (next?: (w: W5Pads, i: number) => number): { out: string[]; seen: number } => {
    const out: string[] = [];
    let seen = 0;
    for (const { web, platforms, name } of all) for (const view of [{ x: 440, y: 952 }, { x: 1240, y: 573 }]) (web.groups ?? []).forEach((g, i) => {
      const n = g.pads.length, bark = g.from.by === 'bark' ? [{ x: g.from.x - g.dir * 30, y: g.from.y, down: true, want: 0 }] : [];
      // (where he may be, in order: on the bark; on each leaf at its near edge, its middle and its far edge; over each hop)
      const walk = [...bark, ...g.pads.flatMap((p, k) => {
        const q = g.pads[k + 1];
        return [
          ...[-1, 0, 1].map((e) => ({ x: p.x + g.dir * e * (PADS.w / 2 - 4) * (q && Math.abs(q.x - p.x) < PADS.w ? 0.4 : 1), y: p.y, down: true, want: k + 1 < n ? k + 1 : -1 })),
          ...(q ? [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => ({ x: p.x + (q.x - p.x) * u, y: Math.min(p.y, q.y) - 70, down: false, want: k + 1 })) : []),
        ];
      })];
      const run = (from: number, to: number) => {
        const w = new W5Pads(web, platforms, 900, { pads: 'p', silkline: 's' });
        for (const a of walk.slice(from, to)) {
          w.st[i].on = true;
          w.st[i].t = 0.1;
          w.step({ t: 0, easy: name.endsWith('easy'), player: { x: a.x, y: a.y, grounded: a.down }, tip: () => {}, view: { x0: a.x - view.x / 2, x1: a.x + view.x / 2, y0: a.y - view.y / 2, y1: a.y + view.y / 2 } } as unknown as PadsHost, DT);
          if (!w.st[i].on) continue;
          const k = next ? next(w, i) : w.hisNext(i);
          seen++;
          if (k !== a.want || (k >= 0 && (g.pads[k].x - a.x) * g.dir <= 0)) out.push(`${name} ${g.id}: at x ${Math.round(a.x)} the mark is on leaf ${k + 1}, not ${a.want + 1}`);
        }
      };
      // (the whole crossing, and each place on its own: he may be there with no leaf trodden, off a swing, a fall or a line)
      run(0, walk.length);
      walk.forEach((_a, k) => run(k, k + 1));
    });
    return { out, seen };
  };
  const now = faults();
  assert.ok(now.seen > 2000, `${now.seen} places`);
  assert.deepEqual(now.out.slice(0, 8), []);
  const old = faults((w, i) => (w.st[i].trod >= w.groups[i].pads.length - 1 ? -1 : w.st[i].trod + 1));
  assert.ok(old.out.length > 100, `the old rule: ${old.out.length} faults`);
});

test('THE BANK UNDER A WEB IS FAR BELOW, on both settings: every web of the leaf song has its shade, from side to side of what lies under it, beginning under its lowest leaf and over any real floor there, so the floor is drawn on it and is the bright one; planted (a floor lifted over where it begins): RED', () => {
  const faults = (s: 'normal' | 'easy', lift = 0): string[] => {
    const L = LEVEL_54.layouts[0][s], st = layDirect(threadFixtureLevel(PADS_TOY), L, s) as unknown as { platforms: Platform[]; proto: { w5: { web: W5Web } } };
    const groups = st.proto.w5.web.groups ?? [], rows = bankVeils({ groups }, st.platforms, L.height), out: string[] = [];
    let floors = 0;
    groups.forEach((g, i) => {
      const v = rows.find((q) => q.i === i), xs = g.pads.map((p) => p.x), low = Math.max(...g.pads.map((p) => p.y));
      if (!v) return void out.push(`${g.id}: no shade`);
      if (v.x0 > Math.min(...xs) - PADS.w || v.x1 < Math.max(...xs) + PADS.w) out.push(`${g.id}: it stops short of its leaves`);
      if (v.y < low) out.push(`${g.id}: it lies over a leaf`);
      const beds = st.platforms.filter((q) => q.soft && q.x < Math.max(...xs) && q.x + q.width > Math.min(...xs) && q.y > low);
      if (beds.length) floors++;
      for (const q of beds) if (q.y - lift < v.y + 40) out.push(`${g.id}: its floor at ${q.y} lies over the shade's edge`);
    });
    if (floors < (s === 'easy' ? groups.length : 2)) out.push(`${floors} webs over a floor`);
    if (!rows.some((v) => !v.always) || rows.filter((v) => v.always).length < 6) out.push('of webs one over the other only the lowest is always shaded');
    return out;
  };
  assert.deepEqual(faults('normal'), []);
  assert.deepEqual(faults('easy'), []);
  assert.ok(faults('easy', 200).length > 5, 'planted');
});

test('THE WEB HE IS AT is the one framed and lit: on every leaf of every web of the leaf song, both settings, though one hangs over another; planted (his feet taken for a web lower): RED', () => {
  for (const s of SETTINGS) {
    const st = layDirect(threadFixtureLevel(PADS_TOY), LEVEL_54.layouts[0][s], s) as unknown as { platforms: Platform[]; proto: { w5: { web: W5Web } } };
    const wrong = (drop: number): string[] => (st.proto.w5.web.groups ?? []).flatMap((g, i) => g.pads.flatMap((p, k) => {
      const w = new W5Pads(st.proto.w5.web, st.platforms, 900, { pads: 'p', silkline: 's' }), him = { x: p.x, y: p.y, grounded: true };
      w.st.forEach((q) => { q.on = true; });
      for (let n = 0; n < 30; n++) { w.frame({ x: him.x, y: him.y + drop }); w.step({ t: 0, easy: s === 'easy', player: him, tip: () => {} } as unknown as PadsHost, DT); w.st.forEach((q) => { q.on = true; }); }
      const lit = w.focus.indexOf(Math.max(...w.focus));
      return lit === i && w.focus[i] > 0.9 ? [] : [`${s} ${g.id} leaf ${k + 1}: ${w.groups[lit].id} is lit`];
    }));
    assert.deepEqual(wrong(0), []);
    assert.ok(wrong(250).length > 0, 'planted');
  }
});
