/** WHAT THE LEVEL CHECK SEES of the stones that sleep (sleeperView.ts, ENG-W6HERD): the whole level can be walked, and each wall is earned: take away what its room needs and the check says no way */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HEAVY_ROOMS, HEAVY_TOY, heavyLayout } from './direct/heavyHarness.ts';
import { BIG_ROOM, BRINK_TOY, brinkRooms } from './direct/brinkHarness.ts';
import { leanToyLayout } from './direct/leanHarness.ts';
import { roomLaid, sleeperView } from './sleeperView.ts';
import { validateStage } from './levelCheck.ts';
import { lain, pushed, through } from './brinkMap.ts';
import type { BrinkRoom } from './direct/brinkLay.ts';
import type { RollerLaid } from './roller.ts';
import type { Platform, Vine } from './types.ts';

type Stage = Parameters<typeof validateStage>[0] & { rollers: RollerLaid[]; platforms: Platform[]; vines: Vine[] };
const BOTH = ['normal', 'easy'] as const, stage = (s: 'normal' | 'easy') => layDirect(threadFixtureLevel(HEAVY_TOY), heavyLayout(s), s) as unknown as Stage;
const solidAt = (p: Platform, x: number, y: number) => p.type === 'solid' && p.x <= x && p.x + p.width > x && Math.abs(p.y - y) < 1;
const errors = (st: Stage) => validateStage(st).errors, noWay = (st: Stage) => errors(st).some((e) => /exit platform \d+ is not reachable/.test(e));
const walls = (st: Stage) => { const v = sleeperView(st); return st.rollers.flatMap((l, i) => [...(l.gateId && v.platforms.some((p) => p.id === l.gateId) ? [HEAVY_ROOMS[i].n] : []), ...(l.armIds && v.platforms.some((p) => p.id === l.armIds!.gate) ? ['the arms'] : [])]); };

for (const s of BOTH) test(`${s}: 7-7 whole: the check walks from its door to its way out, and has nothing else to say; without the view every wall stands and there is none`, () => {
  const st = stage(s); assert.deepEqual(errors(st), []); assert.deepEqual(walls(st), []);
  // (planted: the rule not laid, the same floors and walls)
  assert.ok(noWay({ ...st, rollers: [] }));
});

test('no wall is given: in each room, whatever it cannot be done without is taken out of the stage, and that wall stands, that one alone, and there is no way out', () => {
  const st = stage('normal'), at = (n: string) => { const i = HEAVY_ROOMS.findIndex((r) => r.n === n), l = st.rollers[i], X = l.edges!.bounds[0], F = l.edges!.base; return { i, l, X, F }; }; let n = 0;
  const cut = (say: string, room: string, less: (p: Platform, X: number, F: number, l: RollerLaid) => boolean, also: Partial<Stage> = {}, stands = [room]) => { const { l, X, F } = at(room), t = { ...st, platforms: st.platforms.filter((p) => !less(p, X, F, l)), ...also }; assert.ok(t.platforms.length < st.platforms.length || Object.keys(also).length, `${say}: nothing taken`); assert.deepEqual(walls(t), stands, say); assert.ok(noWay(t), `${say}: the check still finds a way`); n++; };
  const within = (p: Platform, X: number, x0: number, x1: number) => p.x < X + x1 - 1 && p.x + p.width > X + x0 + 1;
  for (const room of ['1', '2', '3', '4', '6']) {
    const { l, X, F } = at(room);
    cut(`room ${room}, no vine`, room, () => false, { vines: st.vines.filter((v) => v.x < X - 60 || v.x > l.edges!.bounds[1]) });
    cut(`room ${room}, no little one`, room, (p, _X, _F, q) => p.id === q.ids.little);
    for (const id of Object.keys(l.ids).filter((q) => q !== 'little')) cut(`room ${room}, no ${id}`, room, (p, _X, _F, q) => p.id === q.ids[id]);
    // (its ledge gone: the stone hangs in the air, and nothing leads to it)
    const hi = Math.max(...HEAVY_ROOMS.find((r) => r.n === room)!.floors.map((f) => f[2])); cut(`room ${room}, its highest ledge gone`, room, (p, x, f) => within(p, x, 0, l.edges!.bounds[1] - X) && Math.abs(p.y - f + hi) < 1);
    // (the hollow where he never comes to lie: up on the highest ledge)
    cut(`room ${room}, the hollow in the sky`, room, () => false, { rollers: st.rollers.map((q) => (q === l ? { ...q, hollow: { ...q.hollow!, floor: F - 900 } } : q)) });
  }
  { const { l } = at('hand'); cut('the hand, its stone gone', 'hand', (p) => p.id === l.ids.little); }
  { const { l } = at('arms'), w = l.edges!.slope!, a = l.edges!.arms!, hole = (x: number) => (p: Platform) => p.x <= x && p.x + p.width > x && p.type === 'solid';
    cut('the slope, a gap in it', 'arms', hole((w.x0 + w.x1) / 2), {}, ['arms', 'the arms']); cut('the way down, a gap in it', 'arms', hole((a.way.x0 + a.way.x1) / 2), {}, ['the arms']); }
  assert.ok(n >= 24, `${n}`);
});

test('the room it reads back out of the stage is the room that was drawn: the same arrangements, in as few pushes as the drawn one; every step of the way is a push the rule allows', () => {
  for (const s of BOTH) { const st = stage(s); HEAVY_ROOMS.forEach((r, i) => {
    const drawn = r as BrinkRoom & { way?: readonly unknown[] }; if (!drawn.hollow || drawn.slope) return;
    const laid = roomLaid(st, st.rollers[i])!, little = laid.stones.findIndex((q) => q.little), a = through(laid)!, b = through(drawn)!; assert.ok(a && b, `room ${r.n}`);
    assert.equal(a.length, b.length, `room ${r.n}`); assert.equal(lain(a.at(-1)!, little), lain(b.at(-1)!, little), `room ${r.n}`);
    for (let k = 1; k < a.length; k++) { const to = lain(a[k], little), from = a[k - 1]; assert.ok(from.some((_, j) => [1, -1].some((d) => { const p = pushed(laid, from, j, d); return p && !p.undone && lain(p.stones, little) === to; })), `room ${r.n}, push ${k}`); }
  }); }
});

test('the rest: the big one is a step beside the shelf, if it can be leaned there, and by its back he gets on to the shelf; without it the shelf is out of reach', () => {
  const st = layDirect(threadFixtureLevel(BRINK_TOY), brinkRooms([BIG_ROOM]), 'normal') as unknown as Stage, l = st.rollers[0], X = l.edges!.bounds[0], F = l.edges!.base;
  const v = sleeperView(st), backs = v.platforms.filter((p) => Math.abs(p.y - F + 80) < 1 && p.width === 80 && p.x > X && p.x < X + 640).map((p) => Math.round(p.x + 40 - X)).sort((a, b) => a - b); assert.deepEqual(backs, [120, 360], 'where it lies, and one step beside the shelf');
  // (a pit it falls into on the way there: it can't be leaned to the shelf any more, so there is no step)
  const F0 = st.platforms.find((p) => solidAt(p, X + 200, F))!, pit = { ...st, platforms: [...st.platforms.filter((p) => p !== F0), { ...F0, width: X + 160 - F0.x }, { ...F0, id: 9001, x: X + 160, y: F + 80, width: 80 }, { ...F0, id: 9002, x: X + 240, width: F0.x + F0.width - X - 240 }] }; assert.ok(!sleeperView(pit).platforms.some((p) => p.width === 80 && Math.abs(p.x + 40 - X - 120) < 1 && Math.abs(p.y - F + 80) < 1));
  // (a block hangs low over it: he can't get over to its other side, and from this one it only goes away from the shelf)
  const under = { ...st, platforms: [...st.platforms, { id: 9003, x: X + 320, y: F - 600, width: 80, height: 470, type: 'solid', style: 'moss_stone' } as Platform] }; assert.ok(!sleeperView(under).platforms.some((p) => p.width === 80 && Math.abs(p.x + 40 - X - 120) < 1 && Math.abs(p.y - F + 80) < 1));
  // (as it lies in 7-7: the shelf at its far end, so off room 4's highest ledge, its wall down, nobody flies over to it either, 12-24)
  const own = stage('normal'), o = own.rollers[HEAVY_ROOMS.findIndex((r) => r.n === 'rest')], x0 = o.edges!.bounds[0], y0 = o.edges!.base, shelf = own.platforms.find((p) => p.x > x0 + 540 && p.x < x0 + 600 && Math.abs(p.y - y0 + 230) < 1)!;
  assert.deepEqual(sleeperView(own).platforms.filter((p) => Math.abs(p.y - y0 + 80) < 1 && p.width === 80 && p.x > x0 && p.x < x0 + 640).map((p) => Math.round(p.x + 40 - x0)).sort((a, b) => a - b), [280, 520]);
  const got = (s: Stage, from?: { x: number; y: number }) => validateStage(s, from ? { from } : {}).reachableIds.includes(shelf.id), none = { ...own, platforms: own.platforms.filter((p) => p.id !== o.ids.big1) };
  for (const from of [undefined, { x: x0 + 300, y: y0 }]) { assert.ok(got(own, from)); assert.ok(!got(none, from), 'no stone, no shelf'); }
  assert.ok(!noWay(none), 'the way on needs no step there');
});

test('a stage with no sleepers is handed back as it is, and so is one whose sleepers have no edges; the stage itself is never touched', () => {
  const s = { platforms: [] }; assert.equal(sleeperView(s), s);
  const lean = layDirect(threadFixtureLevel('7-70'), leanToyLayout('normal'), 'normal') as unknown as Stage; assert.ok(lean.rollers.length); assert.equal(sleeperView(lean), lean);
  const st = stage('normal'), was = JSON.stringify(st.platforms); sleeperView(st); assert.equal(JSON.stringify(st.platforms), was);
});
