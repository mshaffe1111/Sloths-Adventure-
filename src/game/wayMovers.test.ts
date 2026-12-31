/** The pace test's eye for World 7's things (tools/inspect/wayMovers.ts, ENG-BOTS2): each is something to do only while it is, and a thing that only stands there is nothing. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { closing, KNOWN, STIRS, stirs, type Stir } from '../../tools/inspect/wayMovers.ts';
import { PACE, Watch } from '../../tools/inspect/wayPace.ts';
import { WAY_HANDS } from '../../tools/inspect/wayHands.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { BED } from './homeFlowers.ts';
import { GUARDIANS } from './guardian.ts';

const HIM = { x: 1000, y: 600, vx: 0, grounded: true }, GATE = 77;
const now = (q: object, dir = 0, on = -1): Stir => stirs([q as { kind: string }], HIM, dir, on, (id) => (id === GATE ? 1400 : undefined));

test('a face: the moment he treads on it he has asked; then he waits for it; its open gate is a race, but only on the way to it; shut, or once he is past, nothing', () => {
  const face = (phase: string, t: number, gate = false) => ({ kind: 'face', rows: [{ ask: 5, stone: GATE, ...(gate ? { gate: {} } : {}) }], runs: [{ phase, t, on: true }] });
  assert.deepEqual([now(face('shut', 9), 0, 5), now(face('breath', 0.03), 0, 5), now(face('breath', 1), 0, 5), now(face('move', 1), 0, 5), now(face('rest', 1), 0, 5), now(face('move', 1), 0, 6)], [null, 'deed', 'watch', 'watch', null, null]);
  assert.deepEqual([now(face('rest', 1, true), 1), now(face('rest', 1, true), -1), now(face('rest', 1, true), 0), now(face('shut', 1, true), 1)], ['deed', null, null, null]);
});
test('a stone he leans on, rolls, brings home: asleep it is nothing, and in its hollow with the wall down neither; far off it is not his business', () => {
  const stone = (phase: string, t: number, k = 0, x = 1200) => ({ kind: 'roller', stones: [{ row: 0, r: { phase, t, x, y: 600 } }], ways: [{ k }] });
  assert.deepEqual([now(stone('sleep', 5)), now(stone('think', 0)), now(stone('think', 1)), now(stone('roll', 1)), now(stone('in', 0)), now(stone('in', 1)), now(stone('in', 9, 1)), now(stone('roll', 1, 0, 5000))], [null, 'deed', 'watch', 'watch', 'deed', 'watch', null, null]);
});
test('his friends coming after him, the head or the hand that carries him, a chair, a tile, a door, a carving: while they do something, and no longer', () => {
  const man = (goes: boolean, comes?: object) => ({ kind: 'sentry', men: { men: [{ x: 800, y: 600, goes, row: { comes } }] } }), hall = (ride: object | null, goes = false) => ({ kind: 'hall', now: 0, runs: [{ ride, three: [{ goes }] }] });
  assert.deepEqual([now(man(true, {})), now(man(false, {})), now(man(true))], ['watch', null, null]);
  assert.deepEqual([now(hall({})), now(hall(null, true)), now(hall(null))], ['watch', 'watch', null]);
  assert.deepEqual([now({ kind: 'head', on: 'on', carries: () => true }), now({ kind: 'head', on: 'waits', carries: () => false })], ['watch', null]);
  const wall = (trod: number, k: number) => ({ kind: 'chairWall', walls: [{ laid: { row: { x: 1100 } }, run: { seats: [{ k, trod }] } }], lone: [] });
  assert.deepEqual([now(wall(0.2, 1)), now(wall(-1, 0.5)), now(wall(-1, 1)), now(wall(-1, 0))], ['deed', 'watch', null, null]);
  const crack = { kind: 'crack', rows: [{ tile: 9 }] };
  assert.deepEqual([now(crack, 1, 9), now(crack, 1, 8)], ['deed', null]);
  assert.deepEqual(['asleep', 'eye', 'awake'].map((phase) => now({ kind: 'greatDoor', runs: [{ phase, t: 1 }] })), [null, 'watch', null]);
  assert.deepEqual([now({ kind: 'picture', run: {} }), now({ kind: 'picture', run: null }), now({ kind: 'dugHall' })], ['watch', null, null]);
  assert.deepEqual([[], [{ what: 'click' }], [{ what: 'click' }, { what: 'stands' }]].map((log) => now({ kind: 'twoBodies', log })), [null, 'watch', null]);
});
test('the last sun (8-1): while he stands in it for it, that is the deed; the star and the first leaf on their way, he waits; walking up to it, the leaves after it, and a level that has none: nothing', () => {
  const P = { x: 1000, y: 600, vx: 0, grounded: true }, on = (last?: { stood: number; out: number; at: number }) => stirs([{ kind: 'sun', sun: { last } }] as never, P, 0, -1, () => undefined);
  assert.deepEqual([on({ stood: 0.3, out: -1, at: -1 }), on({ stood: 0.9, out: 1.2, at: -1 }), on({ stood: 0, out: -1, at: -1 }), on({ stood: 0.9, out: 4, at: 0 }), on()], ['deed', 'watch', null, null, null] as Stir[]);
});
test('the flowers (8-4): holding still with the cold one till it is warm is the deed; his lights on their way to bed and the tree going out after them, he watches; dark, beside it but not still, warm, or on the road: nothing; home at the gate, it is over', () => {
  const home = (phase: string, more: { sat?: number; warm?: number; bedT?: number; foot?: boolean } = {}) => ({ kind: 'homeFlowers', at: 0, sat: more.sat ?? 0, rows: [{ foot: more.foot === false ? undefined : {} }], runs: [{ phase, bedT: more.bedT ?? 0, warm: more.warm ?? 0 }] });
  assert.deepEqual([now(home('home', { sat: 0.5, warm: 0.2 })), now(home('home', { sat: 0, warm: 0.2 })), now(home('home', { sat: 4, warm: 1 })), now(home('out', { sat: 1 }))], ['deed', null, null, null]);
  assert.deepEqual([now(home('bed', { bedT: 1 })), now(home('bed', { bedT: BED.dark - 0.1 })), now(home('bed', { bedT: BED.dark + 0.1 })), now(home('bed', { bedT: 3, foot: false }))], ['watch', 'watch', null, null]);
  assert.deepEqual([closing([home('done')]), closing([home('home')]), closing([home('bed')])], [true, false, false]);
});
test('the sleepwalkers: while one really walks over him he holds still for it; near him on its way, he waits for it; he hangs there with nobody on him, or one asleep on him, or far off: nothing; Dot in bed, it is over', () => {
  const W = (how: string, x = 1100, y = 600) => ({ how, x, y }), sleep = (hangs: boolean, over: object[], walkers: object[] = []) => ({ kind: 'sleepwalk', run: { hangs: hangs ? { gap: 0 } : null, over: () => over, walkers, done: false } });
  assert.deepEqual([now(sleep(true, [{}])), now(sleep(true, [])), now(sleep(true, [{ nap: true }])), now(sleep(false, []))], ['deed', null, null, null]);
  assert.deepEqual([now(sleep(true, [], [W('walks')])), now(sleep(true, [], [W('sits')])), now(sleep(true, [], [W('home')])), now(sleep(true, [], [W('walks', 1900)])), now(sleep(true, [], [W('climbs', 1100, 1200)]))], ['watch', null, null, null, null]);
  const nose = (noses: number, shuts: boolean) => { const q = sleep(true, [{}]); return { ...q, run: { ...q.run, noses, shuts } }; }; assert.deepEqual([now(nose(0, false)), now(nose(1, false)), now(nose(3, true))], ['deed', 'watch', 'deed'], 'nose to nose he has to let go: hanging on is no deed');
  assert.deepEqual([closing([sleep(true, [])]), closing([{ ...sleep(true, []), run: { ...sleep(true, []).run, done: true } }] as never)], [false, true]);
});
test('the Golem: a wave that runs at him and the sentence he holds still for are deeds; what comes back to him, and what he has laid, he waits for; asleep, or the wave gone by, nothing', () => {
  const golem = (part: string, o: { todo?: number; wave?: [number, number]; said?: [string, number] } = {}) => ({ kind: 'copyHand', it: { todo: Array(o.todo ?? 0).fill(0) }, fight: { part, waves: o.wave ? [{ x: o.wave[0], d: o.wave[1] }] : [] }, said: o.said ? { mode: o.said[0], knocks: Array(o.said[1]).fill(0) } : null });
  assert.deepEqual([now(golem('game')), now(golem('game', { todo: 1 })), now(golem('one', { wave: [800, 1] })), now(golem('one', { wave: [1200, 1] })), now(golem('one', { wave: [300, 1] }))], [null, 'watch', 'deed', null, null]);
  assert.deepEqual([now(golem('three', { said: ['says', 2] })), now(golem('three', { said: ['ear', 1] })), now(golem('three', { said: ['ear', 0] })), now(golem('broken'))], ['deed', 'watch', null, 'watch']);
  assert.equal(closing([golem('end')]), true);
});
test('on the slide: what lies ahead of him, soon enough; and a petal he must lean over to, never one in his own line', () => {
  const at = (obstacles: number[], petals: Array<[number, number]>) => stirs([], HIM, 0, -1, () => undefined, { sliding: true, sim: { z: 100, x: 0, c: { speed: 10, obstacles: obstacles.map((z) => ({ z })), petals: petals.map(([z, x]) => ({ z, x })) } } });
  assert.deepEqual([at([115], []), at([90], []), at([100 + 10 * STIRS.slide + 5], []), at([], [[110, 1.5]]), at([], [[110, 0.2]]), at([], [])], ['deed', null, null, 'deed', null, null]);
});
test('what he only waits for counts for 4 s between two deeds, however long it takes', () => {
  const w = new Watch(), view = { x0: 0, y0: 0, x1: 1, y1: 1 }; let s = 0;
  for (let k = 0; k < 300; k++) if (w.step([], 0, k / 30, 1 / 30, true, view, true)) s += 1 / 30;
  assert.ok(Math.abs(s - PACE.quiet) < 0.05, `${s}`);
  w.deed(); assert.ok(w.step([], 0, 11, 1 / 30, true, view, true));
});
test('the last picture of a level that ends by itself is no play; every hand on the list is for a level laid by hand', () => {
  assert.deepEqual([closing([{ kind: 'hall', brow: { run: { done: 5 } } } as never]), closing([{ kind: 'hall', brow: { run: { done: 0 } } } as never]), closing([{ kind: 'hall' }])], [true, false, false]);
  assert.deepEqual([closing([{ kind: 'flip', over: 0 } as never]), closing([{ kind: 'flip', over: NaN } as never])], [true, false]);
  for (const id of Object.keys(WAY_HANDS)) assert.ok(DIRECT_LEVELS[id], id);
  assert.ok(KNOWN.length >= 10);
});

test('the night tree (8-8): by the three doors an ear going up while he moves, an open eye, a look are the deed, and the leaf on its way is worth watching; nobody has heard him, he stands, the ear is another door\'s, or he has not got the little one: nothing. In a tree only when all are in bed and the last one is his', () => {
  const doors = (ear: number, eye = -1, more: object = {}) => ({ kind: 'nightTree', tree: { calm: 2 }, doors: { run: { at: 1, babe: 'back', stare: null, gifts: [9, -1, -1], sleepers: [{ door: 1, ear, eye }, { door: 0, ear: 1, eye: 1 }], ...more } } }), walks = (q: object): Stir => stirs([q as { kind: string }], { ...HIM, vx: 200 }, 1, -1, () => undefined);
  assert.deepEqual([walks(doors(0.4)), now(doors(0.4)), walks(doors(0)), now(doors(1, 0.3)), now(doors(0, -1, { stare: { t: 1 } })), walks(doors(0.4, -1, { babe: 'lies' })), walks(doors(0.4, -1, { babe: 'nest' }))], ['deed', null, null, 'deed', 'deed', null, null]);
  assert.deepEqual([now(doors(0, -1, { gifts: [9, 1, -1] })), now(doors(0, -1, { gifts: [9, 5, -1] }))], ['watch', null]);
  const tree = (calm: number) => ({ kind: 'nightTree', doors: null, tree: { calm } }); assert.deepEqual([walks(tree(-1)), now(tree(-1)), now(tree(0.5))], [null, null, 'watch']);
});

test('a thing in each hand (9-9): taking one up, laying it down, fitting it in, taking it out, a coal running at him, the page and the knock are deeds; what he waits for is watched; a gate going up by itself, a hook, a hint, a coal that runs away from him, and the last room, however much stands in it, are nothing', () => {
  const say = (q: object, x = 0): Stir => stirs([q as never], { x, y: 0, vx: 200, grounded: true }, 1, -1, () => undefined);
  const hoard = (what: string, ago = 0, coals: object[] = [], things: object[] = []) => ({ kind: 'twoHands', now: { told: [{ t: 10 - ago, what }], it: { t: 10, things }, tools: { coals } } });
  for (const w of ['takes', 'puts', 'throws', 'fits', 'out']) assert.deepEqual([say(hoard(w)), say(hoard(w, 0.5))], ['deed', null], w);
  for (const w of ['opens', 'shuts', 'hangs', 'hint', 'look', 'lands', 'rope', 'goes', 'peeps']) assert.equal(say(hoard(w)), null, `planted: ${w}`);
  assert.deepEqual([say(hoard('opens', 0, [{ x: 200, y: 0, vx: -210 }])), say(hoard('opens', 0, [{ x: 200, y: 0, vx: 210 }])), say(hoard('opens', 0, [{ x: 900, y: 0, vx: -210 }])), say(hoard('opens', 9, [], [{ rolls: 9.9, is: 'falls' }])), say(hoard('opens', 9, [], [{ rolls: 9.9, is: 'lies' }]))], ['deed', null, null, 'watch', null]);
  const door = (q: object) => ({ kind: 'visit', it: { page: 'no', auto: -1, knocked: -1, opened: 0, t: 10, took: -9, ...q } });
  assert.deepEqual([say(door({})), say(door({ page: 'out' })), say(door({ page: 'held', took: 10 })), say(door({ page: 'held', took: 5 })), say(door({ page: 'in', auto: 0.3 })), say(door({ page: 'in', knocked: 0.05 })), say(door({ page: 'in', knocked: 2 })), say(door({ page: 'in', knocked: 5, opened: 1 }))], [null, 'watch', 'deed', null, 'watch', 'deed', 'watch', null]);
});
test('the flight (8-6): from the last bed on he only looks, the leaf given away; in the air, standing on a crown, and on his feet before and after it, nothing of that counts', () => {
  const at = (part: string, home = NaN) => closing([{ kind: 'swoop', part, home } as never]);
  assert.deepEqual([at('walks'), at('takes'), at('flies'), at('flies', 90), at('lays', 90), at('foot', 90)], [false, false, false, true, true, false]);
});

test('the Monarch (8-10): her feathers, his eyes shut and her one breath ask something of him; her page, her way to him and the way to the next wood are watched; her pauses, and sleeping on for nothing, are nothing', () => {
  const she = (mode: string, m: { up?: number; off?: number; out?: boolean } = {}, more: object = {}) => ({ kind: 'monarch', m: { mode, up: m.up ?? 0, off: m.off ?? 0, out: !!m.out }, round: 0, rows: [1, 2, 3], now: { brings: null }, ...more });
  const say = (q: object): Stir => stirs([q as never], { x: 0, y: 0, vx: 0, grounded: true }, 0, -1, () => undefined);
  assert.deepEqual([say(she('comes', { up: 1 })), say(she('comes', { off: 0.3 })), say(she('settles', { off: 0.6 })), say(she('hangs', { off: 1.2 })), say(she('breath'))], ['deed', 'deed', 'deed', 'deed', 'deed']);
  assert.deepEqual([say(she('comes')), say(she('reads')), say(she('carries')), say(she('stands')), say(she('won')), say(she('waits', {}, { now: { brings: 1 } }))], ['watch', 'watch', 'watch', 'watch', 'watch', 'watch']);
  assert.deepEqual([say(she('waits')), say(she('leaves')), say(she('hangs')), say(she('hangs', { off: 6, out: true })), say(she('waits', { off: 9 }))], [null, null, null, null, null], 'planted: her pauses; he looks at her and does nothing; he sleeps on though her page is out; he sleeps while she waits');
  assert.deepEqual([closing([she('won')]), closing([she('won', {}, { round: 2 })]), closing([she('reads', {}, { round: 2 })])], [false, true, false], 'only the last round won is the end');
});

test('a guardian of the shared frame (guardian.ts): what his cast says one does who knows the round is the deed; while it says nothing, and between the rounds, he watches (4 s at the most); his end is no play', () => {
  let does: object = {}; GUARDIANS.testOnly = { knows: () => does } as never; const g = (part: string) => ({ kind: 'guardian', g: { part, row: { cast: 'testOnly' } } });
  try {
    for (const d of [{ punch: true }, { goes: -1 }, { jump: true }, { ducks: true }, { pull: true }, { off: true }]) { does = d; assert.equal(now(g('plays')), 'deed', JSON.stringify(d)); assert.equal(now(g('seam')), 'watch'); }
    for (const d of [{}, { goes: 0 }]) { does = d; assert.equal(now(g('plays')), 'watch'); } assert.equal(now(g('over')), null);
    assert.deepEqual(['plays', 'seam', 'end', 'over'].map((p) => closing([g(p)])), [false, false, true, true]);
  } finally { delete GUARDIANS.testOnly; }
});
