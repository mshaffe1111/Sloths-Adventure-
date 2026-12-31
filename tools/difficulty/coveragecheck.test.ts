// METER-2a (R-165.272; reference/design/METER-COVERAGE.md §3): the meter's coverage gate and the meter's refusal of a piece it has no
// channel for. Each test plants the fault the gate exists for and expects it named; the real-stage tests run score.ts as the gate does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { judge, unionOf, fieldUnionOf, beatFamiliesOf, resolves, vocabulary, TABLE_FILE, KNOWN_FILE, type Table } from './coveragecheck.ts';
import { scoreStage, unpriced, NotRead, UnpricedPiece, COVERAGE_KNOWN, piecesUsed, type CoverageKnown } from './score.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { gatesOpened } from '../../src/game/vineField.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { findRoute } from '../inspect/route.ts';
import { findBeats, sampleRoute } from '../inspect/beats.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const TABLE: Table = JSON.parse(fs.readFileSync(path.join(ROOT, TABLE_FILE), 'utf8'));
const uses = (...xs: Array<[string, string]>) => new Map(xs.map(([id, st]) => [id, new Set([st])]));
const faults = (vocab: string[], table: Table, known: CoverageKnown[], u: Map<string, Set<string>>, refused: string[] = []) => judge(vocab, table, known, u, refused).faults;
const VOCAB = vocabulary();
const known = (id: string, missing: Array<'bot' | 'channel'>): CoverageKnown => ({ id, missing, R: 'R-165.272', owner: 'test', stages: ['1-1'], why: 'planted' });

test('the vocabulary is read from the code: a new ZoneKind with no table entry fails (a)', () => {
  // (the parser reads a union with comments between; a new kind in a fixture source comes out)
  assert.deepEqual(unionOf("export type ZoneKind = 'spore' | 'wind' // a gust\n | 'fog';", 'ZoneKind'), ['spore', 'wind', 'fog']);
  assert.deepEqual(fieldUnionOf("export interface Platform {\n  id: number;\n  type: 'solid' | 'raft';\n}", 'Platform', 'type'), ['solid', 'raft']);
  assert.ok(VOCAB.includes('zone:wind') && VOCAB.includes('move:timedHop') && VOCAB.includes('platform:drift') && VOCAB.includes('beat:rivers'));
  const f = faults([...VOCAB, 'zone:fog'], TABLE, [...COVERAGE_KNOWN], new Map());
  assert.ok(f.some((x) => x.startsWith('(a) zone:fog: in the code, no entry')), f.join('\n'));
  // (and the table naming a piece the code dropped)
  const f2 = faults(VOCAB.filter((x) => x !== 'zone:wind'), TABLE, [...COVERAGE_KNOWN], new Map());
  assert.ok(f2.some((x) => x.startsWith('(a) zone:wind: in reference/design/meter-coverage.json, but the code has no such piece')), f2.join('\n'));
});

test("beats.ts's families are its off() labels: addAs, a 'beat:' literal and a span's label; a zone span passes its own", () => {
  const src = "if (i < 0) off('owls'); else addAs('owls', i, 'Z', 'owl');\nadd(i, 'h', 'arc', 0, 0.5, 'beat:arcs');\nspan(b, 1e9, 'Z', 'a river', 1.0, 'rivers');\nspan(b, 2, 'Z', 'fog', 0, 'fogs', `zone:${z.kind}`);";
  assert.deepEqual(beatFamiliesOf(src).sort(), ['beat:arcs', 'beat:owls', 'beat:rivers']);
});

test('a symbol the table names must resolve: a renamed channel fails (e)', () => {
  assert.equal(resolves('tools/difficulty/score.ts#moveOf'), null);
  assert.equal(resolves('tools/difficulty/score.ts#OTHER_BITS.climb'), null);
  assert.equal(resolves('tools/inspect/firsttimer.ts#FirstTimerRun.lianaWait'), null);
  assert.match(resolves('tools/difficulty/score.ts#moveOfRenamed') ?? '', /declares no moveOfRenamed/);
  assert.match(resolves('tools/difficulty/score.ts#OTHER_BITS.hover') ?? '', /has no hover/);
  const t: Table = { ...TABLE, pieces: { ...TABLE.pieces, 'move:jump': { ...TABLE.pieces['move:jump'], channel: 'tools/difficulty/score.ts#moveOfRenamed' } } };
  assert.ok(faults(VOCAB, t, [...COVERAGE_KNOWN], new Map()).some((x) => x.startsWith('(e) move:jump.channel')));
});

test('a piece a built stage uses needs a bot AND a channel, or a known-list entry for the missing half (b)', () => {
  const t: Table = { ...TABLE, pieces: { ...TABLE.pieces, 'zone:fog': { bot: 'tools/inspect/firsttimer.ts#FirstTimerRun.intend', channel: null, rows: [] } } };
  const f = faults([...VOCAB, 'zone:fog'], t, [], uses(['zone:fog', '9-9']));
  assert.ok(f.some((x) => x === '(b) zone:fog on 9-9: no channel (a built stage uses it: give it one, METER-COVERAGE §2)'), f.join('\n'));
  assert.ok(!f.some((x) => x.startsWith('(b) zone:fog on 9-9: no bot')), 'the bot half is there');
  // (the pushback the lead approved: EITHER half missing fails, not only both)
  const g = faults([...VOCAB, 'zone:fog'], t, [known('zone:fog', ['channel'])], uses(['zone:fog', '9-9']));
  assert.ok(!g.some((x) => x.startsWith('(b) zone:fog')), g.join('\n'));
});

test('the known list only shrinks: a covered entry, or one no built stage uses, fails (d)', () => {
  const f = faults(VOCAB, TABLE, [known('move:jump', ['channel'])], uses(['move:jump', '1-1']));
  assert.ok(f.some((x) => x.startsWith('(d) known move:jump channel: covered now')), f.join('\n'));
  const g = faults(VOCAB, TABLE, [known('zone:tide', ['channel'])], new Map());
  assert.ok(g.some((x) => x === '(d) known zone:tide: no built stage uses it now: take it off tools/difficulty/coverage.known.json'), g.join('\n'));
  // (and knowncheck holds the file to shrink-only against main)
  assert.match(fs.readFileSync(path.join(ROOT, 'tools/perf/knowncheck.mjs'), 'utf8'), /tools\/difficulty\/coverage\.known\.json/);
  for (const k of COVERAGE_KNOWN) assert.ok(k.R === 'R-165.272' && k.owner && k.why, `${k.id}: R-165.272, owner, why`);
});

test('the meter refuses a piece it has no channel for: unpriced throws, a known one keeps its old price; a refusal is a fault (c)', () => {
  assert.throws(() => unpriced('zone:fog', 'test', 2), (e: unknown) => e instanceof UnpricedPiece && e.piece === 'zone:fog' && /^unpriced piece zone:fog/.test(e.message));
  const k = COVERAGE_KNOWN.find((x) => x.missing.includes('channel'))!;
  assert.deepEqual(unpriced(k.id, 'test', 2), { bits: 2, note: ` [unpriced: ${k.id}, known R-165.272]` });
  assert.ok(faults(VOCAB, TABLE, [...COVERAGE_KNOWN], new Map(), ['1-1 normal seed 1: unpriced piece zone:fog']).includes('(c) 1-1 normal seed 1: unpriced piece zone:fog'));
});

// (the meter's refusal on a REAL stage, found BY PROPERTY (REL-42, the lead's ruling 12-15): this test walked '4-2' and pinned 'zone:wind',
//  the old generated 4-2's wind; the hand-made 4-2 is refused too, on its spray's lift first. So no stage id and no piece name: every stage
//  of the game in order, the first the meter refuses (Normal, layout 1), and its refusal must name a piece that stage lays, as the meter
//  itself reads a stage's pieces (score.ts scoreStage's build and route, beats.ts, piecesUsed), with no channel in the table and not on
//  coverage.known.json)
const refusalOf = (id: string): UnpricedPiece | null => {
  try { scoreStage(id, 'normal', 1, new Map()); return null; } catch (e) { if (e instanceof UnpricedPiece) return e; if (e instanceof NotRead) return null; /* (no number, and no piece refused: a guardian's level, 1-10) */ throw e; }
};
/** what a stage lays, as the meter reads its pieces: scoreStage's own build, targets and route (score.ts), its beats, piecesUsed; no price */
function laidPieces(id: string): string[] {
  setDifficulty('normal');
  const rp = new RealPlay(id, 1);
  const st = gatesOpened(rp.stage as any) as any;
  const targets = st.config.objectiveType === 'purge' || st.config.objectiveType === 'gauntlet'
    ? st.enemies.filter((m: any) => m.type !== 'eagle').map((m: any) => ({ x: m.x, y: m.y }))
    : [];
  const route = findRoute(st, targets, { steps: true });
  return piecesUsed(st, route, findBeats(st, route, sampleRoute(route)).beats, !!rp.e.follow);
}
/** a refusal is right when it names a piece the stage lays that the table gives no channel and the known list does not carry */
const refusesRightly = (e: UnpricedPiece, laid: readonly string[]) =>
  laid.includes(e.piece) && TABLE.pieces[e.piece]?.channel === null && !COVERAGE_KNOWN.some((k) => k.id === e.piece && k.missing.includes('channel'));
/** the first of `ids` the meter refuses, by `refuse` (the real meter unless a plant hands its own) */
const firstRefused = (ids: readonly string[], refuse: (id: string) => UnpricedPiece | null) => {
  for (const id of ids) { const e = refuse(id); if (e) return { id, e }; }
  return null;
};

test("on real stages: the first stage the meter refuses (found by what it lays) names a piece it lays with no channel, never a flat 2; 1-4's known crumbling branch keeps its 2 bits, marked", () => {
  const ids = generateAllLevels().map((l) => l.id);
  const seen = new Map<string, UnpricedPiece | null>();
  const meter = (id: string) => (seen.has(id) ? seen.get(id)! : (seen.set(id, refusalOf(id)), seen.get(id)!));
  const found = firstRefused(ids, meter);
  assert.ok(found, 'no stage of the game is refused by the meter: a piece with no channel would be priced flat (or every piece has a channel now: take this test to the next unpriced piece)');
  const laid = laidPieces(found.id);
  assert.ok(refusesRightly(found.e, laid), `${found.id}: refused on ${found.e.piece}, which it ${laid.includes(found.e.piece) ? 'lays' : 'does NOT lay'} (channel ${TABLE.pieces[found.e.piece]?.channel ?? 'none'})`);
  // (the plants: a refusal naming a PRICED piece the stage lays, a piece it does not lay, or a known one, is never right; a meter that refuses
  //  nothing picks no stage, and the stages before the one found are each accepted by the real meter, so none of them is ever picked)
  const priced = laid.find((p) => TABLE.pieces[p]?.channel);
  assert.ok(priced, `${found.id} lays no priced piece to plant`);
  assert.equal(refusesRightly(new UnpricedPiece(priced, 'plant'), laid), false, `a priced piece (${priced}) passed`);
  const notLaid = Object.keys(TABLE.pieces).find((p) => TABLE.pieces[p].channel === null && !laid.includes(p))!;
  assert.equal(refusesRightly(new UnpricedPiece(notLaid, 'plant'), laid), false, `a piece the stage does not lay (${notLaid}) passed`);
  const knownCh = COVERAGE_KNOWN.find((k) => k.missing.includes('channel'))!;
  assert.equal(refusesRightly(new UnpricedPiece(knownCh.id, 'plant'), [...laid, knownCh.id]), false, `a known piece (${knownCh.id}) passed`);
  assert.equal(firstRefused(ids, () => null), null, 'a meter that refuses nothing still picked a stage');
  const before = ids.slice(0, ids.indexOf(found.id));
  assert.ok(before.length > 0 && before.every((id) => meter(id) === null), 'a stage before the one found was refused');
  assert.equal(firstRefused(before, meter), null, 'a stage the meter accepts was picked');
  const r = scoreStage('1-4', 'normal', 1, new Map());
  const crumble = r.challenges.filter((c) => c.kind === 'hazard' && /crumbling branch/.test(c.note));
  assert.ok(crumble.length > 0, '1-4 has its crumbling branch');
  for (const c of crumble) { assert.equal(c.bits, 2); assert.match(c.note, /\[unpriced: beat:crumbling branches, known R-165\.272\]/); }
  assert.ok(r.pieces.includes('beat:crumbling branches') && r.pieces.includes('platform:fragile') && r.pieces.includes('move:climb'));
});

test("a water wheel's bucket is the wheel's piece (move:wheel), not a moving floor; with no rideWheel bot the gate still FAILS (b)", () => {
  // (2-6's buckets, gen2/wheelLay.ts: 'moving' platforms with `wheel`; INT-R5: they read as platform:moving, which has no bot)
  const st = { platforms: [{ id: 1, x: 0, y: 0, width: 40, height: 12, type: 'moving', wheel: { i: 0 } }, { id: 2, x: 0, y: 0, width: 40, height: 12, type: 'moving' }] };
  const got = piecesUsed(st, { segs: [] } as never, []);
  assert.ok(got.includes('move:wheel'), got.join(' '));
  assert.ok(got.includes('platform:moving'), 'a moving floor that is no bucket is still platform:moving');
  const onlyBucket = piecesUsed({ platforms: [st.platforms[0]] }, { segs: [] } as never, []);
  assert.ok(!onlyBucket.includes('platform:moving'), onlyBucket.join(' '));
  // (the plant: the wheel's bot taken away, a stage with a bucket fails by name; platform:moving keeps bot null)
  assert.equal(TABLE.pieces['platform:moving'].bot, null);
  const t: Table = { ...TABLE, pieces: { ...TABLE.pieces, 'move:wheel': { ...TABLE.pieces['move:wheel'], bot: null } } };
  const f = faults(VOCAB, t, [...COVERAGE_KNOWN], uses(['move:wheel', '2-6']));
  assert.ok(f.some((x) => x.startsWith('(b) move:wheel on 2-6: no bot')), f.join('\n'));
  assert.ok(!faults(VOCAB, TABLE, [...COVERAGE_KNOWN], uses(['move:wheel', '2-6'])).some((x) => x.includes('move:wheel')), 'with rideWheel the wheel passes');
});
