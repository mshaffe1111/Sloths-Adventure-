/** DARK ON BOTH SIDES OF HIM (9-4, the rooms at x 4,180 and x 8,780): NOBODY STANDS THERE WITH NOTHING NEW (READ-1, 12-29: 32 s for an ordinary hand that held right, minutes for one that hopped blindly; the lead's law of the same day). In the real engine, real hearts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_94, level94Layout, stands94 } from './direct/level94.ts';
import { ROAD, startsAt } from './lampRoad.ts';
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
