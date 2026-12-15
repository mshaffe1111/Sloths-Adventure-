/**
 * 3-9 "Everyone Who Hurried" (direct/level39.ts): the hand-made level as built, both settings. The lead's words verbatim; every creature
 * wants something and each want's wall stands between the spawn and the chimney's foot (the softlock guard's rule); the chimney's three
 * pieces on the mum's, the bat's and the salamander's wants; the two parades; the hall mouth with the door inside it; the flags; Easy
 * never harder; the game's own checks; every line said where it is laid; every bot to the door on its own feet.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { directStage } from './direct/registry.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { LEVEL_39, LINES_39, LINE_IDS_39, WANT_IDS, X, Y, pathY } from './direct/level39.ts';
import { validateStage } from './levelCheck.ts';
import { pickupCheck } from './petalPass.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '3-9')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_39.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const whole = (s: Setting) => JSON.stringify(generateStage(cfg(), s));
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];

/** the lead's words for 3-9, verbatim (decided under Matt's 12-12 hand-over): the one place a test holds them */
const WORDS = {
  start: "Everybody's going the other way.",
  startPokey: 'More room for us.',
  bat: "That bat's all on its own. I think it wants company.",
  batPoint: 'The empty hook! Hang there next to it.',
  batCalmed: "Look! It's copying you.",
  mumPoint: "Her baby's up there! Bring it down to her.",
  salPoint: "Too fast! It can't see. It follows your footsteps.",
  hurry: 'Can we hurry? Just a little?',
  hurryPokey: "They're hurrying enough for all of us.",
  cub: "It's scared of us. Let's show it we're not scary.",
  cubPoint: 'Climb back up and sit by it. Every time.',
  collar: "Pokey. He's wearing one. He's only little.",
  collarPokey: 'Meeca said be kind to them.',
  friends: 'They came back. For us!',
  out: "They're all running from where we're going.",
  outPokey: 'Then somebody should go.',
} as const;
/** the lines laid as `says`, and who says each (the rest are the wants' own: point and calmed) */
const SAYS: Array<[keyof typeof WORDS, 'Dot' | 'Pokey']> = [
  ['start', 'Dot'], ['startPokey', 'Pokey'], ['bat', 'Dot'], ['hurry', 'Dot'], ['hurryPokey', 'Pokey'], ['cub', 'Dot'],
  ['collarPokey', 'Pokey'], ['friends', 'Dot'], ['out', 'Dot'], ['outPokey', 'Pokey'],
];

test('the registry: 3-9 is its hand-made file on both settings, the same stage on every build; the name and goal text are the new 3-9', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 3-9 is not the direct level`);
    assert.deepEqual(JSON.parse(JSON.stringify(st)), JSON.parse(JSON.stringify(layDirect(cfg(), L(s), s))), `${s}: the loader changed what the file placed`);
    assert.equal(whole(s), whole(s), `${s}: two builds differ`);
  }
  assert.deepEqual([stageSpec(3, 9)?.type, stageSpec(3, 9)?.name, stageSpec(3, 9)?.desc], ['sprint', 'Everyone Who Hurried', 'Every creature here wants something. Find out what, and help.']);
  assert.equal(directStage({ ...cfg(), secret: true } as never, 'normal'), undefined);
});

test("the lead's words, verbatim: each ONE row in dotLinesData.ts, laid once where the file puts it, by its speaker; the wayside line replaced", () => {
  assert.deepEqual({ ...LINES_39 }, WORDS);
  for (const [k, id] of Object.entries(LINE_IDS_39)) {
    const rows = DOT_LINES.filter((r) => r[0] === id);
    assert.equal(rows.length, 1, `${id}: one row`);
    assert.equal(rows[0][5], WORDS[k as keyof typeof WORDS], id);
    assert.equal(rows[0][1], '3-9', id);
  }
  for (const w of Object.values(WORDS)) assert.equal(DOT_LINES.filter((r) => r[4] === w || r[5] === w || r[6] === w).length, 1, w);
  const way = DOT_LINES.find((r) => r[0] === 'way.3-9')!;
  assert.deepEqual([way[4], way[5]], ['Slow is how I notice who needs me.', 'Slow is how I notice who needs me.']);
  for (const s of SETTINGS) {
    const said = all(s, 'says');
    assert.deepEqual(said.map((x) => x.text).sort(), SAYS.map(([k]) => WORDS[k]).sort(), `${s}: the lines laid as says`);
    const at = (k: keyof typeof WORDS) => said.find((x) => x.text === WORDS[k])!;
    for (const [k, who] of SAYS) assert.equal(at(k).story, who, `${s}: ${k} by ${who}`);
    const w = Object.fromEntries(all(s, 'wants').map((q) => [q.id, q]));
    assert.deepEqual(w.bat.say, { point: WORDS.batPoint, calmed: WORDS.batCalmed });
    assert.deepEqual(w.mum.say, { point: WORDS.mumPoint });
    assert.deepEqual(w.sal.say, { point: WORDS.salPoint });
    assert.deepEqual(w.sal2.say, { point: WORDS.salPoint });
    // (her collar line is the cub's own calmed line: said at once on the calm, him seated beside it; the lead's ruling 12-13)
    assert.deepEqual(w.cub.say, { point: WORDS.cubPoint, calmed: WORDS.collar });
    // (each teach line before its creature with time to read; each pair's second card after its first; the collar's past the bar, as
    //  the cub walks him across; the friends' line at the foot; the last pair on the top before the door)
    assert.ok(at('start').x < X.crowd.x0 && at('startPokey').x > at('start').x, 'the start pair in the crowd');
    assert.ok(at('bat').x < X.hook[0] && X.hook[0] - at('bat').x >= 300, "the bat's teach line well before its hook");
    assert.ok(at('hurry').x > X.sal2 && at('hurry').x < X.sal2Wall + 100 && at('hurryPokey').x > X.sal2Wall && at('hurryPokey').x < X.sayCub, 'the hurry pair at the end of beat 5: hers as he brings the sibling home, his past its wall');
    assert.ok(at('cub').x < X.vine && at('cub').x < X.teachAt - 300, "the cub's teach line before its arena");
    assert.ok(!said.some((x) => x.text === WORDS.collar), "hers is the cub's calmed line, not a says line");
    assert.equal(at('collarPokey').on, 'want:cub:beside', "his waits on the cub's walk's end (the bar lifted, it beside it), long after her card");
    assert.ok(at('collarPokey').x > X.bar && at('collarPokey').x <= X.bar + 500, "its floor past the bar, where he stands as it fires");
    assert.deepEqual(at('bat').about, ['bat']);
    assert.deepEqual(at('cub').about, ['cub']);
    for (const k of ['start', 'startPokey', 'hurry', 'hurryPokey', 'collarPokey', 'friends', 'out', 'outPokey'] as const) assert.equal(at(k).about, undefined, `${k} is about no animal`);
    assert.equal(at('friends').x, X.foot, "the friends' line at the foot");
    assert.ok(at('out').x > X.top && at('outPokey').x > at('out').x && at('outPokey').x < X.exit, 'the last pair on the top');
  }
});

test("every creature wants something: five wants, each a different act; every wall between the spawn and the chimney's foot", () => {
  for (const s of SETTINGS) {
    const w = all(s, 'wants');
    assert.deepEqual(w.map((q) => q.id), [...WANT_IDS]);
    assert.deepEqual(w.map((q) => q.kind), ['fruitBat', 'pangolinMum', 'blindSalamander', 'blindSalamander', 'jaguarCub']);
    for (const q of w) assert.ok(q.opens && q.opens.x > L(s).spawn.x && q.opens.x < X.foot, `${s}: ${q.id}'s wall stands before the foot`);
    // (the bat's hook beside it; the mum's pup on the bank's top, given at her post; each salamander led home to its own crack)
    const bat = w[0];
    assert.ok(bat.hook && bat.hook.x1 < bat.x, `${s}: the bat's empty hook beside it`);
    assert.deepEqual(all(s, 'gives').map((g) => [g.id, g.item, g.at.floor, g.to.x]), [['mum', 'pup', Y.bank[2], X.mum]]);
    assert.deepEqual(all(s, 'leads').map((l) => [l.id, l.home]), [['sal', X.salHome], ['sal2', X.sal2Home]]);
    // (the stranger in beat 5: a lane roller never calmed, across the sibling's way)
    assert.deepEqual(all(s, 'animals').map((a) => [a.kind, a.min, a.max]), [['pangolinMum', X.roller[0], X.roller[1]]]);
    assert.ok(X.roller[0] > X.sal2 && X.roller[1] < X.sal2Home, `${s}: the roller's lane across the sibling's way home`);
  }
});

test("the friends' chimney: the step on the mum's want, the root on the bat's, the light on the salamander's; the parades; the door inside the hall mouth", () => {
  for (const s of SETTINGS) {
    const ch = L(s).beats.find((b) => b.friends)!.friends!;
    assert.equal(ch.foot, X.foot);
    assert.deepEqual(ch.pieces.map((p) => [p.kind, p.on]), [['steps', 'want:mum'], ['root', 'want:bat'], ['light', 'want:sal']]);
    const P = all(s, 'parades');
    assert.equal(P.length, 2);
    assert.ok(P[0].runners.every((r) => ['beetle', 'frog', 'bat'].includes(r.look)) && !P[0].on, `${s}: the crowd: beetles, frogs and bats, always`);
    assert.deepEqual(P[1].on, { all: WANT_IDS.map((id) => `want:${id}`) });
    assert.ok(P[1].look && P[1].bloom && P[1].floor === Y.top, `${s}: everyone he helped runs out on the top, looking back, wearing its bloom`);
    const hall = all(s, 'halls')[0];
    assert.ok(Math.abs(L(s).exit.x - hall.x) < hall.w / 2 && L(s).exit.floor === hall.y, `${s}: the door inside the hall mouth's span`);
    assert.ok(all(s, 'eyes').some((e) => Math.abs(e.x - hall.x) < hall.w / 2), `${s}: the eye pair in the hall`);
  }
});

test('the ten beats in order, end to end with no hole, both settings the same stretches', () => {
  for (const s of SETTINGS) {
    const B = L(s).beats;
    assert.deepEqual(B.map((b) => b.name.split(' ')[0]), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    assert.equal(B[0].x0, 0);
    assert.equal(B[B.length - 1].x1, L(s).width);
    for (let i = 1; i < B.length; i++) assert.equal(B[i].x0, B[i - 1].x1, `${s}: a hole before ${B[i].name}`);
  }
  assert.deepEqual(L('easy').beats.map((b) => [b.x0, b.x1]), L('normal').beats.map((b) => [b.x0, b.x1]));
});

test("flags under 2,300 px apart from the start, one before the cub and one at the chimney's foot", () => {
  for (const s of SETTINGS) {
    const xs = all(s, 'flags').map((f) => f.x).sort((a, b) => a - b);
    for (const [a, b] of [[L(s).spawn.x, xs[0]], ...xs.slice(1).map((x, i) => [xs[i], x])]) assert.ok(b - a < 2300, `${s}: ${b - a} px between flags at ${a} and ${b}`);
    assert.ok(xs.some((x) => x < X.vine && X.vine - x < 1000), `${s}: a flag before the cub`);
    assert.ok(xs.some((x) => x < X.foot && X.foot - x <= 200), `${s}: a flag at the chimney's foot`);
    for (const f of all(s, 'flags')) assert.equal(f.floor, pathY(f.x), `${s}: the flag at ${f.x} on its floor`);
  }
});

test('Easy is never harder in any number: the same floors, wants, leads, rollers, chimney, flags and lines; a heart by every flag', () => {
  for (const k of ['floors', 'wants', 'leads', 'gives', 'spores', 'animals', 'flags', 'says', 'softWater', 'parades', 'halls', 'eyes'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  for (const h of all('normal', 'hearts')) assert.ok(all('easy', 'hearts').some((q) => q.x === h.x), `Easy lacks the heart at ${h.x}`);
  for (const c of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => Math.abs(h.x - c.x) < 260), `Easy: no heart by the flag at ${c.x}`);
});

test("the game's own checks on the stage as built: the level check finds no fault, and every pickup keeps the pickup rules (both settings)", () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.deepEqual(validateStage(st).errors, [], `${s}: the level check`);
    assert.deepEqual(pickupCheck(st), [], `${s}: the pickup rules`);
  }
});

test("played: each of 3-9's says lines is said once, where the file put it, on both settings", () => {
  try {
    for (const s of SETTINGS) {
      setDifficulty(s);
      const sim = new RealPlay('3-9', 1, cfg());
      // (a line laid on a moment (the collar pair, on the cub's collar: Say.on) waits for it: walked past, it is not said; tested below)
      const byX = all(s, 'says').filter((l) => !l.on);
      for (const l of byX.sort((a, b) => a.x - b.x)) { sim.stand(l.x - 20, pathY(l.x - 20)); for (let i = 0; i < 45; i++) sim.frame({ right: true }); }
      for (const l of all(s, 'says').filter((q) => q.on)) assert.equal(sim.said.filter((q) => q.text === l.text).length, 0, `${s}: "${l.text}" waits for ${l.on}`);
      for (const l of byX) {
        const said = sim.said.filter((q) => q.text === l.text);
        assert.equal(said.length, 1, `${s}: "${l.text}" was said ${said.length} times`);
        assert.ok(Math.abs(said[0].x - l.x) < 30, `${s}: "${l.text}" said at x ${Math.round(said[0].x)}, laid at ${l.x}`);
        for (const help of ['reminders', 'teach'] as const) assert.ok(sim.shows(said[0], help), `${s}: "${l.text}" shows on ${help}`);
      }
    }
  } finally { setDifficulty('normal'); }
});

test('played: every bot reaches the door on its own feet, both settings, no rescue, every want calmed, no run under 2 minutes', () => {
  try {
    const bad: string[] = [];
    let n = 0, least = Infinity;
    for (const who of BOTS) for (const s of SETTINGS) for (const seed of [1]) {
      setDifficulty(s);
      const r = firstTimer('3-9', seed, { ...who, setting: s }, { cap: 1200 });
      n++;
      least = Math.min(least, r.time);
      if (r.end !== 'shrine' || r.rescues || r.time < 120 || (r.wants?.calmed ?? 0) !== WANT_IDS.length) bad.push(`${who.name} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, calmed ${r.wants?.calmed}`);
    }
    console.log(`bots to the door: ${n - bad.length}/${n}; the quickest ${least.toFixed(1)} s`);
    assert.deepEqual(bad, []);
  } finally { setDifficulty('normal'); }
});
