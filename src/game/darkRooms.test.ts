/** DARK ON BOTH SIDES OF HIM (9-4, the rooms at x 4,180 and x 8,780): NOBODY STANDS THERE WITH NOTHING NEW (READ-1, 12-29: 32 s for an ordinary hand that held right, minutes for one that hopped blindly; the lead's law of the same day). In the real engine, real hearts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_94, level94Layout, stands94 } from './direct/level94.ts';
import { fireAsks } from './fireLine.ts';
import { ROAD, startsAt, wantOf } from './lampRoad.ts';
import { LampRoadPiece } from './pieces/lampRoadPiece.ts';

type Setting = 'normal' | 'easy'; type How = 'right' | 'left' | 'stands' | 'taps';
/** he has just come to stand `k`, at x; `how` for so many seconds. The longest with nothing new: no lamp, no bowl that flares, no answer from the dark, no heart gone */
function there(set: Setting, k: number, x: number, how: How, secs = 40, every = 60, off = 0): { longest: number; hits: number; hearts: number; free: number } {
  const r = chairToy(LEVEL_94, level94Layout, set), R = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece, s = stands94(set)[k]; r.safe = false; for (let j = 0; j < k; j++) { R.runs[j].done = true; R.runs[j].lit.fill(0); } (R as unknown as { shownEnd: number }).shownEnd = s.edge; r.stand(x, s.floor); for (const c of (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected?: boolean }> } }).currentStage.collectibles) if (c.type === 'heart') c.collected = true; /* (one lies at x 4,390: it would give him back what is counted here) */
  let n = 0, last = 0, longest = 0, hearts = 0, seen = 0, free = 0; const NEW = new Set(['lamp', 'flares', 'copies', 'asks', 'open', 'glad', 'told']), hits = () => R.fires.log.filter((q) => q.what === 'touch').length;
  while (!R.runs[k].done && n++ < 30 * secs) { const t = (n + off) % every, had = hits(); r.frame({ right: how === 'right', left: how === 'left', press: how === 'taps' && t === 0, jump: how === 'taps' && t < 5 }); r.died = false; const lost = 5 - r.p.hp; if (hits() > had && !lost) free++; if (lost > 0 || R.log.slice(seen).some((q) => NEW.has(q.what))) last = n; hearts += Math.max(0, lost); r.p.hp = 5; seen = R.log.length; longest = Math.max(longest, (n - last) / 30); }
  return { longest, hits: hits(), hearts, free };
}
const ROOMS = (['normal', 'easy'] as const).flatMap((set) => stands94(set).flatMap((s, k) => (s.behind === undefined ? [] : [[set, k, s] as const])));
test('they are these: x 4,180 on both settings, x 8,780 on Normal; and each begins on the very px where waiting before it leaves off', () => {
  assert.deepEqual(ROOMS.map(([set, k, s]) => `${set} ${k} ${s.x0}`), ['normal 5 4180', 'normal 8 8780', 'easy 5 4180']); for (const [set, k, s] of ROOMS) for (const d of [-1, 0, 1]) assert.ok(there(set, k, startsAt(s)[1] + d, 'stands', 20).longest < 12, `${set} ${k}, ${d}`);
});
test('FROM TWENTY PLACES IN EACH, holding right, holding left, only tapping, only standing: something new within 15 s, always', () => {
  for (const [set, k, s] of ROOMS) for (const how of ['right', 'left', 'stands', 'taps'] as const) for (let i = 0; i < 20; i++) { const x0 = startsAt(s)[1] /* (before that it is not dark behind him yet, and he can walk back) */, x = x0 + ((s.edge - ROAD.hold - 4 - x0) * i) / 19, q = there(set, k, x, how, 40, [30, 60, 90][i % 3], i * 7); assert.ok(q.longest < 15, `${set}, stand ${k}, from ${Math.round(x)}, ${how}: ${q.longest.toFixed(1)} s`); }
});
test('THE FIRST FROM BEHIND HIM IS FREE ONCE: on Normal the next that has him costs a heart, as everywhere; on Easy none ever does', () => {
  const n = there('normal', 5, 4400, 'right'); assert.equal(n.free, 1, JSON.stringify(n)); assert.ok(n.hits >= 4 && n.hearts === n.hits - 1, JSON.stringify(n)); const e = there('easy', 5, 4400, 'right'); assert.equal(e.hearts, 0); assert.ok(e.hits >= 4);
});
/** he answers only what comes from before him (READ-1's hand, 12-29), from x on */
function front(set: Setting, k: number, x: number): { secs: number; done: boolean; hearts: number; said: string[]; backs: number[]; at: number[] } {
  const r = chairToy(LEVEL_94, level94Layout, set), R = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece, s = stands94(set)[k], e = r.e as unknown as { guide(text: string, ...more: unknown[]): unknown; currentStage: { collectibles: Array<{ type: string; collected?: boolean }> } }, guide = e.guide.bind(e), said: string[] = [], at: number[] = []; e.guide = (text, ...more) => { if (text === s.warns) { said.push(text); at.push(R.fires.log.filter((q) => q.what === 'touch').length); } return guide(text, ...more); };
  r.safe = false; for (const c of e.currentStage.collectibles) if (c.type === 'heart') c.collected = true; for (let j = 0; j < k; j++) { R.runs[j].done = true; R.runs[j].lit.fill(0); } (R as unknown as { shownEnd: number }).shownEnd = s.edge; r.stand(x, s.floor); let n = 0, hop = -99, hearts = 0;
  while (!R.runs[k].done && n++ < 30 * 60) {
    const p = r.p, a = fireAsks(R.fires.list.filter((q) => q.vx < 0), { x: p.x, y: p.y, vx: 0, grounded: p.grounded, ducking: p.ducking }, 0.3), w = s.copies && R.ready && !R.fires.list.length && !R.runs[k].queue.length ? wantOf(s, R.runs[k]) : null; if (p.grounded && n - hop > 26 && (a?.act === 'hop' || w === 'low')) hop = n;
    r.frame({ right: x > s.x0 + 100, press: hop === n, jump: n - hop < 5, down: a?.act === 'duck' || w === 'high' }); hearts += Math.max(0, 5 - r.p.hp); r.p.hp = 5; r.died = false;
  }
  return { secs: n / 30, done: R.runs[k].done, hearts, said, backs: R.runs.map((q) => q.backs), at };
}
test('WHO ANSWERS ONLY WHAT COMES FROM BEFORE HIM is told, and is out in under 30 s with two hearts gone at the most, from either edge of either room (READ-1: a life, 34 to 47 s, and not a word): after the second from behind Dot says it, and from then on each of them flies on off him to its lamp; planted: without that he is not out in a minute, and nobody says a thing', () => {
  for (const [set, k, s] of ROOMS) for (const x of [startsAt(s)[1], s.edge - ROAD.hold - 4]) { const q = front(set, k, x), name = `${set}, stand ${k}, from ${x}: ${JSON.stringify(q)}`; assert.ok(q.done && q.secs < 30, name); assert.ok(q.hearts <= (set === 'easy' ? 0 : 2), name); assert.equal(q.said.length, 1, name); assert.ok(q.at[0] <= 4 && q.said[0].split(/\s+/).length <= 8, name); }
  const B = ROAD.backs as { hits: number }, was = B.hits; B.hits = 99; try { const q = front('normal', 5, 4400); assert.ok(!q.done && !q.said.length, JSON.stringify(q)); } finally { B.hits = was; }
});
test('three times she says it, and no more; and who does nothing at all is not carried through on Normal: those from before him are his own', () => {
  const r = chairToy(LEVEL_94, level94Layout, 'normal'), R = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'lampRoad') as unknown as LampRoadPiece, host = (r.e as unknown as { pieceHost: { t: number; player: unknown; help(t: string, o: { key: string }): void } }).pieceHost, keys: string[] = [], s = stands94('normal')[5], run = R.runs[5]; for (let j = 0; j < 5; j++) R.runs[j].done = true; r.stand(4400, s.floor);
  const hit = R as unknown as { fromBehind(n: unknown, q: unknown, host: unknown): void }; const h = Object.assign(Object.create(host), { help: (_: string, o: { key: string }) => keys.push(o.key) }); for (let i = 0; i < 12; i++) hit.fromBehind({ s, r: run, i: 5 }, { x: 4400, spec: { kind: 'low', y: s.floor } }, h); assert.equal(keys.length, ROAD.backs.says); assert.equal(new Set(keys).size, 3, 'each its own, or it is said once');
  const q = there('normal', 5, 4400, 'stands', 60); assert.ok(q.hits > 8 && q.longest < 15);
});
