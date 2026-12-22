/**
 * 5-2 "Manners" (direct/level52.ts): the level as laid; the lead's words verbatim, each in one place; the design's order; what its jokes and
 * its turn promise, played in the real engine: the chair creeps up on him as he reads the card, the three queue up behind him, the sparkling
 * stump fills only while he faces the chair, no chair costs a heart, the ledges cannot be climbed without the chair on Normal, and with it
 * they can; the way back to a chair is never shut; Easy never harder; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { CARD_52, FORK_UP, LEVEL_52, LINE_IDS_52, LINES_52, MARKS_52, NAPKIN_52 } from './direct/level52.ts';
import { MARKS_51 } from './direct/level51.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { DOT_HINTS, findForStage } from './finds.ts';
import { cardMet, ROAD_STAGES } from './journalMet.ts';
import { CHAIRS, LADDER, ladderStop, type ChairStretch, type StretchState } from './w5Chairs.ts';
import { STUMP, W5_TEACH } from './w5Kit.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-2')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_52.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
type View = ReadonlyArray<{ row: ChairStretch; st: StretchState }>;
const chairsOf = (sim: RealPlay, id: string) => ((sim.e as unknown as { w5: { chairs: { view: View } } }).w5.chairs.view).find((q) => q.row.id === id)!;
const row = (s: Setting, id: string) => all(s, 'chairs').find((r) => r.id === id)!;
const play = () => { const sim = new RealPlay('5-2', 1); sim.safe = false; return sim; };

/** the lead's words for 5-2, verbatim (the level's page, 12-22): the one place a test holds them */
const WORDS = {
  start: "I'd only sit for a minute.",
  start2: "You'd be a chair. Forever.",
  look: "They're very quiet, for chairs.",
  wait: "Don't look at it. Let it come.",
  ladder: "Thank you. I'll stand.",
  rules: "Don't sit, don't eat, hands off, be rude!",
  card: '"The cakes are fresh." Oh no.',
} as const;
/** said by place, in road order, and by whom; the turn's two are the chair's own (its row's `say` and `thanks`) */
const ROAD = [['start', 'Pokey'], ['start2', 'Dot'], ['look', 'Pokey'], ['rules', 'Dot'], ['card', 'Dot']] as const;

test('the registry: 5-2 is its hand-made file on both settings, the same stage on every build; its row, journal, clue and cards as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-2 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
    assert.equal(withGoals(st).config.targetCount, 1, `${s}: the shrine alone opens the exit`);
    assert.deepEqual(all(s, 'tables').map((t) => t.card), ['Do sit. The pot is warm. It is always warm.']);
    assert.deepEqual(all(s, 'chairs').filter((r) => r.card).map((r) => r.card), ['The cakes are fresh.']);
  }
  assert.equal(CARD_52, 'Do sit. The pot is warm. It is always warm.');
  assert.equal(NAPKIN_52, 'The cakes are fresh.');
  assert.deepEqual([stageSpec(5, 2)?.type, stageSpec(5, 2)?.name, stageSpec(5, 2)?.desc], ['sprint', 'Manners', "The chairs have lovely manners. Don't turn your back on them."]);
  assert.equal(STAGE_LINES['5-2'], 'One of them held out a napkin for me. I said thank you. You have to say thank you.');
  assert.deepEqual([STAGE_CLUES['5-2'].title, STAGE_CLUES['5-2'].text], ['A Napkin', 'Folded into a tiny sloth. Somebody practiced.']);
});

test("the words, verbatim, each held in one place; the pieces' two lines are the lead's; the old 5-2's lines are gone", () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_52[k], '5-2', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_52[k], WORDS[k]);
    assert.ok(WORDS[k].split(/\s+/).length <= 8, WORDS[k]);
  }
  assert.deepEqual(rows.filter((r) => r[1] === '5-2' && /^(say|hint)\./.test(r[0])).map((r) => r[0]).sort(), Object.values(LINE_IDS_52).sort());
  assert.equal(W5_TEACH.follow, 'It moved! Look at it and it stops.');
  assert.equal(W5_TEACH.back, "The wooden back is safe. The seat isn't.");
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story]), ROAD.map(([k, who]) => [WORDS[k], who]), `${s}: the lines in road order, by their speaker`);
    const ladders = all(s, 'chairs').filter((r) => r.ladder).map((r) => [r.id, r.ladder!.say, r.ladder!.thanks]);
    assert.deepEqual(ladders, [['ladder', WORDS.wait, WORDS.ladder], ['quick', undefined, undefined]], `${s}: the turn's two lines, at the turn only`);
  }
});

test("the design's order: the stump, the table, one chair, three, the stump and the chair, the dining room and the note, two cushions, the turn, the full ask, the napkin", () => {
  for (const s of SETTINGS) {
    const M = MARKS_52[s];
    const way = [M.stump.x0, L(s).spawn.x, M.table.x, row(s, 'one').at[0], row(s, 'three').at[0], M.deadEnd.step.x, M.find.x, all(s, 'climbs')[0].x, all(s, 'dining')[0].kind === 'table' ? (all(s, 'dining')[0] as { x0: number }).x0 : 0, M.note.x, all(s, 'trolleys')[0].x0, M.ponds[0].x0, M.ponds[1].x0, row(s, 'far').at[0], M.ledges[0].x, row(s, 'upstairs').at[0], M.rules, row(s, 'two').at[0], M.ponds[2].x0, M.ledges[1].x, row(s, 'bows').at[0], M.napkin, M.exit.x];
    for (let i = 1; i < way.length; i++) assert.ok(way[i] > way[i - 1], `${s}: place ${i} at ${way[i]} is not past ${way[i - 1]}`);
    // (he starts on the stump 5-1 ended on: as wide, as high over its floor)
    const e = MARKS_51[s].end;
    assert.equal(M.stump.x1 - M.stump.x0, e[1] - e[0]);
    assert.equal(L(s).spawn.floor, M.stump.y);
    // (Pell's note on the last tabletop of the dining room, in plain sight; the hint the lead gave)
    const top = all(s, 'dining').filter((d) => d.kind === 'table' && d.x0 < M.ponds[0].x0).at(-1) as { x0: number; x1: number };
    assert.ok(M.note.x > top.x0 && M.note.x < top.x1);
    const note = generateStage(cfg(), s).collectibles.find((c) => c.type === 'find')!;
    assert.ok(note.findId === 'w5_note' && note.hidden === false && note.x === M.note.x);
  }
  assert.equal(findForStage(5, 2)?.id, 'w5_note');
  assert.equal(DOT_HINTS.w5_note, 'Manners. Somebody left a pink bell up on the table.');
});

test('two roads at five places, each pair near enough to see one from the other; the dead end over the three chairs pays and is no higher than a hop from the step', () => {
  for (const s of SETTINGS) {
    const M = MARKS_52[s];
    assert.equal(M.forks.length, 4);
    for (const k of M.forks) for (const y of k.tops) assert.ok(k.low - y <= FORK_UP && k.low - y >= 150, `${s}: ${k.name}: ${k.low - y} px apart`);
    const over = all(s, 'petals').filter((p) => p.x > M.deadEnd.x0 && p.x < M.deadEnd.x1 && p.floor < M.deadEnd.y + 40);
    assert.ok(over.length >= 2 && all(s, 'hearts').some((h) => h.floor === M.deadEnd.y && h.x > M.deadEnd.x0 && h.x < M.deadEnd.x1), `${s}: ${over.length} petals and a heart up there`);
    assert.ok(M.deadEnd.step.y - M.deadEnd.y <= 88);
  }
});

/** he walks to x, hopping whatever stands in his way */
function walkTo(sim: RealPlay, x: number, hop = true) {
  let hold = 0;
  for (let i = 0; i < 30 * 40 && sim.p.x < x; i++) {
    const p = sim.p;
    const face = hop && sim.platforms.some((q) => !q.broken && q.type === 'solid' && q.x - p.x > 0 && q.x - p.x < 80 && q.y < p.y - 20 && q.y > p.y - 100 && q.y + q.height > p.y - 4);
    const press = p.grounded && hold <= 0 && face;
    if (press) hold = 9;
    sim.frame({ right: true, press, jump: hold > 0 });
    hold--;
  }
}

test('the first laugh: he stops at the table to read the card, and the chair he walked past hops up behind him, inside 15 seconds of the start; it costs nothing', () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = play(), M = MARKS_52[s];
    walkTo(sim, M.table.x);
    let hopped = 0;
    for (let i = 0; i < 30 * 5 && !hopped; i++) { sim.frame(); if (chairsOf(sim, 'table').st.chairs[0].phase === 'hop') hopped = sim.t; }
    assert.ok(hopped > 0 && hopped < 15, `${s}: the first hop at ${hopped.toFixed(1)} s`);
    assert.ok(chairsOf(sim, 'table').st.chairs[0].x < sim.p.x, `${s}: it is behind him`);
    sim.wait(1);
    assert.ok(sim.said.some((q) => q.text === W5_TEACH.follow), `${s}: Dot says what it did`);
    sim.wait(12);
    assert.equal(sim.p.hp, sim.p.maxHp);
  });
});

test('the queue: he hops the three and stands still at the sparkling stump past them; by the time its petal is out two of them stand behind him; he looks, and nothing moves', () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = play(), r = row(s, 'three');
    sim.stand(r.x0 - 60, r.floor);
    walkTo(sim, MARKS_52[s].queue.x - STUMP.reach + 14);
    const from = r.at.map((_, i) => chairsOf(sim, 'three').st.chairs[i].x);
    sim.wait(4);
    assert.ok((sim.e as unknown as { w5: { stumpView: { spotFull(i: number): boolean } } }).w5.stumpView.spotFull(0), `${s}: the stump's petal`);
    assert.equal(sim.e.w5.held, false, `${s}: past their stretch, no seat reaches him`);
    const now = () => chairsOf(sim, 'three').st.chairs.map((c) => c.x);
    const came = now().filter((x, i) => x > r.at[i] + 40).length;
    assert.ok(came >= 2, `${s}: ${came} came (from ${from.map(Math.round)} to ${now().map(Math.round)})`);
    for (let i = 0; i < 4; i++) sim.frame({ left: true });
    sim.wait(1);
    const held = now();
    sim.wait(4);
    assert.deepEqual(now(), held, `${s}: one moved while he looked`);
  });
});

test('still and looking, both at once: the sparkling stump in the hollow keeps its petal while his back is to the chair, and gives it while he faces it', () => {
  for (const s of SETTINGS) played(s, () => {
    const id = (generateStage(cfg(), s) as unknown as { proto: { w5: { stumps: Array<{ petalId: number }> } } }).proto.w5.stumps[1].petalId;
    for (const facing of [1, -1] as const) {
      const sim = play(), M = MARKS_52[s];
      sim.stand(M.find.x - STUMP.reach + 12, M.find.y);
      for (let i = 0; i < 2; i++) sim.frame(facing > 0 ? { right: true } : { left: true });
      sim.wait(2.6);
      const full = (sim.e as unknown as { w5: { stumpView: { spotFull(i: number): boolean } } }).w5.stumpView.spotFull(1);
      assert.equal(full, facing < 0, `${s}: facing ${facing > 0 ? 'away from' : 'toward'} the chair`);
      assert.ok(sim.collectibles.some((c) => c.id === id));
    }
  });
});

/** the best he can do at a ledge with no chair: from every spot of the ground before it, every second jump, the leaf held after it */
function upWithout(s: Setting, k: number): string[] {
  const g = MARKS_52[s].ledges[k], id = k ? 'quick' : 'ladder';
  const floors = all(s, 'floors').filter((q) => !q.thin && q.x1 <= g.x && q.x1 > g.x - 900).sort((a, b) => a.x0 - b.x0);
  const up: string[] = [];
  const spots = floors.flatMap((q) => [q.x1 - 12, ...(q.x1 === g.x ? [40, 90, 150, 220, 320] : [60]).map((d) => q.x1 - d)].filter((x) => x > q.x0 + 10).map((x) => ({ x, y: q.y })));
  const sim = play();
  // (the chair taken away: its boxes are never solid)
  const ids = new Set(chairsOf(sim, id).row.ids!.flatMap((q) => [q.seat, q.back]));
  for (const { x, y } of spots) for (const second of [6, 9, 12, 15, 19]) for (const run of [true, false]) {
    sim.stand(x, y);
    if (run) sim.p.vx = 285;
    for (let i = 0; i < 100; i++) {
      for (const q of sim.platforms) if (ids.has(q.id)) q.broken = true;
      sim.frame({ right: true, press: i === 0 || i === second, jump: i !== second - 1 });
      if (i > 3 && sim.p.grounded) break;
    }
    if (sim.p.y < g.top + 4 && sim.p.x > g.x - 24) up.push(`from ${Math.round(x)}, second jump at ${second}`);
  }
  return up;
}

test('neither ledge can be skipped: with no chair, on Normal, his best jump, second jump and held leaf from anywhere before it never get him up; on Easy a good double jump does', () => {
  for (const k of [0, 1]) {
    assert.deepEqual(played('normal', () => upWithout('normal', k)), [], `ledge ${k + 1}`);
    assert.ok(played('easy', () => upWithout('easy', k)).length > 0, `ledge ${k + 1}: Easy`);
  }
});

test('bring a chair: he walks to the ledge and turns his back; it is under the ledge inside 6 s, where the petals hang; up by its back; "Thank you" once, and another one is waiting upstairs and bows', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const [k, id] of [[0, 'ladder'], [1, 'quick']] as const) {
      const sim = play(), g = MARKS_52[s].ledges[k], r = row(s, id), stretch = () => chairsOf(sim, id);
      sim.stand(r.x0 - 40, r.floor);
      walkTo(sim, g.x - 40);
      const t0 = sim.t;
      while (sim.t - t0 < 12 && !stretch().st.chairs[0].latched) sim.frame();
      assert.ok(stretch().st.chairs[0].latched && sim.t - t0 <= 6, `${s} ${id}: ${(sim.t - t0).toFixed(1)} s`);
      assert.equal(stretch().st.chairs[0].x, ladderStop(stretch().row));
      // (the stair's first petal hangs right over the wood he will stand on)
      const wood = ladderStop(stretch().row) - CHAIRS.w / 2 + CHAIRS.backW / 2;
      assert.ok(all(s, 'petals').some((p) => Math.abs(p.x - wood) <= 2 && p.floor < r.floor - CHAIRS.backUp), `${s} ${id}: no petal over the wood`);
      // (a hop back onto its wooden back, by thumb: the harness's stand would start the stretch again)
      for (let i = 0; i < 60 && !(i > 6 && sim.p.grounded); i++) sim.frame({ press: i === 0, jump: i < 12, ...(sim.p.x > wood + 6 ? { left: true } : sim.p.x < wood - 6 ? { right: true } : {}) });
      assert.ok(Math.abs(sim.p.y - (r.floor - CHAIRS.backUp)) < 3, `${s} ${id}: onto its back (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`);
      sim.wait(0.3);
      assert.equal(sim.e.w5.held, false, `${s} ${id}: wood never sits him`);
      for (let i = 0; i < 60 && !(i > 3 && sim.p.grounded); i++) sim.frame({ right: true, press: i === 0 || i === 9, jump: i !== 8 });
      assert.ok(Math.abs(sim.p.y - g.top) < 3, `${s} ${id}: up by its back (y ${Math.round(sim.p.y)}, the ledge ${g.top})`);
      sim.wait(0.5);
      assert.equal(sim.said.filter((q) => q.text === WORDS.ladder).length, k === 0 ? 1 : 0, `${s} ${id}: "Thank you"`);
      if (k) continue;
      let bowed = false;
      for (let i = 0; i < 90; i++) { sim.frame({ right: true }); bowed ||= chairsOf(sim, 'upstairs').st.chairs[0].bow > 0; }
      assert.ok(bowed, `${s}: the one upstairs bows`);
    }
  });
});

test("the turn waits for him: still watching the chair he hears Dot's hint, and after a while it comes anyway", () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = play(), g = MARKS_52[s].ledges[0], r = row(s, 'ladder');
    sim.stand(r.x0 - 40, r.floor);
    walkTo(sim, g.x - 34);
    sim.frame({ left: true });
    const t0 = sim.t;
    for (let i = 0; i < 30 * 24 && !chairsOf(sim, 'ladder').st.chairs[0].latched; i++) sim.frame();
    const hint = sim.said.find((q) => q.text === WORDS.wait);
    assert.ok(hint && hint.t - t0 >= LADDER.hint - 1.5 && hint.t - t0 <= LADDER.hint + 1.5, `${s}: the hint at ${hint ? (hint.t - t0).toFixed(1) : 'never'}`);
    assert.ok(chairsOf(sim, 'ladder').st.chairs[0].latched, `${s}: it never came`);
  });
});

test('the curtain call: four chairs bow one after another as he walks by, each a beat after the last, and none leaves its place', () => {
  for (const s of SETTINGS) played(s, () => {
    const sim = play(), r = row(s, 'bows');
    sim.stand(r.x0 - 100, r.floor);
    const at = [0, 0, 0, 0];
    for (let i = 0; i < 30 * 8 && sim.p.x < r.x1 + 80; i++) {
      sim.frame({ right: true });
      chairsOf(sim, 'bows').st.chairs.forEach((c, k) => { if (!at[k] && c.bow > 0) at[k] = sim.t; });
    }
    assert.ok(at.every((t, i) => t > 0 && (i === 0 || t > at[i - 1])), `${s}: ${at.map((t) => t.toFixed(1))}`);
    const gaps = at.slice(1).map((t, i) => t - at[i]);
    assert.ok(Math.max(...gaps) - Math.min(...gaps) < 0.1, `${s}: in a rhythm (${gaps.map((g) => g.toFixed(2))} s apart)`);
    assert.deepEqual(chairsOf(sim, 'bows').st.chairs.map((c) => c.x), r.at);
  });
});

test('no chair costs a heart, and a sit is only a wiggle: on every stretch he walks into its seat or waits for it, and goes on whole', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const r of all(s, 'chairs')) {
      const sim = play();
      sim.stand(r.x0 - 60, r.floor);
      for (let i = 0; i < 30 * 25 && sim.p.x < (r.ladder ? r.x1 - 40 : r.x1 + 90); i++) {
        const held = sim.e.w5.held, back = sim.platforms.some((q) => !q.broken && q.type === 'solid' && !q.soft && q.x - sim.p.x > 0 && q.x - sim.p.x < 40 && q.y < sim.p.y - 40 && q.y + q.height > sim.p.y - 4);
        sim.frame(held ? (i % 6 < 3 ? { left: true } : { right: true }) : { right: i % 90 < 50, press: back && i % 12 === 0, jump: back && i % 12 < 9 });
      }
      assert.ok(sim.p.x >= (r.ladder ? r.x1 - 60 : r.x1), `${s} ${r.id}: stopped at ${Math.round(sim.p.x)} of ${r.x1}`);
      assert.equal(sim.p.hp, sim.p.maxHp, `${s} ${r.id}`);
    }
  });
});

test("the Butler's journal card: met in 5-M now, and an old save keeps it", () => {
  assert.deepEqual([...ROAD_STAGES.butler], ['5-M']);
  assert.ok(cardMet('butler', ['butler'], []), 'a save that has met him');
  assert.ok(cardMet('butler', [], [{ id: '5-M', completed: true }]));
  assert.ok(!cardMet('butler', [], []));
});

test('flags: at most 2,300 px apart on bark, never on a chair\'s stretch, one within 700 px before each pond that costs; a trail of 90 to 130 petals', () => {
  for (const s of SETTINGS) {
    const M = MARKS_52[s], flags = all(s, 'flags').slice().sort((a, b) => a.x - b.x);
    let prev = L(s).spawn.x;
    for (const q of [...flags, { x: M.exit.x }]) { assert.ok(q.x - prev <= 2300, `${s}: ${prev} -> ${q.x}`); prev = q.x; }
    for (const p of M.ponds.filter((q) => !q.pool)) assert.ok(flags.some((q) => q.x < p.x0 && (p.x0 + p.x1) / 2 - q.x <= 700), `${s}: no flag near the pond at ${p.x0}`);
    const n = all(s, 'petals').reduce((t, p) => t + p.n, 0);
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
  }
});

test('Easy is never harder: the same beats and chairs to meet, lower ledges, narrower water, more bark by the trolley, a heart by every flag', () => {
  const n = L('normal'), e = L('easy'), N = MARKS_52.normal, E = MARKS_52.easy;
  assert.deepEqual(e.beats.map((b) => b.name), n.beats.map((b) => b.name));
  assert.deepEqual(all('easy', 'chairs').map((r) => r.id), all('normal', 'chairs').map((r) => r.id));
  all('normal', 'chairs').forEach((r, i) => assert.ok(all('easy', 'chairs')[i].at.length <= r.at.length));
  N.ledges.forEach((g, i) => assert.ok(E.ledges[i].y - E.ledges[i].top < g.y - g.top));
  N.ponds.forEach((p, i) => assert.ok(E.ponds[i].x1 - E.ponds[i].x0 < p.x1 - p.x0));
  const [t, u] = [all('normal', 'trolleys')[0], all('easy', 'trolleys')[0]];
  assert.ok(u.x1 - u.x0 < t.x1 - t.x0);
  for (const q of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => h.floor === q.floor && Math.abs(h.x - q.x) <= 100), `a heart by the flag at ${q.x}`);
  assert.equal(all('easy', 'dining').length, all('normal', 'dining').length);
});

test("the game's own checks pass on both settings: the level check, and every petal kept by the petal rules", () => {
  for (const s of SETTINGS) {
    let st = withGoals(generateStage(cfg(), s));
    if (s === 'easy') st = easyStage(st);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 3).join('; ')}`);
    assert.deepEqual(pickupCheck(st), [], s);
  }
});
