/** WHAT THE LEVEL CHECK SEES of the stones that sleep (sleeperView.ts, ENG-W6HERD): the whole level can be walked, and each wall is earned: take away what its room needs and the check says no way */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HEAVY_ROOMS, HEAVY_TOY, heavyLayout } from './direct/heavyHarness.ts';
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
  // (all of it read off the room's own row: the shelf may stand at either end, and the stone lie anywhere between)
  const st = stage('normal'), i = HEAVY_ROOMS.findIndex((r) => r.n === 'rest'), row = HEAVY_ROOMS[i], l = st.rollers[i], X = l.edges!.bounds[0], F = l.edges!.base;
  const f = row.floors.find((q) => q[2] > 0)!, shelf = st.platforms.find((p) => solidAt(p, X + (f[0] + f[1]) / 2, F - f[2]))!, { mid, size } = row.stones[0], half = size / 2, far = f[0] > mid, step = far ? f[0] - half : f[1] + half, d = far ? 1 : -1;
  assert.ok(shelf); assert.ok(Math.abs(step - mid) >= 2 * size, 'one place at least between the stone and its step');
  const backs = (t: Stage) => sleeperView(t).platforms.filter((p) => Math.abs(p.y - F + size) < 1 && p.width === size && p.x > X - 1 && p.x < X + row.w).map((p) => Math.round(p.x + half - X)).sort((a, b) => a - b);
  assert.deepEqual(backs(st), [mid, step].sort((a, b) => a - b), 'where it lies, and one step beside the shelf');
  // (a pit it falls into on the way there, the last place before the step: it can't be leaned to the shelf any more, so there is no step)
  const p0 = X + step - d * size - half, F0 = st.platforms.find((p) => solidAt(p, p0 + half, F))!, pit = { ...st, platforms: [...st.platforms.filter((p) => p !== F0), { ...F0, width: p0 - F0.x }, { ...F0, id: 9001, x: p0, y: F + size, width: size }, { ...F0, id: 9002, x: p0 + size, width: F0.x + F0.width - p0 - size }] }; assert.ok(!backs(pit).includes(step), 'a pit');
  // (he can't come to the side he has to lean it from. The shelf behind him as he comes: a block hangs low over the stone, and from this side it only goes away from the shelf. The shelf ahead: a wall before the stone)
  const under = { ...st, platforms: [...st.platforms, { id: 9003, x: X + (far ? mid - 3 * size : mid) - half, y: F - 600, width: size, height: far ? 600 : 600 - size - 50, type: 'solid', style: 'moss_stone' } as Platform] }; assert.ok(!backs(under).includes(step), 'no way to its other side');
  // (from the floor of the room itself: off room 4's highest ledge, its wall down, he flies over to a shelf at that end with a second jump, in the check and in the engine alike, 12-24)
  const from = { x: X + (far ? half : 300), y: F }, high = st.platforms.filter((p) => p.x < X && p.x > X - 800 && p.y < F - 400 && p.height < 60), low = { ...st, platforms: st.platforms.filter((p) => !high.includes(p)) }; assert.ok(high.length);
  const got = (t: Stage) => validateStage(t, { from }).reachableIds.includes(shelf.id), none = { ...low, platforms: low.platforms.filter((p) => p.id !== l.ids.big1) };
  assert.ok(got(low)); assert.ok(!got(none)); assert.ok(!noWay({ ...st, platforms: st.platforms.filter((p) => p.id !== l.ids.big1) }), 'the way on needs no step there');
});

test('a stage with no sleepers is handed back as it is, and so is one whose sleepers have no edges; the stage itself is never touched', () => {
  const s = { platforms: [] }; assert.equal(sleeperView(s), s);
  const lean = layDirect(threadFixtureLevel('7-70'), leanToyLayout('normal'), 'normal') as unknown as Stage; assert.ok(lean.rollers.length); assert.equal(sleeperView(lean), lean);
  const st = stage('normal'), was = JSON.stringify(st.platforms); sleeperView(st); assert.equal(JSON.stringify(st.platforms), was);
});
