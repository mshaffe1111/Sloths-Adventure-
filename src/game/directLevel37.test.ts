/**
 * 3-7 "The Hidden Door" (direct/level37.ts): the level as laid, the words verbatim (each one row in dotLinesData.ts), the lines laid by
 * band and beforeX and said where they are laid, the loop's flags in the order he meets them, the knot crossed over the roof ledge before
 * he hangs over the hub, the hum heard from the spawn, the places in loop order, the river door, the old relic-hunt 3-7's rows replaced,
 * Easy never harder, the game's own checks, and the bots to the exit on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { BAND, LEVEL_37, LINES_37, LINE_IDS_37, LINE_Y, X, Y, lineXs } from './direct/level37.ts';
import { humGain } from './humPoint.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT, FT_KID, FT_MIDDLE, FT_EXPERT, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '3-7')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_37.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg(), s));

/** the words for 3-7, verbatim (the lead's, under Matt's 12-11 hand-over): the one place a test holds them */
const WORDS = {
  start: "Do you hear humming? I don't like humming I can't see.",
  dead: 'Dead end. Lovely.',
  dead2: "The humming's coming from over there. Across. Where we can't go.",
  thread: 'It was hanging there the whole time?!',
  knot: "That's the big knot! We were down there! ...We are very high.",
  above: "That's our dead end. I hate it from up here too.",
  river: "It's a river. A glowing river.",
  river2: 'Okay, I take back some of what I said about the dark.',
  pokey: "We just weren't listening yet.",
  lostDead: "The humming's this way. Through the big hall. Quietly.",
  lostWest: "Can't go across. So... around? The long way? West?",
  lostStair: 'Those little glints go up. Maybe we do too.',
  lostRoof: "Do you hear that? It's louder this way.",
  lostFar: "Remember our dead end? I bet we're right above it.",
  lostDoor: "It's humming right in there. I'm not going first.",
} as const;

test('the registry: 3-7 is its hand-made file on both settings, the same stage on every build, a loop', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 3-7 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
    assert.equal(L(s).flagsMet, true, `${s}: a loop's flags are taken in the order he meets them`);
  }
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test('the words, verbatim: each ONE row in dotLinesData.ts; the name, clue and wayside rows replaced; the old relic-hunt rows say nothing laid', () => {
  assert.deepEqual({ ...LINES_37 }, WORDS);
  for (const [k, id] of Object.entries(LINE_IDS_37)) {
    const rows = DOT_LINES.filter((r) => r[0] === id);
    assert.equal(rows.length, 1, `${id}: one row`);
    assert.equal(rows[0][5], WORDS[k as keyof typeof WORDS], id);
    assert.equal(rows[0][1], '3-7', id);
  }
  for (const w of Object.values(WORDS)) assert.equal(DOT_LINES.filter((r) => r[4] === w || r[5] === w || r[6] === w).length, 1, w);
  assert.deepEqual([stageSpec(3, 7)?.type, stageSpec(3, 7)?.name, stageSpec(3, 7)?.desc], ['sprint', 'The Hidden Door', 'Follow the hum. The way on is the long way round.']);
  assert.deepEqual(STAGE_CLUES['3-7'], { title: 'The Humming Dark', text: 'Something past the dead end is humming. Dead ends do not hum.' });
  assert.equal(STAGE_LINES['3-7'], 'Past the dead end, something hummed. We went the long way round to find it. The long way is my best way.');
  const way = DOT_LINES.find((r) => r[0] === 'way.3-7')!;
  assert.equal(way[5], "I can still hear it humming. It's being very patient with us.");
  // (the level lays only its own words: no old relic-hunt hint is laid in it)
  for (const s of SETTINGS) for (const h of (generateStage(cfg(), s) as unknown as { proto?: { hints: Array<{ text: string }> } }).proto?.hints ?? []) assert.ok(Object.values(WORDS).includes(h.text as never), `${s}: a line laid that is not 3-7's: "${h.text}"`);
});

test('the lines: laid by speaker, height band and beforeX where the plan put them; none said at the start but the start line', () => {
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    const at = (t: string) => said.find((x) => x.text === t)!;
    assert.deepEqual(said.map((x) => x.text).sort(), [WORDS.start, WORDS.dead, WORDS.dead2, WORDS.thread, WORDS.knot, WORDS.above, WORDS.river, WORDS.river2, WORDS.pokey].sort(), `${s}: the lines laid as says`);
    assert.equal(at(WORDS.pokey).story, 'Pokey');
    for (const t of [WORDS.start, WORDS.dead, WORDS.dead2, WORDS.thread, WORDS.knot, WORDS.above, WORDS.river, WORDS.river2]) assert.equal(at(t).story, 'Dot', t);
    // (the start line fires at the spawn and only there: x up to the spawn, beforeX a little past it, on the hub floor)
    assert.ok(at(WORDS.start).x <= X.spawn && at(WORDS.start).beforeX! >= X.spawn && at(WORDS.start).beforeX! < X.hub[1], 'the start line at the spawn');
    // (the first-thread line waits until he is west of its beforeX: never at the start, which is far east of it)
    assert.ok(at(WORDS.thread).beforeX! < X.spawn && at(WORDS.thread).x >= X.firstIsland[0] && at(WORDS.thread).beforeX! <= X.firstIsland[1] + 300, 'the first-thread line at the first thread, west');
    // (the roof lines on the roof's band only: the hub and the Hall are under them)
    for (const t of [WORDS.knot, WORDS.above]) assert.deepEqual(at(t).band, BAND.roof, t);
    assert.ok(Y.hub > BAND.roof[1] && Y.far > BAND.roof[1], 'the roof band holds neither the hub floor nor the far ledge');
    assert.ok(at(WORDS.knot).x > X.letDown && at(WORDS.knot).x < X.roofM[0], 'the big-knot line on the root over the hub, past the knot');
    assert.ok(at(WORDS.above).x > X.roofM[1] && at(WORDS.above).x < X.chasm[0], "the dead-end-from-above line over the Hall's end");
    for (const t of [WORDS.dead, WORDS.dead2]) assert.ok(at(t).x > X.spawn && at(t).x < X.chasm[0] && at(t).band === BAND.hub, t);
    for (const t of [WORDS.river, WORDS.river2, WORDS.pokey]) assert.ok(at(t).x > X.line.x1 && at(t).x < X.exit && at(t).band === BAND.far, t);
    // (each second card where Dot's queue first shows it)
    assert.ok(at(WORDS.dead2).x - at(WORDS.dead).x >= 300 && at(WORDS.dead2).x - at(WORDS.dead).x <= 900, 'the dead end second card');
    assert.ok(at(WORDS.river2).x - at(WORDS.river).x >= 1100 && at(WORDS.river2).x - at(WORDS.river).x <= 1400, 'her second river card where the queue shows it');
    // (Pokey's line plays at the shrine, in the exit's line wait: the lead's ruling, 2:05 PM)
    assert.ok(at(WORDS.pokey).x > at(WORDS.river2).x && at(WORDS.pokey).x < X.exit, "Pokey's line after hers, before the exit");
    const river = { x0: X.river - 800, x1: X.river + 800 };
    for (const t of [WORDS.river, WORDS.river2, WORDS.pokey]) assert.ok(at(t).x >= river.x0 - 300 && at(t).x <= river.x1 + 500, `${t} by the river`);
    // (no line but the start's can fire where he stands at the start)
    const due = said.filter((l) => !(X.spawn < l.x || (l.beforeX !== undefined && X.spawn > l.beforeX) || (l.band && (Y.hub < l.band[0] || Y.hub > l.band[1]))));
    assert.deepEqual(due.map((l) => l.text), [WORDS.start], `${s}: lines due at the start`);
  }
});

test("the loop: the flags in the order he meets them; each let-down's knot 8 px past its roll, caught before it; roof roots end well over their ledges", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    const cps = st.checkpoints ?? [];
    assert.deepEqual(cps.map((c) => [c.x, c.y]), X.flags.map((f) => [f.x, f.floor]), `${s}: the stage's flags in met order`);
    assert.deepEqual(cps.map((c) => (c as { order?: number }).order), X.flags.map((_, i) => i), `${s}: each flag's order`);
    // (the start's flag is west of the spawn: met by a player who goes west first, and by one coming back from the Hall)
    assert.ok(X.flags[0].x < X.spawn && X.flags[0].x > X.hub[0]);
    // (the flag rule read in met order, as the engine takes them: from the spawn each gap under 2,300 px, the last under 2,000 from the exit)
    const pts = [X.spawn, ...X.flags.map((f) => f.x)];
    pts.slice(1).forEach((x, i) => assert.ok(Math.abs(x - pts[i]) < 2300, `${s}: the met-order gap ${pts[i]} -> ${x} is ${Math.abs(x - pts[i])}`));
    assert.ok(Math.abs(X.exit - X.flags.at(-1)!.x) < 2000, `${s}: the last flag ${X.flags.at(-1)!.x} is ${Math.abs(X.exit - X.flags.at(-1)!.x)} from the exit`);
    const [d, d2] = all(s, 'letDowns');
    assert.deepEqual(d2, { x: X.letDown2, top: Y.roof, bottom: Y.hub, knot: X.knot2 });
    assert.ok(d2.x - X.roofM[1] === 24 && d2.knot > X.r1[0] + 150 && d2.knot < X.r1[1] && d2.knot < d2.x && d2.x < X.chasm[0], "the second let-down rolled at the middle ledge's lip over the Hall, its knot on R1, the far side from its roll: down on any catch of R1");
    assert.deepEqual(d, { x: X.letDown, top: Y.roof, bottom: Y.hub, knot: X.knotAt });
    assert.ok(d.knot === d.x + 8 && d.knot - X.r1[0] >= 150, 'the knot 8 px past the roll, the root caught well before it (ENG-37C: a catch past it lets it down too)');
    assert.ok(d.x > X.roofW[1] && d.x - X.roofW[1] === 24 && d.x > X.hub[0], "the let-down at the roof's lip, its foot on the hub floor");
    const roofRoots = all(s, 'roots').filter((r) => r.floor === Y.roof);
    for (const r of roofRoots) {
      const under = (x: number) => all(s, 'floors').find((f) => f.y === Y.roof && f.x0 <= x && f.x1 >= x);
      assert.ok(under(r.x0 + 150) && under(r.x1 - 150), `the roof root ${r.x0}-${r.x1}: each end at least 150 px over a roof ledge (levelCheck 3b: 36 at least)`);
    }
    // (the Hall is the obvious way and a dead end: the far ledge is across the chasm and 300 up; its threads' tails far out of reach)
    assert.equal(Y.hub - Y.far, 300);
    assert.ok(X.chasm[1] - X.chasm[0] >= 350);
    for (const t of all(s, 'threads').filter((q) => !q.climb)) assert.ok(Y.hub - t.bottom >= 400 && t.glints, `the chasm thread at ${t.x}: out of reach, glinting`);
    for (const t of all(s, 'threads').filter((q) => q.climb)) assert.ok(t.look === 'dark' && t.glints, `the climb at ${t.x}: a dark thread, glinting`);
  }
});

test('the hum: at the door, heard from the spawn (a murmur), louder over the hub roof and loudest at the mouth; the places in loop order', () => {
  for (const s of SETTINGS) {
    const h = L(s).hum!;
    assert.ok(h.x > X.mouth && h.x < X.tunnel, 'the hum inside the tunnel');
    const g = (x: number, y: number) => humGain(Math.hypot(x - h.x, y - h.y), s === 'easy', h.reach);
    const spawn = g(X.spawn, Y.hub - 45), roof = g(X.knot, Y.roof - 45), mouth = g(X.mouth, Y.far - 45);
    assert.ok(spawn > 0.05, `${s}: the spawn hears the hum (${spawn.toFixed(3)})`);
    assert.ok(mouth > spawn && mouth > roof, `${s}: loudest at the mouth`);
    assert.equal(g(X.heart, Y.nook - 45), 0, `${s}: silent in the nook (the hum fainter there)`);
    assert.deepEqual(L(s).places!.map((p) => p.say), [WORDS.lostDead, WORDS.lostWest, WORDS.lostStair, WORDS.lostRoof, WORDS.lostFar, WORDS.lostDoor]);
  }
});

test('the hidden door: the mouth on the far ledge, the tunnel within one stop of the lip, its line on the wall specks, the river past it', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s) as unknown as { riverDoors: Array<{ x: number; floor: number; tunnel: number; river: number }> };
    assert.deepEqual(st.riverDoors, [{ x: X.mouth, floor: Y.far, tunnel: X.tunnel, river: X.river }]);
    assert.ok(X.line.x1 - X.mouth <= 1050, 'the whole line within one stop of the lip (GLOW_REACH.ahead)');
    assert.equal(X.river - 800, X.tunnel, "the river picture starts at the tunnel wall's end (its hard edge behind it)");
    const zone = all(s, 'dark').find((d) => d.x0 === X.far[0])!;
    assert.deepEqual(zone.glows!.slice(1).map((q) => [q.x, q.y, !!q.awake]), lineXs().map((x) => [x, LINE_Y, false]));
    assert.ok(zone.glows![0].awake && Math.abs(zone.glows![0].x - X.mouth) < 100, 'an awake glowworm over the mouth: seen from the Hall');
    assert.ok(X.exit > X.tunnel && X.exit < X.width);
  }
});

test('a missed roof catch is cheap (the lead, 1:40 PM): with the let-down roots DOWN, the level check walks the Hall up to the middle ledge, the hub up to the roof, and a Hall spawn to the exit; without the roots the Hall is a dead end', () => {
  for (const s of SETTINGS) {
    const fromHall = (down: boolean, roots: 'all' | 'roof' | 'none' = 'all') => {
      const st = generateStage(cfg(), s);
      const lets = (st.letDowns ?? []).map((d) => st.vines.find((v) => v.id === d.vineId)!);
      assert.equal(lets.length, 2, `${s}: two let-down roots`);
      for (const v of lets) v.off = !down;
      if (roots !== 'all') st.ropes = roots === 'none' ? [] : (st.ropes ?? []).filter((r) => r.g0 === Y.roof);
      st.spawnX = X.chasm[0] - 300; st.spawnY = Y.hub;
      return validateStage(st, { rooms: false }).errors;
    };
    assert.deepEqual(fromHall(true), [], `${s}: from the Hall with both roots down, every flag and the exit are reached`);
    // (rolled and with no roots to creep, the Hall reaches nothing past the chasm: the far side is only ever reached from the roof)
    // (with the crawl's roots gone the loop is cut: the exit is reached from the Hall only up the let-down roots, both down)
    assert.ok(!fromHall(true, 'roof').some((e) => /exit platform/.test(e)), `${s}: from the Hall up the let-down roots (no crawl), the exit is reached`);
    assert.ok(fromHall(false, 'roof').some((e) => /exit platform \d+ is not reachable/.test(e)), `${s}: the same with the roots rolled: not reached (the roots are the way)`);
    assert.ok(fromHall(false, 'none').some((e) => /exit platform \d+ is not reachable/.test(e)), `${s}: from the Hall with no roots, the exit is not reached (the Hall is a dead end)`);
  }
});

test('played: a missed R2 catch, the real engine: in the Hall at the second root\'s foot (down) he climbs it, steps onto the middle ledge and reaches its flag (both settings)', () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-7', 1, cfg());
      const st = sim.stage;
      const v = st.vines.find((q) => q.id === st.letDowns![1].vineId)!;
      assert.equal(v.x, X.letDown2);
      v.off = false;
      sim.stand(X.letDown2 + 20, Y.hub);
      for (let i = 0; i < 30; i++) sim.frame();
      let n = 0;
      for (; n < 300 && !(sim.p.climbing || sim.p.y <= Y.roof); n++) sim.frame({ up: true });
      assert.ok(sim.p.climbing || sim.p.y <= Y.roof, `${s}: he took the root`);
      for (; n < 600 && sim.p.y > Y.roof + 5; n++) sim.frame({ up: true });
      for (let i = 0; i < 300 && !st.checkpoints![11].reached; i++) sim.frame({ left: true });
      assert.ok(st.checkpoints![11].reached, `${s}: up the root and onto the middle ledge, its flag at ${X.flags[11].x} reached (he is at ${Math.round(sim.p.x)},${Math.round(sim.p.y)})`);
    }
  } finally { setDifficulty('normal'); }
});

test('Easy is never harder in any number: the same floors, threads, flags and lines; a heart by every flag; the crawl roots no higher', () => {
  for (const k of ['floors', 'threads', 'flags', 'says', 'letDowns', 'softWater'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260 && h.floor === c.floor), `Easy: no heart by the flag at ${c.x}`);
  const [rn, re] = [all('normal', 'roots'), all('easy', 'roots')];
  assert.equal(rn.length, re.length);
  rn.forEach((r, i) => assert.ok(re[i].up <= r.up, `Easy: the root at ${r.x0} no higher`));
  assert.ok((L('easy').hum!.reach ?? 0) >= (L('normal').hum!.reach ?? 0));
});

test("the game's own checks on the stage as built: the level check finds no fault, and every heart keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st, { rooms: false }).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test("played: the floor lines (start, dead end, first thread, river, Pokey's) each said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-7', 1, cfg());
      for (let i = 0; i < 45; i++) sim.frame();
      const floorY = (x: number) => (x < X.firstIsland[1] ? Y.hub : x > X.far[0] ? Y.far : Y.hub);
      const lines = all(s, 'says').filter((l) => l.band !== BAND.roof && l.text !== WORDS.start).sort((a, b) => a.x - b.x);
      for (const l of lines) { sim.stand(l.x - 20, floorY(l.x)); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const l of [...lines, all(s, 'says').find((q) => q.text === WORDS.start)!]) {
        const said = sim.said.filter((q) => q.text === l.text);
        assert.equal(said.length, 1, `${s}: "${l.text}" was said ${said.length} times`);
        assert.ok(l.text === WORDS.start ? Math.abs(said[0].x - X.spawn) < 30 : Math.abs(said[0].x - l.x) < 30, `${s}: "${l.text}" said at x ${Math.round(said[0].x)}, laid at ${l.x}`);
        for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(said[0], help), `${s}: "${l.text}" shows on ${help}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: the bots reach the exit, both settings, every run over 2:00; a rescue only for the named R2 miss (the bots do not climb a let-down root: the recovery tests above prove a player does)', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_MIDDLE, FT_EXPERT];
    for (const who of BOTS) for (const s of SETTINGS) {
      setDifficulty(s);
      const r = firstTimer('3-7', 1, { ...who, setting: s }, { cap: 600 });
      n++;
      least = Math.min(least, r.time);
      // (the one rescue the lead accepted, 1:40 PM: a missed R2 catch into the Hall, where the bots' route holds no let-down root; stuck
      //  only between the middle ledge's lip and the chasm's far side. Any other rescue is a fault)
      const named = r.stuck.every((q) => (q as { x: number }).x >= X.roofM[1] - 100 && (q as { x: number }).x <= X.chasm[1]);
      if (r.end !== 'shrine' || (r.rescues && !named) || r.time < 120) bad.push(`${who.name} ${s}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}: ${JSON.stringify(r.stuck.map((q) => (q as { x: number; what?: string }).what))}`);
    }
    console.log(`bots to the exit: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
