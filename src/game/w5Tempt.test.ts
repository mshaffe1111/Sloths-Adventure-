/**
 * World 5's medals on the levels that are laid (the lead, 12-22): every one can be won there, and none by doing nothing. The rows are read off the built
 * stages 5-1 to 5-9, so a level that loses its cakes, cups, chairs or shy orchids turns this red.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RealPlay } from './realPlay.ts';
import { inShy, NEAR, temptsOf, TemptWatch } from './w5Tempt.ts';
import { anyCakeEaten, forgetCakes, loadCakes, recordCake, type W5Extras } from './w5Kit.ts';
import type { Collectible } from './types.ts';
import { parseBadgeStore } from './badgeStore.ts';
import { award, BADGE_BY_ID, BADGES, emptyStore, evaluate, recordStage, type EvalContext, type StageStats } from './badges.ts';

const IDS = Array.from({ length: 9 }, (_, i) => `5-${i + 1}`);
const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const stats = (sim: RealPlay, win = true) => (sim.e as unknown as { buildStats(win: boolean, stars: number): StageStats }).buildStats(win, 3);
const LAID = IDS.map((id) => {
  const sim = new RealPlay(id, 1), w5 = w5Of(sim);
  return { id, tempts: temptsOf(w5), flowers: (sim.e.collectibles as Collectible[]).filter((c) => c.type === 'flower' && inShy(w5.shy, c)).length };
});
const need = (id: string) => { const p = BADGE_BY_ID[id].progress!({ store: emptyStore(), levels: [], gateFound: false, thornHeart: false, finds: [] } as unknown as EvalContext); return p.need; };

test('the laid levels hold enough for bronze in one play of World 5, and no one play gives silver of the orchids or gold of either', () => {
  const treats = LAID.reduce((n, l) => n + l.tempts.length, 0), flowers = LAID.reduce((n, l) => n + l.flowers, 0);
  assert.ok(treats >= need('cakes_10'), `${treats} to say no to`);
  assert.ok(flowers >= need('orchids_25'), `${flowers} flowers in shy orchids`);
  assert.ok(treats < need('cakes_120'), 'gold is a real try');
  assert.ok(flowers < need('orchids_150') && flowers < need('orchids_500'));
  assert.ok(LAID.some((l) => l.tempts.some((q) => q.treat)), 'something to eat or drink, so the Queen\'s medal can be failed');
});

test('a goal that moved keeps the id it is saved under: a medal won stays won', () => {
  for (const id of ['cakes_10', 'cakes_40', 'cakes_120', 'orchids_25', 'orchids_150', 'orchids_500', 'not_one_crumb']) assert.ok(BADGE_BY_ID[id], id);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length, 'no two medals share an id');
});

test('doing nothing wins nothing: standing at the start of every stage, cleared or not, counts no treat and no flower', () => {
  let s = emptyStore();
  for (const id of IDS) {
    const sim = new RealPlay(id, 1);
    sim.wait(2);
    const r = stats(sim);
    assert.deepEqual([r.cakesAvoided, r.roadOrchids, r.orchidPetals ?? 0, r.tookTreat], [0, 0, 0, false], id);
    s = recordStage(s, r);
  }
  const got = evaluate({ store: s, levels: [], gateFound: false, thornHeart: false, finds: [] } as unknown as EvalContext);
  assert.ok(!got.some((id) => /^(cakes|orchids)_/.test(id)));
});

test('a no is a treat he came right by and left: far off is none, a stage lost is none, and one taken is none', () => {
  const rows = { feast: { sniffs: [{ x: 1000, y: 500, id: 1, take: 0 as const }] }, rude: {}, dining: [], followers: [{ x0: 2000, x1: 2300, y: 500 }] } as unknown as ConstructorParameters<typeof TemptWatch>[0];
  const w = new TemptWatch(rows), at = (x: number, y: number, o: Partial<Parameters<TemptWatch['step']>[2]> = {}) => w.step(x, y, { sat: null, ...o });
  at(1000 - NEAR.side - 1, 500); at(1000, 500 - NEAR.over - 1);
  assert.equal(w.refused, 0, 'far off');
  at(1000, 500);
  assert.equal(w.refused, 1);
  assert.equal(at(1000, 500, { sniffed: [true] }), true, 'the sniff is told once');
  assert.equal(at(1000, 500, { sniffed: [true] }), false);
  assert.deepEqual([w.refused, w.tookTreat], [0, true]);
  assert.equal(at(2100, 500, { sat: { x0: 2100, x1: 2160, y: 500 } }), false, 'a seat is no treat');
  assert.equal(w.refused, 0, 'he sat');
});

test('5-3 in the real engine: walked into, the cake is sniffed and the stage is on the record; hopped over, it is a no', () => {
  const cake = w5Of(new RealPlay('5-3', 1)).feast!.sniffs[0];
  const go = (hop: boolean) => {
    const sim = new RealPlay('5-3', 1);
    sim.stand(cake.x - 150, cake.y);
    for (let i = 0; i < 75 && sim.p.x < cake.x + 90; i++) sim.frame({ right: true, press: hop && i === 4, jump: hop && i > 4 && i < 20 });
    return { x: sim.p.x, won: stats(sim, true), lost: stats(sim, false) };
  };
  const walked = go(false), hopped = go(true);
  assert.equal(walked.won.tookTreat, true, 'sniffed');
  assert.equal(walked.won.cakesAvoided, 0);
  assert.ok(hopped.x > cake.x, 'over it');
  assert.equal(hopped.won.tookTreat, false, 'not sniffed');
  assert.ok(hopped.won.cakesAvoided! >= 1);
  assert.equal(hopped.lost.cakesAvoided, 0, 'a stage lost counts no "no"');
});

test('Not One Crumb can be failed and made good: a treat puts its stage on the record, a clean clear takes that stage off, the count of all he ate stays', () => {
  const m = new Map<string, string>(), store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
  const medal = () => award(emptyStore(), { levels: [], gateFound: false, thornHeart: false, finds: [], cakeFree: !anyCakeEaten(store),
    stage: { ...stats(new RealPlay('5-3', 1)), id: '5-10', win: true } } as unknown as EvalContext, 1).fresh.some((b) => b.id === 'not_one_crumb');
  assert.ok(medal());
  recordCake('5-3', store); recordCake('5-6', store);
  assert.ok(!medal());
  forgetCakes('5-3', store);
  assert.ok(!medal(), '5-6 is still on it');
  forgetCakes('5-6', store);
  assert.ok(medal());
  assert.equal(loadCakes(store).eaten, 2);
});

const ctx = (o: Partial<EvalContext> = {}) => ({ store: emptyStore(), levels: [], gateFound: false, thornHeart: false, finds: [], ...o }) as unknown as EvalContext;
const W5_MEDALS = /^(cakes|orchids|silk)_|^not_one_crumb$/;

test('a flower picked in a shy orchid counts on the new counter, never on the old petals', () => {
  const at = LAID.find((l) => l.flowers > 0)!, sim = new RealPlay(at.id, 1);
  const c = (sim.e.collectibles as Collectible[]).find((q) => q.type === 'flower' && inShy(w5Of(sim).shy, q))!;
  sim.stand(c.x, c.y + 20);
  for (let i = 0; i < 10 && !c.collected; i++) sim.frame();
  assert.ok(c.collected, 'picked as he goes by');
  const r = stats(sim), s = recordStage(emptyStore(), r);
  assert.deepEqual([r.orchidPetals ?? 0, s.counters.orchidPetals], [0, 0]);
  assert.ok(r.roadOrchids! >= 1);
  assert.equal(s.counters.roadOrchids, r.roadOrchids);
});

test('an old count buys nothing new: 60 old petals and no medal open as they were, and three flowers picked now win the bronze', () => {
  const old = emptyStore() as unknown as { counters: Record<string, number> };
  old.counters.orchidPetals = 60; delete old.counters.roadOrchids;
  const s = parseBadgeStore(JSON.stringify(old));
  assert.deepEqual([s.counters.orchidPetals, s.counters.roadOrchids], [60, 0]);
  assert.deepEqual(award(s, ctx(), 1).fresh.filter((b) => W5_MEDALS.test(b.id)), []);
  const play = { ...stats(new RealPlay('5-1', 1)), roadOrchids: 3 };
  assert.deepEqual(award(recordStage(s, play), ctx({ stage: play }), 1).fresh.filter((b) => W5_MEDALS.test(b.id)).map((b) => b.id), ['orchids_25']);
});

test('saves written by 0.10.19 open unchanged: one with every World 5 medal keeps each with its date, one with none is given none', () => {
  const file = JSON.parse(readFileSync(new URL('./fixtures/w5Medals-0.10.19.json', import.meta.url), 'utf8')) as Record<'all' | 'none', Record<string, string>>;
  for (const k of ['all', 'none'] as const) {
    const raw = JSON.parse(file[k].sloth_badges) as ReturnType<typeof parseBadgeStore>, s = parseBadgeStore(file[k].sloth_badges);
    assert.deepEqual({ ...s, counters: 0 }, { ...raw, counters: 0 });
    assert.deepEqual(s.counters, { ...raw.counters, roadOrchids: 0, fallsWhole: 0 }, `${k}: every old count as it was`);
    const now = award(s, ctx(), 2);
    assert.deepEqual(now.fresh.filter((b) => W5_MEDALS.test(b.id)), [], `${k}: no medal for opening the game`);
    assert.deepEqual(now.store.earned, raw.earned);
  }
  assert.equal(Object.keys(JSON.parse(file.all.sloth_badges).earned).filter((id) => W5_MEDALS.test(id)).length, BADGES.filter((b) => W5_MEDALS.test(b.id)).length, 'the full save has them all');
  const cakes = { getItem: () => file.none.sloth_w5_cakes, setItem: () => { throw new Error('opening a save writes nothing'); } };
  assert.deepEqual([loadCakes(cakes).eaten, loadCakes(cakes).stages, anyCakeEaten(cakes)], [2, ['5-2', '5-4'], true]);
  assert.deepEqual(BADGE_BY_ID.not_one_crumb.redo!(ctx({ cakeStages: loadCakes(cakes).stages })), ['5-2', '5-4'], 'its page names the stages to play again');
});
