import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Bags, Gate, HIT_TRIM, recFor, ruleFor, WORLD_SURFACE } from './sfxRec.ts';
import { TAKE_DB, BED_DB } from './sfxRecLevels.ts';
import { ENEMY_ORDER, hitArg, MATERIALS } from './combat.ts';
import { AMB_SHOTS, AMB_WORLD, AMBIENT_TYPES } from './ambience.ts';

// the takes are in two packs, takes-his.mp3 and takes-rest.mp3 (tools/audio/sfxv1/pack.py); the beds are their own files
const packs = ['his', 'rest'].map((w) => {
  const pack = fs.readFileSync(new URL(`../assets/sfxrec/takes-${w}.mp3`, import.meta.url)), headLen = pack.readUInt32LE(0);
  return { pack, headLen, packed: JSON.parse(pack.subarray(4, 4 + headLen).toString('utf8')) as Array<[string, number]> };
});
const packed = packs.flatMap((p) => p.packed);
const beds = fs.readdirSync(new URL('../assets/sfxrec/', import.meta.url)).filter((f) => /^bed\d+_\d+\.mp3$/.test(f));
const files = [...packed.map(([n]) => n), ...beds];
const takes = (fx: string) => files.filter((f) => new RegExp(`^${fx}_\\d+\\.mp3$`).test(f)).length;

test('every effect the game asks for has recorded takes, and every take its level', () => {
  const calls: Array<[string, number | undefined]> = [
    ['jump', undefined], ['doubleJump', undefined], ['punch', undefined], ['kick', undefined], ['megaPunch', undefined], ['whoosh', undefined],
    ['flower', 3], ['leaf', undefined], ['fruit', undefined], ['heart', undefined], ['superHeart', undefined], ['relic', undefined],
    ['critter', undefined], ['hurt', undefined], ['eagle', undefined], ['climb', undefined], ['checkpoint', undefined], ['oneUp', undefined],
    ['uiTap', undefined], ['uiConfirm', undefined], ['uiBack', undefined], ['pauseIn', undefined], ['pauseOut', undefined], ['respawn', undefined],
    ['vine', undefined], ['shrine', undefined], ['bossAppear', 1], ['rock', undefined], ['rockWarn', undefined], ['windChime', undefined],
    ...Array.from({ length: 11 }, (_, i) => ['bossTell', i + 1] as [string, number]),
    ['bounce', undefined], ['log', undefined], ['crumble', undefined], ['thorns', undefined], ['gate', undefined],
    ...[0, 1, 2].map((a) => ['glide', a] as [string, number]), ...[0, 1, 2].map((a) => ['power', a] as [string, number]),
    ...[0, 1, 2].map((a) => ['star', a] as [string, number]), ...[0, 1, 2].map((a) => ['splash', a] as [string, number]),
    ...[0.1, 0.5, 0.9].map((a) => ['land', a] as [string, number]),
    ...MATERIALS.flatMap((m) => [hitArg(false, m), hitArg(true, m)].map((a) => ['hit', a] as [string, number])),
    ...ENEMY_ORDER.map((_, i) => ['defeat', i] as [string, number]), ['defeat', 99],
  ];
  for (const [name, arg] of calls) {
    const r = recFor(name, arg);
    assert.ok(r, `${name} is recorded`);
    const n = takes(r!.fx);
    assert.ok(n >= 1, `${name} -> ${r!.fx} has takes`);
    for (const k of r!.takes ?? []) assert.ok(k < n, `${name} -> ${r!.fx} take ${k} of ${n}`);
    assert.equal(TAKE_DB[r!.fx]?.length, n, `${r!.fx}: a level for every take`);
  }
  for (const s of ['moss', 'wood', 'stone', 'water'] as const) assert.ok(takes(recFor('step', undefined, s)!.fx) >= 6, s);
  // the few the recorded set leaves to their synthesized versions
  for (const n of ['roar', 'ocelotCall', 'levelStart', 'heartbeat']) assert.equal(recFor(n, 0), null, n);
});

/** EVERY EFFECT BY NAME, ONCE. These play their own recording, the one that bears their name ... */
const OWN = ['jump', 'doubleJump', 'megaPunch', 'flower', 'leaf', 'fruit', 'heart', 'superHeart', 'relic', 'critter', 'hurt', 'eagle', 'climb', 'checkpoint', 'oneUp', 'uiTap', 'uiConfirm', 'uiBack',
  'pauseIn', 'pauseOut', 'respawn', 'vine', 'rock', 'rockWarn', 'windChime', 'bounce', 'log', 'crumble', 'thorns', 'gate', 'bossSlam', 'bossTell', 'glide', 'power', 'star', 'landing', 'splash'];
/** ... and these borrow another's, on purpose: who, and whose. Nobody but `knock` sounds like the log */
const BORROWED: Readonly<Record<string, string>> = { punch: 'swish', kick: 'swish', whoosh: 'swish', shrine: 'pz_solved', bossAppear: 'bossSlam', land: 'landing', knock: 'log', stoneMoves: 'crumble', stoneClick: 'pz_press', rockFalls: 'rock', stoneDoor: 'crumble', giantFist: 'hit_generic', sniff: 'ko_ocelot' };

test('every effect plays its OWN recording (from 11-15 to 12-24 the jump, the petal, his hurt and 23 more all played the log knock: its case stood in the middle of their list)', () => {
  const arg = (n: string) => (n === 'bossTell' ? 1 : undefined);
  for (const n of OWN) assert.equal(recFor(n, arg(n))?.fx, n, n);
  for (const [n, fx] of Object.entries(BORROWED)) assert.equal(recFor(n, arg(n))?.fx, fx, n);
  // the list is whole: every name recFor knows is on it, and every recording is asked for by somebody (his steps, the hits, the last sounds, the puzzle kits' and the places' own go by what was
  // stepped on, hit or done: the test before this one)
  const src = fs.readFileSync(new URL('./sfxRec.ts', import.meta.url), 'utf8'), body = src.slice(src.indexOf('export function recFor'), src.indexOf('export function recForPuzzle'));
  const known = [...body.matchAll(/^ {4}case '(\w+)':/gm)].map((m) => m[1]).filter((n) => !['step', 'hit', 'defeat', 'puzzle'].includes(n)).sort();
  assert.deepEqual(known, [...OWN, ...Object.keys(BORROWED)].sort(), 'an effect that is not on the list, or one that recFor has lost');
  const idle = Object.keys(TAKE_DB).filter((fx) => !OWN.includes(fx) && !Object.values(BORROWED).includes(fx) && !/^(pz_|hit_|ko_|step|shot)/.test(fx));
  assert.deepEqual(idle, [], 'recordings nobody plays');
});

test('the effects that fire often have three or more takes, and every hit is its own body (no shared generic hit)', () => {
  for (const fx of ['jump', 'doubleJump', 'swish', 'flower', 'stepMoss', 'stepWood', 'stepStone', 'stepWater', 'rock', 'vine', 'leaf', 'climb', 'uiTap', 'windChime']) {
    assert.ok(takes(fx) >= 3, `${fx}: ${takes(fx)} takes`);
  }
  assert.equal(recFor('hit', hitArg(false, 'fur'))!.fx, 'hit_fur');
  assert.deepEqual(recFor('hit', hitArg(true, 'scale'))!.takes, [3, 4, 5]);
  assert.equal(recFor('defeat', ENEMY_ORDER.indexOf('jaguar'))!.fx, 'ko_jaguar');
  assert.equal(recFor('defeat', ENEMY_ORDER.indexOf('ant_hazard'))!.fx, 'ko_ant');
});

test('a landing is picked by how far he fell; footsteps by the ground', () => {
  assert.deepEqual(recFor('land', 0.1)!.takes, [0, 1]);
  assert.deepEqual(recFor('landing', 0.5)!.takes, [2, 3]);
  assert.deepEqual(recFor('land', 1)!.takes, [4, 5]);
  assert.equal(recFor('step', undefined, WORLD_SURFACE[4])!.fx, 'stepStone');
  assert.equal(recFor('step', undefined, WORLD_SURFACE[8])!.fx, 'stepWood');
});

test('the shuffle bag plays every take once before any repeats, and never the same one twice in a row', () => {
  let seed = 7;
  const bags = new Bags(() => ((seed = (seed * 16807) % 2147483647) / 2147483647));
  const seq: number[] = [];
  for (let i = 0; i < 60; i++) seq.push(bags.next('x', [0, 1, 2, 3, 4, 5]));
  for (let i = 0; i < 60; i += 6) assert.equal(new Set(seq.slice(i, i + 6)).size, 6);
  for (let i = 1; i < 60; i++) assert.notEqual(seq[i], seq[i - 1]);
});

test('rocks never stack: four inside 0.7 s play at most three, and two inside the gap play one', () => {
  const g = new Gate();
  const played = [0, 0.13, 0.26, 0.29].filter((t) => g.allow('rock', t)).length;
  assert.equal(played, 3);
  const g2 = new Gate();
  assert.equal([0, 0.05].filter((t) => g2.allow('rock', t)).length, 1);
  assert.equal(ruleFor('windChime').gap, 1.4);
});

test('every place has its recorded bed and level, and its one-shots exist', () => {
  for (const t of AMBIENT_TYPES) {
    const w = AMB_WORLD[t];
    assert.equal(takes(`bed${w}`), 1, t);
    assert.ok(Number.isFinite(BED_DB[w]), `${t}: level`);
    const s = AMB_SHOTS[t];
    if (s) assert.ok(takes(s.fx) >= 2, `${t}: ${s.fx}`);
  }
});

test('the recorded set stays small: under 3 MB in all, no take over 200 KB, and each pack adds up', () => {
  let total = packs.reduce((a, p) => a + p.pack.length, 0);
  for (const [n, len] of packed) assert.ok(len < 200_000, `${n}: ${len}`);
  for (const { pack, headLen, packed: own } of packs) assert.equal(4 + headLen + own.reduce((a, [, n]) => a + n, 0), pack.length);
  for (const f of beds) {
    total += fs.statSync(new URL(`../assets/sfxrec/${f}`, import.meta.url)).size;
  }
  assert.ok(total < 3_000_000, `${total}`);
});

test('a stone that moves: the greater it is the lower and the louder, and never two in half a second, whatever else crumbles', () => {
  let was = recFor('stoneMoves', 0)!;
  for (const k of [0.25, 0.5, 0.8, 1]) { const q = recFor('stoneMoves', k)!; assert.ok(q.speed! < was.speed! && q.db! > was.db!, `${k}`); was = q; }
  assert.ok(was.db === 0 && recFor('stoneMoves', 5)!.speed === was.speed);
  const g = new Gate();
  assert.deepEqual([0, 0.2, 0.49, 0.51, 0.9].map((t) => g.allow('stoneMoves', t)), [true, false, false, true, false]);
  assert.equal(g.allow('crumble', 0.9), true, 'its own rule, not the crumbling\'s');
});

test('the blows stay under the music, take by take: what stood out is down, nothing is up, and a guardian\'s come down less, for his music is louder', () => {
  for (const trim of Object.values(HIT_TRIM)) for (const db of Object.values(trim!)) assert.ok(db < 0 && db > -15, `${db}`);
  const call = (heavy: boolean, m: (typeof MATERIALS)[number]) => recFor('hit', hitArg(heavy, m))!;
  assert.equal(call(true, 'guardian').fx, 'hit_generic');
  for (const k of [3, 4, 5]) assert.ok((call(true, 'guardian').trim![k] ?? 0) > call(true, 'generic').trim![k]);
  assert.deepEqual(call(false, 'fur').trim, HIT_TRIM.fur);
  for (const k of call(false, 'fur').takes!) assert.equal(HIT_TRIM.fur![k], undefined, 'his light blow on fur is as it was');
});
