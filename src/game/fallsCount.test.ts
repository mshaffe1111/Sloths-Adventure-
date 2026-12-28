/**
 * THE GENERAL'S COUNT (ENG-W6BASKET; SCOUT-W7's w10-journey.md, fault 2): "{N} falls, boy" counted lives alone, and in the new levels he hardly ever loses
 * one. Now every heart and every put-back counts too, each fall once, the same on both settings; an old save keeps what it had and its records' hearts; and
 * no other number, medal or record moves.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { award, emptyStore, evaluate, recordStage, type StageStats } from './badges.ts';
import { BADGE_KEY, loadBadgeStore, oldHearts, parseBadgeStore, saveBadgeStore } from './badgeStore.ts';
import { playKey, withRun } from './playRecords.ts';
import { praiseFor } from '../components/stageSummary.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { ROOMS_TOY, roomsToyLayout } from './direct/roomsHarness.ts';
import { FALL_TOY, fallToyLayout } from './direct/fallHarness.ts';
import type { DirectLayout } from './direct/lay.ts';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const BOTH = ['normal', 'easy'] as const;
/** a play whose lives are really lost, and what its report says */
function play(id: string, s: (typeof BOTH)[number], fn: (r: RealPlay, e: Any, said: () => StageStats) => void, layout?: (s: 'normal' | 'easy') => DirectLayout) {
  setDifficulty(s);
  const go = () => { const r = new RealPlay(id, 1), e = r.e as Any; delete e.loseLife; e.isRunning = true; r.safe = false; r.p.invincibleTimer = 0; r.frame(); fn(r, e, () => e.buildStats(false, 0)); };
  if (layout) DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { if (layout) withFixtureConfig(threadFixtureLevel(id), go); else go(); } finally { if (layout) delete DIRECT_LEVELS[id]; setDifficulty('normal'); }
}
const settle = (r: RealPlay, e: Any) => { for (let i = 0; i < 120 && (e.down || e.irisOpen > 0); i++) r.frame(); };
const told = (q: StageStats) => [q.falls, q.livesLost, q.heartsLost];

test('a heart is one fall; the last heart, which takes the life with it, is still one; a life lost with no heart is one', () => {
  play('1-2', 'normal', (r, e, said) => {
    assert.deepEqual(told(said()), [0, 0, 0]);
    const full = r.p.hp;
    for (let k = 1; k <= full; k++) { r.p.invincibleTimer = 0; e.stompGrace = 0; e.heartsThen = e.statHeartsLost; e.damagePlayer(1); assert.deepEqual(told(said()), [k, k === full ? 1 : 0, k]); }
    settle(r, e);
    assert.deepEqual(told(said()), [full, 1, full], 'getting up at his flag is no fall');
    e.loseLife('pit'); settle(r, e);
    assert.deepEqual(told(said()), [full + 1, 2, full]);
  });
});

test('a put-back that takes nothing is one fall: a soft fall, a teaching river, a room\'s door, a piece\'s set-back, a tangle on Easy, a horn lookout', () => {
  play('1-1', 'normal', (r, e, said) => { r.p.y = e.currentStage.config.levelHeight + 200; r.p.vy = 100; r.frame(); r.frame(); assert.deepEqual(told(said()), [1, 0, 0], 'soft fall'); });
  play('1-2', 'normal', (r, e, said) => { e.pieceHost.setBack(r.p.x + 5, r.p.y); assert.deepEqual(told(said()), [1, 0, 0], 'a piece sets him back'); e.pieceHost.fell(); assert.deepEqual(told(said()), [2, 0, 0], 'and one that does it by its own hand'); });
  play('2-1', 'normal', (r, e, said) => {
    const v = e.currentStage.rivers.find((q: Any) => q.safe);
    Object.assign(r.p, { x: (v.x ?? v.x0) + (v.width ?? v.x1 - v.x0) / 2, y: v.surfaceY + 12, vx: 0, vy: 60, grounded: false });
    r.frame(); assert.deepEqual(told(said()), [1, 0, 0], 'a teaching river');
  });
  play('3-2', 'normal', (r, e, said) => { const q = e.currentStage.safeWater[0]; Object.assign(r.p, { x: (q.x0 + q.x1) / 2, y: e.currentStage.waterY + 40, vx: 0, vy: 60, grounded: false }); r.frame(); assert.deepEqual(told(said()), [1, 0, 0], 'a teaching pool'); assert.ok(Math.abs(r.p.x - q.backX) < 30); });
  // (a bat run's stretch laid here by hand: no stage of the game rolls one any more, World 8 is laid level by level)
  play('1-2', 'normal', (r, e, said) => {
    const z = { x0: r.p.x + 100, x1: r.p.x + 500, setback: r.p.x + 20 }; e.proto.watch = [z]; const x = (z.x0 + z.x1) / 2; Object.assign(r.p, { x, ducking: false });
    Object.assign(e.watch, { phase: 'pass', seen: true, diveT: 0 }); e.proto.bushes = [];
    for (let i = 0; i < 90 && r.p.x === x; i++) e.updateWatch(1 / 30);
    assert.equal(r.p.x, z.setback); assert.deepEqual(told(said()), [1, 0, 0], 'the bats shoo him back');
  });
  play('3-5', 'easy', (r, e, said) => { e.tangleStart(); for (let i = 0; i < 150 && e.tangle; i++) r.frame(); assert.deepEqual(told(said()), [1, 0, 0], 'the tangle on Easy'); });
  play('3-5', 'normal', (r, e, said) => { e.tangleStart(); for (let i = 0; i < 150 && e.tangle; i++) r.frame(); assert.deepEqual(told(said()), [1, 0, 1], 'and on Normal, with its heart'); });
  play(ROOMS_TOY, 'normal', (r, e, said) => {
    const q = e.w5.rooms.row.rooms[0]; r.stand(q.door.x, q.door.floor); for (let i = 0; i < 12; i++) r.frame();
    const n = said().falls!; e.w5.rooms.miss('planted'); r.frame(); assert.deepEqual(told(said()), [n + 1, 0, 0], 'a room');
  }, roomsToyLayout);
  play('1-2', 'normal', (_r, e, said) => { e.w4 = { sendBacks: 3 }; assert.equal(said().falls, 3, 'three send-backs'); e.w4 = null; });
});

test('a drop with a price is ONE fall on Normal, with its heart, and the same one on Easy, with none', () => {
  for (const s of BOTH) for (const x of [0, 1]) play(FALL_TOY, s, (r, e, said) => {
    const gap = fallToyLayout(s).beats[0].x1 - 60, rest = 4000;
    for (let i = 0; i < 6; i++) r.frame();
    Object.assign(r.p, { x: x ? rest + 400 : gap, y: e.currentStage.config.levelHeight + 200, vy: 100, grounded: false }); r.p.invincibleTimer = 0;
    r.frame(); settle(r, e);
    assert.deepEqual(told(said()), [1, 0, s === 'easy' ? 0 : 1], `${s} ${x}`);
  }, fallToyLayout);
});

test('one run is counted once through a Game Over and a Continue, and a run held at a flag keeps its count', () => {
  play('1-2', 'normal', (r, e) => {
    const reports: StageStats[] = []; e.callbacks.onStageStats = (q: StageStats) => reports.push(q);
    const loseAll = () => { for (let i = 0; i < 40 && !e.outOfLives; i++) { e.pieceHost.setBack(r.p.x, r.p.y); r.frame(); e.loseLife('pit'); settle(r, e); } settle(r, e); };
    loseAll(); assert.ok(e.continueFromCheckpoint()); loseAll();
    assert.equal(reports.length, 2);
    assert.equal(reports.reduce(recordStage, emptyStore()).counters.falls, reports[1].falls); assert.equal(reports[1].falls, 2 * reports[1].livesLost);
    const held = e.heldRun(), was = reports[1].falls;
    play('1-2', 'normal', (_q, f, said) => { f.restoreRun(held); assert.equal(said().falls, was); f.restoreRun({ ...held, n: { ...held.n, noHeart: undefined } }); assert.equal(said().falls, held.n.livesLost, 'a run held before this was counted'); });
  });
});

const RUN: StageStats = { win: true, stars: 3, livesLost: 0, heartsLost: 0, floraTotal: 10, floraCollected: 10, timeSec: 90, timeLimit: 0, maxStompChain: 2, maxCombo: 4, stomps: 3, kills: { snake: 2 }, seen: ['snake'], id: '6-3', difficulty: 'normal', quiet: true, punches: 4 };
test('NOTHING ELSE MOVES: put back sixty times, every other number, every medal, the stage\'s record but for its own line of them, and its praise are what they were', () => {
  for (const base of [RUN, { ...RUN, livesLost: 2, heartsLost: 5 }, { ...RUN, win: false }, { ...RUN, id: '10-10' }]) {
    const low = { ...base, falls: base.livesLost + base.heartsLost }, high = { ...base, falls: 60 + base.livesLost + base.heartsLost };
    const a = recordStage(emptyStore(), low), b = recordStage(emptyStore(), high);
    assert.equal(b.counters.falls - a.counters.falls, 60);
    assert.deepEqual({ ...b, counters: { ...b.counters, falls: 0 } }, { ...a, counters: { ...a.counters, falls: 0 } });
    const ctx = { levels: [], gateFound: false, thornHeart: false };
    assert.deepEqual(evaluate({ ...ctx, store: b, stage: high }), evaluate({ ...ctx, store: a, stage: low }));
    assert.deepEqual(award(b, { ...ctx, stage: high }, 1).fresh.map((q) => q.id), award(a, { ...ctx, stage: low }, 1).fresh.map((q) => q.id));
    const kept = { finds: [], medals: [], now: 0 };
    // (but for one line of the record, since 0.10.29: the falls that cost neither a heart nor a life, `ff`, for "Not one fall" in the journal; a run without one has no such line, whatever its other falls cost)
    const h = withRun(null, high, kept), l = withRun(null, low, kept); assert.equal(l.first?.ff, undefined, 'every fall cost something: no line'); assert.equal(h.first?.ff, l.first ? 60 : undefined, 'the sixty, and only they');
    if (h.first) delete h.first.ff; assert.deepEqual(h, l); assert.deepEqual(praiseFor(high, 3), praiseFor(low, 3));
  }
});

test('an old save keeps what it has and gains the hearts its records hold, once; a new one gains nothing it did not lose', () => {
  const rec = (hl: number) => withRun(null, { ...RUN, heartsLost: hl }, { finds: [], medals: [], now: 0 });
  const old = JSON.stringify({ v: 1, earned: { flawless: 3 }, kills: { snake: 7 }, seen: ['snake'], counters: { stomps: 9, falls: 4, streak: 2 }, quiet: ['1-1'] });
  localStorage.setItem(BADGE_KEY, old); localStorage.setItem(playKey('1-2'), JSON.stringify(rec(5))); localStorage.setItem(playKey('1-3'), JSON.stringify(rec(2)));
  try {
    const raw = parseBadgeStore(old), one = loadBadgeStore();
    assert.equal(raw.counters.falls, 4); assert.equal(one.counters.falls, 11);
    assert.deepEqual({ ...one, counters: { ...one.counters, falls: 4, fallsWhole: 0 } }, raw, 'and nothing else');
    assert.equal(loadBadgeStore().counters.falls, 11, 'read again before it is saved');
    saveBadgeStore(recordStage(one, { ...RUN, falls: 3 })); assert.equal(loadBadgeStore().counters.falls, 14); assert.equal(loadBadgeStore().counters.falls, 14);
    localStorage.removeItem(BADGE_KEY); assert.equal(loadBadgeStore().counters.falls, 0, 'a new game');
    assert.equal(oldHearts(emptyStore(), { a: { first: { hl: 9 } } }).counters.falls, 0);
  } finally { for (const k of [BADGE_KEY, playKey('1-2'), playKey('1-3')]) localStorage.removeItem(k); }
});
