/**
 * SOFT MUD (softMud.ts, pieces/mudPiece.ts; ENG-W6MUD), on the real engine and its toy (6-90):
 *   the dig        pushed and kept at, three lumps, one a scoop, then open; from either side; quicker on Easy
 *   his to stop    he lets go: nothing more goes, nothing comes back, and he can walk away; he who never pushes does not pass
 *   the plug       walked over, stood on: nothing; held down on: open, and he is down below unhurt
 *   for good       open after a fall, after a lost life, whole again only as the level starts again; never a place a fall sets him back on
 *   what it held   a petal is his; the crab walks off and is gone, and never hurts; the lunch is taken, and says so
 *   the rows       mudFaults throws on each bad row, in words
 *   the bots       reach the door; with the skill for mud off, never
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { SOFT_MUD_ROW, SOFT_MUD_TOY, softMudToyLayout } from './direct/softMudHarness.ts';
import { DIG, holeLit, LIGHT_IN, mudDug, mudLeft, mudOnWay, mudDigging, mudFound, mudOpen, MOUND_UNDER, WALL_OVER, type DigRow } from './softMud.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { CRAB, type MudNow, type MudPiece } from './pieces/mudPiece.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import { MUD_SKILL } from '../../tools/inspect/mudSkill.ts';

type Setting = 'normal' | 'easy';
const BOTH = ['normal', 'easy'] as const, T = SOFT_MUD_ROW;
function onToy<R>(fn: () => R, layout: (s: Setting) => DirectLayout = softMudToyLayout): R {
  DIRECT_LEVELS[SOFT_MUD_TOY] = { id: SOFT_MUD_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(SOFT_MUD_TOY), fn); } finally { delete DIRECT_LEVELS[SOFT_MUD_TOY]; }
}
interface Eng { pieces: Array<{ kind: string }>; moments: string[]; softAt: { x: number; y: number } | null; respawnAtCheckpoint(why: string): void; checkpoint: { x: number; y: number } }
const eng = (r: RealPlay) => r.e as unknown as Eng;
const mud = (r: RealPlay, id: string): MudNow => (eng(r).pieces.find((q) => q.kind === 'mud') as unknown as MudPiece).now.find((m) => m.row.id === id)!;
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
function at(x: number, y: number): RealPlay {
  const r = new RealPlay(SOFT_MUD_TOY, 1);
  r.safe = false;
  put(r, x, y);
  return r;
}
function put(r: RealPlay, x: number, y: number) { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; r.p.invincibleTimer = 0; run(r, 6, {}); }
/** pushes on till it is open: how many frames of pushing each lump took */
function dig(r: RealPlay, m: MudNow, pad: Pad): number[] {
  const each: number[] = []; let left = m.left, n = 0, f = 0;
  while (m.left > 0 && f++ < 300) { r.frame(pad); if (m.push) n++; if (m.left < left) { each.push(n); n = 0; left = m.left; } }
  return each;
}

test('pushed and kept at: three lumps, one a scoop, then open, from either side; quicker on Easy', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      for (const [x, pad] of [[T.first.x0 - 60, { right: true }], [T.first.x1 + 60, { left: true }]] as Array<[number, Pad]>) {
        const r = at(x, T.land - 2), m = mud(r, 'first'), w0 = m.plat.width, hp = r.p.hp;
        const each = dig(r, m, pad), want = s === 'easy' ? DIG.easy : DIG.each;
        assert.equal(each.length, 3, `${s} from ${x}: ${each.length} lumps`);
        for (const n of each) assert.ok(Math.abs(n / 30 - want) < 0.08, `${s}: a scoop took ${n / 30} s`);
        assert.ok(m.plat.broken && w0 === T.first.x1 - T.first.x0, 'open: its platform is no wall any more');
        assert.ok(eng(r).moments.includes(mudOpen('first')) && eng(r).moments.filter((q) => q === mudDigging('first')).length === 1, 'and it says so, at the first scoop and at the last');
        run(r, 40, pad);
        assert.ok(pad.right ? r.p.x > T.first.x1 : r.p.x < T.first.x0, `he is through (${Math.round(r.p.x)})`);
        assert.equal(r.p.hp, hp);
      }
    });
  }
  assert.ok(DIG.easy <= DIG.each);
});

test('he lets go: nothing more goes and nothing comes back; he walks away; he who never pushes does not pass', () => {
  setDifficulty('normal');
  onToy(() => {
    const r = at(T.first.x0 - 60, T.land - 2), m = mud(r, 'first');
    while (m.left === 3) r.frame({ right: true });
    run(r, 6, { right: true });
    run(r, 3, {});
    const w = m.plat.width, u = m.u;
    assert.ok(u > 0 && w < T.first.x1 - T.first.x0);
    run(r, 120, {});
    assert.deepEqual([m.left, m.plat.width, m.u], [2, w, u], 'four seconds with his thumb off: as he left it');
    run(r, 60, { left: true });
    assert.ok(r.p.x < T.first.x0 - 200, 'and he walks off as he likes');
    // up to it, hopping at it, standing before it, never his thumb into it on his feet
    const q = at(T.first.x0 - 200, T.land - 2), k = mud(q, 'first');
    for (let i = 0; i < 900; i++) { const gap = k.plat.x - q.p.x - 19; q.frame(q.p.grounded ? (gap > 14 ? { right: true } : i % 40 === 0 ? { press: true, jump: true } : {}) : { right: true, jump: true }); }
    assert.equal(k.left, 3, 'thirty seconds of hopping at it: whole');
    assert.ok(q.p.x < T.first.x0, 'and he has not passed');
  });
});

test('the plug: walked over and stood on it holds; held down on it goes, and he is below, unhurt', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const r = at(T.plug.x0 - 100, T.land - 2), m = mud(r, 'floor'), mid = (T.plug.x0 + T.plug.x1) / 2;
      run(r, 40, { right: true });
      assert.ok(r.p.x > T.plug.x1 && Math.abs(r.p.y - T.land) < 2 && m.left === 3, 'he runs right over it');
      put(r, mid, T.land - 2);
      run(r, 150, {});
      assert.ok(m.left === 3 && r.p.grounded, 'five seconds standing on it: it holds');
      const hp = r.p.hp, each = dig(r, m, { down: true });
      assert.equal(each.length, 3);
      run(r, 60, {});
      assert.ok(r.p.grounded && Math.abs(r.p.y - T.low) < 2, `he is down below (${Math.round(r.p.y)})`);
      assert.equal(r.p.hp, hp, 'and it cost nothing');
      assert.ok(eng(r).moments.includes(mudOpen('floor')));
      // (a foot beside it, or a step short of it: he shuffles onto it. Further off, hold down is what it always was)
      for (const [x, goes] of [[T.plug.x0 - 40, true], [T.plug.x1 + 40, true], [T.plug.x0 - 70, false]] as const) {
        const b = at(x, T.land - 2), w = mud(b, 'floor');
        run(b, 75, { down: true });
        assert.equal(w.left === 0, goes, `${s}: held down at ${x - T.plug.x0} from its edge`);
      }
      // half dug he hops out
      const q = at(mid, T.land - 2), k = mud(q, 'floor');
      while (k.left > 1) q.frame({ down: true });
      run(q, 10, {}); run(q, 1, { press: true, jump: true, right: true }); run(q, 12, { jump: true, right: true }); run(q, 40, { right: true });
      assert.ok(q.p.x > T.plug.x1 && Math.abs(q.p.y - T.land) < 2, 'two scoops down he hops out of it');
    });
  }
});

test('for good: open after a fall and after a lost life, whole as the level starts again; no fall sets him back on it', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const r = at(T.spoon.x0 - 60, T.low - 2), m = mud(r, 'spoon');
      dig(r, m, { right: true });
      // into the gray
      let n = 0;
      const back = () => r.p.x < T.gray.x0 - 10;
      put(r, T.gray.x0 - 60, T.low - 2);
      run(r, 14, { right: true });
      while (!(back() && r.p.grounded) && n++ < 200) r.frame({});
      assert.ok(n < 200, 'the gray had him and he is back');
      assert.ok(m.left === 0 && m.plat.broken, `${s}: open after the fall`);
      eng(r).respawnAtCheckpoint('hurt');
      run(r, 60, {});
      assert.ok(m.left === 0 && m.plat.broken, `${s}: open after a lost life`);
      const again = new RealPlay(SOFT_MUD_TOY, 1), w = mud(again, 'spoon');
      assert.ok(w.left === 3 && !w.plat.broken && w.plat.width === T.spoon.x1 - T.spoon.x0, 'a new start: whole');
      // stood on, a plug is never the place a fall sets him back on
      const q = at(T.plug.x0 - 80, T.land - 2);
      run(q, 10, {});
      put(q, (T.plug.x0 + T.plug.x1) / 2, T.land - 2);
      run(q, 30, {});
      const a = eng(q).softAt;
      assert.ok(!a || a.x < T.plug.x0 || a.x > T.plug.x1, `set back at ${a?.x}`);
    });
  }
});

test('what it held: the petal is his, the crab walks off and never hurts, the lunch is taken and says so', () => {
  setDifficulty('normal');
  onToy(() => {
    const r = at(T.first.x0 - 60, T.land - 2), petal = (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; x: number; collected: boolean }> } }).currentStage.collectibles.find((c) => c.type === 'flower' && Math.abs(c.x - (T.first.x0 + T.first.x1) / 2) < 2)!;
    run(r, 60, {});
    assert.ok(petal && !petal.collected, 'in the mud it is not his yet');
    dig(r, mud(r, 'first'), { right: true });
    run(r, 20, { right: true });
    assert.ok(petal.collected);
    put(r, T.mound.x0 - 60, T.land - 2);
    const m = mud(r, 'cross'), hp = r.p.hp;
    dig(r, m, { right: true });
    assert.ok(m.thing, 'somebody was in there');
    const x0 = m.thing!.x;
    run(r, Math.round((CRAB.cross + 1.5) * 30), {});
    assert.ok(m.thing!.x - x0 > 60, 'off it walks');
    run(r, Math.round((CRAB.lasts + CRAB.sink + 1) * 30), {});
    assert.equal(m.thing, null, 'and is gone');
    assert.equal(r.p.hp, hp, 'it never hurts');
    put(r, T.lunch.x0 - 60, T.low - 2);
    dig(r, mud(r, 'lunch'), { right: true });
    run(r, 50, { right: true }); run(r, 60, { left: true });
    assert.ok(eng(r).moments.includes(mudFound('lunch')));
  });
});

test('a bad row is refused as the level is laid, in words', () => {
  const lay = (f: (rows: Record<string, DigRow>, L: DirectLayout) => void) => () => {
    const L = softMudToyLayout('normal'), rows: Record<string, DigRow> = {};
    for (const b of L.beats) b.digs = b.digs?.map((d) => (rows[d.id] = { ...d }));
    f(rows, L);
    return layDirect(threadFixtureLevel(SOFT_MUD_TOY), L, 'normal');
  };
  assert.doesNotThrow(lay(() => {}));
  const bad: Array<[RegExp, (r: Record<string, DigRow>, L: DirectLayout) => void]> = [
    [/its id is used twice/, (r) => { r.spoon.id = 'first'; }],
    [/has no id/, (r) => { r.spoon.id = ''; }],
    [/px thick: 60 to 180/, (r) => { r.first.x1 = r.first.x0 + 40; }],
    [/holds 'cake'/, (r) => { (r.first as { holds: string }).holds = 'cake'; }],
    [/he jumps over it/, (r) => { r.first.top += 30; }],
    [/could not stand in the hole/, (r) => { r.first.top = r.first.floor - 80; }],
    [/one hop/, (r) => { r.cross.top = r.cross.floor - MOUND_UNDER - 6; }],
    [/no level floor under it/, (r) => { r.cross.floor -= 6; }],
    [/something hard in it/, (r) => { r.first.top -= 30; }],
    [/room to stand between/, (r) => { r.cross.x0 = r.first.x1 + 40; r.cross.x1 = r.first.x1 + 140; }],
    [/px wide: 76 to 200/, (r) => { r.floor.x1 = r.floor.x0 + 60; }],
    [/px deep: 45 to 150/, (r) => { r.floor.floor = r.floor.top + 30; }],
    [/not level with its top/, (r) => { r.floor.top += 8; }],
    [/nothing under it/, (_r, L) => { const b = L.beats[2]; b.floors = b.floors!.map((q) => (q.y === T.low ? { ...q, x0: T.plug.x1 + 40 } : q)); }],
    [/of room under it/, (_r, L) => { const b = L.beats[2]; b.floors = b.floors!.map((q) => (q.y === T.low ? { ...q, y: T.plug.under + 90 } : q)); }],
    [/is on a flag/, (_r, L) => { L.beats[1].flags = [{ x: T.mound.x0 + 40, floor: T.land }]; }],
    // (its lines: each teaching one says when he has done it, and where; teachLines.ts)
    [/'That's mud.*teaches, and does not say when he has done it: add unless/, (_r, L) => { L.beats[0].says = L.beats[0].says!.map(({ unless: _u, ...s }) => s); }],
    [/'Soft under you.*does not say where its thing ends: add beforeX or passX/, (_r, L) => { L.beats[2].says = L.beats[2].says!.map(({ beforeX: _b, passX: _p, ...s }) => s); }],
    [/holds no spoon to lie anywhere/, (r) => { r.first.lies = { x: T.first.x0 - 100, floor: T.land }; }],
    [/its spoon lies at x .* on no firm floor/, (r) => { r.spoon.lies = { x: T.table.x, floor: T.low - 140 }; }],
    [/its table is 200 px high/, (r) => { r.spoon.lies = { ...T.table, top: 200 }; }],
    [/light 'right': 'left' or 'right', and only in a wall's hole/, (r) => { r.floor.light = 'right'; }],
    [/waits on 'open:nobody'/, (_r, L) => { L.beats[1].says![0].on = mudOpen('nobody'); }],
  ];
  for (const [re, f] of bad) assert.throws(lay(f), re, String(re));
  // (over gray he would dig himself into a heart lost)
  assert.throws(lay((_r, L) => {
    const b = L.beats[2];
    b.floors = b.floors!.flatMap((q) => (q.y === T.low ? [{ ...q, x1: T.plug.x0 - 40 }, { ...q, x0: T.plug.x1 + 40 }] : [q]));
    b.water = [{ kind: 'gray', x0: T.plug.x0 - 40, x1: T.plug.x1 + 40, y: T.low + 14, bed: T.low + 200 }];
  }), /gray water under it/);
  assert.ok(WALL_OVER > 200);
});

test('the level check has nothing against the toy, on either setting', () => {
  for (const s of BOTH) { setDifficulty(s); assert.deepEqual(validateStage(layDirect(threadFixtureLevel(SOFT_MUD_TOY), softMudToyLayout(s), s)).errors, [], s); }
});

test('a way laid in legs: on foot he digs what he comes to; in the water he goes only through what he has dug', () => {
  const rows: DigRow[] = [{ id: 'wall', kind: 'wall', x0: 100, x1: 200, top: 600, floor: 770 }, { id: 'heap', kind: 'mound', x0: 400, x1: 500, top: 690, floor: 770 }, { id: 'plug', kind: 'plug', x0: 700, x1: 800, top: 770, floor: 840 }];
  assert.deepEqual(mudOnWay(rows, [{ x: 0, y: 770 }, { x: 300, y: 770 }]), ['wall']);
  assert.deepEqual(mudOnWay(rows, [{ x: 300, y: 770 }, { x: 390, y: 680 }, { x: 510, y: 680 }, { x: 900, y: 770 }]), [], 'over the heap, and over the plug: neither dug');
  assert.deepEqual(mudOnWay(rows, [{ x: 750, y: 770 }, { x: 750, y: 1100 }]), ['plug']);
  onToy(() => {
    const st = layDirect(threadFixtureLevel(SOFT_MUD_TOY), softMudToyLayout('normal'), 'normal'), n = st.platforms.filter((p) => p.mud).length;
    assert.equal(mudLeft(st, new Set(['first', 'floor'])).platforms.filter((p) => p.mud).length, n - 2);
    assert.equal(mudDug(st).platforms.filter((p) => p.mud).length, 0);
  });
});

test('the bots reach the door by touch; with the skill for mud off, none does', () => {
  onToy(() => {
    for (const [bot, s] of [['kid', 'normal'], ['child', 'easy'], ['expert', 'normal']] as const) { const r = castRun(bot, s, SOFT_MUD_TOY, 1, 'touch'); assert.ok(r.pass && r.lives === 0, `${bot} ${s}: ${r.end}, ${r.rescues} rescues`); }
    MUD_SKILL.on = false;
    try { assert.ok(!castRun('expert', 'normal', SOFT_MUD_TOY, 1, 'touch').pass, 'passed with no idea of mud'); } finally { MUD_SKILL.on = true; }
  });
});

test('the toy and its pictures: none of it in the shipped game, both sheets in place', () => {
  assert.equal(threadFixtureConfig('softmud'), null);
  assert.equal(threadFixtureFor(SOFT_MUD_TOY), null);
  for (const f of ['mud.webp', 'mud-crab.webp']) assert.ok(existsSync(new URL(`../assets/w6/${f}`, import.meta.url)), f);
});

test('the light in a dug hole: only once it is dug, wholly under clear water, and only where the row asks for it; it comes in as the water covers it, never at once', () => {
  const row: DigRow = { id: 'a', kind: 'wall', x0: 100, x1: 200, top: 400, floor: 560, light: 'right' }, sea = (y: number, kind = 'clear', x0 = 0, x1 = 900) => [{ kind, x0, x1, y }];
  assert.equal(holeLit(row, 1, sea(100)), null, 'a scoop to go');
  assert.equal(holeLit({ ...row, light: undefined }, 0, sea(100)), null, 'not asked for');
  assert.equal(holeLit(row, 0, sea(60000)), null, 'dry');
  assert.equal(holeLit(row, 0, sea(401)), null, 'its roof is still out of the water');
  assert.equal(holeLit(row, 0, sea(100, 'gray')), null, 'gray lets no light through');
  assert.equal(holeLit(row, 0, sea(100, 'clear', 150, 900)), null, 'the water covers half of it');
  assert.ok(holeLit(row, 0, sea(396))!.k < 0.1);
  assert.deepEqual(holeLit(row, 0, sea(400 - LIGHT_IN)), { k: 1, top: 400 - LIGHT_IN });
});

test('the spoon he dug up goes to the table: only with it in his bag and only as he comes by; it hops over, lies there, and stays, a fall or not', () => {
  onToy(() => {
    const T = SOFT_MUD_ROW, r = at(T.spoon.x0 - 60, T.low - 2), m = mud(r, 'spoon'), lies = () => m.laid;
    // he stands at the table with no spoon: the place stays empty
    put(r, T.table.x + 60, T.low - 2); run(r, 40, {}); put(r, T.spoon.x0 - 60, T.low - 2);
    assert.ok(!lies(), 'he has none');
    let n = 0;
    while (m.left > 0 && n++ < 300) r.frame({ right: true });
    n = 0; while (!m.took && n++ < 300) r.frame({ right: r.p.x < (T.spoon.x0 + T.spoon.x1) / 2 });
    run(r, 40, {});
    assert.ok(m.took && !lies(), 'he has it, and the table is further on');
    n = 0; while (!lies() && n++ < 200) r.frame({ right: true });
    assert.ok(lies() && !lies()!.down && Math.abs(r.p.x - T.table.x) < 121, `it leaves him as he comes by (${Math.round(r.p.x - T.table.x)})`);
    run(r, 25, {});
    assert.ok(lies()!.down, 'and lies there');
    eng(r).respawnAtCheckpoint('hurt'); run(r, 30, {});
    assert.ok(lies()!.down, 'for good');
    const again = new RealPlay(SOFT_MUD_TOY, 1), w = mud(again, 'spoon');
    assert.ok(!w.took && !w.laid, 'a new start: empty');
  });
});

test('nobody jumps into a shut wall, or over it inside its rock (DIRECT-64 found it: 51 tries of 80): from either side, one jump or two, gliding or not, whole or half dug', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const r = new RealPlay(SOFT_MUD_TOY, 1);
      r.useRealInput();
      const walls = (r.e as unknown as { pieces: Array<{ kind: string; now: MudNow[] }> }).pieces.find((q) => q.kind === 'mud')!.now.filter((m) => m.row.kind === 'wall');
      assert.equal(walls.length, 3);
      let tries = 0, high = 0;
      for (const m of walls) for (const left of [3, 1]) for (const dir of [1, -1] as const) for (const back of [40, 85, 130, 175]) for (const wait of [0, 5, 10]) for (const dbl of [0, 6, 10, 14]) for (const hold of [true, false]) {
        const q = m.row, cut = ((q.x1 - q.x0) / DIG.lumps) * (DIG.lumps - left), face = dir > 0 ? q.x0 + cut : q.x1 - cut;
        Object.assign(m, { left, u: 0, thing: null });
        Object.assign(m.plat, { x: dir > 0 ? q.x0 + cut : q.x0, y: q.top, width: q.x1 - q.x0 - cut, height: q.floor - q.top, broken: false });
        r.stand(face - dir * back, q.floor);
        for (let k = 0; k < 55 && m.left === left; k++) {
          r.frame({ right: dir > 0, left: dir < 0, press: k === wait || (dbl > 0 && k === wait + dbl), jump: hold ? k >= wait : k === wait || (dbl > 0 && k === wait + dbl) });
          if (m.left < left) break;
          if (r.p.y < q.top) high++;
          assert.ok((r.p.x - face) * dir < 1, `${s} '${q.id}', ${left} lumps, going ${dir > 0 ? 'right' : 'left'} from ${back} px, jump at ${wait}, second +${dbl}: ${Math.round((r.p.x - face) * dir)} px in, ${Math.round(q.floor - r.p.y)} up`);
        }
        tries++;
      }
      // carried at it through the air, hard (a wind, a dash), at every height up to its rock's top
      for (const m of walls) for (const vx of [600, 1200, 1800]) for (const dir of [1, -1] as const) for (let up = 20; up < 440; up += 30) {
        const q = m.row, face = dir > 0 ? q.x0 : q.x1;
        Object.assign(m, { left: 3, u: 0, thing: null }); Object.assign(m.plat, { x: q.x0, y: q.top, width: q.x1 - q.x0, height: q.floor - q.top, broken: false });
        r.p.x = face - dir * 150; r.p.y = q.floor - up; r.p.vy = 0; r.p.grounded = false;
        for (let k = 0; k < 8 && m.left === 3; k++) { r.p.vx = dir * vx; r.frame({ right: dir > 0, left: dir < 0 }); if (r.p.y > (m.plat.mud!.over ?? 0)) assert.ok((r.p.x - face) * dir < 1, `${s} '${q.id}': carried in at ${vx}, ${up} up`); }
      }
      assert.ok(tries === 1152 && high > 500, `${tries} tries, ${high} frames of them over the mud's top`);
    });
  }
});

/** a sea floor 330 px under clear water, a rock hanging in it, and a wall of mud in the way under that rock; a plug in a shelf further on */
const SEA = { top: 784, bed: 1114, wall: { x0: 1500, x1: 1600, top: 954 }, rock: [1420, 1680] } as const;
const seaToy = (more: Partial<DigRow> = {}) => (): DirectLayout => ({
  width: 3000, height: 1600, spawn: { x: 200, floor: 770 }, exit: { x: 2800, floor: 770 },
  beats: [{
    name: 'the sea', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 500, y: 770 }, { x0: 500, x1: 2500, y: SEA.bed }, { x0: 2500, x1: 3000, y: 770 }, { x0: SEA.rock[0], x1: SEA.rock[1], y: 640, thin: SEA.wall.top - 640 }],
    water: [{ kind: 'clear', x0: 500, x1: 2500, y: SEA.top, bed: SEA.bed }],
    digs: [{ id: 'sea', kind: 'wall', ...SEA.wall, floor: SEA.bed, ...more }],
  }],
});
const swimTo = (r: RealPlay, x: number, y: number) => { r.p.x = x; r.p.y = y; r.p.vx = r.p.vy = 0; r.p.grounded = false; for (let i = 0; i < 6; i++) r.frame({ down: true }); };

test('shut mud is a wall to a swimmer and to whatever carries him; under water he digs it as on land, three scoops; one that stays holds, and says so', () => {
  for (const s of BOTH) {
    setDifficulty(s);
    onToy(() => {
      const r = new RealPlay(SOFT_MUD_TOY, 1); r.safe = false;
      const m = mud(r, 'sea');
      // swum at from both sides, at every height, thumb up, along or down, a flick or none: never past it (a leap over the whole rock is his) while it is shut
      for (const dir of [1, -1] as const) for (const y of [960, 1000, 1040, 1080, 1110]) for (const pad of [{}, { down: true }, { press: true, jump: true }]) {
        Object.assign(m, { left: 3, u: 0 });
        const face = dir > 0 ? SEA.wall.x0 : SEA.wall.x1;
        swimTo(r, face - dir * 120, y);
        for (let k = 0; k < 90 && m.left === 3; k++) {
          m.u = 0; // (never let him through a scoop: the wall alone)
          r.frame({ right: dir > 0, left: dir < 0, ...pad });
          assert.ok(r.p.y <= 641 || (r.p.x - face) * dir < 1, `${s}: swum ${Math.round((r.p.x - face) * dir)} px in, from y ${y}`);
        }
      }
      // carried at it hard, in the air and in the water (a current, a dash)
      for (const vx of [600, 1200, 1800]) for (const dir of [1, -1] as const) for (const y of [1000, 1090]) {
        Object.assign(m, { left: 3, u: 0 });
        const face = dir > 0 ? SEA.wall.x0 : SEA.wall.x1;
        swimTo(r, face - dir * 160, y);
        for (let k = 0; k < 12; k++) { m.u = 0; r.p.vx = dir * vx; r.frame({ right: dir > 0, left: dir < 0 }); assert.ok(r.p.y <= 641 || (r.p.x - face) * dir < 1, `${s}: carried in at ${vx}`); }
      }
      // and dug: he holds his height at it, three scoops, open, and he is through
      Object.assign(m, { left: 3, u: 0 });
      swimTo(r, SEA.wall.x0 - 90, 1060);
      let n = 0, t0 = -1, y0 = 0;
      while (m.left > 0 && n++ < 200) { r.frame({ right: true }); if (m.push && t0 < 0) { t0 = n; y0 = r.p.y; } if (t0 >= 0) assert.ok(Math.abs(r.p.y - y0) < 45, `${s}: he slid from ${Math.round(y0)} to ${Math.round(r.p.y)}`); }
      const secs = (n - t0) / 30, each = s === 'easy' ? DIG.easy : DIG.each;
      assert.ok(m.left === 0 && m.plat.broken && secs < each * 3 + 1.1, `${s}: ${secs.toFixed(1)} s`);
      assert.ok(eng(r).moments.includes(mudOpen('sea')) && eng(r).moments.includes(mudDigging('sea')), 'the same moments');
      for (let i = 0; i < 90 && r.p.x < SEA.wall.x1 + 60; i++) r.frame({ right: true, down: true });
      assert.ok(r.p.x > SEA.wall.x1 + 40, 'through');
    }, seaToy());
    onToy(() => {
      const r = new RealPlay(SOFT_MUD_TOY, 1); r.safe = false;
      const m = mud(r, 'sea');
      swimTo(r, SEA.wall.x0 - 90, 1060);
      let most = 0, bubbles = 0;
      for (let i = 0; i < 300; i++) { r.frame({ right: true }); most = Math.max(most, m.push ? m.u : 0); bubbles += (r.e as unknown as { pieces: Array<{ kind: string; drops?: Array<{ up: boolean }> }> }).pieces.find((q) => q.kind === 'mud')!.drops!.some((d) => d.up) ? 1 : 0; }
      assert.ok(m.left === 3 && !m.plat.broken && most > 0.6 && bubbles > 100, `ten seconds: ${m.left} lumps, it gave ${most.toFixed(2)}, ${bubbles}`);
    }, seaToy({ stays: true }));
  }
});
