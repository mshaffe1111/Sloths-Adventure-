// The seed-list tool takes ANY listed stage (packet E12 item 1, D43): it reads the listed-stage table (src/game/gen2/listed.ts), holds no
// stage id of its own, fails a listed stage with no list BY NAME (never by a throw), and still exits 2 by name for an id with no row.
// The slow proof, 1-1's whole list, is the gate itself: `npx tsx tools/engine/seedlist.ts 1-1 --check`.
//   npx tsx --test tools/engine/seedlist.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { searchYield } from './yield.ts';

const run = (...args: string[]) => spawnSync(process.execPath, ['--import', 'tsx', 'tools/engine/seedlist.ts', ...args], { encoding: 'utf8' });

test('a listed stage with no list yet fails --check by name, not by a throw (a list taken out of the index, in a scratch worktree)', () => {
  // (every stage-table row holds a list now: registrycheck.ts fails one that does not, ADD-LEVEL 11-13. A stage between its row and its
  // list is still real (addlevel.ts step 3), so the check runs on a scratch worktree of HEAD with one list's line taken out of the index)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seedlist-nolist-'));
  const wt = path.join(dir, 'wt');
  try {
    const add = spawnSync('git', ['worktree', 'add', '--detach', '-q', wt, 'HEAD'], { encoding: 'utf8' });
    assert.equal(add.status, 0, add.stderr);
    fs.symlinkSync(path.resolve('node_modules'), path.join(wt, 'node_modules'));
    const ix = path.join(wt, 'src/game/gen2/provenIndex.ts');
    const lines = fs.readFileSync(ix, 'utf8').split('\n');
    const line = lines.find((l) => /^\s*'[^']+': \{ n: \d+/.test(l))!;
    const id = line.match(/'([^']+)'/)![1];
    fs.writeFileSync(ix, lines.filter((l) => l !== line).join('\n'));
    const r = spawnSync(process.execPath, ['--import', 'tsx', 'tools/engine/seedlist.ts', id, '--check'], { encoding: 'utf8', cwd: wt });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stdout, new RegExp(`seedlist ${id}: FAIL\\n {2}${id}: 0 proven seeds, under \\d+`));
    assert.doesNotMatch(r.stdout + r.stderr, /Error|at .*\.ts:\d+/, 'no throw');
  } finally {
    spawnSync('git', ['worktree', 'remove', '--force', wt]);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('an id with no row exits 2, by name', () => {
  const r = run('9-9', '--check');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /seedlist: no listed stage "9-9" \(src\/game\/gen2\/listed\.ts\)/);
  const y = spawnSync(process.execPath, ['--import', 'tsx', 'tools/engine/yield.ts', '9-9'], { encoding: 'utf8' });
  assert.equal(y.status, 2);
  assert.match(y.stderr, /yield: no listed stage "9-9" \(src\/game\/gen2\/listed\.ts\)/);
});

test('neither tool holds a stage id or a table of its own: both read the listed-stage table', () => {
  for (const f of ['tools/engine/seedlist.ts', 'tools/engine/yield.ts']) {
    const code = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    assert.doesNotMatch(code, /['"`]\d-\d['"`]/, `${f}: a stage id literal`);
    assert.doesNotMatch(code, /\bKITS\b|w1World/, `${f}: its own kit table`);
    assert.match(code, /listedStage\(/, `${f}: reads the table`);
  }
});

test('searchYield: per graph, seeds tried and kept, and how many each refusing rule refused (a roll once per rule)', () => {
  const V19B = 'V19b: the end log at y 865 is not above y 657, where the bough window begins (x 23126)';
  const V19B2 = 'V19b: the end log at y 876 is not above y 607, where the bough window begins (x 24629)';
  const UNMARKED = 'verdict floor.unmarked (normal): an unmarked floorless gap at x 25890..25933';
  const lines = searchYield([
    { graph: 'g2', refused: [] },
    { graph: 'g1', refused: [V19B, V19B2, UNMARKED] },
    { graph: 'g1', refused: [UNMARKED] },
    { graph: 'g1', refused: [] },
    { graph: 'g1', refused: ['the quiet line'] },
  ]);
  assert.deepEqual(lines, [
    '  yield, graph g1: 1 kept of 4 fresh seeds tried (25%); refused by: verdict floor.unmarked 2, the quiet line 1, V19b: the end is not above the bough window 1',
    '  yield, graph g2: 1 kept of 1 fresh seeds tried (100%)',
  ]);
  assert.deepEqual(searchYield([]), []);
});

// (POLISH-9b, R-165.228, the lead's ruling 8:21 AM 11-14: the list's judge and the relay test's (b) disagreed, so POLISH-7's relist
// listed 4 Easy 1-1 layouts with a rise the help ladder had no room for. The rule is now the judge's own: listRules.ts helpRoomBreaches,
// ONE definition with the test, src/game/gen2/helpRoom.ts)
test('room for help is the list judge\'s own rule: planted BY PROPERTY on the first 1-1 search seed whose list-search roll breaches it on Easy and not on Normal', async (t) => {
  await import('../../src/game/headlessDom.ts');
  const { buildGen2Stage } = await import('../../src/game/gen2/pipeline.ts');
  const { listedStage, playFinish } = await import('../../src/game/gen2/listed.ts');
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const { provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { FIRST_RUN_11 } = await import('../../src/game/gen2/firstRun11.ts');
  const { helpRoomBreaches, listJudge } = await import('./listRules.ts');
  const cfg = generateAllLevels().find((l) => l.id === '1-1')!;
  // (the list's own judge and the row's whole finish, as seedlist.ts holds them: listJudge, ENG-DR (1))
  const played = (st: Parameters<typeof helpRoomBreaches>[0], d: 'normal' | 'easy') => playFinish(listedStage('1-1')!, st, d);
  const lay = (seed: number, difficulty: 'normal' | 'easy') => buildGen2Stage({ config: cfg, kit: listedStage('1-1')!.kit(), seed, difficulty, also: listJudge(cfg, played) });
  // (the plant was seed 33825, whose search laid POLISH-7's roll 34161101. The list's search judges each roll it lays on the route, and on
  //  the route that takes only the ways the game allows (ENG-ROUTE 12-15) that search stops at roll 34137344, which has room: the old route
  //  had read the roll before it over the quiet line only by crediting drops through his own ledges, flown 0/60 and 0/102 a setting,
  //  reference/qa-reports/ENG-ROUTE/probeUnder-33825.txt. So the plant is found BY PROPERTY, never pinned: the lead's ruling 12:40 PM 12-15)
  const N = 200;
  let found: { seed: number; roll: number; lines: string[] } | undefined;
  for (let seed = 1; seed <= N && !found; seed++) {
    const bad = lay(seed, 'easy');
    const lines = helpRoomBreaches(bad, 'easy', played);
    if (!lines.length || helpRoomBreaches(lay(seed, 'normal'), 'normal', played).length) continue;
    found = { seed, roll: bad.gen2.seed, lines };
  }
  assert.ok(found, `no 1-1 search seed in 1-${N} whose list-search roll breaches room for help on Easy and not on Normal: widen the search, never pin a roll`);
  t.diagnostic(`planted on 1-1 search seed ${found.seed} (roll ${found.roll}): ${found.lines[0]}`);
  assert.ok(found.lines.some((l) => /^room for help \(easy\): rise at x \d+, \d+ px( \(thin\))?: room \d+ px of \d+/.test(l)), `seed ${found.seed}: ${found.lines.join('; ')}`);
  assert.ok(!provenSeeds('1-1').includes(found.seed), `seed ${found.seed}: the list never keeps a roll its own judge refuses`);
  // (the first run, as listed, has room on both settings)
  for (const d of ['normal', 'easy'] as const) assert.deepEqual(helpRoomBreaches(lay(FIRST_RUN_11.seed, d), d, played), [], `first run ${d}`);
});

// ENG-CL (7), BUILD-18 8:34 PM 11-14: the quiet line could not see a chase. findBeats knew only the hand-built chase (proto.chase), not a
// LAID one (stage.chase) or its rolling nuts and fruit (stage.rolling), and the judge measured the roll before its finish, so 1-8's K3
// read "18.2 s with nothing to do" on every Normal roll. Planted on the dev fixture (chaseFixtureStage.ts), seed 2: 10.8 s of "nothing"
// inside its first stretch before the fix.
test('the quiet line sees a laid chase: each stretch and each rolling nut and fruit a beat, judged on the roll as its finish lays it', async () => {
  await import('../../src/game/headlessDom.ts');
  const { buildGen2Stage } = await import('../../src/game/gen2/pipeline.ts');
  const { buildChaseFixtureStage, chaseFixtureKit, chaseFixtureLevel, CHASE_FIXTURE_CODE } = await import('../../src/game/chaseFixtureStage.ts');
  const { quietJudge, quietOf } = await import('./listRules.ts');
  const { pickRoute } = await import('../inspect/eraRoll.ts');
  const { deadTime, NORMAL_GAP } = await import('../inspect/analyze.ts');
  const { withGoals } = await import('../../src/game/goals.ts');
  const { rollMeetX } = await import('../../src/game/rolling.ts');
  const { QUIET_MAX } = await import('../../src/game/gen2/seedList.ts');
  const cfg = chaseFixtureLevel();
  const seed = 2;
  // (a) the fixture as the page plays it: every stretch has its pressure beats, every hazard the route meets is a beat where it meets
  // him, and no quiet stretch inside a stretch runs over the line
  const st = buildChaseFixtureStage(cfg, seed, 'normal') as never as Parameters<typeof quietOf>[1];
  const lay = (st as unknown as { chase: { stretches: Array<{ start: number; end: number }> } }).chase;
  const rolling = (st as unknown as { rolling: Array<Parameters<typeof rollMeetX>[0]> }).rolling;
  assert.ok(lay.stretches.length >= 2 && rolling.length >= 4, `the fixture lays a chase (${lay.stretches.length} stretches) and hazards (${rolling.length})`);
  const R = pickRoute(cfg.objectiveType, withGoals({ ...st } as never) as never).used;
  const beats = R.br.beats;
  for (const s of lay.stretches) assert.ok(beats.some((b) => b.what.startsWith('the branch collapses') && b.x >= s.start && b.x <= s.end), `a pressure beat on the stretch ${s.start}-${s.end}`);
  for (const h of rolling) {
    const what = h.kind === 'low' ? 'a rolling nut: hop it' : 'a bouncing fruit: run on under it';
    assert.ok(beats.some((b) => b.what === what && b.x >= rollMeetX(h) - 24 && b.x <= h.dropX), `${h.kind} at ${h.dropX}: a beat where it meets him (from ${Math.round(rollMeetX(h))})`);
  }
  for (const d of deadTime(beats, R.br.total, NORMAL_GAP, R.samples).list) {
    const mid = (d.x0 + d.x1) / 2;
    if (lay.stretches.some((s) => mid >= s.start && mid <= s.end)) assert.ok(d.sec <= QUIET_MAX, `${d.sec.toFixed(1)} s of "nothing" at x ${Math.round(mid)}, inside a stretch`);
  }
  // (b) the judge measures the roll as its finish lays it, on a copy: the bare roll (its chase, no hazards: a finish lays them) is over
  // the line until a finish that lays a nut each 300 px is handed to it; the search's own build keeps no hazard of the finish's
  // (a line of 2 s: the bare roll's own longest stretch is under 4)
  const bare = buildGen2Stage({ config: { ...cfg, id: '1-1' }, kit: chaseFixtureKit(CHASE_FIXTURE_CODE, '1-1'), seed, difficulty: 'normal' });
  const line = 2;
  assert.ok(quietOf(cfg, bare).quiet > line, `the bare roll is over a ${line} s line (${quietOf(cfg, bare).quiet} s)`);
  const x1 = Math.max(...bare.platforms.map((p) => p.x + p.width));
  const finish = (s: typeof bare) => {
    (s as unknown as { rolling: unknown[] }).rolling = Array.from({ length: Math.floor(x1 / 300) }, (_, i) => ({ kind: 'low', dropX: 600 + i * 300, speed: 140, bounce: 8 }));
    return s;
  };
  assert.equal(quietJudge(cfg, undefined, line)(bare, 'normal').length, 1, 'no finish: the judge refuses the bare roll');
  assert.deepEqual(quietJudge(cfg, finish, line)(bare, 'normal'), [], `its finish handed over, the hazards are beats (${quietOf(cfg, bare, finish).quiet} s)`);
  assert.equal((bare as unknown as { rolling?: unknown }).rolling, undefined, 'the judge worked on a copy');
});

// ENG-DR (1), the lead's packet 8:03 PM 11-14: the list never ran a row's own finish. seedlist.ts judged the squirrels and room for help
// with World 1's finish alone (w1Finish), and the quiet line ran the row's on Normal only, so a seed whose own finish (1-4's finish14,
// 1-7's finish17, 1-8's finish18) throws on Easy could be listed, and Play, which runs that finish with no catch (stageGenerator.ts
// generateStage), would fail to load it on a phone. Planted: a finish that throws on Easy, on a listed 1-1 seed as Play builds it.
test('the list judges each seed with its row\'s whole finish, as Play builds it: a finish that throws on a setting is refused by name', async () => {
  await import('../../src/game/headlessDom.ts');
  const { listedStage, playFinish } = await import('../../src/game/gen2/listed.ts');
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const { buildPlayStage, loadSeedList, provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { asPlayedBreaches, finishThrow, listJudge } = await import('./listRules.ts');
  const cfg = generateAllLevels().find((l) => l.id === '1-1')!;
  const row = listedStage('1-1')!;
  assert.ok(await loadSeedList('1-1'), 'the list loads');
  const seed = provenSeeds('1-1')[0];
  const real = (st: Parameters<typeof finishThrow>[0], d: 'normal' | 'easy') => playFinish(row, st, d);
  const PLANT = 'planted: no clear spot for its own piece';
  const onEasy = (st: Parameters<typeof finishThrow>[0], d: 'normal' | 'easy') => { const s = real(st, d); if (d === 'easy') throw new Error(PLANT); return s; };
  const onNormal = (st: Parameters<typeof finishThrow>[0], d: 'normal' | 'easy') => { const s = real(st, d); if (d === 'normal') throw new Error(PLANT); return s; };
  // (a) the as-played lines, seedlist.ts --check's own: the real finish passes; one that throws is the seed's line, its setting and its words
  assert.deepEqual(asPlayedBreaches(cfg, row.kit, [seed], real), [], 'the listed seed, finished as Play finishes it');
  assert.deepEqual(asPlayedBreaches(cfg, row.kit, [seed], onEasy), [`1-1 seed ${seed}: the finish throws (easy): ${PLANT}`]);
  assert.deepEqual(asPlayedBreaches(cfg, row.kit, [seed], onNormal), [`1-1 seed ${seed}: the finish throws (normal): ${PLANT}`]);
  // (b) the search's judge (BuildRequest.also) refuses it on either setting with a line and no slot (the stage is rolled again), and
  // never throws itself; the real finish adds nothing on a listed seed
  const st = { normal: buildPlayStage(cfg, row.kit(), seed, 'normal'), easy: buildPlayStage(cfg, row.kit(), seed, 'easy') };
  assert.deepEqual(listJudge(cfg, onEasy)(st.easy, 'easy'), [{ line: `the finish throws (easy): ${PLANT}` }]);
  assert.deepEqual(listJudge(cfg, onNormal)(st.normal, 'normal'), [{ line: `the finish throws (normal): ${PLANT}` }]);
  assert.deepEqual(listJudge(cfg, real)(st.normal, 'normal'), []);
  assert.deepEqual(listJudge(cfg, real)(st.easy, 'easy'), []);
  // (c) each finish works on a copy: the stage the search keeps is not written onto
  const before = JSON.stringify(st.easy);
  assert.equal(finishThrow(st.easy, 'easy', onEasy), `the finish throws (easy): ${PLANT}`);
  assert.equal(finishThrow(st.easy, 'easy', real), undefined);
  assert.equal(JSON.stringify(st.easy), before, 'the judge finished a copy');
  // (d) the tool itself: no rule of seedlist.ts or yield.ts runs World 1's finish alone (the hole), each judges with the row's
  for (const f of ['tools/engine/seedlist.ts', 'tools/engine/yield.ts']) {
    const code = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    assert.doesNotMatch(code, /w1Finish/, `${f}: World 1's finish alone`);
    assert.match(code, /listJudge\(/, `${f}: the list's one judge`);
  }
});

// ENG-DR (2): `seedlist --check` judges each listed seed's dressing rows by inventory id (art/invDress.ts), as Play finishes it. Planted
// on a listed 1-8 seed: a finish that lays a row the inventory lacks is refused by name; 1-8's own finish adds nothing.
test('the list judges each listed seed\'s dressing rows against its world\'s inventory: a row the inventory lacks is refused by name', async () => {
  await import('../../src/game/headlessDom.ts');
  const { listedStage, playFinish } = await import('../../src/game/gen2/listed.ts');
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const { loadSeedList, provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { loadInventory } = await import('../../src/game/art/inventory.ts');
  const { asPlayedBreaches } = await import('./listRules.ts');
  type St = Parameters<typeof asPlayedBreaches>[3] extends (s: infer S, d: never) => unknown ? S : never;
  const row = listedStage('1-8')!;
  const cfg = generateAllLevels().find((l) => l.id === '1-8')!;
  assert.ok(await loadSeedList('1-8'), 'the list loads');
  const seed = provenSeeds('1-8')[0];
  const inv = await loadInventory(cfg.worldIndex);
  const real = (st: St, d: 'normal' | 'easy') => playFinish(row, st, d);
  const renamed = (st: St, d: 'normal' | 'easy') => {
    const s = real(st, d) as St & { proto?: { invDress?: Array<{ inv: string; x: number }> } };
    const r = s.proto!.invDress![0];
    r.inv = 'hf18-palm-crown';
    return s;
  };
  assert.deepEqual(asPlayedBreaches(cfg, row.kit, [seed], real, undefined, inv), [], 'the listed seed and its rows, as Play finishes it');
  const lines = asPlayedBreaches(cfg, row.kit, [seed], renamed, undefined, inv);
  assert.equal(lines.length, 2, lines.join('\n'));
  for (const d of ['normal', 'easy']) assert.ok(lines.some((l) => l.startsWith(`1-8 seed ${seed} ${d}: dressing at x `) && l.endsWith("'hf18-palm-crown' is in no row of World 1's inventory (src/game/art/inventory/w1.json): name it by its catalog id, in a world it fits")), d);
});

// VAR-19d (level.md rule 19, R-165.312): w1Arc19.test.ts refused a LISTED 1-9 layout (seed 1, both settings: a rolled flag on the
// roost's bough pushed the roost's stay boa 592 px from the roost, whose reach is 150) that the list's judge had let through. The rule is
// now the judge's own: lureLay.ts lureFaults on the stage as played (listRules.ts lureBreaches). Planted on a listed 1-9 seed as Play
// builds it: a finish that stands each boa in a post's reach 600 px back is refused by name, by the search's judge and by --check.
test('a lure post as played works on an animal that fears it: the roost boa out of its roost\'s reach is refused by the list\'s judge', async () => {
  await import('../../src/game/headlessDom.ts');
  const { listedStage, playFinish } = await import('../../src/game/gen2/listed.ts');
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const { buildPlayStage, loadSeedList, provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { asPlayedBreaches, listJudge, lureBreaches } = await import('./listRules.ts');
  const cfg = generateAllLevels().find((l) => l.id === '1-9' && !l.secret)!;
  const row = listedStage('1-9')!;
  assert.ok(await loadSeedList('1-9'), 'the list loads');
  const seed = provenSeeds('1-9')[0];
  type St = Parameters<typeof lureBreaches>[0];
  type Post = { x: number; reach: number };
  const real = (st: St, d: 'normal' | 'easy') => playFinish(row, st, d);
  // (planted: every boa a post's reach covers stood 600 px back, its patch with it: the post then draws nothing)
  const away = (st: St, d: 'normal' | 'easy') => {
    const s = real(st, d) as St & { proto?: { cast?: { lures?: Post[] } } };
    const posts = s.proto?.cast?.lures ?? [];
    for (const e of s.enemies) if (e.type === 'boa' && posts.some((p) => Math.abs(p.x - (e.x + e.width / 2)) <= p.reach)) { e.x -= 600; e.patrolMinX -= 600; e.patrolMaxX -= 600; }
    return s;
  };
  const st = { normal: buildPlayStage(cfg, row.kit(), seed, 'normal'), easy: buildPlayStage(cfg, row.kit(), seed, 'easy') };
  for (const d of ['normal', 'easy'] as const) {
    const posts = ((real(structuredClone(st[d]), d) as St & { proto?: { cast?: { lures?: Post[] } } }).proto?.cast?.lures ?? []);
    assert.equal(posts.length, 2, `${d}: 1-9's two roosts`);
    // (a) the listed seed as Play finishes it: nothing; planted: one line per roost, its setting and the engine's words
    assert.deepEqual(lureBreaches(real(structuredClone(st[d]), d), d, cfg.worldIndex), [], `${d}: the listed seed`);
    const want = posts.map((p) => `a lure (${d}): lure target at ${p.x} (eagle): no animal that fears it can be drawn to it`);
    assert.deepEqual(lureBreaches(away(structuredClone(st[d]), d), d, cfg.worldIndex), want, `${d}: planted`);
    // (b) the search's judge (BuildRequest.also) refuses it with no slot (the stage is rolled again); the real finish adds nothing
    assert.deepEqual(listJudge(cfg, away)(st[d], d).filter((l) => l.line.startsWith('a lure')), want.map((line) => ({ line })), `${d}: the judge`);
    assert.deepEqual(listJudge(cfg, real)(st[d], d).filter((l) => l.line.startsWith('a lure')), [], `${d}: the judge, real`);
    // (c) --check's own lines
    assert.deepEqual(asPlayedBreaches(cfg, row.kit, [seed], away).filter((l) => l.includes(`${d}): lure`)), want.map((l) => `1-9 seed ${seed}: ${l}`), `${d}: --check`);
  }
});

// R-165.327 (VAR-19e, the lead's ruling 11-19; level.md rule 19 generalized): a socket predator re-seated off its designed piece. VAR-19d
// found 1-9's read-bare boa (socket b1 on 'b') standing 380 px back on 's1' on listed layout 1: a rolled flag on 'b' left the socket no
// patch and the node's asked boa was topped up on the section's widest piece. The judge now refuses it (listRules.ts seatBreaches), in the
// search (listJudge, given the row's kit) and in --check (asPlayedBreaches). Planted on listed layout 1 as Play builds it: a finish that
// stands read-bare's boa on 's1' is refused by name; the real finish lists clean.
test("a socket predator stands on its designed piece: read-bare's boa moved onto 's1' is refused by the list's judge (R-165.327)", async () => {
  await import('../../src/game/headlessDom.ts');
  const { listedStage, playFinish } = await import('../../src/game/gen2/listed.ts');
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const { buildPlayStage, loadSeedList, provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { asPlayedBreaches, listJudge, seatBreaches } = await import('./listRules.ts');
  const cfg = generateAllLevels().find((l) => l.id === '1-9' && !l.secret)!;
  const row = listedStage('1-9')!;
  assert.ok(await loadSeedList('1-9'), 'the list loads');
  const seed = provenSeeds('1-9')[0];
  type St = Parameters<typeof seatBreaches>[0];
  type Pf = { x: number; y: number; width: number; tag?: string };
  type En = { type: string; x: number; y: number; width: number; patrolMinX: number; patrolMaxX: number };
  const real = (st: St, d: 'normal' | 'easy') => playFinish(row, st, d);
  const piece = (st: St, key: string) => {
    const sec = st.gen2.sections.find((q) => q.template === 'w1-19-read-bare')!;
    return { sec, p: (st as unknown as { platforms: Pf[] }).platforms.find((q) => q.tag === `${sec.uid}:${key}`)! };
  };
  // (planted: read-bare's boa off 'b' and onto the middle of 's1', standing on its top as on 'b')
  const moved = (st: St, d: 'normal' | 'easy') => {
    const s = real(st, d);
    const { p: b } = piece(s, 'b'), { p: s1 } = piece(s, 's1');
    const e = (s as unknown as { enemies: En[] }).enemies.find((q) => q.type === 'boa' && q.x + q.width / 2 >= b.x && q.x + q.width / 2 <= b.x + b.width)!;
    const dx = Math.round(s1.x + s1.width / 2 - e.width / 2) - e.x;
    e.x += dx; e.patrolMinX += dx; e.patrolMaxX += dx; e.y += s1.y - b.y;
    return s;
  };
  for (const d of ['normal', 'easy'] as const) {
    const st = buildPlayStage(cfg, row.kit(), seed, d);
    // (a) the listed layout as Play finishes it: its boa on 'b'; planted: one line, by name
    assert.deepEqual(seatBreaches(real(structuredClone(st), d), row.kit(), d), [], `${d}: listed layout 1`);
    const pl = moved(structuredClone(st), d);
    const e = (pl as unknown as { enemies: En[] }).enemies.find((q) => q.type === 'boa' && q.x >= piece(pl, 's1').p.x && q.x <= piece(pl, 's1').p.x + piece(pl, 's1').p.width)!;
    const want = [`a predator off its piece (${d}): the boa at ${Math.round(e.x)} in w1-19-read-bare stands on 's1', its socket b1 on 'b'`];
    assert.deepEqual(seatBreaches(pl, row.kit(), d), want, `${d}: planted`);
    // (b) the search's judge, given the row's kit, refuses it with no slot (rolled again); without the kit it is not asked; real: nothing
    assert.deepEqual(listJudge(cfg, moved, undefined, row.kit)(st, d).filter((l) => l.line.startsWith('a predator')), want.map((line) => ({ line })), `${d}: the judge`);
    assert.deepEqual(listJudge(cfg, real, undefined, row.kit)(st, d).filter((l) => l.line.startsWith('a predator')), [], `${d}: the judge, real`);
    // (c) --check's own lines
    assert.deepEqual(asPlayedBreaches(cfg, row.kit, [seed], moved).filter((l) => l.includes(`(${d}): the`)), want.map((l) => `1-9 seed ${seed}: ${l}`), `${d}: --check`);
  }
});

test('--fill fills named list indices IN PLACE: every other index keeps its seed, plan, quiet and outro; refusals by name (FILL-14)', async () => {
  const { fillSlots } = await import('./seedlistFile.ts');
  const { packPlan, unpackPlan } = await import('../../src/game/gen2/seedList.ts');
  const replay = (seed: number, t: string) => ({ seed, rerolls: seed % 3, plan: [{ template: t, join: 'walk' as const, mirrored: seed % 2 === 1, node: 'n1' }, { template: `${t}-b`, join: 'jump' as const, mirrored: false, node: 'n2', salt: seed }], foes: [['s1/a', 'boa']] as Array<[string, string]> });
  const dict: string[] = [];
  const seeds = [11, 12, 13, 14, 15, 16];
  const old = { dict, seeds: [...seeds], plans: seeds.map((s) => packPlan(replay(s, 'old'), dict)), quiet: seeds.map((s) => s / 10), outro: seeds.map((s) => s * 100) };
  const before = JSON.parse(JSON.stringify(old));
  const cand = (seed: number) => ({ seed, quiet: 2.5, outro: 900, replay: replay(seed, `new${seed}`) });
  const L = fillSlots(old, [1, 4], [cand(101), cand(102), cand(103)]);
  assert.deepEqual(old, before, 'the old list is not touched');
  assert.equal(L.seeds.length, 6);
  assert.deepEqual(L.seeds, [11, 101, 13, 14, 102, 16], 'indices 1 and 4 take the first two candidates in order; the third is unused');
  for (const i of [0, 2, 3, 5]) {
    assert.equal(L.seeds[i], old.seeds[i]); assert.equal(L.plans[i], old.plans[i]); assert.equal(L.quiet![i], old.quiet[i]); assert.equal(L.outro![i], old.outro[i]);
    assert.deepEqual(unpackPlan(L.plans[i], L.dict), unpackPlan(old.plans[i], old.dict), `index ${i} replays as before`);
  }
  assert.deepEqual(L.dict.slice(0, old.dict.length), old.dict, 'the dict only grows at its end');
  assert.deepEqual(unpackPlan(L.plans[1], L.dict), cand(101).replay);
  assert.deepEqual(unpackPlan(L.plans[4], L.dict), cand(102).replay);
  assert.deepEqual([L.quiet![1], L.outro![4]], [2.5, 900]);
  // refused by name, nothing returned
  assert.throws(() => fillSlots(old, [-1], [cand(101)]), /index -1 is not on the list/);
  assert.throws(() => fillSlots(old, [6], [cand(101)]), /index 6 is not on the list/);
  assert.throws(() => fillSlots(old, [1, 1], [cand(101), cand(102)]), /named twice/);
  assert.throws(() => fillSlots(old, [1, 4], [cand(101)]), /2 slots but 1 candidates/);
  assert.throws(() => fillSlots(old, [1], [cand(13)]), /seed 13 is already listed/);
  assert.throws(() => fillSlots(old, [1, 4], [cand(101), cand(101)]), /given twice/);
  // an index may take back its own seed, never another index's
  assert.deepEqual(fillSlots(old, [1], [cand(12)]).seeds, old.seeds);
});

test('--fill names a slot by its layout variant as Play draws it, on both of the game\'s paths (FILL-14: 1-4 variant 26 is NOT the 26th seed)', async () => {
  await import('../../src/game/headlessDom.ts');
  const { variantIndex } = await import('./seedlistFile.ts');
  const { provenList } = await import('../../src/game/gen2/seedList.ts');
  const { RealPlay } = await import('../../src/game/realPlay.ts');
  for (const [id, v] of [['1-4', 1], ['1-4', 26], ['1-1', 11]] as const) {
    const L = provenList(id)!;
    const i = await variantIndex(id, v);
    const g = (new RealPlay(id, v).stage as unknown as { gen2: { seed: number; rerolls: number } }).gen2;
    assert.equal(L.plans[i].split('|')[0], `${g.seed}:${g.rerolls}`, `${id} variant ${v}: the plan Play replays is the list's index ${i}`);
  }
  // (the two paths, pinned: a listed row draws index v mod n (seedList.ts provenSeedFor); 1-1 draws index v - 1 (testlink1_1.ts
  // play11Seed). A change to either moves every variant the QA rolls, the calibration and a fill name: this goes red first)
  assert.equal(await variantIndex('1-4', 26), 26, '1-4 variant 26 is list index 26 (its 27th seed), not 25');
  assert.equal(await variantIndex('1-4', provenList('1-4')!.seeds.length), 0, '1-4 variant n wraps to index 0');
  assert.equal(await variantIndex('1-1', 11), 10, '1-1 variant 11 is list index 10 (play11Seed)');
});

// ---- ENG-SPLIT31 (12-06): --check --part i/k, a list's check in parts (listParts.ts; the plan: registrycheck.ts shardPlan) ----
test('--check --part: a part that is not i/k with 1 <= i <= k exits 2 by name, and a part past the list\'s length FAILS (never a pass on no seed)', async () => {
  const { PROVEN_INDEX } = await import('../../src/game/gen2/provenIndex.ts');
  const [id, { n }] = Object.entries(PROVEN_INDEX)[0];
  for (const bad of ['0/3', '4/3', '2', 'a/b', '1/0', '--dry']) {
    const r = run(id, '--check', '--part', bad);
    assert.equal(r.status, 2, `${bad}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /seedlist: --part wants i\/k with 1 <= i <= k, got "/);
  }
  const r = run(id, '--check', '--part', `${n + 1}/${n + 1}`);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, new RegExp(`seedlist ${id} part ${n + 1}/${n + 1}: FAIL\\n {2}the part holds no seed \\(the list has ${n}\\): the plan is stale`));
});

test("--check --part --dry, on every list CI's plan checks in parts: the tool's own parts hold every seed of the list exactly once, their counts sum to its length, and only part 1 runs the whole-list checks", async () => {
  const { PROVEN_INDEX } = await import('../../src/game/gen2/provenIndex.ts');
  const { loadSeedList, provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { shardPlan } = await import('./registrycheck.ts');
  const { parseUnit } = await import('./listParts.ts');
  const lines = shardPlan(Object.entries(PROVEN_INDEX).map(([id, v]) => ({ id, n: v.n }))).flat().map((l) => parseUnit(l)!).filter((u) => u.part);
  const ids = [...new Set(lines.map((u) => u.id))];
  assert.ok(ids.length >= 1, 'today\'s plan checks a list in parts');
  for (const id of ids) {
    assert.ok(await loadSeedList(id));
    const seeds = provenSeeds(id);
    const got: number[] = [];
    const counts: number[] = [];
    let whole = 0;
    for (const u of lines.filter((x) => x.id === id)) {
      const r = run(id, '--check', '--part', `${u.part!.i}/${u.part!.k}`, '--dry');
      assert.equal(r.status, 0, r.stdout + r.stderr);
      const m = r.stdout.match(new RegExp(`^seedlist ${id} part ${u.part!.i}/${u.part!.k}: would check (\\d+) of ${seeds.length} seeds \\(whole-list checks: (yes|no, in part 1)\\): ([\\d ]+)\\n$`));
      assert.ok(m, r.stdout);
      const mine = m[3].split(' ').map(Number);
      assert.equal(mine.length, Number(m[1]));
      assert.equal(m[2] === 'yes', u.part!.i === 1, `${id} part ${u.part!.i}: the whole-list checks`);
      if (m[2] === 'yes') whole++;
      got.push(...mine);
      counts.push(mine.length);
    }
    console.log(`  ${id}: ${counts.join(' + ')} = ${got.length} of ${seeds.length} listed seeds, in ${counts.length} parts; whole-list checks in ${whole} part`);
    assert.equal(got.length, seeds.length, `${id}: the parts' counts sum to the list's length`);
    assert.deepEqual([...got].sort((a, b) => a - b), [...seeds].sort((a, b) => a - b), `${id}: union = the list, no overlap`);
    assert.equal(whole, 1);
  }
});

test("--check --part for real, on the quickest list: its 3 parts each PASS, their counts sum to the list; planted in a scratch worktree, one listed seed swapped for a seed never proven: ONLY the part that holds it fails, by the seed's name, and ONLY part 1 fails the whole-list check (the index's version)", async () => {
  const { PROVEN_INDEX } = await import('../../src/game/gen2/provenIndex.ts');
  const { CI_LIST_MINUTES } = await import('./registrycheck.ts');
  const { partIndexes } = await import('./listParts.ts');
  // (the list whose whole check is quickest on a CI runner: the proof below runs its check twice over, in thirds)
  const id = Object.keys(PROVEN_INDEX).filter((k) => CI_LIST_MINUTES[k] !== undefined).sort((a, b) => CI_LIST_MINUTES[a] - CI_LIST_MINUTES[b])[0];
  const n = PROVEN_INDEX[id].n, K = 3;
  const part = (cwd: string | undefined, i: number) => spawnSync(process.execPath, ['--import', 'tsx', 'tools/engine/seedlist.ts', id, '--check', '--part', `${i}/${K}`], { encoding: 'utf8', ...(cwd ? { cwd } : {}) });
  let sum = 0;
  for (let i = 1; i <= K; i++) {
    const r = part(undefined, i);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const m = r.stdout.match(new RegExp(`seedlist ${id} part ${i}/${K}: PASS \\((\\d+) of ${n} seeds, each clean on both settings; the whole-list checks (ran here|run in part 1)\\)`));
    assert.ok(m, r.stdout);
    assert.equal(Number(m[1]), partIndexes(n, { i, k: K }).length);
    assert.equal(m[2] === 'ran here', i === 1);
    sum += Number(m[1]);
  }
  assert.equal(sum, n, 'the parts\' PASS counts sum to the list\'s length');
  // PLANTED: the list's 2nd seed (index 1: part 2 of 3) swapped for one never proven; its plan is still the old seed's
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seedlist-part-'));
  const wt = path.join(dir, 'wt');
  try {
    const add = spawnSync('git', ['worktree', 'add', '--detach', '-q', wt, 'HEAD'], { encoding: 'utf8' });
    assert.equal(add.status, 0, add.stderr);
    fs.symlinkSync(path.resolve('node_modules'), path.join(wt, 'node_modules'));
    // (the scratch tree is HEAD: the tool and its part module are this tree's, so an uncommitted change is still what is proven)
    for (const f of ['tools/engine/seedlist.ts', 'tools/engine/listParts.ts']) fs.copyFileSync(f, path.join(wt, f));
    const file = path.join(wt, `src/game/gen2/proven/seeds-${id}.ts`);
    const text = fs.readFileSync(file, 'utf8');
    const m = text.match(/"seeds":\[([\d,]+)\]/)!;
    const seeds = m[1].split(',').map(Number);
    const planted = Math.max(...seeds) + 1000003;
    seeds[1] = planted;
    fs.writeFileSync(file, text.replace(m[0], `"seeds":[${seeds.join(',')}]`));
    const r1 = part(wt, 1), r2 = part(wt, 2), r3 = part(wt, 3);
    assert.equal(r2.status, 1, r2.stdout + r2.stderr);
    assert.match(r2.stdout, new RegExp(`seedlist ${id} part 2/${K}: FAIL\\n {2}${id} seed ${planted} `), 'the part that holds the planted seed fails by its name');
    assert.doesNotMatch(r2.stdout, /provenIndex\.ts says/, 'part 2 does not run the whole-list checks');
    assert.equal(r3.status, 0, r3.stdout + r3.stderr);
    assert.equal(r1.status, 1, r1.stdout + r1.stderr);
    const fail1 = r1.stdout.slice(r1.stdout.indexOf(`seedlist ${id} part 1/${K}: FAIL`)).trim().split('\n');
    assert.equal(fail1.length, 2, r1.stdout);
    assert.match(fail1[1], new RegExp(`^ {2}${id}: provenIndex\\.ts says ${n} seeds, version \\w+; the list file holds ${n}, version \\w+: rebuild the list$`), 'part 1 fails by the whole-list check alone: the planted seed is not its');
  } finally {
    spawnSync('git', ['worktree', 'remove', '--force', wt]);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the whole-list lines part 1 says (listParts.ts wholeListLines) are seedList.ts seedListBreaches' own, word for word: a list too short, a seed listed twice", async () => {
  await import('../../src/game/headlessDom.ts');
  const { PROVEN_INDEX } = await import('../../src/game/gen2/provenIndex.ts');
  const { CI_LIST_MINUTES } = await import('./registrycheck.ts');
  const { wholeListLines } = await import('./listParts.ts');
  const { loadSeedList, provenSeeds, seedListBreaches } = await import('../../src/game/gen2/seedList.ts');
  const { listedStage } = await import('../../src/game/gen2/listed.ts');
  const { generateAllLevels } = await import('../../src/game/worldsData.ts');
  const id = Object.keys(PROVEN_INDEX).filter((k) => CI_LIST_MINUTES[k] !== undefined).sort((a, b) => CI_LIST_MINUTES[a] - CI_LIST_MINUTES[b])[0];
  const cfg = generateAllLevels().find((l) => l.id === id)!;
  const kit = listedStage(id)!.kit;
  assert.ok(await loadSeedList(id));
  const s = provenSeeds(id)[0];
  // (the lines that name no seed are the whole-list ones; a proven seed laid twice gives no line of its own)
  const own = (seeds: number[], min: number) => seedListBreaches(cfg, kit, seeds, min).filter((l) => !/ seed \d+ /.test(l));
  assert.deepEqual(wholeListLines(id, [], 3), own([], 3));
  assert.deepEqual(wholeListLines(id, [s, s], 3), own([s, s], 3));
  assert.deepEqual(wholeListLines(id, [s, s], 3), [`${id}: 2 proven seeds, under 3`, `${id}: a seed is listed twice`]);
  assert.deepEqual(wholeListLines(id, [s], 1), []);
  assert.deepEqual(own([s], 1), []);
});
